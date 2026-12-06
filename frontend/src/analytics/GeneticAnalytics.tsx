import React from 'react';
import { BarChart } from './charts/BarChart';

interface GeneticAnalyticsProps {
  latestMetrics: any;
}

export const GeneticAnalytics: React.FC<GeneticAnalyticsProps> = ({ latestMetrics }) => {
  const traitMeans = latestMetrics?.trait_means || {};

  const physicalTraits = [
    { label: 'Wing Strength', value: traitMeans.wing_strength || 0.5 },
    { label: 'Wing Endurance', value: traitMeans.wing_endurance || 0.5 },
    { label: 'Wing Frequency', value: traitMeans.wing_frequency || 0.5 },
    { label: 'Energy Efficiency', value: traitMeans.energy_efficiency || 0.5 },
    { label: 'Flight Stability', value: traitMeans.flight_stability || 0.5 },
    { label: 'Body Mass', value: traitMeans.body_mass || 0.5 }
  ];

  const behaviouralTraits = [
    { label: 'Fear Sensitivity', value: traitMeans.fear_sensitivity || 0.5 },
    { label: 'Panic Threshold', value: traitMeans.panic_threshold || 0.5 },
    { label: 'Panic Intensity', value: traitMeans.panic_intensity || 0.5 },
    { label: 'Recovery Rate', value: traitMeans.recovery_rate || 0.5 },
    { label: 'Reaction Speed', value: traitMeans.reaction_speed || 0.5 },
    { label: 'Spatial Awareness', value: traitMeans.spatial_awareness || 0.5 },
    { label: 'Sensory Sensitivity', value: traitMeans.sensory_sensitivity || 0.5 }
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="panel p-3">
          <div className="panel-header mb-2 -mx-3 -mt-3">Physical Phenotype Distribution</div>
          <BarChart items={physicalTraits} color="#06b6d4" />
        </div>

        <div className="panel p-3">
          <div className="panel-header mb-2 -mx-3 -mt-3">Behavioural Phenotype Distribution</div>
          <BarChart items={behaviouralTraits} color="#f59e0b" />
        </div>
      </div>
    </div>
  );
};
