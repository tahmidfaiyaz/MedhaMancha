const mongoose = require("mongoose");

const O = mongoose.Schema.Types.ObjectId;

const schema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            maxlength: 150,
        },
        // Reference to the existing Subject collection
        subjectId: {
            type: O, // ObjectId
            ref: "Subject",
            required: true, //every exam must belong to a subject
        },
        chapterIds: [
            {
                type: O,
                ref: "Chapter",
            },
        ],
        selectionMode: {
            type: String,
            enum: ["pool"],
            default: "pool", //questions are selected randomlly from available question bank
        },
        questionCount: {
            type: Number,
            min: 1,
            max: 30,
            required: true,
        },
        durationSeconds: {
            type: Number,
            min: 30,
            max: 7200,
            required: true,
        },
        marksPerCorrect: {
            type: Number,
            default: 1,
            min: 0.25,
            max: 10,
        },
        // Marks deducted for each wrong answer
        negativeMark: {
            type: Number,
            default: 0,
            min: 0,
            max: 10,
        },
        shuffleQuestions: {
            type: Boolean,
            default: true,
        },
        antiCheatEnabled: {
            type: Boolean,
            default: true,
        },
        // User who created the record
        createdBy: {
            type: O,
            ref: "User",
            required: true,
        },
        // Current workflow state
        status: {
            type: String,
            enum: ["published", "archived"],
            default: "published",
        },
    },
    {
        timestamps: true,
        collection: "exams",
    },
);

schema.index({
    createdBy: 1, //search by createdBy in ascending order
    createdAt: -1, // Sort by createdAt in descending order
});

module.exports = mongoose.model("Exam", schema);
