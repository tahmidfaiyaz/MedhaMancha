const User = require("../models/User");
const ROLES = require("../constants/roles");
const { validateRegistration, validateLogin } = require("../validators/authValidators");
const { setSession, clearSession } = require("../utils/session");
const toPublicUser = require("../utils/userResponse");

const register = async (req, res, next) => {
    try {
        const error = validateRegistration(req.body);
        if (error) return res.status(400).json({ success: false, message: error });

        const { name, email, password, academicProfile } = req.body;
        const normalizedEmail = email.trim().toLowerCase();

        if (await User.exists({ email: normalizedEmail })) {
            return res.status(409).json({ success: false, message: "Email is already registered" });
        }

        // Plain-text passwords are for the isolated local classroom database only.
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password,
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

const login = async (req, res, next) => {
    try {
        const error = validateLogin(req.body);
        if (error) return res.status(400).json({ success: false, message: error });

        const { email, password } = req.body;
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!user || user.password !== password) {
            return res.status(401).json({ success: false, message: "Invalid email or password" });
        }

        if (user.accountStatus !== "active") {
            return res.status(403).json({ success: false, message: "Account is unavailable" });
        }

        setSession(req, res, user._id);
        return res.json({ success: true, message: "Login successful", data: toPublicUser(user) });
    } catch (error) {
        next(error);
    }
};

const getMe = (req, res) => res.json({
    success: true,
    message: "User retrieved successfully",
    data: toPublicUser(req.user)
});

const logout = (req, res) => {
    clearSession(req, res);
    return res.json({ success: true, message: "Logout successful" });
};

module.exports = { register, login, getMe, logout };
