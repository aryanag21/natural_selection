import React from 'react';
import { HeartPulse, Zap, AlertTriangle, ShieldAlert, Wind, Activity } from 'lucide-react';

interface FlyConditionProps {
  energy: number;
  fatigue: number;
  fear: number;
  urgency: number;
  instability: number;
  speed: number;
  wingFrequency: number;
}

export const FlyCondition: React.FC<FlyConditionProps> = ({
  energy,
  fatigue,
  fear,
  urgency,
  instability,
  speed,
  wingFrequency
}) => {
  const getGaugeColor = (val: number, reverse: boolean = false) => {
    if (reverse) {
      // High value is dangerous (e.g. Fear, Fatigue, Instability)
      if (val > 70) return '#EF6262';
      if (val > 40) return '#E8B94D';
      return '#55C995';
    } else {
      // Low value is dangerous (e.g. Energy)
      if (val < 25) return '#EF6262';
      if (val < 50) return '#E8B94D';
      return '#55C995';
    }
  };

  const conditionMetrics = [
    {
      label: 'Energy Stores',
      value: energy,
      max: 100,
      unit: '%',
      color: getGaugeColor(energy, false),
      icon: Zap
    },
    {
      label: 'Muscle Fatigue',
      value: fatigue,
      max: 100,
      unit: '%',
      color: getGaugeColor(fatigue, true),
      icon: HeartPulse
    },
    {
      label: 'Fear Level',
      value: fear,
      max: 100,
      unit: '',
      color: getGaugeColor(fear, true),
      icon: ShieldAlert
    },
    {
      label: 'Urgency State',
      value: urgency,
      max: 100,
      unit: '',
      color: getGaugeColor(urgency, true),
      icon: AlertTriangle
    },
    {
      label: 'Flight Instability',
      value: instability,
      max: 100,
      unit: '',
      color: getGaugeColor(instability, true),
      icon: Wind
    }
  ];

  return (
    <div className="sci-panel p-3.5 space-y-3">
      <div className="flex items-center justify-between border-b border-[#263342] pb-2">
        <span className="section-heading text-[#8B9AAA]">Live Physiological State</span>
        <div className="flex items-center gap-3 text-xs font-mono">
          <div>
            <span className="text-[#8B9AAA]">SPD: </span>
            <span className="text-[#35C8C0] font-bold">{speed.toFixed(2)} u/s</span>
          </div>
          <div>
            <span className="text-[#8B9AAA]">WING: </span>
            <span className="text-[#8B7CFF] font-bold">{(wingFrequency * 200).toFixed(0)} Hz</span>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        {conditionMetrics.map((m) => {
          const Icon = m.icon;
          const pct = Math.min(100, Math.max(0, (m.value / m.max) * 100));
          return (
            <div key={m.label} className="space-y-1">
              <div className="flex justify-between items-center text-xs font-mono">
                <div className="flex items-center gap-1.5 text-[#8B9AAA]">
                  <Icon size={12} style={{ color: m.color }} />
                  <span>{m.label}</span>
                </div>
                <span className="font-bold text-[#E8EDF4]">
                  {m.value.toFixed(1)}
                  {m.unit}
                </span>
              </div>
              <div className="gauge-track">
                <div
                  className="gauge-fill"
                  style={{ width: `${pct}%`, backgroundColor: m.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
