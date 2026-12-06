import React from 'react';
import { Brain, Cpu, Activity, AlertTriangle } from 'lucide-react';

interface FlyBrainProps {
  telemetry: any;
  biologicalProjection: any;
}

export const FlyBrain: React.FC<FlyBrainProps> = ({
  telemetry,
  biologicalProjection
}) => {
  if (!telemetry) {
    return <div className="text-xs text-[#8B9AAA] font-mono">No neural telemetry available.</div>;
  }

  const neuropils = biologicalProjection?.neuropils || {};
  const units = telemetry.units || [];
  const isBio = biologicalProjection?.is_biological_connectome || false;

  return (
    <div className="sci-panel p-3.5 space-y-3.5">
      {/* Architecture Disclaimer */}
      <div className="p-2.5 rounded bg-[#35C8C0]/10 border border-[#35C8C0]/30 text-xs text-[#35C8C0] font-mono flex items-start gap-2">
        <Brain size={15} className="flex-shrink-0 mt-0.5" />
        <div className="text-[11px] leading-relaxed">
          <span className="font-bold">CONTROLLER ARCHITECTURE: </span>
          {isBio ? 'BIOLOGICAL CONNECTOME' : 'SIMPLIFIED RECURRENT SENSORIMOTOR NETWORK'}
          <p className="text-[10px] text-[#8B9AAA] mt-0.5">
            Internal computational states projected onto biological Drosophila neuropil regions.
          </p>
        </div>
      </div>

      {/* Drosophila Neuropil Regions */}
      <div className="space-y-2">
        <div className="section-heading text-[#8B9AAA] border-b border-[#263342] pb-1 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[#35C8C0]">
            <Cpu size={12} />
            <span>Neuropil Regional Activity</span>
          </div>
          <span className="text-[10px] font-mono text-[#5A6978]">5 REGIONS</span>
        </div>

        <div className="space-y-2 mt-1">
          {Object.entries(neuropils).map(([region, data]: [string, any]) => {
            const act = data.activity ?? 0.0;
            return (
              <div key={region} className="space-y-1">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-[#E8EDF4] font-medium">{region}</span>
                  <span className="text-[#35C8C0] font-bold">{(act * 100).toFixed(1)}%</span>
                </div>
                <div className="gauge-track">
                  <div
                    className="gauge-fill bg-[#35C8C0]"
                    style={{ width: `${Math.min(100, act * 100)}%` }}
                  />
                </div>
                <div className="text-[10px] text-[#5A6978] leading-tight font-sans">
                  {data.functional_role}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Discrete Processing Units */}
      <div className="space-y-2 pt-1 border-t border-[#263342]">
        <div className="section-heading text-[#8B9AAA] pb-1 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[#E8B94D]">
            <Activity size={12} />
            <span>Active Neuronal Units ({units.length})</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          {units.map((u: any) => {
            const act = u.activation ?? 0;
            return (
              <div
                key={u.unit_id}
                className="sci-panel-secondary p-2 space-y-1"
              >
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-[#E8EDF4] font-bold">{u.unit_id}</span>
                  <span
                    className={`text-[8px] px-1 py-0.2 rounded font-bold uppercase ${
                      u.category === 'SENSORY'
                        ? 'bg-[#35C8C0]/15 text-[#35C8C0]'
                        : u.category === 'MOTOR'
                        ? 'bg-[#55C995]/15 text-[#55C995]'
                        : 'bg-[#8B7CFF]/15 text-[#8B7CFF]'
                    }`}
                  >
                    {u.category}
                  </span>
                </div>
                <div className="gauge-track">
                  <div
                    className="gauge-fill bg-[#E8B94D]"
                    style={{ width: `${Math.min(100, act * 100)}%` }}
                  />
                </div>
                <div className="text-[9px] text-[#5A6978] text-right font-bold">
                  {(act * 100).toFixed(0)}%
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
