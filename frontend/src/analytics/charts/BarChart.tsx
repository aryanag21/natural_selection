import React from 'react';

interface BarItem {
  label: string;
  value: number;
  max?: number;
}

interface BarChartProps {
  items: BarItem[];
  color?: string;
}

export const BarChart: React.FC<BarChartProps> = ({ items, color = '#06b6d4' }) => {
  return (
    <div className="space-y-2">
      {items.map((item) => {
        const pct = Math.min(100, Math.max(0, (item.value / (item.max || 1.0)) * 100));
        return (
          <div key={item.label} className="space-y-0.5">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-gray-400">{item.label}</span>
              <span className="font-bold text-gray-200">{item.value.toFixed(3)}</span>
            </div>
            <div className="gauge-bar">
              <div
                className="gauge-fill"
                style={{ width: `${pct}%`, backgroundColor: color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
