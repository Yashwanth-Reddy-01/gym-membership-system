import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw, Plus } from "lucide-react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider, useToast } from "./context/ToastContext";
import { apiRequest, downloadMembersCsv } from "./api/client";

import Layout from "./components/Layout";
import MemberModal from "./components/MemberModal";
import AssignPlanModal from "./components/AssignPlanModal";
import MemberDrawer from "./components/MemberDrawer";
import PlanModal from "./components/PlanModal";

import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import MembersPage from "./pages/MembersPage";
import PlansPage from "./pages/PlansPage";
import CheckInsPage from "./pages/CheckInsPage";
import TeamHubPage from "./pages/TeamHubPage";

function WorkspaceApp() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [checkIns, setCheckIns] = useState([]);
  const [dashboardData, setDashboardData] = useState({
    stats: null,
    expiringMembers: [],
    expiredMembers: [],
  });
  const [loadingData, setLoadingData] = useState(false);

  // Modals & Drawer state
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const [assigningMember, setAssigningMember] = useState(null);
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);

  const fetchAllData = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      const requests = [
        apiRequest("/members"),
        apiRequest("/plans"),
        apiRequest("/checkins"),
        apiRequest("/checkins/stats"),
        isAdmin ? apiRequest("/users/trainers") : Promise.resolve({ data: { trainers: [] } }),
      ];
      const [memRes, planRes, ciRes, statsRes, trainerRes] = await Promise.all(requests);
      const nextMembers = memRes.data.members || [];
      setMembers(nextMembers);
      setPlans(planRes.data.plans || []);
      setCheckIns(ciRes.data.checkIns || []);
      setDashboardData({
        stats: statsRes.data.stats,
        expiringMembers: statsRes.data.expiringMembers || [],
        expiredMembers: statsRes.data.expiredMembers || [],
      });
      setTrainers(trainerRes.data.trainers || []);

      // Keep open drawer synced with fresh member state
      setSelectedMember((prev) =>
        prev ? nextMembers.find((m) => m._id === prev._id) || null : null
      );
    } catch (err) {
      addToast({
        title: "Failed to load data",
        message: err.message,
        status: err.status,
        type: "error",
      });
    } finally {
      setLoadingData(false);
    }
  }, [user, isAdmin, addToast]);

  useEffect(() => {
    if (user) {
      fetchAllData();
    } else {
      setMembers([]);
      setPlans([]);
      setTrainers([]);
      setCheckIns([]);
      setSelectedMember(null);
    }
  }, [user, fetchAllData]);

  // Handlers
  const handleSaveMember = async (payload, memberId) => {
    if (memberId) {
      const res = await apiRequest(`/members/${memberId}`, { method: "PUT", body: payload });
      addToast({
        title: "Member Updated",
        message: res.data.message,
        status: res.status,
        type: "success",
      });
    } else {
      const res = await apiRequest("/members", { method: "POST", body: payload });
      addToast({
        title: "Member Created",
        message: res.data.message,
        status: res.status,
        type: "success",
      });
    }
    await fetchAllData();
  };

  const handleDeleteMember = async (member) => {
    if (!window.confirm(`Delete member "${member.name}"? This cannot be undone.`)) return;
    try {
      const res = await apiRequest(`/members/${member._id}`, { method: "DELETE" });
      addToast({
        title: "Member Deleted",
        message: res.data.message,
        status: res.status,
        type: "success",
      });
      setSelectedMember(null);
      await fetchAllData();
    } catch (err) {
      addToast({
        title: "Delete Failed",
        message: err.message,
        status: err.status,
        type: "error",
      });
    }
  };

  const handleCheckIn = async (member, note = "", rethrow = false) => {
    try {
      const res = await apiRequest(`/members/${member._id}/checkin`, {
        method: "POST",
        body: { note },
      });
      addToast({
        title: "Check-In Approved",
        message: res.data.message,
        status: res.status,
        type: "success",
      });
      await fetchAllData();
      return res;
    } catch (err) {
      addToast({
        title: "Check-In Blocked (Data Rule)",
        message: err.message,
        status: err.status,
        type: "error",
      });
      await fetchAllData();
      if (rethrow) throw err;
    }
  };

  const handleAssignPlan = async (memberId, payload) => {
    try {
      const res = await apiRequest(`/members/${memberId}/plan`, {
        method: "POST",
        body: payload,
      });
      addToast({
        title: "Plan Assigned",
        message: res.data.message,
        status: res.status,
        type: "success",
      });
      await fetchAllData();
    } catch (err) {
      addToast({
        title: err.status === 409 ? "Limit Rule Enforced" : "Assignment Failed",
        message: err.message,
        status: err.status,
        type: err.status === 409 ? "warning" : "error",
      });
      throw err;
    }
  };

  const handleCancelPlan = async (memberId) => {
    try {
      const res = await apiRequest(`/members/${memberId}/plan/cancel`, {
        method: "PATCH",
      });
      addToast({
        title: "Plan Cancelled",
        message: res.data.message,
        status: res.status,
        type: "info",
      });
      await fetchAllData();
      setAssigningMember((prev) =>
        prev && prev._id === memberId ? { ...res.data.member } : prev
      );
    } catch (err) {
      addToast({
        title: "Could not cancel plan",
        message: err.message,
        status: err.status,
        type: "error",
      });
    }
  };

  const handleSavePlan = async (payload, planId) => {
    if (planId) {
      const res = await apiRequest(`/plans/${planId}`, { method: "PUT", body: payload });
      addToast({
        title: "Plan Updated",
        message: res.data.message,
        status: res.status,
        type: "success",
      });
    } else {
      const res = await apiRequest("/plans", { method: "POST", body: payload });
      addToast({
        title: "Plan Created",
        message: res.data.message,
        status: res.status,
        type: "success",
      });
    }
    await fetchAllData();
  };

  const handleDeletePlan = async (plan) => {
    if (!window.confirm(`Delete plan "${plan.name}"?`)) return;
    try {
      const res = await apiRequest(`/plans/${plan._id}`, { method: "DELETE" });
      addToast({
        title: "Plan Deleted",
        message: res.data.message,
        status: res.status,
        type: "success",
      });
      await fetchAllData();
    } catch (err) {
      addToast({
        title: "Cannot Delete Plan",
        message: err.message,
        status: err.status,
        type: "warning",
      });
    }
  };

  const handleExportCsv = async () => {
    try {
      await downloadMembersCsv();
      addToast({
        title: "CSV Export Streamed",
        message: "Downloaded gym-members.csv using Node.js Readable + Transform stream.",
        status: 200,
        type: "success",
      });
    } catch (err) {
      addToast({
        title: "Export Failed",
        message: err.message,
        status: err.status,
        type: "error",
      });
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F7F9]">
        <div className="flex items-center gap-3 text-sm font-semibold text-slate-600">
          <RefreshCw className="h-4 w-4 animate-spin text-emerald-600" />
          Restoring session...
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  const headerAction = (
    <div className="flex items-center gap-2">
      <button
        onClick={fetchAllData}
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors"
        title="Refresh from MongoDB"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`} />
        <span className="hidden sm:inline">Refresh</span>
      </button>
      {activeTab !== "members" && (
        <button
          onClick={() => {
            setEditingMember(null);
            setMemberModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 text-xs font-semibold transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add Member</span>
        </button>
      )}
    </div>
  );

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab} headerAction={headerAction}>
      {activeTab === "dashboard" && (
        <DashboardPage
          stats={dashboardData.stats}
          members={members}
          checkIns={checkIns}
          expiringMembers={dashboardData.expiringMembers}
          expiredMembers={dashboardData.expiredMembers}
          onCheckIn={handleCheckIn}
          onNavigate={setActiveTab}
          onSelectMember={setSelectedMember}
        />
      )}

      {activeTab === "members" && (
        <MembersPage
          members={members}
          trainers={trainers}
          loading={loadingData && members.length === 0}
          onAddMember={() => {
            setEditingMember(null);
            setMemberModalOpen(true);
          }}
          onSelectMember={setSelectedMember}
          onCheckIn={handleCheckIn}
          onAssignPlan={setAssigningMember}
          onExportCsv={handleExportCsv}
        />
      )}

      {activeTab === "plans" && (
        <PlansPage
          plans={plans}
          onAddPlan={() => {
            setEditingPlan(null);
            setPlanModalOpen(true);
          }}
          onEditPlan={(p) => {
            setEditingPlan(p);
            setPlanModalOpen(true);
          }}
          onDeletePlan={handleDeletePlan}
        />
      )}

      {activeTab === "checkins" && (
        <CheckInsPage
          members={members}
          checkIns={checkIns}
          onCheckIn={handleCheckIn}
        />
      )}

      {activeTab === "team" && <TeamHubPage />}

      {/* Modals & Drawers */}
      <MemberModal
        open={memberModalOpen}
        onClose={() => {
          setMemberModalOpen(false);
          setEditingMember(null);
        }}
        member={editingMember}
        plans={plans}
        trainers={trainers}
        onSave={handleSaveMember}
      />

      <AssignPlanModal
        open={Boolean(assigningMember)}
        onClose={() => setAssigningMember(null)}
        member={assigningMember}
        plans={plans}
        onAssign={handleAssignPlan}
        onCancelCurrent={handleCancelPlan}
      />

      <MemberDrawer
        member={selectedMember}
        onClose={() => setSelectedMember(null)}
        onCheckIn={handleCheckIn}
        onAssignPlan={(m) => setAssigningMember(m)}
        onCancelPlan={handleCancelPlan}
        onEdit={(m) => {
          setEditingMember(m);
          setMemberModalOpen(true);
        }}
        onDelete={handleDeleteMember}
      />

      <PlanModal
        open={planModalOpen}
        onClose={() => {
          setPlanModalOpen(false);
          setEditingPlan(null);
        }}
        plan={editingPlan}
        onSave={handleSavePlan}
      />
    </Layout>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <WorkspaceApp />
      </AuthProvider>
    </ToastProvider>
  );
}
