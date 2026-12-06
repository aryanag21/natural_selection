import React from 'react';
import { GitBranch, UserCheck, Calendar } from 'lucide-react';

interface AncestryInspectorProps {
  details: any;
  onSelectFly: (id: string) => void;
}

export const AncestryInspector: React.FC<AncestryInspectorProps> = ({
  details,
  onSelectFly
}) => {
  if (!details) {
    return <div className="text-gray-500 text-xs font-mono">No ancestry records.</div>;
  }

  const pA = details.parent_a_id;
  const pB = details.parent_b_id;
  const offspringCount = details.offspring_count ?? 0;

  return (
    <div className="space-y-4">
      <div className="panel p-3">
        <div className="panel-header mb-2 -mx-3 -mt-3">
          <div className="flex items-center gap-1.5">
            <GitBranch size={14} className="text-cyan-400" />
            <span>Direct Parents</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <div className="bg-[#161d2e] border border-[#242f45] p-2.5 rounded text-xs">
            <div className="text-[10px] text-gray-500 uppercase font-semibold">Parent A</div>
            {pA ? (
              <button
                onClick={() => onSelectFly(pA)}
                className="mt-1 font-mono text-cyan-400 hover:underline font-bold block"
              >
                {pA}
              </button>
            ) : (
              <div className="text-gray-400 font-mono mt-1 text-[11px]">FOUNDER (Gen 1)</div>
            )}
          </div>

          <div className="bg-[#161d2e] border border-[#242f45] p-2.5 rounded text-xs">
            <div className="text-[10px] text-gray-500 uppercase font-semibold">Parent B</div>
            {pB ? (
              <button
                onClick={() => onSelectFly(pB)}
                className="mt-1 font-mono text-cyan-400 hover:underline font-bold block"
              >
                {pB}
              </button>
            ) : (
              <div className="text-gray-400 font-mono mt-1 text-[11px]">FOUNDER (Gen 1)</div>
            )}
          </div>
        </div>
      </div>

      <div className="panel p-3">
        <div className="panel-header mb-2 -mx-3 -mt-3">
          <div className="flex items-center gap-1.5">
            <UserCheck size={14} className="text-emerald-400" />
            <span>Reproductive Success</span>
          </div>
        </div>
        <div className="mt-2 text-xs space-y-1">
          <div className="flex justify-between">
            <span className="text-gray-400">Total Offspring Produced:</span>
            <span className="font-mono font-bold text-emerald-400 text-sm">
              {offspringCount}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Current Generation:</span>
            <span className="font-mono text-amber-400">G{details.generation}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Lifespan / Age:</span>
            <span className="font-mono text-cyan-400">{details.age}s</span>
          </div>
        </div>
      </div>
    </div>
  );
};
