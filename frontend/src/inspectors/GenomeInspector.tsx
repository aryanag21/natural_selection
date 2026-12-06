import React from 'react';
import { Dna, AlertCircle } from 'lucide-react';

interface GenomeInspectorProps {
  genome: any;
}

export const GenomeInspector: React.FC<GenomeInspectorProps> = ({ genome }) => {
  if (!genome) {
    return <div className="text-gray-500 text-xs font-mono">No genome available.</div>;
  }

  const genes = genome.genes || {};
  const sources = genome.allele_sources || {};
  const mutations = genome.mutations || [];

  return (
    <div className="space-y-4">
      {/* Genome Header */}
      <div className="flex items-center justify-between panel p-2.5 text-xs font-mono">
        <div>
          <span className="text-gray-500">ID: </span>
          <span className="text-cyan-400 font-bold">{genome.id}</span>
        </div>
        <div>
          <span className="text-gray-500">Generation: </span>
          <span className="text-amber-400 font-bold">G{genome.generation}</span>
        </div>
        {genome.is_random_genome && (
          <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-semibold">
            RANDOM GENOME EVENT (0.1%)
          </span>
        )}
      </div>

      {/* Gene breakdown */}
      <div className="panel p-3">
        <div className="panel-header mb-2 -mx-3 -mt-3">
          <div className="flex items-center gap-1.5">
            <Dna size={14} className="text-cyan-400" />
            <span>Heritable Alleles (13 Genes)</span>
          </div>
        </div>
        <div className="space-y-2 mt-2">
          {Object.entries(genes).map(([name, val]: [string, any]) => {
            const v = Number(val);
            const src = sources[name] || 'UNKNOWN';
            return (
              <div key={name} className="space-y-0.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-300 font-mono text-[11px]">{name}</span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[9px] px-1 rounded font-mono ${
                        src === 'PARENT_A'
                          ? 'bg-blue-500/20 text-blue-300'
                          : src === 'PARENT_B'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {src}
                    </span>
                    <span className="font-mono text-cyan-300 text-[11px] font-bold">
                      {v.toFixed(3)}
                    </span>
                  </div>
                </div>
                <div className="gauge-bar">
                  <div
                    className="gauge-fill bg-cyan-500"
                    style={{ width: `${Math.min(100, v * 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mutation records */}
      {mutations.length > 0 && (
        <div className="panel p-3">
          <div className="panel-header mb-2 -mx-3 -mt-3 text-amber-400">
            <div className="flex items-center gap-1.5">
              <AlertCircle size={14} />
              <span>Mutation Ledger ({mutations.length})</span>
            </div>
          </div>
          <div className="space-y-1.5 mt-2">
            {mutations.map((m: any, idx: number) => (
              <div
                key={idx}
                className="bg-[#161d2e] border border-[#242f45] p-2 rounded text-[11px] font-mono flex justify-between"
              >
                <span className="text-gray-300">{m.gene}</span>
                <span className="text-gray-500">
                  {m.old_value} &rarr; <span className="text-amber-400">{m.new_value}</span> (
                  {m.delta > 0 ? `+${m.delta}` : m.delta})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
