// ROLE 5: Charan (252U1R9012) - Member model (supports Limit rule & Data rule)
const mongoose = require("mongoose");

const planAssignmentSchema = new mongoose.Schema(
  {
    plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plan",
      required: true,
    },
    planName: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      default: 0,
    },
    durationDays: {
      type: Number,
      default: 30,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "expired", "cancelled"],
      default: "active",
    },
  },
  { _id: true, timestamps: false }
);

const checkInSchema = new mongoose.Schema(
  {
    checkedInAt: {
      type: Date,
      default: Date.now,
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    planName: {
      type: String,
      required: true,
    },
    note: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { _id: true, timestamps: false }
);

const memberSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Member name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Member email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },
    assignedTrainer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Assigned trainer is required"],
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
    // LIMIT RULE: Single active plan slot per member
    activePlan: {
      type: planAssignmentSchema,
      default: null,
    },
    planHistory: {
      type: [planAssignmentSchema],
      default: [],
    },
    checkIns: {
      type: [checkInSchema],
      default: [],
    },
  },
  { timestamps: true }
);

// Virtual helper for computed effective plan status
memberSchema.virtual("computedStatus").get(function () {
  if (!this.activePlan) return "none";
  if (this.activePlan.status === "cancelled") return "cancelled";
  if (this.activePlan.status === "expired") return "expired";
  if (new Date(this.activePlan.endDate) < new Date()) return "expired";
  const msLeft = new Date(this.activePlan.endDate) - new Date();
  const daysLeft = Math.ceil(msLeft / (1000 * 60 * 60 * 24));
  if (daysLeft <= 7) return "expiring";
  return "active";
});

memberSchema.set("toJSON", { virtuals: true });
memberSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Member", memberSchema);
