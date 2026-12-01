import React, { useState } from 'react';
import {
  MapPin,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Eye,
  ArrowUpDown,
  Mountain,
  CloudRain,
  Compass,
  X,
  AlertTriangle,
  History,
  CheckCircle,
} from 'lucide-react';
import { Location, LocationDetail, RiskLevel } from '../types';
import { RiskBadge } from '../components/common/RiskBadge';
import { Modal } from '../components/common/Modal';

interface LocationsPageProps {
  locations: Location[];
  onAddLocation: (loc: Partial<Location>) => Promise<void>;
  onEditLocation: (id: number, loc: Partial<Location>) => Promise<void>;
  onDeleteLocation: (id: number) => Promise<void>;
  onFetchLocationDetail: (id: number) => Promise<LocationDetail>;
}

export const LocationsPage: React.FC<LocationsPageProps> = ({
  locations,
  onAddLocation,
  onEditLocation,
  onDeleteLocation,
  onFetchLocationDetail,
}) => {
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'risk' | 'name' | 'rain'>('risk');
  const [sortAsc, setSortAsc] = useState(false);

  // Modals & Panels
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingLoc, setEditingLoc] = useState<Location | null>(null);
  const [deletingLoc, setDeletingLoc] = useState<Location | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<LocationDetail | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  // Add/Edit Form State
  const [formData, setFormData] = useState({
    name: '',
    state: 'Assam',
    district: '',
    latitude: 26.1445,
    longitude: 91.7362,
    elevation: 850,
    slope: 30,
  });

  const states = ['ALL', ...Array.from(new Set(locations.map((l) => l.state)))];

  const handleOpenDetail = async (id: number) => {
    setIsLoadingDetail(true);
    try {
      const detail = await onFetchLocationDetail(id);
      setSelectedDetail(detail);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleSaveAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAddLocation(formData);
    setShowAddModal(false);
    setFormData({
      name: '',
      state: 'Assam',
      district: '',
      latitude: 26.1445,
      longitude: 91.7362,
      elevation: 850,
      slope: 30,
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLoc) return;
    await onEditLocation(editingLoc.id, formData);
    setEditingLoc(null);
  };

  const openEditModal = (loc: Location) => {
    setEditingLoc(loc);
    setFormData({
      name: loc.name,
      state: loc.state,
      district: loc.district || '',
      latitude: loc.latitude,
      longitude: loc.longitude,
      elevation: loc.elevation || 850,
      slope: loc.slope || 30,
    });
  };

  const filtered = locations
    .filter((loc) => {
      const matchesSearch =
        loc.name.toLowerCase().includes(search.toLowerCase()) ||
        loc.state.toLowerCase().includes(search.toLowerCase());
      const matchesState = stateFilter === 'ALL' || loc.state === stateFilter;
      const matchesLevel =
        levelFilter === 'ALL' || (loc.latest_risk_level || 'LOW').toUpperCase() === levelFilter;
      return matchesSearch && matchesState && matchesLevel;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'risk') comparison = b.latest_risk_score - a.latest_risk_score;
      else if (sortBy === 'name') comparison = a.name.localeCompare(b.name);
      else if (sortBy === 'rain') comparison = b.latest_rainfall_24h - a.latest_rainfall_24h;
      return sortAsc ? -comparison : comparison;
    });

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Title & Add Station Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-100 flex items-center gap-3">
            <MapPin className="w-6 h-6 text-blue-400" /> Monitored Stations Directory
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Northeast India Hill Slopes, Telemetry Stations & Geological Registry
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs tracking-wide shadow-lg shadow-blue-600/30 transition"
        >
          <Plus className="w-4 h-4" /> Add Monitoring Station
        </button>
      </div>

      {/* Filter / Search Toolbar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search stations or states..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">State:</span>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          >
            {states.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Hazard:</span>
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Categories</option>
            <option value="CRITICAL">Critical (≥75)</option>
            <option value="HIGH">High (50-74)</option>
            <option value="MODERATE">Moderate (25-49)</option>
            <option value="LOW">Low (0-24)</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="risk">Risk Score</option>
            <option value="rain">24h Rainfall</option>
            <option value="name">Station Name</option>
          </select>
          <button
            onClick={() => setSortAsc(!sortAsc)}
            className="p-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-400 hover:text-white"
            title="Toggle sort direction"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Stations Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Station / Location</th>
                <th className="py-3 px-4">State & Region</th>
                <th className="py-3 px-4">Terrain Slope</th>
                <th className="py-3 px-4">24h Rain</th>
                <th className="py-3 px-4">Geological Risk</th>
                <th className="py-3 px-4">Telemetry Source</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 font-mono">
              {filtered.map((loc) => (
                <tr key={loc.id} className="hover:bg-slate-800/40 transition">
                  <td className="py-3 px-4 font-sans font-semibold text-slate-100 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    <span>{loc.name}</span>
                  </td>
                  <td className="py-3 px-4 font-sans text-slate-300">
                    {loc.state} {loc.district ? `(${loc.district})` : ''}
                  </td>
                  <td className="py-3 px-4 text-slate-300">
                    {loc.slope}° inclination
                  </td>
                  <td className="py-3 px-4 text-slate-300">
                    <span className="font-semibold">{loc.latest_rainfall_24h} mm</span>
                  </td>
                  <td className="py-3 px-4">
                    <RiskBadge level={loc.latest_risk_level} score={loc.latest_risk_score} size="sm" />
                  </td>
                  <td className="py-3 px-4 text-[11px] text-slate-400 font-sans">
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700">
                      {loc.data_source}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1 font-sans">
                      <button
                        onClick={() => handleOpenDetail(loc.id)}
                        className="p-1.5 text-blue-400 hover:text-blue-300 hover:bg-slate-800 rounded-lg transition"
                        title="View Station Profile"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openEditModal(loc)}
                        className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition"
                        title="Edit Station"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeletingLoc(loc)}
                        className="p-1.5 text-red-400 hover:text-red-300 hover:bg-slate-800 rounded-lg transition"
                        title="Delete Station"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Location Modal */}
      <Modal
        isOpen={showAddModal || editingLoc !== null}
        onClose={() => {
          setShowAddModal(false);
          setEditingLoc(null);
        }}
        title={editingLoc ? `Edit Station: ${editingLoc.name}` : 'Register New Landslide Monitoring Station'}
      >
        <form onSubmit={editingLoc ? handleSaveEdit : handleSaveAdd} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Station / Site Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Aizawl South Ridge"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Northeast State</label>
              <select
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none focus:border-blue-500"
              >
                {[
                  'Assam',
                  'Arunachal Pradesh',
                  'Meghalaya',
                  'Manipur',
                  'Mizoram',
                  'Nagaland',
                  'Tripura',
                  'Sikkim',
                ].map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">District</label>
              <input
                type="text"
                value={formData.district}
                onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                placeholder="e.g. East Khasi Hills"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 font-mono">
            <div>
              <label className="block text-slate-300 font-semibold mb-1 font-sans">Latitude (°N)</label>
              <input
                type="number"
                step="0.0001"
                required
                value={formData.latitude}
                onChange={(e) => setFormData({ ...formData, latitude: parseFloat(e.target.value) || 0 })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1 font-sans">Longitude (°E)</label>
              <input
                type="number"
                step="0.0001"
                required
                value={formData.longitude}
                onChange={(e) => setFormData({ ...formData, longitude: parseFloat(e.target.value) || 0 })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 font-mono">
            <div>
              <label className="block text-slate-300 font-semibold mb-1 font-sans">Elevation (meters MSL)</label>
              <input
                type="number"
                value={formData.elevation}
                onChange={(e) => setFormData({ ...formData, elevation: parseFloat(e.target.value) || 0 })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1 font-sans">Terrain Slope (degrees)</label>
              <input
                type="number"
                value={formData.slope}
                onChange={(e) => setFormData({ ...formData, slope: parseFloat(e.target.value) || 0 })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => {
                setShowAddModal(false);
                setEditingLoc(null);
              }}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold transition"
            >
              {editingLoc ? 'Save Changes' : 'Register Station'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deletingLoc !== null}
        onClose={() => setDeletingLoc(null)}
        title="Confirm Station Deletion"
        maxWidth="sm"
      >
        <div className="space-y-4 text-xs text-slate-300">
          <p>
            Are you sure you want to delete <span className="font-bold text-white">'{deletingLoc?.name}'</span>?
          </p>
          <p className="text-[11px] text-red-400 bg-red-950/40 p-2.5 rounded-xl border border-red-900/50">
            This will permanently remove the station, its telemetry sensor logs, and its alert records.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setDeletingLoc(null)}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            >
              Cancel
            </button>
            <button
              onClick={async () => {
                if (deletingLoc) {
                  await onDeleteLocation(deletingLoc.id);
                  setDeletingLoc(null);
                }
              }}
              className="px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold transition"
            >
              Confirm Delete
            </button>
          </div>
        </div>
      </Modal>

      {/* Location Detail Drawer Modal */}
      <Modal
        isOpen={selectedDetail !== null}
        onClose={() => setSelectedDetail(null)}
        title={selectedDetail ? `Station Profile: ${selectedDetail.name}` : ''}
        maxWidth="2xl"
      >
        {selectedDetail && (
          <div className="space-y-6 text-xs">
            {/* Header Status */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/80 border border-slate-800">
              <div>
                <p className="text-slate-400">{selectedDetail.state} &bull; District: {selectedDetail.district || 'N/A'}</p>
                <p className="font-mono text-slate-500 text-[11px] mt-0.5">
                  GPS: {selectedDetail.latitude}° N, {selectedDetail.longitude}° E | Elevation: {selectedDetail.elevation}m
                </p>
              </div>
              <RiskBadge
                level={selectedDetail.latest_risk?.risk_level || selectedDetail.latest_risk_level}
                score={selectedDetail.latest_risk?.risk_score || selectedDetail.latest_risk_score}
                size="lg"
              />
            </div>

            {/* Environmental Readings Grid */}
            <div>
              <h4 className="font-bold text-slate-300 uppercase tracking-wider text-[11px] mb-2.5">
                Latest Telemetry Readings
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-sans">24h Rainfall</span>
                  <span className="text-base font-bold text-blue-400">{selectedDetail.latest_environmental?.rainfall_24h || 0} mm</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-sans">7d Cumulative</span>
                  <span className="text-base font-bold text-cyan-400">{selectedDetail.latest_environmental?.rainfall_7d || 0} mm</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-sans">Soil Moisture</span>
                  <span className="text-base font-bold text-amber-400">{selectedDetail.latest_environmental?.soil_moisture || 0}%</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-sans">Slope Angle</span>
                  <span className="text-base font-bold text-emerald-400">{selectedDetail.slope}°</span>
                </div>
              </div>
            </div>

            {/* Risk History Timeline */}
            <div>
              <h4 className="font-bold text-slate-300 uppercase tracking-wider text-[11px] mb-2.5">
                Evaluation History Log ({selectedDetail.risk_history.length})
              </h4>
              <div className="space-y-1.5 max-h-40 overflow-y-auto font-mono text-[11px]">
                {selectedDetail.risk_history.map((rh: any) => (
                  <div key={rh.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-950/40 border border-slate-800/80">
                    <span className="text-slate-400">{new Date(rh.timestamp).toLocaleString('en-IN')}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-300 font-bold">{rh.risk_score}/100</span>
                      <RiskBadge level={rh.risk_level} size="sm" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
