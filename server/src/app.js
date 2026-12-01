const express = require("express");

const healthRoutes = require("./routes/healthRoutes");
const subjectRoutes = require("./routes/subjectRoutes");
const chapterRoutes = require("./routes/chapterRoutes");

const {
    notFound,
    errorHandler
} = require("./middleware/errorMiddleware");

const app = express();

app.use(express.json());

// Health-check API
app.use("/health", healthRoutes);

// Shared academic APIs
app.use("/api/v1/subjects", subjectRoutes);

app.use("/api/v1/chapters", chapterRoutes);

// Unknown routes
app.use(notFound);

// Centralized error handling
app.use(errorHandler);

module.exports = app;