const ROLES = require("../constants/roles");

const {
    isObject,
    hasOnlyKeys,
    isValidName,
    isValidAcademicProfile
} = require("../validators/authValidators");

const toPublicUser = require("../utils/userResponse");

const updateMyProfile = async (req, res, next) => {
    try {
        const body = req.body;

        if (
            !isObject(body) ||
            Object.keys(body).length === 0 ||
            !hasOnlyKeys(body, [
                "name",
                "academicProfile"
            ])
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid profile update fields"
            });
        }

        const user = req.user;

        if (Object.hasOwn(body, "name")) {
            if (!isValidName(body.name)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid name"
                });
            }

            user.name = body.name.trim();
        }

        if (Object.hasOwn(body, "academicProfile")) {
            if (user.role !== ROLES.STUDENT) {
                return res.status(403).json({
                    success: false,
                    message:
                        "Only students can update academic profiles"
                });
            }

            if (
                !isValidAcademicProfile(
                    body.academicProfile
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid academic profile"
                });
            }

            user.academicProfile =
                body.academicProfile;
        }

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: toPublicUser(user)
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    updateMyProfile
};