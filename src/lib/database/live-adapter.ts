import { IDatabaseRepository } from "./interface";
import {
  IncidentDocument,
  VolunteerDocument,
  TelemetryDocument,
  AuditLogDocument,
  AIEvaluationMetricsDocument,
} from "./types";

export class LiveDatabaseRepository implements IDatabaseRepository {
  async getIncidents(): Promise<IncidentDocument[]> {
    throw new Error("Live Firestore database adapter credentials not configured. Please use SimDatabaseRepository.");
  }

  async getIncidentById(id: string): Promise<IncidentDocument | undefined> {
    void id;
    throw new Error("Live Firestore database adapter credentials not configured.");
  }

  async saveIncident(incident: IncidentDocument): Promise<void> {
    void incident;
    throw new Error("Live Firestore database adapter credentials not configured.");
  }

  async getVolunteers(): Promise<VolunteerDocument[]> {
    throw new Error("Live Firestore database adapter credentials not configured.");
  }

  async updateVolunteerStatus(
    id: string,
    status: "idle" | "busy" | "offline",
    assignedIncidentId: string | null
  ): Promise<void> {
    void id;
    void status;
    void assignedIncidentId;
    throw new Error("Live Firestore database adapter credentials not configured.");
  }

  async saveTelemetry(log: TelemetryDocument): Promise<void> {
    void log;
    throw new Error("Live Firestore database adapter credentials not configured.");
  }

  async getTelemetry(): Promise<TelemetryDocument[]> {
    throw new Error("Live Firestore database adapter credentials not configured.");
  }

  async saveAuditLog(log: AuditLogDocument): Promise<void> {
    void log;
    throw new Error("Live Firestore database adapter credentials not configured.");
  }

  async getAuditLogs(): Promise<AuditLogDocument[]> {
    throw new Error("Live Firestore database adapter credentials not configured.");
  }

  async getEvaluationMetrics(): Promise<AIEvaluationMetricsDocument[]> {
    throw new Error("Live Firestore database adapter credentials not configured.");
  }

  async saveEvaluationMetrics(metrics: AIEvaluationMetricsDocument): Promise<void> {
    void metrics;
    throw new Error("Live Firestore database adapter credentials not configured.");
  }
}
