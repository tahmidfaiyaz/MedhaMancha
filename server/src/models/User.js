const mongoose = require("mongoose");

const ROLES = require("../constants/roles");

const {
    LEVELS,
    GROUPS,
    BOARD_CODES
} = require("../constants/academic");

const {
    ACCOUNT_STATUSES,
    EDUCATOR_STATUSES
} = require("../constants/statuses");

const academicProfileSchema = new mongoose.Schema(
    {
        boardCode: {
            type: String,
            enum: BOARD_CODES,
            required: true
        },

        level: {
            type: String,
            enum: LEVELS,
            required: true
        },

        group: {
            type: String,
            enum: GROUPS,
            required: true
        }
    },
    {
        _id: false
    }
);

const educatorProfileSchema = new mongoose.Schema(
    {
        institution: {
            type: String,
            trim: true,
            maxlength: 200
        },

        subjectIds: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Subject"
            }
        ],

        verificationStatus: {
            type: String,
            enum: EDUCATOR_STATUSES,
            default: "pending"
        },

        verifiedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: function () {
                return this.verificationStatus === "verified";
            }
        },

        verifiedAt: {
            type: Date,
            required: function () {
                return this.verificationStatus === "verified";
            }
        }
    },
    {
        _id: false
    }
);

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 254,
            match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        },

        // Argon2id hash. The real password is never stored.
        passwordHash: {
            type: String,
            required: true,
            select: false
        },

        // Only in accounts made before hashing. Removed at their next login.
        password: {
            type: String,
            select: false
        },

        role: {
            type: String,
            enum: Object.values(ROLES),
            default: ROLES.STUDENT
        },

        academicProfile: {
            type: academicProfileSchema,
            required: function () {
                return this.role === ROLES.STUDENT;
            }
        },

        educatorProfile: {
            type: educatorProfileSchema,
            required: function () {
                return this.role === ROLES.EDUCATOR;
            }
        },

        emailVerified: {
            type: Boolean,
            default: false
        },

        accountStatus: {
            type: String,
            enum: ACCOUNT_STATUSES,
            default: "active"
        }
    },
    {
        timestamps: true,
        collection: "users",

        toJSON: {
            transform: function (doc, ret) {
                delete ret.password;
                delete ret.passwordHash;
                return ret;
            }
        }
    }
);

module.exports = mongoose.model("User", userSchema);
