// Propose, approve and apply study material revisions.

const Revision = require("../models/MaterialRevision");
const ErrorReport = require("../models/ErrorReport");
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
    pdf
} = require("../utils/module1");

// Use Member 1’s model when installed; otherwise return a clear dependency error.
const materialModel = () => optionalModel("StudyMaterial");

// List accessible study materials for the revision form.
const materials = route(async (req, res) => {
    const Material = materialModel();
    const Chapter = require("../models/Chapter");
    const filter = req.user.role === "admin" ? {} : { subjectId: { $in: req.user.educatorProfile.subjectIds } };
    const chapterIds = await Chapter.distinct("_id", {
        ...filter,
        isActive: true
    });
    ok(res, await Material.find({
        chapterId: { $in: chapterIds },
        status: "published"
    }).select("title description version chapterId").limit(100).lean());
});

// Return only records the current user is allowed to see.
const list = route(async (req, res) => {
    const filter = req.user.role === "admin" ? {} : { subjectId: { $in: req.user.educatorProfile.subjectIds } };
    ok(res, await Revision.find(filter).select("-proposedChanges.fileUrl").sort({ createdAt: -1 }).limit(100).lean());
});

// Validate input, check permissions and save a new record.
const create = route(async (req, res) => {
    const Material = materialModel();
    const material = await Material.findById(id(req.body.materialId));
    check(material?.status === "published", 404, "Published material not found");
    const ch = await chapter(String(material.chapterId));
    ownSubject(req.user, ch.subjectId);
    check(req.body.baseVersion === material.version, 409, "Material changed; reload first");
    let report;
    if (req.body.errorReportId) {
        report = await ErrorReport.findById(id(req.body.errorReportId));
        check(report && report.targetType === "studyMaterial" && same(report.targetId, material._id) && same(report.subjectId, ch.subjectId) && report.targetVersion === material.version && ["pending", "under_review"].includes(report.status), 400, "Report does not match the current material");
    }
    const proposedChanges = {
        title: text(req.body.proposedChanges?.title, 150),
        description: text(req.body.proposedChanges?.description || "", 4000, false)
    };
    if (req.body.proposedChanges?.fileUrl)
        proposedChanges.fileUrl = pdf(req.body.proposedChanges.fileUrl);
    check(proposedChanges.title !== material.title || proposedChanges.description !== material.description || proposedChanges.fileUrl, 400, "No changes proposed");
    const revision = await Revision.create({
        materialId: material._id,
        errorReportId: report?._id,
        subjectId: ch.subjectId,
        baseVersion: material.version,
        proposedChanges,
        revisionNote: text(req.body.revisionNote, 2000),
        proposedBy: req.user._id
    });
    const clean = revision.toObject();
    delete clean.proposedChanges.fileUrl;
    ok(res, clean, "Revision submitted for review", 201);
});

// Apply the authorized review or approval decision.
const review = route(async (req, res) => {
    const status = choice(req.body.status, ["approved", "rejected"]);
    const revision = await Revision.findOneAndUpdate({
        _id: id(req.params.id),
        status: "pending"
    }, {
        $set: {
            status,
            reviewedBy: req.user._id,
            reviewedAt: new Date(),
            reviewNote: text(req.body.reviewNote || "", 2000, false)
        }
    }, { new: true });
    check(revision, 409, "Revision not found or already reviewed");
    ok(res, revision);
});

// Apply an approved revision using a version guard and record the result.
const apply = route(async (req, res) => {
    const Material = materialModel();
    const revision = await Revision.findById(id(req.params.id)).select("+proposedChanges.fileUrl");
    check(revision && ["approved", "applied"].includes(revision.status), 409, "Approve this revision first");
    let material = await Material.findById(revision.materialId);
    check(material, 404, "Material not found");
    if (revision.status !== "applied") {
        if (!same(material.lastRevisionId, revision._id)) {
            const patch = {
                title: revision.proposedChanges.title,
                description: revision.proposedChanges.description,
                lastRevisionId: revision._id,
                approvedBy: req.user._id,
                approvedAt: new Date()
            };
            if (revision.proposedChanges.fileUrl)
                patch.fileUrl = pdf(revision.proposedChanges.fileUrl);
            material = await Material.findOneAndUpdate({
                _id: material._id,
                status: "published",
                version: revision.baseVersion
            }, {
                $set: patch,
                $inc: { version: 1 }
            }, {
                new: true,
                runValidators: true
            });
            check(material, 409, "Material changed after proposal; create a new revision");
        }
        revision.status = "applied";
        revision.appliedAt = new Date();
        revision.appliedVersion = material.version;
        await revision.save();
    }
    if (revision.errorReportId)
        await ErrorReport.updateOne({
            _id: revision.errorReportId,
            status: { $in: ["pending", "under_review"] }
        }, {
            $set: {
                status: "resolved",
                resolvedBy: req.user._id,
                resolvedAt: new Date(),
                resolvedVersion: revision.appliedVersion,
                resolutionNote: revision.revisionNote
            }
        });
    const result = revision.toObject();
    delete result.proposedChanges.fileUrl;
    ok(res, result, "Approved revision applied");
});

// Return the stored file only after checking access.
const file = route(async (req, res) => {
    const revision = await Revision.findById(id(req.params.id)).select("+proposedChanges.fileUrl");
    check(revision, 404, "Revision not found");
    ownSubject(req.user, revision.subjectId);
    check(revision.proposedChanges.fileUrl, 404, "No replacement PDF attached");
    res.set("Cache-Control", "private, no-store");
    res.type("application/pdf").send(Buffer.from(pdf(revision.proposedChanges.fileUrl).split(",")[1], "base64"));
});

module.exports = {
    materials,
    list,
    create,
    review,
    apply,
    file
};
