// ============================================================
// controllers/modelController.js — ML Training Controller
//
// Handles:
//   - Sending CSV to Python /train endpoint
//   - Saving training results (metrics, charts) to MongoDB
//   - Fetching past training results for the user
// ============================================================

const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const Dataset = require("../models/Dataset");
const MLResult = require("../models/MLResult");

const ML_SERVICE = process.env.ML_SERVICE_URL || "http://localhost:8000";


// -------------------------------------------------------
// POST /api/models/train
// Body: { datasetId, targetColumn, modelType }
// Trains a model on the user's CSV and saves the result
// -------------------------------------------------------
const trainModel = async (req, res) => {
  try {
    const { datasetId, targetColumn, modelType } = req.body;

    // Validate required fields
    if (!datasetId || !targetColumn || !modelType) {
      return res.status(400).json({
        success: false,
        message: "datasetId, targetColumn, and modelType are required",
      });
    }

    // Find the dataset and ensure it belongs to this user
    const dataset = await Dataset.findOne({
      _id: datasetId,
      user: req.user._id,
    });

    if (!dataset) {
      return res.status(404).json({ success: false, message: "Dataset not found" });
    }

    // Check the file still exists on disk
    if (!fs.existsSync(dataset.filePath)) {
      return res.status(400).json({
        success: false,
        message: "Dataset file not found on server. Please re-upload.",
      });
    }

    // Record start time so we can measure training duration
    const startTime = Date.now();

    // -------------------------------------------------------
    // Send to Python /train endpoint
    // We send: the CSV file + target column + model type
    // -------------------------------------------------------
    const formData = new FormData();
    formData.append("file", fs.createReadStream(dataset.filePath), dataset.originalName);
    formData.append("target_column", targetColumn);
    formData.append("model_type", modelType);

    const mlResponse = await axios.post(`${ML_SERVICE}/train`, formData, {
      headers: formData.getHeaders(),
      timeout: 120000, // 2 minutes — training can take a while on large datasets
    });

    const trainingResult = mlResponse.data;
    const duration = Date.now() - startTime;

    // Save results to MongoDB so the user can view them later
    const mlResult = await MLResult.create({
      user: req.user._id,
      dataset: dataset._id,
      modelType,
      targetColumn,
      metrics: trainingResult.metrics,
      chartData: trainingResult.chart_data,
      featureImportance: trainingResult.feature_importance,
      datasetInfo: trainingResult.dataset_info,
      trainingDuration: duration,
    });

    // Update dataset status
    await Dataset.findByIdAndUpdate(dataset._id, { status: "trained" });

    res.json({
      success: true,
      message: "Model trained successfully! 🎉",
      result: {
        id: mlResult._id,
        modelType,
        targetColumn,
        metrics: mlResult.metrics,
        chartData: mlResult.chartData,
        featureImportance: mlResult.featureImportance,
        datasetInfo: mlResult.datasetInfo,
        trainingDuration: duration,
        createdAt: mlResult.createdAt,
      },
    });
  } catch (error) {
    if (error.code === "ECONNREFUSED") {
      return res.status(503).json({
        success: false,
        message: "ML service is offline. Please start the Python service.",
      });
    }
    // Python service returned an error
    if (error.response?.data?.detail) {
      return res.status(400).json({
        success: false,
        message: error.response.data.detail,
      });
    }
    console.error("Training error:", error.message);
    res.status(500).json({ success: false, message: "Training failed: " + error.message });
  }
};


// -------------------------------------------------------
// GET /api/models
// Returns all past training results for the logged-in user
// -------------------------------------------------------
const getResults = async (req, res) => {
  try {
    const results = await MLResult.find({ user: req.user._id })
      .populate("dataset", "originalName rows columns") // joins dataset info
      .sort({ createdAt: -1 });                         // newest first

    res.json({ success: true, results });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch results" });
  }
};


// -------------------------------------------------------
// GET /api/models/:id
// Returns a single training result by ID
// -------------------------------------------------------
const getResult = async (req, res) => {
  try {
    const result = await MLResult.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate("dataset", "originalName rows columns");

    if (!result) {
      return res.status(404).json({ success: false, message: "Result not found" });
    }

    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch result" });
  }
};


module.exports = { trainModel, getResults, getResult };
