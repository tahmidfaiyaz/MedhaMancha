const Discussion = require("../models/Discussion");
const Reply = require("../models/Reply");
const { check, id, text, search, image, ok, route } = require("../utils/module1");

async function visible(value) {
    const post = await Discussion.findOne({ _id: id(value), removed: false });
    check(post, 404, "Discussion unavailable");
    return post;
}
async function replyTotals(discussionIds) {
    // Count only visible replies. Each vote belongs to a reply, not the post.
    return Reply.aggregate([
        { $match: { discussionId: { $in: discussionIds }, removed: false } },
        { $group: {
            _id: "$discussionId",
            replyCount: { $sum: 1 },
            upvoteCount: { $sum: { $size: { $ifNull: ["$upvotes", []] } } },
            verified: { $max: { $cond: [{ $ne: [{ $ifNull: ["$verifiedBy", null] }, null] }, 1, 0] } }
        } }
    ]);
}
const list = route(async (req, res) => {
    const filter = { removed: false };
    if (req.query.curriculum) filter.curriculum = text(req.query.curriculum, 100);
    if (req.query.subject) filter.subject = search(req.query.subject);
    if (req.query.q) filter.$or = [{ title: search(req.query.q) }, { body: search(req.query.q) }];
    const posts = await Discussion.find(filter).populate("authorId", "name role").sort({ createdAt: -1 }).limit(100).lean();
    const totals = await replyTotals(posts.map(p => p._id));
    const rows = posts.map(p => {
        const total = totals.find(t => String(t._id) === String(p._id));
        return {
            ...p,
            replyCount: total?.replyCount || 0,
            upvoteCount: total?.upvoteCount || 0,
            verified: Boolean(total?.verified)
        };
    });
    ok(res, rows);
});
const create = route(async (req, res) => {
    const screenshot = req.body.screenshot ? image(req.body.screenshot) : "";
    const item = await Discussion.create({
        authorId: req.user._id,
        title: text(req.body.title, 200),
        body: text(req.body.body || "", 4000, false),
        curriculum: text(req.body.curriculum || "", 100, false),
        subject: text(req.body.subject || "", 150, false),
        screenshot,
        hasScreenshot: Boolean(screenshot)
    });
    ok(res, { _id: item._id }, "Question posted", 201);
});
const detail = route(async (req, res) => {
    await visible(req.params.id);
    const post = await Discussion.findById(req.params.id).select("+screenshot").populate("authorId", "name role").lean();
    const replies = await Reply.find({ discussionId: post._id, removed: false }).populate("authorId", "name role").populate("verifiedBy", "name").sort({ createdAt: 1 }).limit(200).lean();
    const [total] = await replyTotals([post._id]);
    ok(res, { post, replies, replyCount: total?.replyCount || 0, upvoteCount: total?.upvoteCount || 0, verified: Boolean(total?.verified) });
});
module.exports = { visible, list, create, detail };
