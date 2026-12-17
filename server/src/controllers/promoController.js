const Promo = require("../models/PromoCode");
const Redemption = require("../models/PromoRedemption");
const {quote} = require("../services/promoService");
const {normalizeCode, calculateDiscount} = require("../services/promoRules");
const {check, id, integer, choice, route, ok} = require("../utils/module1");

const list = route(async (req, res) => {
    const promos = await Promo.find().sort({createdAt: -1}).lean();
    const counts = await Redemption.aggregate([{$group: {_id: "$promoId", count: {$sum: 1}}}]);
    const map = new Map(counts.map(row => [String(row._id), row.count]));
    ok(res, promos.map(p => ({...p, redemptions: map.get(String(p._id)) || 0})));
});
const create = route(async (req, res) => {
    const code = normalizeCode(req.body.code);
    check(/^[A-Z0-9_-]{3,32}$/.test(code), 400, "Code must contain 3–32 letters, digits, underscores or hyphens");
    const kind = choice(req.body.kind, ["percent", "flat"]);
    const value = integer(req.body.value, 1, kind === "percent" ? 60 : 15000);
    const startsAt = new Date(req.body.startsAt || "invalid");
    const endsAt = new Date(req.body.endsAt || "invalid");
    check(Number.isFinite(+startsAt) && Number.isFinite(+endsAt) && endsAt > startsAt && endsAt > new Date(), 400, "Choose valid start and end times, with an end in the future");
    calculateDiscount({kind, value, active: true, startsAt, endsAt}, startsAt);
    await Promo.init();
    try {
        const promo = await Promo.create({code, kind, value, startsAt, endsAt, active: true, createdBy: req.user._id});
        ok(res, promo, "Promo code created", 201);
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({success: false, message: "Promo code already exists"});
        throw error;
    }
});
const toggle = route(async (req, res) => {
    check(typeof req.body.active === "boolean", 400, "Choose active or inactive");
    const promo = await Promo.findByIdAndUpdate(id(req.params.id), {$set: {active: req.body.active}}, {new: true, runValidators: true});
    check(promo, 404, "Promo code not found");
    ok(res, promo, "Promo code updated");
});
const preview = route(async (req, res) => ok(res, await quote(req.body.code)));
module.exports = {list, create, toggle, preview};
