const mongoose = require("mongoose");

const Chapter = require("../models/Chapter");
const Subject = require("../models/Subject");

const getChapters = async (req, res, next) => {
    try {
        const { subjectId } = req.query;

        const filter = {
            isActive: true
        };

        if (subjectId !== undefined) {
            if (
                !mongoose.isObjectIdOrHexString(
                    subjectId
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid subject ID"
                });
            }

            const subjectExists = await Subject.exists({
                _id: subjectId,
                isActive: true
            });

            if (!subjectExists) {
                return res.status(404).json({
                    success: false,
                    message: "Subject not found"
                });
            }

            filter.subjectId = subjectId;

        } else {
            const activeSubjectIds =
                await Subject.distinct("_id", {
                    isActive: true
                });

            filter.subjectId = {
                $in: activeSubjectIds
            };
        }

        const chapters = await Chapter.find(filter)
            .sort({
                subjectId: 1,
                chapterNumber: 1
            })
            .lean();

        return res.status(200).json({
            success: true,
            message: "Chapters retrieved successfully",
            data: chapters
        });

    } catch (error) {
        next(error);
    }
};

const getChapterById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid chapter ID"
            });
        }

        const chapter = await Chapter.findOne({
            _id: id,
            isActive: true
        }).lean();

        if (!chapter) {
            return res.status(404).json({
                success: false,
                message: "Chapter not found"
            });
        }

        const subjectExists = await Subject.exists({
            _id: chapter.subjectId,
            isActive: true
        });

        if (!subjectExists) {
            return res.status(404).json({
                success: false,
                message: "Chapter not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Chapter retrieved successfully",
            data: chapter
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getChapters,
    getChapterById
};