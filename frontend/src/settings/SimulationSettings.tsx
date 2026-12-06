import React from 'react';

export const SimulationSettings: React.FC = () => {
  return (
    <div className="panel p-4 space-y-4 max-w-xl">
      <div className="panel-header -mx-4 -mt-4 mb-2">Terminal Condition & Physics Parameters</div>
      <div className="space-y-3 text-xs">
        <div className="space-y-1">
          <label className="text-gray-300 font-medium">Zero-Movement Stall Threshold (u/s)</label>
          <input
            type="number"
            disabled
            value={0.08}
            className="w-full bg-[#161d2e] border border-[#242f45] rounded p-2 font-mono text-gray-400"
          />
          <span className="text-[10px] text-gray-500">
            Speed below this threshold triggers urgency escalation and eventual terminal explosion.
          </span>
        </div>

        <div className="space-y-1">
          <label className="text-gray-300 font-medium">Zero-Movement Grace Period (seconds)</label>
          <input
            type="number"
            disabled
            value={1.5}
            className="w-full bg-[#161d2e] border border-[#242f45] rounded p-2 font-mono text-gray-400"
          />
          <span className="text-[10px] text-gray-500">
            Consecutive duration permitted before catastrophic terminal event triggers.
          </span>
        </div>

        <div className="space-y-1">
          <label className="text-gray-300 font-medium">Carrying Capacity Limit</label>
          <input
            type="number"
            disabled
            value={300}
            className="w-full bg-[#161d2e] border border-[#242f45] rounded p-2 font-mono text-gray-400"
          />
          <span className="text-[10px] text-gray-500">
            Maximum simultaneous living fly population supported.
          </span>
        </div>
      </div>
    </div>
  );
};
