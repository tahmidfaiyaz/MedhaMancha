// Register this member’s feature routes with their required permissions.

const router = require("express").Router();
const { requireAuth } = require("../middleware/authMiddleware");
const { staff } = require("../utils/module1");
const materials = require("../controllers/studyMaterialController");
const papers = require("../controllers/pastPaperController");

// GET reads data.
router.get("/past-papers/question-pool", requireAuth, staff, papers.questionPool);

for (const [base, controller] of [["/study-materials", materials], ["/past-papers", papers]]) {
    router.get(base, requireAuth, controller.list);
    router.post(base, requireAuth, staff, controller.create);
    router.get(base + "/:id/file", requireAuth, controller.file);
    router.get(base + "/:id", requireAuth, controller.detail);
    router.patch(base + "/:id", requireAuth, staff, controller.update);
}

module.exports = router;
