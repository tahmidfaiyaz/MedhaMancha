// Register this member’s feature routes with their required permissions.

const router = require("express").Router();
const { requireAuth, requireRoles } = require("../middleware/authMiddleware");
const { staff } = require("../utils/module1");
const bookmarks = require("../controllers/bookmarkController");
const plan = require("../controllers/studyPlanController");
const formulas = require("../controllers/formulaController");

// Apply authorization middleware to the matching routes.
router.use(["/bookmarks", "/study-plans", "/chapter-progress"], requireAuth, requireRoles("student"));

// GET reads data.
router.get("/bookmarks/targets", bookmarks.targets);

router.get("/bookmarks", bookmarks.list);

// POST creates a record or triggers an action.
router.post("/bookmarks", bookmarks.create);

// DELETE removes a record or attachment.
router.delete("/bookmarks/:id", bookmarks.remove);

router.get("/study-plans/me", plan.getPlan);

// PUT saves the full resource.
router.put("/study-plans/me", plan.savePlan);

router.get("/chapter-progress", plan.progress);

// PATCH updates selected fields.
router.patch("/chapter-progress/:chapterId", plan.setProgress);

router.get("/formulas", requireAuth, formulas.list);

router.post("/formulas", requireAuth, staff, formulas.create);

router.get("/formulas/:id", requireAuth, formulas.detail);

router.patch("/formulas/:id", requireAuth, staff, formulas.update);

module.exports = router;
