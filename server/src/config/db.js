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

    // A serverless instance can miss heartbeats while frozen. Try the existing
    // driver first: if it still responds, no new pool is needed.
    if (mongoose.connection.db) {
        try {
            await mongoose.connection.db.admin().ping({ timeoutMS: 5000 });
            return;
        } catch {
            // Close the stale pool before replacing it.
            await mongoose.connection.close();
        }
    }

    const connection = await mongoose.connect(mongoURI, {
        serverSelectionTimeoutMS: 10000,
        maxPoolSize: 10, // Vercel can run several copies, and free Atlas limits connections
    });

    console.log("MongoDB connected successfully");
    console.log(`Database: ${connection.connection.name}`);
};

// Share only an in-flight connection attempt. A resolved promise is not proof
// that a serverless instance is still connected after it has been idle.
let connecting = null;
const connectDB = () => {
    if (connecting) return connecting;
    if (mongoose.connection.readyState === 1) return Promise.resolve();

    connecting = openConnection().finally(() => {
        connecting = null;
    });
    return connecting;
};

module.exports = connectDB;
