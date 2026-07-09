/* eslint-disable @typescript-eslint/no-require-imports, @typescript-eslint/no-explicit-any */
import { POST as ingestPost } from "@/app/api/ingest/telemetry/route";
import { GET as listGet } from "@/app/api/incidents/route";
import { POST as approvePost } from "@/app/api/incidents/approve/route";
import { POST as resolvePost } from "@/app/api/volunteers/resolve/route";
import { db } from "@/lib/database/db";

describe("Route Handler Exception & Registry Branch Tests", () => {
  test("GET /api/incidents handles unexpected repository exceptions", async () => {
    const spy = jest.spyOn(db, "getIncidents").mockRejectedValueOnce(new Error("Storage Failure"));
    const response = await listGet();
    expect(response.status).toBe(500);

    const data = await response.json();
    expect(data.success).toBe(false);
    expect(data.error.message).toBe("Storage Failure");
    spy.mockRestore();
  });

  test("POST /api/ingest/telemetry handles unexpected processing exceptions", async () => {
    const spy = jest.spyOn(db, "saveTelemetry").mockRejectedValueOnce(new Error("Ingress Blocked"));
    const payload = { sensorId: "S-1", sensorType: "crowd", sector: "Sector A", value: 120 };
    const request = new Request("http://localhost/api/ingest/telemetry", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const response = await ingestPost(request);
    expect(response.status).toBe(500);
    spy.mockRestore();
  });

  test("POST /api/incidents/approve handles database exception triggers", async () => {
    const spy = jest.spyOn(db, "getIncidentById").mockRejectedValueOnce(new Error("Query Timed Out"));
    const payload = { incidentId: "INC-1", recommendationId: "REC-1", commanderId: "C1" };
    const request = new Request("http://localhost/api/incidents/approve", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const response = await approvePost(request);
    expect(response.status).toBe(500);
    spy.mockRestore();
  });

  test("POST /api/volunteers/resolve handles transaction exception triggers", async () => {
    const spy = jest.spyOn(db, "getVolunteers").mockRejectedValueOnce(new Error("Lock Conflict"));
    const payload = { volunteerId: "V1", incidentId: "INC-1" };
    const request = new Request("http://localhost/api/volunteers/resolve", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const response = await resolvePost(request);
    expect(response.status).toBe(500);
    spy.mockRestore();
  });

  test("Database registry instantiates LiveDatabaseRepository if credentials configured", () => {
    const originalCreds = process.env.GOOGLE_APPLICATION_CREDENTIALS;
    process.env.GOOGLE_APPLICATION_CREDENTIALS = "/secrets/credentials.json";
    
    // Clear node cache to force re-evaluation of db.ts module
    jest.resetModules();
    const { db: activeDb } = require("@/lib/database/db");
    
    expect(activeDb.constructor.name).toBe("LiveDatabaseRepository");
    
    // Restore
    if (originalCreds) {
      process.env.GOOGLE_APPLICATION_CREDENTIALS = originalCreds;
    } else {
      delete process.env.GOOGLE_APPLICATION_CREDENTIALS;
    }
  });

  test("GET /api/incidents handles empty evaluation metrics list", async () => {
    const spy = jest.spyOn(db, "getEvaluationMetrics").mockResolvedValueOnce([]);
    const response = await listGet();
    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.data.metrics).toBeNull();
    spy.mockRestore();
  });

  test("POST /api/ingest/telemetry enforces production mode signature checks", async () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";

    const payload = { sensorId: "S-1", sensorType: "crowd", sector: "Sector A", value: 120 };
    const request = new Request("http://localhost/api/ingest/telemetry", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const response = await ingestPost(request);
    expect(response.status).toBe(401); // Signature headers missing

    process.env.NODE_ENV = originalEnv;
  });

  test("POST /api/ingest/telemetry processes medium severity crowd incidents", async () => {
    const payload = { sensorId: "S-2", sensorType: "crowd", sector: "Sector A", value: 120 };
    const request = new Request("http://localhost/api/ingest/telemetry", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const response = await ingestPost(request);
    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.incident.severity).toBe("medium");
  });

  test("POST /api/incidents/approve dispatches volunteer fallback chains", async () => {
    // 1. Ingest telemetry
    const ingestReq = new Request("http://localhost/api/ingest/telemetry", {
      method: "POST",
      body: JSON.stringify({ sensorId: "S-3", sensorType: "crowd", sector: "Sector B", value: 180 }),
    });
    const ingestRes = await ingestPost(ingestReq);
    const ingestData = await ingestRes.json();
    const incidentId = ingestData.incident.id;
    const recommendationId = ingestData.incident.aiAnalysis.recommendations[0].id;

    // 2. Case A: Mock volunteers where none match role but one is idle
    const mockVols: any[] = [
      { id: "V1", name: "Marcus", role: "general", status: "idle", currentSector: "Sector A", assignedIncidentId: null },
      { id: "V2", name: "Sarah", role: "general", status: "busy", currentSector: "Sector B", assignedIncidentId: null },
    ];
    const spyVols = jest.spyOn(db, "getVolunteers").mockResolvedValue(mockVols);

    const approveReqA = new Request("http://localhost/api/incidents/approve", {
      method: "POST",
      body: JSON.stringify({ incidentId, recommendationId, commanderId: "C1" }),
    });
    const responseA = await approvePost(approveReqA);
    expect(responseA.status).toBe(200);
    const dataA = await responseA.json();
    expect(dataA.dispatchedVolunteer.id).toBe("V1"); // Falls back to first idle volunteer

    // 3. Case B: Mock volunteers where all are busy (falls back to volunteers[0])
    mockVols[0].status = "busy";
    const approveReqB = new Request("http://localhost/api/incidents/approve", {
      method: "POST",
      body: JSON.stringify({ incidentId, recommendationId, commanderId: "C1" }),
    });
    const responseB = await approvePost(approveReqB);
    expect(responseB.status).toBe(200);
    const dataB = await responseB.json();
    expect(dataB.dispatchedVolunteer.id).toBe("V1"); // Falls back to volunteers[0]

    spyVols.mockRestore();
  });

  test("POST /api/volunteers/resolve handles exceptions without error messages", async () => {
    const spy = jest.spyOn(db, "getVolunteers").mockRejectedValueOnce({} as any); // Throws object without message
    const payload = { volunteerId: "V1", incidentId: "INC-1" };
    const request = new Request("http://localhost/api/volunteers/resolve", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const response = await resolvePost(request);
    expect(response.status).toBe(500);
    const data = await response.json();
    expect(data.error.message).toBe("An unexpected error occurred");
    spy.mockRestore();
  });

  test("POST /api/ingest/telemetry validates valid production HMAC signatures", async () => {
    const crypto = require("crypto");
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";

    const payload = { sensorId: "S-1", sensorType: "crowd", sector: "Sector A", value: 120 };
    const bodyStr = JSON.stringify(payload);
    const hmac = crypto.createHmac("sha256", "worldcup2026-secret-key");
    const validSignature = hmac.update(bodyStr).digest("hex");

    const request = new Request("http://localhost/api/ingest/telemetry", {
      method: "POST",
      body: bodyStr,
      headers: { "X-GCP-Signature": validSignature },
    });
    const response = await ingestPost(request);
    expect(response.status).toBe(200);

    process.env.NODE_ENV = originalEnv;
  });

  test("GET /api/incidents handles unexpected repo exceptions without error messages", async () => {
    const spy = jest.spyOn(db, "getIncidents").mockRejectedValueOnce({} as any);
    const response = await listGet();
    expect(response.status).toBe(500);

    const data = await response.json();
    expect(data.error.message).toBe("Could not retrieve operational data");
    spy.mockRestore();
  });

  test("POST /api/incidents/approve handles empty metrics list to test defaults", async () => {
    // 1. Ingest telemetry
    const ingestReq = new Request("http://localhost/api/ingest/telemetry", {
      method: "POST",
      body: JSON.stringify({ sensorId: "S-4", sensorType: "crowd", sector: "Sector B", value: 180 }),
    });
    const ingestRes = await ingestPost(ingestReq);
    const ingestData = await ingestRes.json();
    const incidentId = ingestData.incident.id;
    const recommendationId = ingestData.incident.aiAnalysis.recommendations[0].id;

    // 2. Mock empty metrics lists to test ternary fallback branches
    const spyMetrics = jest.spyOn(db, "getEvaluationMetrics").mockResolvedValue([]);

    const approveReq = new Request("http://localhost/api/incidents/approve", {
      method: "POST",
      body: JSON.stringify({ incidentId, recommendationId, commanderId: "C1" }),
    });
    const response = await approvePost(approveReq);
    expect(response.status).toBe(200);

    spyMetrics.mockRestore();
  });
});
