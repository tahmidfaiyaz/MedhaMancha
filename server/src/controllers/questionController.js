// Create, edit, approve and attach diagrams to MCQs using the shared Question model.

const Question = require("../models/Question");
const Chapter = require("../models/Chapter");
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
    subtopic,
    subject,
    image,
    search
} = require("../utils/module1");

const keys = ["A", "B", "C", "D"];

// Validate the four options, correct key and other MCQ fields.
function mcqFields(body) {
    check(Array.isArray(body.options) && body.options.length === 4, 400, "Provide four options");
    const options = body.options.map((o, i) => ({
        key: keys[i],
        text: text(o?.text, 1500)
    }));
    check(new Set(options.map(o => o.text.toLowerCase())).size === 4, 400, "Options must be distinct");
    return {
        stem: text(body.stem, 5000),
        options,
        correctOptionKey: choice(body.correctOptionKey, keys),
        explanation: text(body.explanation || "", 5000, false),
        difficulty: choice(body.difficulty || "medium", ["easy", "medium", "hard"])
    };
}

// Load the requested record and check access before using it.
async function load(req, own = false) {
    const item = await Question.findById(id(req.params.id));
    check(item, 404, "Question not found");
    const ch = await chapter(String(item.chapterId));
    ownSubject(req.user, ch.subjectId);
    if (own)
        check(req.user.role === "admin" || same(item.createdBy, req.user._id), 403, "Only the author or admin may edit this question directly");
    return item;
}

// Validate the new document and atomically update only the expected version.
async function saveVersion(item, patch, expected = item.version) {
    check(Number.isInteger(expected) && expected === item.version, 409, "Question changed; reload first");
    const candidate = new Question({
        ...item.toObject(),
        ...patch,
        version: expected + 1
    });
    await candidate.validate();
    const updated = await Question.findOneAndUpdate({
        _id: item._id,
        version: expected,
        status: item.status
    }, {
        $set: {
            ...patch,
            version: expected + 1
        }
    }, {
        new: true,
        runValidators: true
    });
    check(updated, 409, "Question changed; reload first");
    return updated;
}

// Return only records the current user is allowed to see.
const list = route(async (req, res) => {
    const f = { type: "mcq" };
    const subjectIds = req.user.role === "admin" ? null : req.user.educatorProfile.subjectIds;
    let chs = await Chapter.distinct("_id", {
        isActive: true,
        ...(subjectIds ? { subjectId: { $in: subjectIds } } : {})
    });
    if (req.query.subjectId) {
        const s = await subject(req.query.subjectId);
        ownSubject(req.user, s._id);
        const ids = await Chapter.distinct("_id", {
            subjectId: s._id,
            isActive: true
        });
        chs = chs.filter(x => ids.some(y => same(x, y)));
    }
    if (req.query.chapterId) {
        const c = await chapter(req.query.chapterId);
        chs = chs.filter(x => same(x, c._id));
    }
    f.chapterId = { $in: chs };
    if (req.user.role !== "admin")
        f.createdBy = req.user._id;
    if (req.query.status)
        f.status = choice(req.query.status, ["draft", "pending", "published", "rejected", "archived"]);
    if (req.query.q)
        f.stem = search(req.query.q);
    ok(res, await Question.find(f).select("-diagrams").populate("chapterId", "name subjectId").sort({ createdAt: -1 }).limit(100).lean());
});

// Validate input, check permissions and save a new record.
const create = route(async (req, res) => {
    const ch = await chapter(req.body.chapterId);
    ownSubject(req.user, ch.subjectId);
    const status = choice(req.body.status || "pending", ["draft", "pending"]);
    const item = await Question.create({
        ...mcqFields(req.body),
        chapterId: ch._id,
        subtopicId: subtopic(ch, req.body.subtopicId),
        type: "mcq",
        createdBy: req.user._id,
        status
    });
    ok(res, item, status === "draft" ? "Draft saved" : "Submitted for approval", 201);
});

// Return the selected record after the access checks.
const detail = route(async (req, res) => ok(res, await load(req, true)));

// Validate edits or approval and save the new version.
const update = route(async (req, res) => {
    const item = await load(req, true);
    check(item.type === "mcq", 400, "This editor supports MCQs only");
    const version = req.body.version;
    check(version === item.version, 409, "Question changed; reload first");
    if (req.body.status === "published" || req.body.status === "rejected") {
        check(req.user.role === "admin" && item.status === "pending", 403, "Only an admin can review pending questions");
        const patch = {
            status: req.body.status,
            approvedBy: req.user._id,
            approvedAt: new Date()
        };
        const candidate = new Question({
            ...item.toObject(),
            ...patch
        });
        await candidate.validate();
        const updated = await Question.findOneAndUpdate({
            _id: item._id,
            version,
            status: "pending"
        }, { $set: patch }, {
            new: true,
            runValidators: true
        });
        check(updated, 409, "Question changed; reload first");
        return ok(res, updated, "Review saved");
    }
    const ch = await chapter(req.body.chapterId || String(item.chapterId));
    ownSubject(req.user, ch.subjectId);
    const patch = {
        ...mcqFields({
            ...item.toObject(),
            ...req.body
        }),
        chapterId: ch._id,
        subtopicId: subtopic(ch, req.body.subtopicId || undefined) || null,
        status: choice(req.body.status || "pending", ["draft", "pending"]),
        approvedBy: null,
        approvedAt: null
    };
    ok(res, await saveVersion(item, patch, version));
});

// Validate and attach an image to the current question version.
const diagram = route(async (req, res) => {
    const item = await load(req, true);
    check(req.body.version === item.version, 409, "Question changed; reload first");
    check(item.diagrams.length < 2, 400, "At most two diagrams per question");
    const diagrams = [
        ...item.diagrams.map(d => d.toObject()),
        {
            url: image(req.body.dataUrl),
            caption: text(req.body.caption || "", 200, false)
        }
    ];
    ok(res, await saveVersion(item, {
        diagrams,
        status: item.status === "draft" ? "draft" : "pending",
        approvedBy: null,
        approvedAt: null
    }, req.body.version), "Diagram attached");
});

// Remove the selected diagram and increment the question version.
const removeDiagram = route(async (req, res) => {
    const item = await load(req, true);
    check(req.body.version === item.version, 409, "Question changed; reload first");
    const index = Number(req.params.index);
    check(Number.isInteger(index) && index >= 0 && index < item.diagrams.length, 404, "Diagram not found");
    const diagrams = item.diagrams.filter((_, i) => i !== index).map(d => d.toObject());
    ok(res, await saveVersion(item, {
        diagrams,
        status: item.status === "draft" ? "draft" : "pending",
        approvedBy: null,
        approvedAt: null
    }, req.body.version), "Diagram removed");
});

module.exports = {
    list,
    create,
    detail,
    update,
    diagram,
    removeDiagram,
    saveVersion
};
