const express = require("express");

const {
    getSubjects,
    getSubjectById
} = require("../controllers/subjectController");

const router = express.Router();

router.get("/", getSubjects);

router.get("/:id", getSubjectById);

module.exports = router;