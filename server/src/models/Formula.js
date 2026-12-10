// Stores formulas, equations and grammar rules with approval status.

const mongoose = require("mongoose");
const { CONTENT_STATUSES } = require("../constants/statuses");

const O = mongoose.Schema.Types.ObjectId;

// Define the fields, types, validation rules and timestamps for this collection.
const schema = new mongoose.Schema({
    // Reference to the existing Chapter collection.
    chapterId: {
        type: O,
        ref: "Chapter",
        required: true
    },
    // Optional ID of a subtopic within the selected chapter.
    subtopicId: O,
    title: {
        type: String,
        required: true,
        maxlength: 150
    },
    // Stored formula or equation text.
    expression: {
        type: String,
        required: true,
        maxlength: 2000
    },
    format: {
        type: String,
        enum: ["latex", "plain_text"],
        default: "plain_text"
    },
    category: {
        type: String,
        enum: ["formula", "equation", "grammar_rule"],
        required: true
    },
    description: {
        type: String,
        default: "",
        maxlength: 2000
    },
    // User who created the record.
    createdBy: {
        type: O,
        ref: "User",
        required: true
    },
    // Current workflow state.
    status: {
        type: String,
        enum: CONTENT_STATUSES,
        default: "pending"
    },
    // Administrator responsible for the approval.
    approvedBy: {
        type: O,
        ref: "User"
    },
    approvedAt: Date
}, {
    timestamps: true,
    collection: "formulas"
});

schema.index({
    // Reference to the existing Chapter collection.
    chapterId: 1,
    // Current workflow state.
    status: 1
});

module.exports = mongoose.model("Formula", schema);
