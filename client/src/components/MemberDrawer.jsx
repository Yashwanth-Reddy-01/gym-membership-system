import React from "react";
import {
  X,
  Mail,
  Phone,
  UserCheck,
  Calendar,
  History,
  CheckCircle2,
  Edit3,
  Trash2,
  ScanLine,
  CreditCard,
  Ban,
} from "lucide-react";
import StatusBadge, {
  formatCurrency,
  formatDate,
  formatDateTime,
  getInitials,
} from "./StatusBadge";
import { useAuth } from "../context/AuthContext";

export default function MemberDrawer({
  member,
  onClose,
  onCheckIn,
  onAssignPlan,
  onCancelPlan,
  onEdit,
  onDelete,
}) {
  const { isAdmin } = useAuth();
  if (!member) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-slate-950/40 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="h-12 w-12 rounded-2xl bg-slate-900 text-emerald-400 flex items-center justify-center font-bold text-base shrink-0">
              {getInitials(member.name)}
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-slate-900 truncate">{member.name}</h3>
              <div className="mt-1">
                <StatusBadge status={member.computedStatus} />
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => onCheckIn(member)}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              <ScanLine className="h-4 w-4" />
              Check In
            </button>
            <button
              onClick={() => onAssignPlan(member)}
              className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
            >
              <CreditCard className="h-4 w-4" />
              Assign Plan
            </button>
          </div>

          {/* Contact & Trainer */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 space-y-2.5 text-xs">
            <div className="flex items-center gap-2.5 text-slate-700">
              <Mail className="h-4 w-4 text-slate-400" />
              <span className="truncate">{member.email}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-700">
              <Phone className="h-4 w-4 text-slate-400" />
              <span>{member.phone}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-700">
              <UserCheck className="h-4 w-4 text-slate-400" />
              <span>
                Trainer:{" "}
                <strong className="text-slate-900">
                  {member.assignedTrainer?.name || "Unassigned"}
                </strong>
              </span>
            </div>
            {member.notes && (
              <p className="pt-2 border-t border-slate-200/70 text-slate-600 leading-relaxed">
                {member.notes}
              </p>
            )}
          </div>

          {/* Current Plan */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Active Plan Slot (Limit Rule)
              </h4>
              {member.activePlan && (
                <button
                  onClick={() => onCancelPlan(member._id)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:text-rose-700"
                >
                  <Ban className="h-3 w-3" />
                  Cancel
                </button>
              )}
            </div>
            {member.activePlan ? (
              <div className="rounded-xl border border-slate-200 p-4 bg-white space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-slate-900">{member.activePlan.planName}</div>
                    <div className="text-xs text-slate-500">
                      {formatCurrency(member.activePlan.price)} · {member.activePlan.durationDays} days
                    </div>
                  </div>
                  <StatusBadge status={member.computedStatus} />
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-600 pt-2 border-t border-slate-100">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    {formatDate(member.activePlan.startDate)} → {formatDate(member.activePlan.endDate)}
                  </span>
                </div>
                {typeof member.activePlan.daysRemaining === "number" && (
                  <div
                    className={`text-[11px] font-mono font-semibold ${
                      member.activePlan.daysRemaining < 0
                        ? "text-rose-600"
                        : member.activePlan.daysRemaining <= 7
                        ? "text-amber-600"
                        : "text-emerald-600"
                    }`}
                  >
                    {member.activePlan.daysRemaining < 0
                      ? `Expired ${Math.abs(member.activePlan.daysRemaining)} day(s) ago`
                      : `${member.activePlan.daysRemaining} day(s) remaining`}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
                No active plan assigned. Click <strong>Assign Plan</strong> to enroll.
              </div>
            )}
          </div>

          {/* Check-in History */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Recent Check-Ins ({member.checkIns?.length || 0})
            </h4>
            {member.checkIns && member.checkIns.length > 0 ? (
              <div className="space-y-2">
                {member.checkIns.slice(0, 6).map((ci, idx) => (
                  <div
                    key={ci._id || idx}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-800">{ci.planName}</div>
                      {ci.note && <div className="text-slate-500 mt-0.5">{ci.note}</div>}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono whitespace-nowrap">
                      {formatDateTime(ci.checkedInAt)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">No check-ins recorded yet.</p>
            )}
          </div>

          {/* Plan History */}
          {member.planHistory && member.planHistory.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                <History className="h-3.5 w-3.5" />
                Plan History ({member.planHistory.length})
              </h4>
              <div className="space-y-2">
                {member.planHistory.map((h, idx) => (
                  <div
                    key={h._id || idx}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 px-3 py-2 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-700">{h.planName}</div>
                      <div className="text-[11px] text-slate-400">
                        {formatDate(h.startDate)} → {formatDate(h.endDate)}
                      </div>
                    </div>
                    <StatusBadge status={h.status} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between gap-2 bg-slate-50/70">
          <button
            onClick={() => onEdit(member)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit Profile
          </button>
          {isAdmin && (
            <button
              onClick={() => onDelete(member)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
