import React, { useState } from "react";
import {
  Users,
  CheckCircle2,
  AlertTriangle,
  ScanLine,
  ArrowUpRight,
  Clock,
  ShieldX,
  TrendingUp,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import StatusBadge, { formatDate, formatDateTime, getInitials } from "../components/StatusBadge";

export default function DashboardPage({
  stats,
  members = [],
  checkIns = [],
  expiringMembers = [],
  expiredMembers = [],
  onCheckIn,
  onNavigate,
  onSelectMember,
}) {
  const { user, isAdmin } = useAuth();
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [checkingIn, setCheckingIn] = useState(false);

  const safeStats = stats || {
    totalMembers: members.length,
    activePlans: 0,
    expiringSoon: 0,
    expiredPlans: 0,
    noPlan: 0,
    checkInsToday: 0,
    totalCheckIns: checkIns.length,
  };

  const total = Math.max(safeStats.totalMembers, 1);
  const activePct = Math.round(((safeStats.activePlans - safeStats.expiringSoon) / total) * 100);
  const expiringPct = Math.round((safeStats.expiringSoon / total) * 100);
  const expiredPct = Math.round((safeStats.expiredPlans / total) * 100);
  const nonePct = Math.max(0, 100 - activePct - expiringPct - expiredPct);

  const handleQuickCheckIn = async (e) => {
    e.preventDefault();
    const target = members.find((m) => m._id === selectedMemberId);
    if (!target) return;
    setCheckingIn(true);
    try {
      await onCheckIn(target);
    } finally {
      setCheckingIn(false);
    }
  };

  const kpis = [
    {
      label: isAdmin ? "Total Members" : "Assigned Members",
      value: safeStats.totalMembers,
      sub: isAdmin ? "Across all trainers" : "Filtered by Access Rule",
      icon: Users,
      accent: "bg-slate-900 text-white",
    },
    {
      label: "Active Plans",
      value: safeStats.activePlans,
      sub: `${safeStats.expiringSoon} expiring in ≤7d`,
      icon: CheckCircle2,
      accent: "bg-emerald-500/15 text-emerald-700",
    },
    {
      label: "Expired (Blocked)",
      value: safeStats.expiredPlans,
      sub: "Check-in returns HTTP 403",
      icon: ShieldX,
      accent: "bg-rose-500/15 text-rose-700",
    },
    {
      label: "Check-Ins Today",
      value: safeStats.checkInsToday,
      sub: `${safeStats.totalCheckIns} total logged`,
      icon: TrendingUp,
      accent: "bg-indigo-500/15 text-indigo-700",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="rounded-2xl bg-[#0F172A] text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-emerald-500/20 blur-2xl" />
        <div className="relative z-10">
          <div className="text-xs font-mono uppercase tracking-wider text-emerald-400">
            {isAdmin ? "Administrator Console" : "Trainer Workspace"}
          </div>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight">
            Hello, {user?.name?.split(" ")[0] || "there"} 👋
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {isAdmin
              ? "Manage plans, monitor trainers, and verify all three server-side rules live."
              : "You are viewing only members assigned to you under the Role 4 Access Rule."}
          </p>
        </div>
        <div className="relative z-10 flex flex-wrap gap-2">
          <button
            onClick={() => onNavigate("members")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-4 py-2.5 text-xs font-bold transition-colors"
          >
            Manage Members
            <ArrowUpRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => onNavigate("team")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white px-4 py-2.5 text-xs font-semibold transition-colors"
          >
            Live Rule Tester
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl bg-white border border-slate-200/80 p-5 flex items-start justify-between gap-4 hover:shadow-md transition-shadow"
            >
              <div>
                <p className="text-xs font-medium text-slate-500">{card.label}</p>
                <p className="mt-1.5 text-3xl font-extrabold text-slate-900 tabular-nums">
                  {card.value}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">{card.sub}</p>
              </div>
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${card.accent}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Status breakdown + Quick Check-In */}
        <div className="lg:col-span-7 space-y-6">
          {/* Quick Check-In Desk */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <ScanLine className="h-4 w-4 text-emerald-600" />
                  Quick Check-In Desk
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Role 6 Data Rule: expired or missing plans are blocked with HTTP 403.
                </p>
              </div>
            </div>

            <form onSubmit={handleQuickCheckIn} className="flex flex-col sm:flex-row gap-2.5">
              <select
                value={selectedMemberId}
                onChange={(e) => setSelectedMemberId(e.target.value)}
                required
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              >
                <option value="">Select a member to check in...</option>
                {members.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name} —{" "}
                    {m.computedStatus === "expired"
                      ? "EXPIRED (Tests 403)"
                      : m.computedStatus === "none"
                      ? "NO PLAN (Tests 403)"
                      : `${m.activePlan?.planName} (Active)`}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={checkingIn || !selectedMemberId}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 text-sm font-semibold disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                {checkingIn ? "Checking..." : "Check In Now"}
              </button>
            </form>
          </div>

          {/* Membership Status Distribution */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Membership Health</h3>
              <span className="text-xs font-mono text-slate-400">
                {safeStats.totalMembers} records
              </span>
            </div>

            <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-slate-100">
              {activePct > 0 && (
                <div className="bg-emerald-500 transition-all" style={{ width: `${activePct}%` }} />
              )}
              {expiringPct > 0 && (
                <div className="bg-amber-400 transition-all" style={{ width: `${expiringPct}%` }} />
              )}
              {expiredPct > 0 && (
                <div className="bg-rose-500 transition-all" style={{ width: `${expiredPct}%` }} />
              )}
              {nonePct > 0 && (
                <div className="bg-slate-300 transition-all" style={{ width: `${nonePct}%` }} />
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <span className="text-slate-600">
                  Healthy <strong className="text-slate-900">{Math.max(0, safeStats.activePlans - safeStats.expiringSoon)}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="text-slate-600">
                  Expiring <strong className="text-slate-900">{safeStats.expiringSoon}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                <span className="text-slate-600">
                  Expired <strong className="text-slate-900">{safeStats.expiredPlans}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                <span className="text-slate-600">
                  No Plan <strong className="text-slate-900">{safeStats.noPlan}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Alerts: Expired & Expiring */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-rose-600 flex items-center gap-1.5">
                <ShieldX className="h-4 w-4" />
                Expired Plans ({expiredMembers.length})
              </h4>
              {expiredMembers.length === 0 ? (
                <p className="text-xs text-slate-400">No expired plans right now.</p>
              ) : (
                <div className="space-y-2">
                  {expiredMembers.map((em) => (
                    <button
                      key={em.id}
                      onClick={() => {
                        const found = members.find((m) => m._id === em.id);
                        if (found) onSelectMember(found);
                      }}
                      className="w-full text-left rounded-xl bg-rose-50/70 border border-rose-100 px-3 py-2 hover:bg-rose-50 transition-colors"
                    >
                      <div className="text-xs font-bold text-slate-900">{em.name}</div>
                      <div className="text-[11px] text-rose-700">
                        {em.planName} · ended {formatDate(em.endDate)}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4" />
                Expiring Soon ({expiringMembers.length})
              </h4>
              {expiringMembers.length === 0 ? (
                <p className="text-xs text-slate-400">No plans expiring in the next 7 days.</p>
              ) : (
                <div className="space-y-2">
                  {expiringMembers.map((em) => (
                    <button
                      key={em.id}
                      onClick={() => {
                        const found = members.find((m) => m._id === em.id);
                        if (found) onSelectMember(found);
                      }}
                      className="w-full text-left rounded-xl bg-amber-50/70 border border-amber-100 px-3 py-2 hover:bg-amber-50 transition-colors"
                    >
                      <div className="text-xs font-bold text-slate-900">{em.name}</div>
                      <div className="text-[11px] text-amber-700">
                        {em.planName} · {em.daysLeft} day(s) left
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Recent Check-Ins */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/80 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Clock className="h-4 w-4 text-slate-400" />
              Recent Check-Ins
            </h3>
            <button
              onClick={() => onNavigate("checkins")}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
            >
              View all
            </button>
          </div>

          {checkIns.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-400 py-10">
              No check-ins yet. Try the Quick Check-In Desk!
            </div>
          ) : (
            <div className="space-y-2.5">
              {checkIns.slice(0, 7).map((ci) => (
                <div
                  key={ci.id}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                >
                  <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold shrink-0">
                    {getInitials(ci.memberName)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-900 truncate">{ci.memberName}</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {ci.planName} · by {ci.recordedByName}
                    </div>
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 whitespace-nowrap">
                    {formatDateTime(ci.checkedInAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
