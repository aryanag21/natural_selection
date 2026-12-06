import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface BirthDeathChartProps {
  metrics: Record<string, any> | undefined;
}

export const BirthDeathChart: React.FC<BirthDeathChartProps> = ({ metrics }) => {
  const births = metrics?.total_births || 0;
  const deaths = metrics?.total_deaths || 0;
  const net = births - deaths;

  return (
    <div className="sci-panel p-4 space-y-3">
      <div className="flex items-center justify-between border-b border-[#263342] pb-2">
        <div>
          <h3 className="section-heading text-[#8B9AAA]">Reproductive Recruitment vs Mortality</h3>
          <p className="text-[11px] text-[#5A6978] mt-0.5">
            Net selective demographic trajectory across overlapping generations.
          </p>
        </div>

        <div className="flex items-center gap-1.5 font-mono text-xs">
          <span className="text-[#8B9AAA]">Net Balance:</span>
          <span
            className={`font-bold flex items-center gap-0.5 ${
              net > 0 ? 'text-[#55C995]' : net < 0 ? 'text-[#EF6262]' : 'text-[#8B9AAA]'
            }`}
          >
            {net > 0 ? <TrendingUp size={13} /> : net < 0 ? <TrendingDown size={13} /> : <Minus size={13} />}
            {net > 0 ? `+${net}` : net}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 pt-1">
        {/* Total Births Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-[#55C995] font-semibold">Total Births (Offspring)</span>
            <span className="text-[#E8EDF4] font-bold">{births}</span>
          </div>
          <div className="gauge-track h-2 bg-[#151E2A]">
            <div
              className="gauge-fill bg-[#55C995]"
              style={{ width: `${Math.min(100, (births / Math.max(1, births + deaths)) * 100)}%` }}
            />
          </div>
          <span className="text-[10px] text-[#5A6978] font-mono">
            {((births / Math.max(1, births + deaths)) * 100).toFixed(1)}% of all lifecycle events
          </span>
        </div>

        {/* Total Fatalities Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-[#EF6262] font-semibold">Terminal Fatalities (Stalls)</span>
            <span className="text-[#E8EDF4] font-bold">{deaths}</span>
          </div>
          <div className="gauge-track h-2 bg-[#151E2A]">
            <div
              className="gauge-fill bg-[#EF6262]"
              style={{ width: `${Math.min(100, (deaths / Math.max(1, births + deaths)) * 100)}%` }}
            />
          </div>
          <span className="text-[10px] text-[#5A6978] font-mono">
            {((deaths / Math.max(1, births + deaths)) * 100).toFixed(1)}% of all lifecycle events
          </span>
        </div>
      </div>
    </div>
  );
};
