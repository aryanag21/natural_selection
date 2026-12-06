import React from 'react';
import { RotateCcw, Video, Sparkles, Box, Palette, Gauge } from 'lucide-react';
import { ColorMode } from '../components/SimulationControls';
import { VisualQuality } from './FlyRenderer';

interface SimulationToolbarProps {
  colorMode: ColorMode;
  onChangeColorMode: (mode: ColorMode) => void;
  showTrails: boolean;
  onToggleTrails: () => void;
  showEnvironment: boolean;
  onToggleEnvironment: () => void;
  isFollowingFly: boolean;
  onToggleFollowFly: () => void;
  hasSelectedFly: boolean;
  onResetCamera: () => void;
  quality: VisualQuality;
  onChangeQuality: (quality: VisualQuality) => void;
}

export const SimulationToolbar: React.FC<SimulationToolbarProps> = ({
  colorMode,
  onChangeColorMode,
  showTrails,
  onToggleTrails,
  showEnvironment,
  onToggleEnvironment,
  isFollowingFly,
  onToggleFollowFly,
  hasSelectedFly,
  onResetCamera,
  quality,
  onChangeQuality
}) => {
  return (
    <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 select-none">
      {/* Visual Quality Selector */}
      <div className="sci-panel bg-[#101722]/90 backdrop-blur-md px-2.5 py-1 text-xs flex items-center gap-1.5 border border-[#263342]">
        <Gauge size={13} className="text-[#35C8C0]" />
        <span className="text-[#8B9AAA] text-[11px]">Quality:</span>
        <select
          value={quality}
          onChange={(e) => onChangeQuality(e.target.value as VisualQuality)}
          className="sci-select text-[11px] py-0.5 px-1.5 font-mono text-[#E8EDF4]"
          title="Adaptive visual quality to sustain 60 FPS"
        >
          <option value="high">HIGH (All particles, 2x DPR)</option>
          <option value="medium">MED (Optimized particles & trails)</option>
          <option value="low">LOW (Max FPS, basic particles)</option>
        </select>
      </div>

      {/* Color Shading Dropdown */}
      <div className="sci-panel bg-[#101722]/90 backdrop-blur-md px-2.5 py-1 text-xs flex items-center gap-1.5 border border-[#263342]">
        <Palette size={13} className="text-[#35C8C0]" />
        <span className="text-[#8B9AAA] text-[11px]">Shading:</span>
        <select
          value={colorMode}
          onChange={(e) => onChangeColorMode(e.target.value as ColorMode)}
          className="sci-select text-[11px] py-0.5 px-1.5 font-mono text-[#E8EDF4]"
        >
          <option value="fear">Fear / Urgency (State)</option>
          <option value="energy">Metabolic Energy</option>
          <option value="fatigue">Muscle Fatigue</option>
          <option value="wing_strength">Wing Strength Gene</option>
          <option value="flight_stability">Stability Gene</option>
        </select>
      </div>

      {/* Flight Trails Toggle */}
      <button
        onClick={onToggleTrails}
        className={`sci-panel bg-[#101722]/90 backdrop-blur-md px-2.5 py-1 text-[11px] font-mono flex items-center gap-1.5 border transition-colors ${
          showTrails
            ? 'text-[#35C8C0] border-[#35C8C0]/50 bg-[#35C8C0]/10'
            : 'text-[#8B9AAA] border-[#263342] hover:text-[#E8EDF4]'
        }`}
        title="Toggle 3D Flight Trails"
      >
        <Sparkles size={13} />
        <span>Trails: {showTrails ? 'ON' : 'OFF'}</span>
      </button>

      {/* Environment Objects Toggle */}
      <button
        onClick={onToggleEnvironment}
        className={`sci-panel bg-[#101722]/90 backdrop-blur-md px-2.5 py-1 text-[11px] font-mono flex items-center gap-1.5 border transition-colors ${
          showEnvironment
            ? 'text-[#8B7CFF] border-[#8B7CFF]/50 bg-[#8B7CFF]/10'
            : 'text-[#8B9AAA] border-[#263342] hover:text-[#E8EDF4]'
        }`}
        title="Toggle Obstacles and Food Zones"
      >
        <Box size={13} />
        <span>Arena: {showEnvironment ? 'ON' : 'OFF'}</span>
      </button>

      {/* Follow Selected Fly Toggle */}
      <button
        onClick={onToggleFollowFly}
        disabled={!hasSelectedFly}
        className={`sci-panel bg-[#101722]/90 backdrop-blur-md px-2.5 py-1 text-[11px] font-mono flex items-center gap-1.5 border transition-colors ${
          !hasSelectedFly
            ? 'opacity-40 cursor-not-allowed border-[#263342] text-[#5A6978]'
            : isFollowingFly
            ? 'text-[#55C995] border-[#55C995]/50 bg-[#55C995]/15'
            : 'text-[#8B9AAA] border-[#263342] hover:text-[#E8EDF4]'
        }`}
        title={hasSelectedFly ? 'Track and follow selected fly' : 'Select a fly first to follow'}
      >
        <Video size={13} />
        <span>Follow: {isFollowingFly ? 'ACTIVE' : 'OFF'}</span>
      </button>

      {/* Reset Camera */}
      <button
        onClick={onResetCamera}
        className="sci-panel bg-[#101722]/90 backdrop-blur-md px-2.5 py-1 text-[11px] font-mono flex items-center gap-1.5 border border-[#263342] text-[#8B9AAA] hover:text-[#E8EDF4] transition-colors"
        title="Reset Camera to Elevated Overview"
      >
        <RotateCcw size={13} />
        <span>Reset View</span>
      </button>
    </div>
  );
};
