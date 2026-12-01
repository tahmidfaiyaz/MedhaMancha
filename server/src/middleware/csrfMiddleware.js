const csrfProtection = (req, res, next) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();

    const origin = req.get("Origin");
    const allowedOrigin = process.env.APP_ORIGIN || "http://localhost:5173";

    if ((origin && origin !== allowedOrigin) ||
        req.get("Sec-Fetch-Site") === "cross-site" ||
        req.get("X-MedhaMancha-CSRF") !== "1") {
        return res.status(403).json({ success: false, message: "Request rejected" });
    }

    next();
};

module.exports = csrfProtection;
