// Board-standard CQ practice: students answer, reveal model answers and self-score;
// verified educators write CQs and administrators approve them.

const Question = require("../models/Question");
const Chapter = require("../models/Chapter");
const Subject = require("../models/Subject");
const Attempt = require("../models/CQAttempt");
const { CQ_PARTS } = require("../constants/cqRubric");
const {
    check,
    id,
    same,
    text,
    choice,
    ok,
    route,
    ownSubject,
    subject,
    chapter,
    subtopic,
    search
} = require("../utils/module1");
const { isBoardFormat, scoreEvaluation, publicAttempt } = require("../services/cqScoring");

const STATUSES = ["draft", "pending", "published", "rejected", "archived"];

// ---------- Student helpers ----------

// Check that the subject matches the student's level and group.
function inProfile(user, s) {
    const profile = user.academicProfile || {};
    check(s.level === profile.level && s.groups.includes(profile.group), 403, "Subject is outside your academic profile");
}

// Load the current student's attempt.
async function loadAttempt(req) {
    const attempt = await Attempt.findOne({ _id: id(req.params.id), userId: req.user._id });
    check(attempt, 404, "Attempt not found");
    return attempt;
}

// Save a change only if nobody else changed the attempt first.
async function saveAttempt(attempt, filter, update) {
    const saved = await Attempt.findOneAndUpdate(
        { _id: attempt._id, revision: attempt.revision, ...filter },
        { ...update, $inc: { revision: 1 } },
        { new: true, runValidators: true }
    );
    check(saved, 409, "Attempt changed; reload first");
    return saved;
}

// ---------- Student endpoints ----------

// List published CQs for the student's subjects, without model answers.
const list = route(async (req, res) => {
    const profile = req.user.academicProfile || {};
    let subjectIds;
    if (req.query.subjectId) {
        const s = await subject(req.query.subjectId);
        inProfile(req.user, s);
        subjectIds = [s._id];
    } else {
        subjectIds = await Subject.distinct("_id", { isActive: true, level: profile.level, groups: profile.group });
    }
    let chapterIds = await Chapter.distinct("_id", { subjectId: { $in: subjectIds }, isActive: true });
    if (req.query.chapterId) {
        const c = await chapter(req.query.chapterId);
        chapterIds = chapterIds.filter(x => same(x, c._id));
    }
    const filter = { type: "cq", status: "published", chapterId: { $in: chapterIds } };
    if (req.query.q)
        filter.stem = search(req.query.q);
    ok(res, await Question.find(filter)
        .select("stem chapterId difficulty cqParts.key cqParts.prompt cqParts.marks")
        .populate("chapterId", "name chapterNumber subjectId")
        .sort({ createdAt: -1 })
        .limit(100)
        .lean());
});

// Start (or resume) a self-evaluation attempt for one published CQ.
const start = route(async (req, res) => {
    const question = await Question.findOne({ _id: id(req.params.id), type: "cq", status: "published" });
    check(question, 404, "Creative question not found");
    const ch = await chapter(String(question.chapterId));
    const s = await subject(String(ch.subjectId));
    inProfile(req.user, s);

    const open = await Attempt.findOne({ userId: req.user._id, questionId: question._id, status: "in_progress" });
    if (open)
        return ok(res, publicAttempt(open), "Resumed your unfinished attempt");

    const attempt = await Attempt.create({
        userId: req.user._id,
        questionId: question._id,
        subjectId: s._id,
        snapshot: {
            version: question.version,
            stem: question.stem,
            diagrams: question.diagrams.map(d => ({ url: d.url, caption: d.caption })),
            chapterId: ch._id,
            chapterName: ch.name,
            subjectName: s.name,
            parts: question.cqParts.map(p => ({ key: p.key, prompt: p.prompt, marks: p.marks, modelAnswer: p.modelAnswer }))
        },
        answers: question.cqParts.map(p => ({ partKey: p.key, answerText: "" }))
    });
    ok(res, publicAttempt(attempt), "Practice started", 201);
});

// Return the student's attempt history without the full question text.
const attempts = route(async (req, res) => ok(res, await Attempt.find({ userId: req.user._id })
    .select("questionId status totalScore maxScore percentage grade createdAt submittedAt evaluatedAt snapshot.stem snapshot.chapterName snapshot.subjectName")
    .sort({ createdAt: -1 })
    .limit(100)
    .lean()));

// Return one attempt; model answers stay hidden until it is submitted.
const attemptDetail = route(async (req, res) => ok(res, publicAttempt(await loadAttempt(req))));

// Save the student's written answers while the attempt is in progress.
const saveAnswers = route(async (req, res) => {
    const attempt = await loadAttempt(req);
    check(attempt.status === "in_progress", 409, "Answers are locked after submission");
    check(Array.isArray(req.body.answers), 400, "Invalid answers");
    const byKey = new Map(req.body.answers.map(a => [a?.partKey, a?.answerText]));
    const answers = attempt.snapshot.parts.map(part => ({
        partKey: part.key,
        answerText: byKey.has(part.key)
            ? text(byKey.get(part.key) ?? "", 5000, false)
            : attempt.answers.find(a => a.partKey === part.key)?.answerText || ""
    }));
    const saved = await saveAttempt(attempt, { status: "in_progress" }, { $set: { answers } });
    ok(res, publicAttempt(saved), "Answers saved");
});

// Lock the answers and reveal model answers and marking criteria.
const submit = route(async (req, res) => {
    const attempt = await loadAttempt(req);
    check(attempt.status === "in_progress", 409, "Attempt already submitted");
    const saved = await saveAttempt(attempt, { status: "in_progress" }, {
        $set: { status: "submitted", submittedAt: new Date() }
    });
    ok(res, publicAttempt(saved), "Model answers revealed. Now score your work.");
});

// Save the student's self-scores against the rubric; can be revised later.
const evaluate = route(async (req, res) => {
    const attempt = await loadAttempt(req);
    check(attempt.status !== "in_progress", 409, "Submit your answers before self-evaluating");
    const result = scoreEvaluation(attempt.snapshot.parts, req.body.scores);
    const answers = attempt.answers.map(a => ({
        partKey: a.partKey,
        answerText: a.answerText,
        selfScore: result.results.find(r => r.partKey === a.partKey)?.selfScore
    }));
    const saved = await saveAttempt(attempt, { status: { $in: ["submitted", "evaluated"] } }, {
        $set: {
            answers,
            status: "evaluated",
            totalScore: result.totalScore,
            maxScore: result.maxScore,
            percentage: result.percentage,
            grade: result.grade,
            evaluatedAt: new Date()
        }
    });
    ok(res, publicAttempt(saved), "Self-evaluation saved");
});

// ---------- Staff helpers ----------

// Validate the stem, four board-format parts and difficulty.
function cqFields(body) {
    check(Array.isArray(body.cqParts), 400, "Provide all four CQ parts");
    const cqParts = CQ_PARTS.map((expected, i) => ({
        key: expected.key,
        prompt: text(body.cqParts[i]?.prompt, 2000),
        marks: expected.marks,
        modelAnswer: text(body.cqParts[i]?.modelAnswer, 8000)
    }));
    check(isBoardFormat(cqParts), 400, "CQ must follow the board format");
    return {
        stem: text(body.stem, 5000),
        cqParts,
        difficulty: choice(body.difficulty || "medium", ["easy", "medium", "hard"])
    };
}

// Load a CQ and check the staff member may work on its subject.
async function loadCQ(req, own = true) {
    const item = await Question.findOne({ _id: id(req.params.id), type: "cq" });
    check(item, 404, "Creative question not found");
    const ch = await chapter(String(item.chapterId));
    ownSubject(req.user, ch.subjectId);
    if (own)
        check(req.user.role === "admin" || same(item.createdBy, req.user._id), 403, "Only the author or admin may edit this question");
    return item;
}

// ---------- Staff endpoints ----------

// List CQs: educators see their own, admins see all (filter by status for approvals).
const staffList = route(async (req, res) => {
    const subjectIds = req.user.role === "admin" ? null : req.user.educatorProfile.subjectIds;
    let chapterIds = await Chapter.distinct("_id", {
        isActive: true,
        ...(subjectIds ? { subjectId: { $in: subjectIds } } : {})
    });
    if (req.query.chapterId) {
        const c = await chapter(req.query.chapterId);
        chapterIds = chapterIds.filter(x => same(x, c._id));
    }
    const filter = { type: "cq", chapterId: { $in: chapterIds } };
    if (req.user.role !== "admin")
        filter.createdBy = req.user._id;
    if (req.query.status)
        filter.status = choice(req.query.status, STATUSES);
    if (req.query.q)
        filter.stem = search(req.query.q);
    ok(res, await Question.find(filter)
        .select("-diagrams")
        .populate("chapterId", "name chapterNumber subjectId")
        .populate("createdBy", "name")
        .sort({ createdAt: -1 })
        .limit(100)
        .lean());
});

// Create a CQ as a draft or submit it for admin approval.
const create = route(async (req, res) => {
    const ch = await chapter(req.body.chapterId);
    ownSubject(req.user, ch.subjectId);
    const status = choice(req.body.status || "pending", ["draft", "pending"]);
    const item = await Question.create({
        ...cqFields(req.body),
        chapterId: ch._id,
        subtopicId: subtopic(ch, req.body.subtopicId),
        type: "cq",
        createdBy: req.user._id,
        status
    });
    ok(res, item, status === "draft" ? "Draft saved" : "Submitted for approval", 201);
});

// Edit a CQ; any edit clears approval and goes back to draft or pending.
const update = route(async (req, res) => {
    const item = await loadCQ(req);
    const version = req.body.version;
    check(Number.isInteger(version) && version === item.version, 409, "Question changed; reload first");
    const ch = await chapter(req.body.chapterId || String(item.chapterId));
    ownSubject(req.user, ch.subjectId);
    const patch = {
        ...cqFields(req.body),
        chapterId: ch._id,
        subtopicId: subtopic(ch, req.body.subtopicId || undefined) || null,
        status: choice(req.body.status || "pending", ["draft", "pending"]),
        approvedBy: null,
        approvedAt: null,
        version: version + 1
    };
    await new Question({ ...item.toObject(), ...patch }).validate();
    const updated = await Question.findOneAndUpdate(
        { _id: item._id, version },
        { $set: patch },
        { new: true, runValidators: true }
    );
    check(updated, 409, "Question changed; reload first");
    ok(res, updated, patch.status === "draft" ? "Draft saved" : "Submitted for approval");
});

// Admin publishes or rejects a pending CQ.
const review = route(async (req, res) => {
    const item = await loadCQ(req, false);
    check(item.status === "pending", 409, "Only pending questions can be reviewed");
    check(req.body.version === item.version, 409, "Question changed; reload first");
    const patch = {
        status: choice(req.body.status, ["published", "rejected"]),
        approvedBy: req.user._id,
        approvedAt: new Date()
    };
    await new Question({ ...item.toObject(), ...patch }).validate();
    const updated = await Question.findOneAndUpdate(
        { _id: item._id, version: item.version, status: "pending" },
        { $set: patch },
        { new: true, runValidators: true }
    );
    check(updated, 409, "Question changed; reload first");
    ok(res, updated, "Review saved");
});

module.exports = {
    list,
    start,
    attempts,
    attemptDetail,
    saveAnswers,
    submit,
    evaluate,
    staffList,
    create,
    update,
    review
};
