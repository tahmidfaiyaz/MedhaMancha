const User = require("../models/User");
const Discussion = require("../models/Discussion");
const Reply = require("../models/Reply");
const Report = require("../models/ForumReport");
const Moderator = require("../models/ForumModerator");
const { visible } = require("./discussionController");
const { load } = require("./replyController");
const { check, id, text, choice, verified, ok, route } = require("../utils/module1");
async function canModerate(user) {
    return user.role === "admin" || (verified(user) && Boolean(await Moderator.exists({ userId: user._id })));
}
const access = route(async (req, res) => ok(res, { canModerate: await canModerate(req.user) }));
const report = route(async (req, res) => {
    const targetType = choice(req.body.targetType, ["discussion", "reply"]);
    const target = targetType === "discussion" ? await visible(req.body.targetId) : await load(req.body.targetId);
    const item = await Report.findOneAndUpdate({ reporterId: req.user._id, targetType, targetId: target._id }, {
        $setOnInsert: { reason: text(req.body.reason, 1000), discussionId: targetType === "discussion" ? target._id : target.discussionId }
    }, { upsert: true, new: true, runValidators: true });
    ok(res, item, "Report recorded");
});
const list = route(async (req, res) => {
    check(await canModerate(req.user), 403, "Moderator access required");
    const rows = await Report.find().populate("reporterId", "name").sort({ createdAt: -1 }).limit(100).lean();
    ok(res, await Promise.all(rows.map(async r => ({ ...r, target: await (r.targetType === "discussion" ? Discussion : Reply).findById(r.targetId).select("title body authorId removed").populate("authorId", "name accountStatus").lean() }))));
});
const review = route(async (req, res) => {
    check(await canModerate(req.user), 403, "Moderator access required");
    const row = await Report.findOne({ _id: id(req.params.id), status: "pending" });
    check(row, 409, "Report already reviewed or not found");
    const status = choice(req.body.status, ["dismissed", "removed", "warned"]);
    const reviewNote = text(req.body.reviewNote || "", 1000, status !== "dismissed");
    const Model = row.targetType === "discussion" ? Discussion : Reply;
    const target = await Model.findById(row.targetId);
    check(target, 404, "Content not found");
    if (status === "removed") await Model.updateOne({ _id: target._id }, { $set: { removed: true } });
    row.status = status;
    row.reviewNote = reviewNote;
    row.reviewedBy = req.user._id;
    if (status === "warned") row.warnedUserId = target.authorId;
    await row.save();
    ok(res, row);
});
const warnings = route(async (req, res) => ok(res, await Report.find({ warnedUserId: req.user._id }).select("reviewNote updatedAt").sort({ updatedAt: -1 }).limit(50).lean()));
const educators = route(async (req, res) => {
    check(req.user.role === "admin", 403, "Admin only");
    const users = await User.find({ role: "educator", "educatorProfile.verificationStatus": "verified", accountStatus: "active" }).select("name").lean();
    const mods = await Moderator.find().lean();
    ok(res, users.map(u => ({ ...u, moderator: mods.some(m => String(m.userId) === String(u._id)) })));
});
const assign = route(async (req, res) => {
    check(req.user.role === "admin", 403, "Admin only");
    const userId = id(req.params.id);
    check(typeof req.body.enabled === "boolean", 400, "Invalid permission");
    if (req.body.enabled) {
        const user = await User.findById(userId);
        check(user && verified(user) && user.accountStatus === "active", 400, "Choose an active verified educator");
        await Moderator.updateOne({ userId }, { $set: { assignedBy: req.user._id } }, { upsert: true });
    } else await Moderator.deleteOne({ userId });
    ok(res, null);
});
const suspend = route(async (req, res) => {
    check(req.user.role === "admin", 403, "Admin only");
    const userId = id(req.params.id);
    const user = await User.findById(userId);
    check(user && user.role !== "admin", 400, "Cannot suspend administrator");
    const count = await Report.countDocuments({ warnedUserId: userId, status: "warned" });
    check(count >= 2, 400, "At least two recorded warnings required");
    await User.updateOne({ _id: userId }, { $set: { accountStatus: "suspended" } });
    ok(res, null, "Account suspended");
});
module.exports = { access, report, list, review, warnings, educators, assign, suspend };
