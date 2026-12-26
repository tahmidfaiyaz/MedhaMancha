const { randomBytes, createHash } = require("node:crypto");
const COOKIE_NAME = "medhamancha_session";
const MAX_AGE = 24 * 60 * 60 * 1000;
const validId = id => typeof id === "string" && /^[a-f0-9]{64}$/.test(id);
const digest = id => createHash("sha256").update(id).digest("hex");

function cookieOptions() {
    return {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production" ||
            (process.env.APP_ORIGIN || "").startsWith("https://"),
        path: "/"
    };
}

// The model can be injected for isolated tests; production uses MongoDB.
function createSessionService(Session, now = Date.now) {
    async function getSessionUserId(req) {
        const id = req.cookies?.[COOKIE_NAME];
        if (!validId(id)) return null;
        // Reject expired sessions even before MongoDB's TTL cleanup runs.
        const session = await Session.findOne({
            _id: digest(id), expiresAt: { $gt: new Date(now()) }
        }).select("userId").lean();
        return session ? String(session.userId) : null;
    }

    async function setSession(req, res, userId) {
        const previous = req.cookies?.[COOKIE_NAME];
        if (validId(previous)) await Session.deleteOne({ _id: digest(previous) });
        const id = randomBytes(32).toString("hex");
        await Session.create({ _id: digest(id), userId, expiresAt: new Date(now() + MAX_AGE) });
        res.cookie(COOKIE_NAME, id, { ...cookieOptions(), maxAge: MAX_AGE });
    }

    async function clearSession(req, res) {
        const id = req.cookies?.[COOKIE_NAME];
        if (validId(id)) await Session.deleteOne({ _id: digest(id) });
        res.clearCookie(COOKIE_NAME, cookieOptions());
    }

    return { setSession, clearSession, getSessionUserId };
}

// Lazy loading lets tests exercise the actual service against a test store.
let service;
function current() {
    if (!service) service = createSessionService(require("../models/Session"));
    return service;
}
module.exports = {
    createSessionService,
    setSession: (...args) => current().setSession(...args),
    clearSession: (...args) => current().clearSession(...args),
    getSessionUserId: (...args) => current().getSessionUserId(...args)
};
