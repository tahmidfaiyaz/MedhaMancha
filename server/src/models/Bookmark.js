// Stores one private bookmark per student and target.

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
    targetType: {
        type: String,
        enum: ["question", "formula", "studyMaterial"],
        required: true
    },
    // ID of the related question, material or formula.
    targetId: {
        type: O,
        required: true
    },
    // Student’s own note about the bookmark.
    personalNote: {
        type: String,
        default: "",
        maxlength: 500
    }
}, {
    timestamps: true,
    collection: "bookmarks"
});

schema.index({
    // Owner of this private student record.
    userId: 1,
    targetType: 1,
    // ID of the related question, material or formula.
    targetId: 1
}, { unique: true });

module.exports = mongoose.model("Bookmark", schema);
