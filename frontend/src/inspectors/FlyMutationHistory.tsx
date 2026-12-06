import React from 'react';
import { AlertCircle, History } from 'lucide-react';

interface FlyMutationHistoryProps {
  mutations: any[];
}

export const FlyMutationHistory: React.FC<FlyMutationHistoryProps> = ({ mutations }) => {
  if (!mutations || mutations.length === 0) {
    return (
      <div className="sci-panel p-3.5 text-center text-[#5A6978] text-xs font-mono">
        No mutations occurred during heredity for this individual.
      </div>
    );
  }

  return (
    <div className="sci-panel p-3.5 space-y-3">
      <div className="section-heading text-[#8B9AAA] border-b border-[#263342] pb-1.5 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[#E8B94D]">
          <History size={13} />
          <span>Micro-Mutation Ledger ({mutations.length})</span>
        </div>
        <span className="text-[10px] font-mono text-[#E8B94D] font-bold">1.0% PROBABILITY</span>
      </div>

      <div className="space-y-2">
        {mutations.map((m: any, idx: number) => {
          const delta = m.delta ?? 0;
          return (
            <div
              key={idx}
              className="sci-panel-secondary p-2.5 text-xs font-mono flex items-center justify-between"
            >
              <div>
                <span className="text-[#E8EDF4] font-semibold">{m.gene.replace('_', ' ')}</span>
                <div className="text-[10px] text-[#8B9AAA]">
                  Type: <span className="uppercase text-[#E8B94D]">{m.type}</span>
                </div>
              </div>

              <div className="text-right">
                <div className="text-[#8B9AAA] text-[11px]">
                  {m.old_value?.toFixed(3)} &rarr;{' '}
                  <span className="text-[#35C8C0] font-bold">{m.new_value?.toFixed(3)}</span>
                </div>
                <div
                  className={`text-[10px] font-bold ${
                    delta >= 0 ? 'text-[#55C995]' : 'text-[#EF6262]'
                  }`}
                >
                  {delta >= 0 ? `+${delta.toFixed(3)}` : delta.toFixed(3)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
