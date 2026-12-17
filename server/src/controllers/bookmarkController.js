// Find eligible resources and manage private student bookmarks.

const Bookmark = require("../models/Bookmark");
const Chapter = require("../models/Chapter");
const Subject = require("../models/Subject");
const { check, id, text, choice, ok, route, optionalModel, search } = require("../utils/module1");

const models = {
    question: "Question",
    formula: "Formula",
    studyMaterial: "StudyMaterial"
};

const types = Object.keys(models);

// Resolve the model for the validated target type.
function model(type) {
    return optionalModel(models[choice(type, types)]);
}

// Restrict the student to their own academic level and group.
async function allowedChapters(user) {
    const subjects = await Subject.distinct("_id", {
        level: user.academicProfile.level,
        groups: user.academicProfile.group,
        isActive: true
    });
    return Chapter.distinct("_id", {
        subjectId: { $in: subjects },
        isActive: true
    });
}

// Choose a readable title for the resource.
function label(type, record) {
    return type === "question" ? record.stem : record.title;
}

// Find available targets the current user can select.
const targets = route(async (req, res) => {
    const type = choice(req.query.targetType, types);
    const f = {
        status: "published",
        ...(type === "studyMaterial" ? {} : { chapterId: { $in: await allowedChapters(req.user) } })
    };
    if (req.query.q)
        f[type === "question" ? "stem" : "title"] = search(req.query.q);
    const rows = await model(type).find(f).select("stem title chapterId").sort({ createdAt: -1 }).limit(100).lean();
    ok(res, rows.map(record => ({
        _id: record._id,
        title: label(type, record),
        chapterId: record.chapterId
    })));
});

// Return only records the current user is allowed to see.
const list = route(async (req, res) => {
    const records = await Bookmark.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(200).lean();
    const chapters = await allowedChapters(req.user);
    const available = await Promise.all(records.map(async (record) => {
        let Model;
        try {
            Model = model(record.targetType);
        }
        catch (error) {
            if (error.status !== 503)
                throw error;
            return {
                ...record,
                title: "Feature unavailable",
                available: false
            };
        }
        const target = await Model.findOne({
            _id: record.targetId,
            status: "published",
            ...(record.targetType === "studyMaterial" ? {} : { chapterId: { $in: chapters } })
        }).select("stem title expression explanation correctOptionKey options description format chapterId").lean();
        return {
            ...record,
            title: target ? label(record.targetType, target) : "Content unavailable",
            available: Boolean(target),
            target
        };
    }));
    ok(res, available);
});

// Validate input, check permissions and save a new record.
const create = route(async (req, res) => {
    const targetType = choice(req.body.targetType, types), targetId = id(req.body.targetId);
    check(await model(targetType).exists({
        _id: targetId,
        status: "published",
        ...(targetType === "studyMaterial" ? {} : { chapterId: { $in: await allowedChapters(req.user) } })
    }), 404, "Published content not found");
    const patch = {};
    if (req.body.personalNote !== undefined) patch.personalNote = text(req.body.personalNote, 500, false);
    const item = await Bookmark.findOneAndUpdate({
        userId: req.user._id,
        targetType,
        targetId
    }, { $set: patch }, {
        upsert: true,
        new: true,
        runValidators: true
    });
    ok(res, item, "Bookmark saved", 201);
});

// Delete only a bookmark owned by the logged-in student.
const remove = route(async (req, res) => {
    const result = await Bookmark.deleteOne({
        _id: id(req.params.id),
        userId: req.user._id
    });
    check(result.deletedCount, 404, "Bookmark not found");
    ok(res, null, "Bookmark removed");
});

module.exports = {
    targets,
    list,
    create,
    remove,
    allowedChapters
};
