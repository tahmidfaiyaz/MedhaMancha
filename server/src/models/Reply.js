const mongoose = require("mongoose");
const O = mongoose.Schema.Types.ObjectId;
const schema = new mongoose.Schema({
    discussionId: { type: O, ref: "Discussion", required: true, index: true },
    authorId: { type: O, ref: "User", required: true },
    body: { type: String, required: true, maxlength: 4000 },
    upvotes: [{ type: O, ref: "User" }],
    verifiedBy: { type: O, ref: "User" },
    verifiedAt: Date,
    removed: { type: Boolean, default: false }
}, { timestamps: true, collection: "discussionReplies" });
module.exports = mongoose.model("Reply", schema);
