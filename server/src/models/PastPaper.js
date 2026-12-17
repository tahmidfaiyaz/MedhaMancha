// Past-paper metadata, linked questions and optional Cloudinary-hosted PDF.

const mongoose = require("mongoose");
const { BOARD_CODES } = require("../constants/academic");
const { CONTENT_STATUSES } = require("../constants/statuses");

const O = mongoose.Schema.Types.ObjectId;

// Define the fields, types, validation rules and timestamps for this collection.
const schema = new mongoose.Schema({
    // Reference to the existing Subject collection.
    subjectId: {
        type: O,
        ref: "Subject",
        required: true
    },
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
    boardCode: {
        type: String,
        enum: BOARD_CODES,
        required: true
    },
    year: {
        type: Number,
        required: true,
        min: 1971,
        max: 2100
    },
    paperVariant: {
        type: String,
        default: "standard"
    },
    questions: [{
        _id: false,
        questionId: {
            type: O,
            ref: "Question",
            required: true
        },
        number: {
            type: Number,
            required: true
        }
    }],
    // Cloudinary secure URL of the private PDF (legacy records may still hold a base64 data URL).
    fileUrl: {
        type: String,
        select: false
    },
    // Cloudinary public ID used to read or delete the PDF; null for legacy base64 records.
    filePublicId: {
        type: String,
        default: null,
        select: false
    },
    // User who uploaded the content.
    uploadedBy: {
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
    // Version number used to detect stale edits.
    version: {
        type: Number,
        default: 1
    },
    // Administrator responsible for the approval.
    approvedBy: {
        type: O,
        ref: "User"
    },
    approvedAt: Date
}, {
    timestamps: true,
    collection: "pastPapers"
});

schema.index({
    // Reference to the existing Subject collection.
    subjectId: 1,
    boardCode: 1,
    year: 1,
    // Current workflow state.
    status: 1
});

module.exports = mongoose.model("PastPaper", schema);
