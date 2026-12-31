import React, { useState } from "react";
import {
  Dumbbell,
  LayoutDashboard,
  Users,
  CreditCard,
  ScanLine,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Lock,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getInitials } from "./StatusBadge";

const NAV_ITEMS = [
  { id: "dashboard", label: "Overview", icon: LayoutDashboard },
  { id: "members", label: "Members", icon: Users },
  { id: "plans", label: "Membership Plans", icon: CreditCard },
  { id: "checkins", label: "Check-In Desk", icon: ScanLine },
  { id: "team", label: "LG5 Hub & Rules", icon: ShieldCheck },
];

export default function Layout({ activeTab, onTabChange, children, headerAction }) {
  const { user, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentItem = NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0];

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#0F172A] text-slate-200">
      {/* Brand */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20">
            <Dumbbell className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold tracking-tight text-white">IronPulse Gym</div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">
              LG5 · Brief 15
            </div>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1 rounded text-slate-400 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Workspace
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onTabChange(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 shadow-sm"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/70 border border-transparent"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}

        {/* Active Rule Indicator */}
        <div className="mt-6 mx-1 rounded-xl bg-slate-800/60 border border-slate-700/60 p-3">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-white">
            <Lock className="h-3.5 w-3.5 text-emerald-400" />
            Access Scope
          </div>
          <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
            {isAdmin
              ? "Admin view: full access to all members, trainers, and plan CRUD."
              : "Trainer view: server filters strictly to your assigned members (Role 4 Access Rule)."}
          </p>
        </div>
      </nav>

      {/* User Card */}
      <div className="p-3 border-t border-slate-800/80">
        <div className="flex items-center gap-3 rounded-xl bg-slate-800/50 p-2.5">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
              isAdmin ? "bg-amber-500/20 text-amber-300" : "bg-emerald-500/20 text-emerald-300"
            }`}
          >
            {getInitials(user?.name)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-semibold text-white">{user?.name}</div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className={`text-[10px] font-mono uppercase px-1.5 py-0.2 rounded font-semibold ${
                  isAdmin ? "bg-amber-500/20 text-amber-300" : "bg-emerald-500/20 text-emerald-300"
                }`}
              >
                {user?.role}
              </span>
            </div>
          </div>
          <button
            onClick={logout}
            className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F7F9]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {currentItem.label}
              </h1>
            </div>
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full border ${
                isAdmin
                  ? "bg-amber-50 text-amber-800 border-amber-200"
                  : "bg-indigo-50 text-indigo-700 border-indigo-200"
              }`}
            >
              {isAdmin ? "Admin · All Records" : "Trainer · Assigned Only"}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">{headerAction}</div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
