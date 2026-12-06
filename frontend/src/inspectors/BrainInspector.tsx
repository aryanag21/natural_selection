import React from 'react';
import { NeuralVisualization } from '../simulation/NeuralVisualization';
import { AlertTriangle, Flame, ShieldAlert, HeartPulse } from 'lucide-react';

interface BrainInspectorProps {
  telemetry: any;
  biologicalProjection?: any;
}

export const BrainInspector: React.FC<BrainInspectorProps> = ({
  telemetry,
  biologicalProjection
}) => {
  if (!telemetry) {
    return <div className="text-gray-500 text-xs font-mono">No telemetry data.</div>;
  }

  const fear = telemetry.fear ?? 0;
  const urgency = telemetry.urgency ?? 0;
  const instability = telemetry.instability ?? 0;

  return (
    <div className="space-y-4">
      {/* Internal State Gauges */}
      <div className="grid grid-cols-3 gap-2">
        <div className="panel p-2.5 text-center">
          <div className="flex items-center justify-center gap-1 text-[11px] text-gray-400 mb-1">
            <ShieldAlert size={12} className="text-rose-400" />
            <span>Fear</span>
          </div>
          <div className="text-lg font-bold font-mono text-rose-400">{fear.toFixed(1)}</div>
          <div className="gauge-bar mt-1.5">
            <div className="gauge-fill bg-rose-500" style={{ width: `${Math.min(100, fear)}%` }} />
          </div>
        </div>

        <div className="panel p-2.5 text-center">
          <div className="flex items-center justify-center gap-1 text-[11px] text-gray-400 mb-1">
            <Flame size={12} className="text-amber-400" />
            <span>Urgency</span>
          </div>
          <div className="text-lg font-bold font-mono text-amber-400">{urgency.toFixed(1)}</div>
          <div className="gauge-bar mt-1.5">
            <div className="gauge-fill bg-amber-500" style={{ width: `${Math.min(100, urgency)}%` }} />
          </div>
        </div>

        <div className="panel p-2.5 text-center">
          <div className="flex items-center justify-center gap-1 text-[11px] text-gray-400 mb-1">
            <AlertTriangle size={12} className="text-orange-400" />
            <span>Instability</span>
          </div>
          <div className="text-lg font-bold font-mono text-orange-400">{instability.toFixed(1)}</div>
          <div className="gauge-bar mt-1.5">
            <div className="gauge-fill bg-orange-500" style={{ width: `${Math.min(100, instability)}%` }} />
          </div>
        </div>
      </div>

      {/* Embedded Neuropil & Processing Units */}
      <NeuralVisualization
        telemetry={telemetry}
        biologicalProjection={biologicalProjection}
      />
    </div>
  );
};
