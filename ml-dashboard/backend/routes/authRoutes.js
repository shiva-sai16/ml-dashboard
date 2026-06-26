// ============================================================
// routes/authRoutes.js — Authentication API Routes
//
// Routes map HTTP methods + URLs to controller functions.
// Pattern: router.METHOD("/path", middleware, controller)
// ============================================================

const express = require("express");
const router = express.Router();
const { register, login, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

// POST /api/auth/register — create account (no auth needed)
router.post("/register", register);

// POST /api/auth/login — log in (no auth needed)
router.post("/login", login);

// GET /api/auth/me — get logged-in user info (PROTECTED)
// protect middleware runs first and blocks if no valid token
router.get("/me", protect, getMe);

module.exports = router;
