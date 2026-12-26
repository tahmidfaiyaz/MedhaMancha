// All amounts are integer poisha; the first month alone is discounted.
const BASE = 25000;
const MINIMUM = 10000;
function normalizeCode(value) {
    return typeof value === "string" ? value.trim().toUpperCase() : "";
}
function calculateDiscount(voucher, now = new Date()) {
    if (!voucher || !voucher.active || new Date(voucher.startsAt) > now || new Date(voucher.endsAt) <= now)
        throw Object.assign(new Error("Promo code is invalid, inactive or outside its validity period"), {status: 400});
    const {kind, value} = voucher;
    const discount = kind === "percent" ? Math.round(BASE * value / 100) : value;
    if (!Number.isInteger(discount) || discount <= 0 || BASE - discount < MINIMUM)
        throw Object.assign(new Error("Discount must leave at least BDT 100 payable"), {status: 400});
    return {baseAmount: BASE, discountAmount: discount, payableAmount: BASE - discount, currency: "bdt"};
}
module.exports = {BASE, MINIMUM, normalizeCode, calculateDiscount};
