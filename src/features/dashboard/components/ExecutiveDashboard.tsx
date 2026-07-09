"use client";

import React from "react";
import { TrendingUp, Users, Shuffle, Leaf, Activity } from "lucide-react";

export const ExecutiveDashboard: React.FC = () => {
  const kpis = [
    { title: "CROWD FLOW EFFICIENCY", value: "94.2%", desc: "Average gate wait time 3.2 minutes", icon: Shuffle, color: "text-blue-400 bg-blue-500/10 border-blue-500/20", percentage: 94 },
    { title: "VOLUNTEER RESPONSE TIME", value: "2.4m", desc: "Target benchmark is under 5.0 minutes", icon: Users, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", percentage: 88 },
    { title: "ACCESSIBILITY COMPLIANCE", value: "100%", desc: "All ADA path bypass ramps operational", icon: Activity, color: "text-purple-400 bg-purple-500/10 border-purple-500/20", percentage: 100 },
    { title: "SUSTAINABILITY SCORE", value: "89.6", desc: "Energy metrics and waste bins normal", icon: Leaf, color: "text-amber-400 bg-amber-500/10 border-amber-500/20", percentage: 90 },
  ];

  return (
    <div className="space-y-6 text-slate-100 select-none">
      {/* Leadership KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.title} className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400">{kpi.title}</span>
                <span className={`p-1.5 border rounded-lg ${kpi.color}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-100 tracking-tight">{kpi.value}</p>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">{kpi.desc}</p>
              </div>
              {/* Progress bar */}
              <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
                <div className="bg-blue-500 h-full rounded-full transition-all duration-500" style={{ width: `${kpi.percentage}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Gate Utilization Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h4 className="text-xs font-bold font-mono tracking-wider text-slate-300 mb-4 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-blue-400" />
            GATE FLOW UTILIZATION BY SECTOR
          </h4>
          <div className="space-y-4">
            {[
              { name: "Gate A (South Gate)", count: "1,200/h", percent: 80, status: "Normal" },
              { name: "Gate B (Metro Link)", count: "1,850/h", percent: 92, status: "Peak Loading" },
              { name: "Gate C (North Gate)", count: "420/h", percent: 28, status: "Low Load" },
              { name: "Gate D (Parking Gate)", count: "980/h", percent: 65, status: "Normal" },
            ].map((gate) => (
              <div key={gate.name} className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-400 font-mono">
                  <span>{gate.name}</span>
                  <span className="text-slate-300 font-bold">{gate.count} ({gate.status})</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      gate.percent > 90 ? "bg-red-500" : gate.percent > 60 ? "bg-blue-500" : "bg-emerald-500"
                    }`}
                    style={{ width: `${gate.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sustainability & Infrastructure Status */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h4 className="text-xs font-bold font-mono tracking-wider text-slate-300 mb-4 flex items-center gap-1.5">
            <Leaf className="w-4 h-4 text-emerald-400" />
            INFRASTRUCTURE ECO-GRID & RESOURCE LOADS
          </h4>
          <div className="grid grid-cols-2 gap-4 text-center font-mono">
            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-lg">
              <p className="text-[10px] text-slate-500 font-bold">GRID POWER LOAD</p>
              <p className="text-xl font-bold text-slate-200 mt-1">420 kW</p>
              <span className="text-[9px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded mt-2 inline-block">
                8% UNDER LIMIT
              </span>
            </div>
            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-lg">
              <p className="text-[10px] text-slate-500 font-bold">WASTE CONTAINER FILL RATE</p>
              <p className="text-xl font-bold text-slate-200 mt-1">62.4%</p>
              <span className="text-[9px] text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded mt-2 inline-block">
                PATROL ROUTE NORMAL
              </span>
            </div>
            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-lg">
              <p className="text-[10px] text-slate-500 font-bold">WATER PRESSURE METRIC</p>
              <p className="text-xl font-bold text-slate-200 mt-1">3.4 BAR</p>
              <span className="text-[9px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded mt-2 inline-block">
                PRESSURE STABLE
              </span>
            </div>
            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-lg">
              <p className="text-[10px] text-slate-500 font-bold">HVAC TEMPERATURE</p>
              <p className="text-xl font-bold text-slate-200 mt-1">21.8°C</p>
              <span className="text-[9px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded mt-2 inline-block">
                ECO-TEMP LOCKED
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
