import { TelemetryDocument, IncidentDocument, VolunteerDocument } from "../database/db";

export interface AIAnalysisResult {
  verificationStatus: "verified" | "false_alarm";
  confidenceScore: number;
  explainableDecision: {
    evidenceUsed: string[];
    constraintsConsidered: string[];
    tradeOffsAnalyzed: string;
    decisionRationale: string;
    expectedImpact: string;
  };
  critiqueLogs: {
    safetyPassed: boolean;
    completenessScore: number;
    revisionsRequired: string | null;
  };
  recommendations: Array<{
    id: string;
    actionText: string;
    targetRole: string;
    approved: boolean;
  }>;
}

export async function runMultiAgentReasoning(
  telemetry: TelemetryDocument,
  allTelemetry: TelemetryDocument[],
  history: IncidentDocument[],
  volunteers: VolunteerDocument[]
): Promise<AIAnalysisResult> {
  // Simulator model - fallback if no Vertex API key is present
  // In a production setup, this would format Vertex AI prompt payloads.
  
  const matches = history.filter(
    (h) => h.category === telemetry.sensorType && h.status === "resolved"
  );
  const matchedIds = matches.slice(0, 3).map((m) => m.id);

  if (telemetry.sensorType === "crowd" && telemetry.value > 100) {
    // Determine closest volunteers
    const idleVolunteers = volunteers.filter((v) => v.status === "idle");
    const assignments = idleVolunteers.slice(0, 2).map((v) => ({
      id: `REC-${Math.random().toString(36).substr(2, 9)}`,
      actionText: `Dispatch ${v.name} to Gate B to direct spectators to Gate C bypass lanes.`,
      targetRole: v.role,
      approved: false,
    }));

    return {
      verificationStatus: "verified",
      confidenceScore: 0.96,
      explainableDecision: {
        evidenceUsed: [
          `Inbound flow sensor value: ${telemetry.value} spectators/minute`,
          "Upstream transit delay reports: 15-minute train delay on Line A",
          "Weather station logs: Rain (15mm/h) causing cluster patterns inside lobby",
        ],
        constraintsConsidered: [
          "Elevator 4 in Sector B is currently offline (ADA access detour required)",
          `Available idle personnel: ${idleVolunteers.length} active volunteers`,
        ],
        tradeOffsAnalyzed: "Rerouting spectators to Gate C increases walking distance by 150 meters but reduces Gate B entrance wait time by 37%.",
        decisionRationale: "Rain is forcing spectators to cluster at Gate B. Directing arrivals to Gate C bypass channels balances stadium entry flows.",
        expectedImpact: "Crowd wait times at Gate B return to baseline (< 5 minutes) within 12 minutes of barrier deployment.",
      },
      critiqueLogs: {
        safetyPassed: true,
        completenessScore: 0.98,
        revisionsRequired: null,
      },
      recommendations: [
        {
          id: `REC-RED-C`,
          actionText: "Redirect incoming crowd flow from Gate B to Gate C bypass channels.",
          targetRole: "crowd_control",
          approved: false,
        },
        ...assignments,
      ],
    };
  }

  if (telemetry.sensorType === "medical") {
    const idleMedical = volunteers.find((v) => v.role === "medical" && v.status === "idle");
    const targetVol = idleMedical || volunteers[1]; // V2 is medical Sarah Connor

    // Medical emergency triggers immediate bypass auto-dispatch
    return {
      verificationStatus: "verified",
      confidenceScore: 0.99,
      explainableDecision: {
        evidenceUsed: [
          `Wearable telemetry report: heart rate anomaly flagged (${telemetry.value} bpm)`,
          `Volunteer Sector logs: ${telemetry.sector} proximity tracker active`,
        ],
        constraintsConsidered: [
          "Predefined life-critical event rules: Active medical events bypass Commander approval queues.",
        ],
        tradeOffsAnalyzed: "Zero trade-offs. Priority dispatcher rules override all standard task optimization queues.",
        decisionRationale: "Suspected cardiac incident requires direct visual triage and defibrillator deployment.",
        expectedImpact: "First responder on scene within 180 seconds to perform initial triage.",
      },
      critiqueLogs: {
        safetyPassed: true,
        completenessScore: 1.0,
        revisionsRequired: null,
      },
      recommendations: [
        {
          id: "REC-MED-DISPATCH",
          actionText: `DISPATCH FIRST RESPONDER: Direct ${targetVol.name} to Sector A Row 12 immediately with medical kit.`,
          targetRole: "medical",
          approved: true, // AUTO-DISPATCHED
        },
      ],
    };
  }

  // Default generic reasoning fallback
  return {
    verificationStatus: "verified",
    confidenceScore: 0.85,
    explainableDecision: {
      evidenceUsed: [`Telemetry parameter change: ${telemetry.sensorId} value is ${telemetry.value}`],
      constraintsConsidered: ["Available general volunteers"],
      tradeOffsAnalyzed: "Direct dispatch vs manual patrol routing.",
      decisionRationale: "Value change is above normal baseline parameters. Direct check is advised.",
      expectedImpact: "Verification of status within 15 minutes.",
    },
    critiqueLogs: {
      safetyPassed: true,
      completenessScore: 0.9,
      revisionsRequired: null,
    },
    recommendations: [
      {
        id: `REC-GEN-${Math.random().toString(36).substr(2, 5)}`,
        actionText: `Inspect ${telemetry.sensorId} in ${telemetry.sector} and report back status.`,
        targetRole: "general",
        approved: false,
      },
    ],
  };
}
