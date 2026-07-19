"use client";

import React, { useState } from "react";
import { ShieldAlert, Cpu, Heart, Rss } from "lucide-react";
import { IncidentDocument, VolunteerDocument } from "@/lib/database/db";
import { DigitalTwinMap } from "./DigitalTwinMap";
import { ExplainableDecision } from "./ExplainableDecision";

interface CommandCenterProps {
  incidents: IncidentDocument[];
  volunteers: VolunteerDocument[];
  selectedIncidentId: string | null;
  onSelectIncident: (id: string) => void;
  onTriggerTelemetry: (sensorType: "crowd" | "medical" | "infrastructure" | "transit", value: number, sector: string, sensorId: string) => Promise<void>;
  onApproveRecommendation: (incidentId: string, recId: string) => Promise<void>;
  language: "en" | "es" | "fr";
}

export const CommandCenter: React.FC<CommandCenterProps> = ({
  incidents,
  volunteers,
  selectedIncidentId,
  onSelectIncident,
  onTriggerTelemetry,
  onApproveRecommendation,
  language,
}) => {
  const [triggering, setTriggering] = useState<string | null>(null);

  const activeIncidents = incidents.filter((i) => i.status !== "resolved");
  const selectedIncident = incidents.find((i) => i.id === selectedIncidentId) || null;

  const handleTrigger = async (type: "crowd" | "medical" | "infrastructure" | "transit", value: number, sector: string, id: string) => {
    setTriggering(id);
    try {
      await onTriggerTelemetry(type, value, sector, id);
    } finally {
      setTriggering(null);
    }
  };

  const t = {
    en: { activeAlerts: "ACTIVE OPERATIONAL ALERTS", triggers: "SYNTHETIC TELEMETRY TRIGGERS", triggerCrowd: "Trigger Gate B Flow (180/m)", triggerMedical: "Trigger Medical Alert (142 bpm)", triggerElevator: "Trigger Elevator Fault" },
    es: { activeAlerts: "ALERTAS OPERATIVAS ACTIVAS", triggers: "DISPARADORES DE TELEMETRÍA SINTÉTICA", triggerCrowd: "Flujo de Puerta B (180/m)", triggerMedical: "Alerta Médica (142 lpm)", triggerElevator: "Falla de Ascensor" },
    fr: { activeAlerts: "ALERTES OPÉRATIONNELLES ACTIVES", triggers: "DÉCLENCHEURS DE TÉLÉMÉTRIE SYNTHÉTIQUE", triggerCrowd: "Flux de la Porte B (180/m)", triggerMedical: "Alerte Médicale (142 bpm)", triggerElevator: "Panne d'Ascenseur" },
  }[language];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 select-none text-slate-100">
      {/* Left Column: Incidents & Triggers */}
      <div className="lg:col-span-4 space-y-4">
        {/* Incidents Queue */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col max-h-[300px]">
          <h3 className="text-xs font-semibold tracking-wider text-slate-300 mb-3 flex items-center gap-1.5 font-mono">
            <ShieldAlert className="w-4 h-4 text-red-500 animate-pulse" />
            {t.activeAlerts} ({activeIncidents.length})
          </h3>
          <div className="space-y-2 overflow-y-auto pr-1 flex-1">
            {activeIncidents.length === 0 ? (
              <div className="text-center py-6 text-slate-500 font-mono text-[10px]">
                NO ACTIVE ALERTS DETECTED • STANDBY MODE ACTIVE
              </div>
            ) : (
              activeIncidents.map((inc) => {
                const isSelected = inc.id === selectedIncidentId;
                const isMedical = inc.category === "medical";

                 return (
                  <div
                    key={inc.id}
                    onClick={() => onSelectIncident(inc.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectIncident(inc.id);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-pressed={isSelected}
                    aria-label={`Incident ${inc.id}, ${inc.severity} severity, category ${inc.category}, reported in ${inc.location.sector}`}
                    className={`p-3 border rounded-lg transition-all cursor-pointer flex justify-between items-center focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
                      isSelected
                        ? "bg-blue-500/10 border-blue-500/40"
                        : "bg-slate-950/40 border-slate-850 hover:border-slate-700"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-200">{inc.id}</span>
                        <span
                          className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${
                            isMedical
                              ? "bg-red-500/10 border border-red-500/20 text-red-400"
                              : "bg-amber-500/10 border border-amber-500/20 text-amber-400"
                          }`}
                        >
                          {inc.severity}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1 capitalize">
                        {inc.category} Alert • {inc.location.sector}
                      </p>
                    </div>
                    <span className="text-[8px] font-mono text-slate-500 uppercase">{inc.status}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Ingress Triggers */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <h3 className="text-xs font-semibold tracking-wider text-slate-300 mb-3 flex items-center gap-1.5 font-mono">
            <Rss className="w-4 h-4 text-blue-400" />
            {t.triggers}
          </h3>
          <div className="grid grid-cols-1 gap-2.5">
            <button
              onClick={() => handleTrigger("crowd", 180, "Sector B", "GATE_B_DENSITY")}
              disabled={triggering !== null}
              className="bg-slate-950/60 border border-slate-800 hover:border-slate-700 disabled:border-slate-900 text-slate-300 font-mono text-[10px] py-2 px-3 rounded-lg flex items-center gap-2.5 transition-all text-left focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
            >
              <Cpu className="w-4 h-4 text-blue-400" />
              {triggering === "GATE_B_DENSITY" ? "SIMULATING FLOW..." : t.triggerCrowd}
            </button>

            <button
              onClick={() => handleTrigger("medical", 142, "Sector A", "MED_BAND_SARAH")}
              disabled={triggering !== null}
              className="bg-slate-950/60 border border-slate-800 hover:border-slate-700 disabled:border-slate-900 text-slate-300 font-mono text-[10px] py-2 px-3 rounded-lg flex items-center gap-2.5 transition-all text-left focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
            >
              <Heart className="w-4 h-4 text-red-500 animate-pulse" />
              {triggering === "MED_BAND_SARAH" ? "SIMULATING HEARTFEED..." : t.triggerMedical}
            </button>
          </div>
        </div>
      </div>

      {/* Middle Column: Map */}
      <div className="lg:col-span-4">
        <DigitalTwinMap
          incidents={incidents}
          volunteers={volunteers}
          selectedIncidentId={selectedIncidentId}
          onSelectIncident={onSelectIncident}
        />
      </div>

      {/* Right Column: Explainable AI Card */}
      <div className="lg:col-span-4">
        <ExplainableDecision
          incident={selectedIncident}
          onApprove={onApproveRecommendation}
          commanderId="CMD-ELENA"
        />
      </div>
    </div>
  );
};
