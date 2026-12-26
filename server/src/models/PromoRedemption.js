const mongoose = require("mongoose");
const schema = new mongoose.Schema({
    promoId: {type: mongoose.Schema.Types.ObjectId, ref: "PromoCode", required: true, index: true},
    userId: {type: mongoose.Schema.Types.ObjectId, ref: "User", required: true},
    purchaseId: {type: String, required: true, unique: true},
    code: {type: String, required: true},
    discountAmount: {type: Number, required: true},
    invoiceId: {type: String, required: true}
}, {timestamps: true});
module.exports = mongoose.model("PromoRedemption", schema);
