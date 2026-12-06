import React from 'react';

interface SurvivalAnalyticsProps {
  latestMetrics: any;
}

export const SurvivalAnalytics: React.FC<SurvivalAnalyticsProps> = ({ latestMetrics }) => {
  const births = latestMetrics?.total_births || 0;
  const deaths = latestMetrics?.total_deaths || 0;
  const avgLifespan = latestMetrics?.average_lifespan || 0;

  return (
    <div className="panel p-4 space-y-3">
      <div className="panel-header -mx-4 -mt-4 mb-3">Natural Selection & Survivorship Metrics</div>
      <div className="grid grid-cols-3 gap-4 text-xs font-mono">
        <div className="bg-[#161d2e] p-3 rounded space-y-1">
          <div className="text-gray-400">Total Procreated</div>
          <div className="text-xl font-bold text-emerald-400">{births}</div>
          <div className="text-[10px] text-gray-500">Overlapping Generations</div>
        </div>

        <div className="bg-[#161d2e] p-3 rounded space-y-1">
          <div className="text-gray-400">Terminal Explosions</div>
          <div className="text-xl font-bold text-rose-400">{deaths}</div>
          <div className="text-[10px] text-gray-500">Zero-Movement Fatalities</div>
        </div>

        <div className="bg-[#161d2e] p-3 rounded space-y-1">
          <div className="text-gray-400">Mean Survivorship</div>
          <div className="text-xl font-bold text-cyan-400">{avgLifespan.toFixed(1)}s</div>
          <div className="text-[10px] text-gray-500">Average Lifespan</div>
        </div>
      </div>
    </div>
  );
};
