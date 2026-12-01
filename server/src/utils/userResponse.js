const toPublicUser = (user) => {
    return {
        _id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        academicProfile: user.academicProfile,
        educatorProfile: user.educatorProfile,
        emailVerified: user.emailVerified,
        accountStatus: user.accountStatus,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
    };
};

module.exports = toPublicUser;