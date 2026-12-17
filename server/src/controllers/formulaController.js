// Browse formulas and manage their creation and approval.

const Formula = require("../models/Formula");
const Chapter = require("../models/Chapter");
const { allowedChapters } = require("./bookmarkController");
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
    search
} = require("../utils/module1");

const categories = ["formula", "equation", "grammar_rule"];

// Validate form values and build the database fields.
async function fields(body) {
    const ch = await chapter(String(body.chapterId));
    return {
        ch,
        data: {
            chapterId: ch._id,
            subtopicId: subtopic(ch, body.subtopicId ? String(body.subtopicId) : undefined),
            title: text(body.title, 150),
            expression: text(body.expression, 2000),
            format: choice(body.format || "plain_text", ["plain_text", "latex"]),
            category: choice(body.category, categories),
            description: text(body.description || "", 2000, false)
        }
    };
}

// Return only records the current user is allowed to see.
const list = route(async (req, res) => {
    const filter = req.query.mine === "1" && req.user.role !== "student" ? (req.user.role === "admin" ? {} : { createdBy: req.user._id }) : { status: "published" };
    let ids = req.user.role === "student" ? await allowedChapters(req.user) : null;
    if (req.query.subjectId) {
        await subject(req.query.subjectId);
        const found = await Chapter.distinct("_id", {
            subjectId: req.query.subjectId,
            isActive: true
        });
        ids = ids ? ids.filter(value => found.some(x => same(x, value))) : found;
    }
    if (req.query.chapterId) {
        const ch = await chapter(req.query.chapterId);
        ids = ids ? ids.filter(x => same(x, ch._id)) : [ch._id];
    }
    if (ids)
        filter.chapterId = { $in: ids };
    if (req.query.category)
        filter.category = choice(req.query.category, categories);
    if (req.query.q)
        filter.title = search(req.query.q);
    ok(res, await Formula.find(filter).populate("chapterId", "name subjectId").sort({ title: 1 }).limit(200).lean());
});

// Validate input, check permissions and save a new record.
const create = route(async (req, res) => {
    const { ch, data } = await fields(req.body);
    ownSubject(req.user, ch.subjectId);
    ok(res, await Formula.create({
        ...data,
        createdBy: req.user._id
    }), "Submitted for approval", 201);
});

// Load the requested record and check access before using it.
async function load(req) {
    const item = await Formula.findById(id(req.params.id));
    check(item, 404, "Formula not found");
    check(item.status === "published" || req.user.role === "admin" || same(item.createdBy, req.user._id), 403, "Formula unavailable");
    if (req.user.role === "student") {
        const allowed = await allowedChapters(req.user);
        check(allowed.some(x => same(x, item.chapterId)), 403, "Formula outside your academic profile");
    }
    return item;
}

// Return the selected record after the access checks.
const detail = route(async (req, res) => ok(res, await load(req)));

// Validate edits or approval and save the new version.
const update = route(async (req, res) => {
    const item = await load(req);
    const ch = await chapter(String(item.chapterId));
    ownSubject(req.user, ch.subjectId);
    check(req.user.role === "admin" || same(item.createdBy, req.user._id), 403, "Not your formula");
    if (req.body.status !== undefined) {
        check(req.user.role === "admin", 403, "Administrator approval required");
        check(item.status === "pending", 409, "Only pending formulas can be reviewed");
        item.status = choice(req.body.status, ["published", "rejected"]);
        item.approvedBy = req.user._id;
        item.approvedAt = new Date();
    }
    else {
        const { ch: newChapter, data } = await fields({
            ...item.toObject(),
            ...req.body
        });
        ownSubject(req.user, newChapter.subjectId);
        item.set({
            ...data,
            status: "pending",
            approvedBy: undefined,
            approvedAt: undefined
        });
    }
    await item.save();
    ok(res, item);
});

module.exports = {
    list,
    create,
    detail,
    update
};
