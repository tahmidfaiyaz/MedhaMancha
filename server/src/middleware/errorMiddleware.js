const notFound = (req, res) => {
    return res.status(404).json({
        success: false,
        message: "Route not found"
    });
};

const errorHandler = (error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    if (error.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request body"
        });
    }

    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "Database validation failed"
        });
    }

    if (error.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid data format"
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "Duplicate record already exists"
        });
    }

    console.error(
        "Unexpected server error:",
        error.name
    );

    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
};

module.exports = {
    notFound,
    errorHandler
};