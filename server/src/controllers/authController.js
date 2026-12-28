const User = require("../models/User");
const ROLES = require("../constants/roles");
const { validateRegistration, validateLogin } = require("../validators/authValidators");
const { setSession, clearSession } = require("../utils/session");
const { hashPassword, verifyPassword } = require("../utils/password");
const toPublicUser = require("../utils/userResponse");

// Check the password. An old account with a plain password gets a hash at its next login.
async function passwordMatches(user, password) {
    if (!user?.password || user.passwordHash) {
        return verifyPassword(password, user?.passwordHash);
    }
    if (user.password !== password) return false;

    await User.updateOne(
        { _id: user._id },
        { $set: { passwordHash: await hashPassword(password) }, $unset: { password: "" } }
    );
    return true;
}

const register = async (req, res, next) => {
    try {
        const error = validateRegistration(req.body);
        if (error) return res.status(400).json({ success: false, message: error });

        const { name, email, password, academicProfile } = req.body;
        const normalizedEmail = email.trim().toLowerCase();

        if (await User.exists({ email: normalizedEmail })) {
            return res.status(409).json({ success: false, message: "Email is already registered" });
        }

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            passwordHash: await hashPassword(password),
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
        }).select("+passwordHash +password");

        if (!(await passwordMatches(user, password))) {
            return res.status(401).json({ success: false, message: "Invalid email or password" });
        }

        if (user.accountStatus !== "active") {
            return res.status(403).json({ success: false, message: "Account is unavailable" });
        }

        await setSession(req, res, user._id);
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

const logout = async (req, res, next) => {
    try {
        await clearSession(req, res);
        return res.json({ success: true, message: "Logout successful" });
    } catch (error) {
        next(error);
    }
};

module.exports = { register, login, getMe, logout };
