const Catalog = require("../models/StudyCatalog");
const { programmes, normalize } = require("../utils/studyCatalog");
const { check, text, choice, ok, route } = require("../utils/module1");

const list = route(async (req, res) => {
    const curriculum = choice(req.query.curriculum, programmes);
    ok(res, await Catalog.find({ curriculum }).sort({ name: 1 }).limit(300).lean());
});
// Explicit opt-in: only generic course/topic names, never personal progress.
const suggest = route(async (req, res) => {
    const curriculum = choice(req.body.curriculum, programmes);
    check(req.body.share === true, 400, "Confirm that you want to share this name");
    const name = text(req.body.name, 150);
    const key = normalize(name);
    const topic = req.body.topic ? text(req.body.topic, 200) : "";
    try {
        await Catalog.findOneAndUpdate({ curriculum, key }, {
            $setOnInsert: { name, suggested: true }
        }, { upsert: true, new: true, runValidators: true });
    } catch (error) {
        if (error.code !== 11000) throw error;
    }
    // Atomic filter prevents duplicate topics even when two students submit together.
    if (topic) await Catalog.updateOne({ curriculum, key, "topics.key": { $ne: normalize(topic) }, "topics.199": { $exists: false } }, {
        $push: { topics: { name: topic, key: normalize(topic), suggested: true } }
    }, { runValidators: true });
    ok(res, await Catalog.findOne({ curriculum, key }).lean(), "Catalogue suggestion saved");
});
module.exports = { list, suggest };
