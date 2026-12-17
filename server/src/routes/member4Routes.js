// Register this member’s feature routes with their required permissions.

const router = require("express").Router();
const { requireAuth, requireRoles } = require("../middleware/authMiddleware");
const { staff } = require("../utils/module1");
const q = require("../controllers/questionController");
const reports = require("../controllers/errorReportController");
const revisions = require("../controllers/materialRevisionController");

// Apply authorization middleware to the matching routes.
router.use("/questions", requireAuth, staff);

// GET reads data.
router.get("/questions", q.list);

// POST creates a record or triggers an action.
router.post("/questions", q.create);

router.get("/questions/:id", q.detail);

// PATCH updates selected fields.
router.patch("/questions/:id", q.update);

router.post("/questions/:id/diagrams", q.diagram);

// DELETE removes a record or attachment.
router.delete("/questions/:id/diagrams/:index", q.removeDiagram);

router.get("/error-reports/targets", requireAuth, requireRoles("student"), reports.targets);

router.post("/error-reports", requireAuth, requireRoles("student"), reports.create);

router.get("/error-reports", requireAuth, (req, res, next) => req.user.role === "student" ? next() : staff(req, res, next), reports.list);

router.get("/error-reports/:id", requireAuth, (req, res, next) => req.user.role === "student" ? next() : staff(req, res, next), reports.detail);

router.patch("/error-reports/:id/review", requireAuth, staff, reports.review);

router.patch("/error-reports/:id/resolve", requireAuth, staff, reports.resolve);

router.patch("/error-reports/:id/dismiss", requireAuth, staff, reports.dismiss);

router.use("/material-revisions", requireAuth, staff);

router.get("/material-revisions/materials", revisions.materials);

router.get("/material-revisions", revisions.list);

router.get("/material-revisions/:id/file", revisions.file);

router.post("/material-revisions", revisions.create);

router.patch("/material-revisions/:id/review", requireRoles("admin"), revisions.review);

router.post("/material-revisions/:id/apply", requireRoles("admin"), revisions.apply);

router.use("/notifications", requireAuth, requireRoles("student"), require("./notificationRoutes"));

router.use(require("./promoRoutes"));
module.exports = router;
