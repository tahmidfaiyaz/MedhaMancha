const mongoose = require("mongoose");

const O = mongoose.Schema.Types.ObjectId;

// Copy the CQ at start so later edits by educators do not change this attempt
const partSnapshot = new mongoose.Schema({
    key: { type: String, required: true },
    prompt: { type: String, required: true },
    marks: { type: Number, required: true, min: 1 },
    modelAnswer: { type: String, default: "" }
}, { _id: false });

const answerSchema = new mongoose.Schema({
    partKey: { type: String, required: true },
    answerText: { type: String, default: "", maxlength: 5000 },
    // Marks the student awarded themselves using the rubric
    selfScore: { type: Number, min: 0, validate: Number.isInteger }
}, { _id: false });

const cqAttemptSchema = new mongoose.Schema({
    userId: { type: O, ref: "User", required: true },
    questionId: { type: O, ref: "Question", required: true },
    subjectId: { type: O, ref: "Subject", required: true },
    snapshot: {
        version: Number,
        stem: { type: String, required: true },
        diagrams: [{ _id: false, url: String, caption: String }],
        chapterId: { type: O, ref: "Chapter" },
        chapterName: String,
        subjectName: String,
        parts: { type: [partSnapshot], default: [] }
    },
    answers: { type: [answerSchema], default: [] },
    status: { type: String, enum: ["in_progress", "submitted", "evaluated"], default: "in_progress" },
    totalScore: { type: Number, min: 0 },
    maxScore: { type: Number, min: 0 },
    percentage: { type: Number, min: 0, max: 100 },
    grade: String,
    submittedAt: Date,
    evaluatedAt: Date,
    // Incremented on every write to reject stale updates
    revision: { type: Number, default: 0 }
}, { timestamps: true, collection: "cq_attempts" });

cqAttemptSchema.index({ userId: 1, createdAt: -1 });
cqAttemptSchema.index({ userId: 1, questionId: 1, status: 1 });

module.exports = mongoose.model("CQAttempt", cqAttemptSchema);
