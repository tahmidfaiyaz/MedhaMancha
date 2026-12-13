const Promo = require("../models/PromoCode");
const Redemption = require("../models/PromoRedemption");
const {normalizeCode, calculateDiscount} = require("./promoRules");
const {check} = require("../utils/module1");

async function quote(code, now = new Date()) {
    const normalized = normalizeCode(code);
    check(/^[A-Z0-9_-]{3,32}$/.test(normalized), 400, "Enter a valid promo code");
    const promo = await Promo.findOne({code: normalized}).lean();
    const amounts = calculateDiscount(promo, now);
    return {...amounts, promoId: String(promo._id), code: promo.code};
}

// Only Member 3 calls this after retrieving a paid Stripe first invoice.
// An immutable snapshot of the checkout discount is used even if the admin later deactivates it.
async function recordRedemption(purchase, invoiceId) {
    if (!purchase.promoId || !purchase.discountAmount) return;
    await Redemption.init();
    try {
        await Redemption.updateOne({purchaseId: String(purchase._id)}, {$setOnInsert: {
            purchaseId: String(purchase._id), promoId: purchase.promoId,
            userId: purchase.userId, code: purchase.promoCode,
            discountAmount: purchase.discountAmount, invoiceId
        }}, {upsert: true, runValidators: true});
    } catch (error) {
        if (error.code !== 11000) throw error;
    }
}
module.exports = {quote, recordRedemption};
