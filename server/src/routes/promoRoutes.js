const router = require("express").Router();
const {requireAuth, requireRoles} = require("../middleware/authMiddleware");
const promo = require("../controllers/promoController");
router.get("/admin/promo-codes", requireAuth, requireRoles("admin"), promo.list);
router.post("/admin/promo-codes", requireAuth, requireRoles("admin"), promo.create);
router.patch("/admin/promo-codes/:id", requireAuth, requireRoles("admin"), promo.toggle);
router.post("/promo-codes/preview", requireAuth, requireRoles("student"), promo.preview);
module.exports = router;
