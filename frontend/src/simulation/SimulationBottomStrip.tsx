import React, { useState } from 'react';
import { ChevronUp, ChevronDown, ListFilter, Activity, Heart, Skull, Dna, Clock, Users } from 'lucide-react';
import { SimulationEvent } from '../hooks/useSimulation';

interface SimulationBottomStripProps {
  metrics: Record<string, any> | undefined;
  events: SimulationEvent[];
  onSelectFly: (id: string) => void;
}

export const SimulationBottomStrip: React.FC<SimulationBottomStripProps> = ({
  metrics,
  events,
  onSelectFly
}) => {
  const [isLogExpanded, setIsLogExpanded] = useState(false);
  const [filterType, setFilterType] = useState<string>('ALL');

  const popSize = metrics?.population_size ?? 0;
  const births = metrics?.total_births ?? 0;
  const deaths = metrics?.total_deaths ?? 0;
  const avgLifespan = metrics?.average_lifespan ?? 0.0;
  const diversity = metrics?.genetic_diversity ?? 0.0;
  const reproRate = metrics?.reproduction_rate ?? 0.0;

  const filteredEvents = events.filter((ev) => {
    if (filterType === 'ALL') return true;
    return ev.type === filterType;
  });

  return (
    <div className="border-t border-[#263342] bg-[#101722] z-20 flex flex-col select-none">
      {/* Primary KPI Strip */}
      <div className="h-10 px-4 flex items-center justify-between text-xs font-mono">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Users size={13} className="text-[#35C8C0]" />
            <span className="text-[#8B9AAA]">Living:</span>
            <span className="text-[#E8EDF4] font-bold">{popSize}</span>
          </div>

          <div className="flex items-center gap-2">
            <Heart size={13} className="text-[#55C995]" />
            <span className="text-[#8B9AAA]">Births:</span>
            <span className="text-[#55C995] font-bold">{births}</span>
          </div>

          <div className="flex items-center gap-2">
            <Skull size={13} className="text-[#EF6262]" />
            <span className="text-[#8B9AAA]">Deaths:</span>
            <span className="text-[#EF6262] font-bold">{deaths}</span>
          </div>

          <div className="flex items-center gap-2">
            <Clock size={13} className="text-[#E8B94D]" />
            <span className="text-[#8B9AAA]">Avg Lifespan:</span>
            <span className="text-[#E8EDF4] font-bold">{avgLifespan.toFixed(1)}s</span>
          </div>

          <div className="flex items-center gap-2">
            <Dna size={13} className="text-[#8B7CFF]" />
            <span className="text-[#8B9AAA]">Diversity:</span>
            <span className="text-[#8B7CFF] font-bold">{diversity.toFixed(3)}</span>
          </div>

          <div className="hidden lg:flex items-center gap-2">
            <Activity size={13} className="text-[#35C8C0]" />
            <span className="text-[#8B9AAA]">Repro Rate:</span>
            <span className="text-[#35C8C0] font-bold">{reproRate.toFixed(1)}/min</span>
          </div>
        </div>

        {/* Toggle Live Event Log */}
        <button
          onClick={() => setIsLogExpanded(!isLogExpanded)}
          className={`sci-btn py-1 px-2.5 text-[11px] font-mono flex items-center gap-1.5 transition-colors ${
            isLogExpanded
              ? 'text-[#35C8C0] border-[#35C8C0]/40 bg-[#35C8C0]/10'
              : 'text-[#8B9AAA] hover:text-[#E8EDF4]'
          }`}
        >
          <span>Live Event Log ({events.length})</span>
          {isLogExpanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>
      </div>

      {/* Expandable Live Event Log Drawer */}
      {isLogExpanded && (
        <div className="border-t border-[#263342] bg-[#090D13] p-3 max-h-56 overflow-hidden flex flex-col">
          {/* Log Controls */}
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#263342]/60 text-[11px] font-mono">
            <div className="flex items-center gap-2 text-[#8B9AAA]">
              <ListFilter size={12} />
              <span>Filter:</span>
              {['ALL', 'EXPLOSION', 'BIRTH', 'DEATH', 'MUTATION', 'ENVIRONMENT'].map((t) => (
                <button
                  key={t}
                  onClick={() => setFilterType(t)}
                  className={`px-1.5 py-0.5 rounded transition-colors ${
                    filterType === t
                      ? 'bg-[#35C8C0]/20 text-[#35C8C0] font-bold'
                      : 'text-[#5A6978] hover:text-[#8B9AAA]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <span className="text-[#5A6978] text-[10px]">
              Showing {filteredEvents.length} events
            </span>
          </div>

          {/* Event Items List */}
          <div className="flex-1 overflow-y-auto space-y-1 pr-1 font-mono text-[11px]">
            {filteredEvents.length === 0 ? (
              <div className="text-center py-4 text-[#5A6978]">
                No events recorded for current filter.
              </div>
            ) : (
              filteredEvents.map((ev) => {
                const isExplosion = ev.type === 'EXPLOSION';
                const isDeath = ev.type === 'DEATH';
                const isBirth = ev.type === 'BIRTH';
                const isMut = ev.type === 'MUTATION';
                return (
                  <div
                    key={ev.id}
                    className={`flex items-center justify-between py-1 px-2 rounded bg-[#101722]/70 hover:bg-[#151E2A] border ${
                      isExplosion ? 'border-[#EF6262]/50 bg-[#EF6262]/5' : 'border-[#263342]/40'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[#5A6978] text-[10px] w-12">
                        {ev.timestamp.toFixed(1)}s
                      </span>
                      <span
                        className={`text-[9px] px-1 py-0.2 rounded font-bold uppercase ${
                          isExplosion
                            ? 'bg-[#EF6262]/30 text-[#EF6262] border border-[#EF6262]/50'
                            : isDeath
                            ? 'bg-[#EF6262]/20 text-[#EF6262]'
                            : isBirth
                            ? 'bg-[#55C995]/20 text-[#55C995]'
                            : isMut
                            ? 'bg-[#E8B94D]/20 text-[#E8B94D]'
                            : 'bg-[#8B7CFF]/20 text-[#8B7CFF]'
                        }`}
                      >
                        {ev.type}
                      </span>
                      <span className={`font-medium ${isExplosion ? 'text-[#EF6262]' : 'text-[#E8EDF4]'}`}>
                        {ev.title}
                      </span>
                      <span className="text-[#8B9AAA] text-[10px] hidden md:inline">
                        — {ev.description}
                      </span>
                    </div>

                    {ev.fly_id && (
                      <button
                        onClick={() => onSelectFly(ev.fly_id!)}
                        className="text-[#35C8C0] hover:underline text-[10px] ml-2"
                      >
                        Inspect {ev.fly_id} &rarr;
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
