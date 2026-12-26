// Module 3: one student's sitting of a live model test, with the published rank fields.

const mongoose = require("mongoose");
const { BOARD_CODES } = require("../constants/academic");

const O = mongoose.Schema.Types.ObjectId;

// Same frozen question shape as ExamAttempt, in this student's shuffled order.
const snapshot = new mongoose.Schema({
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

const schema = new mongoose.Schema({
    liveTestId: { type: O, ref: "LiveTest", required: true },
    userId: { type: O, ref: "User", required: true },
    subjectId: { type: O, ref: "Subject", required: true },
    title: String,
    // Board at the time of joining, so a later profile change cannot move the rank.
    boardCode: { type: String, enum: BOARD_CODES, required: true },
    questionSnapshots: { type: [snapshot], required: true },
    answers: [{ _id: false, questionId: O, selectedOptionKey: String }],
    markingRules: { marksPerCorrect: Number, negativeMark: Number },
    startedAt: { type: Date, required: true },
    // The common end of the test window, never later.
    deadlineAt: { type: Date, required: true },
    submittedAt: Date,
    status: { type: String, enum: ["in_progress", "submitted", "expired"], default: "in_progress" },
    correctCount: Number,
    incorrectCount: Number,
    unansweredCount: Number,
    score: Number,
    maxScore: Number,
    accuracy: Number,
    blurCount: { type: Number, default: 0 },
    antiCheatEnabled: { type: Boolean, default: true },
    revision: { type: Number, default: 0 },

    // Published after the window closes.
    nationalRank: Number,
    boardRank: Number,
    percentile: Number,
    nationalParticipants: Number,
    boardParticipants: Number,
    rankedAt: Date
}, { timestamps: true, collection: "liveTestAttempts" });

schema.index({ liveTestId: 1, userId: 1 }, { unique: true });
schema.index({ liveTestId: 1, status: 1 });
schema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("LiveTestAttempt", schema);
