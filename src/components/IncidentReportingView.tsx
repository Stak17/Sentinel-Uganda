import React, { useState } from "react";
import { 
  PlusCircle, 
  AlertTriangle, 
  Clock, 
  MapPin, 
  CheckCircle,
  FileText,
  Loader2
} from "lucide-react";
import { IncidentReport } from "../types";

interface IncidentReportingViewProps {
  incidents: IncidentReport[];
  onSubmitIncident: (data: Omit<IncidentReport, "id" | "date" | "status">) => Promise<void>;
}

export default function IncidentReportingView({ incidents, onSubmitIncident }: IncidentReportingViewProps) {
  const [form, setForm] = useState({
    title: "",
    reporter: "",
    branch: "Kampala",
    category: "Equipment Failure" as const,
    description: "",
    severity: "Medium" as const
  });
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.reporter.trim() || !form.description.trim()) {
      alert("Please fill in all core reporting files.");
      return;
    }

    setSubmitting(true);
    setMsg(null);
    try {
      await onSubmitIncident(form);
      setMsg("✅ Smart operational incident logged successfully. Regional director alert dispatched.");
      setForm({
        title: "",
        reporter: "",
        branch: "Kampala",
        category: "Equipment Failure",
        description: "",
        severity: "Medium"
      });
      setTimeout(() => setMsg(null), 5000);
    } catch (err) {
      console.error(err);
      alert("Failed to report incident. Try checking connection.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="incident-reporting-root">
      {/* Smart Report Ingress Dispatcher Form (Left Column - Span 5) */}
      <div className="lg:col-span-5 bg-slate-900/40 rounded-2xl border border-slate-800 p-6 space-y-4">
        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <PlusCircle className="w-5 h-5 text-cyan-400" />
            File New Smart Incident Alert
          </h4>
          <p className="text-[11px] text-slate-400">Instantly broadcasts emergency alerts to executive dashboards</p>
        </div>

        {msg && (
          <div className="p-3 bg-emerald-950/20 border border-emerald-900/40 rounded-xl text-emerald-300 text-xs">
            {msg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-medium">
          {/* Reporter name */}
          <div className="space-y-1">
            <label className="text-slate-400 block font-mono uppercase text-[10px]">Reporter Profile Name</label>
            <input
              type="text"
              id="report-reporter"
              required
              value={form.reporter}
              onChange={(e) => setForm({ ...form, reporter: e.target.value })}
              placeholder="e.g. Ssemwanga Julius (Driver)"
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none transition"
            />
          </div>

          {/* Title input */}
          <div className="space-y-1">
            <label className="text-slate-400 block font-mono uppercase text-[10px]">Incident Brief Header</label>
            <input
              type="text"
              id="report-title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Sudden generator breakdown under peak load"
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none transition"
            />
          </div>

          {/* Selection grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-slate-400 block font-mono uppercase text-[10px]">Territory Depot</label>
              <select
                id="report-branch"
                value={form.branch}
                onChange={(e) => setForm({ ...form, branch: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-2 py-2 text-xs text-white focus:outline-none cursor-pointer"
              >
                <option value="Kampala">Kampala (HQ)</option>
                <option value="Gulu">Gulu (North)</option>
                <option value="Jinja">Jinja (East)</option>
                <option value="Mbarara">Mbarara (West)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-slate-400 block font-mono uppercase text-[10px]">Category Type</label>
              <select
                id="report-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-2 py-2 text-xs text-white focus:outline-none cursor-pointer"
              >
                <option value="Theft">Theft / Siphoning</option>
                <option value="Accident">Accident / Road block</option>
                <option value="Power Outage">UMEME Power Outage</option>
                <option value="Equipment Failure">Equipment Failure</option>
                <option value="Other">Other Issues</option>
              </select>
            </div>
          </div>

          {/* Severity rating */}
          <div className="space-y-1">
            <label className="text-slate-400 block font-mono uppercase text-[10px]">Calculated Severity Level</label>
            <div className="grid grid-cols-4 gap-2">
              {(["Low", "Medium", "High", "Critical"] as const).map((level) => {
                const isActive = form.severity === level;
                let activeStyle = "border-cyan-500 text-cyan-400 bg-cyan-950/25";
                if (level === "Critical") activeStyle = "border-red-500 text-red-500 bg-red-950/25";
                else if (level === "High") activeStyle = "border-orange-500 text-orange-400 bg-orange-950/25";
                else if (isActive) activeStyle = "border-amber-500 text-amber-500 bg-amber-950/25";

                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setForm({ ...form, severity: level })}
                    className={`p-2 border rounded-xl font-mono font-bold text-[10px] text-center uppercase tracking-wide cursor-pointer transition ${
                      isActive ? activeStyle : "border-slate-800 text-slate-500 bg-slate-950/35 hover:border-slate-700 hover:text-slate-300"
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Incident Description */}
          <div className="space-y-1">
            <label className="text-slate-400 block font-mono uppercase text-[10px]">Detailed Log Description</label>
            <textarea
              id="report-desc"
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Provide exact coordinates, vehicle reg indices, router surge details, or witness files..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl p-3 text-xs text-white placeholder-slate-650 focus:outline-none transition resize-none"
            />
          </div>

          <button
            type="submit"
            id="report-submit-btn"
            disabled={submitting}
            className="w-full bg-cyan-600 hover:bg-cyan-505 border border-cyan-500 hover:border-cyan-400 font-bold font-mono uppercase tracking-wider text-slate-950 py-3 rounded-xl transition flex justify-center items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                <span>Broadcasting Alert...</span>
              </>
            ) : (
              <span>Dispatch Regional Incident Alert</span>
            )}
          </button>
        </form>
      </div>

      {/* Reported Incidents Feed (Right Column - Span 7) */}
      <div className="lg:col-span-7 bg-slate-900/40 rounded-2xl border border-slate-800 p-6 space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-4.5 h-4.5 text-cyan-400" />
              Regional Alert Log Feed
            </h4>
            <p className="text-[11px] text-slate-400">Live feed of physical events submitted by Simba depot staff</p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-slate-950 border border-slate-800 text-slate-400">
            {incidents.length} Records
          </span>
        </div>

        {/* Incidents feed container */}
        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
          {incidents.length === 0 ? (
            <p className="text-center text-slate-500 font-mono py-8 text-xs">No recorded incidents on file today.</p>
          ) : (
            incidents.map((inc) => {
              let badgeColor = "text-emerald-400 bg-emerald-500/10";
              if (inc.severity === "Critical") badgeColor = "text-red-400 bg-red-500/10";
              else if (inc.severity === "High") badgeColor = "text-orange-400 bg-orange-500/10";
              else if (inc.severity === "Medium") badgeColor = "text-amber-400 bg-amber-500/10";

              return (
                <div 
                  key={inc.id}
                  id={`reported-feed-${inc.id}`}
                  className="p-4 bg-slate-950/40 border border-slate-850 hover:border-slate-800 rounded-xl space-y-3 transition"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[9px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-bold">
                          {inc.id}
                        </span>
                        <span className="text-xs font-semibold text-white">
                          {inc.category} at {inc.branch}
                        </span>
                      </div>
                      <h5 className="font-bold text-slate-200 text-xs mt-1">{inc.title}</h5>
                    </div>

                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wide shrink-0 ${badgeColor}`}>
                      {inc.severity}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {inc.description}
                  </p>

                  <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 pt-2 border-t border-slate-900">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-600" />
                      Rep: <strong className="text-slate-400">{inc.reporter}</strong>
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-600" />
                      {new Date(inc.date).toLocaleDateString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </span>
                    <span className={`px-2 py-0.5 rounded ${
                      inc.status === "Resolved" ? "text-emerald-400" : "text-amber-400"
                    }`}>
                      ● {inc.status}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
