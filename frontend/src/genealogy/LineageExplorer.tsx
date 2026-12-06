import React, { useState, useEffect } from 'react';
import { FamilyTree } from './FamilyTree';
import { Search, Filter, RefreshCw, Network, Users } from 'lucide-react';

interface LineageExplorerProps {
  selectedFlyId: string | null;
  onSelectFly: (id: string) => void;
}

export const LineageExplorer: React.FC<LineageExplorerProps> = ({
  selectedFlyId,
  onSelectFly
}) => {
  const [treeData, setTreeData] = useState<any | null>(null);
  const [recentRecords, setRecentRecords] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'LIVING' | 'DECEASED'>('ALL');
  const [sortBy, setSortBy] = useState<'OFFSPRING' | 'GEN' | 'NEWEST'>('OFFSPRING');
  const [loading, setLoading] = useState(false);

  const loadTree = async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/genealogy/${id}`);
      if (res.ok) {
        const data = await res.json();
        setTreeData(data);
      }
    } catch (e) {
      console.error('Failed to load genealogy node', e);
    } finally {
      setLoading(false);
    }
  };

  const loadLedger = async () => {
    try {
      const res = await fetch('/api/genealogy/tree');
      if (res.ok) {
        const data = await res.json();
        setRecentRecords(data.recent_records || []);
        // If nothing selected and records exist, select first one
        if (!selectedFlyId && data.recent_records && data.recent_records.length > 0) {
          onSelectFly(data.recent_records[0].fly_id);
        }
      }
    } catch (e) {
      console.error('Failed to load genealogy ledger', e);
    }
  };

  useEffect(() => {
    loadLedger();
  }, []);

  useEffect(() => {
    if (selectedFlyId) {
      loadTree(selectedFlyId);
    }
  }, [selectedFlyId]);

  // Filter & Sort
  const filteredRecords = recentRecords
    .filter((r) => {
      const matchesSearch = r.fly_id.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;
      if (statusFilter === 'LIVING') return r.death_time === null;
      if (statusFilter === 'DECEASED') return r.death_time !== null;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'OFFSPRING') {
        return (b.offspring_ids?.length || 0) - (a.offspring_ids?.length || 0);
      }
      if (sortBy === 'GEN') {
        return b.generation - a.generation;
      }
      return b.birth_time - a.birth_time;
    });

  return (
    <div className="flex-1 flex overflow-hidden select-none bg-[#090D13]">
      {/* Left Specimen Ledger Sidebar */}
      <div className="w-80 border-r border-[#263342] bg-[#101722] flex flex-col p-3.5 overflow-hidden">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#8B9AAA] font-semibold">
            <Network size={14} className="text-[#35C8C0]" />
            <span>Genealogy Ledger</span>
          </div>
          <button
            onClick={loadLedger}
            className="text-[#8B9AAA] hover:text-[#E8EDF4] p-1 rounded"
            title="Refresh Ledger"
          >
            <RefreshCw size={13} />
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-2.5">
          <Search size={13} className="absolute left-2.5 top-2.5 text-[#5A6978]" />
          <input
            type="text"
            placeholder="Search specimen ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sci-input pl-8 text-xs py-1.5"
          />
        </div>

        {/* Filters & Sorting */}
        <div className="flex items-center justify-between gap-1 mb-3 text-[10px] font-mono text-[#8B9AAA]">
          <div className="flex bg-[#151E2A] rounded p-0.5 border border-[#263342]">
            {(['ALL', 'LIVING', 'DECEASED'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-1.5 py-0.5 rounded transition-colors ${
                  statusFilter === s
                    ? 'bg-[#35C8C0]/20 text-[#35C8C0] font-bold'
                    : 'text-[#8B9AAA] hover:text-[#E8EDF4]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="sci-select text-[10px] py-0.5 px-1 font-mono text-[#8B9AAA]"
          >
            <option value="OFFSPRING">Sort: Offspring</option>
            <option value="GEN">Sort: Generation</option>
            <option value="NEWEST">Sort: Newest</option>
          </select>
        </div>

        {/* List of Specimens */}
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {filteredRecords.length === 0 ? (
            <div className="text-center py-6 text-[#5A6978] text-xs font-mono">
              No matching lineage records found.
            </div>
          ) : (
            filteredRecords.map((rec) => {
              const isSelected = rec.fly_id === selectedFlyId;
              const isDeceased = rec.death_time !== null;
              const offspringCount = rec.offspring_ids?.length || 0;

              return (
                <button
                  key={rec.fly_id}
                  onClick={() => onSelectFly(rec.fly_id)}
                  className={`w-full text-left p-2.5 rounded-md border text-xs font-mono transition-all ${
                    isSelected
                      ? 'bg-[#35C8C0]/15 border-[#35C8C0] text-[#E8EDF4] shadow-sm'
                      : 'bg-[#151E2A]/70 border-[#263342] text-[#8B9AAA] hover:border-[#35C8C0]/50 hover:text-[#E8EDF4]'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#E8EDF4]">{rec.fly_id}</span>
                    <span className="text-[#E8B94D] text-[11px] font-bold">G{rec.generation}</span>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-[#5A6978] mt-1">
                    <span>
                      Offspring: <strong className="text-[#55C995]">{offspringCount}</strong>
                    </span>
                    <span className={isDeceased ? 'text-[#EF6262]' : 'text-[#55C995]'}>
                      {isDeceased ? 'Deceased' : 'Alive'}
                    </span>
                  </div>

                  {rec.is_random_genome && (
                    <div className="text-[9px] text-[#EF6262] font-semibold mt-1">
                      &bull; 0.1% Random Genome
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Family Tree Viewer */}
      <div className="flex-1 p-6 overflow-y-auto bg-[#090D13]">
        <FamilyTree treeData={treeData} onSelectFly={onSelectFly} />
      </div>
    </div>
  );
};
