import React from 'react';
import { GitBranch, UserCheck, Clock, Skull, HeartHandshake } from 'lucide-react';

interface FlyLifecycleProps {
  details: any;
  onSelectFly: (id: string) => void;
}

export const FlyLifecycle: React.FC<FlyLifecycleProps> = ({ details, onSelectFly }) => {
  if (!details) return null;

  const isAlive = details.is_alive ?? true;
  const pA = details.parent_a_id;
  const pB = details.parent_b_id;
  const offspringCount = details.offspring_count ?? 0;
  const age = details.age ?? 0;
  const cause = details.cause_of_death;

  return (
    <div className="sci-panel p-3.5 space-y-3">
      <div className="section-heading text-[#8B9AAA] border-b border-[#263342] pb-1.5 flex items-center justify-between">
        <span>Reproduction & Survivorship</span>
        <span className="text-[10px] font-mono text-[#55C995]">LIFE CYCLE</span>
      </div>

      {/* Parents Navigation */}
      <div className="space-y-1">
        <div className="text-[11px] font-mono text-[#8B9AAA] uppercase font-semibold">
          Parental Lineage
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          <div className="sci-panel-secondary p-2.5">
            <span className="text-[10px] text-[#8B9AAA] block">PARENT A</span>
            {pA ? (
              <button
                onClick={() => onSelectFly(pA)}
                className="text-[#35C8C0] font-bold text-[12px] hover:underline block truncate mt-0.5"
              >
                {pA} &rarr;
              </button>
            ) : (
              <span className="text-[#5A6978] text-[11px] block mt-0.5">FOUNDER (G1)</span>
            )}
          </div>

          <div className="sci-panel-secondary p-2.5">
            <span className="text-[10px] text-[#8B9AAA] block">PARENT B</span>
            {pB ? (
              <button
                onClick={() => onSelectFly(pB)}
                className="text-[#8B7CFF] font-bold text-[12px] hover:underline block truncate mt-0.5"
              >
                {pB} &rarr;
              </button>
            ) : (
              <span className="text-[#5A6978] text-[11px] block mt-0.5">FOUNDER (G1)</span>
            )}
          </div>
        </div>
      </div>

      {/* Reproductive Output & Longevity */}
      <div className="grid grid-cols-2 gap-2 text-xs font-mono">
        <div className="sci-panel-secondary p-2.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] text-[#8B9AAA]">OFFSPRING COUNT</div>
            <div className="text-base font-bold text-[#55C995]">{offspringCount}</div>
          </div>
          <HeartHandshake size={18} className="text-[#55C995]/60" />
        </div>

        <div className="sci-panel-secondary p-2.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] text-[#8B9AAA]">LIFESPAN / AGE</div>
            <div className="text-base font-bold text-[#35C8C0]">{age.toFixed(1)}s</div>
          </div>
          <Clock size={18} className="text-[#35C8C0]/60" />
        </div>
      </div>

      {/* Deceased status banner */}
      {!isAlive && (
        <div className="p-2.5 rounded bg-[#EF6262]/15 border border-[#EF6262]/40 text-xs font-mono text-[#EF6262] flex items-center gap-2">
          <Skull size={14} className="flex-shrink-0" />
          <span>Fatality Cause: {cause || 'ZERO_MOVEMENT_STALL'}</span>
        </div>
      )}
    </div>
  );
};
