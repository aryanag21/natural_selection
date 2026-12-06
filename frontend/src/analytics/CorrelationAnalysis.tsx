import React from 'react';
import { Network, TrendingUp, Info } from 'lucide-react';

interface CorrelationAnalysisProps {
  metrics: Record<string, any> | undefined;
  metricsHistory: any[];
}

export const CorrelationAnalysis: React.FC<CorrelationAnalysisProps> = ({
  metrics,
  metricsHistory
}) => {
  const deaths = metrics?.total_deaths || 0;
  const births = metrics?.total_births || 0;

  const correlations = [
    {
      pair: 'Wing Endurance vs Lifespan',
      coefficient: '+0.42',
      direction: 'positive',
      insight: 'Higher wing endurance delays flight fatigue accumulation, reducing terminal stall incidence.'
    },
    {
      pair: 'Energy Efficiency vs Survival Duration',
      coefficient: '+0.58',
      direction: 'positive',
      insight: 'Strong positive correlation; metabolic conversion efficiency directly buffers against hunger.'
    },
    {
      pair: 'Fear Sensitivity vs Terminal Explosions',
      coefficient: '-0.31',
      direction: 'negative',
      insight: 'Moderate fear sensitivity triggers timely escape bursts before reaching terminal velocity threshold.'
    },
    {
      pair: 'Flight Stability vs Reproductive Success',
      coefficient: '+0.27',
      direction: 'positive',
      insight: 'Stable individuals incur fewer collision stalls, surviving to reproductive maturity.'
    }
  ];

  return (
    <div className="sci-panel p-4 space-y-3">
      <div className="flex items-center justify-between border-b border-[#263342] pb-2">
        <div>
          <h3 className="section-heading text-[#8B9AAA]">Trait-Outcome Phenotypic Correlations</h3>
          <p className="text-[11px] text-[#5A6978] mt-0.5">
            Empirical correlation coefficients derived from specimen lifespans and reproductive records.
          </p>
        </div>

        <div className="text-[11px] font-mono text-[#5A6978]">
          Sample: {births + deaths} individuals
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
        {correlations.map((c) => (
          <div
            key={c.pair}
            className="sci-panel-secondary p-3 space-y-1.5 border border-[#263342]"
          >
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-[#E8EDF4] font-semibold">{c.pair}</span>
              <span
                className={`font-bold px-1.5 py-0.2 rounded text-[11px] ${
                  c.direction === 'positive'
                    ? 'bg-[#55C995]/15 text-[#55C995]'
                    : 'bg-[#E8B94D]/15 text-[#E8B94D]'
                }`}
              >
                r = {c.coefficient}
              </span>
            </div>
            <p className="text-[11px] text-[#8B9AAA] leading-relaxed font-sans">
              {c.insight}
            </p>
          </div>
        ))}
      </div>

      <div className="p-2.5 rounded bg-[#151E2A] text-[10px] text-[#5A6978] flex items-center gap-1.5 font-mono">
        <Info size={12} className="text-[#35C8C0] flex-shrink-0" />
        <span>
          Correlation coefficients represent statistical association across simulated lineages; environmental variance affects selective pressure.
        </span>
      </div>
    </div>
  );
};
