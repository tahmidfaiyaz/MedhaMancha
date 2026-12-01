const express = require("express");

const {
    register,
    login,
    logout,
    getMe
} = require("../controllers/authController");

const {
    requireAuth,
    requireRoles,
    requireVerifiedEducator
} = require("../middleware/authMiddleware");

const {
    loginLimiter,
    registerLimiter
} = require("../middleware/rateLimitMiddleware");

const ROLES = require("../constants/roles");

const router = express.Router();

// Public authentication routes
router.post(
    "/register",
    registerLimiter,
    register
);

router.post(
    "/login",
    loginLimiter,
    login
);

router.post("/logout", logout);

// Protected current-user route
router.get("/me", requireAuth, getMe);

// Role-based access verification
router.get(
    "/access/student",
    requireAuth,
    requireRoles(ROLES.STUDENT),
    (req, res) => {
        return res.status(200).json({
            success: true,
            message: "Student access granted"
        });
    }
);

router.get(
    "/access/educator",
    requireAuth,
    requireVerifiedEducator,
    (req, res) => {
        return res.status(200).json({
            success: true,
            message: "Verified educator access granted"
        });
    }
);

router.get(
    "/access/admin",
    requireAuth,
    requireRoles(ROLES.ADMIN),
    (req, res) => {
        return res.status(200).json({
            success: true,
            message: "Administrator access granted"
        });
    }
);

module.exports = router;