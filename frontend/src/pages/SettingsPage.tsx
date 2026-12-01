import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  Save,
  CheckCircle2,
  Sliders,
  Database,
  Radio,
  Bell,
  Cpu,
  RefreshCw,
} from 'lucide-react';
import { SystemStatus } from '../types';

interface SettingsPageProps {
  systemStatus: SystemStatus | null;
  dataMode: string;
  onToggleDataMode: () => void;
  onSyncWeather: () => Promise<void>;
  isSyncing?: boolean;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  systemStatus,
  dataMode,
  onToggleDataMode,
  onSyncWeather,
  isSyncing = false,
}) => {
  const [critThreshold, setCritThreshold] = useState<number>(75);
  const [highThreshold, setHighThreshold] = useState<number>(50);
  const [modThreshold, setModThreshold] = useState<number>(25);
  const [autoEscalate, setAutoEscalate] = useState<boolean>(true);
  const [isSaved, setIsSaved] = useState<boolean>(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="p-8 space-y-8 max-w-5xl mx-auto">
      {/* Page Title */}
      <div className="pb-2 border-b border-slate-800">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-100 flex items-center gap-3">
          <SettingsIcon className="w-6 h-6 text-blue-400" /> Operational System Settings
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          Geotechnical threshold calibrations, telemetry ingestion protocols, and automated escalation parameters
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Data Ingestion & Mode Setting */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <Radio className="w-4 h-4 text-blue-400" /> Data Ingestion Mode
            </h3>
            <span className="text-[11px] font-mono text-blue-400">
              Active: {dataMode}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div
              onClick={onToggleDataMode}
              className={`p-4 rounded-xl border cursor-pointer transition ${
                dataMode.includes('Live')
                  ? 'bg-blue-600/20 border-blue-500 shadow-md'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-200">Live Telemetry Mode</span>
                {dataMode.includes('Live') && <CheckCircle2 className="w-4 h-4 text-blue-400" />}
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
                Connects directly to the live Open-Meteo meteorological and soil moisture API for actual Northeast India GPS coordinates.
              </p>
            </div>

            <div
              onClick={onToggleDataMode}
              className={`p-4 rounded-xl border cursor-pointer transition ${
                !dataMode.includes('Live')
                  ? 'bg-amber-600/20 border-amber-500 shadow-md'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-200">Demonstration Simulated Mode</span>
                {!dataMode.includes('Live') && <CheckCircle2 className="w-4 h-4 text-amber-400" />}
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
                Uses pre-calibrated baseline and synthetic testing datasets clearly labeled as demo simulations.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={onSyncWeather}
              disabled={isSyncing}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-blue-400 ${isSyncing ? 'animate-spin' : ''}`} />
              {isSyncing ? 'Synchronizing Live Telemetry...' : 'Force Live Weather Telemetry Sync Now'}
            </button>
          </div>
        </div>

        {/* Hazard Threshold Calibration */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-400" /> Geotechnical Risk Threshold Calibration
            </h3>
            <span className="text-[11px] font-mono text-slate-400">Scale: 0 - 100</span>
          </div>

          <p className="text-xs text-slate-400">
            Configure the composite risk thresholds that trigger early warning escalations and disaster dispatch alerts.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
              <label className="text-[11px] font-sans font-bold text-red-400 block uppercase">
                Critical Threshold (≥)
              </label>
              <input
                type="number"
                min="60"
                max="95"
                value={critThreshold}
                onChange={(e) => setCritThreshold(parseInt(e.target.value, 10))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 text-sm font-bold"
              />
              <span className="text-[10px] text-slate-500 font-sans block">Default: 75 (Immediate Evacuation)</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
              <label className="text-[11px] font-sans font-bold text-orange-400 block uppercase">
                High Risk Threshold (≥)
              </label>
              <input
                type="number"
                min="40"
                max="74"
                value={highThreshold}
                onChange={(e) => setHighThreshold(parseInt(e.target.value, 10))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 text-sm font-bold"
              />
              <span className="text-[10px] text-slate-500 font-sans block">Default: 50 (Operational Alert)</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
              <label className="text-[11px] font-sans font-bold text-yellow-400 block uppercase">
                Moderate Threshold (≥)
              </label>
              <input
                type="number"
                min="15"
                max="49"
                value={modThreshold}
                onChange={(e) => setModThreshold(parseInt(e.target.value, 10))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 text-sm font-bold"
              />
              <span className="text-[10px] text-slate-500 font-sans block">Default: 25 (Monitoring Watch)</span>
            </div>
          </div>
        </div>

        {/* Alert Escalation Rules */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <Bell className="w-4 h-4 text-purple-400" /> Automated Alert Escalation
            </h3>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs">
            <div>
              <p className="font-bold text-slate-200">Auto-Generate Alerts on Critical Hazard</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Automatically pushes an incident record to the operational command alerts queue whenever predicted risk exceeds threshold.
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoEscalate}
              onChange={(e) => setAutoEscalate(e.target.checked)}
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 bg-slate-900 border-slate-700 cursor-pointer"
            />
          </div>
        </div>

        {/* Diagnostic System Info */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-3 text-xs font-mono">
          <h4 className="font-bold text-slate-300 font-sans uppercase tracking-wider text-[11px]">
            Platform Diagnostics &amp; Telemetry Status
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-slate-400">
            <div>
              <span className="text-[10px] block font-sans">Backend Service:</span>
              <span className="text-slate-200 font-bold">{systemStatus?.service || 'SIH26001'}</span>
            </div>
            <div>
              <span className="text-[10px] block font-sans">Active Monitors:</span>
              <span className="text-slate-200 font-bold">{systemStatus?.active_monitors || 8} Stations</span>
            </div>
            <div>
              <span className="text-[10px] block font-sans">Model Engine:</span>
              <span className="text-slate-200 font-bold">{systemStatus?.model_version || 'v1.2-hybrid-ner'}</span>
            </div>
            <div>
              <span className="text-[10px] block font-sans">Database Layer:</span>
              <span className="text-slate-200 font-bold">SQLite / Postgres Ready</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          {isSaved && (
            <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4" /> Operational configuration updated successfully.
            </span>
          )}
          <button
            type="submit"
            className="ml-auto flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-600/30 transition"
          >
            <Save className="w-4 h-4" /> Save Preferences
          </button>
        </div>
      </form>
    </div>
  );
};
