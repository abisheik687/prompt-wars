import { runMultiAgentReasoning } from "@/lib/gemini/client";
import { TelemetryDocument, IncidentDocument, VolunteerDocument } from "@/lib/database/db";

describe("Multi-Agent AI reasoning pipeline tests", () => {
  const mockVolunteers: VolunteerDocument[] = [
    { id: "V1", name: "Marcus Johnson", role: "accessibility", status: "idle", currentSector: "Sector B", assignedIncidentId: null, lastActive: "" },
    { id: "V2", name: "Sarah Connor", role: "medical", status: "idle", currentSector: "Sector A", assignedIncidentId: null, lastActive: "" },
  ];

  const mockHistory: IncidentDocument[] = [];

  test("Triggers verified incident on high value crowd congestion", async () => {
    const telemetry: TelemetryDocument = {
      id: "TEL-1",
      timestamp: new Date().toISOString(),
      sensorId: "FLOW_GATE_B",
      sensorType: "crowd",
      sector: "Sector B",
      value: 180, // High congestion flow
    };

    const result = await runMultiAgentReasoning(telemetry, [telemetry], mockHistory, mockVolunteers);
    expect(result.verificationStatus).toBe("verified");
    expect(result.confidenceScore).toBeGreaterThanOrEqual(0.85);
    expect(result.explainableDecision.evidenceUsed.some((e) => e.includes("180"))).toBe(true);
    expect(result.explainableDecision.decisionRationale).toContain("Gate B");
  });

  test("Triggers false alarm on low value crowd fluctuations", async () => {
    const telemetry: TelemetryDocument = {
      id: "TEL-2",
      timestamp: new Date().toISOString(),
      sensorId: "FLOW_GATE_B",
      sensorType: "crowd",
      sector: "Sector B",
      value: 45, // Baseline/low flow
    };

    const result = await runMultiAgentReasoning(telemetry, [telemetry], mockHistory, mockVolunteers);
    expect(result.verificationStatus).toBe("false_alarm");
    expect(result.confidenceScore).toBeLessThan(0.7);
  });

  test("Routes medical alerts automatically to medical roles with safety checks", async () => {
    const telemetry: TelemetryDocument = {
      id: "TEL-3",
      timestamp: new Date().toISOString(),
      sensorId: "MED_HEART_RATE_B",
      sensorType: "medical",
      sector: "Sector A",
      value: 125, // Elevated heart rate alert
    };

    const result = await runMultiAgentReasoning(telemetry, [telemetry], mockHistory, mockVolunteers);
    expect(result.verificationStatus).toBe("verified");
    expect(result.recommendations.some((r) => r.targetRole === "medical")).toBe(true);
    expect(result.critiqueLogs?.safetyPassed).toBe(true);
  });

  test("Executes digital memory search and outputs past incident resolutions", async () => {
    const telemetry: TelemetryDocument = {
      id: "TEL-4",
      timestamp: new Date().toISOString(),
      sensorId: "ELEVATOR_FAULT_B",
      sensorType: "infrastructure",
      sector: "Sector B",
      value: 1,
    };

    const pastIncidents: IncidentDocument[] = [
      {
        id: "INC-PAST-01",
        category: "infrastructure",
        severity: "medium",
        status: "resolved",
        reportedAt: "",
        updatedAt: "",
        location: { sector: "Sector B", coordinates: { latitude: 0, longitude: 0 } },
        evidence: [],
        historicalMatches: [],
        aiAnalysis: {
          verificationStatus: "verified",
          confidenceScore: 0.9,
          explainableDecision: {
            evidenceUsed: [],
            constraintsConsidered: [],
            tradeOffsAnalyzed: "",
            decisionRationale: "Resolved by dispatching infrastructure team.",
            expectedImpact: "",
          },
          recommendations: [],
        },
      },
    ];

    const result = await runMultiAgentReasoning(telemetry, [telemetry], pastIncidents, mockVolunteers);
    expect(result.verificationStatus).toBe("verified");
    expect(result.explainableDecision.decisionRationale).toContain("Resolved by dispatching infrastructure team");
  });
});
