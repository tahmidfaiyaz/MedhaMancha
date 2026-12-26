// Member 1 PDF storage: upload, read and remove PDFs on Cloudinary.
// Falls back to the Module 1 base64 data URL when Cloudinary is not configured,
// so teammates without Cloudinary keys can still run the project locally.

const cloudinary = require("cloudinary").v2;
const { check, pdf } = require("../utils/module1");

const RESOURCE_TYPE = "image"; // Cloudinary stores PDFs as image assets (page previews supported).
const DELIVERY_TYPE = "private"; // Not publicly reachable; served only through our access-checked /file routes.
const LINK_SECONDS = 60;

let configured = null;
let warned = false;

// Read the Cloudinary keys from the environment once.
function isConfigured() {
    if (configured === null) {
        const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
        configured = Boolean(CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET);
        if (configured)
            cloudinary.config({
                cloud_name: CLOUDINARY_CLOUD_NAME,
                api_key: CLOUDINARY_API_KEY,
                api_secret: CLOUDINARY_API_SECRET,
                secure: true
            });
    }
    if (!configured && !warned) {
        warned = true;
        console.warn("[pdfStorage] Cloudinary keys missing; storing PDFs as base64 in MongoDB (local demo mode).");
    }
    return configured;
}

// A stored value is legacy when it still holds the PDF bytes as a data URL.
const isDataUrl = value => typeof value === "string" && value.startsWith("data:");

// Validate the uploaded data URL and store it. Returns the fields to save on the model.
async function savePdf(dataUrl, folder) {
    const valid = pdf(dataUrl);
    if (!isConfigured())
        return { fileUrl: valid, filePublicId: null };
    try {
        const result = await cloudinary.uploader.upload(valid, {
            resource_type: RESOURCE_TYPE,
            type: DELIVERY_TYPE,
            folder: "medhamancha/" + folder,
            format: "pdf",
            use_filename: false,
            unique_filename: true,
            overwrite: false
        });
        return { fileUrl: result.secure_url, filePublicId: result.public_id };
    }
    catch (error) {
        console.error("[pdfStorage] Cloudinary upload failed:", error.message || error);
        check(false, 503, "PDF upload to storage failed; try again");
    }
}

// Return the PDF bytes for a record that has fileUrl (and filePublicId) selected.
async function readPdf(item) {
    check(item.fileUrl, 404, "No PDF attached");
    if (isDataUrl(item.fileUrl))
        return Buffer.from(pdf(item.fileUrl).split(",")[1], "base64");
    check(item.filePublicId && isConfigured(), 503, "PDF storage is not configured on this server");
    const link = cloudinary.utils.private_download_url(item.filePublicId, "pdf", {
        resource_type: RESOURCE_TYPE,
        type: DELIVERY_TYPE,
        expires_at: Math.floor(Date.now() / 1000) + LINK_SECONDS
    });
    let response;
    try {
        response = await fetch(link);
    }
    catch {
        check(false, 503, "PDF storage is unreachable; try again");
    }
    check(response.ok, 503, "PDF could not be loaded from storage");
    return Buffer.from(await response.arrayBuffer());
}

// Delete a Cloudinary PDF. Best effort: a failure here must not break the request.
async function removePdf(publicId) {
    if (!publicId || !isConfigured())
        return;
    try {
        await cloudinary.uploader.destroy(publicId, {
            resource_type: RESOURCE_TYPE,
            type: DELIVERY_TYPE,
            invalidate: true
        });
    }
    catch (error) {
        console.error("[pdfStorage] Cloudinary delete failed:", error.message || error);
    }
}

// Send PDF bytes using the same headers as Module 1.
function sendPdf(res, bytes) {
    res.set("Cache-Control", "private, no-store");
    res.type("application/pdf").send(bytes);
}

module.exports = {
    isConfigured,
    isDataUrl,
    savePdf,
    readPdf,
    removePdf,
    sendPdf
};
