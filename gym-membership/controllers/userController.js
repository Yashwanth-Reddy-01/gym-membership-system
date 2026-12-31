// Helper controller for trainer listings (used by Admin UI when assigning members)
const User = require("../models/User");
const Member = require("../models/Member");

async function listTrainers(req, res, next) {
  try {
    const trainers = await User.find({ role: "trainer" })
      .select("name email role createdAt")
      .sort({ name: 1 })
      .lean();

    const members = await Member.find().select("assignedTrainer").lean();
    const countMap = new Map();
    for (const m of members) {
      const key = String(m.assignedTrainer);
      countMap.set(key, (countMap.get(key) || 0) + 1);
    }

    const enriched = trainers.map((t) => ({
      id: t._id,
      name: t.name,
      email: t.email,
      role: t.role,
      createdAt: t.createdAt,
      memberCount: countMap.get(String(t._id)) || 0,
    }));

    res.status(200).json({ count: enriched.length, trainers: enriched });
  } catch (error) {
    next(error);
  }
}

module.exports = { listTrainers };
