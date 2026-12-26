const csrfProtection = (req, res, next) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();

    const origin = req.get("Origin");
    // Ignore a "/" typed at the end of the address, because browsers never send it.
    const allowedOrigin = (process.env.APP_ORIGIN || "http://localhost:5173").replace(/\/+$/, "");

    if ((origin && origin !== allowedOrigin) ||
        req.get("Sec-Fetch-Site") === "cross-site" ||
        req.get("X-MedhaMancha-CSRF") !== "1") {
        return res.status(403).json({ success: false, message: "Request rejected" });
    }

    next();
};

module.exports = csrfProtection;
