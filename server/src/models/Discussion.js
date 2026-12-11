const mongoose = require("mongoose");
const O = mongoose.Schema.Types.ObjectId;
const schema = new mongoose.Schema({
    authorId: { type: O, ref: "User", required: true },
    title: { type: String, required: true, maxlength: 200 },
    body: { type: String, default: "", maxlength: 4000 },
    curriculum: { type: String, default: "", maxlength: 100 },
    subject: { type: String, default: "", maxlength: 150 },
    screenshot: { type: String, default: "", select: false },
    hasScreenshot: { type: Boolean, default: false },
    removed: { type: Boolean, default: false }
}, { timestamps: true, collection: "discussions" });
schema.index({ curriculum: 1, subject: 1, createdAt: -1 });
module.exports = mongoose.model("Discussion", schema);
