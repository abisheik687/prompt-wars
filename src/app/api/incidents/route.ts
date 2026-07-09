import { NextResponse } from "next/server";
import { db } from "@/lib/database/db";

export async function GET() {
  try {
    const incidents = await db.getIncidents();
    const volunteers = await db.getVolunteers();
    const telemetry = await db.getTelemetry();
    const auditLogs = await db.getAuditLogs();
    const metrics = await db.getEvaluationMetrics();

    return NextResponse.json({
      success: true,
      data: {
        incidents,
        volunteers,
        telemetry,
        auditLogs,
        metrics: metrics[metrics.length - 1] || null,
      },
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: { code: "SERVER_ERROR", message: (error as Error).message || "Could not retrieve operational data" } },
      { status: 500 }
    );
  }
}
