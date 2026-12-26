// Module 3: a scheduled nationwide live model test. Every student sits the same frozen
// paper inside one strict time window; ranks are published once the window closes.

const mongoose = require("mongoose");
const { BOARD_CODES, LEVELS } = require("../constants/academic");

const O = mongoose.Schema.Types.ObjectId;

// The frozen paper. Copied from the question bank when the test is scheduled,
// so later edits to a question cannot change a running or finished test.
const paperQuestion = new mongoose.Schema({
    questionId: { type: O, ref: "Question", required: true },
    version: Number,
    stem: String,
    options: [{ _id: false, key: String, text: String }],
    diagrams: [{ _id: false, url: String, caption: String }],
    correctOptionKey: String,
    explanation: String,
    chapterId: { type: O, ref: "Chapter" },
    chapterName: String
}, { _id: false });

// One row of a published position list (national or board-wise).
const position = new mongoose.Schema({
    userId: { type: O, ref: "User" },
    name: String,
    boardCode: String,
    score: Number,
    accuracy: Number,
    nationalRank: Number,
    boardRank: Number,
    percentile: Number
}, { _id: false });

const boardResult = new mongoose.Schema({
    boardCode: { type: String, enum: BOARD_CODES },
    participants: Number,
    averageScore: Number,
    highestScore: Number,
    positions: [position]
}, { _id: false });

const schema = new mongoose.Schema({
    title: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, trim: true, default: "", maxlength: 1000 },
    subjectId: { type: O, ref: "Subject", required: true },
    // Copied from the subject so student lists can filter without a join.
    level: { type: String, enum: LEVELS, required: true },
    groups: [{ type: String }],
    // Questions hand-picked by the educator or administrator, in paper order.
    questionIds: [{ type: O, ref: "Question" }],
    // Chapters the picked questions come from (for display only).
    chapterIds: [{ type: O, ref: "Chapter" }],
    questionCount: { type: Number, required: true, min: 1, max: 100 },
    durationSeconds: { type: Number, required: true, min: 60, max: 3 * 3600 },
    // Students may still enter this long after the start; everyone stops at endsAt.
    lateEntrySeconds: { type: Number, default: 600, min: 0, max: 3600 },
    marksPerCorrect: { type: Number, default: 1, min: 0.25, max: 10 },
    negativeMark: { type: Number, default: 0, enum: [0, 0.25, 0.5, 1] },
    premiumOnly: { type: Boolean, default: false },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    status: {
        type: String,
        enum: ["draft", "scheduled", "completed", "cancelled"],
        default: "draft"
    },
    paper: { type: [paperQuestion], default: [], select: false },
    createdBy: { type: O, ref: "User", required: true },
    scheduledBy: { type: O, ref: "User" },
    scheduledAt: Date,
    cancelledAt: Date,

    // Results, filled once when the window closes.
    rankingLockUntil: { type: Date, default: null },
    resultsPublishedAt: { type: Date, default: null },
    participantCount: { type: Number, default: 0 },
    averageScore: Number,
    highestScore: Number,
    maxScore: Number,
    nationalTop: { type: [position], default: [] },
    boardResults: { type: [boardResult], default: [] }
}, { timestamps: true, collection: "liveTests" });

schema.pre("validate", function () {
    if (this.startsAt && this.durationSeconds)
        this.endsAt = new Date(this.startsAt.getTime() + this.durationSeconds * 1000);
    this.questionCount = this.questionIds.length;
    if (this.lateEntrySeconds > this.durationSeconds)
        this.invalidate("lateEntrySeconds", "Late entry cannot be longer than the test");
});

schema.index({ status: 1, level: 1, startsAt: -1 });

module.exports = mongoose.model("LiveTest", schema);
