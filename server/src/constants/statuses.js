const ACCOUNT_STATUSES = Object.freeze([
    "active",
    "suspended"
]);

const EDUCATOR_STATUSES = Object.freeze([
    "pending",
    "verified",
    "rejected"
]);

const CONTENT_STATUSES = Object.freeze([
    "draft",
    "pending",
    "published",
    "rejected",
    "archived"
]);

const ERROR_REPORT_STATUSES = Object.freeze([
    "pending",
    "under_review",
    "resolved",
    "dismissed"
]);

module.exports = {
    ACCOUNT_STATUSES,
    EDUCATOR_STATUSES,
    CONTENT_STATUSES,
    ERROR_REPORT_STATUSES
};