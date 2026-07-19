"use client";

import React, { useState } from "react";
import { Smartphone, User, Compass, AlertCircle, CheckSquare } from "lucide-react";
import { VolunteerDocument, IncidentDocument } from "@/lib/database/db";

interface PWASimProps {
  volunteers: VolunteerDocument[];
  incidents: IncidentDocument[];
  onResolve: (volunteerId: string, incidentId: string) => Promise<void>;
}

export const VolunteerPWASim: React.FC<PWASimProps> = ({
  volunteers,
  incidents,
  onResolve,
}) => {
  const [selectedVolId, setSelectedVolId] = useState<string>("V1");
  const [loading, setLoading] = useState(false);

  const activeVol = volunteers.find((v) => v.id === selectedVolId) || volunteers[0] || {
    id: "V1",
    name: "Standby Volunteer",
    role: "general" as const,
    status: "idle" as const,
    currentSector: "Sector A",
    assignedIncidentId: null,
  };
  const assignedIncident = incidents.find(
    (i) => i.id === activeVol.assignedIncidentId && i.status !== "resolved"
  );

  const handleResolveTask = async () => {
    if (!assignedIncident) return;
    setLoading(true);
    try {
      await onResolve(activeVol.id, assignedIncident.id);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 select-none flex flex-col gap-4">
      <div>
        <h3 className="text-sm font-semibold tracking-wider text-slate-200 flex items-center gap-1.5">
          <Smartphone className="w-4 h-4 text-blue-400" />
          VOLUNTEER PWA SIMULATOR
        </h3>
        <p className="text-[10px] text-slate-500 font-mono mt-0.5">
          TEST VOLUNTEER DISPATCH HANDOFF AND OFFLINE PWA STATES
        </p>
      </div>

      {/* Volunteer selector tabs */}
      <div className="flex gap-1.5 bg-slate-950/40 p-1 rounded-lg border border-slate-850">
        {volunteers.map((vol) => (
          <button
            key={vol.id}
            onClick={() => setSelectedVolId(vol.id)}
            className={`flex-1 text-[9px] font-mono py-1 rounded transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
              selectedVolId === vol.id ? "bg-blue-600 text-white font-bold" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {vol.name.split(" ")[0]} ({vol.role.split("_")[0]})
          </button>
        ))}
      </div>

      {/* Mock smartphone viewport */}
      <div className="w-full max-w-[280px] mx-auto aspect-[9/16] bg-slate-950 border-[6px] border-slate-800 rounded-[30px] p-4 flex flex-col justify-between relative shadow-2xl">
        {/* Notch */}
        <div className="absolute top-1 left-1/2 -translate-x-1/2 w-20 h-3 bg-slate-800 rounded-b-lg z-10" />

        {/* Status Bar */}
        <div className="flex justify-between items-center text-[8px] font-mono text-slate-500 pt-1.5 select-none pointer-events-none">
          <span>19:04</span>
          <div className="flex items-center gap-1">
            <span>5G</span>
            <div className="w-3.5 h-2 border border-slate-600 rounded-sm p-[1px]">
              <div className="w-full h-full bg-emerald-400 rounded-sm" />
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col justify-between pt-4 pb-2">
          {/* Volunteer Header info */}
          <div className="flex items-center gap-2 border-b border-slate-900 pb-3">
            <div className="p-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-400">
              <User className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-200 leading-tight">{activeVol.name}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Compass className="w-3 h-3 text-slate-500" />
                <span className="text-[8px] font-mono text-slate-400 uppercase">
                  {activeVol.currentSector} • {activeVol.role}
                </span>
              </div>
            </div>
          </div>

          {/* Active Job card */}
          <div className="flex-1 flex flex-col items-center justify-center py-4">
            {assignedIncident ? (
              <div className="w-full p-3 bg-slate-900/60 border border-red-500/20 rounded-xl space-y-3">
                <div className="flex items-center gap-1.5 text-red-400 font-bold text-[9px] font-mono">
                  <AlertCircle className="w-3.5 h-3.5" />
                  ASSIGNED OPERATIONAL TASK
                </div>
                <p className="text-xs text-slate-200 leading-relaxed font-sans">
                  {assignedIncident.aiAnalysis?.recommendations.find(
                    (r) => r.targetRole === activeVol.role
                  )?.actionText || `Inspect active anomaly in ${assignedIncident.location.sector}.`}
                </p>

                <div className="p-2 bg-slate-950/60 border border-slate-850 rounded text-[9px] font-mono text-slate-400 leading-relaxed">
                  Route Detour: Use sheltered walkways to Gate C. Avoid Lift 4.
                </div>

                <button
                  onClick={handleResolveTask}
                  disabled={loading}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-white font-mono text-[9px] font-bold py-2 rounded-lg transition-colors flex items-center justify-center gap-1 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  {loading ? "SAVING..." : "MARK TASK RESOLVED"}
                </button>
              </div>
            ) : (
              <div className="text-center p-4">
                <Compass className="w-8 h-8 text-slate-800 mx-auto mb-2 animate-spin-slow" />
                <p className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                  STANDBY MODE
                </p>
                <p className="text-[8px] text-slate-600 font-mono mt-1">
                  Ready for dispatch coordinates. Monitoring local sector feeds...
                </p>
              </div>
            )}
          </div>

          {/* Footer info */}
          <div className="text-center text-[7px] font-mono text-slate-600 border-t border-slate-900 pt-2 pointer-events-none select-none">
            STADIOPS PWA v0.1.0 • CACHED MAP ACTIVE
          </div>
        </div>
      </div>
    </div>
  );
};
