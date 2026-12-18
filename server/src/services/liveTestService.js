// Module 3: database work for live model tests: freezing the paper, reminders,
// scoring attempts and publishing the nationwide and board-wise ranking.

const { randomInt } = require("node:crypto");
const LiveTest = require("../models/LiveTest");
const Attempt = require("../models/LiveTestAttempt");
const Question = require("../models/Question");
const Chapter = require("../models/Chapter");
const User = require("../models/User");
const { check, same } = require("../utils/module1");
const { scoreAttempt, publicAttempt } = require("./examScoring");
const { phase, accuracy, rankResults } = require("./liveRanking");

// Published MCQs with a valid key, the same rule the mock exam pool uses.
const PUBLISHED_MCQ = {
    type: "mcq",
    status: "published",
    correctOptionKey: { $in: ["A", "B", "C", "D"] }
};

// Check the hand-picked questions: published MCQs from active chapters of this subject.
// Returns the IDs in the chosen order and the chapters they cover.
async function pickQuestions(subjectId, questionIds) {
    const chapters = await Chapter.find({ subjectId, isActive: true }).select("_id").lean();
    const found = await Question.find({
        ...PUBLISHED_MCQ,
        _id: { $in: questionIds },
        chapterId: { $in: chapters.map(c => c._id) }
    }).select("chapterId").lean();
    check(found.length === questionIds.length, 400,
        `${questionIds.length - found.length} selected question(s) are not published MCQs of this subject`);
    const chapterIds = [...new Set(found.map(q => String(q.chapterId)))];
    return { questionIds, chapterIds };
}

// Published MCQs that staff can pick from, filtered by chapter and search text.
async function questionBank(subjectId, { chapterId, search } = {}) {
    const chapters = await Chapter.find({ subjectId, isActive: true }).select("name chapterNumber").lean();
    const ids = chapterId ? chapters.filter(c => same(c._id, chapterId)).map(c => c._id) : chapters.map(c => c._id);
    const filter = { ...PUBLISHED_MCQ, chapterId: { $in: ids } };
    if (search)
        filter.stem = search;
    const questions = await Question.find(filter)
        .select("stem options correctOptionKey difficulty chapterId diagrams")
        .sort({ chapterId: 1, createdAt: 1 })
        .limit(300)
        .lean();
    return questions.map(q => {
        const chapter = chapters.find(c => same(c._id, q.chapterId));
        return {
            _id: q._id,
            stem: q.stem,
            options: q.options,
            correctOptionKey: q.correctOptionKey,
            difficulty: q.difficulty,
            hasDiagram: Boolean(q.diagrams?.length),
            chapterId: q.chapterId,
            chapterName: chapter ? `Chapter ${chapter.chapterNumber}: ${chapter.name}` : "Chapter"
        };
    });
}

// Copy the picked questions, in the chosen order, into the frozen paper.
async function buildPaper(test) {
    const questions = await Question.find({ ...PUBLISHED_MCQ, _id: { $in: test.questionIds } }).lean();
    const missing = test.questionIds.length - questions.length;
    check(!missing, 409, `${missing} selected question(s) are no longer published; edit the draft first`);

    const chapters = await Chapter.find({ _id: { $in: questions.map(q => q.chapterId) } }).select("name").lean();
    const paper = test.questionIds.map(questionId => {
        const q = questions.find(item => same(item._id, questionId));
        return {
            questionId: q._id,
            version: q.version,
            stem: q.stem,
            options: q.options,
            diagrams: (q.diagrams || []).map(d => ({ url: d.url, caption: d.caption })),
            correctOptionKey: q.correctOptionKey,
            explanation: q.explanation,
            chapterId: q.chapterId,
            chapterName: chapters.find(c => same(c._id, q.chapterId))?.name || "Chapter"
        };
    });
    check(Buffer.byteLength(JSON.stringify(paper), "utf8") < 12 * 1024 * 1024, 409,
        "Question diagrams are too large for one paper; choose fewer questions");
    return paper;
}

// Queue Member 4's "Upcoming live model test" reminder for every eligible student.
// A reminder failure must not undo the schedule, so errors are only logged.
async function notifyStudents(test) {
    try {
        // Loaded here so live tests still work if the notifications feature is not installed.
        const { scheduleLiveTest } = require("./notificationScheduler");
        const students = await User.find({
            role: "student",
            accountStatus: "active",
            "academicProfile.level": test.level,
            "academicProfile.group": { $in: test.groups }
        }).select("_id").lean();
        for (let i = 0; i < students.length; i += 200) {
            await Promise.all(students.slice(i, i + 200).map(student =>
                scheduleLiveTest(student._id, String(test._id), test.title, test.startsAt)));
        }
        return students.length;
    } catch (error) {
        console.error("Live test reminders failed:", error.message);
        return 0;
    }
}

// Hide reminders for a cancelled test.
async function withdrawNotifications(test) {
    try {
        const Notification = require("../models/Notification");
        await Notification.updateMany(
            { type: "live_test", eventKey: { $regex: `^live:${test._id}:` }, archivedAt: null },
            { $set: { archivedAt: new Date() } }
        );
    } catch (error) {
        console.error("Live test reminder withdrawal failed:", error.message);
    }
}

// Freeze the paper and open the test to students (administrators only).
async function scheduleTest(test, admin) {
    check(test.status === "draft", 409, "Only a draft can be scheduled");
    check(new Date(test.startsAt).getTime() >= Date.now() + 60 * 1000, 400,
        "Start time must be at least one minute from now; edit the draft first");
    const paper = await buildPaper(test);
    const scheduled = await LiveTest.findOneAndUpdate(
        { _id: test._id, status: "draft" },
        { $set: { status: "scheduled", paper, scheduledBy: admin._id, scheduledAt: new Date() } },
        { returnDocument: "after" }
    );
    check(scheduled, 409, "Test changed; reload first");
    const notified = await notifyStudents(scheduled);
    return { test: scheduled, notified };
}

// Shuffle question order for each student so neighbours do not share an order
// (everyone still gets exactly the same questions).
function shuffled(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = randomInt(i + 1);
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

// Score an attempt once it is submitted or the common deadline passes.
async function finalizeAttempt(attempt, force = false) {
    for (let retry = 0; retry < 5; retry++) {
        if (attempt.status !== "in_progress")
            return attempt;
        const now = new Date();
        const expired = attempt.deadlineAt <= now;
        if (!force && !expired)
            return attempt;

        const scores = scoreAttempt(attempt.questionSnapshots, attempt.answers, attempt.markingRules);
        const result = await Attempt.findOneAndUpdate(
            { _id: attempt._id, status: "in_progress", revision: attempt.revision },
            {
                $set: {
                    ...scores,
                    accuracy: accuracy(scores.correctCount, scores.incorrectCount),
                    submittedAt: expired ? attempt.deadlineAt : now,
                    status: expired ? "expired" : "submitted"
                },
                $inc: { revision: 1 }
            },
            { returnDocument: "after" }
        );
        if (result)
            return result;
        attempt = await Attempt.findById(attempt._id);
    }
    check(false, 409, "Attempt changed; retry");
}

// Rank every attempt once, after the window closes. A short lock stops two requests
// from ranking at the same time; a crashed run unlocks itself after two minutes.
async function publishResults(testId) {
    const now = new Date();
    const test = await LiveTest.findOneAndUpdate(
        {
            _id: testId,
            status: "scheduled",
            endsAt: { $lte: now },
            resultsPublishedAt: null,
            $or: [{ rankingLockUntil: null }, { rankingLockUntil: { $lt: now } }]
        },
        { $set: { rankingLockUntil: new Date(now.getTime() + 2 * 60 * 1000) } },
        { returnDocument: "after" }
    );
    if (!test)
        return LiveTest.findById(testId);

    try {
        const open = await Attempt.find({ liveTestId: test._id, status: "in_progress" });
        for (const attempt of open)
            await finalizeAttempt(attempt, true);

        const finished = await Attempt.find({ liveTestId: test._id, status: { $in: ["submitted", "expired"] } })
            .select("userId boardCode score accuracy")
            .populate("userId", "name")
            .lean();

        const ranking = rankResults(finished.map(a => ({
            id: a._id,
            userId: a.userId?._id || a.userId,
            name: a.userId?.name || "Student",
            boardCode: a.boardCode,
            score: a.score || 0,
            accuracy: a.accuracy || 0
        })));

        const updates = ranking.results.map(row => ({
            updateOne: {
                filter: { _id: row.id },
                update: {
                    $set: {
                        nationalRank: row.nationalRank,
                        boardRank: row.boardRank,
                        percentile: row.percentile,
                        nationalParticipants: row.nationalParticipants,
                        boardParticipants: row.boardParticipants,
                        rankedAt: now
                    }
                }
            }
        }));
        for (let i = 0; i < updates.length; i += 500)
            await Attempt.bulkWrite(updates.slice(i, i + 500), { ordered: false });

        return await LiveTest.findOneAndUpdate(
            { _id: test._id, resultsPublishedAt: null },
            {
                $set: {
                    status: "completed",
                    resultsPublishedAt: now,
                    rankingLockUntil: null,
                    participantCount: ranking.participantCount,
                    averageScore: ranking.averageScore,
                    highestScore: ranking.highestScore,
                    maxScore: test.questionCount * test.marksPerCorrect,
                    nationalTop: ranking.nationalTop,
                    boardResults: ranking.boardResults
                }
            },
            { returnDocument: "after" }
        ) || LiveTest.findById(test._id);
    } catch (error) {
        await LiveTest.updateOne({ _id: test._id }, { $set: { rankingLockUntil: null } });
        throw error;
    }
}

// Publish results on the first request after the window closes.
async function ensureResults(test) {
    return phase(test) === "closed" ? publishResults(test._id) : test;
}

// Answer keys and scores stay hidden until the window closes for everyone,
// so an early finisher cannot pass answers to students still writing.
function publicLiveAttempt(attempt, test) {
    const value = typeof attempt.toObject === "function" ? attempt.toObject() : attempt;
    const revealed = new Date(test.endsAt).getTime() <= Date.now();
    const base = publicAttempt(revealed ? value : { ...value, status: "in_progress" });
    const result = { ...base, status: value.status };
    if (!revealed) {
        for (const field of ["correctCount", "incorrectCount", "unansweredCount", "score", "accuracy"])
            delete result[field];
    }
    return {
        ...result,
        revealed,
        serverTime: new Date(),
        liveTest: {
            _id: test._id,
            title: test.title,
            startsAt: test.startsAt,
            endsAt: test.endsAt,
            resultsPublishedAt: test.resultsPublishedAt,
            phase: phase(test)
        }
    };
}

module.exports = {
    pickQuestions,
    questionBank,
    buildPaper,
    notifyStudents,
    withdrawNotifications,
    scheduleTest,
    shuffled,
    finalizeAttempt,
    publishResults,
    ensureResults,
    publicLiveAttempt
};
