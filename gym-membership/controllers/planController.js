// ROLE 5: Charan (252U1R9012) - Plan CRUD
const Plan = require("../models/Plan");
const Member = require("../models/Member");

async function getPlans(req, res, next) {
  try {
    const plans = await Plan.find().sort({ price: 1, createdAt: -1 }).lean();

    // Compute subscriber counts per plan using standard Mongoose find() (Module 9)
    const memberFilter =
      req.user && req.user.role === "trainer"
        ? { assignedTrainer: req.user._id, "activePlan.plan": { $ne: null } }
        : { "activePlan.plan": { $ne: null } };

    const members = await Member.find(memberFilter).select("activePlan.plan").lean();
    const countMap = new Map();
    for (const m of members) {
      if (m.activePlan && m.activePlan.plan) {
        const key = String(m.activePlan.plan);
        countMap.set(key, (countMap.get(key) || 0) + 1);
      }
    }

    const result = plans.map((plan) => ({
      ...plan,
      subscriberCount: countMap.get(String(plan._id)) || 0,
    }));

    res.status(200).json({ count: result.length, plans: result });
  } catch (error) {
    next(error);
  }
}

async function getPlanById(req, res, next) {
  try {
    const plan = await Plan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({ message: "Plan not found." });
    }
    res.status(200).json({ plan });
  } catch (error) {
    next(error);
  }
}

async function createPlan(req, res, next) {
  try {
    const { name, description, durationDays, price, features, isActive } = req.body;

    const existing = await Plan.findOne({ name: name.trim() });
    if (existing) {
      return res.status(409).json({ message: "A plan with this name already exists." });
    }

    const plan = await Plan.create({
      name: name.trim(),
      description: description ? String(description).trim() : "",
      durationDays: Number(durationDays),
      price: Number(price),
      features: Array.isArray(features)
        ? features.map((f) => String(f).trim()).filter(Boolean)
        : [],
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    res.status(201).json({ message: "Plan created successfully.", plan });
  } catch (error) {
    next(error);
  }
}

async function updatePlan(req, res, next) {
  try {
    const plan = await Plan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({ message: "Plan not found." });
    }

    const { name, description, durationDays, price, features, isActive } = req.body;

    if (name !== undefined && name.trim()) {
      const duplicate = await Plan.findOne({
        name: name.trim(),
        _id: { $ne: plan._id },
      });
      if (duplicate) {
        return res.status(409).json({ message: "Another plan with this name already exists." });
      }
      plan.name = name.trim();
    }

    if (description !== undefined) plan.description = String(description).trim();
    if (durationDays !== undefined) plan.durationDays = Number(durationDays);
    if (price !== undefined) plan.price = Number(price);
    if (features !== undefined && Array.isArray(features)) {
      plan.features = features.map((f) => String(f).trim()).filter(Boolean);
    }
    if (isActive !== undefined) plan.isActive = Boolean(isActive);

    await plan.save();
    res.status(200).json({ message: "Plan updated successfully.", plan });
  } catch (error) {
    next(error);
  }
}

async function deletePlan(req, res, next) {
  try {
    const plan = await Plan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({ message: "Plan not found." });
    }

    const activeUsers = await Member.countDocuments({
      "activePlan.plan": plan._id,
      "activePlan.status": "active",
      "activePlan.endDate": { $gte: new Date() },
    });

    if (activeUsers > 0) {
      return res.status(409).json({
        message: `Cannot delete plan while ${activeUsers} member(s) have it active. Cancel or wait for expiry first.`,
      });
    }

    await plan.deleteOne();
    res.status(200).json({ message: "Plan deleted successfully." });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getPlans,
  getPlanById,
  createPlan,
  updatePlan,
  deletePlan,
};
