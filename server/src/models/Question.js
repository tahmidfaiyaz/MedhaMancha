const mongoose = require("mongoose");
const { CONTENT_STATUSES } = require("../constants/statuses");
const ObjectId = mongoose.Schema.Types.ObjectId;

const optionSchema = new mongoose.Schema({
    key: { type: String, enum: ["A", "B", "C", "D"], required: true },
    text: { type: String, required: true, trim: true }
}, { _id: false });

const cqPartSchema = new mongoose.Schema({
    key: { type: String, required: true, trim: true },
    prompt: { type: String, required: true, trim: true },
    marks: { type: Number, required: true, min: 1, validate: Number.isInteger },
    modelAnswer: { type: String, default: "" }
}, { _id: false });

const diagramSchema = new mongoose.Schema({
    url: { type: String, required: true },
    caption: { type: String, default: "" }
}, { _id: false });

const questionSchema = new mongoose.Schema({
    chapterId: { type: ObjectId, ref: "Chapter", required: true },
    subtopicId: ObjectId,
    type: { type: String, enum: ["mcq", "cq"], default: "mcq" },
    stem: { type: String, required: true, trim: true },
    options: { type: [optionSchema], default: [] },
    correctOptionKey: { type: String, enum: ["A", "B", "C", "D"] },
    explanation: { type: String, default: "" },
    cqParts: { type: [cqPartSchema], default: [] },
    diagrams: { type: [diagramSchema], default: [] },
    difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "medium" },
    createdBy: { type: ObjectId, ref: "User", required: true },
    status: { type: String, enum: CONTENT_STATUSES, default: "draft" },
    version: { type: Number, default: 1, min: 1, validate: Number.isInteger },
    approvedBy: { type: ObjectId, ref: "User" },
    approvedAt: Date
}, { timestamps: true, collection: "questions" });

questionSchema.pre("validate", function () {
    if (this.type === "mcq") {
        const keys = this.options.map(option => option.key);
        if (keys.length !== 4 || new Set(keys).size !== 4) {
            this.invalidate("options", "An MCQ must have four distinct options");
        }
        if (this.status === "published" && !this.correctOptionKey) {
            this.invalidate("correctOptionKey", "Published MCQs need a correct option");
        }
        if (this.correctOptionKey && !keys.includes(this.correctOptionKey)) {
            this.invalidate("correctOptionKey", "Correct option must exist");
        }
    }
    if (this.type === "cq" && this.status === "published" && !this.cqParts.length) {
        this.invalidate("cqParts", "Published CQs need at least one part");
    }
    if (this.status === "published" && (!this.approvedBy || !this.approvedAt)) {
        this.invalidate("status", "Published questions need approval information");
    }
});

questionSchema.index({ chapterId: 1, status: 1, type: 1 });
module.exports = mongoose.model("Question", questionSchema);
