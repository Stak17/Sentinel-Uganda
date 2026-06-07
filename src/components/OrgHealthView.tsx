import React from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  Truck, 
  Users, 
  AlertOctagon, 
  DollarSign, 
  Zap, 
  Gauge, 
  TrafficCone,
  FlameKindling
} from "lucide-react";
import { DashboardStats, NationalKPI } from "../types";

interface OrgHealthViewProps {
  stats: DashboardStats;
  nationalKPIs: NationalKPI;
  unresolvedAlertCount: number;
  triggerTab: (tab: string) => void;
}

export default function OrgHealthView({ stats, nationalKPIs, unresolvedAlertCount, triggerTab }: OrgHealthViewProps) {
  return (
    <div className="space-y-6" id="org-health-root">
      {/* Upper Grid: CEO Action Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Revenue Card */}
        <div 
          id="stat-revenue"
          className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl flex flex-col justify-between transition-all hover:border-emerald-500/50"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-neutral-400 font-medium text-sm">Revenue Today</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-mono font-bold text-white tracking-tight">
              {stats.revenueToday.toLocaleString()} <span className="text-xs text-neutral-400">UGX</span>
            </h3>
            <p className="text-xs text-emerald-400 mt-2 flex items-center gap-1">
              <span>+18.4%</span> vs last Sunday
            </p>
          </div>
        </div>

        {/* Expenses Card */}
        <div 
          id="stat-expenses"
          className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl flex flex-col justify-between transition-all hover:border-rose-500/50"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-neutral-400 font-medium text-sm">Expenses Today</span>
            <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-mono font-bold text-white tracking-tight">
              {stats.expensesToday.toLocaleString()} <span className="text-xs text-neutral-400">UGX</span>
            </h3>
            <p className="text-xs text-neutral-400 mt-2">
              Fuel, parts & local depot stipends
            </p>
          </div>
        </div>

        {/* Active Vehicles Card */}
        <div 
          id="stat-fleet"
          onClick={() => triggerTab("fleet")}
          className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl flex flex-col justify-between transition-all hover:border-teal-500/50 cursor-pointer"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-neutral-400 font-medium text-sm">Fleet Status</span>
            <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400">
              <Truck className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-mono font-bold text-white tracking-tight">
              {stats.activeVehicles} / 4 <span className="text-xs text-neutral-400">Vehicles Active</span>
            </h3>
            <p className="text-xs text-amber-400 mt-2 flex items-center gap-1">
              <AlertOctagon className="w-3.5 h-3.5" /> 2 fuel anomalies marked
            </p>
          </div>
        </div>

        {/* Leakage Alarm Alert Tracker */}
        <div 
          id="stat-leaks"
          onClick={() => triggerTab("leaks")}
          className={`p-5 rounded-2xl border flex flex-col justify-between transition-all cursor-pointer ${
            unresolvedAlertCount > 0 
              ? "bg-rose-950/20 border-rose-900/50 hover:border-rose-500" 
              : "bg-neutral-900 border-neutral-800 hover:border-emerald-500/50"
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-neutral-400 font-medium text-sm">Corruption/Leakage Alarms</span>
            <div className={`p-2 rounded-lg ${unresolvedAlertCount > 0 ? "bg-rose-500/20 text-rose-400 animate-pulse" : "bg-neutral-800 text-neutral-400"}`}>
              <AlertOctagon className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-mono font-bold text-white tracking-tight">
              {unresolvedAlertCount} <span className="text-xs text-neutral-400">Pending Alarms</span>
            </h3>
            <p className={`text-xs mt-2 ${unresolvedAlertCount > 0 ? "text-rose-400 font-semibold" : "text-emerald-400"}`}>
              {unresolvedAlertCount > 0 ? "⚠️ Duplicate payments & ghost files found" : "Cleared or resolved"}
            </p>
          </div>
        </div>
      </div>

      {/* Center Layout: Operational Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Core Quick Diagnostic Status Indicators */}
        <div className="lg:col-span-2 bg-neutral-900 border border-neutral-800 rounded-2xl p-6 space-y-6">
          <div className="flex justify-between items-center">
            <h4 className="text-base font-semibold text-white">Ugandan Organizational Diagnostics Summary</h4>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-neutral-800 text-neutral-300">
              Live Feed
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 flex items-start gap-3">
              <div className="p-2 rounded-lg bg-orange-500/10 text-orange-400">
                <Zap className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <span className="text-xs text-neutral-400 block font-medium">Core Asset Vulnerabilities</span>
                <p className="text-sm font-semibold text-white">2 Assets Vulnerable</p>
                <p className="text-xs text-amber-500">
                  Gulu cooling unit compressor critical risk (3 days to fail). Nakasero main generator load warning.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 flex items-start gap-3">
              <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400">
                <Users className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <span className="text-xs text-neutral-400 block font-medium">HR Intelligence KPI</span>
                <p className="text-sm font-semibold text-white">{stats.staffAttendancePercentage}% Avg Attendance Rate</p>
                <span className="text-xs text-neutral-500">
                  Admin checking lag. High turnover risk flagged for Jinja staff Supervisor.
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 p-4 rounded-xl bg-amber-950/20 border border-amber-900/40 text-amber-300 text-xs leading-relaxed space-y-2">
            <p className="font-semibold flex items-center gap-1">
              💡 Immediate Action Recommended:
            </p>
            <ul className="list-disc pl-4 space-y-1">
              <li>Deploy service technician to Gulu depot before the refrigeration units fail, risking food goods spoilage.</li>
              <li>Audit Fuso truck <span className="font-mono bg-amber-950/40 px-1 py-0.5 rounded text-white">UBE 550M</span> driver logs regarding unusual fuel offloads at Masaka.</li>
              <li>De-register ghost worker payroll entries detected on the Gulu storekeep ledger to save 1,900,000 UGX monthly.</li>
            </ul>
          </div>
        </div>

        {/* Feature 7: National Intelligence Layer */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 space-y-6 flex flex-col justify-between">
          <div className="space-y-2">
            <h4 className="text-base font-semibold text-white flex items-center gap-2">
              <Gauge className="w-5 h-5 text-emerald-400" />
              National Intelligence Layer
            </h4>
            <p className="text-xs text-neutral-400">
              Anonymous, real-time aggregated insights from Ugandan freight channels, commodities, and urban corridors.
            </p>
          </div>

          <div className="space-y-4 py-4 border-y border-neutral-800">
            {/* Diesel & Petrol pricing with fuel context */}
            <div className="flex justify-between items-center text-xs">
              <span className="text-neutral-400 flex items-center gap-1">
                <FlameKindling className="w-3.5 h-3.5 text-orange-400" />
                Aggregated Diesel (Kampala Central)
              </span>
              <span className="font-mono text-white font-semibold">
                {nationalKPIs.dieselPrice.toLocaleString()} UGX / L
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-neutral-400 flex items-center gap-1">
                <FlameKindling className="w-3.5 h-3.5 text-amber-400" />
                Aggregated Petrol (Kampala Central)
              </span>
              <span className="font-mono text-white font-semibold">
                {nationalKPIs.petrolPrice.toLocaleString()} UGX / L
              </span>
            </div>

            {/* Traffic jam index */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-400 flex items-center gap-1">
                  <TrafficCone className="w-3.5 h-3.5 text-rose-400" />
                  Kampala Jam Level (Wandegeya / Jinja Rd)
                </span>
                <span className="font-mono text-rose-400 font-semibold">{nationalKPIs.kampalaJamIndex}% (Extreme)</span>
              </div>
              <div className="w-full bg-neutral-950 rounded-full h-1.5">
                <div 
                  className="bg-rose-500 h-1.5 rounded-full" 
                  style={{ width: `${nationalKPIs.kampalaJamIndex}%` }}
                ></div>
              </div>
            </div>

            {/* Business Confidence */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-400 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-teal-400" />
                  Business Confidence Index (UBoS data)
                </span>
                <span className="font-mono text-teal-400 font-semibold">{nationalKPIs.businessConfidenceIndex} pts</span>
              </div>
              <div className="w-full bg-neutral-950 rounded-full h-1.5">
                <div 
                  className="bg-teal-500 h-1.5 rounded-full" 
                  style={{ width: `${nationalKPIs.businessConfidenceIndex}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-neutral-500 leading-snug">
            Aggregated tracking updates every hour. Data fetched from Kampala bypass logistics sensors, wholesale SACCO registers, and UMEME telemetry logs.
          </div>
        </div>
      </div>
    </div>
  );
}
