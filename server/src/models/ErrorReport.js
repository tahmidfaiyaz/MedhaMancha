// Tracks student-reported errors and their review/resolution.

const mongoose = require("mongoose");
const { ERROR_REPORT_STATUSES } = require("../constants/statuses");

const O = mongoose.Schema.Types.ObjectId;

// Define the fields, types, validation rules and timestamps for this collection.
const schema = new mongoose.Schema({
    // Student who reported the problem.
    reportedBy: {
        type: O,
        ref: "User",
        required: true
    },
    targetType: {
        type: String,
        enum: ["question", "studyMaterial"],
        required: true
    },
    // ID of the related question, material or formula.
    targetId: {
        type: O,
        required: true
    },
    // Content version seen when the report was submitted.
    targetVersion: {
        type: Number,
        required: true,
        min: 1
    },
    // Reference to the existing Subject collection.
    subjectId: {
        type: O,
        ref: "Subject",
        required: true
    },
    reason: {
        type: String,
        enum: ["typo", "incorrect_answer", "ambiguous", "outdated_material", "other"],
        required: true
    },
    description: {
        type: String,
        required: true,
        maxlength: 2000
    },
    // Current workflow state.
    status: {
        type: String,
        enum: ERROR_REPORT_STATUSES,
        default: "pending"
    },
    resolvedBy: {
        type: O,
        ref: "User"
    },
    resolutionNote: {
        type: String,
        maxlength: 2000
    },
    resolvedVersion: Number,
    resolvedAt: Date,
    previousAnswer: String,
    correctedAnswer: String
}, {
    timestamps: true,
    collection: "errorReports"
});

schema.index({
    // Reference to the existing Subject collection.
    subjectId: 1,
    // Current workflow state.
    status: 1
});

schema.index({
    // Student who reported the problem.
    reportedBy: 1,
    createdAt: -1
});

module.exports = mongoose.model("ErrorReport", schema);
