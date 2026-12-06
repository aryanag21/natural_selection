import React from 'react';
import { Eye, Dna, LineChart, Network, Settings, Compass } from 'lucide-react';

export type NavTab = 'simulation' | 'inspector' | 'evolution' | 'genealogy' | 'settings';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  selectedFlyId: string | null;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  selectedFlyId
}) => {
  const navItems = [
    { id: 'simulation', label: '3D Simulation', icon: Compass },
    {
      id: 'inspector',
      label: 'Fly Inspector',
      icon: Eye,
      badge: selectedFlyId ? 'Active' : undefined
    },
    { id: 'evolution', label: 'Evolution Dashboard', icon: LineChart },
    { id: 'genealogy', label: 'Genealogy Lineage', icon: Network },
    { id: 'settings', label: 'Config & Events', icon: Settings }
  ];

  return (
    <aside className="w-56 border-r border-[#242f45] bg-[#101522] flex flex-col justify-between p-3 select-none">
      <div className="space-y-1">
        <div className="px-3 py-2 text-[10px] uppercase font-bold tracking-wider text-gray-500">
          Workspaces
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id as NavTab)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-xs font-medium transition-all ${
                isActive
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                  : 'text-gray-400 hover:bg-[#161d2e] hover:text-gray-200 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon size={16} className={isActive ? 'text-cyan-400' : 'text-gray-500'} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="p-3 border border-[#242f45] bg-[#161d2e]/50 rounded-lg text-[11px] text-gray-400 space-y-1">
        <div className="font-semibold text-gray-300">Terminal Constraint:</div>
        <p className="text-[10px] leading-relaxed text-gray-400">
          Movement below 0.08 u/s triggers a terminal explosion event. Natural selection operates continuously.
        </p>
      </div>
    </aside>
  );
};
