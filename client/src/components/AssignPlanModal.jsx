import React, { useEffect, useState } from "react";
import { AlertTriangle, ShieldAlert, Calendar } from "lucide-react";
import Modal from "./Modal";
import { formatCurrency, formatDate } from "./StatusBadge";

export default function AssignPlanModal({
  open,
  onClose,
  member,
  plans = [],
  onAssign,
  onCancelCurrent,
}) {
  const [planId, setPlanId] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [customEndDate, setCustomEndDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  useEffect(() => {
    setPlanId(plans[0]?._id || "");
    setStartDate(new Date().toISOString().slice(0, 10));
    setCustomEndDate("");
    setServerError(null);
  }, [open, member, plans]);

  if (!member) return null;

  const hasActivePlan =
    member.computedStatus === "active" || member.computedStatus === "expiring";

  const handleAssign = async (e) => {
    e.preventDefault();
    setServerError(null);
    setSubmitting(true);
    try {
      await onAssign(member._id, {
        planId,
        startDate,
        ...(customEndDate ? { customEndDate } : {}),
      });
      onClose();
    } catch (err) {
      setServerError({
        status: err.status,
        message: err.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetPastDate = () => {
    const pastStart = new Date(Date.now() - 35 * 86400000).toISOString().slice(0, 10);
    const pastEnd = new Date(Date.now() - 5 * 86400000).toISOString().slice(0, 10);
    setStartDate(pastStart);
    setCustomEndDate(pastEnd);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Assign Membership Plan"
      subtitle={`Member: ${member.name} · Role 5 Limit Rule enforced by server`}
      maxWidth="max-w-lg"
    >
      <div className="space-y-4">
        {hasActivePlan && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="flex-1 text-xs text-amber-900 space-y-1.5">
              <div className="font-bold">
                Active Plan Detected: {member.activePlan?.planName}
              </div>
              <p className="leading-relaxed">
                Valid until <span className="font-semibold">{formatDate(member.activePlan?.endDate)}</span>.
                Because of the <span className="font-semibold">Limit Rule</span>, assigning another
                plan now will return <span className="font-mono font-semibold">HTTP 409 Conflict</span>.
                You can test that right now, or cancel the active plan first.
              </p>
              <button
                type="button"
                onClick={async () => {
                  await onCancelCurrent(member._id);
                  setServerError(null);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-600 text-white font-semibold hover:bg-amber-700 transition-colors"
              >
                Cancel Current Plan First
              </button>
            </div>
          </div>
        )}

        {serverError && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 flex items-start gap-2.5">
            <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-xs text-rose-800">
              <span className="font-mono font-bold mr-1.5">HTTP {serverError.status || 400}</span>
              {serverError.message}
            </div>
          </div>
        )}

        <form onSubmit={handleAssign} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Select Plan *
            </label>
            <div className="grid grid-cols-1 gap-2 max-h-52 overflow-y-auto pr-1">
              {plans.map((p) => {
                const selected = planId === p._id;
                return (
                  <label
                    key={p._id}
                    className={`flex items-center justify-between gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      selected
                        ? "border-emerald-500 bg-emerald-50/50 ring-1 ring-emerald-500"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="radio"
                        name="plan"
                        value={p._id}
                        checked={selected}
                        onChange={() => setPlanId(p._id)}
                        className="accent-emerald-600"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">{p.name}</div>
                        <div className="text-[11px] text-slate-500">{p.durationDays} days duration</div>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-slate-900 tabular-nums shrink-0">
                      {formatCurrency(p.price)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Custom End Date <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleSetPastDate}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 hover:text-slate-800"
          >
            <Calendar className="h-3.5 w-3.5" />
            Set expired test dates (to demo Data Rule 403)
          </button>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={submitting || !planId}
              className="px-5 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60 transition-colors"
            >
              {submitting
                ? "Sending..."
                : hasActivePlan
                ? "Attempt Assign (Test 409)"
                : "Assign Plan"}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
