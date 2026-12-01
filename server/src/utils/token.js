const jwt = require("jsonwebtoken");

const {
    JWT_SECRET,
    TOKEN_EXPIRY_SECONDS,
    COOKIE_NAME,
    COOKIE_OPTIONS
} = require("../config/authConfig");

const ISSUER = "medhamancha";
const AUDIENCE = "medhamancha-web";

const generateToken = (userId) => {
    return jwt.sign(
        {},
        JWT_SECRET,
        {
            subject: userId.toString(),
            algorithm: "HS256",
            expiresIn: TOKEN_EXPIRY_SECONDS,
            issuer: ISSUER,
            audience: AUDIENCE
        }
    );
};

const verifyToken = (token) => {
    return jwt.verify(
        token,
        JWT_SECRET,
        {
            algorithms: ["HS256"],
            issuer: ISSUER,
            audience: AUDIENCE
        }
    );
};

const setAuthCookie = (res, userId) => {
    const token = generateToken(userId);

    res.cookie(COOKIE_NAME, token, {
        ...COOKIE_OPTIONS,
        maxAge: TOKEN_EXPIRY_SECONDS * 1000
    });
};

const clearAuthCookie = (res) => {
    res.clearCookie(COOKIE_NAME, COOKIE_OPTIONS);
};

module.exports = {
    generateToken,
    verifyToken,
    setAuthCookie,
    clearAuthCookie
};