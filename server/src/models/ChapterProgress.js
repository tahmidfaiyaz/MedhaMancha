// Stores chapter completion and individual subtopic mastery.

const mongoose = require("mongoose");

const O = mongoose.Schema.Types.ObjectId;

// Define the fields, types, validation rules and timestamps for this collection.
const schema = new mongoose.Schema({
    // Owner of this private student record.
    userId: {
        type: O,
        ref: "User",
        required: true
    },
    // Reference to the existing Chapter collection.
    chapterId: {
        type: O,
        ref: "Chapter",
        required: true
    },
    // Overall completion state of a chapter.
    completionStatus: {
        type: String,
        enum: ["not_started", "in_progress", "completed"],
        default: "not_started"
    },
    // Mastery state of individual subtopics.
    reviewedFormulaIds: [{ type: O, ref: "Formula" }],
    subtopicProgress: [{
        _id: false,
        // Optional ID of a subtopic within the selected chapter.
        subtopicId: {
            type: O,
            required: true
        },
        masteryStatus: {
            type: String,
            enum: ["weak", "reviewed", "mastered"],
            required: true
        }
    }]
}, {
    timestamps: true,
    collection: "chapterProgress"
});

schema.index({
    // Owner of this private student record.
    userId: 1,
    // Reference to the existing Chapter collection.
    chapterId: 1
}, { unique: true });

module.exports = mongoose.model("ChapterProgress", schema);
