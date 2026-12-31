import React, { useEffect, useState } from "react";
import Modal from "./Modal";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "./StatusBadge";

export default function MemberModal({
  open,
  onClose,
  onSave,
  member,
  plans = [],
  trainers = [],
}) {
  const { isAdmin, user } = useAuth();
  const isEditing = Boolean(member);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    assignedTrainer: "",
    notes: "",
    planId: "",
    startDate: new Date().toISOString().slice(0, 10),
    customEndDate: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (member) {
      setForm({
        name: member.name || "",
        email: member.email || "",
        phone: member.phone || "",
        assignedTrainer: member.assignedTrainer?._id || member.assignedTrainer || "",
        notes: member.notes || "",
        planId: "",
        startDate: new Date().toISOString().slice(0, 10),
        customEndDate: "",
      });
    } else {
      setForm({
        name: "",
        email: "",
        phone: "",
        assignedTrainer: isAdmin ? trainers[0]?.id || "" : user?.id || "",
        notes: "",
        planId: "",
        startDate: new Date().toISOString().slice(0, 10),
        customEndDate: "",
      });
    }
    setError("");
  }, [member, open, isAdmin, trainers, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        notes: form.notes,
        ...(isAdmin && form.assignedTrainer ? { assignedTrainer: form.assignedTrainer } : {}),
        ...(!isEditing && form.planId
          ? {
              planId: form.planId,
              startDate: form.startDate,
              ...(form.customEndDate ? { customEndDate: form.customEndDate } : {}),
            }
          : {}),
      };
      await onSave(payload, member?._id);
      onClose();
    } catch (err) {
      setError(err.message || "Could not save member.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit Member" : "Add New Member"}
      subtitle={
        isEditing
          ? "Update member profile and trainer assignment."
          : "Register a member and optionally attach an initial membership plan."
      }
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Arjun Mehta"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="arjun@example.com"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone *</label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="9876543210"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
          </div>

          {isAdmin && (
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Assigned Trainer (Access Rule)
              </label>
              <select
                value={form.assignedTrainer}
                onChange={(e) => setForm({ ...form, assignedTrainer: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              >
                <option value="">Default / First available trainer</option>
                {trainers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.email})
                  </option>
                ))}
              </select>
            </div>
          )}

          {!isEditing && (
            <div className="sm:col-span-2 rounded-xl bg-slate-50 border border-slate-200/80 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  Initial Plan (Optional · Limit Rule)
                </span>
                <span className="text-[10px] font-mono text-slate-500">Max 1 active</span>
              </div>
              <select
                value={form.planId}
                onChange={(e) => setForm({ ...form, planId: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              >
                <option value="">No plan yet</option>
                {plans.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} — {p.durationDays} days ({formatCurrency(p.price)})
                  </option>
                ))}
              </select>

              {form.planId && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={form.startDate}
                      onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Custom End Date <span className="text-slate-400">(optional)</span>
                    </label>
                    <input
                      type="date"
                      value={form.customEndDate}
                      onChange={(e) => setForm({ ...form, customEndDate: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs bg-white"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Training goals, injury notes, or remarks..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 transition-colors"
          >
            {submitting ? "Saving..." : isEditing ? "Save Changes" : "Create Member"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
