const mongoose = require("mongoose");

const getHealth = async (req, res) => {
    try {
        if (mongoose.connection.readyState !== 1) {
            return res.status(503).json({
                success: false,
                message: "Database is unavailable",
                database: "disconnected"
            });
        }

        await mongoose.connection.db.admin().ping();

        return res.status(200).json({
            success: true,
            message: "MedhaMancha server is running",
            database: "connected"
        });

    } catch (error) {
        return res.status(503).json({
            success: false,
            message: "Database health check failed",
            database: "unavailable"
        });
    }
};

module.exports = { getHealth };