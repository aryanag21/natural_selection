import React, { useState } from 'react';
import { SimulationScene } from './SimulationScene';
import { SimulationOverlay } from './SimulationOverlay';
import { SimulationToolbar } from './SimulationToolbar';
import { VisualQuality } from './FlyRenderer';
import { ColorMode } from '../components/SimulationControls';
import { SimulationFrame } from '../hooks/useSimulation';

interface SimulationCanvasProps {
  frame: SimulationFrame | null;
  selectedFlyId: string | null;
  onSelectFly: (id: string | null) => void;
  isPinned: boolean;
}

export const SimulationCanvas: React.FC<SimulationCanvasProps> = ({
  frame,
  selectedFlyId,
  onSelectFly,
  isPinned
}) => {
  const [colorMode, setColorMode] = useState<ColorMode>('fear');
  const [quality, setQuality] = useState<VisualQuality>('high');
  const [showTrails, setShowTrails] = useState<boolean>(true);
  const [showEnvironment, setShowEnvironment] = useState<boolean>(true);
  const [isFollowingFly, setIsFollowingFly] = useState<boolean>(false);

  const handleResetCamera = () => {
    if (typeof (window as any).__resetSimulationCamera === 'function') {
      (window as any).__resetSimulationCamera();
    }
  };

  const handleToggleFollow = () => {
    setIsFollowingFly(!isFollowingFly);
  };

  return (
    <div
      className="relative w-full h-full flex-1 bg-[#090D13] overflow-hidden min-h-[400px]"
      style={{ minHeight: '400px', width: '100%', height: '100%', position: 'relative', display: 'flex' }}
    >
      {/* Top-Left Telemetry Overlay */}
      <SimulationOverlay
        livingFlies={frame?.population_size ?? 0}
        maxFlies={frame?.metrics?.carrying_capacity || 300}
        generation={frame?.metrics?.current_generation ?? 1}
        speed={frame?.speed_multiplier ?? 1.0}
        isPaused={frame?.is_paused ?? false}
      />

      {/* Top-Right Simulation Toolbar */}
      <SimulationToolbar
        colorMode={colorMode}
        onChangeColorMode={setColorMode}
        showTrails={showTrails}
        onToggleTrails={() => setShowTrails(!showTrails)}
        showEnvironment={showEnvironment}
        onToggleEnvironment={() => setShowEnvironment(!showEnvironment)}
        isFollowingFly={isFollowingFly}
        onToggleFollowFly={handleToggleFollow}
        hasSelectedFly={!!selectedFlyId}
        onResetCamera={handleResetCamera}
        quality={quality}
        onChangeQuality={setQuality}
      />

      {/* 3D WebGL Scene */}
      <SimulationScene
        frame={frame}
        selectedFlyId={selectedFlyId}
        onSelectFly={onSelectFly}
        colorMode={colorMode}
        showTrails={showTrails}
        showEnvironment={showEnvironment}
        isFollowingFly={isFollowingFly}
        isPinned={isPinned}
        quality={quality}
      />

      {/* Bottom-Left Scientific Color Mapping Key */}
      <div className="absolute bottom-3 left-3 z-10 sci-panel bg-[#101722]/90 backdrop-blur-md px-3 py-1.5 flex items-center gap-3.5 text-[11px] font-mono text-[#8B9AAA] border border-[#263342] shadow-md select-none">
        <span className="font-semibold text-[#E8EDF4]">State:</span>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#55C995] inline-block" />
          <span className="text-[#E8EDF4]">Calm</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#E8B94D] inline-block" />
          <span className="text-[#E8EDF4]">Urgency</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#f97316] inline-block" />
          <span className="text-[#E8EDF4]">Panic</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#EF6262] inline-block" />
          <span className="text-[#E8EDF4]">Instability</span>
        </div>
      </div>
    </div>
  );
};
