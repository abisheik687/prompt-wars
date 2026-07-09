import {
  IncidentDocument,
  VolunteerDocument,
  TelemetryDocument,
  AuditLogDocument,
  AIEvaluationMetricsDocument,
} from "./types";

export interface IDatabaseRepository {
  getIncidents(): Promise<IncidentDocument[]>;
  getIncidentById(id: string): Promise<IncidentDocument | undefined>;
  saveIncident(incident: IncidentDocument): Promise<void>;
  getVolunteers(): Promise<VolunteerDocument[]>;
  updateVolunteerStatus(
    id: string,
    status: "idle" | "busy" | "offline",
    assignedIncidentId: string | null
  ): Promise<void>;
  saveTelemetry(log: TelemetryDocument): Promise<void>;
  getTelemetry(): Promise<TelemetryDocument[]>;
  saveAuditLog(log: AuditLogDocument): Promise<void>;
  getAuditLogs(): Promise<AuditLogDocument[]>;
  getEvaluationMetrics(): Promise<AIEvaluationMetricsDocument[]>;
  saveEvaluationMetrics(metrics: AIEvaluationMetricsDocument): Promise<void>;
}
