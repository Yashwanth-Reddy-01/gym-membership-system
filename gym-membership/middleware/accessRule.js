// ROLE 4: Varshith (252U1R9042) - ACCESS RULE: A trainer sees only assigned members
const Member = require("../models/Member");

function buildMemberAccessFilter(req, res, next) {
  // Admins can view all members; trainers are restricted strictly to their assigned members
  if (req.user.role === "trainer") {
    req.memberFilter = { assignedTrainer: req.user._id };
  } else {
    req.memberFilter = {};
  }
  next();
}

async function ensureMemberAccess(req, res, next) {
  try {
    const member = await Member.findById(req.params.id)
      .populate("assignedTrainer", "name email role")
      .populate("activePlan.plan", "name durationDays price description");

    if (!member) {
      return res.status(404).json({ message: "Member not found." });
    }

    const assignedTrainerId = member.assignedTrainer
      ? (member.assignedTrainer._id || member.assignedTrainer).toString()
      : null;

    if (
      req.user.role === "trainer" &&
      assignedTrainerId !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "Access rule violation: trainers can only access their assigned members.",
        rule: "ACCESS_RULE",
      });
    }

    req.member = member;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { buildMemberAccessFilter, ensureMemberAccess };
