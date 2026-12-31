import React, { useEffect, useState } from "react";
import Modal from "./Modal";

export default function PlanModal({ open, onClose, plan, onSave }) {
  const isEditing = Boolean(plan);
  const [form, setForm] = useState({
    name: "",
    description: "",
    durationDays: "30",
    price: "1499",
    featuresText: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (plan) {
      setForm({
        name: plan.name || "",
        description: plan.description || "",
        durationDays: String(plan.durationDays ?? 30),
        price: String(plan.price ?? 0),
        featuresText: (plan.features || []).join("\n"),
      });
    } else {
      setForm({
        name: "",
        description: "",
        durationDays: "30",
        price: "1499",
        featuresText: "All-day gym access\nCardio & free weights\nLocker access",
      });
    }
    setError("");
  }, [plan, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        description: form.description,
        durationDays: Number(form.durationDays),
        price: Number(form.price),
        features: form.featuresText
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
      };
      await onSave(payload, plan?._id);
      onClose();
    } catch (err) {
      setError(err.message || "Could not save plan.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit Membership Plan" : "Create Membership Plan"}
      subtitle="Admin-only CRUD operation (Role 4 authorize + Role 5 Plan CRUD)"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Plan Name *</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Quarterly Pro"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Duration (Days) *
            </label>
            <input
              type="number"
              min="1"
              required
              value={form.durationDays}
              onChange={(e) => setForm({ ...form, durationDays: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Price (INR) *</label>
            <input
              type="number"
              min="0"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm tabular-nums"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Short description of who this plan fits best."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Included Features <span className="text-slate-400 font-normal">(one per line)</span>
          </label>
          <textarea
            rows={3}
            value={form.featuresText}
            onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-mono"
          />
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
            className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60"
          >
            {submitting ? "Saving..." : isEditing ? "Save Plan" : "Create Plan"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
