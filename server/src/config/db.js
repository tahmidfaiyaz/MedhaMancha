const mongoose = require("mongoose");

const connectDB = async () => {
    const mongoURI = process.env.MONGO_URI;

    if (!mongoURI) {
        throw new Error(
            "MONGO_URI is missing from the environment variables"
        );
    }

    const connection = await mongoose.connect(mongoURI, {
        serverSelectionTimeoutMS: 5000
    });

    console.log("MongoDB connected successfully");
    console.log(`Database: ${connection.connection.name}`);
};

module.exports = connectDB;