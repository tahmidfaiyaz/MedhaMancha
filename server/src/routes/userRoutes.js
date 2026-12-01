const express = require("express");

const {
    updateMyProfile
} = require("../controllers/userController");

const {
    requireAuth
} = require("../middleware/authMiddleware");

const router = express.Router();

router.patch(
    "/me",
    requireAuth,
    updateMyProfile
);

module.exports = router;