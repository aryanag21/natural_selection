import React from 'react';

interface SimulationOverlayProps {
  livingFlies: number;
  maxFlies: number;
  generation: number;
  speed: number;
  isPaused: boolean;
}

export const SimulationOverlay: React.FC<SimulationOverlayProps> = ({
  livingFlies,
  maxFlies,
  generation,
  speed,
  isPaused
}) => {
  return (
    <div className="absolute top-3 left-3 z-10 pointer-events-none select-none">
      <div className="sci-panel bg-[#101722]/90 backdrop-blur-md px-3 py-2 text-xs space-y-1.5 border border-[#263342] shadow-lg pointer-events-auto">
        <div className="flex items-center justify-between gap-4 font-mono">
          <span className="text-[#8B9AAA] text-[11px]">ACTIVE POPULATION</span>
          <span className="text-[#35C8C0] font-bold text-sm">
            {livingFlies} <span className="text-[#5A6978] text-[10px]">/ {maxFlies}</span>
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 font-mono">
          <span className="text-[#8B9AAA] text-[11px]">CURRENT GENERATION</span>
          <span className="text-[#E8B94D] font-bold text-sm">G{generation}</span>
        </div>
        <div className="flex items-center justify-between gap-4 font-mono pt-0.5 border-t border-[#263342]">
          <span className="text-[#8B9AAA] text-[11px]">CLOCK SPEED</span>
          <span className="text-[#E8EDF4] font-medium">{speed.toFixed(1)}x</span>
        </div>
        <div className="flex items-center justify-between gap-4 font-mono">
          <span className="text-[#8B9AAA] text-[11px]">STATUS</span>
          <span
            className={`font-bold text-[11px] ${
              isPaused ? 'text-[#E8B94D]' : 'text-[#55C995]'
            }`}
          >
            {isPaused ? 'PAUSED' : 'RUNNING'}
          </span>
        </div>
      </div>
    </div>
  );
};
