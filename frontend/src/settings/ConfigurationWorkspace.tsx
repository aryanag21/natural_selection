import React, { useState, useEffect } from 'react';
import { Sliders, Save, RefreshCw, Check, AlertCircle, Wind, Zap, Flame, ShieldAlert } from 'lucide-react';

export const ConfigurationWorkspace: React.FC = () => {
  const [config, setConfig] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [eventStatus, setEventStatus] = useState<string | null>(null);

  // Form states
  const [speedMultiplier, setSpeedMultiplier] = useState(1.0);
  const [zeroThreshold, setZeroThreshold] = useState(0.08);
  const [gracePeriod, setGracePeriod] = useState(1.5);
  const [maxPopulation, setMaxPopulation] = useState(300);
  const [maturityAge, setMaturityAge] = useState(5.0);
  const [reproCooldown, setReproCooldown] = useState(8.0);

  const [perGeneMutation, setPerGeneMutation] = useState(0.01);
  const [mutationMagnitude, setMutationMagnitude] = useState(0.05);
  const [fullRandomProb, setFullRandomProb] = useState(0.001);
  const [crossoverStrategy, setCrossoverStrategy] = useState('uniform');

  const [windGust, setWindGust] = useState(1.2);
  const [turbulence, setTurbulence] = useState(0.3);

  const loadConfig = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/config');
      if (res.ok) {
        const data = await res.json();
        setConfig(data);
        const sim = data.simulation || {};
        const gen = data.genetics || {};
        const env = data.environment || {};

        setSpeedMultiplier(sim.speed_multiplier || 1.0);
        setZeroThreshold(sim.zero_movement_threshold || 0.08);
        setGracePeriod(sim.zero_movement_grace_period || 1.5);
        setMaxPopulation(sim.maximum_population || 300);
        setMaturityAge(sim.maturity_age || 5.0);
        setReproCooldown(sim.reproduction_cooldown || 8.0);

        setPerGeneMutation(gen.per_gene_mutation_probability || 0.01);
        setMutationMagnitude(gen.mutation_magnitude || 0.05);
        setFullRandomProb(gen.full_random_genome_probability || 0.001);
        setCrossoverStrategy(gen.crossover_strategy || 'uniform');

        setWindGust(env.wind?.gust_magnitude || 1.2);
        setTurbulence(env.wind?.turbulence || 0.3);
      }
    } catch (e) {
      console.error('Failed to load backend config', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const handleSaveConfig = async () => {
    try {
      const payload = {
        simulation: {
          speed_multiplier: speedMultiplier,
          zero_movement_threshold: zeroThreshold,
          zero_movement_grace_period: gracePeriod,
          maximum_population: maxPopulation,
          carrying_capacity: maxPopulation,
          maturity_age: maturityAge,
          reproduction_cooldown: reproCooldown
        },
        genetics: {
          per_gene_mutation_probability: perGeneMutation,
          mutation_magnitude: mutationMagnitude,
          full_random_genome_probability: fullRandomProb,
          crossover_strategy: crossoverStrategy
        },
        environment: {
          wind: {
            gust_magnitude: windGust,
            turbulence: turbulence
          }
        }
      };

      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        setSaveStatus(data.message);
        setTimeout(() => setSaveStatus(null), 4000);
      }
    } catch (e) {
      console.error('Failed to save config', e);
    }
  };

  const triggerEvent = async (type: string, duration: number, intensity: number) => {
    try {
      const res = await fetch('/api/environment/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event_type: type, duration, intensity })
      });
      if (res.ok) {
        setEventStatus(`Active disturbance injected: ${type} (${intensity}x for ${duration}s)`);
        setTimeout(() => setEventStatus(null), 4000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#090D13] space-y-6 select-none max-w-4xl mx-auto">
      {/* Header with Save Button */}
      <div className="flex items-center justify-between border-b border-[#263342] pb-4">
        <div>
          <h2 className="workspace-heading text-[#E8EDF4]">Ecosystem Configuration & Event Controls</h2>
          <p className="text-xs text-[#8B9AAA] mt-0.5">
            Tune live simulation parameters, evolutionary constraints, and inject real-time disturbances.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadConfig}
            className="sci-btn text-xs font-mono"
            title="Reload from backend"
          >
            <RefreshCw size={13} />
            <span>Reload</span>
          </button>

          <button
            onClick={handleSaveConfig}
            className="sci-btn sci-btn-accent text-xs font-mono font-bold"
          >
            <Save size={13} />
            <span>Apply Parameters</span>
          </button>
        </div>
      </div>

      {saveStatus && (
        <div className="p-3 rounded bg-[#55C995]/15 border border-[#55C995]/40 text-xs font-mono text-[#55C995] flex items-center gap-2">
          <Check size={14} className="flex-shrink-0" />
          <span>{saveStatus}</span>
        </div>
      )}

      {/* 1. Dynamic Environmental Disturbances */}
      <div className="sci-panel p-4 space-y-3">
        <div className="section-heading text-[#8B9AAA] border-b border-[#263342] pb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[#35C8C0]">
            <Wind size={14} />
            <span>Live Environmental Disturbances</span>
          </div>
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#55C995]/15 text-[#55C995] font-bold">
            IMMEDIATE EFFECT
          </span>
        </div>

        {eventStatus && (
          <div className="p-2.5 rounded bg-[#35C8C0]/15 border border-[#35C8C0]/40 text-xs font-mono text-[#35C8C0] flex items-center gap-2">
            <Zap size={14} />
            <span>{eventStatus}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <div className="sci-panel-secondary p-3 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-[#E8EDF4]">Gale Force Wind Storm</div>
              <div className="text-[11px] text-[#5A6978] mt-0.5">
                +3.5 m/s turbulent crosswind vector for 20s.
              </div>
            </div>
            <button
              onClick={() => triggerEvent('WIND_STORM', 20.0, 1.2)}
              className="sci-btn sci-btn-accent text-xs font-mono"
            >
              Trigger Storm
            </button>
          </div>

          <div className="sci-panel-secondary p-3 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-[#E8EDF4]">Micro-Turbulence Squall</div>
              <div className="text-[11px] text-[#5A6978] mt-0.5">
                Triples angular destabilization for 15s.
              </div>
            </div>
            <button
              onClick={() => triggerEvent('WIND_STORM', 15.0, 2.0)}
              className="sci-btn text-xs font-mono text-[#E8B94D] border-[#E8B94D]/40 hover:bg-[#E8B94D]/15"
            >
              Trigger Squall
            </button>
          </div>
        </div>
      </div>

      {/* 2. Simulation & Terminal Constraint Settings */}
      <div className="sci-panel p-4 space-y-4">
        <div className="section-heading text-[#8B9AAA] border-b border-[#263342] pb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[#E8EDF4]">
            <ShieldAlert size={14} className="text-[#EF6262]" />
            <span>Terminal Movement Constraint & Lifespan</span>
          </div>
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#55C995]/15 text-[#55C995] font-bold">
            LIVE CONFIGURABLE
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          <div className="space-y-1">
            <div className="flex justify-between">
              <label className="text-[#E8EDF4]">Zero-Movement Stall Threshold</label>
              <span className="text-[#35C8C0] font-bold">{zeroThreshold} u/s</span>
            </div>
            <input
              type="number"
              step="0.01"
              min="0.01"
              max="0.5"
              value={zeroThreshold}
              onChange={(e) => setZeroThreshold(parseFloat(e.target.value))}
              className="w-full sci-input"
            />
            <span className="text-[10px] text-[#5A6978] font-sans">
              Velocity below this value accumulates terminal event timer.
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between">
              <label className="text-[#E8EDF4]">Grace Period Duration</label>
              <span className="text-[#35C8C0] font-bold">{gracePeriod}s</span>
            </div>
            <input
              type="number"
              step="0.1"
              min="0.2"
              max="10.0"
              value={gracePeriod}
              onChange={(e) => setGracePeriod(parseFloat(e.target.value))}
              className="w-full sci-input"
            />
            <span className="text-[10px] text-[#5A6978] font-sans">
              Seconds of consecutive stalling tolerated before catastrophic explosion.
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between">
              <label className="text-[#E8EDF4]">Population Carrying Capacity</label>
              <span className="text-[#35C8C0] font-bold">{maxPopulation} flies</span>
            </div>
            <input
              type="number"
              step="10"
              min="50"
              max="500"
              value={maxPopulation}
              onChange={(e) => setMaxPopulation(parseInt(e.target.value))}
              className="w-full sci-input"
            />
            <span className="text-[10px] text-[#5A6978] font-sans">
              Ecological ceiling; reproduction halts when active count reaches this limit.
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between">
              <label className="text-[#E8EDF4]">Reproduction Cooldown</label>
              <span className="text-[#35C8C0] font-bold">{reproCooldown}s</span>
            </div>
            <input
              type="number"
              step="0.5"
              min="1.0"
              max="30.0"
              value={reproCooldown}
              onChange={(e) => setReproCooldown(parseFloat(e.target.value))}
              className="w-full sci-input"
            />
            <span className="text-[10px] text-[#5A6978] font-sans">
              Rest period required between successive mating events for an adult.
            </span>
          </div>
        </div>
      </div>

      {/* 3. Genetics & Mutation Rates */}
      <div className="sci-panel p-4 space-y-4">
        <div className="section-heading text-[#8B9AAA] border-b border-[#263342] pb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[#E8EDF4]">
            <Sliders size={14} className="text-[#8B7CFF]" />
            <span>Heredity, Crossover & Mutation Parameters</span>
          </div>
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#55C995]/15 text-[#55C995] font-bold">
            LIVE CONFIGURABLE
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          <div className="space-y-1">
            <div className="flex justify-between">
              <label className="text-[#E8EDF4]">Per-Gene Mutation Probability</label>
              <span className="text-[#8B7CFF] font-bold">{(perGeneMutation * 100).toFixed(1)}%</span>
            </div>
            <input
              type="number"
              step="0.005"
              min="0.001"
              max="0.2"
              value={perGeneMutation}
              onChange={(e) => setPerGeneMutation(parseFloat(e.target.value))}
              className="w-full sci-input"
            />
            <span className="text-[10px] text-[#5A6978] font-sans">
              Probability of Gaussian perturbation per inherited gene (default 1.0%).
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between">
              <label className="text-[#E8EDF4]">Mutation Magnitude (&sigma;)</label>
              <span className="text-[#8B7CFF] font-bold">&plusmn;{mutationMagnitude}</span>
            </div>
            <input
              type="number"
              step="0.01"
              min="0.01"
              max="0.3"
              value={mutationMagnitude}
              onChange={(e) => setMutationMagnitude(parseFloat(e.target.value))}
              className="w-full sci-input"
            />
            <span className="text-[10px] text-[#5A6978] font-sans">
              Standard deviation of normal distribution perturbation clamped to [0.0, 1.0].
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between">
              <label className="text-[#E8EDF4]">Full Random Genome Probability</label>
              <span className="text-[#EF6262] font-bold">{(fullRandomProb * 100).toFixed(2)}%</span>
            </div>
            <input
              type="number"
              step="0.0005"
              min="0.0"
              max="0.05"
              value={fullRandomProb}
              onChange={(e) => setFullRandomProb(parseFloat(e.target.value))}
              className="w-full sci-input"
            />
            <span className="text-[10px] text-[#5A6978] font-sans">
              Catastrophic de novo randomization chance per offspring (default 0.1%).
            </span>
          </div>

          <div className="space-y-1">
            <label className="text-[#E8EDF4]">Crossover Strategy</label>
            <select
              value={crossoverStrategy}
              onChange={(e) => setCrossoverStrategy(e.target.value)}
              className="w-full sci-select text-xs py-2 text-[#E8EDF4]"
            >
              <option value="uniform">Uniform Per-Gene Crossover (Default)</option>
              <option value="blended">Blended Quantitative Inheritance</option>
            </select>
            <span className="text-[10px] text-[#5A6978] font-sans">
              Method for combining maternal and paternal alleles into offspring genome.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
