// Shared catalogue only. Private curriculum names and tasks stay in StudyPlan.
const mongoose = require("mongoose");
const topicSchema = new mongoose.Schema({
    name: { type: String, required: true, maxlength: 200 },
    key: { type: String, required: true },
    chapterId: { type: mongoose.Schema.Types.ObjectId, ref: "Chapter" },
    suggested: { type: Boolean, default: false }
});
const schema = new mongoose.Schema({
    curriculum: { type: String, required: true },
    name: { type: String, required: true, maxlength: 150 },
    key: { type: String, required: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: "Subject" },
    suggested: { type: Boolean, default: false },
    topics: [topicSchema]
}, { timestamps: true, collection: "studyCatalog" });
schema.index({ curriculum: 1, key: 1 }, { unique: true });
module.exports = mongoose.model("StudyCatalog", schema);
