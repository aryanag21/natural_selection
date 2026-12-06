import React from 'react';

interface LineChartProps {
  data: number[];
  color?: string;
  height?: number;
  label?: string;
  unit?: string;
}

export const LineChart: React.FC<LineChartProps> = ({
  data,
  color = '#06b6d4',
  height = 80,
  label,
  unit = ''
}) => {
  if (!data || data.length < 2) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center text-[10px] text-gray-500 font-mono"
      >
        Accumulating simulation telemetry...
      </div>
    );
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const width = 300;

  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 12) - 6;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const currentVal = data[data.length - 1];

  return (
    <div className="space-y-1">
      {label && (
        <div className="flex justify-between text-[11px] text-gray-400 font-mono">
          <span>{label}</span>
          <span className="font-bold text-gray-200">
            {currentVal.toFixed(2)}
            {unit}
          </span>
        </div>
      )}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible"
        style={{ height }}
      >
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
      </svg>
    </div>
  );
};
