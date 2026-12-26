// Module 3: Live Model Test & Nationwide Peer Ranking Engine.
// Students sit a scheduled paper in one strict window; staff prepare drafts and
// administrators schedule them. Ranks are published automatically after the window.

const LiveTest = require("../models/LiveTest");
const Attempt = require("../models/LiveTestAttempt");
const Question = require("../models/Question");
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
    verified,
    ownSubject,
    subject,
    chapter,
    search
} = require("../utils/module1");
const { isPremium } = require("../middleware/premiumAccess");
const { phase, canEnter } = require("../services/liveRanking");
const {
    pickQuestions,
    questionBank,
    scheduleTest,
    withdrawNotifications,
    shuffled,
    finalizeAttempt,
    ensureResults,
    publicLiveAttempt
} = require("../services/liveTestService");

const SUMMARY = "-nationalTop -boardResults -rankingLockUntil";

// ---------- Helpers ----------

// A student may only see tests for their own level and group.
function inProfile(user, test) {
    const profile = user.academicProfile || {};
    return test.level === profile.level && (test.groups || []).includes(profile.group);
}

const isStaff = user => user.role === "admin" || verified(user);

// Load the current student's attempt and its test.
async function loadAttempt(req) {
    const attempt = await Attempt.findOne({ _id: id(req.params.id), userId: req.user._id });
    check(attempt, 404, "Attempt not found");
    const test = await LiveTest.findById(attempt.liveTestId).select(SUMMARY);
    check(test, 404, "Live test not found");
    return { attempt, test };
}

// Validate the editable fields of a draft.
async function readDraft(body, user) {
    const s = await subject(body.subjectId);
    ownSubject(user, s._id);

    const questionIds = body.questionIds;
    check(Array.isArray(questionIds) && questionIds.length >= 1 && questionIds.length <= 100, 400,
        "Pick between 1 and 100 questions");
    check(new Set(questionIds).size === questionIds.length, 400, "A question is picked twice");
    const picked = await pickQuestions(s._id, questionIds.map(id));

    const startsAt = new Date(body.startsAt);
    check(typeof body.startsAt === "string" && !Number.isNaN(startsAt.getTime()), 400, "Invalid start time");
    check(startsAt.getTime() >= Date.now() + 60 * 1000, 400, "Start time must be at least one minute from now");

    const durationSeconds = integer(body.durationSeconds, 60, 3 * 3600);
    const lateEntrySeconds = integer(body.lateEntrySeconds ?? Math.min(600, durationSeconds), 0, 3600);
    check(lateEntrySeconds <= durationSeconds, 400, "Late entry cannot be longer than the test");
    check(body.premiumOnly === undefined || typeof body.premiumOnly === "boolean", 400, "Invalid premium setting");

    return {
        title: text(body.title || `Grand ${s.level} Model Test – ${s.name}`, 150),
        description: text(body.description || "", 1000, false),
        subjectId: s._id,
        level: s.level,
        groups: s.groups,
        questionIds: picked.questionIds,
        chapterIds: picked.chapterIds,
        questionCount: picked.questionIds.length,
        durationSeconds,
        lateEntrySeconds,
        negativeMark: choice(body.negativeMark ?? 0, [0, 0.25, 0.5, 1]),
        premiumOnly: Boolean(body.premiumOnly),
        startsAt
    };
}

// Staff can manage their own drafts; administrators can manage every test.
async function loadManaged(req) {
    const test = await LiveTest.findById(id(req.params.id)).select(SUMMARY);
    check(test, 404, "Live test not found");
    check(req.user.role === "admin" || same(test.createdBy, req.user._id), 403, "You can only manage your own live tests");
    return test;
}

const withPhase = test => {
    const value = typeof test.toObject === "function" ? test.toObject() : test;
    return { ...value, phase: phase(value), canEnter: canEnter(value) };
};

// ---------- Student endpoints ----------

// Upcoming, live and recent tests for the student's level and group, with their own attempt.
const list = route(async (req, res) => {
    const profile = req.user.academicProfile || {};
    const since = new Date(Date.now() - 60 * 24 * 3600 * 1000);
    let tests = await LiveTest.find({
        status: { $in: ["scheduled", "completed"] },
        level: profile.level,
        groups: profile.group,
        startsAt: { $gte: since }
    })
        .select(SUMMARY)
        .populate("subjectId", "name")
        .sort({ startsAt: 1 })
        .limit(100);

    // Publish any results that became due since the last visit.
    tests = await Promise.all(tests.map(async test => {
        if (phase(test) !== "closed")
            return test;
        const published = await ensureResults(test);
        return LiveTest.findById(published._id).select(SUMMARY).populate("subjectId", "name");
    }));

    const attempts = await Attempt.find({ userId: req.user._id, liveTestId: { $in: tests.map(t => t._id) } })
        .select("liveTestId status score maxScore nationalRank boardRank percentile nationalParticipants boardParticipants")
        .lean();

    ok(res, {
        serverTime: new Date(),
        tests: tests.map(test => {
            const mine = attempts.find(a => same(a.liveTestId, test._id));
            const value = withPhase(test);
            if (mine && value.phase !== "results")
                for (const field of ["score", "nationalRank", "boardRank", "percentile"])
                    delete mine[field];
            return { ...value, myAttempt: mine || null };
        })
    });
});

// Enter a live test, or resume the student's existing attempt.
const join = route(async (req, res) => {
    const test = await LiveTest.findOne({ _id: id(req.params.id), status: "scheduled" }).select("+paper");
    check(test, 404, "Live test not found");
    check(inProfile(req.user, test), 403, "This test is for a different level or group");

    const existing = await Attempt.findOne({ liveTestId: test._id, userId: req.user._id });
    if (existing)
        return ok(res, publicLiveAttempt(await finalizeAttempt(existing), test), "Existing attempt");

    const current = phase(test);
    check(current !== "upcoming", 409, "This test has not started yet");
    check(canEnter(test), 409, "Entry to this test has closed");
    check(!test.premiumOnly || await isPremium(req.user._id), 403,
        "This live test is for Premium students");
    check(BOARD_CODES.includes(req.user.academicProfile?.boardCode), 400, "Set your education board in your profile first");

    try {
        const attempt = await Attempt.create({
            liveTestId: test._id,
            userId: req.user._id,
            subjectId: test.subjectId,
            title: test.title,
            boardCode: req.user.academicProfile.boardCode,
            questionSnapshots: shuffled(test.paper.map(q => (typeof q.toObject === "function" ? q.toObject() : q))),
            answers: [],
            markingRules: { marksPerCorrect: test.marksPerCorrect, negativeMark: test.negativeMark },
            startedAt: new Date(),
            deadlineAt: test.endsAt
        });
        ok(res, publicLiveAttempt(attempt, test), "Live test started", 201);
    } catch (error) {
        if (error.code !== 11000)
            throw error;
        const again = await Attempt.findOne({ liveTestId: test._id, userId: req.user._id });
        ok(res, publicLiveAttempt(again, test), "Existing attempt");
    }
});

// The student's attempt. Answers and scores appear only after the window closes.
const attemptDetail = route(async (req, res) => {
    const loaded = await loadAttempt(req);
    const attempt = await finalizeAttempt(loaded.attempt);
    let test = loaded.test;
    if (phase(test) === "closed") {
        await ensureResults(test);
        test = await LiveTest.findById(test._id).select(SUMMARY);
    }
    // Re-read so newly published rank fields are included.
    const fresh = test.resultsPublishedAt ? await Attempt.findById(attempt._id) : attempt;
    ok(res, publicLiveAttempt(fresh, test));
});

// Save one answer while the window is open.
const saveAnswer = route(async (req, res) => {
    const { attempt: loaded, test } = await loadAttempt(req);
    const attempt = await finalizeAttempt(loaded);
    check(attempt.status === "in_progress", 409, "This test has ended for you");

    const questionId = id(req.body.questionId);
    const question = attempt.questionSnapshots.find(q => same(q.questionId, questionId));
    check(question, 400, "Question is not part of this test");
    const selectedOptionKey = req.body.selectedOptionKey === null
        ? null
        : choice(req.body.selectedOptionKey, question.options.map(o => o.key));

    const answers = attempt.answers
        .filter(a => !same(a.questionId, questionId))
        .map(a => ({ questionId: a.questionId, selectedOptionKey: a.selectedOptionKey }));
    if (selectedOptionKey)
        answers.push({ questionId, selectedOptionKey });

    const saved = await Attempt.findOneAndUpdate(
        { _id: attempt._id, status: "in_progress", revision: attempt.revision, deadlineAt: { $gt: new Date() } },
        { $set: { answers }, $inc: { revision: 1 } },
        { returnDocument: "after" }
    );
    check(saved, 409, "Attempt changed or time is up; reload");
    ok(res, publicLiveAttempt(saved, test), "Answer saved");
});

// Record a window focus change. It is a warning, not proof of cheating.
const focusEvent = route(async (req, res) => {
    const { attempt: loaded, test } = await loadAttempt(req);
    const attempt = await finalizeAttempt(loaded);
    check(attempt.status === "in_progress" && attempt.antiCheatEnabled, 409, "Test is not active");
    choice(req.body.type, ["blur"]);
    const saved = await Attempt.findOneAndUpdate(
        { _id: attempt._id, status: "in_progress", deadlineAt: { $gt: new Date() } },
        { $inc: { blurCount: 1 } },
        { returnDocument: "after" }
    );
    check(saved, 409, "Attempt changed or time is up; reload");
    ok(res, publicLiveAttempt(saved, test), "Focus change recorded");
});

// Hand in early. The score stays hidden until the window closes.
const submit = route(async (req, res) => {
    const { attempt, test } = await loadAttempt(req);
    ok(res, publicLiveAttempt(await finalizeAttempt(attempt, true), test), "Answers submitted");
});

// Nationwide percentile, board-wise position lists and the student's own rank.
const ranking = route(async (req, res) => {
    let test = await LiveTest.findOne({ _id: id(req.params.id), status: { $in: ["scheduled", "completed"] } })
        .select("-rankingLockUntil")
        .populate("subjectId", "name");
    check(test, 404, "Live test not found");
    if (req.user.role === "student")
        check(inProfile(req.user, test), 403, "This test is for a different level or group");
    else
        check(isStaff(req.user), 403, "Verified educator or administrator required");

    if (phase(test) === "closed") {
        await ensureResults(test);
        test = await LiveTest.findById(test._id).select("-rankingLockUntil").populate("subjectId", "name");
    }
    check(test.resultsPublishedAt, 409,
        phase(test) === "closed"
            ? "Results are being calculated; try again in a minute"
            : "Results are published when the test window closes");

    const mine = req.user.role === "student"
        ? await Attempt.findOne({ liveTestId: test._id, userId: req.user._id })
            .select("boardCode status score maxScore accuracy correctCount incorrectCount unansweredCount nationalRank boardRank percentile nationalParticipants boardParticipants")
            .lean()
        : null;

    ok(res, { test: withPhase(test), me: mine });
});

// ---------- Staff endpoints ----------

// Administrators see every test; educators see the ones they created.
const manageList = route(async (req, res) => {
    const filter = req.user.role === "admin" ? {} : { createdBy: req.user._id };
    const tests = await LiveTest.find(filter)
        .select(SUMMARY)
        .populate("subjectId", "name")
        .populate("createdBy", "name")
        .sort({ startsAt: -1 })
        .limit(100);
    ok(res, tests.map(withPhase));
});

// Published MCQs of one subject for the question picker.
const pool = route(async (req, res) => {
    const s = await subject(req.query.subjectId);
    ownSubject(req.user, s._id);
    let chapterId;
    if (req.query.chapterId) {
        const c = await chapter(req.query.chapterId);
        check(same(c.subjectId, s._id), 400, "Chapter does not belong to this subject");
        chapterId = c._id;
    }
    ok(res, await questionBank(s._id, { chapterId, search: req.query.q ? search(req.query.q) : undefined }));
});

// One test with its picked questions (key included), for editing or checking the paper.
const manageDetail = route(async (req, res) => {
    const test = await loadManaged(req);
    const questions = await Question.find({ _id: { $in: test.questionIds } })
        .select("stem options correctOptionKey status chapterId")
        .populate("chapterId", "name chapterNumber")
        .lean();
    ok(res, {
        ...withPhase(test),
        questions: test.questionIds
            .map(qid => questions.find(q => same(q._id, qid)))
            .filter(Boolean)
            .map(q => ({
                ...q,
                chapterName: q.chapterId ? `Chapter ${q.chapterId.chapterNumber}: ${q.chapterId.name}` : "Chapter"
            }))
    });
});

// Save a new draft.
const create = route(async (req, res) => {
    const fields = await readDraft(req.body, req.user);
    const test = await LiveTest.create({ ...fields, createdBy: req.user._id });
    ok(res, withPhase(test), "Draft saved", 201);
});

// Edit a draft. Scheduled tests are frozen; cancel and create a new one instead.
const update = route(async (req, res) => {
    const test = await loadManaged(req);
    check(test.status === "draft", 409, "Only drafts can be edited");
    const fields = await readDraft({
        subjectId: String(test.subjectId),
        questionIds: test.questionIds.map(String),
        title: test.title,
        description: test.description,
        durationSeconds: test.durationSeconds,
        lateEntrySeconds: test.lateEntrySeconds,
        negativeMark: test.negativeMark,
        premiumOnly: test.premiumOnly,
        startsAt: test.startsAt.toISOString(),
        ...req.body
    }, req.user);
    test.set(fields);
    await test.save();
    ok(res, withPhase(test), "Draft updated");
});

// Freeze the paper, open the test and queue reminders (administrators only).
const schedule = route(async (req, res) => {
    const test = await loadManaged(req);
    const { test: scheduled, notified } = await scheduleTest(test, req.user);
    ok(res, { ...withPhase(scheduled), notified }, `Scheduled. Reminders queued for ${notified} students`);
});

// Cancel a draft or a test that has not started yet.
const cancel = route(async (req, res) => {
    const test = await loadManaged(req);
    check(["draft", "upcoming"].includes(phase(test)), 409, "Only drafts or tests that have not started can be cancelled");
    const cancelled = await LiveTest.findOneAndUpdate(
        test.status === "draft"
            ? { _id: test._id, status: "draft" }
            : { _id: test._id, status: "scheduled", startsAt: { $gt: new Date() } },
        { $set: { status: "cancelled", cancelledAt: new Date() } },
        { returnDocument: "after" }
    ).select(SUMMARY);
    check(cancelled, 409, "Test changed or has started; reload");
    if (test.status === "scheduled")
        await withdrawNotifications(test);
    ok(res, withPhase(cancelled), "Live test cancelled");
});

module.exports = {
    list,
    join,
    attemptDetail,
    saveAnswer,
    focusEvent,
    submit,
    ranking,
    manageList,
    manageDetail,
    pool,
    create,
    update,
    schedule,
    cancel
};
