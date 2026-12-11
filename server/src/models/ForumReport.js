const mongoose = require("mongoose");
const O = mongoose.Schema.Types.ObjectId;
const schema = new mongoose.Schema({
    reporterId: { type: O, ref: "User", required: true },
    targetType: { type: String, enum: ["discussion", "reply"], required: true },
    targetId: { type: O, required: true },
    discussionId: { type: O, ref: "Discussion", required: true },
    reason: { type: String, required: true, maxlength: 1000 },
    status: { type: String, enum: ["pending", "dismissed", "removed", "warned"], default: "pending" },
    reviewedBy: { type: O, ref: "User" },
    reviewNote: { type: String, default: "" },
    warnedUserId: { type: O, ref: "User" }
}, { timestamps: true, collection: "forumReports" });
schema.index({ reporterId: 1, targetType: 1, targetId: 1 }, { unique: true });
module.exports = mongoose.model("ForumReport", schema);
