import React from 'react';
import { Compass, Navigation, Gauge, Zap } from 'lucide-react';

interface FlyMovementProps {
  position?: [number, number, number];
  velocity?: [number, number, number];
  speed?: number;
  orientation?: [number, number, number];
  energyExpenditure?: number;
  mass?: number;
  drag?: number;
  maxThrust?: number;
}

export const FlyMovement: React.FC<FlyMovementProps> = ({
  position = [0, 0, 0],
  velocity = [0, 0, 0],
  speed = 0,
  orientation = [0, 0, 0],
  energyExpenditure = 0.2,
  mass = 0.15,
  drag = 0.22,
  maxThrust = 2.8
}) => {
  return (
    <div className="sci-panel p-3.5 space-y-3">
      <div className="section-heading text-[#8B9AAA] border-b border-[#263342] pb-1.5 flex items-center justify-between">
        <span>Movement & Aerodynamics</span>
        <span className="text-[10px] font-mono text-[#35C8C0]">3D KINEMATICS</span>
      </div>

      {/* Position and Velocity Vectors */}
      <div className="grid grid-cols-2 gap-2 text-xs font-mono">
        <div className="sci-panel-secondary p-2.5 space-y-1">
          <div className="text-[10px] text-[#8B9AAA] flex items-center gap-1">
            <Compass size={11} className="text-[#35C8C0]" />
            <span>POSITION (X, Y, Z)</span>
          </div>
          <div className="text-[#E8EDF4] font-bold text-[11px]">
            [{position[0].toFixed(1)}, {position[1].toFixed(1)}, {position[2].toFixed(1)}]
          </div>
        </div>

        <div className="sci-panel-secondary p-2.5 space-y-1">
          <div className="text-[10px] text-[#8B9AAA] flex items-center gap-1">
            <Navigation size={11} className="text-[#8B7CFF]" />
            <span>VELOCITY (Vx, Vy, Vz)</span>
          </div>
          <div className="text-[#E8EDF4] font-bold text-[11px]">
            [{velocity[0].toFixed(1)}, {velocity[1].toFixed(1)}, {velocity[2].toFixed(1)}]
          </div>
        </div>
      </div>

      {/* Physical Parameters */}
      <div className="grid grid-cols-3 gap-2 text-xs font-mono">
        <div className="sci-panel-secondary p-2 text-center">
          <div className="text-[10px] text-[#8B9AAA]">BODY MASS</div>
          <div className="text-[#E8EDF4] font-bold">{mass.toFixed(3)} u</div>
        </div>

        <div className="sci-panel-secondary p-2 text-center">
          <div className="text-[10px] text-[#8B9AAA]">DRAG COEFF</div>
          <div className="text-[#E8EDF4] font-bold">{drag.toFixed(3)}</div>
        </div>

        <div className="sci-panel-secondary p-2 text-center">
          <div className="text-[10px] text-[#8B9AAA]">MAX THRUST</div>
          <div className="text-[#55C995] font-bold">{maxThrust.toFixed(2)} N</div>
        </div>
      </div>

      {/* Orientation Angles */}
      <div className="sci-panel-secondary p-2.5 text-xs font-mono flex justify-between items-center">
        <span className="text-[#8B9AAA] text-[11px]">ATTITUDE (Pitch, Yaw, Roll):</span>
        <span className="text-[#E8EDF4] font-bold">
          {(orientation[0] * 57.3).toFixed(0)}&deg;, {(orientation[1] * 57.3).toFixed(0)}&deg;, {(orientation[2] * 57.3).toFixed(0)}&deg;
        </span>
      </div>
    </div>
  );
};
