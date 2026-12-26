// Member 1: PDF storage service (Cloudinary + base64 fallback). No network or database needed.
const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const cloudinary = require("cloudinary").v2;

const PDF = "data:application/pdf;base64," + Buffer.from("%PDF-1.4\n% test\n").toString("base64");
const KEYS = ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"];

// Load a fresh copy so each test reads the environment again.
function load(withKeys) {
    for (const key of KEYS)
        withKeys ? process.env[key] = "test-" + key : delete process.env[key];
    delete require.cache[require.resolve("../src/services/pdfStorage")];
    return require("../src/services/pdfStorage");
}

beforeEach(() => {
    cloudinary.uploader.upload = async () => { throw new Error("upload not mocked"); };
    cloudinary.uploader.destroy = async () => ({ result: "ok" });
});

test("without keys, PDFs stay as base64 (local demo mode)", async () => {
    const storage = load(false);
    const saved = await storage.savePdf(PDF, "study-materials");
    assert.equal(saved.fileUrl, PDF);
    assert.equal(saved.filePublicId, null);
    assert.equal((await storage.readPdf(saved)).subarray(0, 5).toString(), "%PDF-");
});

test("rejects files that are not PDFs", async () => {
    const storage = load(false);
    await assert.rejects(storage.savePdf("data:application/pdf;base64," + Buffer.from("hello").toString("base64"), "x"), { status: 400 });
    await assert.rejects(storage.savePdf("https://example.com/a.pdf", "x"), { status: 400 });
});

test("with keys, uploads a private PDF to Cloudinary", async () => {
    const storage = load(true);
    let options;
    cloudinary.uploader.upload = async (file, opts) => {
        options = opts;
        assert.equal(file, PDF);
        return { secure_url: "https://res.cloudinary.com/demo/image/private/v1/medhamancha/study-materials/abc.pdf", public_id: "medhamancha/study-materials/abc" };
    };
    const saved = await storage.savePdf(PDF, "study-materials");
    assert.equal(saved.filePublicId, "medhamancha/study-materials/abc");
    assert.equal(options.type, "private");
    assert.equal(options.folder, "medhamancha/study-materials");
});

test("with keys, reads the PDF through a signed, expiring download link", async () => {
    const storage = load(true);
    const realFetch = global.fetch;
    let url;
    global.fetch = async link => {
        url = new URL(link);
        return new Response(Buffer.from("%PDF-1.4 cloud"));
    };
    try {
        const bytes = await storage.readPdf({ fileUrl: "https://res.cloudinary.com/x.pdf", filePublicId: "medhamancha/past-papers/p1" });
        assert.equal(bytes.toString(), "%PDF-1.4 cloud");
        assert.equal(url.searchParams.get("public_id"), "medhamancha/past-papers/p1");
        assert.ok(url.searchParams.get("signature"));
        assert.ok(Number(url.searchParams.get("expires_at")) > Date.now() / 1000);
    }
    finally {
        global.fetch = realFetch;
    }
});

test("legacy base64 records still open after Cloudinary is enabled", async () => {
    const storage = load(true);
    const bytes = await storage.readPdf({ fileUrl: PDF, filePublicId: "stale-id" });
    assert.equal(bytes.subarray(0, 5).toString(), "%PDF-");
});

test("upload failure returns a clear 503 instead of a crash", async () => {
    const storage = load(true);
    cloudinary.uploader.upload = async () => { throw new Error("network down"); };
    await assert.rejects(storage.savePdf(PDF, "study-materials"), { status: 503 });
});
