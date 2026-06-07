export interface FinancialTransaction {
  id: string;
  date: string;
  description: string;
  amount: number; // in UGX
  category: "Revenue" | "Expense" | "Payroll";
  branch: string;
  referenceNumber: string;
  tags?: string[];
}

export interface Employee {
  id: string;
  name: string;
  branch: string;
  role: string;
  attendanceRate: number; // 0 to 100
  productivityRate: number; // 0 to 100
  tasksCompleted: number;
  resignationRisk: number; // probability from 0 to 100
  resignationFactors: string[];
}

export interface FleetVehicle {
  id: string;
  regNo: string;
  model: string;
  driver: string;
  currentRoute: string;
  fuelEfficiency: string; // e.g., "+35% consumption" index
  fuelAlert: boolean;
  driverScore: number; // 0 to 100
  maintenanceState: "Good" | "Needs Service" | "Critical";
  location: {
    lat: number;
    lng: number;
    lastUpdate: string;
  };
}

export interface Asset {
  id: string;
  name: string;
  branch: string;
  type: string;
  status: "Active" | "Out of Service" | "Needs Maintenance";
  healthScore: number; // 0 to 100
  predictedFailureDays: number;
  lastMaintenance: string;
  telemetry: {
    temperature?: number;
    vibration?: "Normal" | "High" | "Critical";
    runtimeHours: number;
  };
}

export interface IncidentReport {
  id: string;
  title: string;
  reporter: string;
  branch: string;
  category: "Theft" | "Accident" | "Power Outage" | "Equipment Failure" | "Other";
  description: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  date: string;
  status: "Reported" | "Investigating" | "Resolved";
}

export interface LeakageAlert {
  id: string;
  type: "Duplicate Payment" | "Ghost Worker" | "Suspicious Fuel Consumption" | "Irregular Activity";
  title: string;
  description: string;
  severity: "Medium" | "High" | "Critical";
  timestamp: string;
  status: "Alarm" | "Under Review" | "Resolved";
}

export interface NationalKPI {
  dieselPrice: number; // UGX per liter
  petrolPrice: number; // UGX per liter
  kampalaJamIndex: number; // 0 to 100
  businessConfidenceIndex: number; // 0 to 100
  inflationsRate: number; // percentage
}

export interface DashboardStats {
  revenueToday: number;
  expensesToday: number;
  activeVehicles: number;
  unresolvedIncidents: number;
  leakageAlertCount: number;
  staffAttendancePercentage: number;
}

export interface UserProfile {
  fullName: string;
  role: string;
  branch: "Kampala" | "Mbarara" | "Gulu" | "Jinja";
  phone: string;
  email: string;
  fuelAlertThreshold: number;
  incidentAlertSeverity: "Low" | "Medium" | "High" | "Critical";
  slackWebhookEnabled: boolean;
  smsAlertsEnabled: boolean;
}

export interface CustomZone {
  id: string;
  name: string;
  lat: number;
  lng: number;
  radius: number; // radius in km
  color: string; // e.g. cyan, red, amber, emerald, purple
}

export interface ZoneAlert {
  id: string;
  vehicleReg: string;
  vehicleModel: string;
  zoneName: string;
  type: "entry" | "exit";
  timestamp: string;
  channel: "SMS" | "Slack" | "Push";
}


