// Tracks proposed material changes and the approval/application history.

const mongoose = require("mongoose");

const O = mongoose.Schema.Types.ObjectId;

// Define the fields, types, validation rules and timestamps for this collection.
const schema = new mongoose.Schema({
    materialId: {
        type: O,
        ref: "StudyMaterial",
        required: true
    },
    errorReportId: {
        type: O,
        ref: "ErrorReport"
    },
    // Reference to the existing Subject collection.
    subjectId: {
        type: O,
        ref: "Subject",
        required: true
    },
    // Material version the proposal was based on.
    baseVersion: {
        type: Number,
        required: true,
        min: 1
    },
    proposedChanges: {
        title: {
            type: String,
            required: true,
            maxlength: 150
        },
        description: {
            type: String,
            default: "",
            maxlength: 4000
        },
        // Stores the bounded PDF data URL for this local demo.
        fileUrl: {
            type: String,
            select: false
        }
    },
    revisionNote: {
        type: String,
        required: true,
        maxlength: 2000
    },
    proposedBy: {
        type: O,
        ref: "User",
        required: true
    },
    reviewedBy: {
        type: O,
        ref: "User"
    },
    reviewedAt: Date,
    reviewNote: String,
    // Current workflow state.
    status: {
        type: String,
        enum: ["pending", "approved", "rejected", "applied"],
        default: "pending"
    },
    appliedAt: Date,
    appliedVersion: Number
}, {
    timestamps: true,
    collection: "materialRevisions"
});

schema.index({
    // Reference to the existing Subject collection.
    subjectId: 1,
    // Current workflow state.
    status: 1
});

module.exports = mongoose.model("MaterialRevision", schema);
