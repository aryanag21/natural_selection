import React from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  color?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subtext,
  icon,
  color = 'text-cyan-400'
}) => {
  return (
    <div className="panel p-3 flex flex-col justify-between">
      <div className="flex items-center justify-between text-gray-400 text-xs font-medium">
        <span>{label}</span>
        {icon && <span className="text-gray-500">{icon}</span>}
      </div>
      <div className="my-2">
        <span className={`text-xl font-bold font-mono ${color}`}>{value}</span>
      </div>
      {subtext && <div className="text-[11px] text-gray-500 font-mono">{subtext}</div>}
    </div>
  );
};
