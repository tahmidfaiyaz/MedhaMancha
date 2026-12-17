const router = require("express").Router();
const Notification = require("../models/Notification");
const { check, id, ok, route } = require("../utils/module1");

router.get("/", route(async (req, res) => {
    const filter = { userId: req.user._id, dueAt: { $lte: new Date() }, archivedAt: null };
    const [items, unread, history] = await Promise.all([
        Notification.find(filter).sort({ dueAt: -1, _id: -1 }).limit(50)
            .select("type title message dueAt readAt syllabusDetails").lean(),
        Notification.countDocuments({ ...filter, readAt: null }),
        Notification.find({ userId: req.user._id, type: "syllabus", archivedAt: { $ne: null } })
            .sort({ archivedAt: -1, _id: -1 }).limit(20)
            .select("title message dueAt archivedAt readAt syllabusDetails").lean()
    ]);
    // Older records may contain chapter labels saved by the previous formatter.
    const cleanedHistory = history.map(item => ({
        ...item,
        message: item.message.replace(/\bChapter (\d+):\s+Chapter \1\b/gi, "Chapter $1")
    }));
    ok(res, { items, unread, history: cleanedHistory });
}));

router.patch("/read-all", route(async (req, res) => {
    await Notification.updateMany(
        { userId: req.user._id, dueAt: { $lte: new Date() }, archivedAt: null, readAt: null },
        { $set: { readAt: new Date() } }
    );
    ok(res, null);
}));

router.patch("/:id/read", route(async (req, res) => {
    // An individual read action works for an owned current or archived card.
    const filter = { _id: id(req.params.id), userId: req.user._id, dueAt: { $lte: new Date() } };
    const item = await Notification.findOne(filter).select("readAt").lean();
    check(item, 404, "Notification not found");
    if (!item.readAt) {
        await Notification.updateOne({ ...filter, readAt: null }, { $set: { readAt: new Date() } });
    }
    ok(res, null);
}));

module.exports = router;
