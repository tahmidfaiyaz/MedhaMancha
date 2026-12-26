// Handle saved answers, deadlines, focus events and results.

const Attempt = require("../models/ExamAttempt");
const { check, id, choice, same, ok, route } = require("../utils/module1");
const { scoreAttempt, publicAttempt } = require("../services/examScoring");

// Load the requested record and check access before using it
async function load(req) {
    const attempt = await Attempt.findOne({
        _id: id(req.params.id),
        userId: req.user._id,
    });
    check(attempt, 404, "Attempt not found");
    return attempt;
}

// Calculate the final score when submitted or when the server deadline passes
async function finalize(attempt, force = false) {
    for (let retry = 0; retry < 5; retry++) {
        if (attempt.status !== "in_progress") return attempt;

        const now = new Date();
        const expired = attempt.deadlineAt <= now;

        if (!force && !expired) return attempt;

        const scores = scoreAttempt(
            attempt.questionSnapshots,
            attempt.answers,
            attempt.markingRules,
        );
        const result = await Attempt.findOneAndUpdate(
            {
                _id: attempt._id,
                status: "in_progress",
                revision: attempt.revision,
            },
            {
                $set: {
                    ...scores,
                    submittedAt: now,
                    status: expired ? "expired" : "submitted",
                },
                $inc: { revision: 1 },
            },
            { new: true },
        );

        if (result) return result;

        attempt = await Attempt.findById(attempt._id);
    }
    check(false, 409, "Attempt changed; retry");
}

// Return only records the current user is allowed to see
const list = route(async (req, res) => {
    const pending = await Attempt.find({
        userId: req.user._id,
        status: "in_progress",
        deadlineAt: { $lte: new Date() },
    }).limit(100);

    for (const attempt of pending) await finalize(attempt);
    ok(
        res,
        await Attempt.find({ userId: req.user._id })
            .select("-questionSnapshots -answers")
            .sort({ createdAt: -1 })
            .limit(100)
            .lean(),
    );
});

// Return the selected record after the access checks
const detail = route(async (req, res) =>
    ok(res, publicAttempt(await finalize(await load(req)))),
);

// Save the selected answer only while the attempt is active
const answers = route(async (req, res) => {
    const attempt = await finalize(await load(req));
    check(attempt.status === "in_progress", 409, "Exam has ended");
    const questionId = id(req.body.questionId);
    const question = attempt.questionSnapshots.find((q) =>
        same(q.questionId, questionId),
    );
    check(question, 400, "Question is not part of this attempt");
    const selectedOptionKey =
        req.body.selectedOptionKey === null
            ? null
            : choice(
                  req.body.selectedOptionKey,
                  question.options.map((o) => o.key),
              );
    const updated = attempt.answers
        .filter((a) => !same(a.questionId, questionId))
        .map((a) => ({
            questionId: a.questionId,
            selectedOptionKey: a.selectedOptionKey,
        }));

    if (selectedOptionKey) updated.push({ questionId, selectedOptionKey });

    const saved = await Attempt.findOneAndUpdate(
        {
            _id: attempt._id,
            status: "in_progress",
            revision: attempt.revision,
            deadlineAt: { $gt: new Date() },
        },
        {
            $set: { answers: updated },
            $inc: { revision: 1 },
        },
        { new: true },
    );

    check(saved, 409, "Attempt changed or time expired; reload");
    ok(res, publicAttempt(saved), "Answer saved");
});

// Record a focus-change event without trusting it as proof of cheating
const event = route(async (req, res) => {
    const attempt = await finalize(await load(req));
    check(
        attempt.status === "in_progress" && attempt.antiCheatEnabled,
        409,
        "Exam is not active",
    );
    choice(req.body.type, ["blur"]);
    const saved = await Attempt.findOneAndUpdate(
        {
            _id: attempt._id,
            status: "in_progress",
            deadlineAt: { $gt: new Date() },
        },
        { $inc: { blurCount: 1 } },
        { new: true },
    );

    check(saved, 409, "Attempt changed or time expired; reload");
    ok(res, publicAttempt(saved), "Focus change recorded");
});

// Finalize the current student's attempt and return the result
const submit = route(async (req, res) =>
    ok(
        res,
        publicAttempt(await finalize(await load(req), true)),
        "Exam evaluated",
    ),
);

// Return explanations and scores only for finalized attempts
const result = route(async (req, res) => {
    const attempt = await finalize(await load(req));
    check(
        attempt.status !== "in_progress",
        409,
        "Submit the exam before reviewing answers",
    );
    ok(res, publicAttempt(attempt));
});

module.exports = {
    finalize,
    list,
    detail,
    answers,
    event,
    submit,
    result,
};
