const router = require("express").Router();

const { requireAuth, requireRoles } = require("../middleware/authMiddleware");
const exam = require("../controllers/examController");
const attempt = require("../controllers/examAttemptController");
const analytics = require("../controllers/analyticsController");
const medhabot = require("../controllers/medhabotController");
const { askLimits } = require("../middleware/medhabotMiddleware");
const { requirePremium } = require("../middleware/premiumAccess");

// Apply authorization middleware to the matching routes
router.use(
    ["/exams", "/exam-attempts", "/analytics", "/medhabot"],
    requireAuth,
    requireRoles("student"),
);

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

// Performance analytics routes

router.get("/analytics/me", analytics.summary); // get the student's subject performance analytics

// MedhaBot routes (premium students only)

router.use("/medhabot", requirePremium);

router.get("/medhabot/chats", medhabot.list); // list the student's saved chats

router.get("/medhabot/chats/:id", medhabot.detail); // open one chcat

router.post("/medhabot/ask", askLimits, medhabot.ask); // ask MedhaBot a question

router.delete("/medhabot/chats/:id", medhabot.remove); // delete one chat

module.exports = router;
