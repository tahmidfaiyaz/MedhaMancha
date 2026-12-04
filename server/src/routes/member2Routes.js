const router = require("express").Router();

const { requireAuth, requireRoles } = require("../middleware/authMiddleware");
const exam = require("../controllers/examController");
const attempt = require("../controllers/examAttemptController");

// Apply authorization middleware to the matching routes
router.use(["/exams", "/exam-attempts"], requireAuth, requireRoles("student"));

// Exam config routes

router.get("/exams", exam.list); // get all exams list

router.post("/exams", exam.create); // create a mock exam

router.post("/exams/:id/start", exam.start); // start an exam

// Exam attempt routes

router.get("/exam-attempts", attempt.list); //get all attempts list

router.get("/exam-attempts/:id", attempt.detail); //get details about a specific attempt

router.patch("/exam-attempts/:id/answers", attempt.answers); //save selected answers

router.post("/exam-attempts/:id/events", attempt.event); // record a focus change event

router.post("/exam-attempts/:id/submit", attempt.submit); // submit exam

router.get("/exam-attempts/:id/result", attempt.result); // get exam result

module.exports = router;
