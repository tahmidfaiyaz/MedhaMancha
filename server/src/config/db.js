const mongoose = require("mongoose");

// Allowed databases: the local demo database or the same demo database on MongoDB Atlas.
const LOCAL_URI =
    /^mongodb:\/\/127\.0\.0\.1:27017\/medhamancha(?:_m[1-4])?_demo_dev$/;
const ATLAS_URI =
    /^mongodb\+srv:\/\/[^/]+\/medhamancha(?:_m[1-4])?_demo_dev(?:\?.*)?$/;

const openConnection = async () => {
    const mongoURI = process.env.MONGO_URI || "";
    const local = process.env.NODE_ENV === "development" && LOCAL_URI.test(mongoURI);

    // The live site (NODE_ENV=production) may only use Atlas.
    if (!local && !ATLAS_URI.test(mongoURI)) {
        throw new Error(
            "Set MONGO_URI to a medhamancha_demo_dev database (local with NODE_ENV=development, or Atlas)",
        );
    }

    const connection = await mongoose.connect(mongoURI, {
        serverSelectionTimeoutMS: 10000,
        maxPoolSize: 10, // Vercel can run several copies, and free Atlas limits connections
    });

    console.log("MongoDB connected successfully");
    console.log(`Database: ${connection.connection.name}`);
};

// Connect once and share that connection. After a failure, the next call tries again.
let connection = null;
const connectDB = () => {
    connection ??= openConnection().catch((error) => {
        connection = null;
        throw error;
    });
    return connection;
};

module.exports = connectDB;
