import fs from "fs";
import path from "path";
import { db } from "@/lib/database/db";
import { IncidentDocument, TelemetryDocument, AuditLogDocument } from "@/lib/database/types";
import { LiveDatabaseRepository } from "@/lib/database/live-adapter";

describe("Database Simulator Repository Tests", () => {
  const dbFile = path.join(process.cwd(), ".node", "db_sim.json");

  beforeEach(() => {
    // Clean database file before each test to ensure deterministic runs
    if (fs.existsSync(dbFile)) {
      try {
        fs.unlinkSync(dbFile);
      } catch {
        // Ignored
      }
    }
  });

  test("Initializes database with default volunteers and metrics", async () => {
    const volunteers = await db.getVolunteers();
    expect(volunteers.length).toBeGreaterThan(0);
    expect(volunteers[0].id).toBe("V1");
    expect(volunteers[0].name).toBe("Marcus Johnson");

    const metrics = await db.getEvaluationMetrics();
    expect(metrics.length).toBe(1);
    expect(metrics[0].aiAccuracy).toBe(0.98);
  });

  test("Saves, updates, and retrieves incidents", async () => {
    const mockIncident: IncidentDocument = {
      id: "INC-TEST-101",
      category: "crowd",
      severity: "medium",
      status: "open",
      reportedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      location: { sector: "Sector B", coordinates: { latitude: 40.71, longitude: -74 } },
      evidence: ["TEL-1"],
      historicalMatches: [],
      aiAnalysis: {
        verificationStatus: "verified",
        confidenceScore: 0.95,
        explainableDecision: {
          evidenceUsed: ["crowd check"],
          constraintsConsidered: ["elevator down"],
          tradeOffsAnalyzed: "none",
          decisionRationale: "test case",
          expectedImpact: "resolved",
        },
        critiqueLogs: { safetyPassed: true, completenessScore: 0.9, revisionsRequired: null },
        recommendations: [],
      },
    };

    await db.saveIncident(mockIncident);
    const retrieved = await db.getIncidentById("INC-TEST-101");
    expect(retrieved).toBeDefined();
    expect(retrieved?.category).toBe("crowd");
    expect(retrieved?.status).toBe("open");

    // Update incident status
    mockIncident.status = "dispatched";
    await db.saveIncident(mockIncident);
    const updated = await db.getIncidentById("INC-TEST-101");
    expect(updated?.status).toBe("dispatched");
  });

  test("Updates volunteer status and assigned incident pointers", async () => {
    const volunteers = await db.getVolunteers();
    const volunteerId = volunteers[0].id;

    await db.updateVolunteerStatus(volunteerId, "busy", "INC-TEST-101");
    const updatedVolunteers = await db.getVolunteers();
    const updatedVol = updatedVolunteers.find((v) => v.id === volunteerId);

    expect(updatedVol?.status).toBe("busy");
    expect(updatedVol?.assignedIncidentId).toBe("INC-TEST-101");
  });

  test("Appends telemetry logs and audit trails successfully", async () => {
    const mockTelemetry: TelemetryDocument = {
      id: "TEL-TEST-001",
      timestamp: new Date().toISOString(),
      sensorId: "TEST_FLOW",
      sensorType: "crowd",
      sector: "Sector B",
      value: 120,
    };

    await db.saveTelemetry(mockTelemetry);
    const allTelemetry = await db.getTelemetry();
    expect(allTelemetry.some((t) => t.id === "TEL-TEST-001")).toBe(true);

    const mockAudit: AuditLogDocument = {
      id: "AUD-TEST-001",
      timestamp: new Date().toISOString(),
      userId: "TEST_USER",
      userRole: "commander",
      action: "incident_created",
      targetIncidentId: "INC-1",
      payload: {},
      signature: "signature-hash",
    };

    await db.saveAuditLog(mockAudit);
    const auditLogs = await db.getAuditLogs();
    expect(auditLogs.some((l) => l.id === "AUD-TEST-001")).toBe(true);
  });

  test("LiveDatabaseRepository throws configuration errors in local mode", async () => {
    const liveDb = new LiveDatabaseRepository();

    await expect(liveDb.getIncidents()).rejects.toThrow("Live Firestore database");
    await expect(liveDb.getIncidentById("1")).rejects.toThrow("Live Firestore database");
    await expect(liveDb.saveIncident({} as unknown as IncidentDocument)).rejects.toThrow("Live Firestore");
    await expect(liveDb.getVolunteers()).rejects.toThrow("Live Firestore");
    await expect(liveDb.updateVolunteerStatus("1", "idle", null)).rejects.toThrow("Live Firestore");
    await expect(liveDb.saveTelemetry({} as unknown as TelemetryDocument)).rejects.toThrow("Live Firestore");
    await expect(liveDb.getTelemetry()).rejects.toThrow("Live Firestore");
    await expect(liveDb.saveAuditLog({} as unknown as AuditLogDocument)).rejects.toThrow("Live Firestore");
    await expect(liveDb.getAuditLogs()).rejects.toThrow("Live Firestore");
    await expect(liveDb.getEvaluationMetrics()).rejects.toThrow("Live Firestore");
    await expect(liveDb.saveEvaluationMetrics({} as unknown as AIEvaluationMetricsDocument)).rejects.toThrow("Live Firestore");
  });
});
