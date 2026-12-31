import React, { useMemo, useState } from "react";
import {
  ScanLine,
  Search,
  CheckCircle2,
  ShieldX,
  Clock,
} from "lucide-react";
import StatusBadge, { formatDate, formatDateTime, getInitials } from "../components/StatusBadge";

export default function CheckInsPage({ members = [], checkIns = [], onCheckIn }) {
  const [search, setSearch] = useState("");
  const [lastResult, setLastResult] = useState(null); // { ok, status, message, memberName }
  const [note, setNote] = useState("");
  const [busyId, setBusyId] = useState(null);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q)
    );
  }, [members, search]);

  const handleTriggerCheckIn = async (member) => {
    setBusyId(member._id);
    try {
      const res = await onCheckIn(member, note, true);
      setLastResult({
        ok: true,
        status: res.status || 200,
        memberName: member.name,
        message: res.data?.message || `${member.name} checked in.`,
      });
      setNote("");
    } catch (err) {
      setLastResult({
        ok: false,
        status: err.status || 403,
        memberName: member.name,
        message: err.message,
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Live Result Banner */}
      {lastResult && (
        <div
          className={`rounded-2xl border p-4 flex items-start gap-3.5 shadow-sm ${
            lastResult.ok
              ? "bg-emerald-50 border-emerald-200 text-emerald-950"
              : "bg-rose-50 border-rose-200 text-rose-950"
          }`}
        >
          {lastResult.ok ? (
            <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <ShieldX className="h-6 w-6 text-rose-600 shrink-0 mt-0.5" />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-sm">
                {lastResult.ok ? "Check-In Approved" : "Check-In Blocked (Data Rule)"}
              </span>
              <span
                className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                  lastResult.ok
                    ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                    : "bg-rose-100 text-rose-800 border-rose-300"
                }`}
              >
                HTTP {lastResult.status}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed opacity-90">{lastResult.message}</p>
          </div>
          <button
            onClick={() => setLastResult(null)}
            className="text-xs font-semibold opacity-60 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Member Check-In Terminal */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/80 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <ScanLine className="h-5 w-5 text-emerald-600" />
                Front-Desk Check-In Terminal
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Click Check In on an expired or no-plan member to watch the server enforce{" "}
                <strong className="font-mono">HTTP 403</strong>.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Find member..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional workout note (e.g. Leg day)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>

          <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
            {filteredMembers.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                No accessible members found.
              </div>
            ) : (
              filteredMembers.map((m) => {
                const blocked = m.computedStatus === "expired" || m.computedStatus === "none";
                return (
                  <div
                    key={m._id}
                    className={`rounded-xl border p-3.5 flex items-center justify-between gap-3 transition-colors ${
                      blocked
                        ? "border-rose-100 bg-rose-50/30"
                        : "border-slate-200/80 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`h-10 w-10 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                          blocked
                            ? "bg-rose-100 text-rose-700"
                            : "bg-slate-900 text-emerald-400"
                        }`}
                      >
                        {getInitials(m.name)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-slate-900 truncate">
                            {m.name}
                          </span>
                          <StatusBadge status={m.computedStatus} />
                        </div>
                        <div className="text-xs text-slate-500 truncate mt-0.5">
                          {m.activePlan
                            ? `${m.activePlan.planName} · ends ${formatDate(m.activePlan.endDate)}`
                            : "No active plan assigned"}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleTriggerCheckIn(m)}
                      disabled={busyId === m._id}
                      className={`rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
                        blocked
                          ? "bg-rose-600 hover:bg-rose-700 text-white"
                          : "bg-emerald-600 hover:bg-emerald-700 text-white"
                      } disabled:opacity-50`}
                    >
                      {busyId === m._id
                        ? "Checking..."
                        : blocked
                        ? "Test 403 Block"
                        : "Check In"}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Check-In Audit Log */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/80 p-5 flex flex-col">
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2 mb-4">
            <Clock className="h-4 w-4 text-slate-400" />
            Check-In History ({checkIns.length})
          </h3>

          {checkIns.length === 0 ? (
            <div className="flex-1 flex items-center justify-center py-12 text-xs text-slate-400">
              No check-ins recorded yet.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[560px] overflow-y-auto pr-1">
              {checkIns.map((ci) => (
                <div
                  key={ci.id}
                  className="rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-3 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">{ci.memberName}</div>
                    <div className="text-[11px] text-slate-500">
                      {ci.planName} · Trainer: {ci.trainerName}
                    </div>
                    {ci.note && (
                      <div className="mt-1 text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-100 rounded px-2 py-0.5 inline-block">
                        {ci.note}
                      </div>
                    )}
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
