// Creates the initial admin account safely (Admins cannot register via public /api/auth/register)
require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

async function seedAdmin() {
  try {
    await connectDB();

    const adminName = process.env.ADMIN_NAME || "Gym Admin";
    const adminEmail = (process.env.ADMIN_EMAIL || "admin@gym.com").toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD || "Admin@1234";

    const existing = await User.findOne({ email: adminEmail });
    if (existing) {
      console.log(`Admin already exists: ${adminEmail} (role: ${existing.role})`);
      await mongoose.disconnect();
      return;
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    const admin = await User.create({
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      role: "admin",
    });

    console.log("Admin account created successfully:");
    console.log(`  Name : ${admin.name}`);
    console.log(`  Email: ${admin.email}`);
    console.log(`  Role : ${admin.role}`);
    await mongoose.disconnect();
  } catch (error) {
    console.error("Failed to seed admin:", error.message);
    process.exit(1);
  }
}

seedAdmin();
