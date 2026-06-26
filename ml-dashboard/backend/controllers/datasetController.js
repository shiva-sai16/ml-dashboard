// ============================================================
// controllers/datasetController.js — CSV Upload & Analysis
//
// Handles:
//   - Accepting CSV uploads via Multer
//   - Sending CSV to Python service for analysis
//   - Saving dataset metadata to MongoDB
// ============================================================

const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const path = require("path");
const Dataset = require("../models/Dataset");

// Base URL of our Python ML service (set in .env)
const ML_SERVICE = process.env.ML_SERVICE_URL || "http://localhost:8000";


// -------------------------------------------------------
// POST /api/datasets/upload
// Accepts a CSV file, saves it, sends it to Python for analysis
// -------------------------------------------------------
const uploadDataset = async (req, res) => {
  try {
    // req.file is populated by Multer middleware (set in routes)
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded. Please select a CSV file.",
      });
    }

    const { originalname, filename, path: filePath } = req.file;

    // -------------------------------------------------------
    // Send the CSV to the Python /analyze endpoint
    // We use FormData to send it as multipart/form-data
    // (same format as a browser form submission)
    // -------------------------------------------------------
    const formData = new FormData();
    // fs.createReadStream() streams the file without loading it all into memory
    formData.append("file", fs.createReadStream(filePath), originalname);

    const mlResponse = await axios.post(`${ML_SERVICE}/analyze`, formData, {
      headers: formData.getHeaders(), // Content-Type: multipart/form-data
      timeout: 30000,                 // 30-second timeout
    });

    const analysis = mlResponse.data;

    // Save dataset metadata to MongoDB
    const dataset = await Dataset.create({
      user: req.user._id,           // from JWT middleware
      originalName: originalname,
      storedName: filename,
      filePath: filePath,
      rows: analysis.rows,
      columns: analysis.columns,
      columnInfo: analysis.column_info,
      status: "analyzed",
    });

    res.status(201).json({
      success: true,
      message: "Dataset uploaded and analyzed successfully!",
      dataset: {
        id: dataset._id,
        originalName: dataset.originalName,
        rows: dataset.rows,
        columns: dataset.columns,
        columnInfo: dataset.columnInfo,
        preview: analysis.preview,
        status: dataset.status,
        createdAt: dataset.createdAt,
      },
    });
  } catch (error) {
    // If the Python service is down, give a helpful message
    if (error.code === "ECONNREFUSED") {
      return res.status(503).json({
        success: false,
        message: "ML service is not running. Start it with: uvicorn main:app --reload",
      });
    }
    console.error("Upload error:", error.message);
    res.status(500).json({ success: false, message: "Upload failed: " + error.message });
  }
};


// -------------------------------------------------------
// GET /api/datasets
// Returns all datasets uploaded by the logged-in user
// -------------------------------------------------------
const getDatasets = async (req, res) => {
  try {
    // Only fetch datasets belonging to this user
    // .sort({ createdAt: -1 }) = newest first
    const datasets = await Dataset.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select("-filePath"); // Don't expose server file paths to frontend

    res.json({ success: true, datasets });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch datasets" });
  }
};


// -------------------------------------------------------
// GET /api/datasets/:id
// Returns a single dataset by ID (must belong to this user)
// -------------------------------------------------------
const getDataset = async (req, res) => {
  try {
    const dataset = await Dataset.findOne({
      _id: req.params.id,
      user: req.user._id, // Security: only owner can access
    });

    if (!dataset) {
      return res.status(404).json({ success: false, message: "Dataset not found" });
    }

    res.json({ success: true, dataset });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch dataset" });
  }
};


// -------------------------------------------------------
// DELETE /api/datasets/:id
// Deletes a dataset and its file from disk
// -------------------------------------------------------
const deleteDataset = async (req, res) => {
  try {
    const dataset = await Dataset.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!dataset) {
      return res.status(404).json({ success: false, message: "Dataset not found" });
    }

    // Delete the actual file from disk
    if (fs.existsSync(dataset.filePath)) {
      fs.unlinkSync(dataset.filePath);
    }

    // Delete the database record
    await dataset.deleteOne();

    res.json({ success: true, message: "Dataset deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to delete dataset" });
  }
};


module.exports = { uploadDataset, getDatasets, getDataset, deleteDataset };
