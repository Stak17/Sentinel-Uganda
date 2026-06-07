import React, { useState } from "react";
import { 
  Wrench, 
  Settings, 
  Activity, 
  Thermometer, 
  AlertTriangle, 
  CheckCircle, 
  RefreshCw,
  Cpu
} from "lucide-react";
import { Asset } from "../types";

interface AssetMonitoringViewProps {
  assets: Asset[];
  onTriggerMaintenance: (assetId: string) => void;
}

export default function AssetMonitoringView({ assets: initialAssets, onTriggerMaintenance }: AssetMonitoringViewProps) {
  // Let's hold active asset state to allow immediate fluid UI service resets
  const [assets, setAssets] = useState<Asset[]>(initialAssets);
  const [performingService, setPerformingService] = useState<Record<string, boolean>>({});

  const handleTuneUp = (assetId: string) => {
    setPerformingService(prev => ({ ...prev, [assetId]: true }));
    onTriggerMaintenance(assetId);

    // Simulate real-time calibration resetting hardware values
    setTimeout(() => {
      setAssets(prev => prev.map(a => {
        if (a.id === assetId) {
          return {
            ...a,
            status: "Active",
            healthScore: 98,
            predictedFailureDays: 180,
            telemetry: {
              ...a.telemetry,
              temperature: 42,
              vibration: "Normal"
            }
          };
        }
        return a;
      }));
      setPerformingService(prev => ({ ...prev, [assetId]: false }));
    }, 1500);
  };

  return (
    <div className="space-y-6" id="assets-monitoring-root">
      {/* Upper Alerts summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {assets.map((asset) => {
          const isVulnerable = asset.predictedFailureDays <= 14;
          const statusColors = 
            asset.status === "Needs Maintenance" || asset.predictedFailureDays <= 5
              ? "border-red-900/50 bg-red-950/10 text-red-400"
              : isVulnerable
                ? "border-amber-900/40 bg-amber-950/10 text-amber-400"
                : "border-slate-800 bg-slate-900/20 text-slate-300";

          return (
            <div 
              key={asset.id} 
              id={`asset-card-${asset.id}`}
              className={`p-5 rounded-2xl border flex flex-col justify-between transition-all hover:scale-[1.02] ${statusColors}`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] uppercase font-mono tracking-wider font-bold opacity-80">{asset.type}</span>
                <div className={`w-2 h-2 rounded-full ${
                  asset.status === "Active" && asset.predictedFailureDays > 14
                    ? "bg-emerald-500 animate-pulse"
                    : asset.predictedFailureDays <= 5
                      ? "bg-red-500 animate-ping"
                      : "bg-amber-500"
                }`}></div>
              </div>

              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white truncate">{asset.name}</h4>
                <p className="text-[10px] text-slate-400">Branch Location: {asset.branch}</p>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-800/10 flex justify-between items-end">
                <div>
                  <span className="text-[9px] text-slate-500 uppercase block font-mono">Predicted failure</span>
                  <span className={`text-sm font-mono font-bold ${
                    asset.predictedFailureDays <= 5 ? "text-red-400" : isVulnerable ? "text-amber-400" : "text-emerald-400"
                  }`}>
                    {asset.predictedFailureDays} Days Left
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[9px] text-slate-500 uppercase block font-mono">Health Score</span>
                  <span className="text-sm font-mono font-bold text-white">{asset.healthScore}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main interactive grid panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Assets Telemetry List (Left: Span 7) */}
        <div className="lg:col-span-7 bg-slate-900/40 rounded-2xl border border-slate-800 p-6 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Activity className="text-cyan-400 w-4.5 h-4.5" />
                Hardware Diagnostics & Predictive Degradation Index
              </h4>
              <p className="text-[11px] text-slate-400 font-mono">Real-time vibration analysis and cooling loads</p>
            </div>
            <button 
              onClick={() => {
                setAssets(initialAssets);
              }}
              title="Reset data indicators"
              className="p-1 px-2.5 rounded bg-slate-950 border border-slate-800 hover:border-slate-700 text-[10px] font-mono text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" /> Reset Status
            </button>
          </div>

          <div className="space-y-4">
            {assets.map((ast) => {
              const isDanger = ast.predictedFailureDays <= 12;
              return (
                <div 
                  key={ast.id}
                  className="bg-slate-950/40 border border-slate-800 p-4 rounded-xl space-y-4 hover:border-slate-700 transition"
                  id={`asset-inspect-${ast.id}`}
                >
                  <div className="flex flex-col md:flex-row justify-between md:items-center gap-2">
                    <div>
                      <span className="text-[9px] font-mono bg-slate-800 font-bold px-1.5 py-0.5 rounded text-cyan-400">
                        {ast.id}
                      </span>
                      <strong className="text-xs text-white ml-2">{ast.name}</strong>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        id={`perform-service-${ast.id}`}
                        onClick={() => handleTuneUp(ast.id)}
                        disabled={performingService[ast.id]}
                        className="bg-slate-900 border border-slate-800 hover:border-emerald-500/50 hover:bg-emerald-950/10 text-white font-medium text-[11px] py-1 px-3 rounded-lg flex items-center gap-1.5 cursor-pointer transition disabled:opacity-40"
                      >
                        <Wrench className="w-3 h-3 text-emerald-400" />
                        {performingService[ast.id] ? "Calibrating..." : "Execute Preventative Tune-Up"}
                      </button>
                    </div>
                  </div>

                  {/* Diagnostic status logs */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-[9px] text-slate-500 uppercase font-mono block">Branch Depot</span>
                      <span className="text-xs text-white font-semibold font-mono">{ast.branch}</span>
                    </div>

                    <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center">
                      <div>
                        <span className="text-[9px] text-slate-500 uppercase font-mono block">Temperature</span>
                        <span className="text-xs text-white font-mono font-semibold">
                          {ast.telemetry.temperature ? `${ast.telemetry.temperature}°C` : "N/A"}
                        </span>
                      </div>
                      {ast.telemetry.temperature && ast.telemetry.temperature > 80 && (
                        <Thermometer className="w-4 h-4 text-rose-400 animate-bounce" />
                      )}
                    </div>

                    <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-[9px] text-slate-500 uppercase font-mono block">Vibe Waves</span>
                      <span className={`text-xs font-mono font-semibold ${
                        ast.telemetry.vibration === "Critical" 
                          ? "text-red-400" 
                          : ast.telemetry.vibration === "High" 
                            ? "text-amber-400" 
                            : "text-emerald-400"
                      }`}>
                        {ast.telemetry.vibration || "Normal"}
                      </span>
                    </div>

                    <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-[9px] text-slate-500 uppercase font-mono block">Cum. Runtime</span>
                      <span className="text-xs text-white font-mono font-semibold">{ast.telemetry.runtimeHours} hrs</span>
                    </div>
                  </div>

                  {/* Linear wear indicator indicator */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-mono text-slate-500">
                      <span>Mechanical Wear Load</span>
                      <span className={isDanger ? "text-amber-400 font-bold" : "text-emerald-400"}>
                        {isDanger ? "High Strain Level" : "Optimal Bandwidth"}
                      </span>
                    </div>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${isDanger ? "bg-amber-500" : "bg-emerald-500"}`}
                        style={{ width: `${ast.healthScore}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Predictive failure engine parameters (Right: Span 5) */}
        <div className="lg:col-span-5 bg-slate-900/40 rounded-2xl border border-slate-800 p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Cpu className="w-4 h-4 text-emerald-400" />
              Depot Spoilage & Risk Forecasting
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Our vibration sensors monitor rotational deviation in the Gulu compressor refrigeration blocks to foresee component breakdowns before inventories spoil.
            </p>

            <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-900/40 space-y-3">
              <div className="flex gap-2 text-amber-300">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <h5 className="text-xs font-bold font-mono">Gulu Compressor Critical (3 days left)</h5>
              </div>
              <p className="text-[11px] text-amber-400/90 leading-relaxed">
                Refrigeration Compressor #AST02 telemetry reports high vibration waves and an average exhaust temperature of 24°C (Normal is 4°C). Spilage threshold estimates UGX 45M loss of wholesale beverage and confectionery stock.
              </p>
              <div className="p-2.5 bg-slate-950/80 rounded-lg text-[10px] text-slate-300 font-mono">
                ⚡ action order dispatch authorized to technician in Gulu Municipal Market area.
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-805 space-y-3 text-slate-300">
              <h5 className="text-xs font-bold font-mono text-white flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                Jinja Fiber Link Stabilized
              </h5>
              <p className="text-[11px] text-[11px] leading-relaxed">
                Core Router and optical switches stabilized with network wear rating under 4%. Downtime metric predicted at 0.0% for the upcoming weeks.
              </p>
            </div>
          </div>

          <div className="text-[10px] text-slate-500 font-mono mt-4 leading-snug">
            Predicted algorithms run with standard linear regression using historical runtime loads. Excludes sudden voltage fluctuation spikes by UMEME.
          </div>
        </div>
      </div>
    </div>
  );
}
