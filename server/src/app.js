const express = require("express");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const fs = require("node:fs");
const path = require("node:path");

const healthRoutes = require("./routes/healthRoutes");
const subjectRoutes = require("./routes/subjectRoutes");
const chapterRoutes = require("./routes/chapterRoutes");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");

const cronRoutes = require("./routes/cronRoutes");
const connectDB = require("./config/db");
const { runOnVercel } = require("./services/notificationScheduler");
const csrfProtection = require("./middleware/csrfMiddleware");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

// Behind Vercel's proxy, read the visitor's real IP address (used by the login limit).
if (process.env.VERCEL) app.set("trust proxy", 1);

// Apply the existing HTTP security headers.
app.use(helmet({
    strictTransportSecurity: process.env.NODE_ENV === "production"
}));

// Vercel starts this file directly, so make sure the database is connected first.
app.use(async (req, res, next) => {
    try {
        await connectDB();
    } catch (error) {
        console.error("Database connection failed:", error.message);
        return res.status(503).json({ success: false, message: "Database is unavailable" });
    }
    next();
});

// Allow local PDF/image data URLs within the feature upload limits.
app.post("/webhooks/stripe", express.raw({ type: "application/json" }), require("./services/stripeService").webhook);
app.use(express.json({ limit: "4mb" }));

// Parse the session cookie from the browser.
app.use(cookieParser());
app.use("/health", healthRoutes);

// Keep existing request protection for every API, including Module 1.
app.use("/api/v1", csrfProtection);

// Notification worker on Vercel (locally, server.js runs it every minute).
app.use("/api/v1/cron", cronRoutes);
if (process.env.VERCEL) app.use("/api/v1", runOnVercel);

app.use(["/api/v1/auth", "/api/v1/users"], (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});

// Existing shared routes are unchanged.
app.use("/api/v1/subjects", subjectRoutes);
app.use("/api/v1/chapters", chapterRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);

// Module 1 feature registration
// Load only the routers that have been copied into the project.
// This allows every member to run their own features independently.
const billingAuth = require("./middleware/authMiddleware");
app.post("/api/v1/exams", billingAuth.requireAuth, billingAuth.requireRoles("student"), require("./middleware/premiumAccess").mockLimit);
for (const member of [1, 2, 3, 4]) {
    const file = path.join(__dirname, "routes", `member${member}Routes.js`);

    if (fs.existsSync(file)) {
        app.use("/api/v1", require(file));
    }
}

// Keep these last so they do not intercept valid feature requests.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
