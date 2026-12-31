import React, { useState } from "react";
import {
  ShieldCheck,
  KeyRound,
  Play,
  BookOpen,
  Users,
  CheckCircle2,
  XCircle,
  Loader2,
} from "lucide-react";
import { TEAM_ROLES, SYLLABUS_MODULES, PROJECT_RULES } from "../data/team";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../api/client";

export default function TeamHubPage() {
  const { user, jwtClaims } = useAuth();
  const [results, setResults] = useState({});
  const [runningId, setRunningId] = useState(null);

  const runLiveTest = async (id, fn) => {
    setRunningId(id);
    try {
      const res = await fn();
      setResults((prev) => ({
        ...prev,
        [id]: { status: res.status, data: res.data, ok: true },
      }));
    } catch (err) {
      setResults((prev) => ({
        ...prev,
        [id]: { status: err.status || 0, data: err.data || { message: err.message }, ok: false },
      }));
    } finally {
      setRunningId(null);
    }
  };

  const liveTests = [
    {
      id: "health",
      label: "Role 1 · Server Health",
      endpoint: "GET /",
      expected: "200 OK",
      run: () => apiRequest("/health"),
    },
    {
      id: "badId",
      label: "Role 6 · Invalid ObjectId",
      endpoint: "GET /api/members/invalid-id",
      expected: "400 Bad Request",
      run: () => apiRequest("/members/invalid-id"),
    },
    {
      id: "regMissing",
      label: "Role 2 · Register Missing Fields",
      endpoint: "POST /api/auth/register",
      expected: "400 Bad Request",
      run: () =>
        apiRequest("/auth/register", {
          method: "POST",
          body: { email: "missing@gym.com" },
        }),
    },
    {
      id: "notFound",
      label: "Role 6 · Unknown Route Handler",
      endpoint: "GET /api/nonexistent",
      expected: "404 Not Found",
      run: () => apiRequest("/nonexistent"),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top 3 Rules */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PROJECT_RULES.map((rule) => {
          const colors = {
            indigo: "border-indigo-200 bg-indigo-50/50 text-indigo-800",
            amber: "border-amber-200 bg-amber-50/50 text-amber-800",
            rose: "border-rose-200 bg-rose-50/50 text-rose-800",
          }[rule.accent];
          return (
            <div key={rule.title} className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold text-slate-900">{rule.title}</span>
                <span className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border ${colors}`}>
                  {rule.status}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{rule.summary}</p>
              <div className="text-[11px] font-medium text-slate-400">{rule.owner}</div>
            </div>
          );
        })}
      </div>

      {/* Team Roles Table */}
      <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
          <Users className="h-4 w-4 text-emerald-600" />
          <h2 className="text-sm font-extrabold text-slate-900">
            LG5 – Brief 15 Team Ownership Chain
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-5">Role</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Reg. No.</th>
                <th className="py-3 px-4">Owns</th>
                <th className="py-3 px-4">Files</th>
                <th className="py-3 px-5">Syllabus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {TEAM_ROLES.map((item) => (
                <tr
                  key={item.role}
                  className={item.highlight ? "bg-emerald-50/40" : "hover:bg-slate-50/70"}
                >
                  <td className="py-3.5 px-5">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-lg font-mono text-[11px] font-bold ${item.color}`}
                    >
                      {item.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                    {item.student}
                    {item.rule && (
                      <span className="ml-2 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                        {item.rule}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-600 whitespace-nowrap">
                    {item.regNo}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 max-w-xs">{item.owns}</td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1">
                      {item.files.map((f) => (
                        <code
                          key={f}
                          className="text-[10px] font-mono bg-slate-100 border border-slate-200/70 px-1.5 py-0.5 rounded text-slate-700"
                        >
                          {f}
                        </code>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-5 whitespace-nowrap">
                    <div className="flex gap-1">
                      {item.modules.map((m) => (
                        <span
                          key={m}
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-900 text-white"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Split: JWT Inspector & Live API Tester */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* JWT Inspector */}
        <div className="lg:col-span-5 rounded-2xl bg-[#0F172A] text-white p-5 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-bold">Active JWT Claims (Role 3)</h3>
          </div>
          <p className="text-xs text-slate-400">
            Decoded payload from your current session token matching Case Study Figure 9.
          </p>
          <pre className="rounded-xl bg-slate-950 border border-slate-800 p-4 text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed">
            {JSON.stringify(
              {
                ...jwtClaims,
                signedInAs: user?.name,
                email: user?.email,
              },
              null,
              2
            )}
          </pre>
          {jwtClaims?.exp && (
            <div className="text-[11px] text-slate-400 font-mono">
              Expires: {new Date(jwtClaims.exp * 1000).toLocaleString("en-IN")}
            </div>
          )}
        </div>

        {/* Live API Verification Panel */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/80 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-extrabold text-slate-900">
              Live API Endpoint Verifier
            </h3>
          </div>
          <div className="space-y-3">
            {liveTests.map((t) => {
              const res = results[t.id];
              return (
                <div
                  key={t.id}
                  className="rounded-xl border border-slate-200/80 p-3.5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-slate-900">{t.label}</div>
                      <div className="text-[11px] font-mono text-slate-500">
                        {t.endpoint} · Expect: {t.expected}
                      </div>
                    </div>
                    <button
                      onClick={() => runLiveTest(t.id, t.run)}
                      disabled={runningId === t.id}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 text-[11px] font-semibold disabled:opacity-50"
                    >
                      {runningId === t.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Play className="h-3 w-3" />
                      )}
                      Run
                    </button>
                  </div>
                  {res && (
                    <div className="rounded-lg bg-slate-950 text-slate-100 p-3 text-[11px] font-mono flex items-start gap-2.5 overflow-x-auto">
                      {res.ok ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <span className="font-bold text-emerald-300">HTTP {res.status}</span>{" "}
                        <span className="text-slate-300">{JSON.stringify(res.data)}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Course Syllabus Alignment */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-extrabold text-slate-900">
            Course Syllabus Alignment (Only Modules 1–10 Used)
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SYLLABUS_MODULES.map((mod) => (
            <div
              key={mod.num}
              className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 space-y-1"
            >
              <div className="text-[10px] font-mono font-bold uppercase text-emerald-700">
                Module {mod.num}
              </div>
              <div className="text-xs font-bold text-slate-900">{mod.title}</div>
              <p className="text-[11px] text-slate-500 leading-relaxed">{mod.usedFor}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
