const bcrypt = require("bcrypt");
const crypto = require("crypto");

const User = require("../models/User");
const ROLES = require("../constants/roles");

const {
    validateRegistration,
    validateLogin
} = require("../validators/authValidators");

const {
    setAuthCookie,
    clearAuthCookie
} = require("../utils/token");

const toPublicUser = require("../utils/userResponse");

const DUMMY_PASSWORD_HASH = bcrypt.hashSync(
    crypto.randomBytes(32).toString("hex"),
    12
);

// Register a new student
const register = async (req, res, next) => {
    try {
        const validationError =
            validateRegistration(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const {
            name,
            email,
            password,
            academicProfile
        } = req.body;

        const normalizedEmail =
            email.trim().toLowerCase();

        const existingUser = await User.exists({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered"
            });
        }

        const passwordHash = await bcrypt.hash(
            password,
            12
        );

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            passwordHash,
            role: ROLES.STUDENT,
            academicProfile
        });

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            data: toPublicUser(user)
        });

    } catch (error) {
        next(error);
    }
};

// Login an existing user
const login = async (req, res, next) => {
    try {
        const validationError =
            validateLogin(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const { email, password } = req.body;

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+passwordHash");

        const hashToCompare = user
            ? user.passwordHash
            : DUMMY_PASSWORD_HASH;

        const passwordMatches =
            await bcrypt.compare(
                password,
                hashToCompare
            );

        if (!user || !passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        if (user.accountStatus !== "active") {
            return res.status(403).json({
                success: false,
                message: "Account is unavailable"
            });
        }

        setAuthCookie(res, user._id);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: toPublicUser(user)
        });

    } catch (error) {
        next(error);
    }
};

// Retrieve the currently authenticated user
const getMe = async (req, res) => {
    return res.status(200).json({
        success: true,
        message: "User retrieved successfully",
        data: toPublicUser(req.user)
    });
};

// Logout
const logout = (req, res) => {
    clearAuthCookie(res);

    return res.status(200).json({
        success: true,
        message: "Logout successful"
    });
};

module.exports = {
    register,
    login,
    getMe,
    logout
};