// ============================================================
// config/db.js — MongoDB Connection
// Uses Mongoose (an ODM — Object Document Mapper) to connect
// to MongoDB Atlas (cloud database).
// ============================================================

const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // mongoose.connect() opens the connection to MongoDB
    // process.env.MONGO_URI comes from your .env file
    const conn = await mongoose.connect(process.env.MONGO_URI);

    // conn.connection.host shows which server you're connected to
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // If connection fails, log the error and exit the process
    // Exit code 1 means "something went wrong"
    console.error("❌ MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
