// ROLE 5: Charan (252U1R9012) - Member CRUD + LIMIT RULE (one active plan at a time)
const { Readable, Transform } = require("stream");
const Member = require("../models/Member");
const Plan = require("../models/Plan");
const User = require("../models/User");

function isPlanCurrentlyActive(activePlan) {
  if (!activePlan) return false;
  if (activePlan.status !== "active") return false;
  return new Date(activePlan.endDate) >= new Date();
}

function buildPlanSnapshot(plan, startDateInput, customEndDateInput) {
  const startDate = startDateInput ? new Date(startDateInput) : new Date();
  let endDate;

  if (customEndDateInput) {
    endDate = new Date(customEndDateInput);
  } else {
    endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + plan.durationDays);
  }

  const isAlreadyExpired = endDate < new Date();
  return {
    plan: plan._id,
    planName: plan.name,
    price: plan.price,
    durationDays: plan.durationDays,
    startDate,
    endDate,
    status: isAlreadyExpired ? "expired" : "active",
  };
}

// Helper to keep expired activePlan status synced accurately
function formatMemberResponse(memberDoc) {
  const obj = memberDoc.toObject ? memberDoc.toObject({ virtuals: true }) : { ...memberDoc };
  if (obj.activePlan) {
    const end = new Date(obj.activePlan.endDate);
    const now = new Date();
    const diffMs = end - now;
    const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    obj.activePlan.daysRemaining = daysRemaining;
    if (obj.activePlan.status === "active" && end < now) {
      obj.activePlan.effectiveStatus = "expired";
    } else {
      obj.activePlan.effectiveStatus = obj.activePlan.status;
    }
  }
  return obj;
}

async function getMembers(req, res, next) {
  try {
    const { search, status, trainerId, sort, order } = req.query;
    const filter = { ...(req.memberFilter || {}) };

    // Admin can optionally filter by trainer
    if (req.user.role === "admin" && trainerId) {
      filter.assignedTrainer = trainerId;
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim(), "i");
      filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    // Sorting via query parameters (Module 9)
    const allowedSorts = {
      name: "name",
      email: "email",
      createdAt: "createdAt",
      endDate: "activePlan.endDate",
    };
    const sortField = allowedSorts[sort] || "createdAt";
    const sortDirection = order === "asc" ? 1 : -1;

    let members = await Member.find(filter)
      .populate("assignedTrainer", "name email role")
      .populate("activePlan.plan", "name durationDays price description")
      .sort({ [sortField]: sortDirection });

    // Sync any newly expired plans lazily for clean data consistency
    const now = new Date();
    const toSave = [];
    for (const member of members) {
      if (
        member.activePlan &&
        member.activePlan.status === "active" &&
        new Date(member.activePlan.endDate) < now
      ) {
        member.activePlan.status = "expired";
        toSave.push(member.save());
      }
    }
    if (toSave.length > 0) await Promise.all(toSave);

    let formatted = members.map(formatMemberResponse);

    if (status && status !== "all") {
      formatted = formatted.filter((m) => m.computedStatus === status);
    }

    res.status(200).json({ count: formatted.length, members: formatted });
  } catch (error) {
    next(error);
  }
}

async function getMemberById(req, res) {
  const member = req.member;
  if (
    member.activePlan &&
    member.activePlan.status === "active" &&
    new Date(member.activePlan.endDate) < new Date()
  ) {
    member.activePlan.status = "expired";
    await member.save();
  }
  res.status(200).json({ member: formatMemberResponse(member) });
}

async function createMember(req, res, next) {
  try {
    const {
      name,
      email,
      phone,
      assignedTrainer,
      notes,
      planId,
      startDate,
      customEndDate,
    } = req.body;

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await Member.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: "A member with this email already exists." });
    }

    // Trainers automatically become the assigned trainer; admins must specify or default to a trainer
    let trainerId = req.user._id;
    if (req.user.role === "admin") {
      if (assignedTrainer) {
        const trainerUser = await User.findById(assignedTrainer);
        if (!trainerUser) {
          return res.status(404).json({ message: "Assigned trainer not found." });
        }
        trainerId = trainerUser._id;
      } else {
        const fallbackTrainer = await User.findOne({ role: "trainer" });
        trainerId = fallbackTrainer ? fallbackTrainer._id : req.user._id;
      }
    }

    let initialPlan = null;
    if (planId) {
      const plan = await Plan.findById(planId);
      if (!plan) {
        return res.status(404).json({ message: "Selected membership plan not found." });
      }
      initialPlan = buildPlanSnapshot(plan, startDate, customEndDate);
    }

    const member = await Member.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: String(phone).trim(),
      assignedTrainer: trainerId,
      notes: notes ? String(notes).trim() : "",
      activePlan: initialPlan,
    });

    await member.populate("assignedTrainer", "name email role");
    await member.populate("activePlan.plan", "name durationDays price description");

    res.status(201).json({
      message: "Member created successfully.",
      member: formatMemberResponse(member),
    });
  } catch (error) {
    next(error);
  }
}

async function updateMember(req, res, next) {
  try {
    const member = req.member;
    const { name, email, phone, notes, assignedTrainer } = req.body;

    if (name !== undefined && String(name).trim()) {
      member.name = String(name).trim();
    }

    if (email !== undefined) {
      const normalizedEmail = String(email).toLowerCase().trim();
      const duplicate = await Member.findOne({
        email: normalizedEmail,
        _id: { $ne: member._id },
      });
      if (duplicate) {
        return res.status(409).json({ message: "Another member with this email already exists." });
      }
      member.email = normalizedEmail;
    }

    if (phone !== undefined) {
      member.phone = String(phone).trim();
    }

    if (notes !== undefined) {
      member.notes = String(notes).trim();
    }

    // Only admins can reassign a member to a different trainer
    if (assignedTrainer !== undefined && req.user.role === "admin") {
      const trainer = await User.findById(assignedTrainer);
      if (!trainer) {
        return res.status(404).json({ message: "Target trainer not found." });
      }
      member.assignedTrainer = trainer._id;
    }

    await member.save();
    await member.populate("assignedTrainer", "name email role");
    await member.populate("activePlan.plan", "name durationDays price description");

    res.status(200).json({
      message: "Member updated successfully.",
      member: formatMemberResponse(member),
    });
  } catch (error) {
    next(error);
  }
}

async function deleteMember(req, res, next) {
  try {
    await req.member.deleteOne();
    res.status(200).json({ message: "Member deleted successfully." });
  } catch (error) {
    next(error);
  }
}

// LIMIT RULE: A member can have only ONE active plan at a time
async function assignPlan(req, res, next) {
  try {
    const member = req.member;
    const { planId, startDate, customEndDate } = req.body;

    const plan = await Plan.findById(planId);
    if (!plan) {
      return res.status(404).json({ message: "Plan not found." });
    }

    // Enforce Limit Rule strictly
    if (member.activePlan && isPlanCurrentlyActive(member.activePlan)) {
      return res.status(409).json({
        message: `Limit rule violation: Member already has an active plan (${member.activePlan.planName}). Only one active plan is allowed at a time.`,
        rule: "LIMIT_RULE",
        currentPlan: {
          planName: member.activePlan.planName,
          endDate: member.activePlan.endDate,
          status: member.activePlan.status,
        },
      });
    }

    // Archive any previous expired/cancelled plan into planHistory
    if (member.activePlan) {
      const archived = member.activePlan.toObject ? member.activePlan.toObject() : member.activePlan;
      if (archived.status === "active" && new Date(archived.endDate) < new Date()) {
        archived.status = "expired";
      }
      member.planHistory.unshift(archived);
    }

    member.activePlan = buildPlanSnapshot(plan, startDate, customEndDate);
    await member.save();
    await member.populate("assignedTrainer", "name email role");
    await member.populate("activePlan.plan", "name durationDays price description");

    res.status(200).json({
      message: `Plan "${plan.name}" assigned successfully.`,
      member: formatMemberResponse(member),
    });
  } catch (error) {
    next(error);
  }
}

async function cancelActivePlan(req, res, next) {
  try {
    const member = req.member;
    if (!member.activePlan) {
      return res.status(400).json({ message: "Member does not currently have a plan to cancel." });
    }

    const archived = member.activePlan.toObject ? member.activePlan.toObject() : member.activePlan;
    archived.status = "cancelled";
    member.planHistory.unshift(archived);
    member.activePlan = null;

    await member.save();
    await member.populate("assignedTrainer", "name email role");

    res.status(200).json({
      message: "Current plan cancelled and moved to history. Member can now be assigned a new plan.",
      member: formatMemberResponse(member),
    });
  } catch (error) {
    next(error);
  }
}

// MODULE 7: Stream-based CSV export (Readable -> Transform -> Response)
function escapeCsv(value) {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

async function exportMembersCsv(req, res, next) {
  try {
    const filter = { ...(req.memberFilter || {}) };
    const members = await Member.find(filter)
      .populate("assignedTrainer", "name email")
      .sort({ name: 1 })
      .lean();

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="gym-members.csv"');

    const header = "Name,Email,Phone,Trainer,Plan,Status,End Date,Total Check-Ins\n";
    res.write(header);

    const readable = Readable.from(members);
    const toCsvRow = new Transform({
      objectMode: true,
      transform(member, _encoding, callback) {
        const plan = member.activePlan;
        let status = "No Plan";
        if (plan) {
          status =
            plan.status === "cancelled"
              ? "Cancelled"
              : plan.status === "expired" || new Date(plan.endDate) < new Date()
              ? "Expired"
              : "Active";
        }
        const row = [
          escapeCsv(member.name),
          escapeCsv(member.email),
          escapeCsv(member.phone),
          escapeCsv(member.assignedTrainer ? member.assignedTrainer.name : "Unassigned"),
          escapeCsv(plan ? plan.planName : "-"),
          escapeCsv(status),
          escapeCsv(plan && plan.endDate ? new Date(plan.endDate).toISOString().slice(0, 10) : "-"),
          escapeCsv((member.checkIns || []).length),
        ].join(",") + "\n";
        callback(null, row);
      },
    });

    readable.on("error", next);
    toCsvRow.on("error", next);
    readable.pipe(toCsvRow).pipe(res);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getMembers,
  getMemberById,
  createMember,
  updateMember,
  deleteMember,
  assignPlan,
  cancelActivePlan,
  exportMembersCsv,
  formatMemberResponse,
};
