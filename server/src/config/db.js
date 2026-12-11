const mongoose = require("mongoose");

// Allowed databases: the local demo database or the same demo database on MongoDB Atlas.
const LOCAL_URI =
    /^mongodb:\/\/127\.0\.0\.1:27017\/medhamancha(?:_m[1-4])?_demo_dev$/;
const ATLAS_URI =
    /^mongodb\+srv:\/\/[^/]+\/medhamancha(?:_m[1-4])?_demo_dev(?:\?.*)?$/;

const connectDB = async () => {
    const mongoURI = process.env.MONGO_URI || "";

    if (
        process.env.NODE_ENV !== "development" ||
        !(LOCAL_URI.test(mongoURI) || ATLAS_URI.test(mongoURI))
    ) {
        throw new Error(
            "This demo requires NODE_ENV=development and a medhamancha_demo_dev database (local or Atlas)",
        );
    }

    const connection = await mongoose.connect(mongoURI, {
        serverSelectionTimeoutMS: 10000,
    });

    console.log("MongoDB connected successfully");
    console.log(`Database: ${connection.connection.name}`);
};

module.exports = connectDB;
