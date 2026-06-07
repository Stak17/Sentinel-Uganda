import React, { useState, useEffect } from "react";
import { 
  User, 
  Mail, 
  Building2, 
  Bell, 
  Percent, 
  AlertCircle, 
  Save, 
  Smartphone, 
  CheckCircle2, 
  Sliders,
  Sparkles,
  ShieldAlert,
  Info,
  Check
} from "lucide-react";

export interface UserProfile {
  fullName: string;
  role: string;
  branch: "Kampala" | "Mbarara" | "Gulu" | "Jinja";
  phone: string;
  email: string;
  fuelAlertThreshold: number; // e.g. 30 %
  incidentAlertSeverity: "Low" | "Medium" | "High" | "Critical";
  slackWebhookEnabled: boolean;
  smsAlertsEnabled: boolean;
}

interface UserProfileViewProps {
  profile: UserProfile;
  onSaveProfile: (updated: UserProfile) => Promise<void>;
}

export default function UserProfileView({ profile, onSaveProfile }: UserProfileViewProps) {
  const [formData, setFormData] = useState<UserProfile>({ ...profile });
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [notificationTest, setNotificationTest] = useState<{
    show: boolean;
    title: string;
    msg: string;
    channel: "SMS" | "SLACK" | "SCREEN";
  } | null>(null);

  useEffect(() => {
    setFormData({ ...profile });
  }, [profile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (name === "fuelAlertThreshold") {
      setFormData(prev => ({ ...prev, [name]: Number(value) }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleCheckboxChange = (name: keyof UserProfile, checked: boolean) => {
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      await onSaveProfile(formData);
      setSaveSuccess(true);
      // Automatically hide success alert after 3.5s
      setTimeout(() => {
        setSaveSuccess(false);
      }, 3500);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const triggerNotificationMockTest = () => {
    let mockTitle = "System Dispatched Sync Status";
    let mockMsg = "";
    let mockChannel: "SMS" | "SLACK" | "SCREEN" = "SMS";

    if (formData.smsAlertsEnabled) {
      mockChannel = "SMS";
      mockMsg = `Alert for ${formData.fullName} dispatched successfully to ${formData.phone}. Checked variance constraints against threshold: ${formData.fuelAlertThreshold}%!`;
    } else if (formData.slackWebhookEnabled) {
      mockChannel = "SLACK";
      mockMsg = `Slack Webhook triggered for Nakasero general stream. Incident Severity filtered: >= ${formData.incidentAlertSeverity}.`;
    } else {
      mockChannel = "SCREEN";
      mockMsg = `Local overlay banner calibrated. Currently managing Simba fleet out of the ${formData.branch} Branch hub.`;
    }

    setNotificationTest({
      show: true,
      title: mockTitle,
      msg: mockMsg,
      channel: mockChannel
    });

    setTimeout(() => {
      setNotificationTest(null);
    }, 5000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn" id="user-profile-view-root">
      
      {/* Settings Form Column (Span 7) */}
      <div className="lg:col-span-7 bg-slate-900/40 rounded-2xl border border-slate-800 p-6 flex flex-col justify-between relative" id="profile-left-settings">
        <div>
          <div className="pb-3 border-b border-slate-800/80 mb-6">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 font-mono">
              <Sliders className="w-4 h-4 text-cyan-400" />
              Intelligence Center Manager Credentials
            </h4>
            <p className="text-xs text-slate-400">
              Customize warning thresholds, assigned geographic branch depot focus, and active dispatch communication alerts
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Core Info Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1.5 font-bold">
                  Manager Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                    className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500/80 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1.5 font-bold">
                  Role Title
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    required
                    className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500/80 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Comm Info Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1.5 font-bold">
                  Manager Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500/80 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1.5 font-bold">
                  Transponder Phone Index
                </label>
                <div className="relative">
                  <Smartphone className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+256 700 000000"
                    required
                    className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500/80 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Branch Hub Assignment */}
            <div>
              <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1.5 font-bold">
                HQ Branch Regional Depot Assignment
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {["Kampala", "Mbarara", "Gulu", "Jinja"].map((branch) => {
                  const isSelected = formData.branch === branch;
                  return (
                    <button
                      key={branch}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, branch: branch as any }))}
                      className={`py-2 px-3.5 border rounded-xl text-xs font-mono font-bold uppercase cursor-pointer text-center transition-all ${
                        isSelected 
                          ? "bg-cyan-500/10 border-cyan-500 text-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.15)]"
                          : "bg-slate-950 border-slate-850 text-slate-400 hover:text-white"
                      }`}
                    >
                      {branch}
                    </button>
                  );
                })}
              </div>
              <p className="text-[10px] text-slate-500 font-mono mt-1.5">
                Assigning your regional focus automatically filters active fleet routes, draws a radiant locator ring on that depot, and highlights transactions in that branch's registry.
              </p>
            </div>

            {/* Notification Preference Threshold Matrix */}
            <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4.5 space-y-4">
              <h5 className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 font-mono">
                <Percent className="w-4 h-4 text-cyan-400" /> Telemetry Variance Limits
              </h5>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">Fuel Consumption Violation Trigger Variance:</span>
                  <span className="text-cyan-400 font-bold">{formData.fuelAlertThreshold}% Over-Consumption</span>
                </div>
                <input
                  type="range"
                  name="fuelAlertThreshold"
                  min="15"
                  max="45"
                  step="5"
                  value={formData.fuelAlertThreshold}
                  onChange={handleChange}
                  className="w-full h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
                <div className="flex justify-between text-[9px] text-slate-550 font-mono">
                  <span>15% (Ultra-Sensitive)</span>
                  <span>30% (Standard)</span>
                  <span>45% (High Variance Suspects)</span>
                </div>
              </div>

              {/* Severity Filter Dropdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1.5 font-bold">
                    Incident Notification Escalation Ceiling
                  </label>
                  <select
                    name="incidentAlertSeverity"
                    value={formData.incidentAlertSeverity}
                    onChange={handleChange}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500/80 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none transition-all font-mono"
                  >
                    <option value="Low">Low (Notify Everything)</option>
                    <option value="Medium">Medium severity (Warn anomalies)</option>
                    <option value="High">High severity (Escalate quickly)</option>
                    <option value="Critical">Critical severity (Executive emergencies)</option>
                  </select>
                </div>
                <div className="text-[10px] text-slate-450 leading-relaxed pt-3 flex items-start gap-1 font-mono">
                  <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  <span>
                    When incident reports matching this severity or higher are registered in Simba databases, active push warnings trigger instantly.
                  </span>
                </div>
              </div>
            </div>

            {/* active channels checkboxes */}
            <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4.5 space-y-3">
              <h5 className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 font-mono">
                <Bell className="w-4 h-4 text-cyan-400" /> Active Delivery Channels
              </h5>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="flex items-start gap-3 p-3 rounded-xl bg-slate-950 border border-slate-850 hover:border-slate-800 transition cursor-pointer">
                  <input
                    type="checkbox"
                    name="smsAlertsEnabled"
                    checked={formData.smsAlertsEnabled}
                    onChange={(e) => handleCheckboxChange("smsAlertsEnabled", e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-800 bg-slate-900 text-cyan-500 focus:ring-cyan-500/40 accent-cyan-400"
                  />
                  <div>
                    <span className="text-xs font-bold text-white block">SMS Telemetry Dispatch Link</span>
                    <span className="text-[10px] text-slate-500">Send direct dispatch alerts to registered manager SIM phone number</span>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3 rounded-xl bg-slate-950 border border-slate-850 hover:border-slate-800 transition cursor-pointer">
                  <input
                    type="checkbox"
                    name="slackWebhookEnabled"
                    checked={formData.slackWebhookEnabled}
                    onChange={(e) => handleCheckboxChange("slackWebhookEnabled", e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-800 bg-slate-900 text-cyan-500 focus:ring-cyan-500/40 accent-cyan-400"
                  />
                  <div>
                    <span className="text-xs font-bold text-white block">Slack Fraud Alert webhook</span>
                    <span className="text-[10px] text-slate-500">Publish immediate ledger discrepancy details to team Slack channels</span>
                  </div>
                </label>
              </div>
            </div>

            {/* Actions Button Bar */}
            <div className="flex flex-col sm:flex-row gap-3 pt-3">
              <button
                type="submit"
                disabled={isSaving}
                className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-mono font-bold uppercase tracking-wider px-6 py-3 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
                id="save-profile-btn"
              >
                <Save className="w-4 h-4" />
                {isSaving ? "Syncing credentials..." : "Save Configured Preferences"}
              </button>

              <button
                type="button"
                onClick={triggerNotificationMockTest}
                className="bg-slate-950 hover:bg-slate-900 text-slate-350 hover:text-white border border-slate-800 px-5 py-3 rounded-xl text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
                id="test-notification-btn"
              >
                <Sparkles className="w-4 h-4 text-cyan-400" />
                Perform Channel Dispatch Test
              </button>
            </div>
          </form>
        </div>

        {/* Temporary Dispatch alert success feedback overlay banner */}
        {saveSuccess && (
          <div className="absolute top-4 right-4 bg-emerald-950/95 border border-emerald-500 p-3.5 rounded-xl text-emerald-400 text-xs font-mono flex items-center gap-2 shadow-2xl animate-pulse">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Success: Simba Profile & Threshold matrix updated and synced on backend!</span>
          </div>
        )}
      </div>

      {/* Preferences Explanation & Interactive Preview Center (Right Column - Span 5) */}
      <div className="lg:col-span-5 bg-slate-900/40 rounded-2xl border border-slate-800 p-6 flex flex-col justify-between" id="profile-right-telemetry">
        <div className="space-y-4">
          <div className="pb-3 border-b border-slate-800">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Simba Security Watch-Tower Overview</h4>
            <p className="text-[11px] text-slate-400">Preview live threshold parameters in real time</p>
          </div>

          <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-850 space-y-3 font-mono">
            <div className="flex items-center gap-2 pb-1.5 border-b border-slate-900 text-cyan-400 text-xs font-bold uppercase">
              <ShieldAlert className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>Current Security Policy Matrix</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Assigned Branch Depot:</span>
                <span className="text-white font-bold uppercase">{formData.branch}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Siphoning Cutoff Threshold:</span>
                <span className="text-red-400 font-bold">+{formData.fuelAlertThreshold}% Variance</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Audit Severity Grade:</span>
                <span className="text-amber-405 font-bold text-amber-400 uppercase">{formData.incidentAlertSeverity}+</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">SMS Transponder Sync:</span>
                <span className={formData.smsAlertsEnabled ? "text-emerald-400" : "text-slate-650"}>
                  {formData.smsAlertsEnabled ? "ACTIVE (LOCAL SMS LINK)" : "DISABLED"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Slack Fraud Link:</span>
                <span className={formData.slackWebhookEnabled ? "text-emerald-400" : "text-slate-650"}>
                  {formData.slackWebhookEnabled ? "ACTIVE (WEBHOOK-STREAM)" : "DISABLED"}
                </span>
              </div>
            </div>
          </div>

          {/* Demonstration Interactive Box */}
          <div className="bg-slate-950/40 p-4 border border-slate-850 rounded-xl space-y-2 text-xs leading-relaxed text-slate-300">
            <h5 className="font-bold text-white uppercase font-mono text-[10px] tracking-widest text-cyan-400">
              ⚡ How preferences customize the map
            </h5>
            <ol className="list-decimal list-inside space-y-1.5 text-slate-400">
              <li>
                <strong>Branch Depot Aura</strong>: Changing Branch assignment to <strong className="text-cyan-400 uppercase">{formData.branch}</strong> instantly places a giant glowing locator ring around that depot node in both Grid & Visual map screens.
              </li>
              <li>
                <strong>Consumption Flag Filters</strong>: Any truck experiencing over-consumption (like 35% on <strong className="text-white">UBA 123X</strong> or 41% on <strong className="text-white">UBE 550M</strong>) is automatically evaluated against <strong className="text-red-400">{formData.fuelAlertThreshold}%</strong>. If the vehicle is below your limit, it shows green/optimal. If it is equal/above, it glows red with a high-priority siphoning warning!
              </li>
              <li>
                <strong>Incident Prioritization</strong>: Low severity reports can be muted so you only see immediate critical equipment breakdowns or fuel theft.
              </li>
            </ol>
          </div>
        </div>

        {/* Live Channel Dispatch mock widget popup */}
        {notificationTest && (
          <div className="mt-5 p-4 bg-slate-950 border border-cyan-500/50 rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.15)] animate-slideIn space-y-2">
            <div className="flex justify-between items-center pb-1.5 border-b border-slate-900 text-[10px] font-mono text-cyan-400">
              <span className="font-bold uppercase tracking-widest flex items-center gap-1">
                📡 SIMULATED DISPATCH: {notificationTest.channel}
              </span>
              <span className="bg-cyan-500/10 px-1.5 py-0.5 rounded text-[8.5px]">LIVE SIM</span>
            </div>
            <p className="text-xs font-bold text-white font-mono leading-tight">
              {notificationTest.title}
            </p>
            <p className="text-[11px] text-slate-300 font-mono leading-relaxed bg-slate-900/50 p-2 rounded-lg border border-slate-850">
              {notificationTest.msg}
            </p>
            <div className="text-[9px] text-slate-500 font-mono flex items-center justify-between">
              <span>Timestamp: Just now</span>
              <span className="text-emerald-400 flex items-center gap-0.5">● Delivered</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
