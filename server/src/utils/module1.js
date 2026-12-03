// Shared validation, access control and response helpers used by all members.

const mongoose = require("mongoose");
const Chapter = require("../models/Chapter");
const Subject = require("../models/Subject");

// Throw an error carrying the appropriate HTTP status.
function fail(status, message) {
    const error = new Error(message);
    error.status = status;
    throw error;
}

// Stop processing when a validation or permission check fails.
const check = (condition, status, message) => {
    if (!condition)
        fail(status, message);
};

// Require a valid MongoDB ObjectId string.
const id = value => {
    check(typeof value === "string" && mongoose.isObjectIdOrHexString(value), 400, "Invalid ID");
    return value;
};

// Compare IDs regardless of whether they are strings or ObjectIds.
const same = (a, b) => String(a) === String(b);

// Validate length and trim input text.
const text = (value, max = 500, required = true) => {
    check(typeof value === "string" && value.trim().length <= max && (!required || value.trim()), 400, "Invalid text field");
    return value.trim();
};

// Accept only whole numbers within the allowed range.
const integer = (value, min, max) => {
    check(Number.isInteger(value) && value >= min && value <= max, 400, "Invalid numeric value");
    return value;
};

// Accept only a value from the specified list.
const choice = (value, choices) => {
    check(choices.includes(value), 400, "Invalid selection");
    return value;
};

// Return the consistent success response used by the foundation.
const ok = (res, data, message = "Success", status = 200) => res.status(status).json({
    success: true,
    message,
    data
});

// Wrap an async controller and return expected errors; forward unexpected ones.
const route = fn => async (req, res, next) => {
    try {
        res.set("Cache-Control", "private, no-store");
        if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && req.body == null)
            req.body = {};
        await fn(req, res);
    }
    catch (error) {
        if (error.status && error.status >= 400 && error.status < 500)
            return res.status(error.status).json({
                success: false,
                message: error.message
            });
        if (error.status === 503)
            return res.status(503).json({
                success: false,
                message: error.message
            });
        next(error);
    }
};

// Check whether the current user is a verified educator.
const verified = user => user.role === "educator" && user.educatorProfile?.verificationStatus === "verified";

// Permit only administrators or verified educators.
const staff = (req, res, next) => {
    if (req.user?.role === "admin" || (req.user && verified(req.user)))
        return next();
    res.status(403).json({
        success: false,
        message: "Verified educator or administrator required"
    });
};

// Check that an educator is assigned to this subject.
function ownSubject(user, subjectId) {
    check(user.role === "admin" || (verified(user) && user.educatorProfile.subjectIds.some(x => same(x, subjectId))), 403, "Subject is not assigned to this educator");
}

// Find an active subject or return a not-found error.
async function subject(value) {
    const record = await Subject.findOne({
        _id: id(value),
        isActive: true
    });
    check(record, 404, "Subject not found");
    return record;
}

// Find an active chapter and verify its parent subject.
async function chapter(value) {
    const record = await Chapter.findOne({
        _id: id(value),
        isActive: true
    });
    check(record, 404, "Chapter not found");
    await subject(String(record.subjectId));
    return record;
}

// Check that the selected subtopic belongs to this chapter.
function subtopic(ch, value) {
    if (!value)
        return undefined;
    id(value);
    check(ch.subtopics.some(item => same(item._id, value)), 400, "Subtopic does not belong to chapter");
    return value;
}

// Load an optional member model only when it is implemented.
function optionalModel(name) {
    const Model = require("../models/" + name);
    check(typeof Model.findOne === "function", 503, name + " feature is not integrated yet");
    return Model;
}

// Escape regular-expression characters so search text is treated literally.
function search(value) {
    return new RegExp(text(value, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}

// Check the PDF data URI, size and signature.
function pdf(value) {
    check(typeof value === "string" && value.startsWith("data:application/pdf;base64,"), 400, "Upload a PDF file");
    const bytes = Buffer.from(value.split(",")[1], "base64");
    check(bytes.length <= 2 * 1024 * 1024 && bytes.subarray(0, 5).toString() === "%PDF-", 400, "Invalid PDF or larger than 2 MB");
    return "data:application/pdf;base64," + bytes.toString("base64");
}

// Check the PNG/JPEG data URI, size and signature.
function image(value) {
    const match = typeof value === "string" && /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/=]+)$/.exec(value);
    check(match, 400, "Upload a PNG or JPEG image");
    const bytes = Buffer.from(match[2], "base64");
    const valid = match[1] === "png" ? bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" : bytes.subarray(0, 3).toString("hex") === "ffd8ff";
    check(valid && bytes.length <= 1024 * 1024, 400, "Invalid image or larger than 1 MB");
    return `data:image/${match[1]};base64,${bytes.toString("base64")}`;
}

module.exports = {
    fail,
    check,
    id,
    same,
    text,
    integer,
    choice,
    ok,
    route,
    verified,
    staff,
    ownSubject,
    subject,
    chapter,
    subtopic,
    optionalModel,
    search,
    pdf,
    image
};
