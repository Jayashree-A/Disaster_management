import React from 'react';
import {
  MapPin,
  AlertTriangle,
  Flame,
  ShieldCheck,
  CloudRain,
  Activity,
  ArrowUpRight,
  TrendingUp,
  Map as MapIcon,
  BellRing,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import {
  AnalyticsOverview,
  RiskDistributionItem,
  TrendDataPoint,
  LocationComparisonItem,
  Location,
  Alert,
} from '../types';
import { StatCard } from '../components/common/StatCard';
import { RiskBadge } from '../components/common/RiskBadge';
import { LandslideMap } from '../components/map/LandslideMap';

interface OverviewPageProps {
  overview: AnalyticsOverview | null;
  distribution: RiskDistributionItem[];
  trends: TrendDataPoint[];
  comparison: LocationComparisonItem[];
  locations: Location[];
  alerts: Alert[];
  onNavigateToMap: () => void;
  onNavigateToAlerts: () => void;
  onSelectLocation: (loc: Location) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  overview,
  distribution,
  trends,
  comparison,
  locations,
  alerts,
  onNavigateToMap,
  onNavigateToAlerts,
  onSelectLocation,
}) => {
  const topRisks = [...locations]
    .sort((a, b) => b.latest_risk_score - a.latest_risk_score)
    .slice(0, 5);

  const activeAlerts = alerts.filter((a) => a.status === 'active').slice(0, 4);

  // Dynamically compute KPI values to ensure accuracy and never display hardcoded zeroes
  const totalLocations = overview?.total_locations || locations.length;
  const criticalCount =
    overview?.critical_locations ??
    locations.filter((l) => (l.latest_risk_level || '').toUpperCase() === 'CRITICAL').length;
  const highCount =
    overview?.high_risk_locations ??
    locations.filter((l) => (l.latest_risk_level || '').toUpperCase() === 'HIGH').length;
  const activeAlertsCount =
    overview?.active_alerts ?? alerts.filter((a) => a.status === 'active').length;
  const avgRisk =
    overview?.avg_risk_score ??
    (locations.length
      ? Math.round(locations.reduce((acc, l) => acc + (l.latest_risk_score || 0), 0) / locations.length)
      : 0);
  const maxRain =
    overview?.max_rainfall_24h ??
    (locations.length ? Math.max(...locations.map((l) => l.latest_rainfall_24h || 0)) : 0);
  const maxRainLoc =
    overview?.max_rainfall_location ||
    locations.find((l) => (l.latest_rainfall_24h || 0) === maxRain)?.name ||
    'Cherrapunji';

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Title & Status Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-100 flex items-center gap-3">
            Landslide Early Warning &amp; Hazard Command Center
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Northeast India Disaster Management Monitoring Network &bull; Geological &amp; Meteorological Telemetry
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            DEMO MODE — SIMULATED DATA (GSI Prototype Risk Engine)
          </span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <StatCard
          title="Monitored Stations"
          value={totalLocations}
          subtitle="NER States Network"
          icon={MapPin}
          variant="default"
        />
        <StatCard
          title="Critical Zones"
          value={criticalCount}
          subtitle="Immediate Hazard (≥75)"
          icon={Flame}
          variant="critical"
          trend="Score ≥ 75 critical"
        />
        <StatCard
          title="High Risk Zones"
          value={highCount}
          subtitle="High Hazard (50-74)"
          icon={AlertTriangle}
          variant="high"
        />
        <StatCard
          title="Active Alerts"
          value={activeAlertsCount}
          subtitle="Unresolved Warnings"
          icon={BellRing}
          variant={activeAlertsCount > 0 ? 'critical' : 'default'}
        />
        <StatCard
          title="Regional Avg Risk"
          value={`${avgRisk}/100`}
          subtitle="Composite Index"
          icon={Activity}
          variant={avgRisk >= 50 ? 'high' : 'moderate'}
        />
        <StatCard
          title="Peak 24h Rain"
          value={`${maxRain} mm`}
          subtitle={maxRainLoc}
          icon={CloudRain}
          variant="default"
        />
      </div>

      {/* Interactive Map Preview & High Risk Stations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapIcon className="w-4 h-4 text-blue-400" />
              <h2 className="text-base font-bold text-slate-100 uppercase tracking-wider text-xs">
                Live Northeast India Risk Map Preview
              </h2>
            </div>
            <button
              onClick={onNavigateToMap}
              className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1 transition"
            >
              Full Interactive Map <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <LandslideMap
            locations={locations}
            onSelectLocation={onSelectLocation}
            height="420px"
          />
        </div>

        {/* Highest Risk Stations Table */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Flame className="w-4 h-4 text-red-400" /> Highest Hazard Stations
              </h3>
              <span className="text-[11px] text-slate-400 font-mono">Live Ranking</span>
            </div>

            <div className="divide-y divide-slate-800/80 mt-3 space-y-1">
              {topRisks.map((loc, idx) => (
                <div
                  key={loc.id}
                  onClick={() => onSelectLocation(loc)}
                  className="py-2.5 flex items-center justify-between hover:bg-slate-800/50 px-2 rounded-xl cursor-pointer transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-400 font-mono w-4">#{idx + 1}</span>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-200">{loc.name}</h4>
                      <p className="text-[11px] text-slate-400">{loc.state} &bull; {loc.slope}° slope</p>
                    </div>
                  </div>
                  <RiskBadge level={loc.latest_risk_level} score={loc.latest_risk_score} size="sm" />
                </div>
              ))}
            </div>
          </div>

          {/* Quick Active Alerts Banner */}
          <div className="mt-4 pt-4 border-t border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400">
                Latest Warning Feed
              </span>
              <button
                onClick={onNavigateToAlerts}
                className="text-[11px] text-red-400 hover:underline font-semibold"
              >
                View all ({alerts.length})
              </button>
            </div>
            {activeAlerts.length > 0 ? (
              <div className="p-3 rounded-xl bg-red-950/40 border border-red-900/40 text-xs">
                <p className="font-semibold text-red-300 truncate">
                  {activeAlerts[0].alert_level}: {activeAlerts[0].location_name}
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5 line-clamp-2">
                  {activeAlerts[0].message}
                </p>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No critical alerts currently triggered.</p>
            )}
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Risk Trend Chart */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-400" /> 7-Day Regional Risk & Precipitation Trends
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Moving average composite geotechnical risk vs 24h precipitation
              </p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends}>
                <defs>
                  <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="rainGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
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
                <Area
                  type="monotone"
                  dataKey="avg_risk"
                  name="Avg Risk Score (0-100)"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#riskGradient)"
                />
                <Area
                  type="monotone"
                  dataKey="avg_rainfall"
                  name="Precipitation (mm)"
                  stroke="#06B6D4"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#rainGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Distribution Breakdown */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Activity className="w-4 h-4 text-purple-400" /> Monitored Stations by Risk Category
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Distribution across official early warning hazard levels
              </p>
            </div>
          </div>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="count"
                  nameKey="category"
                >
                  {distribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '11px',
                  }}
                  formatter={(value: any, name: any) => [`${value} Stations`, `${name}`]}
                />
                <Legend wrapperStyle={{ fontSize: '11px', color: '#94A3B8' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
