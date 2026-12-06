import React, { useState } from 'react';
import { Wind, AlertTriangle, Check } from 'lucide-react';

export const EnvironmentSettings: React.FC = () => {
  const [status, setStatus] = useState<string | null>(null);

  const triggerEvent = async (type: string, duration: number, intensity: number) => {
    try {
      const res = await fetch('/api/environment/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event_type: type, duration, intensity })
      });
      if (res.ok) {
        setStatus(`Successfully introduced ${type} into ecosystem!`);
        setTimeout(() => setStatus(null), 3500);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="panel p-4 space-y-4 max-w-xl">
      <div className="panel-header -mx-4 -mt-4 mb-2">Dynamic Environmental Disturbances</div>
      <p className="text-xs text-gray-400 leading-relaxed">
        Inject dynamic environmental events into the living simulation to apply immediate selective pressures.
      </p>

      {status && (
        <div className="p-2.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs flex items-center gap-2">
          <Check size={14} />
          <span>{status}</span>
        </div>
      )}

      <div className="space-y-3 pt-2">
        <div className="bg-[#161d2e] border border-[#242f45] p-3 rounded flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-gray-200 flex items-center gap-1.5">
              <Wind size={14} className="text-cyan-400" />
              <span>Gale Force Wind Storm</span>
            </div>
            <div className="text-[11px] text-gray-500 mt-0.5">
              Forces +3.5 m/s turbulent wind vector across arena for 20 seconds.
            </div>
          </div>
          <button
            onClick={() => triggerEvent('WIND_STORM', 20.0, 1.2)}
            className="btn-control btn-primary text-xs"
          >
            Trigger Storm
          </button>
        </div>

        <div className="bg-[#161d2e] border border-[#242f45] p-3 rounded flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-gray-200 flex items-center gap-1.5">
              <AlertTriangle size={14} className="text-amber-400" />
              <span>Severe Micro-Turbulence</span>
            </div>
            <div className="text-[11px] text-gray-500 mt-0.5">
              Triples aerodynamic rotational instability for 15 seconds.
            </div>
          </div>
          <button
            onClick={() => triggerEvent('WIND_STORM', 15.0, 2.0)}
            className="btn-control text-xs hover:border-amber-500/50 hover:text-amber-300"
          >
            Trigger Turbulence
          </button>
        </div>
      </div>
    </div>
  );
};
