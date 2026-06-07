import React, { useState } from "react";
import { 
  Truck, 
  MapPin, 
  AlertCircle, 
  Gauge, 
  Compass, 
  Navigation,
  Info,
  Search,
  Zap,
  RotateCw,
  Layers,
  Grid,
  ShieldCheck,
  Check,
  Activity,
  AlertTriangle,
  Plus,
  Trash2,
  Bell,
  Smartphone
} from "lucide-react";
import { FleetVehicle, IncidentReport, UserProfile, CustomZone, ZoneAlert } from "../types";

interface FleetMonitoringViewProps {
  vehicles: FleetVehicle[];
  incidents: IncidentReport[];
  profile?: UserProfile;
  zones?: CustomZone[];
  onRefresh?: () => void | Promise<void>;
  onDispatchAudit: (regNo: string) => Promise<void> | void;
}

export default function FleetMonitoringView({ vehicles, incidents = [], profile, zones = [], onRefresh, onDispatchAudit }: FleetMonitoringViewProps) {
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(vehicles[0]?.id || "");
  const [activeMapMode, setActiveMapMode] = useState<"visual" | "grid">("grid"); // Default beautifully into the requested "visual map grid"!
  const [searchQuery, setSearchQuery] = useState("");
  const [simulationCoords, setSimulationCoords] = useState<Record<string, { lat: number; lng: number; lastUpdate: string }>>({});
  const [isSimulating, setIsSimulating] = useState(false);
  const [isAuditing, setIsAuditing] = useState<Record<string, boolean>>({});

  // Custom zones management configuration
  const [sidebarTab, setSidebarTab] = useState<"vehicles" | "zones">("vehicles");
  const [zoneFormName, setZoneFormName] = useState("");
  const [zoneFormLat, setZoneFormLat] = useState(0.3476);
  const [zoneFormLng, setZoneFormLng] = useState(32.5825);
  const [zoneFormRadius, setZoneFormRadius] = useState(30);
  const [zoneFormColor, setZoneFormColor] = useState("cyan");
  const [isSavingZone, setIsSavingZone] = useState(false);
  const [lastPushNotification, setLastPushNotification] = useState<ZoneAlert | null>(null);

  // Initial alerts for simulated device HUD display
  const [historicAlerts, setHistoricAlerts] = useState<ZoneAlert[]>([
    {
      id: "ZAL-001",
      vehicleReg: "UBA 123X",
      vehicleModel: "Isuzu FVR 9ton",
      zoneName: "Masaka Highway Transit Zone",
      type: "entry",
      timestamp: "Today 12:14 PM",
      channel: "SMS"
    },
    {
      id: "ZAL-002",
      vehicleReg: "UBE 550M",
      vehicleModel: "Fuso Dump Coach",
      zoneName: "Karuma Power Checkpoint",
      type: "exit",
      timestamp: "Today 11:45 AM",
      channel: "Slack"
    }
  ]);

  const [vehicleZonesState, setVehicleZonesState] = useState<Record<string, string[]>>({});

  const getDistanceInKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const getXYFromCoordinates = (lat: number, lng: number) => {
    // West-East (lng 30.0 to 34.0) mapped to visual X (120 to 380)
    const x = 120 + ((lng - 30.0) / 4.0) * 260;
    // North-South (lat -1.0 to 3.0) mapped to visual Y (320 to 80)
    const y = 320 - ((lat - (-1.0)) / 4.0) * 240;
    return { x, y };
  };

  // Safe wrapper to fetch dynamic position
  const getVehiclePosition = (v: FleetVehicle) => {
    if (simulationCoords[v.id]) {
      return simulationCoords[v.id];
    }
    return {
      lat: v.location.lat,
      lng: v.location.lng,
      lastUpdate: v.location.lastUpdate
    };
  };

  // Check and trigger boundary crossing alerts
  React.useEffect(() => {
    if (!zones || zones.length === 0) return;

    const newVehicleZonesState: Record<string, string[]> = {};
    const newlyTriggeredAlerts: ZoneAlert[] = [];

    vehicles.forEach(v => {
      const pos = getVehiclePosition(v);
      const activeInZones: string[] = [];

      zones.forEach(z => {
        const dist = getDistanceInKm(pos.lat, pos.lng, z.lat, z.lng);
        if (dist <= z.radius) {
          activeInZones.push(z.id);
        }
      });

      newVehicleZonesState[v.id] = activeInZones;

      // Find transitions
      const prevZones = vehicleZonesState[v.id] || [];

      // Entry
      activeInZones.forEach(zId => {
        if (!prevZones.includes(zId)) {
          const zone = zones.find(z => z.id === zId);
          if (zone && Object.keys(vehicleZonesState).length > 0) {
            const channel = profile?.smsAlertsEnabled ? "SMS" : profile?.slackWebhookEnabled ? "Slack" : "Push";
            newlyTriggeredAlerts.push({
              id: `ZAL-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
              vehicleReg: v.regNo,
              vehicleModel: v.model,
              zoneName: zone.name,
              type: "entry",
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
              channel
            });
          }
        }
      });

      // Exit
      prevZones.forEach(zId => {
        if (!activeInZones.includes(zId)) {
          const zone = zones.find(z => z.id === zId);
          if (zone && Object.keys(vehicleZonesState).length > 0) {
            const channel = profile?.smsAlertsEnabled ? "SMS" : profile?.slackWebhookEnabled ? "Slack" : "Push";
            newlyTriggeredAlerts.push({
              id: `ZAL-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
              vehicleReg: v.regNo,
              vehicleModel: v.model,
              zoneName: zone.name,
              type: "exit",
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
              channel
            });
          }
        }
      });
    });

    setVehicleZonesState(newVehicleZonesState);

    if (newlyTriggeredAlerts.length > 0) {
      setHistoricAlerts(prev => [...newlyTriggeredAlerts, ...prev]);
      setLastPushNotification(newlyTriggeredAlerts[0]);
    }
  }, [vehicles, simulationCoords, zones]);

  // Clean transition notifications automatically after 6 seconds
  React.useEffect(() => {
    if (lastPushNotification) {
      const timer = setTimeout(() => {
        setLastPushNotification(null);
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [lastPushNotification]);

  // Add a new geographic custom zone to the backend
  const handleAddNewZone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!zoneFormName) return;

    setIsSavingZone(true);
    try {
      const response = await fetch("/api/zones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: zoneFormName,
          lat: Number(zoneFormLat),
          lng: Number(zoneFormLng),
          radius: Number(zoneFormRadius),
          color: zoneFormColor
        })
      });

      if (response.ok) {
        setZoneFormName("");
        if (onRefresh) {
          await onRefresh();
        }
      }
    } catch (err) {
      console.error("Error creating custom zone:", err);
    } finally {
      setIsSavingZone(false);
    }
  };

  // Remove custom geographic zone
  const handleDeleteZone = async (zoneId: string) => {
    try {
      const response = await fetch(`/api/zones/${zoneId}`, {
        method: "DELETE"
      });

      if (response.ok) {
        if (onRefresh) {
          await onRefresh();
        }
      }
    } catch (err) {
      console.error("Error deleting custom zone:", err);
    }
  };

  // Dynamic user profile-aware threshold calculator for siphoning
  const isFuelAnomaly = (v: FleetVehicle) => {
    if (profile && profile.fuelAlertThreshold !== undefined) {
      const match = v.fuelEfficiency.match(/\+(\d+)%/);
      if (match) {
        const percentage = parseInt(match[1]);
        return percentage >= profile.fuelAlertThreshold;
      }
      return false;
    }
    return v.fuelAlert;
  };

  // Resolve active selected vehicle including simulated coords
  const selectedVehicle = vehicles.find(v => v.id === selectedVehicleId) || vehicles[0] || null;

  // Search filter
  const filteredVehicles = vehicles.filter(v => {
    const q = searchQuery.toLowerCase();
    return (
      v.regNo.toLowerCase().includes(q) ||
      v.driver.toLowerCase().includes(q) ||
      v.currentRoute.toLowerCase().includes(q) ||
      v.model.toLowerCase().includes(q)
    );
  });

  // Helper mapping function to coordinate cells
  const getSectorFromCoordinates = (lat: number, lng: number) => {
    // Clamp values inside bounds
    const clampedLat = Math.min(Math.max(lat, -1.0), 3.0);
    const clampedLng = Math.min(Math.max(lng, 30.0), 34.0);

    // Divide into 5 rows (Row 0 is A, Row 4 is E)
    // lat goes from 3.0 (top) to -1.0 (bottom)
    const rowPercentage = (3.0 - clampedLat) / 4.0; // 0 (top) to 1 (bottom)
    const rowIndex = Math.min(Math.floor(rowPercentage * 5), 4);

    // Divide into 4 columns (Col 0 is 1, Col 3 is 4)
    // lng goes from 30.0 (left) to 34.0 (right)
    const colPercentage = (clampedLng - 30.0) / 4.0; // 0 (left) to 1 (right)
    const colIndex = Math.min(Math.floor(colPercentage * 4), 3);

    const rowLabels = ["A", "B", "C", "D", "E"];
    const colLabels = ["1", "2", "3", "4"];

    const rowNames = [
      "Northern District (Gulu Municipal / Atiak Corridor)",
      "Upper Central Corridor (Kiryandongo / Karuma Bridge)",
      "Central Uganda Trunk (Kampala-Luwero Corridor)",
      "Eastern Transit Belt (Kampala - Jinja High Voltage)",
      "Ankole South Range (Mbarara Bypass / Masaka Highway)"
    ];

    const colNames = [
      "Albertine Belt / Western Margin",
      "Kyera Trunk / Transit Basin",
      "Kampala-Nakasero Core Spine",
      "Eastern Corridor / Jinja Nile Span"
    ];

    return {
      row: rowIndex,
      col: colIndex,
      rowLabel: rowLabels[rowIndex],
      colLabel: colLabels[colIndex],
      label: `${rowLabels[rowIndex]}${colLabels[colIndex]}`,
      sectorName: `${rowNames[rowIndex]} • ${colNames[colIndex]}`
    };
  };

  const getBranchCoordinates = (branch: string) => {
    switch (branch) {
      case "Gulu":
        return { lat: 2.7712, lng: 32.2903 };
      case "Jinja":
        return { lat: 0.4244, lng: 33.2044 };
      case "Mbarara":
        return { lat: -0.6125, lng: 30.6558 };
      case "Kampala":
      default:
        return { lat: 0.3476, lng: 32.5825 };
    }
  };

  const getBranchOutlineXY = (branch: string) => {
    switch (branch) {
      case "Gulu":
        return { x: 220, y: 100 };
      case "Jinja":
        return { x: 350, y: 240 };
      case "Mbarara":
        return { x: 150, y: 280 };
      case "Kampala":
      default:
        return { x: 250, y: 200 };
    }
  };

  // Simulate dynamic position shifts live to prove the coordinate grid moves status pins instantly!
  const triggerGPSTelecastSimulator = () => {
    setIsSimulating(true);
    const updated: Record<string, { lat: number; lng: number; lastUpdate: string }> = {};
    
    vehicles.forEach(v => {
      const current = getVehiclePosition(v);
      // Add subtle noise +/- 0.3 to cross boundaries and prove coordinate tracking
      const latNoise = (Math.random() - 0.5) * 0.55;
      const lngNoise = (Math.random() - 0.5) * 0.55;
      
      let newLat = current.lat + latNoise;
      let newLng = current.lng + lngNoise;

      // Keep inside Uganda operational limits
      if (newLat > 3.0 || newLat < -1.0) newLat = v.location.lat;
      if (newLng > 34.0 || newLng < 30.0) newLng = v.location.lng;

      updated[v.id] = {
        lat: Number(newLat.toFixed(4)),
        lng: Number(newLng.toFixed(4)),
        lastUpdate: "Simulated just now"
      };
    });

    setSimulationCoords(updated);
    setTimeout(() => setIsSimulating(false), 800);
  };

  // Reset GPSTelecast positions to original
  const resetGPSTelecast = () => {
    setSimulationCoords({});
  };

  // Roadside audit trigger with immediate feedback logging
  const handleRealAudit = async (regNo: string) => {
    setIsAuditing(prev => ({ ...prev, [regNo]: true }));
    try {
      await onDispatchAudit(regNo);
      // Backend automatically updates variables on Kampala/Mbarara ledger!
    } catch (err) {
      console.error(err);
    } finally {
      setIsAuditing(prev => ({ ...prev, [regNo]: false }));
    }
  };

  // Group vehicles by their dynamic sector coordinate cell
  const getVehiclesInCell = (rIdx: number, cIdx: number) => {
    return vehicles.filter(v => {
      const pos = getVehiclePosition(v);
      const sector = getSectorFromCoordinates(pos.lat, pos.lng);
      return sector.row === rIdx && sector.col === cIdx;
    });
  };

  // Group unresolved incidents by their sector coordinate cell
  const getIncidentsInCell = (rIdx: number, cIdx: number) => {
    return incidents.filter(inc => {
      if (inc.status === "Resolved") return false;
      const coords = getBranchCoordinates(inc.branch);
      const sector = getSectorFromCoordinates(coords.lat, coords.lng);
      return sector.row === rIdx && sector.col === cIdx;
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn" id="fleet-monitoring-root">
      
      {/* Visual GPS Map & Coordinate Grid Card (Left Column - Span 7) */}
      <div className="lg:col-span-7 bg-slate-900/40 rounded-2xl border border-slate-800 p-5 flex flex-col justify-between relative overflow-hidden" id="fleet-left-map">
        
        {/* Toggleable Dashboard Map Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 z-10 pb-4 border-b border-slate-800/60">
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono">
              <Navigation className="w-4 h-4 text-cyan-400 animate-pulse" />
              Transit Corridor Telemetry Terminal
            </h4>
            <p className="text-[11px] text-slate-400 leading-snug">
              Monitoring high-frequency diesel usage and location coordinates on core Ugandan highways
            </p>
          </div>
          
          {/* Dual Map View Mode Selection Tabs */}
          <div className="flex bg-slate-950 p-1 border border-slate-800 rounded-xl max-w-fit">
            <button
              onClick={() => setActiveMapMode("grid")}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-mono font-bold uppercase rounded-lg transition-all cursor-pointer ${
                activeMapMode === "grid"
                  ? "bg-cyan-500/10 text-cyan-400 border border-cyan-800/20"
                  : "text-slate-500 hover:text-slate-350"
              }`}
              id="view-grid-tab"
            >
              <Grid className="w-3.5 h-3.5" />
              Grid Coordinates Map
            </button>
            <button
              onClick={() => setActiveMapMode("visual")}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-mono font-bold uppercase rounded-lg transition-all cursor-pointer ${
                activeMapMode === "visual"
                  ? "bg-cyan-500/10 text-cyan-400 border border-cyan-800/20"
                  : "text-slate-500 hover:text-slate-350"
              }`}
              id="view-visual-tab"
            >
              <Layers className="w-3.5 h-3.5" />
              Border Outline Map
            </button>
          </div>
        </div>

        {/* Dynamic Map Area */}
        <div className="w-full relative min-h-[380px] bg-slate-950/60 rounded-xl border border-slate-850 overflow-hidden flex flex-col justify-between p-4">
          
          {/* Floating Simulated Smartphone Push Alert Banner */}
          {lastPushNotification && (
            <div 
              className="absolute top-12 left-1/2 -translate-x-1/2 w-[90%] max-w-[340px] bg-slate-950/98 border border-amber-500/80 rounded-2xl p-4 shadow-[0_12px_40px_rgba(0,0,0,0.95),0_0_25px_rgba(245,158,11,0.3)] flex items-start gap-3.5 z-50 cursor-pointer animate-pulse grow"
              onClick={() => setLastPushNotification(null)}
              id="geo-fence-mobile-push"
            >
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/30">
                <Smartphone className="w-5 h-5 opacity-90" />
              </div>
              <div className="flex-1 text-left font-sans">
                <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 font-extrabold tracking-wider">
                  <span>🔔 ALERTS PUSH DEVGATE</span>
                  <span>Just Now</span>
                </div>
                <h4 className="text-white text-xs font-black mt-1 uppercase tracking-tight">Geo-Fence Exit/Entry Crossing</h4>
                <p className="text-slate-300 text-[10px] mt-1 leading-relaxed">
                  Vehicle <strong className="text-white font-bold">{lastPushNotification.vehicleReg}</strong> has <strong className={lastPushNotification.type === "entry" ? "text-emerald-400" : "text-amber-400 font-bold"}>{lastPushNotification.type.toUpperCase()}ED</strong> safe boundary zone <strong className="text-cyan-400 font-bold">{lastPushNotification.zoneName}</strong>.
                </p>
                <div className="mt-2.5 flex items-center justify-between text-[8px] font-mono">
                  <span className="text-slate-500">GSM Link Dispatch logs</span>
                  <span className="text-cyan-400 bg-cyan-950/50 px-1.5 py-0.5 rounded border border-cyan-850 font-bold">SMS Sent</span>
                </div>
              </div>
            </div>
          )}
          
          <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-slate-950/80 to-transparent p-3 flex justify-between items-center text-[10px] text-slate-500 font-mono z-20 pointer-events-none">
            <span>TERMINAL COORDINATES RANGE: [-1.00°S, 3.00°N] • [30.00°E, 34.00°E]</span>
            <span className={isSimulating ? "text-cyan-400 font-extrabold animate-pulse" : ""}>
              {isSimulating ? "🛰️ GPS SYNCHRONIZING..." : "🔒 SSL SECURE NODE"}
            </span>
          </div>

          {/* VIEW 1: SYMMETRICAL COORDINATE GRID MAP WITH PULSING COLOR STATUS PINS */}
          {activeMapMode === "grid" && (
            <div className="flex-1 w-full flex flex-col justify-center items-center py-6">
              
              {/* Columns Header (1 to 4) */}
              <div className="grid grid-cols-5 w-full max-w-[480px] text-center text-[10px] font-mono font-bold text-slate-500 mb-1.5">
                <div></div> {/* spacer column for row labels */}
                <div>Sector 1 (West)</div>
                <div>Sector 2 (Central-W)</div>
                <div>Sector 3 (Central-E)</div>
                <div>Sector 4 (East)</div>
              </div>

              {/* Main Grid Wrapper */}
              <div className="flex flex-col gap-2 w-full max-w-[480px]">
                {["A", "B", "C", "D", "E"].map((rowLabel, rIdx) => {
                  const rowNamesShort = [
                    "Northern Outposts",
                    "Kiryandongo Span",
                    "Kampala Nakasero",
                    "Jinja Nile Highway",
                    "Mbarara Western Depot"
                  ];

                  return (
                    <div key={rowLabel} className="grid grid-cols-5 gap-2 items-center">
                      
                      {/* Row Label */}
                      <div className="text-left font-mono font-bold text-slate-500 text-[10px] leading-tight flex flex-col justify-center pr-1 select-none">
                        <span className="text-white text-xs">{rowLabel}</span>
                        <span className="text-[7.5px] uppercase truncate text-slate-600 font-normal">{rowNamesShort[rIdx]}</span>
                      </div>

                      {/* 4 Cells per Row */}
                      {[0, 1, 2, 3].map((cIdx) => {
                        const cellVehicles = getVehiclesInCell(rIdx, cIdx);
                        const cellIncidents = getIncidentsInCell(rIdx, cIdx);
                        
                        const isMainHighlighted = cellVehicles.some(v => v.id === selectedVehicleId);
                        const hasIncidents = cellIncidents.length > 0;
                        const hasCriticalIncidents = cellIncidents.some(inc => inc.severity === "Critical" || inc.severity === "High");
                        
                        // Decide borders based on status pins of contained vehicles & incidents
                        const hasFuelAlert = cellVehicles.some(v => isFuelAnomaly(v));
                        const hasCriticalWear = cellVehicles.some(v => v.maintenanceState === "Critical");
                        const hasNeedsService = cellVehicles.some(v => v.maintenanceState === "Needs Service");
                        
                        let cellBorder = "border-slate-850 hover:border-slate-700 bg-slate-900/25";
                        if (isMainHighlighted) {
                          cellBorder = "border-cyan-500/80 bg-cyan-950/20 shadow-[0_0_8px_rgba(6,182,212,0.15)]";
                        } else if (hasCriticalIncidents) {
                          cellBorder = "border-amber-500/80 bg-amber-950/20 shadow-[0_0_8px_rgba(245,158,11,0.25)] animate-pulse";
                        } else if (hasIncidents) {
                          cellBorder = "border-amber-750 bg-amber-950/10";
                        } else if (hasFuelAlert) {
                          cellBorder = "border-red-900/60 bg-red-950/5 hover:border-red-800/80 animate-pulse";
                        } else if (hasCriticalWear) {
                          cellBorder = "border-rose-950 bg-rose-950/5 hover:border-rose-800";
                        } else if (hasNeedsService) {
                          cellBorder = "border-amber-950 bg-amber-950/5 hover:border-amber-800";
                        }

                        return (
                          <div
                            key={cIdx}
                            className={`min-h-[64px] rounded-xl border flex flex-col items-center justify-between p-1.5 transition-all relative ${cellBorder}`}
                            id={`grid-cell-${rowLabel}${cIdx + 1}`}
                          >
                            {/* Sector index display (e.g. A3) */}
                            <span className="absolute top-1 left-1 text-[8px] font-mono text-slate-600 select-none">
                              {rowLabel}{cIdx + 1}
                            </span>

                            {/* Zone Overlay badge details */}
                            {zones && zones.filter(z => {
                              const sector = getSectorFromCoordinates(z.lat, z.lng);
                              return sector.row === rIdx && sector.col === cIdx;
                            }).map(cz => (
                              <span 
                                key={cz.id} 
                                className="absolute top-1 right-1 text-[6.5px] font-bold font-mono tracking-tight uppercase bg-slate-950/90 px-1 py-0.5 rounded border border-slate-850 flex items-center gap-0.5 select-none text-slate-400"
                                title={`Geo-Zone: ${cz.name} • ${cz.radius}km`}
                              >
                                <span className={`w-1 h-1 rounded-full ${
                                  cz.color === "cyan" ? "bg-cyan-500" :
                                  cz.color === "amber" ? "bg-amber-500" :
                                  cz.color === "red" ? "bg-red-500" :
                                  cz.color === "emerald" ? "bg-emerald-500" :
                                  "bg-purple-500"
                                } animate-pulse`}></span>
                                <span>{cz.name.substring(0, 4)}</span>
                              </span>
                            ))}

                            <div className="flex-1 flex flex-wrap gap-1 items-center justify-center py-2">
                              {cellVehicles.length === 0 && cellIncidents.length === 0 ? (
                                <span className="text-[7.5px] font-mono text-slate-700 uppercase tracking-widest select-none">Void</span>
                              ) : (
                                <>
                                  {cellVehicles.map(v => {
                                    const isVehicleSelected = v.id === selectedVehicleId;
                                    
                                    // Color code status pins
                                    let pinColor = "bg-emerald-500 text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.3)]";
                                    let ringColor = "bg-emerald-500/20 animate-ping";
                                    
                                    if (isFuelAnomaly(v)) {
                                      pinColor = "bg-red-500 text-red-400 shadow-[0_0_12px_rgba(239,68,68,0.5)]";
                                      ringColor = "bg-red-500/30 animate-pulse";
                                    } else if (v.maintenanceState === "Critical") {
                                      pinColor = "bg-rose-500 text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.4)]";
                                      ringColor = "bg-rose-500/20 animate-ping";
                                    } else if (v.maintenanceState === "Needs Service") {
                                      pinColor = "bg-amber-500 text-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.3)]";
                                      ringColor = "bg-amber-300/20 animate-ping";
                                    }

                                    return (
                                      <button
                                        key={v.id}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSelectedVehicleId(v.id);
                                        }}
                                        className={`p-1.5 rounded-lg border flex items-center justify-center gap-1 transition-all relative cursor-pointer group ${
                                          isVehicleSelected
                                            ? "border-cyan-400 bg-cyan-950/70 scale-110 shadow-lg"
                                            : "border-slate-800 bg-slate-950/90 hover:border-slate-700"
                                        }`}
                                        id={`grid-pin-${v.id}`}
                                        title={`Vehicle: ${v.regNo} | Driver: ${v.driver}`}
                                      >
                                        {/* Glowing Pin indicator ring */}
                                        <span className="relative flex h-2 w-2">
                                          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${ringColor}`}></span>
                                          <span className={`relative inline-flex rounded-full h-2 w-2 ${pinColor}`}></span>
                                        </span>

                                        <Truck className={`w-3.5 h-3.5 ${
                                          v.fuelAlert ? "text-red-400" : isVehicleSelected ? "text-cyan-400" : "text-slate-400"
                                        }`} />
                                        
                                        <span className="text-[8px] font-mono font-bold text-white max-w-[44px] truncate">
                                          {v.regNo.replace("UB", "")}
                                        </span>

                                        {/* Small mini HUD hover panel */}
                                        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 hidden group-hover:block bg-slate-950 border border-slate-800 font-mono text-[9px] text-slate-300 rounded px-2.5 py-1.5 shadow-2xl z-50 whitespace-nowrap">
                                          <p className="font-bold text-white text-xs">{v.regNo} • {v.model}</p>
                                          <p className="text-slate-400">Driver: {v.driver} (Score: {v.driverScore}%)</p>
                                          <p className="text-cyan-400">Route: {v.currentRoute}</p>
                                          <p className={`text-[9px] font-bold ${v.fuelAlert ? "text-red-400 animate-pulse" : "text-emerald-400"}`}>
                                            Fuel Stat: {v.fuelEfficiency}
                                          </p>
                                        </div>
                                      </button>
                                    );
                                  })}

                                  {cellIncidents.map(inc => {
                                    return (
                                      <div
                                        key={inc.id}
                                        className="p-1 px-1.5 rounded-lg border border-amber-600 bg-amber-950/95 flex items-center justify-center gap-1 transition-all relative cursor-pointer group shadow-[0_0_8px_rgba(245,158,11,0.35)]"
                                        id={`grid-incident-${inc.id}`}
                                      >
                                        <AlertTriangle className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                                        <span className="text-[7.5px] font-mono font-bold text-white uppercase tracking-wider shrink-0">
                                          {inc.category === "Equipment Failure" ? "EQPM" : inc.category === "Power Outage" ? "POWR" : inc.category.substring(0, 4)}!
                                        </span>

                                        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 hidden group-hover:block bg-slate-950 border border-amber-500 font-mono text-[9px] text-slate-350 rounded-xl p-3 shadow-2xl z-50 min-w-[200px] whitespace-normal">
                                          <p className="font-extrabold text-amber-400 text-[11px] flex items-center gap-1">
                                            ⚠️ REPORTED {inc.category.toUpperCase()}
                                          </p>
                                          <p className="font-extrabold text-white mt-1 leading-snug">{inc.title}</p>
                                          <p className="text-[9px] text-slate-400 mt-0.5">Depot: {inc.branch} | Reporter: {inc.reporter}</p>
                                          <p className="text-[9.5px] text-slate-200 bg-slate-900 border border-slate-800 p-1.5 rounded-lg my-1.5 italic leading-normal">
                                            "{inc.description}"
                                          </p>
                                          <div className="flex justify-between items-center text-[8.5px]">
                                            <span className="bg-red-500/10 text-red-400 font-black px-1.5 py-0.5 rounded uppercase font-mono">
                                              {inc.severity} Severity
                                            </span>
                                            <span className="text-slate-500 font-normal">Active Alert</span>
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>

              {/* Grid Legends */}
              <div className="mt-5 flex flex-wrap gap-4 justify-center items-center text-[10px] font-mono text-slate-400 border-t border-slate-900 pt-3 w-full max-w-[480px]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
                  <span>Optimal Operation</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]"></span>
                  <span>Needs Service</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]"></span>
                  <span>Critical Mechanical Wear</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.6)] animate-pulse"></span>
                  <span>Active Fuel Siphoning Warning</span>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: ORIGINAL VECTOR ROUTE CARTOGRAPHY MAP (TOGGLED FOR BACKWARD COMPATIBILITY) */}
          {activeMapMode === "visual" && (
            <div className="flex-1 w-full flex items-center justify-center relative py-4">
              
              {/* Abstract Uganda vector map path outline */}
              <div className="absolute inset-0 opacity-15">
                <svg className="w-full h-full" viewBox="0 0 500 400" fill="none">
                  <path 
                    d="M 120,40 C 180,30 250,50 320,30 C 380,40 420,80 440,150 C 450,220 400,320 330,350 C 260,380 180,360 120,380 C 80,340 50,280 60,200 C 50,120 80,60 120,40 Z" 
                    stroke="#06b6d4" 
                    strokeWidth="1.5" 
                    strokeDasharray="4 4"
                  />
                  <path d="M 250,200 L 350,240" stroke="#475569" strokeWidth="1" /> {/* Kampala to Jinja */}
                  <path d="M 250,200 L 150,280" stroke="#475569" strokeWidth="1" /> {/* Kampala to Mbarara */}
                  <path d="M 250,200 L 220,100" stroke="#475569" strokeWidth="1" /> {/* Kampala to Gulu */}
                </svg>
              </div>

              {/* Regional Static Core Depot Pins with Custom Manager Branch Aura */}
              <div className="absolute top-[200px] left-[250px] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20">
                <div className="relative flex items-center justify-center">
                  {profile?.branch === "Kampala" && (
                    <span className="absolute animate-ping w-6 h-6 rounded-full bg-cyan-400 opacity-75"></span>
                  )}
                  <div className={`w-3.5 h-3.5 rounded-full border-2 border-slate-950 ${profile?.branch === "Kampala" ? "bg-cyan-400 shadow-[0_0_12px_#22d3ee]" : "bg-slate-500"}`}></div>
                </div>
                <span className={`text-[9px] font-mono mt-1 px-1 rounded border ${profile?.branch === "Kampala" ? "text-cyan-400 bg-cyan-950/90 border-cyan-700 font-extrabold" : "text-slate-300 bg-slate-950/80 border-slate-800"}`}>
                  Kampala (Manager HQ)
                </span>
              </div>

              <div className="absolute top-[240px] left-[350px] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20">
                <div className="relative flex items-center justify-center">
                  {profile?.branch === "Jinja" && (
                    <span className="absolute animate-ping w-6 h-6 rounded-full bg-cyan-400 opacity-75"></span>
                  )}
                  <div className={`w-3.5 h-3.5 rounded-full border-2 border-slate-950 ${profile?.branch === "Jinja" ? "bg-cyan-400 shadow-[0_0_12px_#22d3ee]" : "bg-slate-500"}`}></div>
                </div>
                <span className={`text-[9px] font-mono mt-1 px-1 rounded border ${profile?.branch === "Jinja" ? "text-cyan-400 bg-cyan-950/90 border-cyan-700 font-extrabold" : "text-slate-350 bg-slate-950/80 border-slate-850"}`}>
                  Jinja Depot
                </span>
              </div>

              <div className="absolute top-[280px] left-[150px] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20">
                <div className="relative flex items-center justify-center">
                  {profile?.branch === "Mbarara" && (
                    <span className="absolute animate-ping w-6 h-6 rounded-full bg-cyan-400 opacity-75"></span>
                  )}
                  <div className={`w-3.5 h-3.5 rounded-full border-2 border-slate-950 ${profile?.branch === "Mbarara" ? "bg-cyan-400 shadow-[0_0_12px_#22d3ee]" : "bg-slate-500"}`}></div>
                </div>
                <span className={`text-[9px] font-mono mt-1 px-1 rounded border ${profile?.branch === "Mbarara" ? "text-cyan-400 bg-cyan-950/90 border-cyan-700 font-extrabold" : "text-slate-350 bg-slate-950/80 border-slate-850"}`}>
                  Mbarara Depot
                </span>
              </div>

              <div className="absolute top-[100px] left-[220px] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20">
                <div className="relative flex items-center justify-center">
                  {profile?.branch === "Gulu" && (
                    <span className="absolute animate-ping w-6 h-6 rounded-full bg-cyan-400 opacity-75"></span>
                  )}
                  <div className={`w-3.5 h-3.5 rounded-full border-2 border-slate-950 ${profile?.branch === "Gulu" ? "bg-cyan-400 shadow-[0_0_12px_#22d3ee]" : "bg-slate-500"}`}></div>
                </div>
                <span className={`text-[9px] font-mono mt-1 px-1 rounded border ${profile?.branch === "Gulu" ? "text-cyan-400 bg-cyan-950/90 border-cyan-700 font-extrabold" : "text-slate-350 bg-slate-950/80 border-slate-850"}`}>
                  Gulu Depot
                </span>
              </div>

              {/* Vector Corridor overlay status pins */}
              {vehicles.map((v) => {
                const pos = getVehiclePosition(v);
                
                // Keep mapping coordinates of the original outline statically or with slight sim offset
                let x = 250;
                let y = 200;
                if (v.id === "FLEET01") { x = 295; y = 218; }
                if (v.id === "FLEET02") { x = 240; y = 230; }
                if (v.id === "FLEET03") { x = 238; y = 150; }
                if (v.id === "FLEET04") { x = 180; y = 265; }

                // Add simulated delta if simulationCoords exists
                if (simulationCoords[v.id]) {
                  const latDelta = (simulationCoords[v.id].lat - v.location.lat) * 20;
                  const lngDelta = (simulationCoords[v.id].lng - v.location.lng) * 20;
                  x += lngDelta;
                  y -= latDelta;
                }

                const isSelected = selectedVehicleId === v.id;
                
                // Color Code pins
                let borderStyle = "border-emerald-500 bg-slate-950";
                let textStyle = "text-emerald-400";
                
                if (isFuelAnomaly(v)) {
                  borderStyle = "border-red-500 bg-red-950/30 animate-pulse";
                  textStyle = "text-red-400";
                } else if (v.maintenanceState === "Critical") {
                  borderStyle = "border-rose-500 bg-rose-950/30";
                  textStyle = "text-rose-400";
                } else if (v.maintenanceState === "Needs Service") {
                  borderStyle = "border-amber-500 bg-amber-950/30";
                  textStyle = "text-amber-400";
                }

                if (isSelected) {
                  borderStyle = "border-cyan-400 bg-slate-950 scale-125 shadow-[0_0_15px_rgba(34,211,238,0.6)]";
                  textStyle = "text-cyan-400";
                }

                return (
                  <div
                    key={v.id}
                    className="absolute transition-all duration-700 cursor-pointer group"
                    style={{ top: `${y}px`, left: `${x}px` }}
                    onClick={() => setSelectedVehicleId(v.id)}
                    id={`map-pin-carto-${v.id}`}
                  >
                    <div className="relative">
                      <div className={`p-1.5 rounded-full border-2 flex items-center justify-center ${borderStyle}`}>
                        <Truck className={`w-3.5 h-3.5 ${textStyle}`} />
                      </div>
                      <div className="absolute left-1/2 -translate-x-1/2 bottom-8 hidden group-hover:block bg-slate-950 text-white border border-slate-800 rounded px-2.5 py-1.5 text-[9px] font-mono whitespace-nowrap z-50 shadow-2xl">
                        <p className="font-bold">{v.regNo} (Driver: {v.driver})</p>
                        <p className="text-cyan-400">Route: {v.currentRoute}</p>
                        <p className="text-[8px] text-slate-500">Coords: {pos.lat.toFixed(4)}°N, {pos.lng.toFixed(4)}°E</p>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Dynamic user incident markers on the outline map */}
              {incidents.filter(inc => inc.status !== "Resolved").map(inc => {
                const { x, y } = getBranchOutlineXY(inc.branch);
                // Offset slightly to not cover the depot node itself
                const offsetX = x + 15;
                const offsetY = y - 15;
                
                return (
                  <div
                    key={`visual-inc-${inc.id}`}
                    className="absolute cursor-pointer group animate-bounce z-35"
                    style={{ top: `${offsetY}px`, left: `${offsetX}px` }}
                    id={`visual-incident-pin-${inc.id}`}
                  >
                    <div className="relative">
                      <div className="p-1 px-1.5 rounded-lg border-2 border-amber-500 bg-amber-950/90 flex items-center justify-center shadow-[0_0_12px_rgba(245,158,11,0.5)]">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-400 mr-1 animate-pulse" />
                        <span className="text-[7.5px] font-mono font-bold text-white uppercase tracking-wider">{inc.category.length > 4 ? inc.category.substring(0, 4) : inc.category}!</span>
                      </div>
                      
                      <div className="absolute left-1/2 -translate-x-1/2 bottom-8 hidden group-hover:block bg-slate-950 text-white border border-amber-500 rounded-xl p-3 text-[9px] font-mono min-w-[200px] whitespace-normal z-50 shadow-2xl">
                        <p className="font-extrabold text-amber-400 text-[10px] uppercase tracking-wide flex items-center gap-1">
                          ⚠️ ACTIVE {inc.category.toUpperCase()} ALERT
                        </p>
                        <p className="font-extrabold text-white mt-0.5">{inc.title}</p>
                        <p className="text-[8.5px] text-slate-400">Loc: {inc.branch} Depot | Reporter: {inc.reporter}</p>
                        <p className="text-[9.5px] text-slate-200 bg-slate-900 border border-slate-800 p-1.5 rounded-lg my-1.5 italic leading-normal">
                          "{inc.description}"
                        </p>
                        <div className="flex justify-between items-center text-[8px] uppercase font-mono font-black">
                          <span className="text-red-400 bg-red-500/10 px-1 py-0.5 rounded">{inc.severity} priority</span>
                          <span className="text-slate-500 font-normal">Unresolved</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Dynamic geographic custom safety zones rendering on vector map */}
              {zones && zones.map((z) => {
                const { x, y } = getXYFromCoordinates(z.lat, z.lng);
                // visually format radius (e.g., 20km = 30px visual radius)
                const visualRadius = Math.max(15, (z.radius / 100) * 80);
                
                let ringColorClass = "border-cyan-500/40 bg-cyan-500/5 hover:bg-cyan-500/10 shadow-[0_0_12px_rgba(6,182,212,0.15)]";
                let badgeColorClass = "border-cyan-800 text-cyan-400 bg-cyan-950/95";
                let pulseColorClass = "bg-cyan-400";
                
                if (z.color === "red") {
                  ringColorClass = "border-red-500/40 bg-red-500/5 hover:bg-red-500/10 shadow-[0_0_12px_rgba(239,68,68,0.15)] animate-pulse";
                  badgeColorClass = "border-red-800 text-red-00 bg-red-950/95";
                  pulseColorClass = "bg-red-500";
                } else if (z.color === "amber") {
                  ringColorClass = "border-amber-500/40 bg-amber-500/5 hover:bg-amber-500/10 shadow-[0_0_12px_rgba(245,158,11,0.15)]";
                  badgeColorClass = "border-amber-800 text-amber-400 bg-amber-950/95";
                  pulseColorClass = "bg-amber-500";
                } else if (z.color === "emerald") {
                  ringColorClass = "border-emerald-500/40 bg-emerald-500/5 hover:bg-emerald-500/10 shadow-[0_0_12px_rgba(16,185,129,0.15)]";
                  badgeColorClass = "border-emerald-800 text-emerald-400 bg-emerald-950/95";
                  pulseColorClass = "bg-emerald-500";
                } else if (z.color === "purple") {
                  ringColorClass = "border-purple-500/40 bg-purple-500/5 hover:bg-purple-500/10 shadow-[0_0_12px_rgba(168,85,247,0.15)]";
                  badgeColorClass = "border-purple-800 text-purple-400 bg-purple-950/95";
                  pulseColorClass = "bg-purple-500";
                }

                return (
                  <div
                    key={z.id}
                    className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-500 z-10"
                    style={{ left: `${x}px`, top: `${y}px` }}
                  >
                    {/* Ring Area Container */}
                    <div
                      className={`rounded-full border border-dashed flex items-center justify-center transition-all ${ringColorClass}`}
                      style={{ width: `${visualRadius * 2}px`, height: `${visualRadius * 2}px` }}
                    >
                      {/* Active blinking center sensor */}
                      <span className="relative flex h-2 w-2">
                        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${pulseColorClass}`}></span>
                        <span className={`relative inline-flex rounded-full h-2 w-2 ${pulseColorClass}`}></span>
                      </span>
                    </div>

                    {/* Operational Indicator label */}
                    <div className={`absolute top-full left-1/2 -translate-x-1/2 mt-1 border text-[7.5px] font-mono font-bold whitespace-nowrap px-1.5 py-0.5 rounded shadow-2xl ${badgeColorClass} select-none`}>
                      🛡️ {z.name} <span className="font-normal opacity-70">({z.radius}km)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Live Coordinate Logger Feed (Footer of Map area for mono coordinates tracking) */}
          <div className="bg-slate-950/90 border border-slate-850 rounded-xl p-3 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mt-4 text-[11px] font-mono select-none">
            <div className="flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-slate-400">Current GPS Telemetry Stream:</span>
              <span className="text-white bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                {selectedVehicle ? `${getVehiclePosition(selectedVehicle).lat.toFixed(4)}°N, ${getVehiclePosition(selectedVehicle).lng.toFixed(4)}°E` : "AWAITING TELECAST"}
              </span>
            </div>
            
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-slate-500">Simulate:</span>
              <button
                onClick={triggerGPSTelecastSimulator}
                disabled={isSimulating}
                className="bg-slate-900 border border-slate-800 hover:border-cyan-500/50 hover:bg-cyan-950/20 text-slate-300 hover:text-cyan-400 px-2 py-1 rounded text-[10px] flex items-center gap-1 cursor-pointer transition disabled:opacity-50"
              >
                <RotateCw className={`w-3 h-3 ${isSimulating ? "animate-spin text-cyan-400" : ""}`} />
                Randomize Coordinates Noise
              </button>
              {Object.keys(simulationCoords).length > 0 && (
                <button
                  onClick={resetGPSTelecast}
                  className="bg-slate-900 border border-slate-800 hover:border-red-500/50 hover:bg-red-950/20 text-slate-400 hover:text-red-400 px-2 py-1 rounded text-[10px] cursor-pointer transition"
                >
                  Reset GPS Nodes
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Selected Vehicle Quick Details Panel / Direct actions */}
        {selectedVehicle && (
          <div className="mt-4 p-4.5 bg-slate-950/40 border border-slate-800 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono bg-slate-800 font-bold px-2 py-0.5 rounded text-white border border-slate-700">
                  {selectedVehicle.regNo}
                </span>
                <span className="text-xs font-bold text-white">{selectedVehicle.model}</span>
                <span className="text-[10px] text-slate-500 font-mono">
                  Sector: <strong className="text-cyan-400">{getSectorFromCoordinates(getVehiclePosition(selectedVehicle).lat, getVehiclePosition(selectedVehicle).lng).label}</strong>
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Main Driver: <strong className="text-slate-100">{selectedVehicle.driver}</strong> • Active Sector Range: <span className="font-mono text-slate-300">{getSectorFromCoordinates(getVehiclePosition(selectedVehicle).lat, getVehiclePosition(selectedVehicle).lng).sectorName}</span>
              </p>
            </div>

            <div className="flex gap-3">
              {selectedVehicle.fuelAlert ? (
                <button
                  type="button"
                  id={`audit-dispatch-${selectedVehicle.id}`}
                  onClick={() => handleRealAudit(selectedVehicle.regNo)}
                  disabled={isAuditing[selectedVehicle.regNo]}
                  className={`px-3 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wide transition-all text-slate-950 cursor-pointer ${
                    isAuditing[selectedVehicle.regNo]
                      ? "bg-cyan-500 animate-pulse"
                      : "bg-red-500 hover:bg-red-400 shadow-[0_0_12px_rgba(239,68,68,0.35)]"
                  }`}
                >
                  {isAuditing[selectedVehicle.regNo] ? "⚡ Executing Audit..." : "⚠️ Dispatch Roadside Fuel Audit"}
                </button>
              ) : (
                <div className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-950/20 border border-emerald-900/50 px-3 py-1.5 rounded-xl">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Fuel Consumption Calibrated (No active siphoning)</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Fleet Stats & Action Center (Right Column - Span 5) */}
      <div className="lg:col-span-5 bg-slate-900/40 rounded-2xl border border-slate-800 p-5 flex flex-col justify-between" id="fleet-right-controls">
        <div className="space-y-4">
          
          {/* Header of rail with custom operational tabs */}
          <div className="flex border-b border-slate-800 pb-1.5 gap-2 select-none">
            <button
              type="button"
              onClick={() => setSidebarTab("vehicles")}
              className={`flex-1 text-center py-2.5 text-xs font-mono font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                sidebarTab === "vehicles"
                  ? "border-cyan-500 text-cyan-400"
                  : "border-transparent text-slate-500 hover:text-slate-300"
              }`}
            >
              📦 Vehicles Register ({filteredVehicles.length})
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab("zones")}
              className={`flex-1 text-center py-2.5 text-xs font-mono font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                sidebarTab === "zones"
                  ? "border-cyan-500 text-amber-400"
                  : "border-transparent text-slate-500 hover:text-slate-300"
              }`}
            >
              ⚠️ Geo-Fence Zones ({zones.length})
            </button>
          </div>

          {sidebarTab === "vehicles" ? (
            <div className="space-y-4">
              {/* Interactive Search Field */}
              <div className="relative">
                <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by vehicle reg, driver name, route..."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-2.5 text-[10px] font-mono text-slate-550 hover:text-white"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Siphoning Alert Strip Notice if any vehicle fuelAlert is active */}
              {vehicles.some(v => v.fuelAlert) && (
                <div className="p-3.5 rounded-xl bg-red-950/20 border border-red-900/30 space-y-1.5 text-rose-300">
                  <div className="flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-red-400 animate-bounce" />
                    <span className="text-xs font-black uppercase tracking-wider font-mono">Telemetry Alert: Fuel Theft Core Loop</span>
                  </div>
                  <p className="text-[10.5px] leading-relaxed text-rose-300/90">
                    Extreme consumption spike (&gt;35% over-consumption) noted on flagged trucks. Click <strong className="text-red-400">⚠️ Dispatch Roadside Fuel Audit</strong> above to initiate live intervention, which immediately resets fuel metrics, registers saving values, and audits corporate records.
                  </p>
                </div>
              )}

              {/* List of Vehicles */}
              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {filteredVehicles.length === 0 ? (
                  <div className="text-center py-6 text-slate-500 text-xs font-mono">
                    No active delivery trucks match "{searchQuery}"
                  </div>
                ) : (
                  filteredVehicles.map((v) => {
                    const isSelected = selectedVehicleId === v.id;
                    const pos = getVehiclePosition(v);
                    const sector = getSectorFromCoordinates(pos.lat, pos.lng);

                    let cardBorder = "bg-slate-950/30 border-slate-800 hover:border-slate-705";
                    if (isSelected) {
                      cardBorder = "bg-slate-900 border-cyan-800/80 shadow-[0_0_10px_rgba(6,182,212,0.1)]";
                    } else if (v.fuelAlert) {
                      cardBorder = "bg-red-950/10 border-red-900/40 hover:border-red-800";
                    }

                    // Compute zones vehicle is currently inside of
                    const vehicleInsideZones = zones.filter(z => (vehicleZonesState[v.id] || []).includes(z.id));

                    return (
                      <div 
                        key={v.id}
                        id={`fleet-item-${v.id}`}
                        onClick={() => setSelectedVehicleId(v.id)}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer flex justify-between items-center ${cardBorder}`}
                      >
                        <div className="space-y-1 min-w-0 flex-1 pr-2">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-xs font-extrabold text-white">{v.regNo}</span>
                            <span className="text-[9px] font-semibold text-slate-400 truncate max-w-[124px]">({v.model})</span>
                            {v.fuelAlert && <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping"></span>}
                          </div>
                          
                          <p className="text-[10px] text-slate-400 flex items-center gap-1.5 truncate">
                            <Compass className="w-3 h-3 text-slate-500" /> 
                            <span className="truncate">{v.currentRoute}</span>
                          </p>
                          
                          {vehicleInsideZones.length > 0 ? (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {vehicleInsideZones.map(vz => (
                                <span 
                                  key={vz.id} 
                                  className={`text-[8px] font-mono font-semibold px-1 rounded border ${
                                    vz.color === "cyan" ? "bg-cyan-950/80 border-cyan-850 text-cyan-400" :
                                    vz.color === "amber" ? "bg-amber-950/80 border-amber-850 text-amber-400" :
                                    vz.color === "red" ? "bg-red-950/80 border-red-850 text-red-400" :
                                    vz.color === "emerald" ? "bg-emerald-950/80 border-emerald-850 text-emerald-400" :
                                    "bg-purple-950/80 border-purple-850 text-purple-400"
                                  }`}
                                >
                                  🛡️ {vz.name}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="text-[9px] text-slate-500 font-mono uppercase">
                              Quadrant: <span className="text-cyan-400 font-bold">{sector.label}</span> ({sector.sectorName.split("•")[0]})
                            </p>
                          )}
                        </div>

                        <div className="text-right shrink-0">
                          <span className={`text-xs font-mono font-bold ${
                            v.fuelAlert ? "text-red-400" : "text-emerald-400"
                          }`}>
                            {v.fuelEfficiency}
                          </span>
                          <div className="text-[9px] text-slate-500 mt-1 font-mono">
                            Driver Score: <span className={`font-bold ${v.driverScore > 75 ? "text-emerald-400" : v.driverScore > 55 ? "text-amber-400" : "text-rose-400"}`}>{v.driverScore}%</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              
              {/* Form to Create Custom Zone */}
              <form onSubmit={handleAddNewZone} className="p-3.5 bg-slate-950/60 border border-slate-850 rounded-xl space-y-3">
                <div className="flex items-center gap-1.5 pb-2 border-b border-slate-900">
                  <Plus className="w-4 h-4 text-cyan-500" />
                  <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">Define Safety Geo-Fence</span>
                </div>

                {/* Name */}
                <div className="space-y-1">
                  <label className="text-[9.5px] font-mono font-semibold text-slate-500 uppercase">Boundary Zone Name</label>
                  <input
                    type="text"
                    required
                    value={zoneFormName}
                    onChange={(e) => setZoneFormName(e.target.value)}
                    placeholder="e.g. Masaka Border Highway Check"
                    className="w-full bg-slate-950 border border-slate-850 focus:border-cyan-500 rounded-lg p-2 text-xs text-white placeholder-slate-700"
                  />
                </div>

                {/* Presets location picker */}
                <div className="space-y-1">
                  <label className="text-[9.5px] font-mono font-semibold text-slate-500 uppercase">Center Location Preset</label>
                  <select 
                    onChange={(e) => {
                      const val = e.target.value;
                      if (!val) return;
                      const [la, ln] = val.split(",").map(Number);
                      setZoneFormLat(Number(la.toFixed(4)));
                      setZoneFormLng(Number(ln.toFixed(4)));
                    }}
                    className="w-full bg-slate-950 border border-slate-855 text-xs text-white p-2 rounded-lg focus:outline-none focus:border-cyan-500 font-mono"
                  >
                    <option value="">-- Click to pre-fill coordinates --</option>
                    <option value="0.3476,32.5825">📍 Kampala HQ Depot Area</option>
                    <option value="0.4244,33.2044">📍 Jinja Nile Highway Depot</option>
                    <option value="-0.6125,30.6558">📍 Mbarara Western Depot</option>
                    <option value="2.7712,32.2903">📍 Gulu Northern Depot</option>
                    {vehicles.map(v => {
                      const pos = getVehiclePosition(v);
                      return (
                        <option key={v.id} value={`${pos.lat},${pos.lng}`}>
                          🚚 Live position of truck {v.regNo} ({v.driver})
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Lat Lng */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-slate-500 uppercase">Latitude</label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={zoneFormLat}
                      onChange={(e) => setZoneFormLat(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-xs text-white font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-slate-500 uppercase">Longitude</label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={zoneFormLng}
                      onChange={(e) => setZoneFormLng(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-xs text-white font-mono"
                    />
                  </div>
                </div>

                {/* Radius Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[9.5px] font-mono">
                    <span className="text-slate-500 uppercase">Safety Radius Perimeter</span>
                    <span className="text-cyan-400 font-extrabold">{zoneFormRadius} kilometers</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="150"
                    step="5"
                    value={zoneFormRadius}
                    onChange={(e) => setZoneFormRadius(Number(e.target.value))}
                    className="w-full accent-cyan-500 cursor-pointer text-cyan-400"
                  />
                </div>

                {/* Color indicators */}
                <div className="space-y-1.5">
                  <span className="text-[9px] font-mono font-semibold text-slate-500 uppercase block">Indicator Aura</span>
                  <div className="flex gap-2">
                    {["cyan", "amber", "red", "emerald", "purple"].map((col) => (
                      <button
                        key={col}
                        type="button"
                        onClick={() => setZoneFormColor(col)}
                        className={`w-6 h-6 rounded-full border-2 cursor-pointer flex items-center justify-center transition ${
                          col === "cyan" ? "bg-cyan-500/20 border-cyan-400" :
                          col === "amber" ? "bg-amber-500/20 border-amber-400" :
                          col === "red" ? "bg-red-500/20 border-red-400" :
                          col === "emerald" ? "bg-emerald-500/20 border-emerald-400" :
                          "bg-purple-500/20 border-purple-400"
                        } ${zoneFormColor === col ? "scale-125 ring-2 ring-white/25" : "hover:scale-110"}`}
                      >
                        {zoneFormColor === col && <span className="w-1.5 h-1.5 rounded-full bg-white"></span>}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSavingZone}
                  className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono font-bold text-xs py-2 rounded-lg transition-all cursor-pointer disabled:opacity-50 mt-1.5 uppercase tracking-wide flex justify-center items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  {isSavingZone ? "Commissioning Zone..." : "Publish Geo-Safety Zone"}
                </button>
              </form>

              {/* Active Zones List */}
              <div className="space-y-2 border-t border-slate-900 pt-3">
                <span className="text-[10px] font-mono font-bold text-slate-500 uppercase block select-none">Operational Geo-Safety Gates ({zones.length})</span>
                
                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {zones.length === 0 ? (
                    <div className="text-center py-4 bg-slate-950/20 border border-slate-900 rounded-xl text-slate-550 text-xs font-mono">
                      No custom geographic safety zones defined.
                    </div>
                  ) : (
                    zones.map((z) => {
                      const insideVehicles = vehicles.filter(v => (vehicleZonesState[v.id] || []).includes(z.id));
                      
                      let textAndRingClass = "border-cyan-900/60 text-cyan-400 bg-cyan-950/10";
                      if (z.color === "red") textAndRingClass = "border-red-900/60 text-red-400 bg-red-950/10";
                      else if (z.color === "amber") textAndRingClass = "border-amber-900/60 text-amber-400 bg-amber-950/10";
                      else if (z.color === "emerald") textAndRingClass = "border-emerald-900/60 text-emerald-400 bg-emerald-950/10";
                      else if (z.color === "purple") textAndRingClass = "border-purple-900/60 text-purple-400 bg-purple-950/10";

                      return (
                        <div key={z.id} className={`p-3 rounded-xl border flex justify-between items-center ${textAndRingClass}`}>
                          <div className="space-y-0.5 text-left min-w-0 pr-2">
                            <div className="flex items-center gap-1.5 font-sans">
                              <span className="w-2 h-2 rounded-full bg-current animate-pulse"></span>
                              <strong className="text-white text-xs font-bold leading-none">{z.name}</strong>
                            </div>
                            <span className="text-[9.5px] font-mono text-slate-400 block pt-0.5">
                              Radius: {z.radius}km • Coord: {z.lat}, {z.lng}
                            </span>
                            
                            <div className="mt-1.5 text-[9px] font-mono">
                              {insideVehicles.length > 0 ? (
                                <span className="text-emerald-400 font-extrabold flex flex-wrap gap-1 items-center">
                                  <span>● INSIDE:</span>
                                  {insideVehicles.map(iv => (
                                    <span key={iv.id} className="bg-emerald-950 border border-emerald-900 text-[8px] px-1 rounded text-emerald-300 font-bold">
                                      {iv.regNo}
                                    </span>
                                  ))}
                                </span>
                              ) : (
                                <span className="text-slate-500 font-medium">● Operational (No trucks inside perimeter)</span>
                              )}
                            </div>
                          </div>

                          <button 
                            type="button"
                            onClick={() => handleDeleteZone(z.id)}
                            className="p-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer"
                            title="Decommission Zone"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* GSM Dispatch Logs Center / Mobile alerts log */}
              <div className="border-t border-slate-900 pt-3 space-y-2">
                <div className="flex justify-between items-center select-none">
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase block">SIMULATED SMARTPHONE PUSH ALERT DISPATCH FEED</span>
                  <button 
                    onClick={() => setHistoricAlerts([])}
                    className="text-[9px] font-mono text-slate-600 hover:text-slate-400 cursor-pointer"
                  >
                    Clear Logs
                  </button>
                </div>

                <div className="p-3 bg-slate-950 border border-slate-855 rounded-xl space-y-2 max-h-[160px] overflow-y-auto pr-1">
                  {historicAlerts.length === 0 ? (
                    <div className="text-center py-4 text-slate-600 text-[10px] font-mono italic">
                      Awaiting entry/exit telemetry updates... Use coordinates randomize noise generator to trigger crossing logs.
                    </div>
                  ) : (
                    historicAlerts.map((al) => (
                      <div key={al.id} className="text-[10px] font-mono border-b border-slate-900 pb-2 last:border-b-0 last:pb-0 text-left space-y-0.5">
                        <div className="flex justify-between items-center">
                          <span className={`font-bold uppercase text-[9px] ${al.channel === "SMS" ? "text-cyan-400" : al.channel === "Slack" ? "text-amber-400" : "text-purple-400"}`}>
                            [{al.channel} DISPATCH]
                          </span>
                          <span className="text-slate-550 text-[8px]">{al.timestamp}</span>
                        </div>
                        <p className="text-slate-300 leading-normal">
                          Vehicle <strong className="text-slate-100 font-bold">{al.vehicleReg}</strong> has <strong className={al.type === "entry" ? "text-emerald-400" : "text-amber-400"}>{al.type.toUpperCase()}ED</strong> zone: <strong className="text-slate-200">{al.zoneName}</strong>. 
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Selected Vehicle Deep Telemetry Display inside Sidebar */}
        {selectedVehicle && (
          <div className="mt-4 pt-4 border-t border-slate-800/80 space-y-3 bg-slate-950/50 rounded-xl p-3.5">
            <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 font-mono">
              <Gauge className="w-3.5 h-3.5 text-cyan-400" /> Core Diagnostic Matrix
            </h5>
            
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-500 text-[9px] uppercase font-mono block">Maintenance Level</span>
                <span className={`font-extrabold font-mono text-[11px] ${
                  selectedVehicle.maintenanceState === "Critical" 
                    ? "text-red-400 animate-pulse" 
                    : selectedVehicle.maintenanceState === "Needs Service" 
                      ? "text-amber-400" 
                      : "text-emerald-400"
                }`}>
                  ● {selectedVehicle.maintenanceState.toUpperCase()}
                </span>
              </div>
              
              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-500 text-[9px] uppercase font-mono block">Driver Transponder Link</span>
                <span className="text-emerald-400 font-mono font-semibold text-[11px]">OPTIMAL (98%)</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="bg-slate-905 p-2 px-2.5 rounded-lg border border-slate-850 text-[10px] text-slate-400 font-mono">
                Lat: <span className="text-white font-bold">{getVehiclePosition(selectedVehicle).lat}</span>
              </div>
              <div className="bg-slate-905 p-2 px-2.5 rounded-lg border border-slate-850 text-[10px] text-slate-400 font-mono">
                Lng: <span className="text-white font-bold">{getVehiclePosition(selectedVehicle).lng}</span>
              </div>
            </div>

            <div className="flex gap-2 items-start bg-slate-900/60 p-2.5 rounded-lg text-[10px] text-slate-400 leading-relaxed">
              <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                Simba freight vehicle tracker alerts trigger dynamically based on rotational fuel telemetry matching against standard linear slopes. Siphoning indicates siphoning in staging areas near Masaka and Jinja bypasses.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
