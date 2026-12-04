// Accept student reports and handle educator review, correction and dismissal.

const ErrorReport = require("../models/ErrorReport");
const Question = require("../models/Question");
const Chapter = require("../models/Chapter");
const { saveVersion } = require("./questionController");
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
    optionalModel,
    verified,
    search
} = require("../utils/module1");

const targetTypes = ["question", "studyMaterial"];

const reasons = ["typo", "incorrect_answer", "ambiguous", "outdated_material", "other"];

// Resolve the model for the validated target type.
function model(type) {
    return type === "question" ? Question : optionalModel("StudyMaterial");
}

// Find the published question or material linked to the report.
async function target(type, targetId) {
    const item = await model(type).findById(id(targetId));
    check(item, 404, "Content not found");
    const ch = await chapter(String(item.chapterId));
    return {
        item,
        ch
    };
}

// Limit educator reports to assigned subjects; administrators can see all.
function staffFilter(user) {
    return user.role === "admin" ? {} : { subjectId: { $in: user.educatorProfile.subjectIds } };
}

// Find available targets the current user can select.
const targets = route(async (req, res) => {
    const type = choice(req.query.targetType, targetTypes);
    const f = { status: "published" };
    if (req.query.q)
        f[type === "question" ? "stem" : "title"] = search(req.query.q);
    const rows = await model(type).find(f).select("stem title version chapterId").limit(100).lean();
    ok(res, rows.map(r => ({
        _id: r._id,
        title: r.stem || r.title,
        version: r.version
    })));
});

// Validate input, check permissions and save a new record.
const create = route(async (req, res) => {
    const type = choice(req.body.targetType, targetTypes);
    const { item, ch } = await target(type, req.body.targetId);
    check(item.status === "published", 400, "Only published content can be reported");
    const version = req.body.targetVersion ?? item.version;
    check(Number.isInteger(version) && version > 0 && version <= item.version, 400, "Invalid target version");
    const report = await ErrorReport.create({
        reportedBy: req.user._id,
        targetType: type,
        targetId: item._id,
        targetVersion: version,
        subjectId: ch.subjectId,
        reason: choice(req.body.reason, reasons),
        description: text(req.body.description, 2000)
    });
    ok(res, report, "Report submitted", 201);
});

// Return only records the current user is allowed to see.
const list = route(async (req, res) => {
    const filter = req.user.role === "student" ? { reportedBy: req.user._id } : staffFilter(req.user);
    if (req.query.status)
        filter.status = choice(req.query.status, ["pending", "under_review", "resolved", "dismissed"]);
    ok(res, await ErrorReport.find(filter).sort({ createdAt: -1 }).limit(100).lean());
});

// Load the requested record and check access before using it.
async function load(req) {
    const item = await ErrorReport.findById(id(req.params.id));
    check(item, 404, "Report not found");
    if (req.user.role === "student")
        check(same(item.reportedBy, req.user._id), 403, "Not your report");
    else
        ownSubject(req.user, item.subjectId);
    return item;
}

// Return the selected record after the access checks.
const detail = route(async (req, res) => {
    const report = await load(req);
    const result = report.toObject();
    if (req.user.role !== "student") {
        const { item, ch } = await target(report.targetType, String(report.targetId));
        ownSubject(req.user, ch.subjectId);
        result.target = item.toObject();
        delete result.target.fileUrl;
    }
    ok(res, result);
});

// Apply the authorized review or approval decision.
const review = route(async (req, res) => {
    const report = await load(req);
    const saved = await ErrorReport.findOneAndUpdate({
        _id: report._id,
        status: "pending"
    }, { $set: { status: "under_review" } }, { new: true });
    check(saved, 409, "Report already reviewed");
    ok(res, saved);
});

// Correct the reported question and record the resolution.
const resolve = route(async (req, res) => {
    const report = await load(req);
    check(["pending", "under_review"].includes(report.status), 409, "Report already closed");
    check(report.targetType === "question", 400, "Use a material revision for study materials");
    const { item, ch } = await target("question", String(report.targetId));
    ownSubject(req.user, ch.subjectId);
    check(item.type === "mcq" && item.version === report.targetVersion, 409, "Question has changed since this report; inspect the current version and dismiss stale reports if appropriate");
    const correctedAnswer = choice(req.body.correctOptionKey, ["A", "B", "C", "D"]);
    const resolutionNote = text(req.body.resolutionNote, 2000);
    const patch = {
        correctOptionKey: correctedAnswer,
        stem: text(req.body.stem || item.stem, 5000),
        explanation: text(req.body.explanation ?? item.explanation ?? "", 5000, false),
        status: "pending",
        approvedBy: null,
        approvedAt: null
    };
    const updated = await saveVersion(item, patch, report.targetVersion);
    const saved = await ErrorReport.findOneAndUpdate({
        _id: report._id,
        status: { $in: ["pending", "under_review"] }
    }, {
        $set: {
            status: "resolved",
            resolvedBy: req.user._id,
            resolvedAt: new Date(),
            resolvedVersion: updated.version,
            resolutionNote,
            previousAnswer: item.correctOptionKey,
            correctedAnswer
        }
    }, { new: true });
    check(saved, 409, "Question updated but report changed concurrently; reconcile in the audit log");
    ok(res, saved, "Correction saved; question awaits admin approval");
});

// Dismiss a report without modifying the original content.
const dismiss = route(async (req, res) => {
    const report = await load(req);
    const resolutionNote = text(req.body.resolutionNote, 2000);
    const saved = await ErrorReport.findOneAndUpdate({
        _id: report._id,
        status: { $in: ["pending", "under_review"] }
    }, {
        $set: {
            status: "dismissed",
            resolvedBy: req.user._id,
            resolvedAt: new Date(),
            resolutionNote
        }
    }, { new: true });
    check(saved, 409, "Report already closed");
    ok(res, saved);
});

module.exports = {
    targets,
    create,
    list,
    detail,
    review,
    resolve,
    dismiss
};
