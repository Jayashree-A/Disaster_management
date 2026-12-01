import React, { useState } from 'react';
import {
  BellRing,
  AlertTriangle,
  Flame,
  CheckCircle,
  Clock,
  Filter,
  Check,
  ShieldCheck,
  Eye,
  RefreshCw,
} from 'lucide-react';
import { Alert, RiskLevel } from '../types';
import { RiskBadge } from '../components/common/RiskBadge';
import { Modal } from '../components/common/Modal';

interface AlertsPageProps {
  alerts: Alert[];
  onAcknowledgeAlert: (id: number) => Promise<void>;
  onResolveAlert: (id: number) => Promise<void>;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

export const AlertsPage: React.FC<AlertsPageProps> = ({
  alerts,
  onAcknowledgeAlert,
  onResolveAlert,
  onRefresh,
  isRefreshing = false,
}) => {
  const [activeTab, setActiveTab] = useState<'active' | 'acknowledged' | 'resolved' | 'all'>('active');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);

  const filteredAlerts = alerts.filter((a) => {
    const matchesTab = activeTab === 'all' || a.status === activeTab;
    const matchesSeverity = severityFilter === 'ALL' || a.alert_level === severityFilter;
    return matchesTab && matchesSeverity;
  });

  const activeCount = alerts.filter((a) => a.status === 'active').length;
  const ackCount = alerts.filter((a) => a.status === 'acknowledged').length;
  const resolvedCount = alerts.filter((a) => a.status === 'resolved').length;

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-100 flex items-center gap-3">
            <BellRing className="w-6 h-6 text-red-400" /> Disaster Alerts &amp; Early Warning Center
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Real-time incident management, escalation triggers, and operational response workflows
          </p>
        </div>

        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-blue-400 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh Alerts
        </button>
      </div>

      {/* Tabs & Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-2">
          {(
            [
              { id: 'active', label: 'Active Alerts', count: activeCount },
              { id: 'acknowledged', label: 'Acknowledged', count: ackCount },
              { id: 'resolved', label: 'Resolved', count: resolvedCount },
              { id: 'all', label: 'All Warnings', count: alerts.length },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
                activeTab === t.id
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                  : 'bg-slate-950/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>{t.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  activeTab === t.id ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {t.count}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider text-[11px]">Severity:</span>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MODERATE">Moderate</option>
          </select>
        </div>
      </div>

      {/* Alerts Grid */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <div className="py-20 text-center rounded-2xl border border-slate-800 bg-slate-900/40 text-slate-400 text-xs flex flex-col items-center gap-3">
            <ShieldCheck className="w-12 h-12 text-emerald-500/60" />
            <p className="font-semibold text-slate-300">No alerts matching this filter.</p>
            <p className="text-[11px] text-slate-500">The regional monitoring grid reports all environmental factors within stable bounds.</p>
          </div>
        ) : (
          filteredAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-5 rounded-2xl border transition-all ${
                alert.status === 'active'
                  ? 'bg-red-950/20 border-red-900/60 hover:border-red-600/60 shadow-lg shadow-red-950/20'
                  : alert.status === 'acknowledged'
                  ? 'bg-amber-950/20 border-amber-900/50 hover:border-amber-700/60'
                  : 'bg-slate-900/40 border-slate-800 opacity-75'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <RiskBadge level={alert.alert_level} size="sm" />
                    <h3 className="font-bold text-sm text-slate-100">{alert.location_name || 'Northeast Region Station'}</h3>
                    <span className="text-[10px] text-slate-400 font-mono">
                      #{alert.id} &bull; {new Date(alert.timestamp).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed font-sans">{alert.message}</p>
                  {alert.triggering_factors && (
                    <p className="text-[11px] text-slate-400 font-mono mt-1">
                      Triggers: {alert.triggering_factors}
                    </p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 font-sans text-xs">
                  {alert.status === 'active' && (
                    <button
                      onClick={() => onAcknowledgeAlert(alert.id)}
                      className="px-3 py-1.5 rounded-xl bg-amber-600/30 hover:bg-amber-600/50 text-amber-200 border border-amber-500/40 font-semibold flex items-center gap-1.5 transition"
                    >
                      <Check className="w-3.5 h-3.5" /> Acknowledge
                    </button>
                  )}
                  {alert.status !== 'resolved' && (
                    <button
                      onClick={() => onResolveAlert(alert.id)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-200 border border-emerald-500/40 font-semibold flex items-center gap-1.5 transition"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Mark Resolved
                    </button>
                  )}
                  <button
                    onClick={() => setSelectedAlert(alert)}
                    className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
                    title="View Alert Details"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Alert Details Modal */}
      <Modal
        isOpen={selectedAlert !== null}
        onClose={() => setSelectedAlert(null)}
        title={selectedAlert ? `Incident Alert #${selectedAlert.id} Detail` : ''}
        maxWidth="lg"
      >
        {selectedAlert && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <div>
                <p className="font-bold text-slate-200">{selectedAlert.location_name}</p>
                <p className="text-[11px] text-slate-400">Timestamp: {new Date(selectedAlert.timestamp).toLocaleString('en-IN')}</p>
              </div>
              <RiskBadge level={selectedAlert.alert_level} size="md" />
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Disaster Advisory</span>
              <p className="text-slate-200">{selectedAlert.message}</p>
            </div>

            {selectedAlert.triggering_factors && (
              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1 font-mono text-[11px]">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-sans">Triggering Telemetry</span>
                <p className="text-slate-300">{selectedAlert.triggering_factors}</p>
              </div>
            )}

            <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800 text-[11px] text-slate-400 space-y-1 font-mono">
              <p>Current Status: <span className="uppercase font-bold text-slate-200">{selectedAlert.status}</span></p>
              {selectedAlert.acknowledged_at && (
                <p>Acknowledged At: {new Date(selectedAlert.acknowledged_at).toLocaleString('en-IN')}</p>
              )}
              {selectedAlert.resolved_at && (
                <p>Resolved At: {new Date(selectedAlert.resolved_at).toLocaleString('en-IN')}</p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
