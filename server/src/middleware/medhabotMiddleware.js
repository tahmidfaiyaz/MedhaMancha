// Decide who can use MedhaBot and how often.

const { rateLimit } = require("express-rate-limit");

// TEMPORARY: premium students are listed in .env until the subscription feature is ready.
// Later, only the inside of this function need to change.

function hasPremiumAccess(user) {
    const emails = (process.env.MEDHABOT_PREMIUM_EMAILS || "")
        .split(",")
        .map((email) => email.trim().toLowerCase());

    return emails.includes(user.email); // returns true or false
}

// Stop the request here when the student is not premium
const requirePremium = (req, res, next) => {
    if (hasPremiumAccess(req.user)) return next();

    res.status(403).json({
        success: false,
        message: "MedhaBot is available to Premium students only.",
    });
};

// Create a limiter that counts the requests of each student separately
const limitPerStudent = (windowMs, limit, message) =>
    rateLimit({
        windowMs,
        limit,
        keyGenerator: (req) => String(req.user._id),
        standardHeaders: "draft-8",
        legacyHeaders: false,
        message: { success: false, message },
    });

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

// Two limits protect the free daily quota of the AI API
const askLimits = [
    limitPerStudent(MINUTE, 4, "Too many questions. Please wait a minute."),
    limitPerStudent(DAY, 30, "You have reached today's question limit."),
];

module.exports = { hasPremiumAccess, requirePremium, askLimits };
