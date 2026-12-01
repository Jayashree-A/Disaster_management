import React, { useState, useEffect } from 'react';
import {
  Map as MapIcon,
  Filter,
  Compass,
  CloudRain,
  Mountain,
  AlertTriangle,
  X,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { Location, RiskLevel } from '../types';
import { LandslideMap } from '../components/map/LandslideMap';
import { RiskBadge } from '../components/common/RiskBadge';

interface LiveMapPageProps {
  locations: Location[];
  onRefresh: () => void;
  isRefreshing?: boolean;
  onViewLocationDetail?: (loc: Location) => void;
  selectedLocationId?: number | null;
  onSelectStation?: (loc: Location | null) => void;
}

export const LiveMapPage: React.FC<LiveMapPageProps> = ({
  locations,
  onRefresh,
  isRefreshing = false,
  onViewLocationDetail,
  selectedLocationId,
  onSelectStation,
}) => {
  const [selectedStation, setSelectedStation] = useState<Location | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [stateFilter, setStateFilter] = useState<string>('ALL');

  useEffect(() => {
    if (selectedLocationId) {
      const match = locations.find((l) => l.id === selectedLocationId);
      if (match) {
        setSelectedStation(match);
      }
    }
  }, [selectedLocationId, locations]);

  const handleSelectStation = (loc: Location | null) => {
    setSelectedStation(loc);
    if (onSelectStation) {
      onSelectStation(loc);
    }
  };

  const states = ['ALL', ...Array.from(new Set(locations.map((l) => l.state)))];

  const filtered = locations.filter((loc) => {
    const matchesSearch =
      loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.state.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesState = stateFilter === 'ALL' || loc.state === stateFilter;
    return matchesSearch && matchesState;
  });

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Page Title & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-100 flex items-center gap-3">
            <MapIcon className="w-6 h-6 text-blue-400" /> Geospatial Landslide Hazard Map
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Interactive GIS monitoring across 8 Northeast Indian states &bull; Sensor stations & Geological terrain observation
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-blue-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh Telemetry
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-3 bg-slate-900/60 p-3.5 rounded-2xl border border-slate-800">
        <div className="flex-1 min-w-[200px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search city, town, or mountain pass..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider text-[11px]">State:</span>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          >
            {states.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="text-xs text-slate-400 ml-auto font-mono">
          Showing <span className="font-bold text-slate-200">{filtered.length}</span> of {locations.length} Stations
        </div>
      </div>

      {/* Map + Inspector Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <LandslideMap
            locations={filtered}
            onSelectLocation={handleSelectStation}
            selectedLocationId={selectedStation?.id}
            height="620px"
          />
        </div>

        {/* Selected Station Inspector Drawer */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 flex flex-col justify-between">
          {selectedStation ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-100">{selectedStation.name}</h3>
                  <p className="text-xs text-slate-400">{selectedStation.state} &bull; {selectedStation.district || 'Hill Zone'}</p>
                </div>
                <button
                  onClick={() => handleSelectStation(null)}
                  className="p-1 text-slate-400 hover:text-white rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Current Hazard Status
                </span>
                <RiskBadge
                  level={selectedStation.latest_risk_level}
                  score={selectedStation.latest_risk_score}
                  size="lg"
                />
              </div>

              <div className="space-y-2.5 pt-2 border-t border-slate-800 text-xs">
                <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950/60 border border-slate-800/80">
                  <span className="flex items-center gap-2 text-slate-400">
                    <CloudRain className="w-4 h-4 text-blue-400" /> 24h Precipitation
                  </span>
                  <span className="font-bold text-slate-200 font-mono">
                    {selectedStation.latest_rainfall_24h} mm
                  </span>
                </div>

                <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950/60 border border-slate-800/80">
                  <span className="flex items-center gap-2 text-slate-400">
                    <Mountain className="w-4 h-4 text-amber-400" /> Terrain Slope
                  </span>
                  <span className="font-bold text-slate-200 font-mono">
                    {selectedStation.slope}° inclination
                  </span>
                </div>

                <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950/60 border border-slate-800/80">
                  <span className="flex items-center gap-2 text-slate-400">
                    <Compass className="w-4 h-4 text-emerald-400" /> Elevation
                  </span>
                  <span className="font-bold text-slate-200 font-mono">
                    {selectedStation.elevation} m MSL
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950/40 border border-slate-800 text-[11px] text-slate-400 font-mono space-y-1">
                  <p>GPS: {selectedStation.latitude.toFixed(4)}° N, {selectedStation.longitude.toFixed(4)}° E</p>
                  <p className="text-[10px] text-slate-500 font-sans">Data Source: {selectedStation.data_source}</p>
                </div>
              </div>

              {onViewLocationDetail && (
                <button
                  onClick={() => onViewLocationDetail(selectedStation)}
                  className="w-full mt-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/30 flex items-center justify-center gap-1.5 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open Detailed Analysis
                </button>
              )}
            </div>
          ) : (
            <div className="py-20 text-center text-xs text-slate-500 flex flex-col items-center gap-3">
              <Compass className="w-10 h-10 text-slate-700 animate-spin" style={{ animationDuration: '20s' }} />
              <p>Click on any marker on the map to inspect its real-time telemetry and hazard triggers.</p>
            </div>
          )}

          <div className="pt-4 border-t border-slate-800/80 text-[11px] text-slate-500">
            Northeast India regional disaster management map grounded in OpenStreetMap & Geological thresholds.
          </div>
        </div>
      </div>
    </div>
  );
};
