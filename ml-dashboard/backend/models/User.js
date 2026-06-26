// ============================================================
// models/User.js — Mongoose Schema for Users
// A "schema" defines the shape/structure of a document in MongoDB.
// Think of it like defining columns in a SQL table.
// ============================================================

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Define the schema (what fields a User document has)
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],  // validation message
      trim: true,                             // removes leading/trailing spaces
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,   // no two users can have the same email
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      // select: false means password won't be returned in queries by default
      // (extra security — you'd have to explicitly ask for it)
      select: false,
    },
  },
  {
    // timestamps: true auto-adds createdAt and updatedAt fields
    timestamps: true,
  }
);

// -------------------------------------------------------
// Pre-save Hook
// Runs BEFORE saving a user document to MongoDB.
// Hashes the password so we never store plain text passwords.
// -------------------------------------------------------
userSchema.pre("save", async function (next) {
  // Only hash if the password was actually changed
  // (so editing name doesn't re-hash unnecessarily)
  if (!this.isModified("password")) return next();

  // bcrypt.hash(password, saltRounds)
  // Salt rounds = 12 means it hashes 2^12 times — very secure, slightly slow
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// -------------------------------------------------------
// Instance Method: comparePassword
// Used during login to verify the entered password
// against the stored hash.
// -------------------------------------------------------
userSchema.methods.comparePassword = async function (candidatePassword) {
  // bcrypt.compare() hashes the candidate and compares — never unhashes
  return await bcrypt.compare(candidatePassword, this.password);
};

// Create the model from the schema
// mongoose.model("User", schema) creates a "users" collection in MongoDB
const User = mongoose.model("User", userSchema);

module.exports = User;
