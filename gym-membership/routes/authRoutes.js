// ROLE 2 & ROLE 3: Auth routes (/api/auth/register, /api/auth/login, /api/auth/me)
const express = require("express");
const { register, login, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const { validateLogin } = require("../middleware/validate");

const router = express.Router();

router.post("/register", register);
router.post("/login", validateLogin, login);
router.get("/me", protect, getMe);

module.exports = router;
