import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { WorkspaceType } from './components/WorkspaceNavigation';
import { SimulationCanvas } from './simulation/SimulationCanvas';
import { SimulationBottomStrip } from './simulation/SimulationBottomStrip';
import { FlyInspector } from './inspectors/FlyInspector';
import { EvolutionDashboard } from './analytics/EvolutionDashboard';
import { LineageExplorer } from './genealogy/LineageExplorer';
import { ConfigurationWorkspace } from './settings/ConfigurationWorkspace';
import { useSimulation } from './hooks/useSimulation';
import { useFlySelection } from './hooks/useFlySelection';

export const App: React.FC = () => {
  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceType>('simulation');
  const [isInspectorPinned, setIsInspectorPinned] = useState<boolean>(false);

  const {
    isConnected,
    currentFrame,
    metricsHistory,
    eventsLog,
    togglePause,
    reset,
    setSpeed
  } = useSimulation();

  const {
    selectedFlyId,
    flyDetails,
    selectFly
  } = useFlySelection();

  return (
    <Layout
      isConnected={isConnected}
      frame={currentFrame}
      activeWorkspace={activeWorkspace}
      onSelectWorkspace={setActiveWorkspace}
      selectedFlyId={selectedFlyId}
      onTogglePause={togglePause}
      onReset={reset}
      onSetSpeed={setSpeed}
    >
      {/* 1. Main 3D Simulation Workspace */}
      {activeWorkspace === 'simulation' && (
        <div className="flex-1 flex flex-col h-full w-full overflow-hidden min-h-0" style={{ height: '100%', width: '100%' }}>
          <div className="flex-1 flex overflow-hidden relative min-h-0" style={{ minHeight: '350px' }}>
            {/* 3D Simulation Viewport (Dominates 75-80% or 100%) */}
            <SimulationCanvas
              frame={currentFrame}
              selectedFlyId={selectedFlyId}
              onSelectFly={selectFly}
              isPinned={isInspectorPinned}
            />

            {/* Contextual Fly Inspector Drawer (Right 20-25%, ~380px) */}
            {selectedFlyId && (
              <FlyInspector
                flyId={selectedFlyId}
                details={flyDetails}
                isPinned={isInspectorPinned}
                onTogglePin={() => setIsInspectorPinned(!isInspectorPinned)}
                onClose={() => selectFly(null)}
                onSelectFly={selectFly}
              />
            )}
          </div>

          {/* Section 5: Bottom Information Strip & Expandable Live Event Log */}
          <SimulationBottomStrip
            metrics={currentFrame?.metrics}
            events={eventsLog}
            onSelectFly={selectFly}
          />
        </div>
      )}

      {/* 2. Evolution Dashboard Workspace */}
      {activeWorkspace === 'evolution' && (
        <EvolutionDashboard
          frame={currentFrame}
          metricsHistory={metricsHistory}
        />
      )}

      {/* 3. Genealogy Workspace */}
      {activeWorkspace === 'genealogy' && (
        <div className="flex-1 flex overflow-hidden">
          <LineageExplorer
            selectedFlyId={selectedFlyId}
            onSelectFly={selectFly}
          />
          {selectedFlyId && (
            <FlyInspector
              flyId={selectedFlyId}
              details={flyDetails}
              isPinned={isInspectorPinned}
              onTogglePin={() => setIsInspectorPinned(!isInspectorPinned)}
              onClose={() => selectFly(null)}
              onSelectFly={selectFly}
            />
          )}
        </div>
      )}

      {/* 4. Configuration & Events Workspace */}
      {activeWorkspace === 'configuration' && (
        <ConfigurationWorkspace />
      )}
    </Layout>
  );
};
