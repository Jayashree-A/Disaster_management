import React, { useState } from 'react';
import {
  BrainCircuit,
  Play,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Info,
  Layers,
  Sparkles,
} from 'lucide-react';
import { RiskPrediction } from '../types';
import { RiskBadge } from '../components/common/RiskBadge';

interface PredictionsPageProps {
  onPredict: (payload: {
    location: string;
    rainfall_24h: number;
    rainfall_7d: number;
    soil_moisture: number;
    slope: number;
    temperature: number;
    model_type: string;
  }) => Promise<RiskPrediction>;
}

export const PredictionsPage: React.FC<PredictionsPageProps> = ({ onPredict }) => {
  const [location, setLocation] = useState('Aizawl');
  const [rainfall24h, setRainfall24h] = useState<number>(180);
  const [rainfall7d, setRainfall7d] = useState<number>(420);
  const [soilMoisture, setSoilMoisture] = useState<number>(82);
  const [slope, setSlope] = useState<number>(38);
  const [temperature, setTemperature] = useState<number>(24);
  const [modelType, setModelType] = useState<string>('hybrid_ml');

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [predictionResult, setPredictionResult] = useState<RiskPrediction | null>(null);

  // Disaster Presets for Quick Testing & Evaluation
  const presets = [
    {
      name: 'Aizawl Cloudburst (Extreme Event)',
      location: 'Aizawl',
      rainfall_24h: 180,
      rainfall_7d: 420,
      soil_moisture: 82,
      slope: 38,
      temperature: 24,
      desc: 'Severe monsoon downpour triggering catastrophic pore-water pressure',
    },
    {
      name: 'Gangtok Steep Hillside (High Risk)',
      location: 'Gangtok',
      rainfall_24h: 110,
      rainfall_7d: 260,
      soil_moisture: 72,
      slope: 41,
      temperature: 17,
      desc: 'Continuous rain on acute Himalayan escarpment',
    },
    {
      name: 'Shillong Plateau (Moderate Watch)',
      location: 'Shillong',
      rainfall_24h: 55,
      rainfall_7d: 140,
      soil_moisture: 54,
      slope: 24,
      temperature: 20,
      desc: 'Moderate precipitation with stable vegetation cover',
    },
    {
      name: 'Guwahati Valley (Low Risk Baseline)',
      location: 'Guwahati',
      rainfall_24h: 12,
      rainfall_7d: 35,
      soil_moisture: 28,
      slope: 12,
      temperature: 29,
      desc: 'Normal weather conditions on gentle gradient terrain',
    },
  ];

  const applyPreset = (preset: (typeof presets)[0]) => {
    setLocation(preset.location);
    setRainfall24h(preset.rainfall_24h);
    setRainfall7d(preset.rainfall_7d);
    setSoilMoisture(preset.soil_moisture);
    setSlope(preset.slope);
    setTemperature(preset.temperature);
  };

  const handleRunPrediction = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await onPredict({
        location,
        rainfall_24h: Number(rainfall24h),
        rainfall_7d: Number(rainfall7d),
        soil_moisture: Number(soilMoisture),
        slope: Number(slope),
        temperature: Number(temperature),
        model_type: modelType,
      });
      setPredictionResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Page Title */}
      <div className="pb-2 border-b border-slate-800">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-100 flex items-center gap-3">
          <BrainCircuit className="w-6 h-6 text-blue-400" /> AI Landslide Risk Prediction Engine
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          Geotechnical physics heuristics coupled with calibrated Scikit-Learn Random Forest prototype classifier &bull; Version: v1.2-hybrid-ner
        </p>
      </div>

      {/* Preset Quick Load Bar */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Quick-Load Demonstration Scenarios:
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {presets.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => applyPreset(p)}
              className="p-3 text-left rounded-xl bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 transition"
            >
              <p className="text-xs font-bold text-slate-200">{p.name}</p>
              <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{p.desc}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Prediction Input Form */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-400" /> Parameter Sandbox
            </h3>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">Engine:</span>
              <select
                value={modelType}
                onChange={(e) => setModelType(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-blue-400 focus:outline-none"
              >
                <option value="hybrid_ml">Hybrid ML (Random Forest + Heuristics)</option>
                <option value="rule_based">Rule-Based Geotechnical Baseline</option>
              </select>
            </div>
          </div>

          <form onSubmit={handleRunPrediction} className="space-y-5 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Target Location</label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Aizawl, Mizoram"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 font-semibold focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* 24h Rainfall */}
            <div className="space-y-1.5">
              <div className="flex justify-between font-mono">
                <span className="text-slate-300 font-sans font-medium">24-Hour Rainfall (mm)</span>
                <span className="text-blue-400 font-bold">{rainfall24h} mm</span>
              </div>
              <input
                type="range"
                min="0"
                max="300"
                step="1"
                value={rainfall24h}
                onChange={(e) => setRainfall24h(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>0 mm (Dry)</span>
                <span>65 mm (Heavy)</span>
                <span>150+ mm (Extreme)</span>
                <span>300 mm</span>
              </div>
            </div>

            {/* 7d Rainfall */}
            <div className="space-y-1.5">
              <div className="flex justify-between font-mono">
                <span className="text-slate-300 font-sans font-medium">7-Day Cumulative Antecedent Rainfall (mm)</span>
                <span className="text-cyan-400 font-bold">{rainfall7d} mm</span>
              </div>
              <input
                type="range"
                min="0"
                max="700"
                step="5"
                value={rainfall7d}
                onChange={(e) => setRainfall7d(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>0 mm</span>
                <span>200 mm</span>
                <span>400+ mm (Severe Saturation)</span>
                <span>700 mm</span>
              </div>
            </div>

            {/* Soil Moisture */}
            <div className="space-y-1.5">
              <div className="flex justify-between font-mono">
                <span className="text-slate-300 font-sans font-medium">Soil Moisture Saturation (%)</span>
                <span className="text-amber-400 font-bold">{soilMoisture}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="98"
                step="1"
                value={soilMoisture}
                onChange={(e) => setSoilMoisture(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>10% (Normal)</span>
                <span>50% (Elevated)</span>
                <span>75%+ (Critical Liquefaction)</span>
                <span>98%</span>
              </div>
            </div>

            {/* Terrain Slope */}
            <div className="space-y-1.5">
              <div className="flex justify-between font-mono">
                <span className="text-slate-300 font-sans font-medium">Terrain Slope Angle (Degrees)</span>
                <span className="text-emerald-400 font-bold">{slope}°</span>
              </div>
              <input
                type="range"
                min="5"
                max="60"
                step="1"
                value={slope}
                onChange={(e) => setSlope(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>5° (Gentle)</span>
                <span>25° (Hillside)</span>
                <span>35°-45° (Peak Landslide Zone)</span>
                <span>60°</span>
              </div>
            </div>

            {/* Temperature */}
            <div className="space-y-1.5">
              <div className="flex justify-between font-mono">
                <span className="text-slate-300 font-sans font-medium">Ambient Temperature (°C)</span>
                <span className="text-slate-200 font-bold">{temperature}°C</span>
              </div>
              <input
                type="range"
                min="5"
                max="40"
                step="1"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-slate-400"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {isLoading ? (
                <>Evaluating Telemetry &amp; Running ML Model...</>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" /> Compute Risk Assessment &amp; Evaluate Triggers
                </>
              )}
            </button>
          </form>
        </div>

        {/* Prediction Results Display */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Evaluation Assessment Output
              </h3>
              <span className="text-[11px] font-mono text-slate-400">
                Model: {predictionResult?.model_version || 'v1.2-hybrid-ner'}
              </span>
            </div>

            {predictionResult ? (
              <div className="space-y-6">
                {/* Score Banner */}
                <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold block">
                      Landslide Risk Score
                    </span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-4xl font-extrabold font-mono text-slate-100">
                        {predictionResult.risk_score}
                      </span>
                      <span className="text-slate-500 font-mono text-sm">/ 100</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <RiskBadge level={predictionResult.risk_level} size="lg" />
                    <p className="text-[11px] text-slate-400 font-mono mt-1">
                      Confidence: {(predictionResult.confidence * 100).toFixed(0)}%
                    </p>
                  </div>
                </div>

                {/* Alert Trigger Notice */}
                {predictionResult.alert_required ? (
                  <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-900/60 text-xs flex items-start gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-red-300">
                        AUTOMATIC EARLY WARNING ALERT GENERATED
                      </p>
                      <p className="text-[11px] text-slate-300 mt-0.5">
                        Because risk evaluated to {predictionResult.risk_level}, an official alert was stored in the active warnings feed.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-900/40 text-xs text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Risk remains within non-emergency baseline limits. No automatic alert required.
                  </div>
                )}

                {/* Explainable Diagnostic Narrative */}
                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Geotechnical & Meteorological Narrative
                  </span>
                  <p className="text-slate-200 leading-relaxed font-sans">{predictionResult.message}</p>
                </div>

                {/* Factor Contribution Breakdown */}
                {predictionResult.contributing_factors && (
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Contributing Trigger Factor Weights
                    </span>
                    <div className="space-y-1.5 text-xs font-mono">
                      {predictionResult.contributing_factors.map((cf: any) => (
                        <div
                          key={cf.factor}
                          className="flex items-center justify-between p-2 rounded-lg bg-slate-950/40 border border-slate-800"
                        >
                          <span className="font-sans text-slate-300 font-medium">{cf.factor}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-slate-400">{cf.value} {cf.unit}</span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-sans font-bold ${
                                cf.impact === 'Critical'
                                  ? 'bg-red-500/20 text-red-400'
                                  : cf.impact === 'High'
                                  ? 'bg-orange-500/20 text-orange-400'
                                  : cf.impact === 'Moderate'
                                  ? 'bg-yellow-500/20 text-yellow-300'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {cf.impact}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-24 text-center text-xs text-slate-500 flex flex-col items-center gap-3">
                <BrainCircuit className="w-12 h-12 text-slate-700" />
                <p>Adjust environmental parameters on the left and click "Compute Risk Assessment" to evaluate landslide hazard.</p>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-800/80 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Thresholds: LOW (0-24) &bull; MOD (25-49) &bull; HIGH (50-74) &bull; CRIT (75-100)</span>
            <span className="text-blue-400 font-mono">NER Protocol GSI-2026</span>
          </div>
        </div>
      </div>
    </div>
  );
};
