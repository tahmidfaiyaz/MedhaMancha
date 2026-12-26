// Login sessions: a random ID in the browser's cookie, and a matching record in MongoDB.

const { createHash, randomBytes } = require("node:crypto");
const Session = require("../models/Session");

const COOKIE_NAME = "medhamancha_session";
const MAX_AGE = 24 * 60 * 60 * 1000;
const cookieOptions = {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production", // HTTPS only on the live site
    path: "/"
};

// The database key of the request's session, or null if there is no cookie
function sessionKey(req) {
    const id = req.cookies?.[COOKIE_NAME];
    return typeof id === "string" ? createHash("sha256").update(id).digest("hex") : null;
}

async function getSessionUserId(req) {
    const key = sessionKey(req);
    if (!key) return null;
    const session = await Session.findOne({ _id: key, expiresAt: { $gt: new Date() } });
    return session ? String(session.userId) : null;
}

async function setSession(req, res, userId) {
    await removeSession(req);
    const id = randomBytes(32).toString("hex");
    await Session.create({
        _id: createHash("sha256").update(id).digest("hex"),
        userId,
        expiresAt: new Date(Date.now() + MAX_AGE)
    });
    res.cookie(COOKIE_NAME, id, { ...cookieOptions, maxAge: MAX_AGE });
}

async function clearSession(req, res) {
    await removeSession(req);
    res.clearCookie(COOKIE_NAME, cookieOptions);
}

async function removeSession(req) {
    const key = sessionKey(req);
    if (key) await Session.deleteOne({ _id: key });
}

module.exports = { setSession, clearSession, getSessionUserId };
