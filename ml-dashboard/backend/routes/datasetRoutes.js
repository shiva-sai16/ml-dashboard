// ============================================================
// routes/datasetRoutes.js — Dataset API Routes
//
// Multer is configured here as middleware.
// It intercepts multipart/form-data requests and saves the file
// to disk before the controller runs.
// ============================================================

const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { protect } = require("../middleware/authMiddleware");
const {
  uploadDataset,
  getDatasets,
  getDataset,
  deleteDataset,
} = require("../controllers/datasetController");

// -------------------------------------------------------
// Multer Storage Configuration
// Tells Multer WHERE to save files and WHAT to name them
// -------------------------------------------------------

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  // destination: which folder to save the file in
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },

  // filename: what to name the saved file
  // We add a timestamp prefix to avoid name collisions
  // e.g., "1720000000000-house_prices.csv"
  filename: (req, file, cb) => {
    const uniquePrefix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniquePrefix + "-" + file.originalname);
  },
});

// -------------------------------------------------------
// Multer File Filter
// Only allow CSV files — reject everything else
// -------------------------------------------------------
const fileFilter = (req, file, cb) => {
  if (
    file.mimetype === "text/csv" ||
    file.originalname.endsWith(".csv")
  ) {
    cb(null, true);  // accept the file
  } else {
    cb(new Error("Only CSV files are allowed"), false); // reject
  }
};

// Create the upload middleware
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max file size
  },
});

// -------------------------------------------------------
// Routes — all protected (require login)
// -------------------------------------------------------

// POST /api/datasets/upload
// upload.single("file") = Multer processes the field named "file"
router.post("/upload", protect, upload.single("file"), uploadDataset);

// GET /api/datasets — list all user's datasets
router.get("/", protect, getDatasets);

// GET /api/datasets/:id — get one dataset
router.get("/:id", protect, getDataset);

// DELETE /api/datasets/:id — delete a dataset
router.delete("/:id", protect, deleteDataset);

module.exports = router;
