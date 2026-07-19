"use client";

import React from "react";
import { Shield, Sparkles, Languages } from "lucide-react";

interface HeaderProps {
  language: "en" | "es" | "fr";
  setLanguage: (lang: "en" | "es" | "fr") => void;
  accessibilitySettings: {
    dyslexiaFont: boolean;
    highContrast: boolean;
    textScale: "normal" | "large" | "extra";
  };
  setAccessibilitySettings: React.Dispatch<
    React.SetStateAction<{
      dyslexiaFont: boolean;
      highContrast: boolean;
      textScale: "normal" | "large" | "extra";
    }>
  >;
}

export const DashboardHeader: React.FC<HeaderProps> = ({
  language,
  setLanguage,
  accessibilitySettings,
  setAccessibilitySettings,
}) => {
  const toggleContrast = () => {
    setAccessibilitySettings((prev) => ({
      ...prev,
      highContrast: !prev.highContrast,
    }));
  };

  const toggleDyslexia = () => {
    setAccessibilitySettings((prev) => ({
      ...prev,
      dyslexiaFont: !prev.dyslexiaFont,
    }));
  };

  const cycleTextScale = () => {
    setAccessibilitySettings((prev) => {
      const nextScale: Record<"normal" | "large" | "extra", "normal" | "large" | "extra"> = {
        normal: "large",
        large: "extra",
        extra: "normal",
      };
      return { ...prev, textScale: nextScale[prev.textScale] };
    });
  };

  const t = {
    en: { title: "STADIUMOPS AI COPILOT", subtitle: "FIFA WORLD CUP 2026 - VENUE CONTROL", status: "MODEL SYSTEM" },
    es: { title: "COPILOTO AI STADIUMOPS", subtitle: "COPA MUNDIAL FIFA 2026 - CONTROL DE SEDE", status: "SISTEMA DE MODELO" },
    fr: { title: "COPILOTE AI STADIUMOPS", subtitle: "COUPE DU MONDE DE LA FIFA 2026 - CONTRÔLE DU SITE", status: "SYSTÈME MODÈLE" },
  }[language];

  return (
    <header className="border-b border-slate-800 bg-slate-900 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 select-none">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-blue-500/10 border border-blue-500/20 rounded-lg text-blue-400">
          <Shield className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-wider text-slate-100 flex items-center gap-2">
            {t.title}
            <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-mono font-normal">
              {t.status}
            </span>
          </h1>
          <p className="text-xs text-slate-400 font-mono tracking-widest">{t.subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Language selector */}
        <div className="flex items-center gap-1.5 bg-slate-950/40 border border-slate-800 px-3 py-1.5 rounded-lg text-xs">
          <Languages className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as "en" | "es" | "fr")}
            className="bg-transparent text-slate-300 font-medium focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none border-none cursor-pointer rounded px-1"
            aria-label="Language selection"
          >
            <option value="en">English (EN)</option>
            <option value="es">Español (ES)</option>
            <option value="fr">Français (FR)</option>
          </select>
        </div>

        {/* Accessibility Panel */}
        <div className="flex items-center gap-1 bg-slate-950/40 border border-slate-800 p-1 rounded-lg">
          <button
            onClick={toggleContrast}
            className={`p-1.5 rounded text-xs font-mono font-medium transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
              accessibilitySettings.highContrast
                ? "bg-amber-500/20 border border-amber-500/30 text-amber-300"
                : "text-slate-400 hover:text-slate-200"
            }`}
            title="Toggle High Contrast Mode"
            aria-label="High contrast mode"
          >
            A+
          </button>
          <button
            onClick={toggleDyslexia}
            className={`p-1.5 rounded text-xs font-mono font-medium transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
              accessibilitySettings.dyslexiaFont
                ? "bg-blue-500/20 border border-blue-500/30 text-blue-300"
                : "text-slate-400 hover:text-slate-200"
            }`}
            title="Toggle Dyslexia Typography Layout"
            aria-label="Dyslexic friendly font"
          >
            Dys
          </button>
          <button
            onClick={cycleTextScale}
            className="p-1.5 rounded text-xs text-slate-400 hover:text-slate-200 font-mono focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
            title="Cycle text sizes"
            aria-label="Cycle text size"
          >
            Size: {accessibilitySettings.textScale.toUpperCase()}
          </button>
        </div>

        {/* Platform Status */}
        <div className="hidden lg:flex items-center gap-2 text-xs border-l border-slate-800 pl-4 font-mono">
          <span className="flex items-center gap-1 text-slate-400">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            AI Pipeline:
          </span>
          <span className="text-emerald-400 font-semibold">Active</span>
        </div>
      </div>
    </header>
  );
};
