// ROLE 4, 5 & 6: Member routes (/api/members)
const express = require("express");
const {
  getMembers,
  getMemberById,
  createMember,
  updateMember,
  deleteMember,
  assignPlan,
  cancelActivePlan,
  exportMembersCsv,
} = require("../controllers/memberController");
const { checkInMember } = require("../controllers/checkinController");
const { protect, authorize } = require("../middleware/authMiddleware");
const { buildMemberAccessFilter, ensureMemberAccess } = require("../middleware/accessRule");
const {
  validateObjectId,
  validateMember,
  validatePlanAssignment,
} = require("../middleware/validate");

const router = express.Router();

// All member endpoints require a valid JWT (Role 4)
router.use(protect);

// CSV stream export (Module 7) - placed before /:id route
router.get("/export", buildMemberAccessFilter, exportMembersCsv);

// List members (Access rule applied via buildMemberAccessFilter)
router.get("/", buildMemberAccessFilter, getMembers);

// Create member
router.post("/", validateMember, createMember);

// Single member operations (Access rule applied via ensureMemberAccess)
router.get("/:id", validateObjectId("id"), ensureMemberAccess, getMemberById);
router.put("/:id", validateObjectId("id"), ensureMemberAccess, validateMember, updateMember);
router.delete("/:id", validateObjectId("id"), authorize("admin"), ensureMemberAccess, deleteMember);

// Limit rule: assign one active plan at a time (Role 5)
router.post(
  "/:id/plan",
  validateObjectId("id"),
  ensureMemberAccess,
  validatePlanAssignment,
  assignPlan
);
router.patch("/:id/plan/cancel", validateObjectId("id"), ensureMemberAccess, cancelActivePlan);

// Data rule: expired plan cannot check in (Role 6)
router.post("/:id/checkin", validateObjectId("id"), ensureMemberAccess, checkInMember);

module.exports = router;
