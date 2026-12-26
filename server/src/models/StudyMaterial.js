// Study notes: metadata, Cloudinary-hosted PDF and approval/version information.

const mongoose = require("mongoose");
const { BOARD_CODES } = require("../constants/academic");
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
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150
    },
    description: {
        type: String,
        default: "",
        maxlength: 4000
    },
    materialType: {
        type: String,
        enum: ["note", "summary", "cheat_sheet"],
        required: true
    },
    boardCodes: [{
        type: String,
        enum: BOARD_CODES
    }],
    // Cloudinary secure URL of the private PDF (legacy records may still hold a base64 data URL).
    fileUrl: {
        type: String,
        required: true,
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
        default: 1,
        min: 1
    },
    // Administrator responsible for the approval.
    approvedBy: {
        type: O,
        ref: "User"
    },
    approvedAt: Date,
    lastRevisionId: {
        type: O,
        ref: "MaterialRevision"
    }
}, {
    timestamps: true,
    collection: "studyMaterials"
});

schema.index({
    // Reference to the existing Chapter collection.
    chapterId: 1,
    // Current workflow state.
    status: 1
});

module.exports = mongoose.model("StudyMaterial", schema);
