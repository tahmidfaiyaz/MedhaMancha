const {
    APP_ORIGIN
} = require("../config/authConfig");

const SAFE_METHODS = [
    "GET",
    "HEAD",
    "OPTIONS"
];

const csrfProtection = (req, res, next) => {
    if (SAFE_METHODS.includes(req.method)) {
        return next();
    }

    const origin = req.get("Origin");
    const fetchSite = req.get("Sec-Fetch-Site");

    if (origin && origin !== APP_ORIGIN) {
        return res.status(403).json({
            success: false,
            message: "Untrusted request origin"
        });
    }

    if (fetchSite === "cross-site") {
        return res.status(403).json({
            success: false,
            message: "Cross-site request rejected"
        });
    }

    if (req.get("X-MedhaMancha-CSRF") !== "1") {
        return res.status(403).json({
            success: false,
            message: "CSRF protection check failed"
        });
    }

    next();
};

module.exports = csrfProtection;