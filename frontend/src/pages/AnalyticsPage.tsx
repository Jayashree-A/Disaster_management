import React, { useState } from 'react';
import {
  History,
  TrendingUp,
  BarChart3,
  PieChart as PieIcon,
  Download,
  Calendar,
  Filter,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  TrendDataPoint,
  LocationComparisonItem,
  RiskDistributionItem,
  RiskRecord,
} from '../types';

interface AnalyticsPageProps {
  trends: TrendDataPoint[];
  comparison: LocationComparisonItem[];
  distribution: RiskDistributionItem[];
  riskLogs: RiskRecord[];
  onExportCsv: () => void;
}

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({
  trends,
  comparison,
  distribution,
  riskLogs,
  onExportCsv,
}) => {
  const [activeChartTab, setActiveChartTab] = useState<'comparison' | 'trends'>('comparison');

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Title & Export */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-100 flex items-center gap-3">
            <History className="w-6 h-6 text-blue-400" /> Historical Telemetry &amp; Geotechnical Analytics
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Multi-temporal slope stability evaluations, antecedent rainfall correlation, and risk trajectory curves
          </p>
        </div>

        <button
          onClick={onExportCsv}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs tracking-wide shadow-lg shadow-blue-600/30 transition"
        >
          <Download className="w-4 h-4" /> Export Analytics Dataset (CSV)
        </button>
      </div>

      {/* Main Comparative Bar Chart */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-400" /> Station-Wise Hazard Index &amp; Rainfall Comparison
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Comparative analysis of composite landslide risk vs 24h precipitation across Northeast stations
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={() => setActiveChartTab('comparison')}
              className={`px-3 py-1 rounded-lg font-semibold transition ${
                activeChartTab === 'comparison'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-950 text-slate-400 hover:text-white'
              }`}
            >
              Risk vs Rain
            </button>
            <button
              onClick={() => setActiveChartTab('trends')}
              className={`px-3 py-1 rounded-lg font-semibold transition ${
                activeChartTab === 'trends'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-950 text-slate-400 hover:text-white'
              }`}
            >
              7-Day Trend Timeline
            </button>
          </div>
        </div>

        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            {activeChartTab === 'comparison' ? (
              <BarChart data={comparison} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} angle={-20} textAnchor="end" />
                <YAxis stroke="#64748B" fontSize={11} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '11px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', color: '#94A3B8' }} />
                <Bar dataKey="risk_score" name="Risk Score (0-100)" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="rainfall_24h" name="24h Rainfall (mm)" fill="#06B6D4" radius={[4, 4, 0, 0]} />
                <Bar dataKey="soil_moisture" name="Soil Moisture (%)" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              </BarChart>
            ) : (
              <AreaChart data={trends} margin={{ top: 10, right: 10, left: -20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="date" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '11px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', color: '#94A3B8' }} />
                <Area type="monotone" dataKey="avg_risk" name="Avg Regional Risk" stroke="#EF4444" fill="#EF4444" fillOpacity={0.2} />
                <Area type="monotone" dataKey="avg_rainfall" name="Avg 24h Rain" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.2} />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Evaluations Log */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
            <History className="w-4 h-4 text-blue-400" /> Recent Prediction Evaluations Log
          </h3>
          <span className="text-[11px] font-mono text-slate-400">Total Logged: {riskLogs.length}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300 font-mono">
            <thead className="bg-slate-950/80 text-[11px] font-bold uppercase tracking-wider text-slate-400 font-sans border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Location</th>
                <th className="py-2.5 px-3">Score</th>
                <th className="py-2.5 px-3">Classification</th>
                <th className="py-2.5 px-3">Confidence</th>
                <th className="py-2.5 px-3">Engine</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {riskLogs.slice(0, 12).map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/40 transition">
                  <td className="py-2.5 px-3 text-slate-400">{new Date(log.timestamp).toLocaleString('en-IN')}</td>
                  <td className="py-2.5 px-3 font-sans font-semibold text-slate-100">{log.location_name || 'Northeast Region'}</td>
                  <td className="py-2.5 px-3 font-bold text-slate-200">{log.risk_score}/100</td>
                  <td className="py-2.5 px-3 font-sans font-medium">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.risk_level === 'CRITICAL'
                          ? 'bg-red-500/20 text-red-400'
                          : log.risk_level === 'HIGH'
                          ? 'bg-orange-500/20 text-orange-400'
                          : log.risk_level === 'MODERATE'
                          ? 'bg-yellow-500/20 text-yellow-300'
                          : 'bg-emerald-500/20 text-emerald-400'
                      }`}
                    >
                      {log.risk_level}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-400">
                    {log.confidence ? `${(log.confidence * 100).toFixed(0)}%` : '92%'}
                  </td>
                  <td className="py-2.5 px-3 text-slate-500 font-sans text-[11px]">
                    {log.model_type || 'hybrid_ml'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
