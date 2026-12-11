const path = require("node:path");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const connectDB = require("../src/config/db");
const User = require("../src/models/User");
const Notification = require("../src/models/Notification");
const { scheduleLiveTest, scheduleRenewal } = require("../src/services/notificationScheduler");

async function run() {
    // Require an explicit local student and refuse to create email-bound demo records.
    if (process.env.NOTIFICATION_EMAIL === "smtp") throw new Error("Turn off SMTP for the local demo.");
    const email = process.argv[2]?.trim().toLowerCase();
    if (!email) throw new Error("Usage: node seed/demoNotifications.js <local-student-email>");
    await connectDB();
    await Notification.init();
    const student = await User.findOne({ email, role: "student", accountStatus: "active" }).select("_id").lean();
    if (!student) throw new Error("No active local student with that email.");
    const today = new Date().toISOString().slice(0, 10);
    const sampleTime = new Date(today + "T00:00:00.000Z").getTime();
    await scheduleLiveTest(student._id, "demo-" + today, "Physics model test", sampleTime + 3600000, { demo: true });
    await scheduleRenewal(student._id, "demo-" + today, sampleTime + 3 * 86400000, { demo: true });
    console.log("Two demo web alerts are available for the selected student.");
}

run().catch(error => { console.error(error.message); process.exitCode = 1; })
    .finally(() => mongoose.disconnect());
