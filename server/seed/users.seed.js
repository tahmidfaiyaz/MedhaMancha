const User = require("../src/models/User");
const ROLES = require("../src/constants/roles");

const seedUsers = async (subjects) => {
    const password = process.env.SEED_PASSWORD;

    if (
        !password ||
        password.length < 10 ||
        Buffer.byteLength(password, "utf8") > 72
    ) {
        throw new Error(
            "SEED_PASSWORD must have at least 10 characters " +
            "and at most 72 UTF-8 bytes"
        );
    }

    const createUserIfMissing = async (data) => {
        const existingUser = await User.findOne({
            email: data.email
        }).select("+password");

        if (existingUser) {
            if (!existingUser.password) {
                throw new Error("Existing account has no demo password; use a fresh demo database");
            }
            if (existingUser.role !== data.role) {
                throw new Error(
                    `Seed account role conflict: ${data.email}`
                );
            }

            console.log(
                `User already exists: ${data.email}`
            );

            return existingUser;
        }

        const user = await User.create({
            ...data,
            password
        });

        console.log(
            `Created user: ${user.email}`
        );

        return user;
    };

    const admin = await createUserIfMissing({
        name: "Demo Administrator",
        email: "admin@example.test",
        role: ROLES.ADMIN,
        emailVerified: true
    });

    const physics = subjects["HSC:physics-1"];

    if (!physics) {
        throw new Error("Physics subject is missing");
    }

    await createUserIfMissing({
        name: "Demo Educator",
        email: "educator@example.test",
        role: ROLES.EDUCATOR,
        emailVerified: true,

        educatorProfile: {
            institution: "Demo College",
            subjectIds: [physics._id],
            verificationStatus: "verified",
            verifiedBy: admin._id,
            verifiedAt: new Date()
        }
    });

    await createUserIfMissing({
        name: "Demo Student",
        email: "student@example.test",
        role: ROLES.STUDENT,
        emailVerified: true,

        academicProfile: {
            boardCode: "dhaka",
            level: "HSC",
            group: "science"
        }
    });
};

module.exports = seedUsers;
