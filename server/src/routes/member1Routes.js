// Register this member’s feature routes with their required permissions.

const router = require("express").Router();
const { requireAuth, requireRoles } = require("../middleware/authMiddleware");
const { staff } = require("../utils/module1");
const materials = require("../controllers/studyMaterialController");
const papers = require("../controllers/pastPaperController");
const cq = require("../controllers/cqController");

// GET reads data.
router.get("/past-papers/question-pool", requireAuth, staff, papers.questionPool);

for (const [base, controller] of [["/study-materials", materials], ["/past-papers", papers]]) {
    router.get(base, requireAuth, controller.list);
    router.post(base, requireAuth, staff, controller.create);
    router.get(base + "/:id/file", requireAuth, controller.file);
    router.get(base + "/:id", requireAuth, controller.detail);
    router.patch(base + "/:id", requireAuth, staff, controller.update);
}

// Module 2: Board-standard CQ self-evaluation (students)
const student = [requireAuth, requireRoles("student")];
router.get("/cq/questions", ...student, cq.list);
router.post("/cq/questions/:id/attempts", ...student, cq.start);
router.get("/cq/attempts", ...student, cq.attempts);
router.get("/cq/attempts/:id", ...student, cq.attemptDetail);
router.patch("/cq/attempts/:id/answers", ...student, cq.saveAnswers);
router.post("/cq/attempts/:id/submit", ...student, cq.submit);
router.post("/cq/attempts/:id/evaluate", ...student, cq.evaluate);

// Module 2: CQ authoring (verified educators and admins) and approval (admins)
router.get("/cq/manage", requireAuth, staff, cq.staffList);
router.post("/cq/manage", requireAuth, staff, cq.create);
router.patch("/cq/manage/:id", requireAuth, staff, cq.update);
router.post("/cq/manage/:id/review", requireAuth, requireRoles("admin"), cq.review);

// Module 3: Live model test & nationwide peer ranking
const live = require("../controllers/liveTestController");
// Staff routes first so "/live-tests/manage" is never read as a test ID.
router.get("/live-tests/manage", requireAuth, staff, live.manageList);
router.get("/live-tests/manage/question-bank", requireAuth, staff, live.pool);
router.get("/live-tests/manage/:id", requireAuth, staff, live.manageDetail);
router.post("/live-tests/manage", requireAuth, staff, live.create);
router.patch("/live-tests/manage/:id", requireAuth, staff, live.update);
router.post("/live-tests/manage/:id/schedule", requireAuth, requireRoles("admin"), live.schedule);
router.post("/live-tests/manage/:id/cancel", requireAuth, staff, live.cancel);
// Students
router.get("/live-tests", ...student, live.list);
router.post("/live-tests/:id/join", ...student, live.join);
router.get("/live-tests/attempts/:id", ...student, live.attemptDetail);
router.patch("/live-tests/attempts/:id/answers", ...student, live.saveAnswer);
router.post("/live-tests/attempts/:id/events", ...student, live.focusEvent);
router.post("/live-tests/attempts/:id/submit", ...student, live.submit);
// Students and staff (the controller checks which)
router.get("/live-tests/:id/ranking", requireAuth, live.ranking);

module.exports = router;
