const mongoose = require("mongoose");
const schema = new mongoose.Schema({
    code: {type: String, required: true, unique: true, uppercase: true, trim: true, match: /^[A-Z0-9_-]{3,32}$/},
    kind: {type: String, enum: ["percent", "flat"], required: true},
    value: {type: Number, required: true, min: 1, validate: Number.isInteger},
    startsAt: {type: Date, required: true},
    endsAt: {type: Date, required: true},
    active: {type: Boolean, default: true},
    createdBy: {type: mongoose.Schema.Types.ObjectId, ref: "User", required: true}
}, {timestamps: true});
module.exports = mongoose.model("PromoCode", schema);
