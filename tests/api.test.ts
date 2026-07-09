import { POST as ingestPost } from "@/app/api/ingest/telemetry/route";
import { GET as listGet } from "@/app/api/incidents/route";
import { POST as approvePost } from "@/app/api/incidents/approve/route";
import { POST as resolvePost } from "@/app/api/volunteers/resolve/route";
import { db } from "@/lib/database/db";

describe("Next.js App Router API Route Handler Tests", () => {
  beforeEach(async () => {
    process.env.ENFORCE_SIGNATURE = "false";
    // Reset database state
    const incidents = await db.getIncidents();
    for (const inc of incidents) {
      inc.status = "open";
      await db.saveIncident(inc);
    }
    const volunteers = await db.getVolunteers();
    for (const vol of volunteers) {
      await db.updateVolunteerStatus(vol.id, "idle", null);
    }
  });

  test("GET /api/incidents returns current operational state lists", async () => {
    const response = await listGet();
    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.data.incidents).toBeDefined();
    expect(data.data.volunteers).toBeDefined();
  });

  test("POST /api/ingest/telemetry validates input parameters using Zod", async () => {
    const invalidPayload = { sensorId: "" }; // Missing multiple required fields
    const request = new Request("http://localhost/api/ingest/telemetry", {
      method: "POST",
      body: JSON.stringify(invalidPayload),
    });

    const response = await ingestPost(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.success).toBe(false);
    expect(data.error.code).toBe("BAD_REQUEST");
  });

  test("POST /api/ingest/telemetry performs HMAC signature verification", async () => {
    // Force signature enforcement
    process.env.ENFORCE_SIGNATURE = "true";

    const payload = { sensorId: "S-01", sensorType: "crowd", sector: "Sector B", value: 180 };
    const request = new Request("http://localhost/api/ingest/telemetry", {
      method: "POST",
      body: JSON.stringify(payload),
      headers: { "X-GCP-Signature": "invalid-signature" },
    });

    const response = await ingestPost(request);
    expect(response.status).toBe(401);

    // Reset env
    process.env.ENFORCE_SIGNATURE = "false";
  });

  test("POST /api/ingest/telemetry auto-dispatches life-safety medical events", async () => {
    const medicalPayload = { sensorId: "S-HR-1", sensorType: "medical", sector: "Sector A", value: 130 };
    const request = new Request("http://localhost/api/ingest/telemetry", {
      method: "POST",
      body: JSON.stringify(medicalPayload),
    });

    const response = await ingestPost(request);
    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.incidentCreated).toBe(true);
    expect(data.incident.status).toBe("dispatched"); // Medical events automatically dispatch

    // Verify volunteer role matching status was updated
    const volunteers = await db.getVolunteers();
    const medicalVol = volunteers.find((v) => v.role === "medical");
    expect(medicalVol?.status).toBe("busy");
  });

  test("POST /api/incidents/approve handles missing incidents gracefully", async () => {
    const payload = { incidentId: "INC-NON-EXISTENT", recommendationId: "REC-1", commanderId: "C1" };
    const request = new Request("http://localhost/api/incidents/approve", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    const response = await approvePost(request);
    expect(response.status).toBe(404);

    const data = await response.json();
    expect(data.success).toBe(false);
  });

  test("POST /api/volunteers/resolve updates incident and volunteer statuses", async () => {
    // 1. Ingest telemetry to trigger active incident
    const payload = { sensorId: "S-01", sensorType: "crowd", sector: "Sector B", value: 180 };
    const ingestReq = new Request("http://localhost/api/ingest/telemetry", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const ingestRes = await ingestPost(ingestReq);
    const ingestData = await ingestRes.json();
    const incidentId = ingestData.incident.id;

    // 2. Approve recommendation to dispatch volunteer
    const approvePayload = {
      incidentId,
      recommendationId: ingestData.incident.aiAnalysis.recommendations[0].id,
      commanderId: "C1",
    };
    const approveReq = new Request("http://localhost/api/incidents/approve", {
      method: "POST",
      body: JSON.stringify(approvePayload),
    });
    const approveRes = await approvePost(approveReq);
    const approveData = await approveRes.json();
    const volunteerId = approveData.dispatchedVolunteer.id;

    // Verify volunteer status is now busy
    const volunteers = await db.getVolunteers();
    const assignedVol = volunteers.find((v) => v.id === volunteerId);
    expect(assignedVol?.status).toBe("busy");

    // 3. Complete loop - Resolve incident by volunteer
    const resolvePayload = { volunteerId, incidentId };
    const resolveReq = new Request("http://localhost/api/volunteers/resolve", {
      method: "POST",
      body: JSON.stringify(resolvePayload),
    });
    const resolveRes = await resolvePost(resolveReq);
    expect(resolveRes.status).toBe(200);

    const resolveData = await resolveRes.json();
    expect(resolveData.success).toBe(true);
    expect(resolveData.incident.status).toBe("resolved");

    // Verify volunteer status reset back to idle
    const finalVolunteers = await db.getVolunteers();
    const finalVol = finalVolunteers.find((v) => v.id === volunteerId);
    expect(finalVol?.status).toBe("idle");
  });

  test("POST /api/incidents/approve handles validation errors and Zod parsing failures", async () => {
    const invalidPayload = { incidentId: "" };
    const request = new Request("http://localhost/api/incidents/approve", {
      method: "POST",
      body: JSON.stringify(invalidPayload),
    });
    const response = await approvePost(request);
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.success).toBe(false);
  });

  test("POST /api/incidents/approve handles incidents missing AI analysis results", async () => {
    const rawIncident = {
      id: "INC-NO-AI-101",
      category: "medical",
      severity: "high",
      status: "open",
      reportedAt: "",
      updatedAt: "",
      location: { sector: "A", coordinates: { latitude: 0, longitude: 0 } },
      evidence: [],
      historicalMatches: [],
    };
    await db.saveIncident(rawIncident as unknown as IncidentDocument);

    const payload = { incidentId: "INC-NO-AI-101", recommendationId: "REC-1", commanderId: "C1" };
    const request = new Request("http://localhost/api/incidents/approve", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const response = await approvePost(request);
    expect(response.status).toBe(400);
  });

  test("POST /api/incidents/approve handles missing recommendation IDs", async () => {
    const payload = {
      sensorId: "S-01",
      sensorType: "crowd",
      sector: "Sector B",
      value: 180,
    };
    const ingestReq = new Request("http://localhost/api/ingest/telemetry", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const ingestRes = await ingestPost(ingestReq);
    const ingestData = await ingestRes.json();
    const incidentId = ingestData.incident.id;

    const approvePayload = { incidentId, recommendationId: "REC-NON-EXISTENT", commanderId: "C1" };
    const request = new Request("http://localhost/api/incidents/approve", {
      method: "POST",
      body: JSON.stringify(approvePayload),
    });
    const response = await approvePost(request);
    expect(response.status).toBe(404);
  });

  test("POST /api/volunteers/resolve handles invalid request inputs", async () => {
    const request = new Request("http://localhost/api/volunteers/resolve", {
      method: "POST",
      body: JSON.stringify({}),
    });
    const response = await resolvePost(request);
    expect(response.status).toBe(400);
  });

  test("POST /api/volunteers/resolve handles missing volunteers", async () => {
    const request = new Request("http://localhost/api/volunteers/resolve", {
      method: "POST",
      body: JSON.stringify({ volunteerId: "V-NON-EXISTENT", incidentId: "INC-1" }),
    });
    const response = await resolvePost(request);
    expect(response.status).toBe(404);
  });

  test("POST /api/volunteers/resolve handles missing incidents", async () => {
    const request = new Request("http://localhost/api/volunteers/resolve", {
      method: "POST",
      body: JSON.stringify({ volunteerId: "V1", incidentId: "INC-NON-EXISTENT" }),
    });
    const response = await resolvePost(request);
    expect(response.status).toBe(404);
  });
});
