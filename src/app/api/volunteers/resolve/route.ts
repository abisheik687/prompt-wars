import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { db } from "@/lib/database/db";

const ResolvePayloadSchema = z.object({
  volunteerId: z.string().min(2),
  incidentId: z.string().min(3),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parseResult = ResolvePayloadSchema.safeParse(json);
    if (!parseResult.success) {
      return NextResponse.json(
        { success: false, error: { code: "BAD_REQUEST", message: "Invalid payload parameters", details: parseResult.error.format() } },
        { status: 400 }
      );
    }

    const { volunteerId, incidentId } = parseResult.data;

    const volunteers = await db.getVolunteers();
    const volunteer = volunteers.find((v) => v.id === volunteerId);
    if (!volunteer) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Volunteer not found" } },
        { status: 404 }
      );
    }

    const incident = await db.getIncidentById(incidentId);
    if (!incident) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Incident not found" } },
        { status: 404 }
      );
    }

    // Update statuses
    incident.status = "resolved";
    incident.updatedAt = new Date().toISOString();
    await db.saveIncident(incident);

    await db.updateVolunteerStatus(volunteerId, "idle", null);

    // Save signed immutable audit log
    const auditId = `AUD-${Math.random().toString(36).substr(2, 9)}`;
    const timestamp = new Date().toISOString();
    const signatureContent = `${auditId}-${volunteerId}-${incidentId}-resolved-${timestamp}`;
    const hash = crypto.createHash("sha256").update(signatureContent).digest("hex");

    await db.saveAuditLog({
      id: auditId,
      timestamp,
      userId: volunteerId,
      userRole: "volunteer",
      action: "manual_override", // custom GSD state log trigger
      targetIncidentId: incidentId,
      payload: { resolutionStatus: "resolved_by_volunteer" },
      signature: hash,
    });

    return NextResponse.json({
      success: true,
      incident,
      volunteer: { id: volunteer.id, name: volunteer.name, status: "idle" },
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: { code: "SERVER_ERROR", message: (error as Error).message || "An unexpected error occurred" } },
      { status: 500 }
    );
  }
}
