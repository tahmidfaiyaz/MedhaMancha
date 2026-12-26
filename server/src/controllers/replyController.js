const Reply = require("../models/Reply");
const { visible } = require("./discussionController");
const { check, id, text, verified, ok, route } = require("../utils/module1");
async function load(value) {
    const item = await Reply.findOne({ _id: id(value), removed: false });
    check(item, 404, "Reply unavailable");
    await visible(String(item.discussionId));
    return item;
}
const create = route(async (req, res) => {
    const post = await visible(req.params.id);
    ok(res, await Reply.create({ discussionId: post._id, authorId: req.user._id, body: text(req.body.body, 4000) }), "Reply posted", 201);
});
const vote = route(async (req, res) => {
    const reply = await load(req.params.id);
    check(typeof req.body.upvote === "boolean", 400, "Choose vote state");
    const op = req.body.upvote ? "$addToSet" : "$pull";
    ok(res, await Reply.findByIdAndUpdate(reply._id, { [op]: { upvotes: req.user._id } }, { new: true }));
});
const verify = route(async (req, res) => {
    check(verified(req.user), 403, "Only verified educators may verify answers");
    const reply = await load(req.params.id);
    check(typeof req.body.correct === "boolean", 400, "Choose verification state");
    if (req.body.correct) { reply.verifiedBy = req.user._id; reply.verifiedAt = new Date(); }
    else { reply.verifiedBy = undefined; reply.verifiedAt = undefined; }
    await reply.save();
    ok(res, reply);
});
module.exports = { load, create, vote, verify };
