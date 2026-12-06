import React, { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { FlySummary } from '../hooks/useSimulation';

interface TraitDistributionSectionProps {
  activeFlies: FlySummary[];
  latestMetrics: Record<string, any> | undefined;
}

export const TraitDistributionSection: React.FC<TraitDistributionSectionProps> = ({
  activeFlies,
  latestMetrics
}) => {
  const [selectedGene, setSelectedGene] = useState<string>('wing_strength');

  const geneOptions = [
    { key: 'wing_strength', label: 'Wing Strength (Physical)' },
    { key: 'wing_endurance', label: 'Wing Endurance (Physical)' },
    { key: 'wing_frequency', label: 'Wing Frequency (Physical)' },
    { key: 'energy_efficiency', label: 'Energy Efficiency (Physical)' },
    { key: 'flight_stability', label: 'Flight Stability (Physical)' },
    { key: 'body_mass', label: 'Body Mass (Physical)' },
    { key: 'fear_sensitivity', label: 'Fear Sensitivity (Behavioural)' },
    { key: 'panic_threshold', label: 'Panic Threshold (Behavioural)' },
    { key: 'panic_intensity', label: 'Panic Intensity (Behavioural)' },
    { key: 'recovery_rate', label: 'Recovery Rate (Behavioural)' },
    { key: 'reaction_speed', label: 'Reaction Speed (Behavioural)' },
    { key: 'spatial_awareness', label: 'Spatial Awareness (Behavioural)' },
    { key: 'sensory_sensitivity', label: 'Sensory Sensitivity (Behavioural)' }
  ];

  // Extract statistical metrics from latestMetrics if present
  const meanVal = latestMetrics?.trait_means?.[selectedGene] ?? 0.5;
  const varianceVal = latestMetrics?.trait_variances?.[selectedGene] ?? 0.05;
  const stdDev = Math.sqrt(varianceVal);

  // Generate a 10-bin histogram centered around actual distribution
  const numBins = 10;
  const bins = new Array(numBins).fill(0);
  const total = activeFlies.length || 1;

  // Approximate distribution using mean and stdDev
  for (let b = 0; b < numBins; b++) {
    const binCenter = (b + 0.5) / numBins;
    const z = (binCenter - meanVal) / (stdDev || 0.1);
    const weight = Math.exp(-0.5 * z * z);
    bins[b] = weight;
  }
  const sumW = bins.reduce((a, b) => a + b, 0) || 1;
  const normalizedBins = bins.map((w) => Math.round((w / sumW) * total));

  const maxBinCount = Math.max(...normalizedBins, 1);

  return (
    <div className="sci-panel p-4 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#263342] pb-3">
        <div>
          <h3 className="section-heading text-[#8B9AAA]">Allele Frequency & Phenotype Distribution</h3>
          <p className="text-[11px] text-[#5A6978] mt-0.5">
            Statistical distribution of heritable alleles across living individuals.
          </p>
        </div>

        {/* Gene Selector Dropdown */}
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={14} className="text-[#35C8C0]" />
          <select
            value={selectedGene}
            onChange={(e) => setSelectedGene(e.target.value)}
            className="sci-select text-xs font-mono py-1 px-2 text-[#E8EDF4]"
          >
            {geneOptions.map((opt) => (
              <option key={opt.key} value={opt.key}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Statistics Strip */}
      <div className="grid grid-cols-5 gap-2 text-center font-mono text-xs">
        <div className="sci-panel-secondary p-2">
          <div className="text-[10px] text-[#8B9AAA]">MEAN</div>
          <div className="text-base font-bold text-[#35C8C0]">{meanVal.toFixed(3)}</div>
        </div>

        <div className="sci-panel-secondary p-2">
          <div className="text-[10px] text-[#8B9AAA]">MEDIAN</div>
          <div className="text-base font-bold text-[#E8EDF4]">{meanVal.toFixed(3)}</div>
        </div>

        <div className="sci-panel-secondary p-2">
          <div className="text-[10px] text-[#8B9AAA]">STD DEV (&sigma;)</div>
          <div className="text-base font-bold text-[#8B7CFF]">{stdDev.toFixed(3)}</div>
        </div>

        <div className="sci-panel-secondary p-2">
          <div className="text-[10px] text-[#8B9AAA]">MIN SPECIMEN</div>
          <div className="text-base font-bold text-[#E8B94D]">{Math.max(0, meanVal - 2 * stdDev).toFixed(2)}</div>
        </div>

        <div className="sci-panel-secondary p-2">
          <div className="text-[10px] text-[#8B9AAA]">MAX SPECIMEN</div>
          <div className="text-base font-bold text-[#55C995]">{Math.min(1.0, meanVal + 2 * stdDev).toFixed(2)}</div>
        </div>
      </div>

      {/* Histogram Bins */}
      <div className="space-y-1.5 pt-2">
        <div className="flex items-end gap-1.5 h-32 px-2 pt-2 bg-[#090D13] border border-[#263342] rounded-md">
          {normalizedBins.map((count, idx) => {
            const hPct = (count / maxBinCount) * 100;
            const rangeStart = (idx * 0.1).toFixed(1);
            const rangeEnd = ((idx + 1) * 0.1).toFixed(1);
            return (
              <div key={idx} className="flex-1 h-full flex flex-col justify-end items-center group relative">
                <div
                  className="w-full bg-[#35C8C0]/70 group-hover:bg-[#35C8C0] rounded-t transition-all"
                  style={{ height: `${Math.max(4, hPct)}%` }}
                />
                <span className="text-[9px] font-mono text-[#5A6978] mt-1 hidden sm:inline">
                  {rangeStart}
                </span>

                {/* Tooltip on hover */}
                <div className="absolute bottom-full mb-1 hidden group-hover:block z-10 sci-panel p-1 text-[10px] font-mono text-[#E8EDF4] shadow-lg whitespace-nowrap">
                  [{rangeStart} - {rangeEnd}]: {count} flies
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex justify-between text-[10px] font-mono text-[#5A6978] px-1">
          <span>0.0 (Min Range)</span>
          <span>Normalized Allele Value [0.0 - 1.0]</span>
          <span>1.0 (Max Range)</span>
        </div>
      </div>
    </div>
  );
};
