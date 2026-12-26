// Daily job called by Vercel. Creates due notifications and sends their emails.

const router = require("express").Router();
const { runOnce } = require("../services/notificationScheduler");

router.get("/notifications", async (req, res) => {
    const secret = process.env.CRON_SECRET;
    if (!secret || req.get("Authorization") !== `Bearer ${secret}`) {
        return res.status(401).json({ success: false, message: "Not allowed" });
    }
    await runOnce();
    return res.json({ success: true, message: "Notifications checked" });
});

module.exports = router;
