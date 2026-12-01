const {
    LEVELS,
    GROUPS,
    BOARD_CODES
} = require("../constants/academic");

const isObject = (value) => {
    return (
        value !== null &&
        typeof value === "object" &&
        !Array.isArray(value)
    );
};

const hasOnlyKeys = (object, allowedKeys) => {
    return Object.keys(object).every(
        key => allowedKeys.includes(key)
    );
};

const isValidName = (name) => {
    return (
        typeof name === "string" &&
        name.trim().length > 0 &&
        name.trim().length <= 100
    );
};

const isValidEmail = (email) => {
    return (
        typeof email === "string" &&
        email.trim().length <= 254 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
            email.trim()
        )
    );
};

const isValidPassword = (password) => {
    return (
        typeof password === "string" &&
        password.length >= 10 &&
        Buffer.byteLength(password, "utf8") <= 72
    );
};

const isValidAcademicProfile = (profile) => {
    return (
        isObject(profile) &&
        hasOnlyKeys(profile, [
            "boardCode",
            "level",
            "group"
        ]) &&
        BOARD_CODES.includes(profile.boardCode) &&
        LEVELS.includes(profile.level) &&
        GROUPS.includes(profile.group)
    );
};

const validateRegistration = (body) => {
    if (
        !isObject(body) ||
        !hasOnlyKeys(body, [
            "name",
            "email",
            "password",
            "confirmPassword",
            "academicProfile"
        ])
    ) {
        return "Invalid registration fields";
    }

    if (!isValidName(body.name)) {
        return "A valid name is required";
    }

    if (!isValidEmail(body.email)) {
        return "A valid email is required";
    }

    if (!isValidPassword(body.password)) {
        return (
            "Password must have at least 10 characters " +
            "and at most 72 UTF-8 bytes"
        );
    }

    if (body.password !== body.confirmPassword) {
        return "Passwords do not match";
    }

    if (!isValidAcademicProfile(body.academicProfile)) {
        return "Invalid academic profile";
    }

    return null;
};

const validateLogin = (body) => {
    if (
        !isObject(body) ||
        !hasOnlyKeys(body, ["email", "password"])
    ) {
        return "Invalid login fields";
    }

    if (!isValidEmail(body.email)) {
        return "A valid email is required";
    }

    if (
        typeof body.password !== "string" ||
        body.password.length === 0 ||
        Buffer.byteLength(body.password, "utf8") > 72
    ) {
        return "Invalid password";
    }

    return null;
};

module.exports = {
    isObject,
    hasOnlyKeys,
    isValidName,
    isValidAcademicProfile,
    validateRegistration,
    validateLogin
};