const mongoose = require("mongoose");

const subtopicSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    }
});

const chapterSchema = new mongoose.Schema(
    {
        subjectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Subject",
            required: true
        },

        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        },

        chapterNumber: {
            type: Number,
            required: true,
            min: 1,

            validate: {
                validator: Number.isInteger,
                message:
                    "Chapter number must be an integer"
            }
        },

        description: {
            type: String,
            trim: true,
            default: "",
            maxlength: 1000
        },

        subtopics: {
            type: [subtopicSchema],
            default: []
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true,
        collection: "chapters"
    }
);

chapterSchema.index(
    {
        subjectId: 1,
        chapterNumber: 1
    },
    {
        unique: true
    }
);

module.exports = mongoose.model(
    "Chapter",
    chapterSchema
);