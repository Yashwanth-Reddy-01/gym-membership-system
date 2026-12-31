// ROLE 6: B. Navdeep (252U1R9017) - Check-in controller + DATA RULE (expired plan cannot check in)
const Member = require("../models/Member");
const { formatMemberResponse } = require("./memberController");

async function checkInMember(req, res, next) {
  try {
    const member = req.member;
    const note = req.body && req.body.note ? String(req.body.note).trim() : "";

    // Check if member has any plan assigned
    if (!member.activePlan) {
      return res.status(403).json({
        message: "Data rule violation: Member does not have an active plan and cannot check in.",
        rule: "DATA_RULE",
      });
    }

    const now = new Date();
    const endDate = new Date(member.activePlan.endDate);

    // DATA RULE: An expired or cancelled plan cannot check in -> HTTP 403
    if (member.activePlan.status === "cancelled") {
      return res.status(403).json({
        message: "Data rule violation: Cancelled plan cannot check in.",
        rule: "DATA_RULE",
      });
    }

    if (member.activePlan.status === "expired" || endDate < now) {
      if (member.activePlan.status !== "expired") {
        member.activePlan.status = "expired";
        await member.save();
      }
      return res.status(403).json({
        message: `Data rule violation: Membership plan "${member.activePlan.planName}" expired on ${endDate.toISOString().slice(0, 10)}. Expired plan cannot check in.`,
        rule: "DATA_RULE",
        expiredOn: endDate.toISOString(),
        planName: member.activePlan.planName,
      });
    }

    const checkInRecord = {
      checkedInAt: now,
      recordedBy: req.user._id,
      planName: member.activePlan.planName,
      note,
    };

    member.checkIns.unshift(checkInRecord);
    await member.save();
    await member.populate("assignedTrainer", "name email role");
    await member.populate("activePlan.plan", "name durationDays price description");

    res.status(200).json({
      message: `${member.name} checked in successfully.`,
      checkIn: {
        ...checkInRecord,
        memberId: member._id,
        memberName: member.name,
        recordedByName: req.user.name,
      },
      member: formatMemberResponse(member),
    });
  } catch (error) {
    next(error);
  }
}

async function getCheckIns(req, res, next) {
  try {
    const filter = { ...(req.memberFilter || {}) };
    const members = await Member.find(filter)
      .select("name email assignedTrainer activePlan checkIns")
      .populate("assignedTrainer", "name email")
      .populate("checkIns.recordedBy", "name email role")
      .lean();

    const feed = [];
    for (const member of members) {
      for (const entry of member.checkIns || []) {
        feed.push({
          id: entry._id,
          memberId: member._id,
          memberName: member.name,
          memberEmail: member.email,
          trainerName: member.assignedTrainer ? member.assignedTrainer.name : "Unassigned",
          planName: entry.planName,
          note: entry.note || "",
          checkedInAt: entry.checkedInAt,
          recordedByName: entry.recordedBy ? entry.recordedBy.name : "System",
          recordedByRole: entry.recordedBy ? entry.recordedBy.role : "admin",
        });
      }
    }

    feed.sort((a, b) => new Date(b.checkedInAt) - new Date(a.checkedInAt));
    res.status(200).json({ count: feed.length, checkIns: feed.slice(0, 100) });
  } catch (error) {
    next(error);
  }
}

async function getDashboardStats(req, res, next) {
  try {
    const filter = { ...(req.memberFilter || {}) };
    const members = await Member.find(filter).populate("assignedTrainer", "name email").lean();

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    let activeCount = 0;
    let expiringCount = 0;
    let expiredCount = 0;
    let noPlanCount = 0;
    let checkInsToday = 0;
    let totalCheckIns = 0;

    const expiringMembers = [];
    const expiredMembers = [];

    for (const member of members) {
      const plan = member.activePlan;
      if (!plan) {
        noPlanCount++;
      } else {
        const end = new Date(plan.endDate);
        const daysLeft = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
        if (plan.status === "expired" || end < now) {
          expiredCount++;
          expiredMembers.push({
            id: member._id,
            name: member.name,
            planName: plan.planName,
            endDate: plan.endDate,
            daysAgo: Math.abs(daysLeft),
          });
        } else if (daysLeft <= 7) {
          activeCount++;
          expiringCount++;
          expiringMembers.push({
            id: member._id,
            name: member.name,
            planName: plan.planName,
            endDate: plan.endDate,
            daysLeft: Math.max(0, daysLeft),
          });
        } else {
          activeCount++;
        }
      }

      for (const ci of member.checkIns || []) {
        totalCheckIns++;
        if (new Date(ci.checkedInAt) >= startOfToday) {
          checkInsToday++;
        }
      }
    }

    res.status(200).json({
      stats: {
        totalMembers: members.length,
        activePlans: activeCount,
        expiringSoon: expiringCount,
        expiredPlans: expiredCount,
        noPlan: noPlanCount,
        checkInsToday,
        totalCheckIns,
      },
      expiringMembers: expiringMembers.slice(0, 5),
      expiredMembers: expiredMembers.slice(0, 5),
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  checkInMember,
  getCheckIns,
  getDashboardStats,
};
