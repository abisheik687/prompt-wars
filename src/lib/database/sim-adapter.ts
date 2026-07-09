import fs from "fs";
import path from "path";
import { IDatabaseRepository } from "./interface";
import {
  IncidentDocument,
  VolunteerDocument,
  TelemetryDocument,
  AuditLogDocument,
  AIEvaluationMetricsDocument,
} from "./types";

const DB_FILE = path.join(process.cwd(), ".node", "db_sim.json");

interface DatabaseSchema {
  incidents: IncidentDocument[];
  volunteers: VolunteerDocument[];
  telemetry: TelemetryDocument[];
  audit_trail: AuditLogDocument[];
  ai_evaluation_metrics: AIEvaluationMetricsDocument[];
}

const INITIAL_VOLUNTEERS: VolunteerDocument[] = [
  { id: "V1", name: "Marcus Johnson", role: "accessibility", status: "idle", currentSector: "Sector B", assignedIncidentId: null, lastActive: new Date().toISOString() },
  { id: "V2", name: "Sarah Connor", role: "medical", status: "idle", currentSector: "Sector A", assignedIncidentId: null, lastActive: new Date().toISOString() },
  { id: "V3", name: "Yuki Tanaka", role: "crowd_control", status: "idle", currentSector: "Sector C", assignedIncidentId: null, lastActive: new Date().toISOString() },
  { id: "V4", name: "Carlos Santana", role: "general", status: "idle", currentSector: "Sector B", assignedIncidentId: null, lastActive: new Date().toISOString() },
];

function initDb(): DatabaseSchema {
  if (fs.existsSync(DB_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
    } catch {
      // Fallback on corrupt file
    }
  }
  const db: DatabaseSchema = {
    incidents: [],
    volunteers: INITIAL_VOLUNTEERS,
    telemetry: [],
    audit_trail: [],
    ai_evaluation_metrics: [
      {
        id: "M1",
        timestamp: new Date().toISOString(),
        aiAccuracy: 0.98,
        falseAlarmRate: 0.02,
        averageConfidence: 0.94,
        acceptanceRate: 0.92,
        overrideRate: 0.08,
        averageResponseTimeMs: 1420,
        hallucinationRate: 0.01,
        activeModelStatus: { "Gemini 2.5 Flash": "operational", "Gemini 2.5 Pro": "operational" },
      },
    ],
  };
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  return db;
}

function saveDb(db: DatabaseSchema) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

export class SimDatabaseRepository implements IDatabaseRepository {
  async getIncidents(): Promise<IncidentDocument[]> {
    return initDb().incidents;
  }

  async getIncidentById(id: string): Promise<IncidentDocument | undefined> {
    return initDb().incidents.find((i) => i.id === id);
  }

  async saveIncident(incident: IncidentDocument): Promise<void> {
    const db = initDb();
    const index = db.incidents.findIndex((i) => i.id === incident.id);
    if (index >= 0) {
      db.incidents[index] = incident;
    } else {
      db.incidents.unshift(incident);
    }
    saveDb(db);
  }

  async getVolunteers(): Promise<VolunteerDocument[]> {
    return initDb().volunteers;
  }

  async updateVolunteerStatus(
    id: string,
    status: "idle" | "busy" | "offline",
    assignedIncidentId: string | null
  ): Promise<void> {
    const db = initDb();
    const index = db.volunteers.findIndex((v) => v.id === id);
    if (index >= 0) {
      db.volunteers[index].status = status;
      db.volunteers[index].assignedIncidentId = assignedIncidentId;
      db.volunteers[index].lastActive = new Date().toISOString();
      saveDb(db);
    }
  }

  async saveTelemetry(log: TelemetryDocument): Promise<void> {
    const db = initDb();
    db.telemetry.push(log);
    saveDb(db);
  }

  async getTelemetry(): Promise<TelemetryDocument[]> {
    return initDb().telemetry;
  }

  async saveAuditLog(log: AuditLogDocument): Promise<void> {
    const db = initDb();
    db.audit_trail.push(log);
    saveDb(db);
  }

  async getAuditLogs(): Promise<AuditLogDocument[]> {
    return initDb().audit_trail;
  }

  async getEvaluationMetrics(): Promise<AIEvaluationMetricsDocument[]> {
    return initDb().ai_evaluation_metrics;
  }

  async saveEvaluationMetrics(metrics: AIEvaluationMetricsDocument): Promise<void> {
    const db = initDb();
    db.ai_evaluation_metrics.push(metrics);
    saveDb(db);
  }
}
