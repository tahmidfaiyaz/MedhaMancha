// Study material API: list, upload, download, update and approve.

const Material = require("../models/StudyMaterial");
const Chapter = require("../models/Chapter");
const { BOARD_CODES } = require("../constants/academic");
const {
    check,
    id,
    same,
    text,
    choice,
    ok,
    route,
    ownSubject,
    chapter,
    subject,
    search
} = require("../utils/module1");
const { savePdf, readPdf, removePdf, sendPdf } = require("../services/pdfStorage");

const FOLDER = "study-materials";

const types = ["note", "summary", "cheat_sheet"];

// Allow published content, administrators and the original author.
const canRead = (user, item) => item.status === "published" || user.role === "admin" || same(item.uploadedBy, user._id);

// Remove the stored PDF bytes from the normal metadata response.
const clean = item => {
    const obj = item.toObject();
    delete obj.fileUrl;
    delete obj.filePublicId;
    return obj;
};

// Validate form values and build the database fields.
async function fields(body) {
    const ch = await chapter(body.chapterId);
    const boards = body.boardCodes || [];
    check(Array.isArray(boards) && boards.every(b => BOARD_CODES.includes(b)), 400, "Invalid boards");
    return {
        ch,
        data: {
            chapterId: ch._id,
            title: text(body.title, 150),
            description: text(body.description || "", 4000, false),
            materialType: choice(body.materialType, types),
            boardCodes: [...new Set(boards)]
        }
    };
}

// Return only records the current user is allowed to see.
const list = route(async (req, res) => {
    const f = req.query.mine === "1" && req.user.role !== "student" ? (req.user.role === "admin" ? {} : { uploadedBy: req.user._id }) : { status: "published" };
    if (req.query.subjectId) {
        await subject(req.query.subjectId);
        f.chapterId = {
            $in: await Chapter.distinct("_id", {
                subjectId: req.query.subjectId,
                isActive: true
            })
        };
    }
    if (req.query.chapterId) {
        const ch = await chapter(req.query.chapterId);
        if (req.query.subjectId)
            check(same(ch.subjectId, req.query.subjectId), 400, "Chapter mismatch");
        f.chapterId = ch._id;
    }
    if (req.query.boardCode)
        f.$or = [
            { boardCodes: { $size: 0 } },
            { boardCodes: choice(req.query.boardCode, BOARD_CODES) }
        ];
    if (req.query.materialType)
        f.materialType = choice(req.query.materialType, types);
    if (req.query.q)
        f.title = search(req.query.q);
    ok(res, await Material.find(f).populate("chapterId", "name subjectId").sort({ createdAt: -1 }).limit(100).lean());
});

// Validate input, check permissions and save a new record.
const create = route(async (req, res) => {
    const { ch, data } = await fields(req.body);
    ownSubject(req.user, ch.subjectId);
    const stored = await savePdf(req.body.fileUrl, FOLDER);
    let item;
    try {
        item = await Material.create({
            ...data,
            ...stored,
            uploadedBy: req.user._id
        });
    }
    catch (error) {
        await removePdf(stored.filePublicId);
        throw error;
    }
    ok(res, clean(item), "Submitted for approval", 201);
});

// Load the requested record and check access before using it.
async function load(req, withFile = false) {
    const q = Material.findById(id(req.params.id));
    if (withFile)
        q.select("+fileUrl +filePublicId");
    const item = await q;
    check(item, 404, "Material not found");
    check(canRead(req.user, item), 403, "Material unavailable");
    return item;
}

// Return the selected record after the access checks.
const detail = route(async (req, res) => ok(res, clean(await load(req))));

// Return the stored file only after checking access.
const file = route(async (req, res) => {
    const item = await load(req, true);
    sendPdf(res, await readPdf(item));
});

// Validate edits or approval and save the new version.
const update = route(async (req, res) => {
    const item = await load(req, true);
    const ch = await chapter(String(item.chapterId));
    ownSubject(req.user, ch.subjectId);
    check(req.user.role === "admin" || same(item.uploadedBy, req.user._id), 403, "Not your material");
    const expected = item.version;
    const patch = {};
    if (req.body.status !== undefined) {
        check(req.user.role === "admin", 403, "Administrator approval required");
        check(item.status === "pending", 409, "Only pending material can be reviewed");
        patch.status = choice(req.body.status, ["published", "rejected"]);
        patch.approvedBy = req.user._id;
        patch.approvedAt = new Date();
    }
    else {
        const { data, ch: newChapter } = await fields({
            ...item.toObject(),
            chapterId: String(item.chapterId),
            ...req.body
        });
        ownSubject(req.user, newChapter.subjectId);
        Object.assign(patch, data, {
            status: "pending",
            approvedBy: null,
            approvedAt: null
        });
        if (req.body.fileUrl)
            Object.assign(patch, await savePdf(req.body.fileUrl, FOLDER));
    }
    let saved;
    try {
        saved = await Material.findOneAndUpdate({
            _id: item._id,
            version: expected
        }, {
            $set: patch,
            $inc: { version: 1 }
        }, {
            new: true,
            runValidators: true
        });
    }
    catch (error) {
        if (patch.filePublicId)
            await removePdf(patch.filePublicId);
        throw error;
    }
    if (!saved && patch.filePublicId)
        await removePdf(patch.filePublicId);
    check(saved, 409, "Material changed; reload first");
    // The new PDF is saved, so the replaced Cloudinary file is no longer needed.
    if (patch.fileUrl && item.filePublicId && item.filePublicId !== patch.filePublicId)
        await removePdf(item.filePublicId);
    ok(res, clean(saved));
});

module.exports = {
    list,
    create,
    detail,
    file,
    update
};
