"use client";

import React, { useState } from "react";
import { CheckCircle2, ShieldCheck, Flame, Scale, BrainCircuit, Activity } from "lucide-react";
import { IncidentDocument } from "@/lib/database/db";

interface DecisionProps {
  incident: IncidentDocument | null;
  onApprove: (incidentId: string, recommendationId: string) => Promise<void>;
  commanderId: string;
}

export const ExplainableDecision: React.FC<DecisionProps> = ({
  incident,
  onApprove,
  commanderId,
}) => {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  if (!incident) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 h-full flex flex-col items-center justify-center text-center text-slate-500 font-mono text-xs">
        <BrainCircuit className="w-12 h-12 text-slate-700 mb-3 stroke-[1.5]" />
        SELECT AN ACTIVE INCIDENT TO VIEW AI EXPLAINABILITY & DECISION TREE
      </div>
    );
  }

  const analysis = incident.aiAnalysis;
  const isResolved = incident.status === "resolved";

  const handleApproveAction = async (recId: string) => {
    setLoadingId(recId);
    try {
      await onApprove(incident.id, recId);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col h-full select-none">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-5 h-5 text-blue-400" />
          <h3 className="text-sm font-semibold tracking-wider text-slate-200">
            EXPLAINABLE AI DECISION MATRIX
          </h3>
        </div>
        <div className="flex flex-col items-end text-[10px] font-mono gap-0.5">
          <span className="text-slate-500">ID: {commanderId}</span>
          <div className="flex items-center gap-1">
            <span className="text-slate-400">CONFIDENCE:</span>
            <span className="text-blue-400 font-bold">
              {analysis ? `${(analysis.confidenceScore * 100).toFixed(0)}%` : "N/A"}
            </span>
          </div>
        </div>
      </div>

      {isResolved ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-400 p-6 bg-slate-950/20 rounded-lg border border-slate-800">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mb-2" />
          <p className="text-sm font-semibold tracking-wider text-emerald-300">INCIDENT RESOLVED</p>
          <p className="text-[10px] text-slate-500 font-mono mt-1">This operational issue has been resolved.</p>
        </div>
      ) : !analysis ? (
        <div className="flex-1 flex items-center justify-center text-center text-slate-500 font-mono text-xs">
          Calculating structured reasoning decision tree...
        </div>
      ) : (
        <div className="flex-1 space-y-4 overflow-y-auto max-h-[380px] pr-2 text-xs">
          {/* Telemetry / Evidence checklist */}
          <div>
            <h4 className="text-slate-400 font-mono font-bold tracking-wider mb-2 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
              EVIDENCE COLLECTED
            </h4>
            <ul className="space-y-1.5 pl-5 list-disc text-slate-300">
              {analysis.explainableDecision.evidenceUsed.map((ev, idx) => (
                <li key={idx} className="leading-relaxed">{ev}</li>
              ))}
            </ul>
          </div>

          {/* Constraints considered */}
          <div>
            <h4 className="text-slate-400 font-mono font-bold tracking-wider mb-2 flex items-center gap-1">
              <Scale className="w-3.5 h-3.5 text-amber-400" />
              CONSTRAINTS AUDITED
            </h4>
            <ul className="space-y-1.5 pl-5 list-disc text-slate-300">
              {analysis.explainableDecision.constraintsConsidered.map((c, idx) => (
                <li key={idx} className="leading-relaxed">{c}</li>
              ))}
            </ul>
          </div>

          {/* Trade-offs */}
          <div className="p-3 bg-slate-950/40 border border-slate-800 rounded-lg">
            <h4 className="text-amber-300 font-mono font-bold tracking-wider mb-1 flex items-center gap-1">
              <Activity className="w-3.5 h-3.5" />
              TRADE-OFFS ANALYZED
            </h4>
            <p className="text-slate-300 leading-relaxed font-sans">{analysis.explainableDecision.tradeOffsAnalyzed}</p>
          </div>

          {/* Rationale */}
          <div>
            <h4 className="text-slate-400 font-mono font-bold tracking-wider mb-1 flex items-center gap-1">
              <BrainCircuit className="w-3.5 h-3.5 text-blue-400" />
              DECISION RATIONALE
            </h4>
            <p className="text-slate-300 leading-relaxed">{analysis.explainableDecision.decisionRationale}</p>
          </div>

          {/* Expected Impact */}
          <div>
            <h4 className="text-emerald-400 font-mono font-bold tracking-wider mb-1 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              EXPECTED IMPACT
            </h4>
            <p className="text-slate-300 leading-relaxed">{analysis.explainableDecision.expectedImpact}</p>
          </div>

          {/* Actions List / Dispatch Approvals */}
          <div className="border-t border-slate-800 pt-4 mt-2">
            <h4 className="text-slate-200 font-semibold tracking-wider mb-3">RECOMMENDED DISPATCH ACTIONS</h4>
            <div className="space-y-3">
              {analysis.recommendations.map((rec) => {
                const isAuto = rec.approved && incident.category === "medical";

                return (
                  <div key={rec.id} className="p-3 bg-slate-950/60 border border-slate-800 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div className="flex-1">
                      <p className="text-slate-200 font-medium leading-relaxed">{rec.actionText}</p>
                      <p className="text-[10px] text-slate-500 font-mono mt-1">
                        TARGET UNIT: {rec.targetRole.toUpperCase()}
                      </p>
                    </div>
                    {isAuto ? (
                      <span className="text-[10px] font-mono bg-red-500/10 border border-red-500/20 text-red-400 font-bold px-2.5 py-1 rounded flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 animate-bounce" />
                        AUTO-DISPATCHED
                      </span>
                    ) : rec.approved ? (
                      <span className="text-[10px] font-mono bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        DISPATCHED
                      </span>
                    ) : (
                      <button
                        onClick={() => handleApproveAction(rec.id)}
                        disabled={loadingId !== null}
                        className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white font-mono text-[10px] font-bold px-3 py-1.5 rounded transition-all select-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
                      >
                        {loadingId === rec.id ? "DISPATCHING..." : "APPROVE DISPATCH"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
