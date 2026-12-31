// ROLE 6: B. Navdeep (252U1R9017) - Input validation middleware
const mongoose = require("mongoose");

function isValidEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function validateObjectId(paramName = "id") {
  return (req, res, next) => {
    const value = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(value)) {
      return res.status(400).json({
        message: `Invalid ${paramName} format.`,
      });
    }
    next();
  };
}

function validateLogin(req, res, next) {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ message: "Please provide a valid email address." });
  }
  next();
}

function validatePlan(req, res, next) {
  const { name, durationDays, price } = req.body || {};
  if (req.method === "POST") {
    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "Plan name is required." });
    }
    if (durationDays === undefined || durationDays === null || durationDays === "") {
      return res.status(400).json({ message: "Duration in days is required." });
    }
    if (price === undefined || price === null || price === "") {
      return res.status(400).json({ message: "Plan price is required." });
    }
  }

  if (durationDays !== undefined) {
    const numDuration = Number(durationDays);
    if (!Number.isFinite(numDuration) || numDuration < 1) {
      return res.status(400).json({ message: "Duration must be at least 1 day." });
    }
  }

  if (price !== undefined) {
    const numPrice = Number(price);
    if (!Number.isFinite(numPrice) || numPrice < 0) {
      return res.status(400).json({ message: "Price must be 0 or greater." });
    }
  }

  next();
}

function validateMember(req, res, next) {
  const { name, email, phone, assignedTrainer } = req.body || {};

  if (req.method === "POST") {
    if (!name || !email || !phone) {
      return res.status(400).json({
        message: "Member name, email and phone are required.",
      });
    }
  }

  if (email !== undefined && !isValidEmail(email)) {
    return res.status(400).json({ message: "Please provide a valid member email address." });
  }

  if (phone !== undefined && String(phone).trim().length < 7) {
    return res.status(400).json({ message: "Phone number must contain at least 7 characters." });
  }

  if (
    assignedTrainer !== undefined &&
    assignedTrainer !== "" &&
    !mongoose.Types.ObjectId.isValid(assignedTrainer)
  ) {
    return res.status(400).json({ message: "Invalid assignedTrainer id format." });
  }

  next();
}

function validatePlanAssignment(req, res, next) {
  const { planId, startDate, customEndDate } = req.body || {};
  if (!planId || !mongoose.Types.ObjectId.isValid(planId)) {
    return res.status(400).json({ message: "A valid planId is required." });
  }

  if (startDate !== undefined && startDate !== "") {
    const parsedStart = new Date(startDate);
    if (Number.isNaN(parsedStart.getTime())) {
      return res.status(400).json({ message: "Invalid startDate format." });
    }
  }

  if (customEndDate !== undefined && customEndDate !== "") {
    const parsedEnd = new Date(customEndDate);
    if (Number.isNaN(parsedEnd.getTime())) {
      return res.status(400).json({ message: "Invalid customEndDate format." });
    }
  }

  next();
}

module.exports = {
  isValidEmail,
  validateObjectId,
  validateLogin,
  validatePlan,
  validateMember,
  validatePlanAssignment,
};
