import React from 'react';
import { LineChart } from './charts/LineChart';
import { Users, TrendingUp, Skull, ShieldAlert } from 'lucide-react';

interface PopulationAnalyticsProps {
  metricsHistory: any[];
  latestMetrics: any;
}

export const PopulationAnalytics: React.FC<PopulationAnalyticsProps> = ({
  metricsHistory,
  latestMetrics
}) => {
  const popData = metricsHistory.map((m) => m.population_size || 0);
  const diversityData = metricsHistory.map((m) => m.genetic_diversity || 0);
  const lifespanData = metricsHistory.map((m) => m.average_lifespan || 0);

  return (
    <div className="space-y-4">
      {/* Top summary cards */}
      <div className="grid grid-cols-4 gap-3">
        <div className="panel p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Living Flies</span>
            <Users size={14} className="text-cyan-400" />
          </div>
          <div className="text-xl font-bold font-mono text-cyan-400 mt-1">
            {latestMetrics?.population_size ?? 0}
          </div>
          <div className="text-[10px] text-gray-500 font-mono">Max Capacity: 300</div>
        </div>

        <div className="panel p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Average Lifespan</span>
            <TrendingUp size={14} className="text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono text-emerald-400 mt-1">
            {latestMetrics?.average_lifespan?.toFixed(1) ?? 0}s
          </div>
          <div className="text-[10px] text-gray-500 font-mono">Active & Historical</div>
        </div>

        <div className="panel p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Genetic Diversity</span>
            <ShieldAlert size={14} className="text-amber-400" />
          </div>
          <div className="text-xl font-bold font-mono text-amber-400 mt-1">
            {latestMetrics?.genetic_diversity?.toFixed(3) ?? 0}
          </div>
          <div className="text-[10px] text-gray-500 font-mono">Mean Allele Variance</div>
        </div>

        <div className="panel p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Total Mortality</span>
            <Skull size={14} className="text-rose-400" />
          </div>
          <div className="text-xl font-bold font-mono text-rose-400 mt-1">
            {latestMetrics?.total_deaths ?? 0}
          </div>
          <div className="text-[10px] text-gray-500 font-mono">Terminal Events</div>
        </div>
      </div>

      {/* Historical Curves */}
      <div className="grid grid-cols-2 gap-4">
        <div className="panel p-3">
          <div className="panel-header mb-2 -mx-3 -mt-3">Population Density Over Time</div>
          <LineChart data={popData} color="#06b6d4" label="Living Flies" height={100} />
        </div>

        <div className="panel p-3">
          <div className="panel-header mb-2 -mx-3 -mt-3">Genetic Diversity (Variance)</div>
          <LineChart data={diversityData} color="#f59e0b" label="Diversity Index" height={100} />
        </div>
      </div>
    </div>
  );
};
