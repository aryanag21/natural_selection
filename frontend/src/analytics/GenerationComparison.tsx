import React from 'react';

interface GenerationComparisonProps {
  latestMetrics: any;
}

export const GenerationComparison: React.FC<GenerationComparisonProps> = ({ latestMetrics }) => {
  const currentGen = latestMetrics?.current_generation || 1;

  return (
    <div className="panel p-4 space-y-3">
      <div className="panel-header -mx-4 -mt-4 mb-3">Generational Succession</div>
      <div className="text-xs text-gray-300 leading-relaxed">
        Currently active population contains individuals up to{' '}
        <span className="font-bold text-amber-400 font-mono">Generation {currentGen}</span>.
        Surviving founding adults coexist with subsequent generations, creating continuous selective pressure without arbitrary batch wipes.
      </div>
    </div>
  );
};
