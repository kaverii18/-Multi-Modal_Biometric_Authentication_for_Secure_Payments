import express from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { 
  INITIAL_TRANSACTIONS, 
  INITIAL_INCIDENTS, 
  INITIAL_AUDIT_LOGS, 
  INITIAL_USER_PROFILES 
} from "./src/data/mockData";
import { calculateRiskAssessment, generateDeterministicExplanation } from "./src/utils/riskEngine";
import { Transaction, SecurityIncident, AuditLog, UserBehaviourProfile } from "./src/types";

// In-memory persistent state during server runtime
let transactions: Transaction[] = [...INITIAL_TRANSACTIONS];
let incidents: SecurityIncident[] = [...INITIAL_INCIDENTS];
let auditLogs: AuditLog[] = [...INITIAL_AUDIT_LOGS];
let userProfiles: UserBehaviourProfile[] = [...INITIAL_USER_PROFILES];
let isAiServiceActive = true; // Toggle for AI failure recovery demonstration

// Lazy Gemini client helper
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !isAiServiceActive) {
    return null;
  }
  try {
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  } catch (err) {
    console.error("Error initializing Gemini client:", err);
    return null;
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Helper for audit logging
  function logAudit(eventType: AuditLog['eventType'], actor: string, details: string, metadata: Record<string, any> = {}) {
    const log: AuditLog = {
      id: `AUD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      eventType,
      actor,
      details,
      metadata,
      integrityHash: Buffer.from(`${Date.now()}_${eventType}_${details}`).toString('base64').substring(0, 32),
    };
    auditLogs.unshift(log);
    return log;
  }

  // ===================== API ROUTES =====================

  // 1. Health & System Status
  app.get("/api/system-status", (req, res) => {
    res.json({
      status: "operational",
      aiMode: isAiServiceActive ? "ACTIVE" : "DISABLED_MANUAL",
      hasApiKey: Boolean(process.env.GEMINI_API_KEY),
      activeEngine: isAiServiceActive && process.env.GEMINI_API_KEY ? "AI_AND_RULES_HYBRID" : "DETERMINISTIC_FALLBACK",
      biometricSensors: {
        faceRecognition: "ONLINE_READY",
        livenessAntiSpoof: "ONLINE_READY",
        fingerprintSensor: "ONLINE_SIMULATED",
        irisScanner: "ONLINE_SIMULATED"
      },
      database: "ONLINE_IN_MEMORY",
      lastAuditSync: auditLogs[0]?.timestamp || new Date().toISOString()
    });
  });

  // Toggle AI mode for testing resilience / fallback demonstration
  app.post("/api/system-status/toggle-ai", (req, res) => {
    const { enabled } = req.body;
    isAiServiceActive = typeof enabled === "boolean" ? enabled : !isAiServiceActive;
    
    logAudit(
      'SYSTEM_FALLBACK_TRIGGERED', 
      'Admin / Security Analyst', 
      isAiServiceActive 
        ? 'AI Security Engine manually ENABLED. Full LLM explainability and contextual reasoning restored.' 
        : 'AI Security Engine manually DISABLED (Simulated Outage). System operating strictly on Deterministic Fallback Security Engine.'
    );

    res.json({
      success: true,
      aiMode: isAiServiceActive ? "ACTIVE" : "DISABLED_MANUAL",
      activeEngine: isAiServiceActive && process.env.GEMINI_API_KEY ? "AI_AND_RULES_HYBRID" : "DETERMINISTIC_FALLBACK"
    });
  });

  // 2. Risk Assessment Engine Endpoint
  app.post("/api/risk-assess", async (req, res) => {
    try {
      const { 
        transactionId = `TX-${Date.now().toString().slice(-4)}`,
        userId = "USR-001",
        amount, 
        isNewDevice = false, 
        isUnusualLocation = false, 
        locationCity = "Pune",
        isOffHours = false,
        failedAttempts = 0,
        recentTxCountIn10Min = 1,
        forceLivenessFail = false,
        biometricResults = []
      } = req.body;

      const profile = userProfiles.find(u => u.userId === userId) || userProfiles[0];
      
      // Calculate transparent mathematical score
      const assessment = calculateRiskAssessment({
        transactionId,
        userId,
        userProfile: profile,
        amount: Number(amount),
        isNewDevice,
        isUnusualLocation,
        locationCity,
        isOffHours,
        failedAttempts,
        recentTxCountIn10Min,
        forceLivenessFail,
        biometricResults
      });

      // Try AI enhancement for nuanced explainability if AI is active
      const ai = getGeminiClient();
      if (ai) {
        try {
          const prompt = `You are the AI Risk & Fraud Explainability Engine for a Tier-1 Fintech Payment Security Platform.
Explain clearly and concisely (2-3 sentences) why the following transaction received this risk score.
Only ground your explanation in the provided structured factors; do not hallucinate external details.

Transaction Data:
- User: ${profile.userName} (Baseline avg: ₹${profile.normalAmountRange.avg}, Range: ₹${profile.normalAmountRange.min}-₹${profile.normalAmountRange.max})
- Amount: ₹${amount}
- Device: ${isNewDevice ? 'Unrecognized New Hardware' : 'Trusted Enrolled Device'}
- Location: ${locationCity} (${isUnusualLocation ? 'Unusual Location' : 'Trusted Location'})
- Computed Risk Score: ${assessment.totalScore}/100 (${assessment.riskLevel})
- Required Biometric Tier: ${assessment.requiredTier}
- Key Trigger Factors: ${assessment.factors.filter(f => f.scoreContribution > 0).map(f => `${f.name} (+${f.scoreContribution})`).join(', ')}

Provide an authoritative, jargon-free security explanation suitable for fintech compliance and customer transparency.`;

          const response = await ai.models.generateContent({
            model: "gemini-3.7-flash",
            contents: prompt,
          });

          if (response.text && response.text.trim().length > 0) {
            assessment.aiExplanation = response.text.trim();
            assessment.isAiGenerated = true;
          }
        } catch (aiErr) {
          console.warn("Gemini API call failed, falling back to deterministic explanation:", aiErr);
          // assessment already has deterministic explanation
        }
      }

      logAudit(
        'RISK_CALCULATED',
        'Adaptive Risk Assessment Engine',
        `Evaluated TX ${transactionId} for ₹${amount}. Score: ${assessment.totalScore}/100. Tier: ${assessment.requiredTier}. Engine: ${assessment.isAiGenerated ? 'Gemini 3.7 Flash + Rules' : 'Deterministic Fallback'}.`,
        { score: assessment.totalScore, tier: assessment.requiredTier, amount }
      );

      res.json({ assessment });
    } catch (error: any) {
      console.error("Risk assessment failed:", error);
      res.status(500).json({ error: error.message || "Risk assessment error" });
    }
  });

  // 3. Transactions CRUD
  app.get("/api/transactions", (req, res) => {
    res.json({ transactions });
  });

  app.post("/api/transactions", (req, res) => {
    try {
      const newTx: Transaction = {
        id: req.body.id || `TX-${Date.now().toString().slice(-4)}`,
        userId: req.body.userId || "USR-001",
        userName: req.body.userName || "Kaveri Sharma",
        amount: Number(req.body.amount),
        currency: req.body.currency || "INR",
        merchant: req.body.merchant || "Online Merchant",
        category: req.body.category || "General",
        location: req.body.location || { city: "Pune", country: "India", isUnusual: false },
        device: req.body.device || { id: "DEV-01", name: "User Browser", ip: "103.21.58.42", isNew: false, userAgent: "Browser" },
        timestamp: new Date().toISOString(),
        riskScore: Number(req.body.riskScore),
        riskLevel: req.body.riskLevel || "LOW",
        requiredAuthTier: req.body.requiredAuthTier || "FACE_LIVENESS",
        status: req.body.status || "APPROVED",
        escalationCount: req.body.escalationCount || 0,
        biometricResults: req.body.biometricResults || [],
        notes: req.body.notes
      };

      transactions.unshift(newTx);

      // If blocked or high risk with spoofing, create incident
      if (newTx.status === "BLOCKED" || newTx.riskScore >= 90) {
        const incident: SecurityIncident = {
          id: `INC-${Date.now().toString().slice(-4)}`,
          transactionId: newTx.id,
          userId: newTx.userId,
          userName: newTx.userName,
          riskScore: newTx.riskScore,
          threatType: newTx.biometricResults?.some(b => b.spoofDetected) ? "BIOMETRIC_SPOOFING" : (newTx.location.isUnusual ? "IMPOSSIBLE_TRAVEL" : "HIGH_VALUE_DEVIATION"),
          detectedSignals: [
            `Transaction amount ₹${newTx.amount.toLocaleString()} triggered critical risk threshold (${newTx.riskScore}/100)`,
            newTx.device.isNew ? 'Unrecognized device footprint' : 'Trusted hardware',
            newTx.location.isUnusual ? `Location anomaly detected: ${newTx.location.city}` : 'Trusted location'
          ],
          authAttempts: (newTx.biometricResults || []).map(b => ({
            modality: b.modality,
            success: b.verified,
            confidence: b.confidenceScore,
            timestamp: b.timestamp
          })),
          recommendedAction: 'Keep transaction blocked and require out-of-band biometric verification.',
          finalAction: 'BLOCKED',
          createdAt: new Date().toISOString(),
        };
        newTx.incidentId = incident.id;
        incidents.unshift(incident);

        logAudit(
          'INCIDENT_CREATED',
          'Automated Threat Detector',
          `Security Incident ${incident.id} generated for blocked transaction ${newTx.id}. Threat: ${incident.threatType}.`,
          { incidentId: incident.id, txId: newTx.id, score: newTx.riskScore }
        );
      }

      logAudit(
        newTx.status === 'APPROVED' ? 'BIOMETRIC_VERIFIED' : 'TRANSACTION_BLOCKED',
        `Payment Terminal`,
        `Transaction ${newTx.id} (${newTx.merchant} - ₹${newTx.amount}) concluded with status: ${newTx.status}.`,
        { txId: newTx.id, status: newTx.status, amount: newTx.amount }
      );

      res.json({ transaction: newTx });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // 4. Incidents Management
  app.get("/api/incidents", (req, res) => {
    res.json({ incidents });
  });

  app.patch("/api/incidents/:id", (req, res) => {
    const { id } = req.params;
    const { finalAction, analystNotes } = req.body;
    const incidentIndex = incidents.findIndex(i => i.id === id);

    if (incidentIndex === -1) {
      return res.status(404).json({ error: "Incident not found" });
    }

    incidents[incidentIndex] = {
      ...incidents[incidentIndex],
      finalAction: finalAction || incidents[incidentIndex].finalAction,
      analystNotes: analystNotes || incidents[incidentIndex].analystNotes,
      resolvedAt: new Date().toISOString()
    };

    logAudit(
      'ANALYST_OVERRIDE',
      'Security Analyst (Human-in-the-Loop)',
      `Incident ${id} updated with resolution '${finalAction}'. Notes: ${analystNotes || 'None'}.`,
      { incidentId: id, finalAction }
    );

    res.json({ incident: incidents[incidentIndex] });
  });

  // 5. Audit Logs
  app.get("/api/audit-logs", (req, res) => {
    res.json({ auditLogs });
  });

  // 6. User Behaviour Profiles
  app.get("/api/user-profiles", (req, res) => {
    res.json({ profiles: userProfiles });
  });

  // 7. AI Security Assistant (Server-Side Gemini Chat & Reasoning with Deterministic Fallback)
  app.post("/api/security-assistant", async (req, res) => {
    try {
      const { query, contextTxId } = req.body;

      if (!query || typeof query !== "string") {
        return res.status(400).json({ error: "Query is required" });
      }

      // Find specific transaction or recent transactions
      const targetTx = contextTxId 
        ? transactions.find(t => t.id === contextTxId)
        : transactions[0];
      
      const relatedIncident = targetTx?.incidentId 
        ? incidents.find(i => i.id === targetTx.incidentId) 
        : incidents[0];

      const ai = getGeminiClient();

      if (ai) {
        const systemPrompt = `You are SentinelAI, the specialized Cyber-Security & Biometric Risk Analyst for this Adaptive Payment Security Platform.
You assist security engineers, fraud investigators, and compliance officers.

Current System Telemetry:
- Total Transactions Tracked: ${transactions.length}
- Blocked Transactions: ${transactions.filter(t => t.status === 'BLOCKED').length}
- Step-Up Verifications: ${transactions.filter(t => t.escalationCount > 0).length}
- Active Incidents: ${incidents.length}
- Focus Transaction (if relevant): ${targetTx ? JSON.stringify(targetTx) : 'None'}
- Latest Incident: ${relatedIncident ? JSON.stringify(relatedIncident) : 'None'}

User Profiles:
${JSON.stringify(userProfiles)}

Instructions:
1. Answer the analyst's question directly, accurately, and professionally.
2. Ground all claims strictly in the transaction history, risk scoring components, biometric verification logs, and incident records provided.
3. If asked why a transaction was blocked or escalated, break down the exact mathematical contributors (amount baseline, device novelty, location anomaly, biometric match/liveness).
4. Maintain a disciplined, professional cybersecurity tone.`;

        try {
          const response = await ai.models.generateContent({
            model: "gemini-3.7-flash",
            contents: `${systemPrompt}\n\nSecurity Analyst Question: "${query}"`,
          });

          return res.json({
            answer: response.text || "Unable to generate analysis response.",
            source: "GEMINI_3_7_FLASH",
            isAi: true,
            timestamp: new Date().toISOString(),
          });
        } catch (aiErr) {
          console.warn("AI Assistant failed, providing fallback:", aiErr);
        }
      }

      // Deterministic fallback response when AI is offline or unavailable
      let fallbackAnswer = "";
      const lowerQ = query.toLowerCase();

      if (lowerQ.includes("why was") || lowerQ.includes("blocked") || lowerQ.includes("tx102") || lowerQ.includes("tx-1045")) {
        const blockedTx = transactions.find(t => t.status === "BLOCKED") || targetTx;
        fallbackAnswer = `Transaction ${blockedTx?.id || 'TX-1045'} was blocked because its calculated risk score (${blockedTx?.riskScore || 98}/100) exceeded the Critical Risk threshold (90+). The primary risk contributors were:
1. High-Value Anomaly: Amount (₹${blockedTx?.amount.toLocaleString()}) exceeded the user's historical profile by over 50x.
2. Device Anomaly: Request originated from an unrecognized hardware footprint.
3. Location Disparity: Originating IP (${blockedTx?.location.city}) deviates from the registered domestic corridor.
4. Liveness / Anti-Spoofing Failure: 2D presentation attack detected on video stream.`;
      } else if (lowerQ.includes("factor") || lowerQ.includes("risk")) {
        fallbackAnswer = `The platform evaluates risk across 5 distinct dimensions:
1. Transaction Anomaly (+0 to +30 pts): Deviation from user's historical spend average.
2. Device Novelty (+0 to +18 pts): Unregistered hardware identifier or browser signature.
3. Location Anomaly (+0 to +25 pts): Impossible travel speed or overseas IP address.
4. Temporal Deviation (+0 to +10 pts): Off-hours transaction execution.
5. Biometric / Liveness (+15 to +50 pts): Low confidence scores or anti-spoofing challenge rejection.`;
      } else if (lowerQ.includes("escalat") || lowerQ.includes("adaptive") || lowerQ.includes("tiers")) {
        fallbackAnswer = `The Adaptive Biometric Authentication Engine enforces 4 deterministic tiers:
• 0–30 (Low Risk): Face Recognition + Liveness Detection -> Approved
• 31–70 (Medium Risk): Face + Fingerprint + Liveness -> Step-Up Authentication
• 71–90 (High Risk): Face + Fingerprint + Iris + Liveness -> Strong Multi-Modal Auth
• 91–100 (Critical Risk): Transaction Blocked + Immediate Incident Record`;
      } else {
        fallbackAnswer = `[SentinelAI Fallback Security Engine]
Based on system telemetry:
- Analyzed ${transactions.length} transactions across registered accounts.
- Active threat incidents: ${incidents.length}.
- All security policies and biometric anti-spoofing thresholds are actively enforced deterministically.`;
      }

      res.json({
        answer: fallbackAnswer,
        source: "DETERMINISTIC_FALLBACK_ENGINE",
        isAi: false,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error("Security assistant error:", error);
      res.status(500).json({ error: error.message || "Failed to process security query" });
    }
  });

  // ===================== VITE MIDDLEWARE =====================
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Platform Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Failed to start server:", err);
});
