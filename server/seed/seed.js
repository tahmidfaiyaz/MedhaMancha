const path = require("path");

require("dotenv").config({
    path: path.join(__dirname, "../.env")
});

const mongoose = require("mongoose");

const connectDB = require("../src/config/db");

const runSeed = async () => {
    try {
        if (process.env.NODE_ENV !== "development") {
            throw new Error(
                "Seeding is allowed only in development"
            );
        }

        if (!process.env.SEED_PASSWORD) {
            throw new Error(
                "SEED_PASSWORD is missing from .env"
            );
        }

        console.log("Starting MedhaMancha seed...");

        await connectDB();

        const databaseName = mongoose.connection.name;

        const allowedDatabase =
            /^medhamancha(?:_m[1-4])?_demo_dev$/;

        if (!allowedDatabase.test(databaseName)) {
            throw new Error(
                "Seeding is not allowed for this database"
            );
        }

        const User = require("../src/models/User");
        await require("../src/services/passwordMigration").assertPasswordsMigrated(User.collection);
        const Subject = require("../src/models/Subject");
        const Chapter = require("../src/models/Chapter");
        const Question = require("../src/models/Question");

        const seedSubjects = require("./subjects.seed");
        const seedChapters = require("./chapters.seed");
        const seedUsers = require("./users.seed");
        const seedQuestions = require("./questions.seed");
        const seedLiveTests = require("./liveTests.seed");

        await Promise.all([
            User.init(),
            Subject.init(),
            Chapter.init(),
            Question.init()
        ]);

        const subjects = await seedSubjects();

        await seedChapters(subjects);

        await seedUsers(subjects);
        await seedQuestions(subjects);
        await seedLiveTests(subjects);

        console.log(
            "MedhaMancha seeding completed successfully"
        );

    } catch (error) {
        console.error("Seeding failed:");
        console.error(error.message);

        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();

        console.log("MongoDB connection closed");
    }
};

runSeed();
