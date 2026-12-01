import React from 'react';
import { RiskLevel } from '../../types';

interface RiskBadgeProps {
  level: RiskLevel | string;
  score?: number;
  size?: 'sm' | 'md' | 'lg';
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ level, score, size = 'md' }) => {
  const normLevel = (level || 'LOW').toUpperCase();

  let colorClasses = 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
  let dotColor = 'bg-emerald-400';

  if (normLevel === 'CRITICAL') {
    colorClasses = 'bg-red-500/15 text-red-400 border-red-500/40 animate-pulse';
    dotColor = 'bg-red-500';
  } else if (normLevel === 'HIGH') {
    colorClasses = 'bg-orange-500/15 text-orange-400 border-orange-500/40';
    dotColor = 'bg-orange-500';
  } else if (normLevel === 'MODERATE') {
    colorClasses = 'bg-amber-400/15 text-amber-300 border-amber-400/40';
    dotColor = 'bg-amber-400';
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1.5',
    md: 'text-xs px-2.5 py-1 gap-2 font-medium',
    lg: 'text-sm px-3.5 py-1.5 gap-2.5 font-semibold',
  }[size];

  return (
    <span
      className={`inline-flex items-center rounded-full border tracking-wide uppercase shadow-sm ${colorClasses} ${sizeClasses}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
      <span>{normLevel}</span>
      {score !== undefined && (
        <span className="opacity-80 font-mono text-[11px] font-normal lowercase">({score}/100)</span>
      )}
    </span>
  );
};
