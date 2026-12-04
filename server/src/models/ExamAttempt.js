const mongoose = require("mongoose");

const O = mongoose.Schema.Types.ObjectId;

// Copy the question content at exam start so later edits do not change this attempt
const snapshot = new mongoose.Schema(
    {
        questionId: {
            type: O,
            ref: "Questions",
            required: true,
        },
        // Version number used to detect stale edits
        version: Number,
        stem: String,
        options: [
            {
                _id: false,
                key: String,
                text: String,
            },
        ],
        diagrams: [
            {
                _id: false,
                url: String,
                caption: String,
            },
        ],
        correctOptionKey: String,
        explanation: String,
        // Reference to the existing chapter collection
        chapterId: {
            type: O,
            ref: "Chapter",
        },
        chapterName: String,
    },
    { _id: false },
);

// Define the actual schema

const schema = new mongoose.Schema(
    {
        examId: {
            type: O,
            ref: "Exam",
            required: true,
        },
        // Owner of this private student record
        userId: {
            type: O,
            ref: "User",
            required: true,
        },
        subjectId: {
            type: O,
            ref: "Subject",
            required: true,
        },
        title: String,
        // Frozen questions used to score this exact attempt
        questionSnapshots: {
            type: [snapshot],
            required: true,
        },
        // Choices saved by the student
        answers: [
            {
                _id: false,
                questionId: O,
                selectedOptionKey: String,
            },
        ],
        markingRules: {
            marksPerCorrect: Number,
            negativeMark: Number,
        },
        startedAt: {
            type: Date,
            required: true,
        },
        // Server generated end time for the attempt
        deadlineAt: {
            type: Date,
            required: true,
        },
        submittedAt: Date,
        status: {
            type: String,
            enum: ["in_progress", "submitted", "expired"],
            default: "in_progress",
        },
        correctCount: Number,
        incorrectCount: Number,
        unansweredCount: Number,
        score: Number,
        maxScore: Number,
        // Count of focus changes
        blurCount: {
            type: Number,
            default: 0,
        },
        antiCheatEnabled: Boolean,
        revision: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
        collection: "examAttempts",
    },
);

schema.index({
    userId: 1,
    createdAt: -1,
});

schema.index(
    {
        examId: 1,
        userId: 1,
    },
    { unique: true },
);

module.exports = mongoose.model("ExamAttempt", schema);
