const mongoose = require("mongoose");

const connectDB = async () => {
    const mongoURI = process.env.MONGO_URI;

    if (process.env.NODE_ENV !== "development" ||
        !/^mongodb:\/\/127\.0\.0\.1:27017\/medhamancha(?:_m[1-4])?_demo_dev$/.test(mongoURI || "")) {
        throw new Error("This local demo requires NODE_ENV=development and a local medhamancha_demo_dev database");
    }

    const connection = await mongoose.connect(mongoURI, {
        serverSelectionTimeoutMS: 5000
    });

    console.log("MongoDB connected successfully");
    console.log(`Database: ${connection.connection.name}`);
};

module.exports = connectDB;
