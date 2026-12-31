import React, { useState } from "react";
import {
  Dumbbell,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Lock,
  ArrowRight,
  KeyRound,
  UserPlus,
  LogIn,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { PROJECT_RULES } from "../data/team";

export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type, status, message, user? }

  const switchMode = (next) => {
    setMode(next);
    setFeedback(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      if (mode === "register") {
        const res = await register(form.name, form.email, form.password);
        setFeedback({
          type: "success",
          status: res.status,
          message: `${res.data.message} Saved as role "${res.data.user.role}" with bcrypt hash. You can sign in now.`,
          user: res.data.user,
        });
        setMode("login");
      } else {
        await login(form.email, form.password);
      }
    } catch (err) {
      setFeedback({
        type: "error",
        status: err.status,
        message: err.message || "Authentication failed.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const quickFill = (email, password) => {
    setMode("login");
    setForm({ name: "", email, password });
    setFeedback(null);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F6F7F9]">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between bg-[#0F172A] text-white p-12 relative overflow-hidden">
        {/* Subtle geometric glow */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/25">
            <Dumbbell className="h-6 w-6" />
          </div>
          <div>
            <div className="text-lg font-extrabold tracking-tight">IronPulse Gym</div>
            <div className="text-xs font-mono text-emerald-400">
              LG5 · Brief 15 · Full-Stack System
            </div>
          </div>
        </div>

        <div className="relative z-10 max-w-xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-800/90 border border-slate-700 px-3.5 py-1.5 text-xs font-medium text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            Node.js · Express · MongoDB Atlas · JWT · bcryptjs
          </div>
          <h1 className="text-4xl xl:text-5xl font-extrabold leading-[1.12] tracking-tight">
            Gym memberships, <span className="text-emerald-400">server-enforced</span> rules.
          </h1>
          <p className="text-slate-400 text-base leading-relaxed">
            Every rule lives in the backend REST API — so no client can bypass trainer access
            control, duplicate active plans, or expired-plan check-ins.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
            {PROJECT_RULES.map((rule) => (
              <div
                key={rule.title}
                className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 space-y-2"
              >
                <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">
                  {rule.status}
                </div>
                <div className="text-sm font-bold text-white">{rule.title}</div>
                <p className="text-xs text-slate-400 leading-relaxed">{rule.summary}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-slate-500 border-t border-slate-800/80 pt-5">
          <span>Aurora Higher Education and Research Academy · Gen AI 2A</span>
          <span className="font-mono">Backend Dev Fundamentals</span>
        </div>
      </div>

      {/* Right Auth Form */}
      <div className="lg:col-span-6 xl:col-span-5 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile Header */}
          <div className="flex lg:hidden items-center gap-3 justify-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-slate-950">
              <Dumbbell className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-extrabold text-slate-900">IronPulse Gym</div>
              <div className="text-[11px] font-mono text-emerald-600">LG5 · Brief 15</div>
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-slate-200 shadow-xl shadow-slate-900/5 p-7 sm:p-8 space-y-6">
            {/* Segmented Tabs */}
            <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200/70">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${
                  mode === "login"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <LogIn className="h-4 w-4" />
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode("register")}
                className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${
                  mode === "register"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <UserPlus className="h-4 w-4" />
                Register
              </button>
            </div>

            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">
                {mode === "login" ? "Welcome back" : "Create trainer account"}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {mode === "login"
                  ? "Role 3 · Issues a signed JWT with userId & role claims."
                  : "Role 2 · Public signup hashes password (10 rounds) and always assigns trainer role."}
              </p>
            </div>

            {feedback && (
              <div
                className={`rounded-xl border p-3.5 flex items-start gap-2.5 text-xs ${
                  feedback.type === "success"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : "bg-rose-50 border-rose-200 text-rose-800"
                }`}
              >
                {feedback.type === "success" ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  {feedback.status && (
                    <span className="inline-block font-mono font-bold mr-1.5">
                      HTTP {feedback.status}
                    </span>
                  )}
                  <span>{feedback.message}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ravi Trainer"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="ravi@gym.com"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700">Password</label>
                  {mode === "register" && (
                    <span
                      className={`text-[11px] font-mono ${
                        form.password.length >= 6 ? "text-emerald-600" : "text-slate-400"
                      }`}
                    >
                      {form.password.length}/6+ chars
                    </span>
                  )}
                </div>
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={mode === "register" ? "Minimum 6 characters" : "••••••••"}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                />
              </div>

              {mode === "register" && (
                <div className="flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 text-[11px] text-slate-600">
                  <Lock className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span>
                    Role is locked to <strong className="font-mono text-slate-900">trainer</strong>.
                    Admins are created via <code className="font-mono">seedAdmin.js</code>.
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white py-3 text-sm font-bold transition-colors disabled:opacity-60"
              >
                {submitting
                  ? mode === "login"
                    ? "Signing in..."
                    : "Hashing & creating account..."
                  : mode === "login"
                  ? "Sign In"
                  : "Register as Trainer"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Demo Quick Fill */}
            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <KeyRound className="h-3.5 w-3.5" />
                Seeded Demo Credentials (after npm run seed:demo)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => quickFill("admin@gym.com", "Admin@1234")}
                  className="rounded-xl border border-amber-200 bg-amber-50/70 hover:bg-amber-100/70 px-3 py-2 text-left transition-colors"
                >
                  <div className="text-[11px] font-bold text-amber-900">Admin</div>
                  <div className="text-[10px] font-mono text-amber-700 truncate">admin@gym.com</div>
                </button>
                <button
                  type="button"
                  onClick={() => quickFill("ravi@gym.com", "Ravi@1234")}
                  className="rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 px-3 py-2 text-left transition-colors"
                >
                  <div className="text-[11px] font-bold text-emerald-900">Trainer · Ravi</div>
                  <div className="text-[10px] font-mono text-emerald-700 truncate">ravi@gym.com</div>
                </button>
                <button
                  type="button"
                  onClick={() => quickFill("priya@gym.com", "Priya@1234")}
                  className="rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100/70 px-3 py-2 text-left transition-colors"
                >
                  <div className="text-[11px] font-bold text-indigo-900">Trainer · Priya</div>
                  <div className="text-[10px] font-mono text-indigo-700 truncate">priya@gym.com</div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
