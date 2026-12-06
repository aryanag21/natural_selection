import React from 'react';
import { Layers, Eye, RefreshCw, Sparkles } from 'lucide-react';

export type ColorMode = 'fear' | 'energy' | 'fatigue' | 'wing_strength' | 'flight_stability';

interface SimulationControlsProps {
  colorMode: ColorMode;
  onChangeColorMode: (mode: ColorMode) => void;
  showTrails: boolean;
  onToggleTrails: () => void;
  onResetCamera: () => void;
}

export const SimulationControls: React.FC<SimulationControlsProps> = ({
  colorMode,
  onChangeColorMode,
  showTrails,
  onToggleTrails,
  onResetCamera
}) => {
  return (
    <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
      {/* Color mode selector */}
      <div className="panel flex items-center gap-1.5 px-2.5 py-1.5 text-xs">
        <Layers size={14} className="text-cyan-400" />
        <span className="text-gray-400 text-[11px]">Shading:</span>
        <select
          value={colorMode}
          onChange={(e) => onChangeColorMode(e.target.value as ColorMode)}
          className="bg-[#161d2e] border border-[#242f45] text-gray-200 text-xs rounded px-2 py-0.5 focus:outline-none focus:border-cyan-500 font-mono"
        >
          <option value="fear">Internal Fear / Urgency</option>
          <option value="energy">Energy Stores</option>
          <option value="fatigue">Muscle Fatigue</option>
          <option value="wing_strength">Wing Strength Gene</option>
          <option value="flight_stability">Flight Stability Gene</option>
        </select>
      </div>

      {/* Flight trails toggle */}
      <button
        onClick={onToggleTrails}
        className={`panel px-2.5 py-1.5 text-xs flex items-center gap-1.5 transition-colors ${
          showTrails ? 'text-cyan-400 border-cyan-500/40' : 'text-gray-400 hover:text-gray-200'
        }`}
        title="Toggle Trajectory Trails"
      >
        <Sparkles size={14} />
        <span>Trails: {showTrails ? 'ON' : 'OFF'}</span>
      </button>

      {/* Reset Camera */}
      <button
        onClick={onResetCamera}
        className="panel px-2.5 py-1.5 text-xs flex items-center gap-1.5 text-gray-400 hover:text-gray-200"
        title="Reset 3D Camera"
      >
        <RefreshCw size={14} />
        <span>Reset View</span>
      </button>
    </div>
  );
};
