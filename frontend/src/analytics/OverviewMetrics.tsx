import React from 'react';
import { Users, Heart, Skull, Clock, Dna, Sparkles, TrendingUp, TrendingDown } from 'lucide-react';
import { LineChart } from './charts/LineChart';

interface OverviewMetricsProps {
  metrics: Record<string, any> | undefined;
  metricsHistory: any[];
}

export const OverviewMetrics: React.FC<OverviewMetricsProps> = ({
  metrics,
  metricsHistory
}) => {
  const popHistory = metricsHistory.map((m) => m.population_size || 0);
  const diversityHistory = metricsHistory.map((m) => m.genetic_diversity || 0);
  const lifespanHistory = metricsHistory.map((m) => m.average_lifespan || 0);

  const pop = metrics?.population_size ?? 0;
  const births = metrics?.total_births ?? 0;
  const deaths = metrics?.total_deaths ?? 0;
  const lifespan = metrics?.average_lifespan ?? 0.0;
  const diversity = metrics?.genetic_diversity ?? 0.0;
  const reproRate = metrics?.reproduction_rate ?? 0.0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3 select-none">
      {/* 1. Living Population */}
      <div className="sci-panel p-3 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-[#8B9AAA]">
          <span>Living Population</span>
          <Users size={14} className="text-[#35C8C0]" />
        </div>
        <div className="my-1.5 flex items-baseline justify-between">
          <span className="metric-number text-[#35C8C0]">{pop}</span>
          <span className="text-[10px] font-mono text-[#5A6978]">/ 300 Max</span>
        </div>
        <div className="h-8">
          <LineChart data={popHistory.slice(-20)} color="#35C8C0" height={30} />
        </div>
      </div>

      {/* 2. Total Births */}
      <div className="sci-panel p-3 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-[#8B9AAA]">
          <span>Procreated</span>
          <Heart size={14} className="text-[#55C995]" />
        </div>
        <div className="my-1.5 flex items-baseline justify-between">
          <span className="metric-number text-[#55C995]">{births}</span>
          <span className="text-[10px] font-mono text-[#55C995] flex items-center gap-0.5">
            <TrendingUp size={11} /> +{reproRate.toFixed(1)}/m
          </span>
        </div>
        <div className="text-[10px] font-mono text-[#5A6978]">Overlapping Gen</div>
      </div>

      {/* 3. Total Fatalities */}
      <div className="sci-panel p-3 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-[#8B9AAA]">
          <span>Terminal Events</span>
          <Skull size={14} className="text-[#EF6262]" />
        </div>
        <div className="my-1.5 flex items-baseline justify-between">
          <span className="metric-number text-[#EF6262]">{deaths}</span>
          <span className="text-[10px] font-mono text-[#EF6262]">Stall / Starve</span>
        </div>
        <div className="text-[10px] font-mono text-[#5A6978]">Selective Culling</div>
      </div>

      {/* 4. Average Lifespan */}
      <div className="sci-panel p-3 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-[#8B9AAA]">
          <span>Mean Survivorship</span>
          <Clock size={14} className="text-[#E8B94D]" />
        </div>
        <div className="my-1.5 flex items-baseline justify-between">
          <span className="metric-number text-[#E8B94D]">{lifespan.toFixed(1)}s</span>
          <span className="text-[10px] font-mono text-[#8B9AAA]">Lifespan</span>
        </div>
        <div className="h-8">
          <LineChart data={lifespanHistory.slice(-20)} color="#E8B94D" height={30} />
        </div>
      </div>

      {/* 5. Genetic Diversity */}
      <div className="sci-panel p-3 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-[#8B9AAA]">
          <span>Allele Diversity</span>
          <Dna size={14} className="text-[#8B7CFF]" />
        </div>
        <div className="my-1.5 flex items-baseline justify-between">
          <span className="metric-number text-[#8B7CFF]">{diversity.toFixed(3)}</span>
          <span className="text-[10px] font-mono text-[#8B9AAA]">Mean Var</span>
        </div>
        <div className="h-8">
          <LineChart data={diversityHistory.slice(-20)} color="#8B7CFF" height={30} />
        </div>
      </div>

      {/* 6. Mutation Frequency */}
      <div className="sci-panel p-3 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-[#8B9AAA]">
          <span>Mutation Frequency</span>
          <Sparkles size={14} className="text-[#35C8C0]" />
        </div>
        <div className="my-1.5 flex items-baseline justify-between">
          <span className="metric-number text-[#E8EDF4]">1.0%</span>
          <span className="text-[10px] font-mono text-[#E8B94D]">0.1% Full Rand</span>
        </div>
        <div className="text-[10px] font-mono text-[#5A6978]">&plusmn;0.05 &sigma; Perturb</div>
      </div>
    </div>
  );
};
