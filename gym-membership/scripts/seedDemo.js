// Optional demo seed script to populate trainers, plans, and members
// Includes active, expiring-soon, expired, and no-plan members to demo all 3 rules immediately.
require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const Plan = require("../models/Plan");
const Member = require("../models/Member");

function daysFromNow(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d;
}

async function seedDemo() {
  try {
    await connectDB();

    // 1. Seed Admin if missing
    const adminEmail = (process.env.ADMIN_EMAIL || "admin@gym.com").toLowerCase().trim();
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      admin = await User.create({
        name: process.env.ADMIN_NAME || "Gym Admin",
        email: adminEmail,
        password: await bcrypt.hash(process.env.ADMIN_PASSWORD || "Admin@1234", 10),
        role: "admin",
      });
      console.log(`Created admin: ${admin.email}`);
    }

    // 2. Seed Trainers
    const trainerDefs = [
      { name: "Ravi Trainer", email: "ravi@gym.com", password: "Ravi@1234" },
      { name: "Priya Coach", email: "priya@gym.com", password: "Priya@1234" },
    ];

    const trainers = [];
    for (const def of trainerDefs) {
      let user = await User.findOne({ email: def.email });
      if (!user) {
        user = await User.create({
          name: def.name,
          email: def.email,
          password: await bcrypt.hash(def.password, 10),
          role: "trainer",
        });
        console.log(`Created trainer: ${user.email}`);
      }
      trainers.push(user);
    }

    const [ravi, priya] = trainers;

    // 3. Seed Plans
    const planDefs = [
      {
        name: "Student Starter",
        description: "Essential morning & afternoon gym floor access ideal for college students.",
        durationDays: 30,
        price: 999,
        features: ["Gym floor access", "Locker room", "Basic orientation session"],
      },
      {
        name: "Monthly Basic",
        description: "Full-day access to cardio, strength zones, and open training areas.",
        durationDays: 30,
        price: 1499,
        features: ["All-day gym access", "Cardio & free weights", "Weekly progress check"],
      },
      {
        name: "Quarterly Pro",
        description: "Our most popular 90-day transformation plan with personal coaching.",
        durationDays: 90,
        price: 3999,
        features: ["All-day gym access", "2 PT sessions / month", "Custom workout plan", "Diet consultation"],
      },
      {
        name: "Annual Elite",
        description: "Year-round unlimited performance membership with priority trainer access.",
        durationDays: 365,
        price: 12999,
        features: ["Unlimited access", "Weekly PT sessions", "Recovery & mobility zone", "Guest passes"],
      },
    ];

    const planMap = {};
    for (const def of planDefs) {
      let plan = await Plan.findOne({ name: def.name });
      if (!plan) {
        plan = await Plan.create(def);
        console.log(`Created plan: ${plan.name}`);
      }
      planMap[def.name] = plan;
    }

    // 4. Seed Members across both trainers (active, expiring, expired, no-plan)
    const memberDefs = [
      {
        name: "Arjun Mehta",
        email: "arjun.mehta@example.com",
        phone: "9876543210",
        assignedTrainer: ravi._id,
        notes: "Focused on strength progression and compound lifts.",
        activePlan: {
          plan: planMap["Quarterly Pro"]._id,
          planName: "Quarterly Pro",
          price: 3999,
          durationDays: 90,
          startDate: daysFromNow(-20),
          endDate: daysFromNow(70),
          status: "active",
        },
        checkIns: [
          { checkedInAt: daysFromNow(-2), recordedBy: ravi._id, planName: "Quarterly Pro", note: "Upper body day" },
          { checkedInAt: daysFromNow(0), recordedBy: ravi._id, planName: "Quarterly Pro", note: "Morning cardio & core" },
        ],
      },
      {
        name: "Sneha Rao",
        email: "sneha.rao@example.com",
        phone: "9876543211",
        assignedTrainer: ravi._id,
        notes: "Preparing for 10K run — renewal due soon.",
        activePlan: {
          plan: planMap["Monthly Basic"]._id,
          planName: "Monthly Basic",
          price: 1499,
          durationDays: 30,
          startDate: daysFromNow(-26),
          endDate: daysFromNow(4),
          status: "active",
        },
        checkIns: [
          { checkedInAt: daysFromNow(-1), recordedBy: ravi._id, planName: "Monthly Basic", note: "Treadmill intervals" },
        ],
      },
      {
        name: "Kiran Verma",
        email: "kiran.verma@example.com",
        phone: "9876543212",
        assignedTrainer: ravi._id,
        notes: "Plan expired last week — ideal to test Data Rule (403).",
        activePlan: {
          plan: planMap["Student Starter"]._id,
          planName: "Student Starter",
          price: 999,
          durationDays: 30,
          startDate: daysFromNow(-38),
          endDate: daysFromNow(-8),
          status: "expired",
        },
        checkIns: [
          { checkedInAt: daysFromNow(-15), recordedBy: ravi._id, planName: "Student Starter", note: "Last valid visit" },
        ],
      },
      {
        name: "Ananya Reddy",
        email: "ananya.reddy@example.com",
        phone: "9876543213",
        assignedTrainer: priya._id,
        notes: "Assigned to Priya — tests Access Rule when Ravi tries to open.",
        activePlan: {
          plan: planMap["Annual Elite"]._id,
          planName: "Annual Elite",
          price: 12999,
          durationDays: 365,
          startDate: daysFromNow(-45),
          endDate: daysFromNow(320),
          status: "active",
        },
        checkIns: [
          { checkedInAt: daysFromNow(0), recordedBy: priya._id, planName: "Annual Elite", note: "Mobility & kettlebells" },
        ],
      },
      {
        name: "Rohit Sharma",
        email: "rohit.sharma@example.com",
        phone: "9876543214",
        assignedTrainer: priya._id,
        notes: "No active plan yet — ready for plan assignment.",
        activePlan: null,
        checkIns: [],
      },
    ];

    for (const def of memberDefs) {
      const exists = await Member.findOne({ email: def.email });
      if (!exists) {
        await Member.create(def);
        console.log(`Created member: ${def.name}`);
      }
    }

    console.log("\nDemo seed complete!");
    console.log("Accounts:");
    console.log(`  Admin   : ${adminEmail} / ${process.env.ADMIN_PASSWORD || "Admin@1234"}`);
    console.log("  Trainer1: ravi@gym.com / Ravi@1234");
    console.log("  Trainer2: priya@gym.com / Priya@1234");
    await mongoose.disconnect();
  } catch (error) {
    console.error("Failed to seed demo data:", error.message);
    process.exit(1);
  }
}

seedDemo();
