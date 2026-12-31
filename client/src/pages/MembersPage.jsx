import React, { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Download,
  ScanLine,
  CreditCard,
  Eye,
  ArrowUpDown,
  UserCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import StatusBadge, { formatDate, getInitials } from "../components/StatusBadge";

const STATUS_FILTERS = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "expiring", label: "Expiring Soon" },
  { id: "expired", label: "Expired" },
  { id: "none", label: "No Plan" },
];

export default function MembersPage({
  members = [],
  trainers = [],
  loading,
  onAddMember,
  onSelectMember,
  onCheckIn,
  onAssignPlan,
  onExportCsv,
}) {
  const { isAdmin } = useAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [trainerFilter, setTrainerFilter] = useState("all");
  const [sortBy, setSortBy] = useState("createdAt");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members
      .filter((m) => {
        if (statusFilter !== "all" && m.computedStatus !== statusFilter) return false;
        if (
          isAdmin &&
          trainerFilter !== "all" &&
          String(m.assignedTrainer?._id || m.assignedTrainer) !== trainerFilter
        ) {
          return false;
        }
        if (q) {
          return (
            m.name.toLowerCase().includes(q) ||
            m.email.toLowerCase().includes(q) ||
            m.phone.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "name") return a.name.localeCompare(b.name);
        if (sortBy === "endDate") {
          const da = a.activePlan?.endDate ? new Date(a.activePlan.endDate).getTime() : 0;
          const db = b.activePlan?.endDate ? new Date(b.activePlan.endDate).getTime() : 0;
          return da - db;
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
  }, [members, search, statusFilter, trainerFilter, sortBy, isAdmin]);

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-4 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, or phone..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && trainers.length > 0 && (
              <select
                value={trainerFilter}
                onChange={(e) => setTrainerFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
              >
                <option value="all">All Trainers</option>
                {trainers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            )}

            <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2">
              <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-xs font-medium text-slate-700 bg-transparent focus:outline-none"
              >
                <option value="createdAt">Newest First</option>
                <option value="name">Name (A–Z)</option>
                <option value="endDate">Expiry Date</option>
              </select>
            </div>

            <button
              onClick={onExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors"
              title="Streamed via Node.js Readable + Transform stream (Module 7)"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>

            <button
              onClick={onAddMember}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-semibold transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Member
            </button>
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map((f) => {
            const count =
              f.id === "all"
                ? members.length
                : members.filter((m) => m.computedStatus === f.id).length;
            const active = statusFilter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setStatusFilter(f.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                  active
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <span>{f.label}</span>
                <span
                  className={`font-mono text-[10px] px-1.5 py-0.2 rounded-full ${
                    active ? "bg-white/20 text-white" : "bg-white text-slate-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-400">Loading members...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-700">No members match your filters.</p>
            <p className="text-xs text-slate-400">
              Add a new member or clear your search criteria.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Member</th>
                  <th className="py-3.5 px-4">Assigned Trainer</th>
                  <th className="py-3.5 px-4">Current Plan</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Expiry</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((member) => (
                  <tr
                    key={member._id}
                    className="hover:bg-slate-50/70 transition-colors group"
                  >
                    <td className="py-3.5 px-5">
                      <button
                        onClick={() => onSelectMember(member)}
                        className="flex items-center gap-3 text-left"
                      >
                        <div className="h-9 w-9 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center text-xs font-bold shrink-0">
                          {getInitials(member.name)}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 group-hover:text-emerald-700 transition-colors truncate">
                            {member.name}
                          </div>
                          <div className="text-xs text-slate-400 truncate">
                            {member.email} · {member.phone}
                          </div>
                        </div>
                      </button>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                        <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                        {member.assignedTrainer?.name || "Unassigned"}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-xs">
                      {member.activePlan ? (
                        <div>
                          <div className="font-semibold text-slate-800">
                            {member.activePlan.planName}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {member.checkIns?.length || 0} check-in(s)
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <StatusBadge status={member.computedStatus} />
                    </td>

                    <td className="py-3.5 px-4 text-xs tabular-nums text-slate-600">
                      {member.activePlan?.endDate ? (
                        <div>
                          <div>{formatDate(member.activePlan.endDate)}</div>
                          {typeof member.activePlan.daysRemaining === "number" && (
                            <div
                              className={`text-[10px] font-mono font-semibold ${
                                member.activePlan.daysRemaining < 0
                                  ? "text-rose-600"
                                  : member.activePlan.daysRemaining <= 7
                                  ? "text-amber-600"
                                  : "text-emerald-600"
                              }`}
                            >
                              {member.activePlan.daysRemaining < 0
                                ? `${Math.abs(member.activePlan.daysRemaining)}d overdue`
                                : `${member.activePlan.daysRemaining}d left`}
                            </div>
                          )}
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>

                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onCheckIn(member)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 transition-colors"
                          title="Check In (Data Rule)"
                        >
                          <ScanLine className="h-3.5 w-3.5" />
                          Check In
                        </button>
                        <button
                          onClick={() => onAssignPlan(member)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors"
                          title="Assign Plan (Limit Rule)"
                        >
                          <CreditCard className="h-3.5 w-3.5" />
                          Plan
                        </button>
                        <button
                          onClick={() => onSelectMember(member)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
