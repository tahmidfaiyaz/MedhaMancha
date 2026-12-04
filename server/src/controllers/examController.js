// Create private practice exams and select a randomized set of published questions.

const Exam = require("../models/Exam");
const Attempt = require("../models/ExamAttempt");
const Chapter = require("../models/Chapter");
const Question = require("../models/Question");
const {
    check,
    id,
    text,
    integer,
    ok,
    route,
    subject,
    same,
} = require("../utils/module1");
const { publicAttempt } = require("../services/examScoring");

// Limit the exam pool to published MCQs with a valid answer key.
const poolFilter = (chapterIds) => ({
    chapterId: { $in: chapterIds },
    type: "mcq",
    status: "published",
    correctOptionKey: { $in: ["A", "B", "C", "D"] },
});

// Return only records the current user is allowed to see
const list = route(async (req, res) =>
    ok(
        res,
        await Exam.find({
            createdBy: req.user._id,
            status: "published",
        })
            .sort({ createdAt: -1 })
            .limit(100)
            .lean(),
    ),
);

//Validate input, check permissions and save a new record.
const create = route(async (req, res) => {
    const s = await subject(req.body.subjectId);
    const profile = req.user.academicProfile;
    check(
        s.level === profile.level && s.groups.includes(profile.group),
        403,
        "Subject is outside your academic profile",
    );
    const chapterIds = req.body.chapterIds || [];
    check(
        Array.isArray(chapterIds) && chapterIds.length <= 30,
        400,
        "Invalid chapters",
    );

    //retrieve unique IDs of active chapters that belong to the chosen subject.
    const active = await Chapter.distinct("_id", {
        subjectId: s._id,
        isActive: true,
    });

    const selected = chapterIds.length
        ? [...new Set(chapterIds.map(id))]
        : active.map(String);
    check(
        selected.length &&
            selected.every((value) => active.some((x) => same(x, value))),
        400,
        "Invalid chapter selection",
    );
    const questionCount = integer(req.body.questionCount, 1, 30);
    const available = await Question.countDocuments(poolFilter(selected));
    check(
        available >= questionCount,
        409,
        `Only ${available} published MCQsare available for this selection`,
    );

    const durationSeconds = integer(req.body.durationSeconds, 30, 7200);
    const negativeMark = req.body.negativeMark ?? 0;
    check(
        [0, 0.25, 0.5, 1].includes(negativeMark),
        400,
        "Invalid negative marking",
    );

    const exam = await Exam.create({
        title: text(req.body.title || `${s.name} mock exam`, 150),
        subjectId: s._id,
        chapterIds: selected,
        questionCount,
        durationSeconds,
        negativeMark,
        createdBy: req.user._id,
    });
    ok(res, exam, "Exam created", 201);
});

// Select questions and snapshot them with a server-generated deadline

const start = route(async (req, res) => {
    const exam = await Exam.findOne({
        _id: id(req.params.id),
        createdBy: req.user._id,
        status: "published",
    });
    check(exam, 404, "Exam not found");
    const existing = await Attempt.findOne({
        examId: exam._id,
        userId: req.user._id,
    });

    if (existing) {
        return ok(res, publicAttempt(existing), "Existing attempt");
    }

    const questions = await Question.aggregate([
        { $match: poolFilter(exam.chapterIds) },
        { $sample: { size: exam.questionCount } },
    ]);

    check(
        questions.length === exam.questionCount,
        409,
        "Question pool changed; create a new exam",
    );

    const chapters = await Chapter.find({ _id: { $in: exam.chapterIds } })
        .select("name")
        .lean();

    const questionSnapshots = questions.map((q) => ({
        questionId: q._id,
        version: q.version,
        stem: q.stem,
        options: q.options,
        diagrams: (q.diagrams || []).map((d) => ({
            url: d.url,
            caption: d.caption,
        })),
        correctOptionKey: q.correctOptionKey,
        explanation: q.explanation,
        chapterId: q.chapterId,
        chapterName:
            chapters.find((c) => same(c._id, q.chapterId))?.name || "Chapter",
    }));

    check(
        Buffer.byteLength(JSON.stringify(questionSnapshots), "utf8") <
            12 * 1024 * 1024,
        409,
        "Question diagrams are too large for this exam; select fewer questions",
    );
    const startedAt = new Date();

    try {
        const attempt = await Attempt.create({
            examId: exam._id,
            userId: req.user._id,
            subjectId: exam.subjectId,
            title: exam.title,
            questionSnapshots,
            answers: [],
            markingRules: {
                marksPerCorrect: exam.marksPerCorrect,
                negativeMark: exam.negativeMark,
            },
            startedAt,
            deadlineAt: new Date(
                startedAt.getTime() + exam.durationSeconds * 1000,
            ),
            antiCheatEnabled: exam.antiCheatEnabled,
        });
        ok(res, publicAttempt(attempt), "Exam started", 201);
    } catch (error) {
        if (error.code !== 11000) throw error;
        ok(
            res,
            publicAttempt(
                await Attempt.findOne({
                    examId: exam._id,
                    userId: req.user._id,
                }),
            ),
            "Existing attempt",
        );
    }
});

module.exports = {
    list,
    create,
    start,
};
