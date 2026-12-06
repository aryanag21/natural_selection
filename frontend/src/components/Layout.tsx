import React from 'react';
import { TopBar } from './TopBar';
import { WorkspaceNavigation, WorkspaceType } from './WorkspaceNavigation';
import { SimulationFrame } from '../hooks/useSimulation';

interface LayoutProps {
  isConnected: boolean;
  frame: SimulationFrame | null;
  activeWorkspace: WorkspaceType;
  onSelectWorkspace: (workspace: WorkspaceType) => void;
  selectedFlyId: string | null;
  onTogglePause: () => void;
  onReset: () => void;
  onSetSpeed: (speed: number) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  isConnected,
  frame,
  activeWorkspace,
  onSelectWorkspace,
  selectedFlyId,
  onTogglePause,
  onReset,
  onSetSpeed,
  children
}) => {
  const getWorkspaceTitle = (ws: WorkspaceType) => {
    switch (ws) {
      case 'simulation': return '3D Evolutionary Ecosystem';
      case 'evolution': return 'Generational Dynamics & Analytics';
      case 'genealogy': return 'Phylogenetic Lineage Explorer';
      case 'configuration': return 'Ecosystem Control & Parameters';
      default: return 'Natural Selection';
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#090D13]">
      {/* 1. Top Bar */}
      <TopBar
        isConnected={isConnected}
        frame={frame}
        activeWorkspaceName={getWorkspaceTitle(activeWorkspace)}
        onTogglePause={onTogglePause}
        onReset={onReset}
        onSetSpeed={onSetSpeed}
      />

      {/* 2. Horizontal Navigation Bar */}
      <WorkspaceNavigation
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={onSelectWorkspace}
        selectedFlyId={selectedFlyId}
      />

      {/* 3. Main Workspace Display Area */}
      <main className="flex-1 flex overflow-hidden relative">
        {children}
      </main>
    </div>
  );
};
