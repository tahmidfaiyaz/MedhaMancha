// Limit how often a student can ask MedhaBot.

const { rateLimit } = require("express-rate-limit");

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

module.exports = { askLimits };
