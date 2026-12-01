const express = require("express");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");

const healthRoutes = require("./routes/healthRoutes");
const subjectRoutes = require("./routes/subjectRoutes");
const chapterRoutes = require("./routes/chapterRoutes");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");

const csrfProtection =
    require("./middleware/csrfMiddleware");

const {
    notFound,
    errorHandler
} = require("./middleware/errorMiddleware");

const app = express();

// Security headers
app.use(
    helmet({
        strictTransportSecurity:
            process.env.NODE_ENV === "production"
    })
);

// Parse incoming JSON
app.use(express.json());

// Parse incoming cookies
app.use(cookieParser());

// Health check
app.use("/health", healthRoutes);

// Protect state-changing API requests
app.use("/api/v1", csrfProtection);

// Prevent caching of authentication responses
app.use(
    ["/api/v1/auth", "/api/v1/users"],
    (req, res, next) => {
        res.set("Cache-Control", "no-store");
        next();
    }
);

// Shared academic APIs
app.use("/api/v1/subjects", subjectRoutes);
app.use("/api/v1/chapters", chapterRoutes);

// Authentication and profile APIs
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);

// Unknown routes
app.use(notFound);

// Centralized error handling
app.use(errorHandler);

module.exports = app;