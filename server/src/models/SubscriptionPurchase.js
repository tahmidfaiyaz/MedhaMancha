const mongoose = require("mongoose");
const schema = new mongoose.Schema({
    userId: {type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true},
    open: {type: Boolean, default: true},
    status: {type: String, default: "pending"},
    baseAmount: {type: Number, default: 25000},
    discountAmount: {type: Number, default: 0},
    currency: {type: String, default: "bdt"},
    promoId: String, promoCode: String,
    customerEmail: {type: String, required: true},
    returnOrigin: {type: String, required: true},
    stripeSessionId: String, stripeSubscriptionId: String,
    currentPeriodEnd: Date, paidThrough: Date,
    cancelAtPeriodEnd: {type: Boolean, default: false}
}, {timestamps: true});
// Only one pending or non-terminal subscription per student, even across processes.
schema.index({userId:1}, {name:"one_open_subscription_per_user", unique:true, partialFilterExpression:{open:true}});
schema.index({stripeSessionId:1}, {unique:true, sparse:true});
schema.index({stripeSubscriptionId:1}, {unique:true, sparse:true});
module.exports = mongoose.model("SubscriptionPurchase", schema);
