// ROLE 6: Check-in log & dashboard summary routes
const express = require("express");
const { getCheckIns, getDashboardStats } = require("../controllers/checkinController");
const { protect } = require("../middleware/authMiddleware");
const { buildMemberAccessFilter } = require("../middleware/accessRule");

const router = express.Router();

router.use(protect, buildMemberAccessFilter);

router.get("/", getCheckIns);
router.get("/stats", getDashboardStats);

module.exports = router;
