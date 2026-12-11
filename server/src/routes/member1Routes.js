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

module.exports = router;
