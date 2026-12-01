const express = require("express");

const {
    getChapters,
    getChapterById
} = require("../controllers/chapterController");

const router = express.Router();

router.get("/", getChapters);

router.get("/:id", getChapterById);

module.exports = router;