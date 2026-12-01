import React, { useState, useEffect, useRef } from 'react';
import {
  Bell,
  RefreshCw,
  Search,
  Radio,
  Clock,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  X,
} from 'lucide-react';
import { Alert, Location } from '../../types';
import { RiskBadge } from '../common/RiskBadge';

interface HeaderProps {
  onRefresh: () => void;
  isRefreshing?: boolean;
  activeAlerts: Alert[];
  locations: Location[];
  onSelectAlert?: (alert: Alert) => void;
  onSelectLocation?: (location: Location) => void;
  dataMode?: string;
  isBackendLive?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onRefresh,
  isRefreshing = false,
  activeAlerts,
  locations,
  onSelectAlert,
  onSelectLocation,
  dataMode = 'DEMO MODE — SIMULATED DATA',
  isBackendLive = false,
}) => {
  const [timeStr, setTimeStr] = useState<string>('');
  const [lastRefreshedAt, setLastRefreshedAt] = useState<string>('Just now');
  const [showAlertsDropdown, setShowAlertsDropdown] = useState<boolean>(false);
  const [searchVal, setSearchVal] = useState<string>('');
  const [showSearchDropdown, setShowSearchDropdown] = useState<boolean>(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleString('en-IN', {
          timeZone: 'Asia/Kolkata',
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Close search dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearchDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = searchVal.trim()
    ? locations.filter(
        (loc) =>
          loc.name.toLowerCase().includes(searchVal.toLowerCase()) ||
          loc.state.toLowerCase().includes(searchVal.toLowerCase()) ||
          (loc.district && loc.district.toLowerCase().includes(searchVal.toLowerCase()))
      )
    : [];

  const handleRefreshClick = () => {
    onRefresh();
    setLastRefreshedAt(new Date().toLocaleTimeString('en-IN'));
  };

  return (
    <header className="h-16 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Global Search Bar with Autocomplete Dropdown */}
      <div ref={searchRef} className="relative w-72 sm:w-88">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchVal}
          onChange={(e) => {
            setSearchVal(e.target.value);
            setShowSearchDropdown(true);
          }}
          onFocus={() => setShowSearchDropdown(true)}
          placeholder="Search station, city, or state..."
          className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-9 pr-8 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition font-sans"
        />
        {searchVal && (
          <button
            onClick={() => {
              setSearchVal('');
              setShowSearchDropdown(false);
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Search Results Dropdown */}
        {showSearchDropdown && searchVal.trim() && (
          <div className="absolute left-0 mt-2 w-full bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl p-2 z-50 max-h-72 overflow-y-auto">
            <div className="px-2 py-1 text-[10px] uppercase font-bold text-slate-400 tracking-wider border-b border-slate-800/80 mb-1">
              Matching Stations ({searchResults.length})
            </div>
            {searchResults.length === 0 ? (
              <p className="p-3 text-xs text-slate-400 text-center">No monitoring stations found matching "{searchVal}".</p>
            ) : (
              searchResults.map((loc) => (
                <div
                  key={loc.id}
                  onClick={() => {
                    if (onSelectLocation) onSelectLocation(loc);
                    setShowSearchDropdown(false);
                    setSearchVal('');
                  }}
                  className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-800/80 cursor-pointer transition text-xs"
                >
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-slate-200">{loc.name}</p>
                      <p className="text-[10px] text-slate-400">{loc.state} &bull; {loc.slope}° slope</p>
                    </div>
                  </div>
                  <RiskBadge level={loc.latest_risk_level} score={loc.latest_risk_score} size="sm" />
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3.5">
        {/* Real-time Clock */}
        <div className="hidden xl:flex items-center gap-2 text-xs text-slate-300 bg-slate-900/80 border border-slate-800 px-3 py-1.5 rounded-xl font-mono">
          <Clock className="w-3.5 h-3.5 text-blue-400" />
          <span>{timeStr} IST</span>
        </div>

        {/* Honest Telemetry / Demo Status Indicator */}
        <div
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-bold tracking-wider uppercase transition shadow-sm ${
            isBackendLive
              ? 'bg-blue-500/15 text-blue-400 border-blue-500/40'
              : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
          }`}
          title={isBackendLive ? 'Connected to local FastAPI backend' : 'Backend is currently offline; displaying verified demo dataset.'}
        >
          <Radio className="w-3 h-3 animate-pulse" />
          <span>{isBackendLive ? 'BACKEND API CONNECTED' : 'DEMO MODE — SIMULATED DATA'}</span>
        </div>

        {/* Real Refresh Button with Loading Indicator and Timestamp */}
        <button
          onClick={handleRefreshClick}
          disabled={isRefreshing}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition shadow-sm disabled:opacity-50"
          title={`Last refreshed at: ${lastRefreshedAt}`}
        >
          <RefreshCw className={`w-3.5 h-3.5 text-blue-400 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">{isRefreshing ? 'Refreshing...' : 'Refresh Data'}</span>
        </button>

        {/* Alerts Notification Bell Popover */}
        <div className="relative">
          <button
            onClick={() => setShowAlertsDropdown(!showAlertsDropdown)}
            className="relative p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition"
            title="Active Disaster Alerts"
          >
            <Bell className="w-4 h-4" />
            {activeAlerts.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                {activeAlerts.length}
              </span>
            )}
          </button>

          {showAlertsDropdown && (
            <div className="absolute right-0 mt-3 w-84 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-4 z-50 animate-fadeIn">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
                <span className="font-semibold text-xs text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400" /> Active Warnings ({activeAlerts.length})
                </span>
                <span className="text-[10px] font-mono text-slate-400">Emergency Protocol</span>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                {activeAlerts.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500/60" />
                    <p>All monitored regions currently stable. No active alerts.</p>
                  </div>
                ) : (
                  activeAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      onClick={() => {
                        if (onSelectAlert) onSelectAlert(alert);
                        setShowAlertsDropdown(false);
                      }}
                      className="p-2.5 rounded-xl bg-slate-950/70 border border-red-950/60 hover:border-red-600/40 cursor-pointer transition text-left"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-red-400 truncate">
                          {alert.location_name || 'Northeast Region'}
                        </span>
                        <span className="text-[10px] font-mono uppercase bg-red-500/20 text-red-300 px-1.5 py-0.5 rounded">
                          {alert.alert_level}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-300 line-clamp-2">{alert.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Operational Role Badge */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-800">
          <div className="w-8 h-8 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-semibold text-xs">
            <UserCheck className="w-4 h-4" />
          </div>
          <div className="hidden md:flex flex-col text-left">
            <span className="text-xs font-semibold text-slate-200 leading-none">MDoNER Officer</span>
            <span className="text-[10px] text-slate-400 leading-tight">Command Center</span>
          </div>
        </div>
      </div>
    </header>
  );
};
