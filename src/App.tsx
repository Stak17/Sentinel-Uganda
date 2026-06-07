import React, { useState, useEffect } from "react";
import { 
  Building2, 
  Bot, 
  Users, 
  Truck, 
  Settings, 
  ShieldAlert, 
  AlertCircle, 
  Sparkles, 
  Activity, 
  Clock, 
  Compass, 
  ChevronRight, 
  Wifi, 
  TrendingUp,
  Receipt,
  FileText,
  User
} from "lucide-react";

import { 
  FinancialTransaction, 
  Employee, 
  FleetVehicle, 
  Asset, 
  IncidentReport, 
  LeakageAlert, 
  NationalKPI,
  DashboardStats,
  UserProfile,
  CustomZone
} from "./types";

import { computeDashboardStats } from "./data";
import OrgHealthView from "./components/OrgHealthView";
import AIChatView from "./components/AIChatView";
import EmployeeIntelView from "./components/EmployeeIntelView";
import FleetMonitoringView from "./components/FleetMonitoringView";
import AssetMonitoringView from "./components/AssetMonitoringView";
import CorruptionLeakageView from "./components/CorruptionLeakageView";
import IncidentReportingView from "./components/IncidentReportingView";
import UserProfileView from "./components/UserProfileView";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("health");
  
  // State synchronized with backend APIs
  const [transactions, setTransactions] = useState<FinancialTransaction[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [fleetVehicles, setFleetVehicles] = useState<FleetVehicle[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [incidents, setIncidents] = useState<IncidentReport[]>([]);
  const [leakageAlerts, setLeakageAlerts] = useState<LeakageAlert[]>([]);
  const [nationalKPIs, setNationalKPIs] = useState<NationalKPI | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [zones, setZones] = useState<CustomZone[]>([]);
  const [profile, setProfile] = useState<UserProfile>({
    fullName: "Ssembugu Moses",
    role: "Regional Logistics Manager",
    branch: "Kampala",
    phone: "+256 702 123456",
    email: "travourstak22@gmail.com",
    fuelAlertThreshold: 30,
    incidentAlertSeverity: "High",
    slackWebhookEnabled: true,
    smsAlertsEnabled: true,
  });
  
  const [loading, setLoading] = useState<boolean>(true);
  const [errorSync, setErrorSync] = useState<boolean>(false);

  // Fetch full organization info on component load and when updates occur
  const fetchOrgInfo = async () => {
    try {
      const response = await fetch("/api/org-info");
      if (!response.ok) {
        throw new Error("Local sync response failed");
      }
      const data = await response.json();
      setTransactions(data.transactions);
      setEmployees(data.employees);
      setFleetVehicles(data.fleetVehicles);
      setAssets(data.assets);
      setIncidents(data.incidents);
      setLeakageAlerts(data.leakageAlerts);
      setNationalKPIs(data.nationalKPIs);
      setStats(data.stats);
      setZones(data.zones || []);
      if (data.profile) {
        setProfile(data.profile);
      }
      setErrorSync(false);
    } catch (err) {
      console.error("Failed to sync backend state. Loading fallback data.", err);
      setErrorSync(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrgInfo();
  }, []);

  // Dispatch a new incident report through the real post endpoint
  const handleSubmitIncident = async (newIncidentData: Omit<IncidentReport, "id" | "date" | "status">) => {
    try {
      const response = await fetch("/api/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newIncidentData)
      });
      if (!response.ok) {
        throw new Error("Failed to post incident");
      }
      // Re-sync all state to show the newest incident and potential corresponding leak alarms immediately
      await fetchOrgInfo();
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // Audit and resolve a fraud leakage alarm
  const handleResolveAlert = async (id: string) => {
    try {
      const response = await fetch("/api/leakage-resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, targetStatus: "Resolved" })
      });
      if (!response.ok) {
        throw new Error("Failed to resolve leak alert");
      }
      // Re-sync state to immediately recalculate stats, transactions, and available employee details
      await fetchOrgInfo();
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // Perform preventive maintenance simulation reset
  const handleTriggerMaintenance = async (assetId: string) => {
    // We already simulation reset inside the component's state, let's also trigger an HQ sync alert!
    console.log("HQ dispatch calibrator assigned to asset ID:", assetId);
  };

  // Roadside dispatch team mock feedback
  const handleDispatchRoadsideTeam = async (regNo: string) => {
    try {
      const response = await fetch("/api/fleet-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ regNo })
      });
      if (!response.ok) {
        throw new Error("Failed to dispatch fuel audit");
      }
      // Re-sync all state to show updated fuel parameters and resolved alerts immediately
      await fetchOrgInfo();
    } catch (err) {
      console.error(err);
    }
  };

  // Sync profile settings changes with the server
  const handleSaveProfile = async (updated: UserProfile) => {
    try {
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (!response.ok) {
        throw new Error("Failed to post profile settings");
      }
      const data = await response.json();
      if (data.success && data.profile) {
        setProfile(data.profile);
      }
    } catch (err) {
      console.error("Failed to save profile on backend:", err);
      // Fallback update in case of sync issues
      setProfile(updated);
    }
  };

  const pendingAlarmsCount = leakageAlerts.filter(a => a.status !== "Resolved").length;
  const unresolvedIncidentsCount = incidents.filter(i => i.status !== "Resolved").length;

  return (
    <div className="w-full h-screen bg-[#020617] text-slate-200 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-white overflow-hidden" id="sentinel-app-shell">
      
      {/* Top Header Navigation Panel */}
      <header className="h-16 shrink-0 border-b border-slate-800/80 flex items-center justify-between px-6 bg-slate-900/40 backdrop-blur-md z-50">
        <div className="flex items-center space-x-3.5">
          {/* Logo symbol with pulsing cyan aura */}
          <div className="w-9 h-9 bg-cyan-500 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.4)] transition-transform hover:rotate-6 duration-300">
            <Building2 className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-white flex items-center gap-1">
              SENTINEL <span className="text-cyan-400">UGANDA</span>
            </h1>
            <p className="text-[10px] text-slate-500 font-mono tracking-wider">Simba Wholesale Operations Hub</p>
          </div>
        </div>

        {/* Central dynamic real-time status indices */}
        <div className="flex space-x-4 items-center">
          <div className="hidden md:flex space-x-6 items-center">
            {stats && (
              <>
                <div className="text-right">
                  <div className="text-[9px] text-slate-500 uppercase tracking-widest font-mono">Real-Time Revenue Today</div>
                  <div className="text-cyan-400 font-mono text-sm font-bold tracking-tight">
                    UGX {stats.revenueToday.toLocaleString()}
                  </div>
                </div>
                <div className="h-6 w-[1px] bg-slate-800"></div>
                <div className="text-right">
                  <div className="text-[9px] text-slate-500 uppercase tracking-widest font-mono">Today's Expenses</div>
                  <div className="text-slate-300 font-mono text-sm font-bold">
                    UGX {stats.expensesToday.toLocaleString()}
                  </div>
                </div>
                <div className="h-6 w-[1px] bg-slate-800"></div>
              </>
            )}

            {/* AI Connectivity pill with live aura index */}
            <div className="flex items-center space-x-2 bg-slate-800/40 px-3 py-1.5 rounded-full border border-slate-700/60 shadow-lg">
              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,211,238,0.8)]"></div>
              <span className="text-[10px] font-mono tracking-wide text-cyan-400 font-bold uppercase">AI LAYER ON</span>
            </div>
          </div>

          {/* Dynamic Manager Session Avatar Pin */}
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className="flex items-center space-x-2 bg-slate-800/40 hover:bg-slate-800/80 border border-slate-700/60 px-3.5 py-1.5 rounded-full cursor-pointer hover:border-cyan-500/45 hover:shadow-[0_0_12px_rgba(6,182,212,0.15)] transition-all duration-300"
            id="header-manager-avatar"
            title="Configure manager notifications & alert policy"
          >
            <div className="w-5.5 h-5.5 rounded-full bg-cyan-400 text-slate-950 flex items-center justify-center font-bold text-[10px] uppercase shadow-[0_0_8px_rgba(34,211,238,0.4)] shrink-0">
              {profile.fullName ? profile.fullName.trim().charAt(0) : "S"}
            </div>
            <div className="text-left select-none max-w-[130px] hidden sm:block">
              <div className="text-[9px] font-black text-white font-mono leading-none truncate">{profile.fullName}</div>
              <div className="text-[7.5px] text-cyan-400 uppercase font-mono leading-none tracking-tight truncate mt-0.5">{profile.branch} HUB</div>
            </div>
          </button>
        </div>
      </header>

      {/* Main Container Sandbox */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* Left Side Navigation Rail */}
        <aside className="w-full md:w-20 md:h-full shrink-0 md:border-r border-b md:border-b-0 border-slate-800 flex md:flex-col items-center py-3 md:py-6 justify-around md:justify-start md:space-y-8 bg-slate-950/80 z-45">
          <button 
            type="button"
            id="nav-health-btn"
            onClick={() => setActiveTab("health")}
            title="Overview Health"
            className={`p-3 rounded-2xl cursor-pointer transition ${
              activeTab === "health" 
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-800/40 shadow-inner" 
                : "text-slate-500 hover:text-slate-300 hover:bg-slate-900/40"
            }`}
          >
            <Building2 className="w-5 h-5" />
          </button>

          <button 
            type="button"
            id="nav-chat-btn"
            onClick={() => setActiveTab("chat")}
            title="AI Executive Advisor"
            className={`p-3 rounded-2xl cursor-pointer transition ${
              activeTab === "chat" 
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-800/40 shadow-inner" 
                : "text-slate-500 hover:text-slate-300 hover:bg-slate-900/40"
            }`}
          >
            <Bot className="w-5 h-5" />
          </button>

          <button 
            type="button"
            id="nav-employee-btn"
            onClick={() => setActiveTab("employee")}
            title="Employee Intelligence"
            className={`p-3 rounded-2xl cursor-pointer transition ${
              activeTab === "employee" 
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-800/40 shadow-inner" 
                : "text-slate-500 hover:text-slate-300 hover:bg-slate-900/40"
            }`}
          >
            <Users className="w-5 h-5" />
          </button>

          <button 
            type="button"
            id="nav-fleet-btn"
            onClick={() => setActiveTab("fleet")}
            title="Fleet Telemetry"
            className={`p-3 rounded-2xl cursor-pointer transition ${
              activeTab === "fleet" 
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-800/40 shadow-inner" 
                : "text-slate-500 hover:text-slate-300 hover:bg-slate-900/40"
            }`}
          >
            <Truck className="w-5 h-5" />
          </button>

          <button 
            type="button"
            id="nav-assets-btn"
            onClick={() => setActiveTab("assets")}
            title="Core Asset Monitors"
            className={`p-3 rounded-2xl cursor-pointer transition ${
              activeTab === "assets" 
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-800/40 shadow-inner" 
                : "text-slate-500 hover:text-slate-300 hover:bg-slate-900/40"
            }`}
          >
            <Settings className="w-5 h-5" />
          </button>

          <button 
            type="button"
            id="nav-leaks-btn"
            onClick={() => setActiveTab("leaks")}
            title="Corruption Leakages"
            className={`p-3 rounded-2xl cursor-pointer relative transition ${
              activeTab === "leaks" 
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-800/40 shadow-inner" 
                : "text-slate-500 hover:text-slate-300 hover:bg-slate-900/40"
            }`}
          >
            <ShieldAlert className="w-5 h-5" />
            {pendingAlarmsCount > 0 && (
              <span className="absolute top-1 ml-4 right-1 bg-rose-600 text-white font-mono text-[8px] font-bold h-4 w-4 rounded-full flex items-center justify-center animate-pulse border border-slate-950">
                {pendingAlarmsCount}
              </span>
            )}
          </button>

          <button 
            type="button"
            id="nav-incidents-btn"
            onClick={() => setActiveTab("incidents")}
            title="Smart Incident Logging"
            className={`p-3 rounded-2xl cursor-pointer relative transition ${
              activeTab === "incidents" 
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-800/40 shadow-inner" 
                : "text-slate-500 hover:text-slate-300 hover:bg-slate-900/40"
            }`}
          >
            <FileText className="w-5 h-5" />
            {unresolvedIncidentsCount > 0 && (
              <span className="absolute top-1 ml-4 right-1 bg-amber-500 text-slate-950 font-mono text-[8px] font-extrabold h-4 w-4 rounded-full flex items-center justify-center border border-slate-950">
                {unresolvedIncidentsCount}
              </span>
            )}
          </button>

          <button 
            type="button"
            id="nav-profile-btn"
            onClick={() => setActiveTab("profile")}
            title="Manager Preferences & Notifications"
            className={`p-3 rounded-2xl cursor-pointer relative transition ${
              activeTab === "profile" 
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-800/40 shadow-inner" 
                : "text-slate-500 hover:text-slate-300 hover:bg-slate-900/40"
            }`}
          >
            <User className="w-5 h-5" />
          </button>
        </aside>

        {/* Dynamic Display workspace */}
        <main className="flex-1 p-4 md:p-6 overflow-y-auto bg-slate-950">
          
          {/* Header Title Section reflecting the screen navigation */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-900">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono font-medium text-slate-500 uppercase tracking-widest">
                <span>SIMBA WHOLESALE</span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-cyan-400 tracking-normal font-sans font-semibold">
                  {activeTab === "health" && "Real-Time Health & National Intel"}
                  {activeTab === "chat" && "Executive AI Assistant AI Node"}
                  {activeTab === "employee" && "Staff Resignation Forecasting & Rosters"}
                  {activeTab === "fleet" && "Freight Trackers & Fuel Siphoning Detection"}
                  {activeTab === "assets" && "Backup Generator & Refrigeration Monitors"}
                  {activeTab === "leaks" && "Anti-Corruption & Ledger Duplications Panel"}
                  {activeTab === "incidents" && "Smart Incident Logger & Alert Feeds"}
                  {activeTab === "profile" && "Manager Profile & Alert Preferences"}
                </span>
              </div>
              <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">
                {activeTab === "health" && "Simba General Health Dashboard"}
                {activeTab === "chat" && "Sentinel Intelligence Advisor"}
                {activeTab === "employee" && "Workforce Intelligence & Risk Metrics"}
                {activeTab === "fleet" && "Real-time Vehicle Fuel Telemetry"}
                {activeTab === "assets" && "Predictive IoT Asset Vulnerabilities"}
                {activeTab === "leaks" && "Corruption & Transaction Audit Alarms"}
                {activeTab === "incidents" && "Regional Smart Emergency Reporting"}
                {activeTab === "profile" && "Manager Profile & Notification Matrix"}
              </h2>
            </div>

            {/* Simulated Live System Updates banner */}
            <div className="flex items-center gap-2 text-xs font-mono bg-slate-900/60 px-3.5 py-1.5 rounded-xl border border-slate-800">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-slate-300">Sync: <strong className="text-white">June 7, 2026</strong></span>
            </div>
          </div>

          {/* Tab Screen Core Ingress routing */}
          {loading ? (
            <div className="p-12 text-center text-slate-500 font-mono text-xs flex flex-col justify-center items-center gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin"></div>
              <span>Connecting with Nakasero HQ servers...</span>
            </div>
          ) : (
            <div className="transition-all duration-300">
              
              {activeTab === "health" && stats && nationalKPIs && (
                <OrgHealthView 
                  stats={stats} 
                  nationalKPIs={nationalKPIs} 
                  unresolvedAlertCount={pendingAlarmsCount} 
                  triggerTab={(tab) => setActiveTab(tab)} 
                />
              )}

              {activeTab === "chat" && (
                <AIChatView />
              )}

              {activeTab === "employee" && (
                <EmployeeIntelView employees={employees} />
              )}

              {activeTab === "fleet" && (
                <FleetMonitoringView 
                  vehicles={fleetVehicles} 
                  incidents={incidents}
                  profile={profile}
                  zones={zones}
                  onRefresh={fetchOrgInfo}
                  onDispatchAudit={handleDispatchRoadsideTeam} 
                />
              )}

              {activeTab === "assets" && (
                <AssetMonitoringView 
                  assets={assets} 
                  onTriggerMaintenance={handleTriggerMaintenance} 
                />
              )}

              {activeTab === "leaks" && (
                <CorruptionLeakageView 
                  alerts={leakageAlerts} 
                  onResolveAlert={handleResolveAlert} 
                />
              )}

              {activeTab === "incidents" && (
                <IncidentReportingView 
                  incidents={incidents} 
                  onSubmitIncident={handleSubmitIncident} 
                />
              )}

              {activeTab === "profile" && (
                <UserProfileView 
                  profile={profile} 
                  onSaveProfile={handleSaveProfile} 
                />
              )}

            </div>
          )}
        </main>
      </div>

      {/* Footer status bar layout from the design specification */}
      <footer className="h-9 bg-slate-900 border-t border-slate-800 px-6 flex flex-col sm:flex-row items-center justify-between text-[10px] text-slate-500 font-mono gap-1">
        <div className="flex space-x-4">
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> CORE OPS: OPTIMAL</span>
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span> SECURE-TUNNEL: SSL 256</span>
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> DB STORAGE: SYNCED</span>
        </div>
        <div className="text-slate-400 uppercase tracking-widest text-[9px]">
          Sentinel Intelligence Engine v2.4.0 • Cluster Coordinate: Kampala Central HQ
        </div>
      </footer>
    </div>
  );
}
