import React from 'react';
import { Dna, AlertCircle, ArrowRightLeft } from 'lucide-react';

interface FlyInheritanceProps {
  genome: any;
  onSelectFly: (id: string) => void;
}

export const FlyInheritance: React.FC<FlyInheritanceProps> = ({
  genome,
  onSelectFly
}) => {
  if (!genome) {
    return <div className="text-xs text-[#8B9AAA] font-mono">No genome available.</div>;
  }

  const genes = genome.genes || {};
  const sources = genome.allele_sources || {};
  const isRandom = genome.is_random_genome || false;

  return (
    <div className="sci-panel p-3.5 space-y-3">
      {/* Header Info */}
      <div className="section-heading text-[#8B9AAA] border-b border-[#263342] pb-1.5 flex items-center justify-between">
        <span>Genetics & Allele Lineage</span>
        <span className="text-[10px] font-mono text-[#35C8C0]">HEREDITY</span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs font-mono">
        <div className="sci-panel-secondary p-2">
          <div className="text-[10px] text-[#8B9AAA]">GENOME ID</div>
          <div className="text-[#35C8C0] font-bold text-[11px] truncate">{genome.id}</div>
        </div>

        <div className="sci-panel-secondary p-2">
          <div className="text-[10px] text-[#8B9AAA]">GENERATION</div>
          <div className="text-[#E8B94D] font-bold text-[11px]">G{genome.generation}</div>
        </div>
      </div>

      {isRandom && (
        <div className="p-2.5 rounded bg-[#EF6262]/15 border border-[#EF6262]/40 text-xs text-[#EF6262] font-mono flex items-center gap-2">
          <AlertCircle size={14} className="flex-shrink-0" />
          <span>Full Random Genome Event (0.1% probability de novo synthesis)</span>
        </div>
      )}

      {/* Allele Inheritance Table */}
      <div className="space-y-1">
        <div className="text-[11px] font-mono text-[#8B9AAA] uppercase font-semibold">
          Allele Origin Mapping
        </div>
        <div className="border border-[#263342] rounded-md overflow-hidden">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#151E2A] text-[10px] text-[#8B9AAA] uppercase border-b border-[#263342]">
              <tr>
                <th className="py-1 px-2.5">Gene</th>
                <th className="py-1 px-2 text-center">Source</th>
                <th className="py-1 px-2.5 text-right">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#263342]/40 text-[11px]">
              {Object.entries(genes).map(([name, val]: [string, any]) => {
                const src = sources[name] || 'INITIAL';
                return (
                  <tr key={name} className="hover:bg-[#151E2A]/50">
                    <td className="py-1.5 px-2.5 text-[#E8EDF4] font-medium">
                      {name.replace('_', ' ')}
                    </td>
                    <td className="py-1.5 px-2 text-center">
                      <span
                        className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${
                          src === 'PARENT_A'
                            ? 'bg-[#35C8C0]/15 text-[#35C8C0]'
                            : src === 'PARENT_B'
                            ? 'bg-[#8B7CFF]/15 text-[#8B7CFF]'
                            : 'bg-[#5A6978]/20 text-[#8B9AAA]'
                        }`}
                      >
                        {src === 'PARENT_A' ? 'Parent A' : src === 'PARENT_B' ? 'Parent B' : src}
                      </span>
                    </td>
                    <td className="py-1.5 px-2.5 text-right font-bold text-[#35C8C0]">
                      {Number(val).toFixed(3)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
