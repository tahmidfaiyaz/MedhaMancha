// Separate permission record: no edits to the group's shared User schema.
const mongoose = require("mongoose");
const schema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true, collection: "forumModerators" });
module.exports = mongoose.model("ForumModerator", schema);
