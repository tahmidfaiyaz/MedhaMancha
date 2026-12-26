const { randomBytes } = require("node:crypto");

// Opaque session IDs, not JWTs. This in-memory store is for local testing only.
const sessions = new Map();
const COOKIE_NAME = "medhamancha_session";
const MAX_AGE = 24 * 60 * 60 * 1000;
const cookieOptions = { httpOnly: true, sameSite: "lax", path: "/" };

function getSessionUserId(req) {
    const id = req.cookies?.[COOKIE_NAME];
    const session = sessions.get(id);
    if (!session) return null;
    if (session.expiresAt <= Date.now()) {
        sessions.delete(id);
        return null;
    }
    return session.userId;
}

function setSession(req, res, userId) {
    const now = Date.now();
    for (const [id, session] of sessions) {
        if (session.expiresAt <= now) sessions.delete(id);
    }
    sessions.delete(req.cookies?.[COOKIE_NAME]);
    const id = randomBytes(32).toString("hex");
    sessions.set(id, { userId: String(userId), expiresAt: now + MAX_AGE });
    res.cookie(COOKIE_NAME, id, { ...cookieOptions, maxAge: MAX_AGE });
}

function clearSession(req, res) {
    sessions.delete(req.cookies?.[COOKIE_NAME]);
    res.clearCookie(COOKIE_NAME, cookieOptions);
}

module.exports = { setSession, clearSession, getSessionUserId };
