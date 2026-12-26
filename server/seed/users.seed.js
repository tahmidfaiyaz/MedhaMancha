const User = require("../src/models/User");
const { hashPassword } = require("../src/utils/password");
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
                "and at most 72 UTF-8 bytes",
        );
    }

    const createUserIfMissing = async (data) => {
        const existingUser = await User.findOne({
            email: data.email,
        }).select("+passwordHash");

        if (existingUser) {
            if (!existingUser.passwordHash) {
                throw new Error(
                    "Existing account needs password migration; run npm run migrate:passwords",
                );
            }
            if (existingUser.role !== data.role) {
                throw new Error(`Seed account role conflict: ${data.email}`);
            }

            console.log(`User already exists: ${data.email}`);
            return existingUser;
        }

        const user = await User.create({
            ...data,
            passwordHash: await hashPassword(password),
        });

        console.log(`Created user: ${user.email}`);
        return user;
    };

    const admin = await createUserIfMissing({
        name: "Demo Administrator",
        email: "admin@example.test",
        role: ROLES.ADMIN,
        emailVerified: true,
    });

    const allSubjectIds = Object.values(subjects).map((s) => s._id);

    const educator = await createUserIfMissing({
        name: "Demo Educator",
        email: "educator@example.test",
        role: ROLES.EDUCATOR,
        emailVerified: true,
        educatorProfile: {
            institution: "Demo College",
            subjectIds: allSubjectIds,
            verificationStatus: "verified",
            verifiedBy: admin._id,
            verifiedAt: new Date(),
        },
    });

    // Update existing educator's subjectIds if re-seeding an existing database
    if (educator.educatorProfile) {
        educator.educatorProfile.subjectIds = allSubjectIds;
        await educator.save();
    }

    await createUserIfMissing({
        name: "Demo Student",
        email: "student@example.test",
        role: ROLES.STUDENT,
        emailVerified: true,
        academicProfile: {
            boardCode: "dhaka",
            level: "HSC",
            group: "science",
        },
    });

    // Student account used to demo the Premium subscription.
    await createUserIfMissing({
        name: "Demo Premium Student",
        email: "premium@example.test",
        role: ROLES.STUDENT,
        emailVerified: true,
        academicProfile: {
            boardCode: "dhaka",
            level: "HSC",
            group: "science",
        },
    });
};

module.exports = seedUsers;
