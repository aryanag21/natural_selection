import React from 'react';
import { Compass, LineChart, Network, Sliders } from 'lucide-react';

export type WorkspaceType = 'simulation' | 'evolution' | 'genealogy' | 'configuration';

interface WorkspaceNavigationProps {
  activeWorkspace: WorkspaceType;
  onSelectWorkspace: (workspace: WorkspaceType) => void;
  selectedFlyId: string | null;
}

export const WorkspaceNavigation: React.FC<WorkspaceNavigationProps> = ({
  activeWorkspace,
  onSelectWorkspace,
  selectedFlyId
}) => {
  const workspaces = [
    {
      id: 'simulation',
      label: '3D Simulation',
      icon: Compass,
      tag: selectedFlyId ? `Specimen Active` : undefined
    },
    {
      id: 'evolution',
      label: 'Evolution Dashboard',
      icon: LineChart
    },
    {
      id: 'genealogy',
      label: 'Genealogy',
      icon: Network
    },
    {
      id: 'configuration',
      label: 'Configuration & Events',
      icon: Sliders
    }
  ];

  return (
    <nav className="h-10 border-b border-[#263342] bg-[#151E2A] px-4 flex items-center gap-1 z-20 select-none">
      {workspaces.map((ws) => {
        const Icon = ws.icon;
        const isActive = activeWorkspace === ws.id;
        return (
          <button
            key={ws.id}
            onClick={() => onSelectWorkspace(ws.id as WorkspaceType)}
            className={`h-full px-3.5 flex items-center gap-2 text-[12px] font-medium transition-all relative border-b-2 ${
              isActive
                ? 'text-[#35C8C0] border-[#35C8C0] bg-[#101722]/50 font-semibold'
                : 'text-[#8B9AAA] border-transparent hover:text-[#E8EDF4] hover:bg-[#101722]/30'
            }`}
          >
            <Icon size={14} className={isActive ? 'text-[#35C8C0]' : 'text-[#8B9AAA]'} />
            <span>{ws.label}</span>
            {ws.tag && (
              <span className="ml-1 text-[9px] font-mono px-1.5 py-0.2 rounded bg-[#35C8C0]/15 text-[#35C8C0] font-bold">
                {ws.tag}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
};
