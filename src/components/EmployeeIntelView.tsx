import React from "react";
import { Users, AlertTriangle, CheckCircle, TrendingDown, Clock, Award } from "lucide-react";
import { Employee } from "../types";

interface EmployeeIntelViewProps {
  employees: Employee[];
}

export default function EmployeeIntelView({ employees }: EmployeeIntelViewProps) {
  const highRiskEmployees = employees.filter(e => e.resignationRisk >= 50);

  return (
    <div className="space-y-6" id="emp-intel-root">
      {/* Risk Alert Section */}
      {highRiskEmployees.length > 0 && (
        <div id="hr-alerts" className="bg-amber-950/20 border border-amber-900/50 rounded-2xl p-4 md:p-5 flex gap-4 items-start text-amber-200">
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 shrink-0">
            <AlertTriangle className="w-5 h-5 animate-pulse" />
          </div>
          <div className="space-y-1.5 flex-1">
            <h4 className="font-semibold text-sm text-amber-300">Staff Attrition Risk Forecast AI Alert</h4>
            <div className="text-xs leading-relaxed text-amber-400 space-y-1">
              {highRiskEmployees.map((e) => (
                <p key={e.id}>
                  🔹 <strong>{e.name}</strong> ({e.role}, {e.branch} depot) has an AI-calculated resignation probability of{" "}
                  <span className="text-white bg-amber-500/20 px-2 py-0.5 rounded-full font-mono font-bold">{e.resignationRisk}%</span> over the next 60 days. Risk factors: {e.resignationFactors.join(", ")}.
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Roster & Metrics Grid */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h4 className="text-base font-semibold text-white">Uganda Workforce Operational Roster</h4>
            <p className="text-xs text-neutral-400">Predicted turnover, daily attendance percentages, and productivity weights across trading depots</p>
          </div>
          <div className="flex gap-4">
            <div className="text-center px-4 py-2 bg-neutral-950 border border-neutral-800 rounded-xl">
              <span className="text-[10px] text-neutral-400 block font-medium">Headcount</span>
              <span className="text-lg font-mono font-bold text-white">{employees.length}</span>
            </div>
            <div className="text-center px-4 py-2 bg-neutral-950 border border-neutral-800 rounded-xl">
              <span className="text-[10px] text-neutral-400 block font-medium">Critical Risks</span>
              <span className="text-lg font-mono font-bold text-amber-400">{highRiskEmployees.length}</span>
            </div>
          </div>
        </div>

        {/* Desktop / Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-neutral-800 text-neutral-400 uppercase tracking-wider font-mono">
                <th className="pb-3 text-[10px]">Employee Name</th>
                <th className="pb-3 text-[10px]">Depot / Role</th>
                <th className="pb-3 text-[10px]">Attendance Rate</th>
                <th className="pb-3 text-[10px]">Productivity Rating</th>
                <th className="pb-3 text-[10px] text-center">Tasks</th>
                <th className="pb-3 text-[10px] text-right">Resignation Risk AI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60">
              {employees.map((emp) => {
                let riskColor = "text-emerald-400 bg-emerald-500/10";
                if (emp.resignationRisk >= 70) {
                  riskColor = "text-rose-400 bg-rose-500/10";
                } else if (emp.resignationRisk >= 30) {
                  riskColor = "text-amber-400 bg-amber-500/10";
                }

                return (
                  <tr key={emp.id} className="hover:bg-neutral-950/30 transition-colors" id={`emp-row-${emp.id}`}>
                    <td className="py-4">
                      <div className="font-semibold text-white">{emp.name}</div>
                      <div className="text-[10px] text-neutral-500">ID: {emp.id}</div>
                    </td>
                    <td className="py-4">
                      <div className="text-neutral-300">{emp.branch} Branch</div>
                      <div className="text-[10px] text-neutral-500">{emp.role}</div>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-neutral-950 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className={`h-full ${emp.attendanceRate > 80 ? "bg-emerald-500" : emp.attendanceRate > 50 ? "bg-amber-500" : "bg-rose-500"}`}
                            style={{ width: `${emp.attendanceRate}%` }}
                          />
                        </div>
                        <span className="font-mono text-neutral-200">{emp.attendanceRate}%</span>
                      </div>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-neutral-950 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className={`h-full ${emp.productivityRate > 80 ? "bg-teal-500" : emp.productivityRate > 50 ? "bg-amber-500" : "bg-rose-500"}`}
                            style={{ width: `${emp.productivityRate}%` }}
                          />
                        </div>
                        <span className="font-mono text-neutral-200">{emp.productivityRate}%</span>
                      </div>
                    </td>
                    <td className="py-4 text-center font-mono font-medium text-white">
                      {emp.tasksCompleted}
                    </td>
                    <td className="py-4 text-right">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold ${riskColor}`}>
                        {emp.resignationRisk}% Risk
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
