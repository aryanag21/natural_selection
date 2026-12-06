import React from 'react';
import { Activity, Brain, Cpu, Info } from 'lucide-react';

interface NeuralVisualizationProps {
  telemetry: any;
  biologicalProjection?: any;
}

export const NeuralVisualization: React.FC<NeuralVisualizationProps> = ({
  telemetry,
  biologicalProjection
}) => {
  if (!telemetry) {
    return (
      <div className="p-6 text-center text-gray-500 text-xs font-mono">
        Select a fly in the simulation to observe live neural controller activity.
      </div>
    );
  }

  const units = telemetry.units || [];
  const neuropils = biologicalProjection?.neuropils || {};
  const isBio = biologicalProjection?.is_biological_connectome || false;

  return (
    <div className="space-y-4">
      {/* Model Fidelity Classification Notice */}
      <div className="panel p-3 border-l-4 border-cyan-500 text-xs">
        <div className="flex items-center gap-2 font-semibold text-cyan-400">
          <Brain size={14} />
          <span>Architecture: {telemetry.model_type || 'SIMPLIFIED_NEURAL_CONTROLLER'}</span>
        </div>
        <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
          {isBio
            ? 'Live biological connectome graph execution.'
            : 'Simplified sensory-interneuron-motor recurrent controller mapped onto Drosophila neuropil functional regions.'}
        </p>
      </div>

      {/* Drosophila Neuropil Activity Projection */}
      <div className="panel p-3">
        <div className="panel-header mb-2 -mx-3 -mt-3">
          <div className="flex items-center gap-1.5">
            <Cpu size={14} className="text-cyan-400" />
            <span>Biological Neuropil Projection</span>
          </div>
        </div>
        <div className="space-y-2 mt-2">
          {Object.entries(neuropils).map(([region, data]: [string, any]) => {
            const act = data.activity ?? 0.0;
            return (
              <div key={region} className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-gray-300 font-medium">{region}</span>
                  <span className="font-mono text-cyan-400">{(act * 100).toFixed(1)}%</span>
                </div>
                <div className="gauge-bar">
                  <div
                    className="gauge-fill bg-cyan-500"
                    style={{ width: `${Math.min(100, act * 100)}%` }}
                  />
                </div>
                <div className="text-[10px] text-gray-500 leading-tight">
                  {data.functional_role}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Individual Neural Units */}
      <div className="panel p-3">
        <div className="panel-header mb-2 -mx-3 -mt-3">
          <div className="flex items-center gap-1.5">
            <Activity size={14} className="text-amber-400" />
            <span>Active Processing Units ({units.length})</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {units.map((u: any) => {
            const act = u.activation ?? 0;
            return (
              <div
                key={u.unit_id}
                className="bg-[#161d2e] border border-[#242f45] p-2 rounded text-xs space-y-1"
              >
                <div className="flex justify-between items-center">
                  <span className="font-mono text-[11px] font-semibold text-gray-200">
                    {u.unit_id}
                  </span>
                  <span
                    className={`text-[9px] px-1 py-0.2 rounded font-mono ${
                      u.category === 'SENSORY'
                        ? 'bg-blue-500/20 text-blue-300'
                        : u.category === 'MOTOR'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-purple-500/20 text-purple-300'
                    }`}
                  >
                    {u.category}
                  </span>
                </div>
                <div className="gauge-bar">
                  <div
                    className="gauge-fill bg-amber-400"
                    style={{ width: `${Math.min(100, act * 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                  <span>{u.region.split(' ')[0]}</span>
                  <span>{(act * 100).toFixed(0)}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
