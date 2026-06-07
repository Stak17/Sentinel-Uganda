import React, { useState } from "react";
import { 
  ShieldAlert, 
  Trash2, 
  CheckCircle, 
  UserMinus, 
  Sparkles, 
  Receipt, 
  AlertCircle,
  HelpCircle,
  Loader
} from "lucide-react";
import { LeakageAlert } from "../types";

interface CorruptionLeakageViewProps {
  alerts: LeakageAlert[];
  onResolveAlert: (id: string) => Promise<void>;
}

export default function CorruptionLeakageView({ alerts, onResolveAlert }: CorruptionLeakageViewProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleResolve = async (id: string, detail: string) => {
    setLoadingId(id);
    setSuccessMsg(null);
    try {
      await onResolveAlert(id);
      setSuccessMsg(`Action executed successfully: Modified corporate ledger regarding "${detail}" and synced balances.`);
      setTimeout(() => setSuccessMsg(null), 5000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingId(null);
    }
  };

  const activeAlarms = alerts.filter(a => a.status !== "Resolved");
  const resolvedAlarms = alerts.filter(a => a.status === "Resolved");

  return (
    <div className="space-y-6" id="corruption-leakage-root">
      {/* Overview Alerts Strip */}
      <div className="bg-slate-900/40 rounded-2xl border border-slate-800 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <ShieldAlert className="text-red-500 w-5 h-5 animate-pulse" />
            AI Corruption & Excess Leakage Detection Core
          </h4>
          <p className="text-[11px] text-slate-400">
            Real-time heuristic scans on financial vouchers, payroll indices, and fuel telemetric tracking
          </p>
        </div>
        <div className="flex gap-4 font-mono text-center">
          <div className="px-3 py-1.5 bg-red-950/20 border border-red-900/40 rounded-xl text-xs text-red-400 font-bold">
            🚨 {activeAlarms.length} Critical Alarms
          </div>
          <div className="px-3 py-1.5 bg-emerald-950/20 border border-emerald-900/40 rounded-xl text-xs text-emerald-400 font-bold">
            ✅ {resolvedAlarms.length} Audited Cases
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-950/20 border border-emerald-900/50 rounded-xl p-4 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Grid of Anomalies */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Active Alarms List (Span 8) */}
        <div className="lg:col-span-8 space-y-4">
          <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Pending System Discrepancies</h5>
          
          {activeAlarms.length === 0 ? (
            <div className="p-12 text-center bg-slate-900/10 border border-slate-800 rounded-2xl text-slate-400 font-mono text-xs">
              🎉 Excellent! No pending corruption, duplicate invoices, or ghost employees identified in Simba Logistics registers.
            </div>
          ) : (
            <div className="space-y-4">
              {activeAlarms.map((alert) => {
                let alertColor = "border-red-900/50 bg-red-950/5";
                let badgeStyle = "bg-red-500/10 text-red-400 border border-red-900/40";
                if (alert.severity === "Medium") {
                  alertColor = "border-amber-950/80 bg-amber-950/5";
                  badgeStyle = "bg-amber-500/10 text-amber-400 border border-amber-900/40";
                }

                return (
                  <div 
                    key={alert.id}
                    id={`leak-card-${alert.id}`}
                    className={`p-5 rounded-2xl border transition-all hover:border-slate-700 flex flex-col md:flex-row justify-between items-start gap-4 ${alertColor}`}
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${badgeStyle}`}>
                          {alert.type}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      
                      <h6 className="font-bold text-white text-xs md:text-sm">{alert.title}</h6>
                      <p className="text-xs text-slate-400 leading-relaxed">{alert.description}</p>
                    </div>

                    <div className="shrink-0 pt-1">
                      <button
                        type="button"
                        id={`resolve-alert-btn-${alert.id}`}
                        onClick={() => handleResolve(alert.id, alert.title)}
                        disabled={loadingId === alert.id}
                        className="bg-slate-950 hover:bg-emerald-950/30 border border-slate-800 hover:border-emerald-500/50 text-white hover:text-emerald-300 font-bold text-xs py-2 px-4 rounded-xl flex items-center gap-2 cursor-pointer transition disabled:opacity-50"
                      >
                        {loadingId === alert.id ? (
                          <>
                            <Loader className="w-3.5 h-3.5 animate-spin" />
                            <span>Processing...</span>
                          </>
                        ) : (
                          <>
                            {alert.type.includes("Ghost") ? <UserMinus className="w-4 h-4 text-rose-400" /> : <Receipt className="w-4 h-4 text-emerald-400" />}
                            <span>
                              {alert.type.includes("Ghost") ? "Lock Payroll/De-register Staff" : "Dismiss Duplicate / Refund"}
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Recently Audited Database Cases */}
          {resolvedAlarms.length > 0 && (
            <div className="space-y-3 pt-4">
              <h5 className="text-xs font-bold text-slate-500 uppercase tracking-widest font-mono">Ledger Corrected Archive</h5>
              <div className="space-y-2">
                {resolvedAlarms.map((alert) => (
                  <div 
                    key={alert.id}
                    className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl flex items-center justify-between text-xs text-slate-400"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span className="font-mono text-slate-300 truncate max-w-md">{alert.title}</span>
                    </div>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 rounded-full font-mono font-medium">
                      Audited & Resolved
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action guidelines (Span 4) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-900/40 rounded-2xl border border-slate-800 p-5 space-y-4">
            <h5 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1.5 font-mono">
              <Sparkles className="text-amber-400 w-4 h-4" />
              What is Corruption Leakage?
            </h5>
            <p className="text-xs text-slate-400 leading-relaxed">
              In Ugandan business structures, leakages routinely consume 10-15% of annual profits. Standard ERPs only trace transactions.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              Sentinel integrates telemetry logs (e.g. diesel offloading delays) and payroll systems to identify ghost registries or invoice duplicates before payments are sent.
            </p>

            <div className="p-3 bg-slate-950 rounded-xl text-[11px] text-slate-300 space-y-1">
              <strong className="text-white block font-mono">🧠 AI Audit Log explanation:</strong>
              <p>Dismissing a voucher here directly offsets the excess amount in today's expenses back to safe levels in-memory, simulating a real operational refund.</p>
            </div>
          </div>

          <div className="bg-slate-900/40 rounded-2xl border border-slate-800 p-5 space-y-3">
            <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">Ledger Safety Level</h5>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">Security Encrypted</span>
              <span className="text-emerald-400 font-semibold font-mono">SHA-256 ACTIVE</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">Audit Checksum</span>
              <span className="text-slate-300 font-mono">OK-1729B</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
