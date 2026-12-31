// ROLE 5: Plan routes (/api/plans)
const express = require("express");
const {
  getPlans,
  getPlanById,
  createPlan,
  updatePlan,
  deletePlan,
} = require("../controllers/planController");
const { protect, authorize } = require("../middleware/authMiddleware");
const { validateObjectId, validatePlan } = require("../middleware/validate");

const router = express.Router();

router.use(protect);

router.get("/", getPlans);
router.get("/:id", validateObjectId("id"), getPlanById);
router.post("/", authorize("admin"), validatePlan, createPlan);
router.put("/:id", authorize("admin"), validateObjectId("id"), validatePlan, updatePlan);
router.delete("/:id", authorize("admin"), validateObjectId("id"), deletePlan);

module.exports = router;
