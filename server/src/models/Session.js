const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema({
    // Only a SHA-256 digest of the high-entropy random session ID is stored.
    _id: { type: String, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    expiresAt: { type: Date, required: true }
}, { collection: "sessions", versionKey: false });

sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("Session", sessionSchema);
