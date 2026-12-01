const mongoose = require("mongoose");

const User = require("../models/User");
const ROLES = require("../constants/roles");

const {
    COOKIE_NAME
} = require("../config/authConfig");

const {
    verifyToken
} = require("../utils/token");

// Verify authentication
const requireAuth = async (req, res, next) => {
    try {
        const token = req.cookies?.[COOKIE_NAME];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        let decoded;

        try {
            decoded = verifyToken(token);
        } catch (error) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired session"
            });
        }

        if (
            !decoded ||
            !mongoose.isObjectIdOrHexString(decoded.sub)
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid session"
            });
        }

        const user = await User.findById(decoded.sub);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User no longer exists"
            });
        }

        if (user.accountStatus !== "active") {
            return res.status(403).json({
                success: false,
                message: "Account is unavailable"
            });
        }

        req.user = user;

        next();

    } catch (error) {
        next(error);
    }
};

// Restrict access to specified roles
const requireRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "Insufficient permissions"
            });
        }

        next();
    };
};

// Restrict access to verified educators
const requireVerifiedEducator = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
    }

    if (
        req.user.role !== ROLES.EDUCATOR ||
        req.user.educatorProfile?.verificationStatus
            !== "verified"
    ) {
        return res.status(403).json({
            success: false,
            message: "Verified educator access required"
        });
    }

    next();
};

module.exports = {
    requireAuth,
    requireRoles,
    requireVerifiedEducator
};