import React from 'react';
import { Sparkles } from 'lucide-react';

interface FlyBehaviouralGenomeProps {
  genes: Record<string, number>;
  sources: Record<string, string>;
  mutations: any[];
}

export const FlyBehaviouralGenome: React.FC<FlyBehaviouralGenomeProps> = ({
  genes,
  sources,
  mutations
}) => {
  const behaviouralKeys = [
    { key: 'fear_sensitivity', label: 'Fear Sensitivity', desc: 'Urgency escalation gain upon velocity drop' },
    { key: 'panic_threshold', label: 'Panic Threshold', desc: 'Velocity boundary triggering emergency reflex' },
    { key: 'panic_intensity', label: 'Panic Intensity', desc: 'Force multiplier during escape bursts' },
    { key: 'recovery_rate', label: 'Recovery Rate', desc: 'Rate at which fear calms when flight is safe' },
    { key: 'reaction_speed', label: 'Reaction Speed', desc: 'Sensory smoothing & steering latency' },
    { key: 'spatial_awareness', label: 'Spatial Awareness', desc: 'Obstacle and boundary detection radius' },
    { key: 'sensory_sensitivity', label: 'Sensory Sensitivity', desc: 'Olfactory plume detection threshold' }
  ];

  const mutatedKeys = new Set(mutations.map((m) => m.gene));

  return (
    <div className="sci-panel p-3.5 space-y-3">
      <div className="section-heading text-[#8B9AAA] border-b border-[#263342] pb-1.5 flex items-center justify-between">
        <span>Behavioural Genome (7 Alleles)</span>
        <span className="text-[10px] font-mono text-[#5A6978]">Range [0.0 - 1.0]</span>
      </div>

      <div className="space-y-2.5">
        {behaviouralKeys.map((item) => {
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
                  <span className="font-bold text-[#8B7CFF] w-12 text-right">
                    {val.toFixed(3)}
                  </span>
                </div>
              </div>

              <div className="gauge-track">
                <div
                  className="gauge-fill bg-[#8B7CFF]"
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
