export interface IncidentDocument {
  id: string;
  category: "crowd" | "medical" | "access" | "security" | "transit" | "infrastructure";
  severity: "low" | "medium" | "high" | "critical";
  status: "open" | "verified" | "dispatched" | "resolved";
  reportedAt: string;
  updatedAt: string;
  location: { sector: string; coordinates: { latitude: number; longitude: number } };
  evidence: string[];
  historicalMatches: string[];
  aiAnalysis?: {
    verificationStatus: "verified" | "false_alarm";
    confidenceScore: number;
    explainableDecision: {
      evidenceUsed: string[];
      constraintsConsidered: string[];
      tradeOffsAnalyzed: string;
      decisionRationale: string;
      expectedImpact: string;
    };
    critiqueLogs?: {
      safetyPassed: boolean;
      completenessScore: number;
      revisionsRequired: string | null;
    };
    recommendations: Array<{
      id: string;
      actionText: string;
      targetRole: string;
      approved: boolean;
      approvedBy?: string;
      approvedAt?: string;
    }>;
  };
}

export interface VolunteerDocument {
  id: string;
  name: string;
  role: "general" | "medical" | "accessibility" | "crowd_control";
  status: "idle" | "busy" | "offline";
  currentSector: string;
  assignedIncidentId: string | null;
  lastActive: string;
}

export interface TelemetryDocument {
  id: string;
  timestamp: string;
  sensorId: string;
  sensorType: "crowd" | "transit" | "infrastructure" | "medical";
  sector: string;
  value: number;
}

export interface AuditLogDocument {
  id: string;
  timestamp: string;
  userId: string;
  userRole: string;
  action: "incident_created" | "recommendation_approved" | "manual_override" | "api_abuse_flagged";
  targetIncidentId?: string;
  payload: Record<string, unknown>;
  signature: string;
}

export interface AIEvaluationMetricsDocument {
  id: string;
  timestamp: string;
  aiAccuracy: number;
  falseAlarmRate: number;
  averageConfidence: number;
  acceptanceRate: number;
  overrideRate: number;
  averageResponseTimeMs: number;
  hallucinationRate: number;
  activeModelStatus: Record<string, "operational" | "degraded" | "offline">;
}
