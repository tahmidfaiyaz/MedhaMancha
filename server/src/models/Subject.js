const mongoose = require("mongoose");

const {
    LEVELS,
    GROUPS
} = require("../constants/academic");

const subjectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        code: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
            maxlength: 50,
            match: /^[a-z0-9-]+$/
        },

        level: {
            type: String,
            enum: LEVELS,
            required: true
        },

        groups: {
            type: [
                {
                    type: String,
                    enum: GROUPS
                }
            ],
            required: true,

            validate: {
                validator: function (value) {
                    return (
                        value.length > 0 &&
                        new Set(value).size === value.length
                    );
                },

                message:
                    "Groups must contain at least one unique group"
            }
        },

        paperNumber: {
            type: Number,
            min: 1,
            validate: {
                validator: Number.isInteger,
                message: "Paper number must be an integer"
            }
        },

        description: {
            type: String,
            trim: true,
            default: "",
            maxlength: 1000
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true,
        collection: "subjects"
    }
);

subjectSchema.index(
    {
        level: 1,
        code: 1
    },
    {
        unique: true
    }
);

module.exports = mongoose.model(
    "Subject",
    subjectSchema
);