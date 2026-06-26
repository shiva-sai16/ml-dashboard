// ============================================================
// controllers/authController.js — Register & Login Logic
//
// Controllers contain the actual business logic for each route.
// They are separated from routes for clean, testable code.
// ============================================================

const jwt = require("jsonwebtoken");
const User = require("../models/User");

// -------------------------------------------------------
// Helper: Generate JWT Token
// A JWT encodes the user's ID and is signed with JWT_SECRET.
// The frontend stores this token and sends it with every request.
// -------------------------------------------------------
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },           // payload — what we encode inside the token
    process.env.JWT_SECRET,   // secret key used to sign
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" } // token expiry
  );
};


// -------------------------------------------------------
// POST /api/auth/register
// Creates a new user account
// -------------------------------------------------------
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate all fields are provided
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, and password",
      });
    }

    // Check if a user with this email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered. Please log in.",
      });
    }

    // Create the user — password gets hashed automatically via the pre-save hook
    const user = await User.create({ name, email, password });

    // Generate a JWT token for immediate login after registration
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: "Account created successfully!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ success: false, message: "Registration failed" });
  }
};


// -------------------------------------------------------
// POST /api/auth/login
// Authenticates a user and returns a JWT token
// -------------------------------------------------------
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    // Find user by email — we need the password field here so we add .select("+password")
    // (password has select:false in schema, so we must explicitly request it)
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Use the comparePassword method we defined on the User model
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Generate a new token
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ success: false, message: "Login failed" });
  }
};


// -------------------------------------------------------
// GET /api/auth/me
// Returns the currently logged-in user's profile
// (protected route — requires valid token)
// -------------------------------------------------------
const getMe = async (req, res) => {
  // req.user is set by the authMiddleware (protect)
  res.json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      createdAt: req.user.createdAt,
    },
  });
};


module.exports = { register, login, getMe };
