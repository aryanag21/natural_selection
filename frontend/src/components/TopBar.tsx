import React from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { SimulationFrame } from '../hooks/useSimulation';

interface TopBarProps {
  isConnected: boolean;
  frame: SimulationFrame | null;
  activeWorkspaceName: string;
  onTogglePause: () => void;
  onReset: () => void;
  onSetSpeed: (speed: number) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  isConnected,
  frame,
  activeWorkspaceName,
  onTogglePause,
  onReset,
  onSetSpeed
}) => {
  const isPaused = frame?.is_paused ?? false;
  const speed = frame?.speed_multiplier ?? 1.0;
  const popCount = frame?.population_size ?? 0;
  const maxPop = frame?.metrics?.carrying_capacity || 300;
  const simTime = frame?.time ?? 0.0;
  const highestGen = frame?.metrics?.current_generation ?? 1;

  return (
    <header className="h-12 border-b border-[#263342] bg-[#101722] px-4 flex items-center justify-between z-30 select-none">
      {/* Left: Brand Identity */}
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 rounded-md bg-[#151E2A] border border-[#263342] flex items-center justify-center text-sm shadow-sm">
          🪰
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-bold text-[14px] tracking-tight text-[#E8EDF4]">
            Natural Selection
          </span>
          <span className="text-[11px] font-mono text-[#8B9AAA] font-medium">
            v0.1
          </span>
        </div>
      </div>

      {/* Centre: Workspace Title & Simulation Status */}
      <div className="flex items-center gap-3">
        <span className="text-[13px] font-semibold text-[#E8EDF4] uppercase tracking-wider">
          {activeWorkspaceName}
        </span>
        <div className="h-3 w-[1px] bg-[#263342]" />
        <div className="flex items-center gap-1.5 text-xs font-mono">
          <span
            className={`status-dot ${
              !isConnected ? 'offline' : isPaused ? 'paused' : 'live'
            }`}
          />
          <span
            className={`text-[11px] uppercase tracking-wider font-semibold ${
              !isConnected
                ? 'text-[#EF6262]'
                : isPaused
                ? 'text-[#E8B94D]'
                : 'text-[#55C995]'
            }`}
          >
            {!isConnected ? 'CONNECTING' : isPaused ? 'PAUSED' : 'RUNNING (30Hz)'}
          </span>
        </div>
      </div>

      {/* Right: Key Telemetry & Primary Controls */}
      <div className="flex items-center gap-4 text-xs">
        {/* Telemetry counters */}
        <div className="flex items-center gap-4 text-[12px] font-mono">
          <div>
            <span className="text-[#8B9AAA]">T: </span>
            <span className="font-bold text-[#55C995]">{simTime.toFixed(1)}s</span>
          </div>

          <div>
            <span className="text-[#8B9AAA]">GEN: </span>
            <span className="font-bold text-[#E8B94D]">G{highestGen}</span>
          </div>

          <div>
            <span className="text-[#8B9AAA]">POP: </span>
            <span className="font-bold text-[#35C8C0]">{popCount}</span>
            <span className="text-[#5A6978] text-[10px]">/{maxPop}</span>
          </div>
        </div>

        <div className="h-4 w-[1px] bg-[#263342]" />

        {/* Speed multiplier selector */}
        <div className="flex items-center bg-[#151E2A] border border-[#263342] rounded-md p-0.5 text-xs font-mono">
          {[0.5, 1.0, 2.0, 5.0].map((s) => (
            <button
              key={s}
              onClick={() => onSetSpeed(s)}
              className={`px-1.5 py-0.5 rounded text-[11px] transition-colors ${
                Math.abs(speed - s) < 0.05
                  ? 'bg-[#35C8C0]/20 text-[#35C8C0] font-bold'
                  : 'text-[#8B9AAA] hover:text-[#E8EDF4]'
              }`}
              title={`Run at ${s}x speed`}
            >
              {s}x
            </button>
          ))}
        </div>

        {/* Play/Pause Button */}
        <button
          onClick={onTogglePause}
          className={`sci-btn py-1 px-2.5 text-xs ${
            isPaused
              ? 'bg-[#E8B94D]/15 text-[#E8B94D] border-[#E8B94D]/40 hover:bg-[#E8B94D]/25'
              : 'bg-[#55C995]/15 text-[#55C995] border-[#55C995]/40 hover:bg-[#55C995]/25'
          }`}
          title={isPaused ? 'Resume Simulation' : 'Pause Simulation'}
        >
          {isPaused ? <Play size={13} /> : <Pause size={13} />}
          <span className="font-semibold">{isPaused ? 'Resume' : 'Pause'}</span>
        </button>

        {/* Reset Button */}
        <button
          onClick={onReset}
          className="sci-btn py-1 px-2.5 text-xs text-[#8B9AAA] hover:text-[#EF6262] hover:border-[#EF6262]/40"
          title="Reset Simulation to Initial Population"
        >
          <RotateCcw size={13} />
          <span>Reset</span>
        </button>
      </div>
    </header>
  );
};
