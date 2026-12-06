import React, { useState } from 'react';
import { Eye, Dna, Brain, GitBranch, HeartPulse } from 'lucide-react';
import { FlyInspectorHeader } from './FlyInspectorHeader';
import { FlyCondition } from './FlyCondition';
import { FlyMovement } from './FlyMovement';
import { FlyPhysicalGenome } from './FlyPhysicalGenome';
import { FlyBehaviouralGenome } from './FlyBehaviouralGenome';
import { FlyInheritance } from './FlyInheritance';
import { FlyMutationHistory } from './FlyMutationHistory';
import { FlyLifecycle } from './FlyLifecycle';
import { FlyBrain } from './FlyBrain';

interface FlyInspectorProps {
  flyId: string | null;
  details: any | null;
  isPinned: boolean;
  onTogglePin: () => void;
  onClose: () => void;
  onSelectFly: (id: string) => void;
}

export type InspectorTab = 'overview' | 'genome' | 'brain' | 'lineage';

export const FlyInspector: React.FC<FlyInspectorProps> = ({
  flyId,
  details,
  isPinned,
  onTogglePin,
  onClose,
  onSelectFly
}) => {
  const [activeTab, setActiveTab] = useState<InspectorTab>('overview');

  if (!flyId) {
    return (
      <div className="w-96 border-l border-[#263342] bg-[#101722] flex flex-col items-center justify-center p-6 text-center text-[#8B9AAA] text-xs font-mono select-none">
        <Eye size={28} className="text-[#5A6978] mb-2" />
        <p className="text-[12px] text-[#E8EDF4] font-medium">No Specimen Selected</p>
        <p className="text-[11px] text-[#5A6978] mt-1 leading-relaxed">
          Click any fly in the 3D ecosystem to open its contextual physiological and genetic inspector.
        </p>
      </div>
    );
  }

  if (!details) {
    return (
      <div className="w-96 border-l border-[#263342] bg-[#101722] flex flex-col items-center justify-center p-6 text-center text-[#8B9AAA] text-xs font-mono select-none">
        <div className="animate-spin text-[#35C8C0] mb-2 text-lg">&#9696;</div>
        <p>Streaming specimen telemetry for {flyId}...</p>
      </div>
    );
  }

  const isAlive = details.is_alive ?? true;
  const gen = details.generation ?? 1;
  const beh = details.behaviour || 'CALM';
  const cause = details.cause_of_death;
  const genome = details.genome;
  const genes = genome?.genes || {};
  const sources = genome?.allele_sources || {};
  const mutations = genome?.mutations || [];
  const telemetry = details.brain_telemetry;
  const bioProj = details.biological_neuropil_projection;

  return (
    <aside className="w-[380px] border-l border-[#263342] bg-[#101722] flex flex-col overflow-hidden select-none z-20">
      {/* A. Header */}
      <FlyInspectorHeader
        flyId={details.id}
        generation={gen}
        isAlive={isAlive}
        causeOfDeath={cause}
        behaviour={beh}
        isPinned={isPinned}
        onTogglePin={onTogglePin}
        onClose={onClose}
      />

      {/* Navigation Sub-Tabs */}
      <div className="h-9 border-b border-[#263342] bg-[#090D13] flex text-xs font-mono">
        {[
          { id: 'overview', label: 'Condition', icon: HeartPulse },
          { id: 'genome', label: 'Genome', icon: Dna },
          { id: 'brain', label: 'Brain', icon: Brain },
          { id: 'lineage', label: 'Lineage', icon: GitBranch }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as InspectorTab)}
              className={`flex-1 flex items-center justify-center gap-1.5 transition-colors border-b-2 text-[11px] ${
                isActive
                  ? 'text-[#35C8C0] border-[#35C8C0] bg-[#151E2A]/50 font-bold'
                  : 'text-[#8B9AAA] border-transparent hover:text-[#E8EDF4] hover:bg-[#151E2A]/30'
              }`}
            >
              <Icon size={12} className={isActive ? 'text-[#35C8C0]' : 'text-[#8B9AAA]'} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Tab Views */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5">
        {activeTab === 'overview' && (
          <>
            <FlyCondition
              energy={details.energy ?? 100}
              fatigue={details.fatigue ?? 0}
              fear={details.fear ?? 0}
              urgency={details.urgency ?? 0}
              instability={telemetry?.instability ?? 0}
              speed={details.speed ?? 0}
              wingFrequency={genes.wing_frequency ?? 0.5}
            />
            <FlyMovement
              position={details.position}
              velocity={details.velocity}
              speed={details.speed}
              orientation={details.orientation}
              mass={details.physiology?.mass}
              drag={details.physiology?.drag_coefficient}
              maxThrust={details.physiology?.max_thrust_force}
            />
            <FlyLifecycle details={details} onSelectFly={onSelectFly} />
          </>
        )}

        {activeTab === 'genome' && (
          <>
            <FlyPhysicalGenome
              genes={genes}
              sources={sources}
              mutations={mutations}
            />
            <FlyBehaviouralGenome
              genes={genes}
              sources={sources}
              mutations={mutations}
            />
            <FlyInheritance genome={genome} onSelectFly={onSelectFly} />
            <FlyMutationHistory mutations={mutations} />
          </>
        )}

        {activeTab === 'brain' && (
          <FlyBrain telemetry={telemetry} biologicalProjection={bioProj} />
        )}

        {activeTab === 'lineage' && (
          <>
            <FlyLifecycle details={details} onSelectFly={onSelectFly} />
            <FlyInheritance genome={genome} onSelectFly={onSelectFly} />
            <FlyMutationHistory mutations={mutations} />
          </>
        )}
      </div>
    </aside>
  );
};
