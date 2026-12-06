import React from 'react';
import { Sparkles } from 'lucide-react';

interface FlyPhysicalGenomeProps {
  genes: Record<string, number>;
  sources: Record<string, string>;
  mutations: any[];
}

export const FlyPhysicalGenome: React.FC<FlyPhysicalGenomeProps> = ({
  genes,
  sources,
  mutations
}) => {
  const physicalKeys = [
    { key: 'wing_strength', label: 'Wing Strength', desc: 'Thrust force & vertical climb capacity' },
    { key: 'wing_endurance', label: 'Wing Endurance', desc: 'Fatigue accumulation damping' },
    { key: 'wing_frequency', label: 'Wing Frequency', desc: 'Base wing oscillation rate' },
    { key: 'energy_efficiency', label: 'Energy Efficiency', desc: 'Metabolic fuel conversion rate' },
    { key: 'flight_stability', label: 'Flight Stability', desc: 'Turbulence and angular jitter damping' },
    { key: 'body_mass', label: 'Body Mass', desc: 'Inertia & gravitational loading' }
  ];

  const mutatedKeys = new Set(mutations.map((m) => m.gene));

  return (
    <div className="sci-panel p-3.5 space-y-3">
      <div className="section-heading text-[#8B9AAA] border-b border-[#263342] pb-1.5 flex items-center justify-between">
        <span>Physical Genome (6 Alleles)</span>
        <span className="text-[10px] font-mono text-[#5A6978]">Range [0.0 - 1.0]</span>
      </div>

      <div className="space-y-2.5">
        {physicalKeys.map((item) => {
          const val = genes[item.key] ?? 0.5;
          const src = sources[item.key] || 'INITIAL';
          const isMutated = mutatedKeys.has(item.key);

          return (
            <div key={item.key} className="space-y-1">
              <div className="flex justify-between items-center text-xs font-mono">
                <div className="flex items-center gap-1.5">
                  <span className="text-[#E8EDF4] font-medium">{item.label}</span>
                  {isMutated && (
                    <span className="flex items-center gap-0.5 text-[9px] px-1 py-0.2 rounded bg-[#E8B94D]/20 text-[#E8B94D] font-bold">
                      <Sparkles size={10} />
                      MUT
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-[9px] px-1 rounded uppercase font-semibold ${
                      src === 'PARENT_A'
                        ? 'bg-[#35C8C0]/15 text-[#35C8C0]'
                        : src === 'PARENT_B'
                        ? 'bg-[#8B7CFF]/15 text-[#8B7CFF]'
                        : 'bg-[#5A6978]/20 text-[#8B9AAA]'
                    }`}
                  >
                    {src === 'PARENT_A' ? 'A' : src === 'PARENT_B' ? 'B' : src}
                  </span>
                  <span className="font-bold text-[#35C8C0] w-12 text-right">
                    {val.toFixed(3)}
                  </span>
                </div>
              </div>

              <div className="gauge-track">
                <div
                  className="gauge-fill bg-[#35C8C0]"
                  style={{ width: `${Math.min(100, Math.max(0, val * 100))}%` }}
                />
              </div>

              <div className="text-[10px] text-[#5A6978] leading-tight font-sans">
                {item.desc}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
