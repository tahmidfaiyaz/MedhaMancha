const mongoose = require("mongoose");

const Subject = require("../models/Subject");

const {
    LEVELS,
    GROUPS
} = require("../constants/academic");

const getSubjects = async (req, res, next) => {
    try {
        const { level, group } = req.query;

        const filter = {
            isActive: true
        };

        if (level !== undefined) {
            if (!LEVELS.includes(level)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid academic level"
                });
            }

            filter.level = level;
        }

        if (group !== undefined) {
            if (!GROUPS.includes(group)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid academic group"
                });
            }

            filter.groups = group;
        }

        const subjects = await Subject.find(filter)
            .sort({ name: 1 })
            .lean();

        return res.status(200).json({
            success: true,
            message: "Subjects retrieved successfully",
            data: subjects
        });

    } catch (error) {
        next(error);
    }
};

const getSubjectById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid subject ID"
            });
        }

        const subject = await Subject.findOne({
            _id: id,
            isActive: true
        }).lean();

        if (!subject) {
            return res.status(404).json({
                success: false,
                message: "Subject not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Subject retrieved successfully",
            data: subject
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getSubjects,
    getSubjectById
};