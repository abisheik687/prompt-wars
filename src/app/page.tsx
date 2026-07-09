"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ShieldCheck, TrendingUp, Cpu } from "lucide-react";
import { DashboardHeader } from "@/features/dashboard/components/DashboardHeader";
import { CommandCenter } from "@/features/dashboard/components/CommandCenter";
import { ExecutiveDashboard } from "@/features/dashboard/components/ExecutiveDashboard";
import { AIEvaluationDashboard } from "@/features/dashboard/components/AIEvaluationDashboard";
import { VolunteerPWASim } from "@/features/dashboard/components/VolunteerPWASim";
import { IncidentDocument, VolunteerDocument, AIEvaluationMetricsDocument } from "@/lib/database/db";

export default function Home() {
  const [language, setLanguage] = useState<"en" | "es" | "fr">("en");
  const [activeTab, setActiveTab] = useState<"command" | "executive" | "evaluation">("command");
  const [accessibilitySettings, setAccessibilitySettings] = useState({
    dyslexiaFont: false,
    highContrast: false,
    textScale: "normal" as "normal" | "large" | "extra",
  });

  const [incidents, setIncidents] = useState<IncidentDocument[]>([]);
  const [volunteers, setVolunteers] = useState<VolunteerDocument[]>([]);
  const [metrics, setMetrics] = useState<AIEvaluationMetricsDocument | null>(null);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);

  const fetchOperationalData = useCallback(async () => {
    try {
      const res = await fetch("/api/incidents");
      const json = await res.json();
      if (json.success) {
        setIncidents(json.data.incidents);
        setVolunteers(json.data.volunteers);
        setMetrics(json.data.metrics);

        // Auto-select first active incident if none selected
        const active = json.data.incidents.filter((i: IncidentDocument) => i.status !== "resolved");
        if (active.length > 0) {
          setSelectedIncidentId((prev) => prev || active[0].id);
        }
      }
    } catch {
      // Graceful log omission
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      if (isMounted) {
        await fetchOperationalData();
      }
    };
    loadData();
    const interval = setInterval(loadData, 2000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [fetchOperationalData]);

  const handleTriggerTelemetry = async (type: string, value: number, sector: string, sensorId: string) => {
    try {
      const res = await fetch("/api/ingest/telemetry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sensorId, sensorType: type, sector, value }),
      });
      const json = await res.json();
      if (json.success && json.incident) {
        setSelectedIncidentId(json.incident.id);
      }
      await fetchOperationalData();
    } catch {
      // Graceful error logging
    }
  };

  const handleApproveRecommendation = async (incidentId: string, recId: string) => {
    try {
      await fetch("/api/incidents/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ incidentId, recommendationId: recId, commanderId: "CMD-ELENA" }),
      });
      await fetchOperationalData();
    } catch {
      // Graceful error logging
    }
  };

  const handleResolveIncident = async (volunteerId: string, incidentId: string) => {
    try {
      await fetch("/api/volunteers/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ volunteerId, incidentId }),
      });
      if (selectedIncidentId === incidentId) {
        setSelectedIncidentId(null);
      }
      await fetchOperationalData();
    } catch {
      // Graceful error logging
    }
  };

  const fontClass = accessibilitySettings.dyslexiaFont ? "font-serif" : "font-sans";
  const contrastClass = accessibilitySettings.highContrast ? "bg-black text-white" : "bg-slate-950 text-slate-100";
  const sizeClass = {
    normal: "text-base",
    large: "text-lg",
    extra: "text-xl",
  }[accessibilitySettings.textScale];

  return (
    <div className={`min-h-screen flex flex-col ${fontClass} ${contrastClass} ${sizeClass} transition-colors duration-200`}>
      <DashboardHeader
        language={language}
        setLanguage={setLanguage}
        accessibilitySettings={accessibilitySettings}
        setAccessibilitySettings={setAccessibilitySettings}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 md:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Side: Workspaces / Dashboards */}
        <div className="xl:col-span-9 space-y-6">
          {/* Navigation Tabs */}
          <div className="flex gap-2 border-b border-slate-800 pb-3 font-mono">
            <button
              onClick={() => setActiveTab("command")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === "command" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              COMMAND CENTER
            </button>
            <button
              onClick={() => setActiveTab("executive")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === "executive" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              EXECUTIVE PORTAL
            </button>
            <button
              onClick={() => setActiveTab("evaluation")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === "evaluation" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Cpu className="w-4 h-4" />
              AI EVALUATION
            </button>
          </div>

          {/* Active Workspace View */}
          <div className="min-h-[450px]">
            {activeTab === "command" && (
              <CommandCenter
                incidents={incidents}
                volunteers={volunteers}
                selectedIncidentId={selectedIncidentId}
                onSelectIncident={setSelectedIncidentId}
                onTriggerTelemetry={handleTriggerTelemetry}
                onApproveRecommendation={handleApproveRecommendation}
                language={language}
              />
            )}
            {activeTab === "executive" && <ExecutiveDashboard />}
            {activeTab === "evaluation" && <AIEvaluationDashboard metrics={metrics} />}
          </div>
        </div>

        {/* Right Side: Volunteer Mobile Simulator */}
        <div className="xl:col-span-3 border-t xl:border-t-0 xl:border-l border-slate-850 pt-6 xl:pt-0 xl:pl-6">
          <VolunteerPWASim
            volunteers={volunteers}
            incidents={incidents}
            onResolve={handleResolveIncident}
          />
        </div>
      </main>
    </div>
  );
}
