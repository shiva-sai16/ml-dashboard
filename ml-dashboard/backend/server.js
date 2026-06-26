// ============================================================
// server.js — Entry point for the Node.js/Express backend
// This file:
//   1. Loads environment variables from .env
//   2. Connects to MongoDB
//   3. Registers all API routes
//   4. Starts listening for requests on PORT 5000
// ============================================================

// dotenv loads variables from your .env file into process.env
// MUST be called before anything else that needs env variables
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

// Import route files (defined separately for clean code)
const authRoutes = require("./routes/authRoutes");
const datasetRoutes = require("./routes/datasetRoutes");
const modelRoutes = require("./routes/modelRoutes");

// Create the Express app
const app = express();

// -------------------------------------------------------
// Middleware — functions that run on every request
// -------------------------------------------------------

// CORS: allows the React frontend (different port) to call this API
// Without this, browsers block cross-origin requests
app.use(cors({
  origin: process.env.FRONTEND_URL || "*",  // In production, set FRONTEND_URL
  credentials: true
}));

// express.json() lets us read JSON request bodies (req.body)
app.use(express.json());

// Serve uploaded files as static files
// e.g., GET /uploads/myfile.csv returns the file
app.use("/uploads", express.static("uploads"));

// -------------------------------------------------------
// Connect to MongoDB Atlas
// -------------------------------------------------------
connectDB();

// -------------------------------------------------------
// Routes
// All routes are prefixed with /api so they're easy to identify
// -------------------------------------------------------
app.use("/api/auth", authRoutes);         // /api/auth/register, /api/auth/login
app.use("/api/datasets", datasetRoutes);  // /api/datasets/upload, /api/datasets/
app.use("/api/models", modelRoutes);      // /api/models/train, /api/models/

// -------------------------------------------------------
// Health check route
// Visit http://localhost:5000/ in browser to confirm server is up
// -------------------------------------------------------
app.get("/", (req, res) => {
  res.json({ message: "ML Dashboard API is running ✅", version: "1.0.0" });
});

// -------------------------------------------------------
// Global error handler
// If any route throws an error, this catches it
// and sends a clean JSON response instead of crashing
// -------------------------------------------------------
app.use((err, req, res, next) => {
  console.error("❌ Server error:", err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error"
  });
});

// -------------------------------------------------------
// Start the server
// process.env.PORT is set by Render in production
// Falls back to 5000 locally
// -------------------------------------------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
});
