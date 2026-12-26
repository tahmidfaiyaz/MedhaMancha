const path = require("path");

require("dotenv").config({
    path: path.join(__dirname, "../.env")
});

const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();
        const User = require("./models/User");
        await User.init();
        await require("./services/passwordMigration").assertPasswordsMigrated(User.collection);
        await require("./models/Session").init();
        await require("./models/Notification").init();
        require("./services/notificationScheduler").start();

        app.listen(Number(PORT), "127.0.0.1", () => {
            console.log(
                `MedhaMancha server running on port ${PORT}`
            );

            console.log(
                `http://localhost:${PORT}/health`
            );
        });
    } catch (error) {
        console.error("Server startup failed:");
        console.error(error.message);

        process.exit(1);
    }
};

startServer();
