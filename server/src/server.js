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

        app.listen(PORT, () => {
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