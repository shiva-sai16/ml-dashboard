// ============================================================
// middleware/authMiddleware.js — JWT Authentication Guard
//
// Middleware runs BEFORE your route handler.
// This middleware checks that the request has a valid JWT token.
// If valid → allows the request through (calls next())
// If invalid → returns 401 Unauthorized immediately
//
// Usage: add it to any route that needs login:
//   router.get("/protected", protect, handlerFunction)
// ============================================================

const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    let token;

    // Tokens are sent in the Authorization header like:
    // Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      // Extract just the token part (remove "Bearer " prefix)
      token = req.headers.authorization.split(" ")[1];
    }

    // If no token found, reject the request
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please log in.",
      });
    }

    // Verify the token using the same secret used to sign it
    // jwt.verify() throws an error if the token is expired or tampered with
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // decoded.id is the user ID we encoded in the token during login
    // Attach the user document to req.user so route handlers can access it
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "User belonging to this token no longer exists.",
      });
    }

    // Call next() to pass control to the actual route handler
    next();
  } catch (error) {
    // Token is invalid or expired
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token. Please log in again.",
    });
  }
};

module.exports = { protect };
