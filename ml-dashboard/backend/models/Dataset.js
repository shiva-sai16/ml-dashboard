// ============================================================
// models/Dataset.js — Mongoose Schema for uploaded CSV datasets
// Each user's uploaded CSV file gets one document here.
// ============================================================

const mongoose = require("mongoose");

const datasetSchema = new mongoose.Schema(
  {
    // Which user uploaded this dataset
    // ref: "User" creates a foreign-key-like link to the User collection
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Original filename (e.g., "house_prices.csv")
    originalName: { type: String, required: true },

    // Filename on the server disk (made unique to avoid collisions)
    storedName: { type: String, required: true },

    // File path on disk
    filePath: { type: String, required: true },

    // Stats from the /analyze step
    rows: { type: Number, default: 0 },
    columns: { type: Number, default: 0 },

    // Column metadata from the analyze step
    // Mixed type means it can hold any JSON structure
    columnInfo: { type: mongoose.Schema.Types.Mixed, default: [] },

    // Short status to show in the UI
    status: {
      type: String,
      enum: ["uploaded", "analyzed", "trained"],
      default: "uploaded",
    },
  },
  { timestamps: true }
);

const Dataset = mongoose.model("Dataset", datasetSchema);
module.exports = Dataset;
