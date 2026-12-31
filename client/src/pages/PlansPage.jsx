import React from "react";
import { Plus, Check, Edit3, Trash2, Users, Calendar, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../components/StatusBadge";

export default function PlansPage({ plans = [], onAddPlan, onEditPlan, onDeletePlan }) {
  const { isAdmin } = useAuth();

  return (
    <div className="space-y-5">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Membership Plans</h2>
          <p className="text-xs text-slate-500">
            {isAdmin
              ? "Create, update, or remove gym membership tiers (Role 5 Plan CRUD)."
              : "Read-only catalog. Only Admins can create, edit, or delete plans (Role 4 RBAC)."}
          </p>
        </div>

        {isAdmin ? (
          <button
            onClick={onAddPlan}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-xs font-semibold transition-colors self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            Create Plan
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 self-start sm:self-auto">
            <Lock className="h-3.5 w-3.5 text-slate-400" />
            Admin Only Edit Access
          </span>
        )}
      </div>

      {/* Plan Cards */}
      {plans.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center text-sm text-slate-400">
          No membership plans created yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {plans.map((plan, index) => {
            const featured = index === 2 || plan.name.toLowerCase().includes("pro");
            return (
              <div
                key={plan._id}
                className={`rounded-2xl p-6 flex flex-col justify-between transition-all hover:shadow-lg ${
                  featured
                    ? "bg-[#0F172A] text-white border border-slate-800 shadow-md"
                    : "bg-white text-slate-900 border border-slate-200/80"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {featured && (
                        <span className="inline-block mb-1.5 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold">
                          Popular
                        </span>
                      )}
                      <h3 className="text-lg font-extrabold">{plan.name}</h3>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        featured
                          ? "bg-slate-800 text-slate-200"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <Users className="h-3 w-3" />
                      {plan.subscriberCount || 0}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-3xl font-extrabold tabular-nums">
                        {formatCurrency(plan.price)}
                      </span>
                    </div>
                    <div
                      className={`mt-1 inline-flex items-center gap-1 text-xs ${
                        featured ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      {plan.durationDays} days validity
                    </div>
                  </div>

                  {plan.description && (
                    <p
                      className={`text-xs leading-relaxed ${
                        featured ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      {plan.description}
                    </p>
                  )}

                  {plan.features && plan.features.length > 0 && (
                    <ul className="space-y-2 pt-2 border-t border-current/10">
                      {plan.features.map((feat, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs">
                          <Check
                            className={`h-4 w-4 shrink-0 mt-0.5 ${
                              featured ? "text-emerald-400" : "text-emerald-600"
                            }`}
                          />
                          <span className={featured ? "text-slate-200" : "text-slate-700"}>
                            {feat}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {isAdmin && (
                  <div
                    className={`mt-6 pt-4 border-t flex items-center gap-2 ${
                      featured ? "border-slate-800" : "border-slate-100"
                    }`}
                  >
                    <button
                      onClick={() => onEditPlan(plan)}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                        featured
                          ? "bg-slate-800 hover:bg-slate-700 text-white"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-800"
                      }`}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      onClick={() => onDeletePlan(plan)}
                      className={`inline-flex items-center justify-center rounded-xl p-2 transition-colors ${
                        featured
                          ? "bg-rose-500/15 hover:bg-rose-500/25 text-rose-300"
                          : "bg-rose-50 hover:bg-rose-100 text-rose-600"
                      }`}
                      title="Delete Plan"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
