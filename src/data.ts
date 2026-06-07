import { 
  FinancialTransaction, 
  Employee, 
  FleetVehicle, 
  Asset, 
  IncidentReport, 
  LeakageAlert, 
  NationalKPI,
  DashboardStats
} from "./types";

export const initialTransactions: FinancialTransaction[] = [
  // Revenue Trans
  { id: "TX001", date: "2026-06-07", description: "Bulk Sugar Sale - Mukwano Supermarket Gulu", amount: 14500000, category: "Revenue", branch: "Gulu", referenceNumber: "REF-998822" },
  { id: "TX002", date: "2026-06-07", description: "Beverage Supply - Nakasero Hotel Association", amount: 8200000, category: "Revenue", branch: "Kampala", referenceNumber: "REF-112233" },
  { id: "TX003", date: "2026-06-06", description: "Wholesale Soap & Oil - Jinja Main Market", amount: 11800000, category: "Revenue", branch: "Jinja", referenceNumber: "REF-445566" },
  { id: "TX004", date: "2026-06-06", description: "Flour Delivery - Mbarara Bread Ltd", amount: 9400000, category: "Revenue", branch: "Mbarara", referenceNumber: "REF-778899" },
  { id: "TX005", date: "2026-06-05", description: "Cash Sale - Kampala Retailers Collective", amount: 6500000, category: "Revenue", branch: "Kampala", referenceNumber: "REF-109283" },
  // Normal Expenses
  { id: "TX006", date: "2026-06-05", description: "Main Generator Refueling - Shell Nakasero", amount: 3100000, category: "Expense", branch: "Kampala", referenceNumber: "REF-887711" },
  { id: "TX007", date: "2026-06-04", description: "Office Stationery & Utilities - Jinja", amount: 850000, category: "Expense", branch: "Jinja", referenceNumber: "REF-992200" },
  { id: "TX008", date: "2026-06-03", description: "Warehouse Offloaders Wages - Gulu Depot", amount: 1200000, category: "Expense", branch: "Gulu", referenceNumber: "REF-773322" },
  // FRAUD 1: Duplicate voucher payments
  { id: "TX009", date: "2026-06-05", description: "Mukono Spares - Generator Replacement Battery", amount: 3450000, category: "Expense", branch: "Kampala", referenceNumber: "VOUCH-55123" },
  { id: "TX010", date: "2026-06-05", description: "Mukono Spares - Generator Replacement Battery", amount: 3450000, category: "Expense", branch: "Kampala", referenceNumber: "VOUCH-55123" }, // DUPLICATE
  { id: "TX011", date: "2026-06-04", description: "Quick Gas Uganda - Depot Propane Refill", amount: 1800000, category: "Expense", branch: "Mbarara", referenceNumber: "VOUCH-22998" },
  { id: "TX012", date: "2026-06-04", description: "Quick Gas Uganda - Depot Propane Refill", amount: 1800000, category: "Expense", branch: "Mbarara", referenceNumber: "VOUCH-22998" }, // DUPLICATE
  // FRAUD 2: Payroll Ghost Workers (Okello Moses listed twice)
  { id: "TX013", date: "2026-05-30", description: "Salary Pay - Okello Moses (Contractor)", amount: 950000, category: "Payroll", branch: "Gulu", referenceNumber: "PAY-9018A" },
  { id: "TX014", date: "2026-05-30", description: "Salary Pay - Okello Moses (Contractor)", amount: 950000, category: "Payroll", branch: "Gulu", referenceNumber: "PAY-9018B" }, // GHOST WORKER/DBL PAY
  { id: "TX015", date: "2026-05-30", description: "Salary Pay - Kato Frank (Admin)", amount: 1250000, category: "Payroll", branch: "Kampala", referenceNumber: "PAY-7712C" }, // GHOST (No attendance / checklist)
  { id: "TX016", date: "2026-05-30", description: "Salary Pay - Babirye Sandra (Sales lead)", amount: 2400000, category: "Payroll", branch: "Kampala", referenceNumber: "PAY-6651D" },
];

export const initialEmployees: Employee[] = [
  { id: "EMP01", name: "Babirye Sandra", branch: "Kampala", role: "Sales Team Lead", attendanceRate: 98, productivityRate: 94, tasksCompleted: 145, resignationRisk: 8, resignationFactors: [] },
  { id: "EMP02", name: "Mukasa Herbert", branch: "Kampala", role: "Delivery Driver", attendanceRate: 91, productivityRate: 85, tasksCompleted: 110, resignationRisk: 14, resignationFactors: [] },
  { id: "EMP03", name: "Okello Moses", branch: "Gulu", role: "Depot Storekeeper", attendanceRate: 94, productivityRate: 88, tasksCompleted: 95, resignationRisk: 19, resignationFactors: [] },
  { id: "EMP04", name: "Kato Frank", branch: "Kampala", role: "Junior Admin Assistant", attendanceRate: 0, productivityRate: 0, tasksCompleted: 0, resignationRisk: 95, resignationFactors: ["No check-ins in 30 days", "Unresponsive on company channels"] }, // payroll anomaly
  { id: "EMP05", name: "Nsubuga Derrick", branch: "Jinja", role: "Inventory Supervisor", attendanceRate: 88, productivityRate: 71, tasksCompleted: 78, resignationRisk: 72, resignationFactors: ["3 consecutive late arrivals", "Low supervisor reviews", "Expressed fatigue in 1-on-1 survey"] }, // high resignation risk
  { id: "EMP06", name: "Kemigisha Phiona", branch: "Mbarara", role: "Customer Relations Manager", attendanceRate: 96, productivityRate: 92, tasksCompleted: 122, resignationRisk: 12, resignationFactors: [] },
  { id: "EMP07", name: "Atwine Brian", branch: "Mbarara", role: "Warehouse Loader", attendanceRate: 74, productivityRate: 55, tasksCompleted: 60, resignationRisk: 68, resignationFactors: ["Repeated unexcused absences", "High commute times from Bushenyi"] },
];

export const initialFleetVehicles: FleetVehicle[] = [
  { 
    id: "FLEET01", 
    regNo: "UBA 123X", 
    model: "Isuzu Forward FVR", 
    driver: "Ssemwanga Julius", 
    currentRoute: "Kampala - Jinja Hwy", 
    fuelEfficiency: "+35% over-consumption", 
    fuelAlert: true, 
    driverScore: 58, 
    maintenanceState: "Needs Service",
    location: { lat: 0.3476, lng: 32.5825, lastUpdate: "10 mins ago" } 
  },
  { 
    id: "FLEET02", 
    regNo: "UBB 456Y", 
    model: "Toyota Hilux Pickup", 
    driver: "Mukasa Herbert", 
    currentRoute: "Entebbe Expressway", 
    fuelEfficiency: "Normal (-2%)", 
    fuelAlert: false, 
    driverScore: 92, 
    maintenanceState: "Good",
    location: { lat: 0.1344, lng: 32.5694, lastUpdate: "Just now" } 
  },
  { 
    id: "FLEET03", 
    regNo: "UBD 789Z", 
    model: "Mitsubishi Fuso Fighter", 
    driver: "Opio Patrick", 
    currentRoute: "Kampala - Gulu Hwy (Luwero district)", 
    fuelEfficiency: "Normal (+5%)", 
    fuelAlert: false, 
    driverScore: 84, 
    maintenanceState: "Good",
    location: { lat: 0.8122, lng: 32.5015, lastUpdate: "35 mins ago" } 
  },
  { 
    id: "FLEET04", 
    regNo: "UBE 550M", 
    model: "Fuso Dump Truck", 
    driver: "Ssebaggala Ronald", 
    currentRoute: "Mbarara Bypass", 
    fuelEfficiency: "+41% over-consumption", 
    fuelAlert: true, 
    driverScore: 45, 
    maintenanceState: "Critical", // Critical issue! Fuel theft suspect or engine breakdown
    location: { lat: -0.6125, lng: 30.6558, lastUpdate: "2 mins ago" } 
  },
];

export const initialAssets: Asset[] = [
  {
    id: "AST01",
    name: "Nakasero HQ Backup Generator",
    branch: "Kampala",
    type: "Diesel Generator 150kVA",
    status: "Active",
    healthScore: 88,
    predictedFailureDays: 12, // Needs filter clean predicting failure
    lastMaintenance: "2026-04-15",
    telemetry: { temperature: 84, vibration: "High", runtimeHours: 850 }
  },
  {
    id: "AST02",
    name: "Gulu Cold Room Unit A",
    branch: "Gulu",
    type: "Refrigeration Compressor",
    status: "Needs Maintenance",
    healthScore: 48,
    predictedFailureDays: 3, // CRITICAL: food spoil risk
    lastMaintenance: "2025-11-20",
    telemetry: { temperature: 24, vibration: "Critical", runtimeHours: 2500 }
  },
  {
    id: "AST03",
    name: "Jinja Warehouse Core Router",
    branch: "Jinja",
    type: "Core Fiber Router Cisco",
    status: "Active",
    healthScore: 96,
    predictedFailureDays: 180,
    lastMaintenance: "2026-05-10",
    telemetry: { temperature: 42, vibration: "Normal", runtimeHours: 4200 }
  },
  {
    id: "AST04",
    name: "Kampala Label Printer Main Desk",
    branch: "Kampala",
    type: "Industrial Zebra Printer",
    status: "Active",
    healthScore: 65,
    predictedFailureDays: 24,
    lastMaintenance: "2026-01-08",
    telemetry: { vibration: "Normal", runtimeHours: 650 }
  }
];

export const initialIncidents: IncidentReport[] = [
  {
    id: "INC001",
    title: "Commercial Generator Sudden Power Shutdown",
    reporter: "Ssemwanga Julius",
    branch: "Kampala",
    category: "Equipment Failure",
    description: "During the main power outage this morning, the Nakasero backup generator turned off under heavyload. Unstable RPM with dark smoke suspected bad injectors.",
    severity: "Critical",
    date: "2026-06-07T06:30:00Z",
    status: "Investigating"
  },
  {
    id: "INC002",
    title: "Suspicious Diesel Offloading Activity",
    reporter: "Atwine Brian",
    branch: "Mbarara",
    category: "Theft",
    description: "Observed truck UBE 550M parked near a private depot in Masaka bypass for over 45 minutes off-route. Suspect driver is siphoning diesel to unauthorized jerry cans.",
    severity: "High",
    date: "2026-06-06T19:45:00Z",
    status: "Reported"
  },
  {
    id: "INC003",
    title: "Jinja Depot Router Surge Damage",
    reporter: "Nsubuga Derrick",
    branch: "Jinja",
    category: "Power Outage",
    description: "Power surge during UMEME heavy storm damaged the secondary network switch power adapter. Waiting for replacement fuses.",
    severity: "Medium",
    date: "2026-06-05T14:10:00Z",
    status: "Resolved"
  }
];

export const initialLeakageAlerts: LeakageAlert[] = [
  {
    id: "LKG001",
    type: "Duplicate Payment",
    title: "Double Disbursement to Mukono Spares Ltd",
    description: "Two identical payments of UGX 3,450,000 processed on Vouch-55123 reference code back-to-back within 4 minutes. Verified Kampala finance terminal.",
    severity: "Critical",
    timestamp: "2026-06-07T07:15:00Z",
    status: "Alarm"
  },
  {
    id: "LKG002",
    type: "Duplicate Payment",
    title: "Double Disbursement to Quick Gas Uganda",
    description: "Two identical payments of UGX 1,800,000 processed on Vouch-22998 reference code within 2 hours. Verified Mbarara petty account ledger.",
    severity: "High",
    timestamp: "2026-06-06T15:20:00Z",
    status: "Alarm"
  },
  {
    id: "LKG003",
    type: "Ghost Worker",
    title: "Okello Moses Double Payroll File",
    description: "Okello Moses received contractor wages of UGX 950,000 under active employee file PAY-9018A and PAY-9018B concurrently for May salaries.",
    severity: "High",
    timestamp: "2026-06-07T01:10:00Z",
    status: "Alarm"
  },
  {
    id: "LKG004",
    type: "Ghost Worker",
    title: "Suspicious Inactive Salary Draw",
    description: "Junior Admin Kato Frank received a monthly salary of UGX 1,250,000 despite having 0% attendance, 0 task entries, and zero device logins in the system.",
    severity: "High",
    timestamp: "2026-06-07T03:40:00Z",
    status: "Alarm"
  },
  {
    id: "LKG005",
    type: "Suspicious Fuel Consumption",
    title: "Severe Fuel Efficiency Deviation on UBE 550M",
    description: "Vehicle consumed +41% more diesel than standard rate on Mbarara route. Coincides with unexplained off-route delay in Lyantonde/Masaka area.",
    severity: "Medium",
    timestamp: "2026-06-07T05:00:00Z",
    status: "Under Review"
  }
];

export const initialNationalKPIs: NationalKPI = {
  dieselPrice: 5450, // UGX per Liter (Kampala Petrol Station Average)
  petrolPrice: 5680, // UGX per Liter
  kampalaJamIndex: 78, // Very High traffic jam index (typical)
  businessConfidenceIndex: 62,
  inflationsRate: 4.8
};

export function computeDashboardStats(
  txs: FinancialTransaction[],
  vehicles: FleetVehicle[],
  incidents: IncidentReport[],
  alarms: LeakageAlert[],
  employees: Employee[]
): DashboardStats {
  const todayStr = "2026-06-07";
  
  // Sum today's revenue
  const revenueToday = txs
    .filter(t => t.date === todayStr && t.category === "Revenue")
    .reduce((sum, t) => sum + t.amount, 0);

  // Sum today's expenses
  const expensesToday = txs
    .filter(t => t.date === todayStr && t.category === "Expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const activeVehicles = vehicles.length;
  
  const unresolvedIncidents = incidents.filter(i => i.status !== "Resolved").length;
  
  const leakageAlertCount = alarms.filter(a => a.status !== "Resolved").length;

  // Active employees (attendance greater than 70)
  const presentEmployeesCount = employees.filter(e => e.attendanceRate > 0).length;
  const staffAttendancePercentage = Math.round(
    employees.reduce((sum, e) => sum + e.attendanceRate, 0) / employees.length
  );

  return {
    revenueToday,
    expensesToday,
    activeVehicles,
    unresolvedIncidents,
    leakageAlertCount,
    staffAttendancePercentage
  };
}
