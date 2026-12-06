import React, { useState } from 'react';
import { BarChart3 } from 'lucide-react';

interface TraitEvolutionChartProps {
  metricsHistory: any[];
}

export const TraitEvolutionChart: React.FC<TraitEvolutionChartProps> = ({
  metricsHistory
}) => {
  const [activeTraits, setActiveTraits] = useState<string[]>([
    'wing_strength',
    'energy_efficiency',
    'fear_sensitivity'
  ]);

  const traitPalette: Record<string, string> = {
    wing_strength: '#35C8C0',
    wing_endurance: '#55C995',
    wing_frequency: '#38bdf8',
    energy_efficiency: '#8B7CFF',
    flight_stability: '#E8B94D',
    body_mass: '#f97316',
    fear_sensitivity: '#EF6262',
    panic_threshold: '#ec4899',
    recovery_rate: '#10b981'
  };

  const toggleTrait = (t: string) => {
    if (activeTraits.includes(t)) {
      if (activeTraits.length > 1) {
        setActiveTraits(activeTraits.filter((k) => k !== t));
      }
    } else {
      if (activeTraits.length < 4) {
        setActiveTraits([...activeTraits, t]);
      }
    }
  };

  if (!metricsHistory || metricsHistory.length < 2) {
    return (
      <div className="sci-panel p-4 h-56 flex items-center justify-center text-xs font-mono text-[#5A6978]">
        Tracking generational allele shifts...
      </div>
    );
  }

  const width = 650;
  const height = 150;

  return (
    <div className="sci-panel p-4 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#263342] pb-2">
        <div>
          <h3 className="section-heading text-[#8B9AAA]">Longitudinal Allele Selection Drift</h3>
          <p className="text-[11px] text-[#5A6978] mt-0.5">
            Observing phenotypic allele frequency shifts over simulation epochs.
          </p>
        </div>

        {/* Trait selector pills */}
        <div className="flex flex-wrap gap-1">
          {Object.keys(traitPalette).map((key) => {
            const isSelected = activeTraits.includes(key);
            const color = traitPalette[key];
            return (
              <button
                key={key}
                onClick={() => toggleTrait(key)}
                className={`text-[10px] font-mono px-2 py-0.5 rounded border transition-colors ${
                  isSelected
                    ? 'border-transparent font-bold'
                    : 'border-[#263342] text-[#8B9AAA] hover:text-[#E8EDF4]'
                }`}
                style={{
                  backgroundColor: isSelected ? `${color}25` : 'transparent',
                  color: isSelected ? color : undefined
                }}
              >
                {key.replace('_', ' ')}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-36 overflow-visible">
          {/* Baseline reference */}
          <line x1="0" y1={height * 0.5} x2={width} y2={height * 0.5} stroke="#263342" strokeDasharray="3,3" />

          {/* Render polyline for each active trait */}
          {activeTraits.map((t) => {
            const color = traitPalette[t] || '#35C8C0';
            const points = metricsHistory.map((m, i) => {
              const x = (i / (metricsHistory.length - 1)) * width;
              const val = m.trait_means?.[t] ?? 0.5;
              const y = height - val * height;
              return `${x.toFixed(1)},${y.toFixed(1)}`;
            }).join(' ');

            return (
              <polyline
                key={t}
                fill="none"
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={points}
              />
            );
          })}
        </svg>

        <div className="flex justify-between text-[10px] font-mono text-[#5A6978] pt-1">
          <span>T: 0.0s</span>
          <span>Selective Drift Timeline</span>
          <span>T: {metricsHistory[metricsHistory.length - 1]?.timestamp || 0}s</span>
        </div>
      </div>
    </div>
  );
};
