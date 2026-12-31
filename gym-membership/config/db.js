// ROLE 1: Vikranth (252U1R9066) - MongoDB connection
const dns = require("dns");
const mongoose = require("mongoose");

async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes("<username>") || uri.includes("<password>")) {
    throw new Error(
      "MONGODB_URI is not configured. Please set your MongoDB Atlas connection string in gym-membership/.env"
    );
  }

  // Prevent 60s c-ares querySrv ETIMEOUT on networks whose default DNS blocks SRV records
  if (uri.startsWith("mongodb+srv://")) {
    try {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    } catch {
      // Ignore if environment disallows overriding DNS servers
    }
  }

  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
    console.log(`MongoDB connected: ${conn.connection.host} (db: ${conn.connection.name})`);
    return conn;
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
}

module.exports = connectDB;
