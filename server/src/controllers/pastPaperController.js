// Past paper API: manage papers, select questions and display solutions.

const Paper = require("../models/PastPaper");
const Question = require("../models/Question");
const Chapter = require("../models/Chapter");
const { BOARD_CODES } = require("../constants/academic");
const {
    check,
    id,
    same,
    text,
    integer,
    choice,
    ok,
    route,
    ownSubject,
    subject,
    search,
    pdf
} = require("../utils/module1");

// Allow published content, administrators and the original author.
const canRead = (user, item) => item.status === "published" || user.role === "admin" || same(item.uploadedBy, user._id);

// Remove the stored PDF bytes from the normal metadata response.
const clean = item => {
    const obj = item.toObject();
    delete obj.fileUrl;
    return obj;
};

// Validate form values and build the database fields.
async function fields(body, existingFile) {
    const s = await subject(String(body.subjectId));
    const questions = body.questions || [];
    check(Array.isArray(questions) && questions.length <= 100, 400, "Invalid question list");
    const chapterIds = await Chapter.distinct("_id", {
        subjectId: s._id,
        isActive: true
    });
    const ids = questions.map(q => id(String(q?.questionId)));
    check(new Set(ids).size === ids.length, 400, "Duplicate question");
    check(await Question.countDocuments({
        _id: { $in: ids },
        chapterId: { $in: chapterIds },
        status: "published"
    }) === ids.length, 400, "Use published questions from this subject");
    const fileUrl = body.fileUrl ? pdf(body.fileUrl) : existingFile;
    check(fileUrl || ids.length, 400, "Attach a PDF or link at least one question");
    return {
        subjectId: s._id,
        title: text(body.title, 150),
        description: text(body.description || "", 4000, false),
        boardCode: choice(body.boardCode, BOARD_CODES),
        year: integer(Number(body.year), 1971, 2100),
        paperVariant: text(body.paperVariant || "standard", 50),
        questions: ids.map((questionId, i) => ({
            questionId,
            number: i + 1
        })),
        fileUrl
    };
}

// Find published questions that staff can attach to a paper.
const questionPool = route(async (req, res) => {
    const s = await subject(req.query.subjectId);
    ownSubject(req.user, s._id);
    const chapters = await Chapter.distinct("_id", {
        subjectId: s._id,
        isActive: true
    });
    ok(res, await Question.find({
        chapterId: { $in: chapters },
        status: "published"
    }).select("stem chapterId type").limit(200).lean());
});

// Return only records the current user is allowed to see.
const list = route(async (req, res) => {
    const f = req.query.mine === "1" && req.user.role !== "student" ? (req.user.role === "admin" ? {} : { uploadedBy: req.user._id }) : { status: "published" };
    if (req.query.subjectId) {
        await subject(req.query.subjectId);
        f.subjectId = req.query.subjectId;
    }
    if (req.query.boardCode)
        f.boardCode = choice(req.query.boardCode, BOARD_CODES);
    if (req.query.year)
        f.year = integer(Number(req.query.year), 1971, 2100);
    if (req.query.q) {
        const pattern = search(req.query.q);
        const found = await Question.distinct("_id", {
            status: "published",
            stem: pattern
        });
        f.$or = [
            { title: pattern },
            { description: pattern },
            { "questions.questionId": { $in: found } }
        ];
    }
    ok(res, await Paper.find(f).populate("subjectId", "name level").sort({
        year: -1,
        createdAt: -1
    }).limit(100).lean());
});

// Load the requested record and check access before using it.
async function load(req, withFile = false) {
    const q = Paper.findById(id(req.params.id));
    if (withFile)
        q.select("+fileUrl");
    const item = await q;
    check(item, 404, "Paper not found");
    check(canRead(req.user, item), 403, "Paper unavailable");
    return item;
}

// Validate input, check permissions and save a new record.
const create = route(async (req, res) => {
    const data = await fields(req.body);
    ownSubject(req.user, data.subjectId);
    const item = await Paper.create({
        ...data,
        uploadedBy: req.user._id
    });
    ok(res, clean(item), "Submitted for approval", 201);
});

// Return the selected record after the access checks.
const detail = route(async (req, res) => {
    const item = await load(req, true);
    const result = clean(item);
    result.hasFile = Boolean(item.fileUrl);
    const questions = await Question.find({
        _id: { $in: item.questions.map(q => q.questionId) },
        status: "published"
    }).populate("chapterId", "name").lean();
    result.solutions = item.questions.map(q => ({
        number: q.number,
        question: questions.find(record => same(record._id, q.questionId))
    })).filter(q => q.question);
    ok(res, result);
});

// Return the stored file only after checking access.
const file = route(async (req, res) => {
    const item = await load(req, true);
    check(item.fileUrl, 404, "No PDF attached");
    res.set("Cache-Control", "private, no-store");
    res.type("application/pdf").send(Buffer.from(pdf(item.fileUrl).split(",")[1], "base64"));
});

// Validate edits or approval and save the new version.
const update = route(async (req, res) => {
    const item = await load(req, true);
    ownSubject(req.user, item.subjectId);
    check(req.user.role === "admin" || same(item.uploadedBy, req.user._id), 403, "Not your paper");
    let patch;
    if (req.body.status !== undefined) {
        check(req.user.role === "admin", 403, "Administrator approval required");
        check(item.status === "pending", 409, "Only pending papers can be reviewed");
        patch = {
            status: choice(req.body.status, ["published", "rejected"]),
            approvedBy: req.user._id,
            approvedAt: new Date()
        };
    }
    else {
        patch = await fields({
            ...item.toObject(),
            ...req.body
        }, item.fileUrl);
        ownSubject(req.user, patch.subjectId);
        patch = {
            ...patch,
            status: "pending",
            approvedBy: null,
            approvedAt: null
        };
    }
    const saved = await Paper.findOneAndUpdate({
        _id: item._id,
        version: item.version
    }, {
        $set: patch,
        $inc: { version: 1 }
    }, {
        new: true,
        runValidators: true
    });
    check(saved, 409, "Paper changed; reload first");
    ok(res, clean(saved));
});

module.exports = {
    list,
    create,
    detail,
    file,
    update,
    questionPool
};
