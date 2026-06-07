import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

import { 
  initialTransactions,
  initialEmployees,
  initialFleetVehicles,
  initialAssets,
  initialIncidents,
  initialLeakageAlerts,
  initialNationalKPIs,
  computeDashboardStats
} from "./src/data.js"; // Note: .js extension for TS import resolution in ESM

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In-memory data store for operations persistence across refresh
let transactions = [...initialTransactions];
let employees = [...initialEmployees];
let fleetVehicles = [...initialFleetVehicles];
let assets = [...initialAssets];
let incidents = [...initialIncidents];
let leakageAlerts = [...initialLeakageAlerts];
const nationalKPIs = { ...initialNationalKPIs };

// In-memory custom safety geographic zones
let customZones = [
  {
    id: "ZONE-001",
    name: "Masaka Highway Transit Zone",
    lat: -0.3421,
    lng: 31.7512,
    radius: 40,
    color: "cyan"
  },
  {
    id: "ZONE-002",
    name: "Karuma Power Checkpoint",
    lat: 2.2268,
    lng: 32.2471,
    radius: 35,
    color: "amber"
  }
];

// In-memory user profile settings initialized with user metadata
let profileSettings = {
  fullName: "Ssembugu Moses",
  role: "Regional Logistics Manager",
  branch: "Kampala",
  phone: "+256 702 123456",
  email: "travourstak22@gmail.com",
  fuelAlertThreshold: 30,
  incidentAlertSeverity: "High",
  slackWebhookEnabled: true,
  smsAlertsEnabled: true,
};

// Lazy initialize Gemini client to prevent crash on startup if missing API key
let genAI: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY environment variable is not defined.");
  }
  if (!genAI) {
    genAI = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return genAI;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // 1. Get entire organization data
  app.get("/api/org-info", (req, res) => {
    const stats = computeDashboardStats(transactions, fleetVehicles, incidents, leakageAlerts, employees);
    res.json({
      transactions,
      employees,
      fleetVehicles,
      assets,
      incidents,
      leakageAlerts,
      nationalKPIs,
      profile: profileSettings,
      stats,
      zones: customZones
    });
  });

  // 2. Report a new incident
  app.post("/api/incidents", (req, res) => {
    const { title, reporter, branch, category, description, severity } = req.body;
    
    if (!title || !reporter || !branch || !category || !description || !severity) {
      res.status(400).json({ error: "Missing required incident fields" });
      return;
    }

    const newIncident = {
      id: `INC${String(incidents.length + 1).padStart(3, "0")}`,
      title,
      reporter,
      branch,
      category,
      description,
      severity,
      date: new Date().toISOString(),
      status: "Reported" as const
    };

    incidents.unshift(newIncident);

    // Also trigger a corresponding irregularity alert if theft or high severity is reported
    if (category === "Theft" || severity === "High" || severity === "Critical") {
      leakageAlerts.unshift({
        id: `LKG${String(leakageAlerts.length + 1).padStart(3, "0")}`,
        type: category === "Theft" ? "Irregular Activity" : "Suspicious Fuel Consumption",
        title: `NEW ALERT: ${title}`,
        description: `Employee reported incident at ${branch}: ${description.substring(0, 100)}...`,
        severity: severity,
        timestamp: new Date().toISOString(),
        status: "Alarm"
      });
    }

    res.json({ success: true, incident: newIncident });
  });

  // 3. Resolve/Review an alert or update item
  app.post("/api/leakage-resolve", (req, res) => {
    const { id, targetStatus } = req.body;
    
    if (!id || !targetStatus) {
      res.status(400).json({ error: "Missing ID or targetStatus" });
      return;
    }

    const alertIdx = leakageAlerts.findIndex(a => a.id === id);
    if (alertIdx !== -1) {
      // If it is a duplicate payment and status is resolved, let's remove/fix the duplicate transaction too!
      const alert = leakageAlerts[alertIdx];
      alert.status = targetStatus;

      if (targetStatus === "Resolved") {
        if (alert.type === "Duplicate Payment") {
          // Identify duplicate transaction on Kampala/Mbarara ledger and remove the duplicate (or correct in-memory)
          const targetRef = alert.title.includes("Mukono") ? "VOUCH-55123" : "VOUCH-22998";
          const dblIndex = transactions.findIndex(t => t.referenceNumber === targetRef && t.id.match(/TX010|TX012/));
          if (dblIndex !== -1) {
            transactions.splice(dblIndex, 1); // delete the duplicate payment transaction
          }
        } else if (alert.type === "Ghost Worker") {
          // Fix payroll of Gulu Moses Okello double file
          if (alert.title.includes("Okello")) {
            const dblIdx = transactions.findIndex(t => t.id === "TX014");
            if (dblIdx !== -1) {
              transactions.splice(dblIdx, 1); // remove ghost payment
            }
            const empIdx = employees.findIndex(e => e.id === "EMP03");
            if (empIdx !== -1) {
              employees[empIdx].resignationFactors = employees[empIdx].resignationFactors.filter(f => !f.includes("Double file"));
            }
          } else if (alert.title.includes("Frank")) {
            // Dismiss/terminate Kato Frank (0% attendance)
            const dblIdx = transactions.findIndex(t => t.id === "TX015");
            if (dblIdx !== -1) {
              transactions.splice(dblIdx, 1); // remove ghost payment
            }
            employees = employees.filter(e => e.id !== "EMP04");
          }
        }
      }

      res.json({ success: true, alerts: leakageAlerts, transactions });
    } else {
      res.status(404).json({ error: "Alert not found" });
    }
  });

  // 3.5 Force Fleet/Fuel Audit & Calibration
  app.post("/api/fleet-audit", (req, res) => {
    const { regNo } = req.body;
    if (!regNo) {
      res.status(400).json({ error: "Missing regNo" });
      return;
    }

    const vehicleIdx = fleetVehicles.findIndex(v => v.regNo === regNo);
    if (vehicleIdx !== -1) {
      const v = fleetVehicles[vehicleIdx];
      v.fuelAlert = false;
      v.fuelEfficiency = "Normal (-1% optimal)";
      v.driverScore = Math.max(v.driverScore, 91);
      v.maintenanceState = "Good";

      // Auto-resolve corresponding fuel leakage alerts in-memory!
      leakageAlerts.forEach(alert => {
        if (alert.title.includes(v.regNo) || alert.description.includes(v.regNo)) {
          alert.status = "Resolved";
        }
      });

      // Insert an audited transaction record for fuel calibration adjustment
      const refundAmt = 450000; // estimated fuel leakage recovered
      transactions.unshift({
        id: `TX${String(transactions.length + 1).padStart(3, "0")}`,
        date: "2026-06-07",
        description: `Audit Recovery - Recovered fuel over-consumption loss for ${regNo}`,
        amount: refundAmt,
        category: "Revenue",
        branch: v.currentRoute.includes("Mbarara") ? "Mbarara" : "Kampala",
        referenceNumber: `REC-${v.id}`
      });

      res.json({ success: true, message: `Calibration completed for ${regNo}` });
    } else {
      res.status(404).json({ error: "Vehicle not found" });
    }
  });

  // GET and POST Profile preferences Endpoints
  app.get("/api/profile", (req, res) => {
    res.json(profileSettings);
  });

  app.post("/api/profile", (req, res) => {
    const { 
      fullName, 
      role, 
      branch, 
      phone, 
      email, 
      fuelAlertThreshold, 
      incidentAlertSeverity, 
      slackWebhookEnabled, 
      smsAlertsEnabled 
    } = req.body;

    profileSettings = {
      fullName: fullName || profileSettings.fullName,
      role: role || profileSettings.role,
      branch: branch || profileSettings.branch,
      phone: phone || profileSettings.phone,
      email: email || profileSettings.email,
      fuelAlertThreshold: typeof fuelAlertThreshold === "number" ? fuelAlertThreshold : Number(fuelAlertThreshold) || profileSettings.fuelAlertThreshold,
      incidentAlertSeverity: incidentAlertSeverity || profileSettings.incidentAlertSeverity,
      slackWebhookEnabled: slackWebhookEnabled !== undefined ? !!slackWebhookEnabled : profileSettings.slackWebhookEnabled,
      smsAlertsEnabled: smsAlertsEnabled !== undefined ? !!smsAlertsEnabled : profileSettings.smsAlertsEnabled,
    };
    res.json({ success: true, profile: profileSettings });
  });

  // GET and POST and DELETE Geographic Safety Zones endpoints
  app.get("/api/zones", (req, res) => {
    res.json(customZones);
  });

  app.post("/api/zones", (req, res) => {
    const { name, lat, lng, radius, color } = req.body;
    if (!name || lat === undefined || lng === undefined || !radius) {
      res.status(400).json({ error: "Missing zone parameters: name, lat, lng, and radius are required." });
      return;
    }

    const newZone = {
      id: `ZONE-${String(customZones.length + 1).padStart(3, "0")}`,
      name,
      lat: Number(lat),
      lng: Number(lng),
      radius: Number(radius),
      color: color || "cyan"
    };

    customZones.push(newZone);
    res.json({ success: true, zone: newZone, zones: customZones });
  });

  app.delete("/api/zones/:id", (req, res) => {
    const { id } = req.params;
    const initialLength = customZones.length;
    customZones = customZones.filter(z => z.id !== id);
    if (customZones.length < initialLength) {
      res.json({ success: true, zones: customZones });
    } else {
      res.status(404).json({ error: "Zone not found" });
    }
  });

  // 4. Executive AI Advisor endpoint powered by Gemini 3.5 Flash
  app.post("/api/chat", async (req, res) => {
    const { messages } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      res.status(400).json({ error: "Invalid context messages" });
      return;
    }

    try {
      const client = getGeminiClient();
      const stats = computeDashboardStats(transactions, fleetVehicles, incidents, leakageAlerts, employees);
      
      // Inject structural Uganda Organization dataset as state into system instruction to ground the model
      const orgStatePrompt = `You are the Sentinel Uganda Executive Advisor AI-powered intelligence agent.
You have live, direct integration with the ERP, Telemetry track, Fleet monitoring, Corruption Leakage Alarm controls, and HR dashboards.
The user is a senior director of "Simba Wholesale Logistics Ltd", a leading trading and supply company in Uganda with branches in:
- Kampala (HQ in Nakasero/Industrial Area - major high traffic, power surge issues, headquarters controls)
- Gulu (Northern depot - handles bulk grain/sugar supply, cold chain compressor refrigeration unit)
- Jinja (Eastern warehouse - core router, distribution near Nile Breweries)
- Mbarara (Western depot - dairy & milk distribution, heavy distance transit)

Here is the CURRENT live state of the organization:
- Today's Financials: Today's Revenue is ${stats.revenueToday.toLocaleString()} UGX and today's Expenses is ${stats.expensesToday.toLocaleString()} UGX.
- Fleet Monitoring Status: There are ${fleetVehicles.length} vehicles active.
    * Note: Vehicle "UBA 123X" (Isuzu FVR, driver Ssemwanga Julius on Kampala-Jinja highway) has an active alert: "${fleetVehicles.find(v => v.id === "FLEET01")?.fuelEfficiency}" with safety rating ${fleetVehicles.find(v => v.id === "FLEET01")?.driverScore}% and condition "${fleetVehicles.find(v => v.id === "FLEET01")?.maintenanceState}".
    * Note: Vehicle "UBE 550M" (Fuso Dump truck, driver Ssebaggala Ronald on Mbarara bypass) is in CRITICAL state with warning "${fleetVehicles.find(v => v.id === "FLEET04")?.fuelEfficiency}" and score ${fleetVehicles.find(v => v.id === "FLEET04")?.driverScore}%. Siphoning or fuel theft is suspected near Masaka by employee reports.
- Leakage Hazards list:
    ${JSON.stringify(leakageAlerts.filter(a => a.status !== "Resolved"))}
- Employee State:
    ${JSON.stringify(employees)}
    * Inactive/Ghost employee "Kato Frank" has 0% attendance but was processed for salary.
    * Nsubuga Derrick in Jinja has high resignation risk (${employees.find(e => e.id === "EMP05")?.resignationRisk}%) due to fatigue/late inputs.
- Backup Generators & Assets Status:
    ${JSON.stringify(assets)}
    * Gulu 冷 Room compressor compressor is high risk (status "${assets.find(a => a.id === "AST02")?.status}", health index ${assets.find(a => a.id === "AST02")?.healthScore}%) and predicted to fail within ${assets.find(a => a.id === "AST02")?.predictedFailureDays} days.
    * Nakasero Generator is high temperature load, predicted breakdown in ${assets.find(a => a.id === "AST01")?.predictedFailureDays} days.

When answering, ALWAYS provide incredibly actionable, mathematically precise, local insights with a professional, sharp Ugandan operational tone.
Recommend concrete actions for resolving leakage risks (dismiss double vouchers, audit fuel siphoning near Masaka, optimize Jinja staff shifts). Use Ugandan shillings (UGX) for currencies. Address the specific questions clearly based on this data.`;

      const formattedContents = messages.map(msg => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }]
      }));

      // Call Gemini 3.5 Flash using generateContent
      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: formattedContents,
        config: {
          systemInstruction: orgStatePrompt,
          temperature: 0.75
        }
      });

      res.json({ reply: response.text });
    } catch (err: any) {
      console.error("Gemini Advisor Endpoint Error:", err);
      res.status(500).json({ 
        error: "Advisor failed to process", 
        details: err.message,
        missingKey: !process.env.GEMINI_API_KEY 
      });
    }
  });

  // Serve static UI assets and handle dev server matching
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Sentinel Uganda] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Failed to start server:", err);
});
