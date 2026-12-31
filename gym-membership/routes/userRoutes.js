const express = require("express");
const { listTrainers } = require("../controllers/userController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);
router.get("/trainers", authorize("admin"), listTrainers);

module.exports = router;
