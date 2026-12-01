const JWT_SECRET = process.env.JWT_SECRET;
const APP_ORIGIN = process.env.APP_ORIGIN;

const IS_PRODUCTION =
    process.env.NODE_ENV === "production";

if (
    !JWT_SECRET ||
    !/^[a-fA-F0-9]{64}$/.test(JWT_SECRET)
) {
    throw new Error(
        "JWT_SECRET must be a 64-character hexadecimal string"
    );
}

if (!APP_ORIGIN) {
    throw new Error("APP_ORIGIN is missing");
}

const originUrl = new URL(APP_ORIGIN);

if (
    originUrl.origin !== APP_ORIGIN ||
    !["http:", "https:"].includes(originUrl.protocol)
) {
    throw new Error("APP_ORIGIN must be a valid origin");
}

if (
    IS_PRODUCTION &&
    originUrl.protocol !== "https:"
) {
    throw new Error(
        "APP_ORIGIN must use HTTPS in production"
    );
}

const TOKEN_EXPIRY_SECONDS = 60 * 60;

const COOKIE_NAME = IS_PRODUCTION
    ? "__Host-medhamancha_token"
    : "medhamancha_token";

const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: IS_PRODUCTION,
    sameSite: "lax",
    path: "/"
};

module.exports = {
    JWT_SECRET,
    APP_ORIGIN,
    TOKEN_EXPIRY_SECONDS,
    COOKIE_NAME,
    COOKIE_OPTIONS
};