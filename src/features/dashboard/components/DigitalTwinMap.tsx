"use client";

import React from "react";
import { Navigation } from "lucide-react";
import { IncidentDocument, VolunteerDocument } from "@/lib/database/db";

interface MapProps {
  incidents: IncidentDocument[];
  volunteers: VolunteerDocument[];
  selectedIncidentId: string | null;
  onSelectIncident: (id: string) => void;
}

export const DigitalTwinMap: React.FC<MapProps> = ({
  incidents,
  volunteers,
  selectedIncidentId,
  onSelectIncident,
}) => {
  const activeIncidents = incidents.filter((i) => i.status !== "resolved");

  // Coordinates mapping for sectors
  const sectors = [
    { name: "Sector A", cx: 120, cy: 110, color: "stroke-blue-500/30 fill-blue-500/5" },
    { name: "Sector B", cx: 380, cy: 110, color: "stroke-emerald-500/30 fill-emerald-500/5" },
    { name: "Sector C", cx: 120, cy: 290, color: "stroke-purple-500/30 fill-purple-500/5" },
    { name: "Sector D", cx: 380, cy: 290, color: "stroke-orange-500/30 fill-orange-500/5" },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 select-none relative">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold tracking-wider text-slate-200 flex items-center gap-2">
          <Navigation className="w-4 h-4 text-blue-400 rotate-45" />
          STADIUM DIGITAL TWIN (2D LAYOUT)
        </h3>
        <span className="text-[10px] text-slate-400 font-mono">MAP CENTER: NY/NJ METLIFE</span>
      </div>

      <div className="w-full aspect-[500/400] bg-slate-950/60 rounded-lg overflow-hidden border border-slate-950 flex items-center justify-center relative">
        <svg viewBox="0 0 500 400" className="w-full h-full">
          {/* Inner Pitch */}
          <rect x="180" y="150" width="140" height="100" rx="6" className="fill-emerald-950/10 stroke-emerald-800/30 stroke-2" />
          <line x1="250" y1="150" x2="250" y2="250" className="stroke-emerald-800/20 stroke-2" />
          <circle cx="250" cy="200" r="25" className="fill-none stroke-emerald-800/20 stroke-2" />

          {/* Stadium Bowl outer boundary */}
          <ellipse cx="250" cy="200" rx="220" ry="170" className="fill-none stroke-slate-800 stroke-2" />
          <ellipse cx="250" cy="200" rx="160" ry="120" className="fill-none stroke-slate-800/60 stroke-2" />

          {/* Draw Sector Boundaries */}
          {sectors.map((sec) => {
            const hasIncident = activeIncidents.some((i) => i.location.sector === sec.name);
            const isSelected = activeIncidents.some(
              (i) => i.location.sector === sec.name && i.id === selectedIncidentId
            );

            return (
              <g key={sec.name}>
                <ellipse
                  cx={sec.cx}
                  cy={sec.cy}
                  rx="60"
                  ry="50"
                  className={`stroke-2 transition-all ${sec.color} ${
                    hasIncident ? "stroke-red-500/60 fill-red-500/5 animate-pulse" : ""
                  } ${isSelected ? "stroke-blue-500 fill-blue-500/10 stroke-[3px]" : ""}`}
                />
                <text
                  x={sec.cx}
                  y={sec.cy + 5}
                  textAnchor="middle"
                  className="fill-slate-500 font-mono text-[9px] font-bold"
                >
                  {sec.name.toUpperCase()}
                </text>
              </g>
            );
          })}

          {/* Active Incidents pins */}
          {activeIncidents.map((inc) => {
            const isSelected = inc.id === selectedIncidentId;
            const x = inc.location.sector === "Sector A" || inc.location.sector === "Sector C" ? 140 : 360;
            const y = inc.location.sector === "Sector A" || inc.location.sector === "Sector B" ? 130 : 270;

            return (
              <g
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
                aria-label={`Incident pin ${inc.id} in ${inc.location.sector}`}
                className="cursor-pointer group focus-visible:outline-none"
              >
                {/* Ping glow ring */}
                <circle cx={x} cy={y} r="16" className="fill-red-500/20 stroke-red-500/40 animate-ping" />
                <circle
                  cx={x}
                  cy={y}
                  r="8"
                  className={`transition-colors ${
                    isSelected
                      ? "fill-blue-500 stroke-white stroke-3"
                      : "fill-red-500 stroke-red-100 group-focus-visible:stroke-blue-400 group-focus-visible:stroke-3"
                  } stroke-2`}
                />
                <text
                  x={x}
                  y={y - 12}
                  textAnchor="middle"
                  className="fill-red-400 font-bold font-mono text-[9px] group-hover:fill-slate-100 group-focus-visible:fill-slate-100 transition-colors"
                >
                  {inc.id}
                </text>
              </g>
            );
          })}

          {/* Active Volunteer location dots */}
          {volunteers
            .filter((v) => v.status !== "offline")
            .map((vol, idx) => {
              const baseCoords = {
                "Sector A": { x: 90, y: 90 },
                "Sector B": { x: 410, y: 90 },
                "Sector C": { x: 90, y: 310 },
                "Sector D": { x: 410, y: 310 },
              }[vol.currentSector] || { x: 250, y: 200 };

              // Stagger locations slightly if multiple volunteers in same sector
              const x = baseCoords.x + (idx % 2) * 16;
              const y = baseCoords.y + (idx > 1 ? 16 : 0);

              const isBusy = vol.status === "busy";

              return (
                <g key={vol.id} className="group">
                  <circle
                    cx={x}
                    cy={y}
                    r="5"
                    className={`${isBusy ? "fill-orange-400" : "fill-emerald-400"} stroke-slate-900 stroke-1`}
                  />
                  <text
                    x={x}
                    y={y - 8}
                    textAnchor="middle"
                    className="fill-slate-400 opacity-0 group-hover:opacity-100 transition-opacity text-[8px] font-mono select-none pointer-events-none"
                  >
                    {vol.name.split(" ")[0]}
                  </text>
                </g>
              );
            })}
        </svg>

        {/* Legend */}
        <div className="absolute bottom-3 left-3 bg-slate-950/80 border border-slate-800 rounded px-2 py-1.5 flex gap-4 text-[9px] font-mono">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            <span className="text-slate-300">INCIDENT</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-slate-300">IDLE VOL</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-orange-400" />
            <span className="text-slate-300">BUSY VOL</span>
          </div>
        </div>
      </div>
    </div>
  );
};
