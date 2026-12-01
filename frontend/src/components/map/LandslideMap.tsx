import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import { Location, RiskLevel } from '../../types';
import { RiskBadge } from '../common/RiskBadge';
import { CloudRain, Mountain, Eye, Compass, Layers } from 'lucide-react';

interface LandslideMapProps {
  locations: Location[];
  onSelectLocation?: (location: Location) => void;
  selectedLocationId?: number;
  height?: string;
}

// Center of Northeast India (covering Assam, Meghalaya, Arunachal, Mizoram, Nagaland, Manipur, Tripura, Sikkim)
const NER_CENTER: [number, number] = [25.8, 92.8];

// Leaflet DivIcon generator with high-contrast colored markers & radar pulse for critical zones
const createCustomIcon = (level: RiskLevel | string, isSelected: boolean) => {
  const norm = (level || 'LOW').toUpperCase();
  let color = '#22C55E';
  let pulse = false;

  if (norm === 'CRITICAL') {
    color = '#EF4444';
    pulse = true;
  } else if (norm === 'HIGH') {
    color = '#F97316';
  } else if (norm === 'MODERATE') {
    color = '#EAB308';
  }

  const borderClass = isSelected
    ? 'border-3 border-white scale-125 ring-4 ring-blue-500/60 ring-offset-2 ring-offset-slate-950'
    : 'border-2 border-slate-950 shadow-md';

  const html = `
    <div class="relative flex items-center justify-center cursor-pointer select-none" style="width: 28px; height: 28px;">
      ${
        pulse
          ? `<div class="absolute inset-0 rounded-full animate-ping opacity-75" style="background-color: ${color};"></div>`
          : ''
      }
      <div class="relative w-6 h-6 rounded-full flex items-center justify-center transition-transform hover:scale-110 ${borderClass}" style="background-color: ${color};">
        <div class="w-2 h-2 rounded-full bg-white opacity-95"></div>
      </div>
    </div>
  `;

  return L.divIcon({
    className: 'custom-leaflet-pin',
    html,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
};

// Component to dynamically pan and zoom when a station is selected
function MapController({ selectedLoc }: { selectedLoc: Location | undefined }) {
  const map = useMap();
  useEffect(() => {
    if (selectedLoc) {
      map.flyTo([selectedLoc.latitude, selectedLoc.longitude], 9, {
        duration: 1.2,
      });
    }
  }, [selectedLoc, map]);
  return null;
}

export const LandslideMap: React.FC<LandslideMapProps> = ({
  locations,
  onSelectLocation,
  selectedLocationId,
  height = '500px',
}) => {
  const [filterLevel, setFilterLevel] = useState<string>('ALL');

  const filteredLocations = locations.filter((loc) => {
    if (filterLevel === 'ALL') return true;
    return (loc.latest_risk_level || 'LOW').toUpperCase() === filterLevel;
  });

  const selectedLoc = locations.find((l) => l.id === selectedLocationId);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-950 w-full">
      {/* Top Left: Hazard Level Filter Buttons - spaced cleanly away from any zoom controls */}
      <div className="absolute top-3 left-3 z-[1000] flex flex-wrap items-center gap-1.5 bg-slate-900/95 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-700/80 shadow-xl">
        <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider mr-1">
          <Layers className="w-3.5 h-3.5 text-blue-400" /> Filter:
        </span>
        {(['ALL', 'CRITICAL', 'HIGH', 'MODERATE', 'LOW'] as const).map((lvl) => {
          const isActive = filterLevel === lvl;
          let badgeColor = 'bg-slate-800 text-slate-300 hover:bg-slate-700';
          if (isActive) {
            if (lvl === 'CRITICAL') badgeColor = 'bg-red-600 text-white shadow-md shadow-red-600/40';
            else if (lvl === 'HIGH') badgeColor = 'bg-orange-600 text-white shadow-md shadow-orange-600/40';
            else if (lvl === 'MODERATE') badgeColor = 'bg-amber-500 text-slate-950 font-bold shadow-md';
            else if (lvl === 'LOW') badgeColor = 'bg-emerald-600 text-white shadow-md';
            else badgeColor = 'bg-blue-600 text-white shadow-md shadow-blue-600/40';
          }
          return (
            <button
              key={lvl}
              onClick={() => setFilterLevel(lvl)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${badgeColor}`}
            >
              {lvl}
            </button>
          );
        })}
      </div>

      {/* Top Right: Station Count Badge */}
      <div className="absolute top-3 right-3 z-[1000] hidden sm:flex items-center gap-2 bg-slate-900/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700/80 shadow-lg text-[11px] text-slate-300 font-mono">
        <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
        <span>{filteredLocations.length} Stations Active</span>
      </div>

      {/* Leaflet Map - Using Keyless Public OpenStreetMap tiles */}
      <div style={{ height }} className="w-full min-h-[420px]">
        <MapContainer
          center={NER_CENTER}
          zoom={7}
          minZoom={5}
          maxZoom={18}
          zoomControl={false} // Disable default top-left zoom control to eliminate overlapping
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%', backgroundColor: '#0f172a' }}
        >
          {/* Zoom control moved to bottom-right to prevent overlap */}
          <ZoomControl position="bottomright" />

          {/* Keyless, reliable OpenStreetMap tile layer with required attribution */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />

          <MapController selectedLoc={selectedLoc} />

          {filteredLocations.map((loc) => {
            const isSelected = loc.id === selectedLocationId;
            return (
              <Marker
                key={loc.id}
                position={[loc.latitude, loc.longitude]}
                icon={createCustomIcon(loc.latest_risk_level, isSelected)}
                eventHandlers={{
                  click: () => onSelectLocation && onSelectLocation(loc),
                }}
              >
                <Popup className="dark-leaflet-popup">
                  <div className="p-1 min-w-[220px] text-slate-100 font-sans">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-700/80 pb-2 mb-2">
                      <div>
                        <h4 className="font-bold text-xs text-slate-100">{loc.name}</h4>
                        <p className="text-[10px] text-slate-400 font-medium">{loc.state} &bull; {loc.district || 'Northeast'}</p>
                      </div>
                      <RiskBadge level={loc.latest_risk_level} score={loc.latest_risk_score} size="sm" />
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-200 py-1 font-mono">
                      <div className="flex items-center gap-1.5">
                        <CloudRain className="w-3.5 h-3.5 text-blue-400" />
                        <span>{loc.latest_rainfall_24h} mm</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Mountain className="w-3.5 h-3.5 text-amber-400" />
                        <span>{loc.slope}° slope</span>
                      </div>
                      <div className="flex items-center gap-1.5 col-span-2 text-[10px] text-slate-400 font-sans">
                        <Compass className="w-3 h-3 text-slate-500" />
                        <span>{loc.latitude.toFixed(3)}° N, {loc.longitude.toFixed(3)}° E</span>
                      </div>
                    </div>

                    {onSelectLocation && (
                      <button
                        onClick={() => onSelectLocation(loc)}
                        className="mt-2.5 w-full py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition shadow"
                      >
                        <Eye className="w-3.5 h-3.5" /> Inspect Station Profile
                      </button>
                    )}
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      {/* Bottom Left Legend */}
      <div className="absolute bottom-3 left-3 z-[1000] flex flex-wrap items-center gap-2.5 bg-slate-900/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700/80 text-[11px] text-slate-300 shadow-xl">
        <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Hazard:</span>
        <div className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
          <span className="text-red-300 font-semibold">Critical (≥75)</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
          <span className="text-orange-300">High (50-74)</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span className="text-amber-300">Mod (25-49)</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          <span className="text-emerald-300">Low (0-24)</span>
        </div>
      </div>
    </div>
  );
};
