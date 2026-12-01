import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  variant?: 'default' | 'critical' | 'high' | 'moderate' | 'success';
  trend?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = 'default',
  trend,
}) => {
  const variantStyles = {
    default: {
      card: 'bg-slate-900/90 border-slate-800 text-slate-100 hover:border-slate-700 shadow-md',
      iconBg: 'bg-blue-500/15 text-blue-400 border border-blue-500/20',
    },
    critical: {
      card: 'bg-red-950/25 border-red-900/50 text-red-100 hover:border-red-700/60 shadow-lg shadow-red-950/30',
      iconBg: 'bg-red-500/20 text-red-400 border border-red-500/30',
    },
    high: {
      card: 'bg-orange-950/25 border-orange-900/50 text-orange-100 hover:border-orange-700/60 shadow-lg shadow-orange-950/20',
      iconBg: 'bg-orange-500/20 text-orange-400 border border-orange-500/30',
    },
    moderate: {
      card: 'bg-amber-950/25 border-amber-900/50 text-amber-100 hover:border-amber-700/60 shadow-lg shadow-amber-950/20',
      iconBg: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
    },
    success: {
      card: 'bg-emerald-950/25 border-emerald-900/50 text-emerald-100 hover:border-emerald-700/60 shadow-lg shadow-emerald-950/20',
      iconBg: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
    },
  }[variant];

  return (
    <div
      className={`rounded-2xl border p-4.5 transition-all duration-200 backdrop-blur-md flex flex-col justify-between ${variantStyles.card}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 truncate" title={title}>
            {title}
          </p>
          <h3 className="mt-2 text-2xl font-black font-mono tracking-tight truncate text-slate-100">
            {value}
          </h3>
          {subtitle && (
            <p className="mt-1 text-[11px] text-slate-400 truncate" title={subtitle}>
              {subtitle}
            </p>
          )}
        </div>
        <div className={`rounded-xl p-2.5 flex-shrink-0 ${variantStyles.iconBg}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {trend && (
        <div className="mt-3 flex items-center gap-1.5 text-[10px] text-slate-400 pt-2 border-t border-slate-800/80 truncate">
          <span>{trend}</span>
        </div>
      )}
    </div>
  );
};
