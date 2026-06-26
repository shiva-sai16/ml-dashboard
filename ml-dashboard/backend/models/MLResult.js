// ============================================================
// models/MLResult.js — Stores results of a model training run
// Each time a user trains a model, we save all metrics and
// chart data here so they can revisit results later.
// ============================================================

const mongoose = require("mongoose");

const mlResultSchema = new mongoose.Schema(
  {
    // Link to the user who ran this training
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Link to the dataset used
    dataset: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Dataset",
      required: true,
    },

    // Which model was used
    modelType: {
      type: String,
      enum: ["linear_regression", "logistic_regression", "random_forest"],
      required: true,
    },

    // Which column was predicted
    targetColumn: { type: String, required: true },

    // Metrics returned from the Python service (e.g., accuracy, R² score)
    // Mixed allows any JSON structure since metrics differ per model type
    metrics: { type: mongoose.Schema.Types.Mixed },

    // Data to render charts on the frontend
    chartData: { type: mongoose.Schema.Types.Mixed },

    // Feature importance rankings
    featureImportance: { type: mongoose.Schema.Types.Mixed },

    // Info about train/test split
    datasetInfo: { type: mongoose.Schema.Types.Mixed },

    // How long training took (in ms)
    trainingDuration: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const MLResult = mongoose.model("MLResult", mlResultSchema);
module.exports = MLResult;
