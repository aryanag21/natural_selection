import React from 'react';
import { OverviewMetrics } from './OverviewMetrics';
import { PopulationHistoryChart } from './PopulationHistoryChart';
import { BirthDeathChart } from './BirthDeathChart';
import { TraitDistributionSection } from './TraitDistributionSection';
import { TraitEvolutionChart } from './TraitEvolutionChart';
import { SurvivalAnalytics } from './SurvivalAnalytics';
import { CorrelationAnalysis } from './CorrelationAnalysis';
import { GenerationComparison } from './GenerationComparison';
import { SimulationFrame } from '../hooks/useSimulation';

interface EvolutionDashboardProps {
  frame: SimulationFrame | null;
  metricsHistory: any[];
}

export const EvolutionDashboard: React.FC<EvolutionDashboardProps> = ({
  frame,
  metricsHistory
}) => {
  const metrics = frame?.metrics;
  const activeFlies = frame?.active_flies || [];

  return (
    <div className="flex-1 overflow-y-auto p-5 bg-[#090D13] space-y-5 select-none">
      {/* 1. Top Key Performance Metric Cards */}
      <OverviewMetrics metrics={metrics} metricsHistory={metricsHistory} />

      {/* 2. Population Dynamics & Demographic Balance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <PopulationHistoryChart metricsHistory={metricsHistory} />
        </div>
        <div>
          <BirthDeathChart metrics={metrics} />
        </div>
      </div>

      {/* 3. Trait Distribution Histogram Across Population */}
      <TraitDistributionSection
        activeFlies={activeFlies}
        latestMetrics={metrics}
      />

      {/* 4. Trait Evolution Drift & Survivorship Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <TraitEvolutionChart metricsHistory={metricsHistory} />
        <SurvivalAnalytics latestMetrics={metrics} />
      </div>

      {/* 5. Phenotypic Correlations & Generational Succession */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CorrelationAnalysis metrics={metrics} metricsHistory={metricsHistory} />
        <GenerationComparison latestMetrics={metrics} />
      </div>
    </div>
  );
};
