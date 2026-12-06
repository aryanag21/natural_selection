import React from 'react';

interface PopulationHistoryChartProps {
  metricsHistory: any[];
}

export const PopulationHistoryChart: React.FC<PopulationHistoryChartProps> = ({
  metricsHistory
}) => {
  if (!metricsHistory || metricsHistory.length < 2) {
    return (
      <div className="sci-panel p-4 h-64 flex items-center justify-center text-xs font-mono text-[#5A6978]">
        Accumulating generational time-series telemetry...
      </div>
    );
  }

  const width = 650;
  const height = 180;
  const maxCapacity = 300;

  const pointsPop = metricsHistory.map((m, i) => {
    const x = (i / (metricsHistory.length - 1)) * width;
    const y = height - ((m.population_size || 0) / maxCapacity) * height;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  const currentPop = metricsHistory[metricsHistory.length - 1]?.population_size || 0;

  return (
    <div className="sci-panel p-4 space-y-3">
      <div className="flex items-center justify-between border-b border-[#263342] pb-2">
        <div>
          <h3 className="section-heading text-[#8B9AAA]">Population Carrying Capacity Dynamics</h3>
          <p className="text-[11px] text-[#5A6978] mt-0.5">
            Living population count evaluated against environment carrying capacity (300).
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-[#35C8C0]" />
            <span className="text-[#8B9AAA]">Current:</span>
            <span className="text-[#35C8C0] font-bold">{currentPop}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-[#5A6978] border-dashed border-b" />
            <span className="text-[#5A6978]">Cap: 300</span>
          </div>
        </div>
      </div>

      <div className="relative w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
          {/* Capacity ceiling line */}
          <line
            x1="0"
            y1="0"
            x2={width}
            y2="0"
            stroke="#263342"
            strokeDasharray="4,4"
            strokeWidth="1.5"
          />

          {/* Grid lines */}
          <line x1="0" y1={height * 0.5} x2={width} y2={height * 0.5} stroke="#151E2A" strokeWidth="1" />
          <line x1="0" y1={height * 0.75} x2={width} y2={height * 0.75} stroke="#151E2A" strokeWidth="1" />

          {/* Population line */}
          <polyline
            fill="none"
            stroke="#35C8C0"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={pointsPop}
          />
        </svg>

        <div className="flex justify-between text-[10px] font-mono text-[#5A6978] pt-1">
          <span>Start (T: 0.0s)</span>
          <span>Time Series Progression</span>
          <span>Current (T: {metricsHistory[metricsHistory.length - 1]?.timestamp || 0}s)</span>
        </div>
      </div>
    </div>
  );
};
