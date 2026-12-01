import React from 'react';
import {
  LayoutDashboard,
  MapPin,
  Map,
  BrainCircuit,
  BellRing,
  History,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';

export type NavSection =
  | 'overview'
  | 'map'
  | 'locations'
  | 'predictions'
  | 'alerts'
  | 'history'
  | 'reports'
  | 'settings';

interface SidebarProps {
  currentSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeAlertCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentSection,
  onSelectSection,
  collapsed,
  onToggleCollapse,
  activeAlertCount = 0,
}) => {
  const navItems = [
    { id: 'overview' as NavSection, label: 'Overview', icon: LayoutDashboard },
    { id: 'map' as NavSection, label: 'Live Risk Map', icon: Map },
    { id: 'locations' as NavSection, label: 'Monitoring Locations', icon: MapPin },
    { id: 'predictions' as NavSection, label: 'Predictions & AI', icon: BrainCircuit },
    {
      id: 'alerts' as NavSection,
      label: 'Alerts & Warnings',
      icon: BellRing,
      badge: activeAlertCount > 0 ? activeAlertCount : undefined,
    },
    { id: 'history' as NavSection, label: 'Historical Data', icon: History },
    { id: 'reports' as NavSection, label: 'Reports', icon: FileText },
    { id: 'settings' as NavSection, label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      className={`relative flex flex-col bg-slate-950 border-r border-slate-800 transition-all duration-300 z-40 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800/80 bg-slate-950/60">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <ShieldAlert className="w-6 h-6" />
          </div>
          {!collapsed && (
            <div className="flex flex-col truncate">
              <span className="font-extrabold text-sm tracking-wider text-slate-100 uppercase">
                NER Landslide EWS
              </span>
              <span className="text-[10px] text-blue-400 font-medium tracking-tight">
                MDoNER Hazard Watch
              </span>
            </div>
          )}
        </div>

        <button
          onClick={onToggleCollapse}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 transition"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectSection(item.id)}
              className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded-xl font-medium text-xs tracking-wide transition-all group ${
                isActive
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/90'
              }`}
              title={collapsed ? item.label : undefined}
            >
              <Icon
                className={`w-5 h-5 flex-shrink-0 ${
                  isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-400'
                }`}
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
              {!collapsed && item.badge !== undefined && (
                <span className="ml-auto px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500 text-white animate-pulse">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Operational Badge Footer */}
      {!collapsed ? (
        <div className="p-4 border-t border-slate-800/80 bg-slate-900/40">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <div className="text-[11px]">
              <p className="font-semibold text-slate-200">System Operational</p>
              <p className="text-slate-500 font-mono text-[10px]">SIH26001 v2.0</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-3 border-t border-slate-800/80 flex justify-center">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" title="System Operational" />
        </div>
      )}
    </aside>
  );
};
