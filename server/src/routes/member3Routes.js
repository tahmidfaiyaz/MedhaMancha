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
router.delete("/study-plans/me/chapter-plan", plan.deleteChapterPlan);

router.get("/chapter-progress", plan.progress);

// PATCH updates selected fields.
router.patch("/chapter-progress/:chapterId", plan.setProgress);

router.get("/formulas", requireAuth, formulas.list);

router.post("/formulas", requireAuth, staff, formulas.create);

router.get("/formulas/:id", requireAuth, formulas.detail);

router.patch("/formulas/:id", requireAuth, staff, formulas.update);

// Personal curriculum catalogue and tracks, protected by student ownership.
const catalog = require("../controllers/studyCatalogController");
router.get("/study-catalog", requireAuth, requireRoles("student"), catalog.list);
router.post("/study-catalog", requireAuth, requireRoles("student"), catalog.suggest);
router.put("/study-plans/me/tracks", plan.saveTrack);
router.delete("/study-plans/me/tracks/:trackId", plan.deleteTrack);
router.patch("/study-plans/me/tasks/:taskId", plan.updateTask);

// Module 2 uses the same registered router; no shared app.js edit required.
const discussions = require("../controllers/discussionController");
const replies = require("../controllers/replyController");
const moderation = require("../controllers/moderationController");
router.use("/forum", requireAuth);
router.get("/forum/discussions", discussions.list);
router.post("/forum/discussions", requireRoles("student"), discussions.create);
router.get("/forum/discussions/:id", discussions.detail);
router.post("/forum/discussions/:id/replies", replies.create);
router.patch("/forum/replies/:id/vote", replies.vote);
router.patch("/forum/replies/:id/verify", replies.verify);
router.get("/forum/access", moderation.access);
router.post("/forum/reports", moderation.report);
router.get("/forum/reports", moderation.list);
router.patch("/forum/reports/:id", moderation.review);
router.get("/forum/warnings", moderation.warnings);
router.get("/forum/educators", moderation.educators);
router.patch("/forum/moderators/:id", moderation.assign);
router.patch("/forum/suspend/:id", moderation.suspend);
router.use(require("./subscriptionRoutes"));
module.exports = router;
