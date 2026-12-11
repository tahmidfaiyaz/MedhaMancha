const mongoose = require("mongoose");

const schema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["syllabus", "weekly", "live_test", "renewal"], required: true },
    eventKey: { type: String, required: true },
    title: { type: String, required: true, maxlength: 120 },
    message: { type: String, required: true, maxlength: 500 },
    dueAt: { type: Date, required: true },
    syllabusDetails: {
        type: new mongoose.Schema({
            examDate: String,
            chapters: [{ _id: false, subject: String, title: String }],
            more: Number
        }, { _id: false }),
        default: undefined
    },
    syllabusSignature: { type: String, default: null },
    archivedAt: { type: Date, default: null },
    readAt: { type: Date, default: null },
    emailEnabled: { type: Boolean, default: true },
    emailSentAt: { type: Date, default: null },
    emailRetryAt: { type: Date, default: null }
}, { timestamps: true });

schema.index({ userId: 1, eventKey: 1 }, { unique: true });
schema.index({ userId: 1, dueAt: -1 });

module.exports = mongoose.model("Notification", schema);
