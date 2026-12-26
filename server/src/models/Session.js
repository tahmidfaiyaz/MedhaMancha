// One logged-in browser. MongoDB deletes it automatically after it expires.

const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
    {
        _id: String, // SHA-256 of the session ID, so a leaked database cannot be used to log in
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        expiresAt: { type: Date, required: true },
    },
    { collection: "sessions" },
);

sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("Session", sessionSchema);
