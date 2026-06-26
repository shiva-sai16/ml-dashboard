// ============================================================
// routes/modelRoutes.js — ML Training API Routes
// ============================================================

const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { trainModel, getResults, getResult } = require("../controllers/modelController");

// POST /api/models/train — trigger model training
router.post("/train", protect, trainModel);

// GET /api/models — get all past training results
router.get("/", protect, getResults);

// GET /api/models/:id — get one training result
router.get("/:id", protect, getResult);

module.exports = router;
