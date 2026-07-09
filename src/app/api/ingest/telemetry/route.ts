import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { db, TelemetryDocument, IncidentDocument } from "@/lib/database/db";
import { runMultiAgentReasoning } from "@/lib/gemini/client";

const TelemetryPayloadSchema = z.object({
  sensorId: z.string().min(2),
  sensorType: z.enum(["crowd", "transit", "infrastructure", "medical"]),
  sector: z.string().min(2),
  value: z.number(),
  timestamp: z.string().datetime().optional(),
});

// Enforce request signature in production (uses a simple webhook secret)
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || "worldcup2026-secret-key";

function verifySignature(request: Request, body: string): boolean {
  if (process.env.NODE_ENV === "production" || process.env.ENFORCE_SIGNATURE === "true") {
    const signature = request.headers.get("X-GCP-Signature");
    if (!signature) return false;
    const hmac = crypto.createHmac("sha256", WEBHOOK_SECRET);
    const computed = hmac.update(body).digest("hex");
    const sigBuffer = Buffer.from(signature, "hex");
    const compBuffer = Buffer.from(computed, "hex");
    if (sigBuffer.length !== compBuffer.length) return false;
    return crypto.timingSafeEqual(sigBuffer, compBuffer);
  }
  return true; // Bypass in local development to simplify testing
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    if (!verifySignature(request, rawBody)) {
      return NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Invalid X-GCP-Signature header" } },
        { status: 401 }
      );
    }

    const json = JSON.parse(rawBody);
    const result = TelemetryPayloadSchema.safeParse(json);
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: { code: "BAD_REQUEST", message: "Invalid payload parameters", details: result.error.format() } },
        { status: 400 }
      );
    }

    const payload = result.data;
    const telemetryDoc: TelemetryDocument = {
      id: `TEL-${Math.random().toString(36).substr(2, 9)}`,
      sensorId: payload.sensorId,
      sensorType: payload.sensorType,
      sector: payload.sector,
      value: payload.value,
      timestamp: payload.timestamp || new Date().toISOString(),
    };

    // Save telemetry to Firestore simulator
    await db.saveTelemetry(telemetryDoc);

    const history = await db.getIncidents();
    const volunteers = await db.getVolunteers();
    const allTelemetry = await db.getTelemetry();

    // Trigger AI reasoning flow
    const analysis = await runMultiAgentReasoning(telemetryDoc, allTelemetry, history, volunteers);

    let incidentDoc: IncidentDocument | null = null;

    if (analysis.verificationStatus === "verified") {
      const isMedical = telemetryDoc.sensorType === "medical";
      const incidentId = `INC-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

      // Life-critical medical events are automatically dispatched
      const finalStatus = isMedical ? "dispatched" : "open";

      incidentDoc = {
        id: incidentId,
        category: telemetryDoc.sensorType,
        severity: isMedical ? "critical" : telemetryDoc.value > 150 ? "high" : "medium",
        status: finalStatus,
        reportedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        location: {
          sector: telemetryDoc.sector,
          coordinates: { latitude: 40.7128 + (Math.random() - 0.5) * 0.01, longitude: -74.006 + (Math.random() - 0.5) * 0.01 },
        },
        evidence: [telemetryDoc.id],
        historicalMatches: history.filter(h => h.category === telemetryDoc.sensorType).slice(0, 3).map(h => h.id),
        aiAnalysis: analysis,
      };

      await db.saveIncident(incidentDoc);

      // Perform auto-dispatch operations if approved
      if (isMedical) {
        const medicalVol = volunteers.find(v => v.role === "medical" && v.status === "idle") || volunteers[1];
        await db.updateVolunteerStatus(medicalVol.id, "busy", incidentId);
      }

      // Record in immutable audit log
      await db.saveAuditLog({
        id: `AUD-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
        userId: "SYSTEM_AI",
        userRole: "system",
        action: "incident_created",
        targetIncidentId: incidentId,
        payload: { telemetryId: telemetryDoc.id, category: telemetryDoc.sensorType, autoDispatched: isMedical },
        signature: crypto.createHash("sha256").update(`${incidentId}-SYSTEM_AI-${new Date().toISOString()}`).digest("hex"),
      });
    }

    return NextResponse.json({
      success: true,
      telemetry: telemetryDoc,
      incidentCreated: incidentDoc !== null,
      incident: incidentDoc,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: { code: "SERVER_ERROR", message: (error as Error).message || "An unexpected error occurred" } },
      { status: 500 }
    );
  }
}
