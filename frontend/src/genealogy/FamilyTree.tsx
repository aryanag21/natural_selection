import React from 'react';
import { ArrowUp, ArrowDown, Users, Dna, Activity, HeartHandshake } from 'lucide-react';

interface FamilyTreeProps {
  treeData: any;
  onSelectFly: (id: string) => void;
}

export const FamilyTree: React.FC<FamilyTreeProps> = ({ treeData, onSelectFly }) => {
  if (!treeData || !treeData.focus) {
    return (
      <div className="h-full flex items-center justify-center p-8 text-center text-[#5A6978] text-xs font-mono">
        <div>
          <Users size={32} className="mx-auto mb-2 text-[#263342]" />
          <p className="text-[#8B9AAA]">No specimen selected for genealogy tracing.</p>
          <p className="text-[11px] text-[#5A6978] mt-1">
            Select a fly from the specimen ledger on the left to reconstruct its ancestral lineage.
          </p>
        </div>
      </div>
    );
  }

  const focus = treeData.focus;
  const ancestors = treeData.ancestors || [];
  const descendants = treeData.descendants || [];

  const directParents = ancestors.filter((a: any) => a.depth === 1);
  const grandparents = ancestors.filter((a: any) => a.depth === 2);
  const directChildren = descendants.filter((d: any) => d.depth === 1);

  return (
    <div className="space-y-6 max-w-4xl mx-auto select-none">
      {/* 1. Grandparents Layer (Depth = 2) */}
      {grandparents.length > 0 && (
        <div className="sci-panel p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase text-[#8B9AAA] border-b border-[#263342] pb-1.5">
            <ArrowUp size={12} className="text-[#8B7CFF]" />
            <span>Grandparent Lineage (Depth -2)</span>
          </div>
          <div className="flex flex-wrap gap-2.5 pt-1">
            {grandparents.map((g: any) => (
              <button
                key={g.record.fly_id}
                onClick={() => onSelectFly(g.record.fly_id)}
                className="sci-panel-secondary px-3 py-2 rounded text-left hover:border-[#8B7CFF] transition-all font-mono"
              >
                <div className="text-[#8B7CFF] font-bold text-xs">{g.record.fly_id}</div>
                <div className="text-[10px] text-[#8B9AAA]">Gen G{g.record.generation}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2. Direct Parents Layer (Depth = 1) */}
      <div className="sci-panel p-4 space-y-2">
        <div className="flex items-center justify-between border-b border-[#263342] pb-1.5 text-[11px] font-mono uppercase text-[#8B9AAA]">
          <div className="flex items-center gap-1.5">
            <ArrowUp size={12} className="text-[#35C8C0]" />
            <span>Direct Parents (Depth -1)</span>
          </div>
          <span>2 Parents per Offspring</span>
        </div>

        {directParents.length === 0 ? (
          <div className="py-2 text-xs font-mono text-[#5A6978]">
            Specimen is a Founding Individual (Generation 1 Founder — No prior simulation parents).
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 pt-1">
            {directParents.map((p: any, idx: number) => (
              <button
                key={p.record.fly_id}
                onClick={() => onSelectFly(p.record.fly_id)}
                className="sci-panel-secondary p-3 rounded text-left hover:border-[#35C8C0] transition-all font-mono"
              >
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-[#8B9AAA] font-semibold">
                    {idx === 0 ? 'PARENT A' : 'PARENT B'}
                  </span>
                  <span className="text-[10px] text-[#E8B94D]">G{p.record.generation}</span>
                </div>
                <div className="text-[#35C8C0] font-bold text-sm mt-0.5">{p.record.fly_id}</div>
                <div className="text-[10px] text-[#5A6978] mt-1">
                  Lifespan: {p.record.lifespan || p.record.birth_time}s &bull; Offspring: {p.record.offspring_ids?.length || 0}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 3. Central Focus Specimen Node */}
      <div className="sci-panel p-5 border-2 border-[#35C8C0] bg-[#101722] relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 px-3 py-1 bg-[#35C8C0]/20 text-[#35C8C0] text-[10px] font-mono font-bold uppercase tracking-wider rounded-bl">
          Focus Specimen
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#55C995]" />
              <h2 className="text-xl font-bold font-mono text-[#E8EDF4] uppercase">
                {focus.fly_id}
              </h2>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono text-[#8B9AAA] mt-1">
              <span>Generation: <strong className="text-[#E8B94D]">G{focus.generation}</strong></span>
              <span>&bull;</span>
              <span>Born: <strong>{focus.birth_time}s</strong></span>
              <span>&bull;</span>
              <span>Status: <strong className={focus.death_time ? 'text-[#EF6262]' : 'text-[#55C995]'}>
                {focus.death_time ? `Dead at ${focus.death_time}s` : 'Active'}
              </strong></span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="sci-panel-secondary px-3 py-1.5 text-center font-mono">
              <div className="text-[10px] text-[#8B9AAA]">OFFSPRING</div>
              <div className="text-base font-bold text-[#55C995]">{focus.offspring_ids?.length || 0}</div>
            </div>

            <div className="sci-panel-secondary px-3 py-1.5 text-center font-mono">
              <div className="text-[10px] text-[#8B9AAA]">MUTATIONS</div>
              <div className="text-base font-bold text-[#E8B94D]">{focus.mutation_count || 0}</div>
            </div>
          </div>
        </div>

        {focus.is_random_genome && (
          <div className="mt-3 p-2 rounded bg-[#EF6262]/15 border border-[#EF6262]/40 text-xs text-[#EF6262] font-mono">
            &bull; 0.1% Full Random Genome Synthesized Lineage
          </div>
        )}
      </div>

      {/* 4. Direct Offspring & Descendants Layer (Depth = 1+) */}
      <div className="sci-panel p-4 space-y-2">
        <div className="flex items-center justify-between border-b border-[#263342] pb-1.5 text-[11px] font-mono uppercase text-[#8B9AAA]">
          <div className="flex items-center gap-1.5 text-[#55C995]">
            <ArrowDown size={12} />
            <span>Offspring & Descendants ({descendants.length - 1} records)</span>
          </div>
          <span>Lineage Success</span>
        </div>

        {directChildren.length === 0 ? (
          <div className="py-3 text-xs font-mono text-[#5A6978]">
            No direct offspring recorded for this specimen yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
            {directChildren.map((child: any) => (
              <button
                key={child.record.fly_id}
                onClick={() => onSelectFly(child.record.fly_id)}
                className="sci-panel-secondary p-2.5 rounded text-left hover:border-[#55C995] transition-all font-mono"
              >
                <div className="flex justify-between items-center">
                  <span className="text-[#55C995] font-bold text-xs">{child.record.fly_id}</span>
                  <span className="text-[10px] text-[#E8B94D]">G{child.record.generation}</span>
                </div>
                <div className="text-[10px] text-[#5A6978] mt-1">
                  Born: {child.record.birth_time}s &bull; Offspring: {child.record.offspring_ids?.length || 0}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
