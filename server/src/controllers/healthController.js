const mongoose = require("mongoose");

const getHealth = async (req, res) => {
    try {
        // A stale heartbeat does not necessarily mean the driver is unreachable.
        if (!mongoose.connection.db) {
            return res.status(503).json({
                success: false,
                message: "Database is unavailable",
                database: "disconnected"
            });
        }

        await mongoose.connection.db.admin().ping({ timeoutMS: 5000 });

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