import React from 'react';
import { Crosshair, Video, Pin, PinOff, X } from 'lucide-react';

interface FlyInspectorHeaderProps {
  flyId: string;
  generation: number;
  isAlive: boolean;
  causeOfDeath?: string;
  behaviour: string;
  isPinned: boolean;
  onTogglePin: () => void;
  onClose: () => void;
}

export const FlyInspectorHeader: React.FC<FlyInspectorHeaderProps> = ({
  flyId,
  generation,
  isAlive,
  causeOfDeath,
  behaviour,
  isPinned,
  onTogglePin,
  onClose
}) => {
  const getBehaviorDot = (beh: string) => {
    switch (beh) {
      case 'CALM': return '#55C995';
      case 'FORAGING': return '#35C8C0';
      case 'EVADING': return '#E8B94D';
      case 'PANIC_BURST': return '#f97316';
      case 'EXHAUSTED': return '#EF6262';
      default: return '#55C995';
    }
  };

  return (
    <div className="p-3 border-b border-[#263342] bg-[#101722] flex items-center justify-between select-none">
      <div className="flex items-center gap-2.5">
        <span
          className="w-3 h-3 rounded-full flex-shrink-0"
          style={{ backgroundColor: isAlive ? getBehaviorDot(behaviour) : '#5A6978' }}
          title={`Behavior: ${behaviour}`}
        />
        <div>
          <div className="flex items-baseline gap-2">
            <h2 className="font-mono text-[14px] font-bold text-[#E8EDF4] uppercase">
              {flyId.toUpperCase()}
            </h2>
            <span className="text-[11px] font-mono text-[#E8B94D] font-bold">
              GEN {generation}
            </span>
          </div>
          <div className="text-[10px] font-mono uppercase tracking-wider font-semibold">
            {isAlive ? (
              <span className="text-[#55C995]">ACTIVE &bull; IN FLIGHT ({behaviour})</span>
            ) : (
              <span className="text-[#EF6262]">DECEASED &bull; {causeOfDeath || 'TERMINAL EVENT'}</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1">
        {/* Pin inspector */}
        <button
          onClick={onTogglePin}
          className={`p-1.5 rounded transition-colors ${
            isPinned
              ? 'text-[#35C8C0] bg-[#35C8C0]/15'
              : 'text-[#8B9AAA] hover:text-[#E8EDF4] hover:bg-[#151E2A]'
          }`}
          title={isPinned ? 'Unpin inspector (auto-close on empty click)' : 'Pin inspector open'}
        >
          {isPinned ? <Pin size={14} /> : <PinOff size={14} />}
        </button>

        {/* Close inspector */}
        <button
          onClick={onClose}
          className="p-1.5 rounded text-[#8B9AAA] hover:text-[#EF6262] hover:bg-[#151E2A] transition-colors"
          title="Close Inspector"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
};
