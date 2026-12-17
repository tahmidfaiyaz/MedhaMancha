// Return the logged-in student's subject performance analytics.

const Attempt = require("../models/ExamAttempt");
const { ok, route } = require("../utils/module1");
const { finalize } = require("./examAttemptController");
const { buildAnalytics } = require("../services/performanceAnalytics");

const summary = route(async (req, res) => {
    // Score attempts whose time ran out while the student was away, so they are counted too
    const overdue = await Attempt.find({
        userId: req.user._id,
        status: "in_progress",
        deadlineAt: { $lte: new Date() },
    });

    for (const attempt of overdue) await finalize(attempt);

    // Load only the finished attempts of this student, oldest first, with the subject name
    const attempts = await Attempt.find({
        userId: req.user._id,
        status: { $in: ["submitted", "expired"] },
    })
        .select(
            "subjectId submittedAt correctCount answers " +
                "questionSnapshots.questionId questionSnapshots.correctOptionKey " +
                "questionSnapshots.chapterId questionSnapshots.chapterName",
        )
        .populate("subjectId", "name")
        .sort({ submittedAt: 1 })
        .lean();

    ok(res, buildAnalytics(attempts));
});

module.exports = { summary };
