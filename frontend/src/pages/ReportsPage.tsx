import React, { useState } from 'react';
import {
  FileText,
  Plus,
  Download,
  Calendar,
  MapPin,
  Printer,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { ReportItem, Location } from '../types';
import { Modal } from '../components/common/Modal';

interface ReportsPageProps {
  reports: ReportItem[];
  locations: Location[];
  onGenerateReport: (payload: {
    title: string;
    location_id?: number | null;
    date_from?: string;
    date_to?: string;
    notes?: string;
  }) => Promise<void>;
  onExportCsv: () => void;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({
  reports,
  locations,
  onGenerateReport,
  onExportCsv,
}) => {
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(reports[0] || null);

  const [title, setTitle] = useState('Northeast India Monsoon Landslide Hazard Assessment');
  const [locationId, setLocationId] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState('2026-11-01');
  const [dateTo, setDateTo] = useState('2026-11-22');
  const [notes, setNotes] = useState('Routine disaster management observation and hazard summary report.');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onGenerateReport({
        title,
        location_id: locationId === 'all' ? null : parseInt(locationId, 10),
        date_from: dateFrom,
        date_to: dateTo,
        notes,
      });
      setShowGenerateModal(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-100 flex items-center gap-3">
            <FileText className="w-6 h-6 text-blue-400" /> Landslide Hazard &amp; Disaster Assessment Reports
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Official geotechnical incident dossiers, telemetry records, and executive early warning briefs
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onExportCsv}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition"
          >
            <Download className="w-4 h-4" /> Download Raw Data (CSV)
          </button>
          <button
            onClick={() => setShowGenerateModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs tracking-wide shadow-lg shadow-blue-600/30 transition"
          >
            <Plus className="w-4 h-4" /> Generate New Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Reports Index List */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Generated Reports ({reports.length})
            </h3>
            <span className="text-[11px] text-slate-400 font-mono">Dossier Archive</span>
          </div>

          <div className="space-y-2 max-h-[550px] overflow-y-auto">
            {reports.map((rep) => {
              const isSelected = selectedReport?.id === rep.id;
              return (
                <div
                  key={rep.id}
                  onClick={() => setSelectedReport(rep)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition text-left ${
                    isSelected
                      ? 'bg-blue-600/20 border-blue-500/50 shadow-md'
                      : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <p className="font-bold text-xs text-slate-100 line-clamp-1">{rep.title}</p>
                  <div className="flex items-center gap-2 mt-1.5 text-[11px] text-slate-400 font-mono">
                    <span>{rep.location_name}</span>
                    <span>&bull;</span>
                    <span>{new Date(rep.generated_at).toLocaleDateString('en-IN')}</span>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-[10px]">
                    <span className="px-2 py-0.5 rounded bg-red-500/20 text-red-400 font-semibold">
                      {rep.critical_alerts_count} Critical Alerts
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                      Avg Risk: {rep.avg_risk_score}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Report Preview Document */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-slate-900/80 p-8 space-y-6">
          {selectedReport ? (
            <div className="space-y-6">
              {/* Document Header */}
              <div className="flex items-start justify-between pb-4 border-b border-slate-800">
                <div>
                  <span className="text-[10px] font-bold tracking-widest text-blue-400 uppercase">
                    GOVERNMENT OF INDIA &bull; MINISTRY OF DEVELOPMENT OF NORTH EASTERN REGION
                  </span>
                  <h2 className="text-xl font-bold text-slate-100 mt-1">{selectedReport.title}</h2>
                  <p className="text-xs text-slate-400 mt-1 font-mono">
                    Target Station: <span className="text-slate-200 font-bold">{selectedReport.location_name}</span> &bull;
                    Period: {selectedReport.date_from || 'Nov 01, 2026'} to {selectedReport.date_to || 'Nov 22, 2026'}
                  </p>
                </div>
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
                  title="Print / Save as PDF"
                >
                  <Printer className="w-3.5 h-3.5" /> Print / PDF
                </button>
              </div>

              {/* Assessment Key Metrics */}
              <div className="grid grid-cols-3 gap-4 font-mono text-xs">
                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-sans block">Critical Warning Events</span>
                  <span className="text-2xl font-bold text-red-400 mt-1 block">
                    {selectedReport.critical_alerts_count}
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-sans block">High Hazard Conditions</span>
                  <span className="text-2xl font-bold text-orange-400 mt-1 block">
                    {selectedReport.high_risk_count}
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-sans block">Average Hazard Index</span>
                  <span className="text-2xl font-bold text-blue-400 mt-1 block">
                    {selectedReport.avg_risk_score} / 100
                  </span>
                </div>
              </div>

              {/* Executive Summary Narrative */}
              <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-2 text-xs">
                <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Executive Disaster Summary &amp; Recommendations
                </h4>
                <p className="text-slate-300 leading-relaxed font-sans text-xs">{selectedReport.summary_text}</p>
              </div>

              {/* Protocol Compliance & Signoff */}
              <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 text-[11px] text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-300">Generated on: {new Date(selectedReport.generated_at).toLocaleString('en-IN')}</p>
                  <p>Certified under Smart India Hackathon Disaster Protocol SIH26001</p>
                </div>
                <div className="font-mono text-blue-400 text-right">
                  <span>Authorized by: Automated EWS Engine</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-24 text-center text-xs text-slate-500">
              Select or generate a report to preview the official assessment brief.
            </div>
          )}
        </div>
      </div>

      {/* Generate Report Modal */}
      <Modal
        isOpen={showGenerateModal}
        onClose={() => setShowGenerateModal(false)}
        title="Generate Disaster Management Assessment Dossier"
      >
        <form onSubmit={handleGenerate} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Report Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Monitored Station</label>
              <select
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none focus:border-blue-500"
              >
                <option value="all">All Monitored Northeast Stations</option>
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id.toString()}>
                    {loc.name} ({loc.state})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Date Window</label>
              <div className="grid grid-cols-2 gap-2 font-mono">
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-2 py-1.5 text-slate-100 text-[11px]"
                />
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-2 py-1.5 text-slate-100 text-[11px]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Operational Observations &amp; Notes</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none focus:border-blue-500 font-sans"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setShowGenerateModal(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold transition disabled:opacity-50"
            >
              {isSubmitting ? 'Compiling Dossier...' : 'Generate Assessment Brief'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
