import React from 'react';

export const GeneticsSettings: React.FC = () => {
  return (
    <div className="panel p-4 space-y-4 max-w-xl">
      <div className="panel-header -mx-4 -mt-4 mb-2">Heredity & Mutation Rates</div>
      <div className="space-y-3 text-xs">
        <div className="space-y-1">
          <label className="text-gray-300 font-medium">Per-Gene Micro-Mutation Probability</label>
          <input
            type="text"
            disabled
            value="1.0% (0.01)"
            className="w-full bg-[#161d2e] border border-[#242f45] rounded p-2 font-mono text-gray-400"
          />
          <span className="text-[10px] text-gray-500">
            Independent odds that any given gene undergoes Gaussian perturbation.
          </span>
        </div>

        <div className="space-y-1">
          <label className="text-gray-300 font-medium">Mutation Magnitude (&sigma;)</label>
          <input
            type="text"
            disabled
            value="±0.05"
            className="w-full bg-[#161d2e] border border-[#242f45] rounded p-2 font-mono text-gray-400"
          />
          <span className="text-[10px] text-gray-500">
            Standard deviation of micro-mutation perturbation clamped to [0.0, 1.0].
          </span>
        </div>

        <div className="space-y-1">
          <label className="text-gray-300 font-medium">Full Random Genome Event Probability</label>
          <input
            type="text"
            disabled
            value="0.1% (0.001)"
            className="w-full bg-[#161d2e] border border-[#242f45] rounded p-2 font-mono text-gray-400"
          />
          <span className="text-[10px] text-gray-500">
            Probability an offspring receives a completely de novo randomized genome.
          </span>
        </div>
      </div>
    </div>
  );
};
