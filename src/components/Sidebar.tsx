import React from 'react';
import {
  Atom,
  BookOpen,
  ClipboardList,
  Cpu,
  FileText,
  History,
  Info,
  LayoutDashboard,
  X,
} from 'lucide-react';
import { AppSection } from '../types/lab';

interface SidebarProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  completedStepCount: number;
  totalStepCount: number;
  readingsCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  completedStepCount,
  totalStepCount,
  readingsCount,
  mobileOpen,
  onCloseMobile,
}) => {
  const navItems: Array<{
    id: AppSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    meta?: string;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    {
      id: 'experiment',
      label: 'P-N Junction Diode',
      icon: Cpu,
      meta: `${completedStepCount}/${totalStepCount}`,
    },
    {
      id: 'observations',
      label: 'Observation Records',
      icon: ClipboardList,
      meta: readingsCount > 0 ? String(readingsCount) : undefined,
    },
    { id: 'reports', label: 'Student Lab Reports', icon: FileText },
    { id: 'history', label: 'Experiment History', icon: History },
    { id: 'resources', label: 'Learning Resources', icon: BookOpen },
    { id: 'about', label: 'About Virtual Lab', icon: Info },
  ];

  const handleSelect = (id: AppSection) => {
    onSelectSection(id);
    onCloseMobile();
  };

  const progressPct = Math.round((completedStepCount / totalStepCount) * 100);

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden no-print"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 no-print ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 space-y-6">
          {/* Lab Brand Block */}
          <div className="flex items-center justify-between gap-2 px-2 pt-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#0f294a] text-white flex items-center justify-center shrink-0">
                <Atom className="w-5 h-5 text-teal-300" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate">
                  Physics Virtual Lab
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  Department of Physics
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Primary Navigation */}
          <nav className="space-y-1" aria-label="Laboratory Navigation">
            <div className="px-2 pb-1 text-[11px] font-semibold text-slate-400">
              Laboratory Modules
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#0f294a] text-white'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-teal-300' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.meta && (
                    <span
                      className={`text-xs font-mono tabular-nums shrink-0 ${
                        isActive ? 'text-teal-200' : 'text-slate-400'
                      }`}
                    >
                      {item.meta}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Module Progress Summary */}
        <div className="p-4 border-t border-slate-200 space-y-2.5 bg-slate-50/70">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700">Experiment Progress</span>
            <span className="font-mono font-semibold text-[#0f294a] tabular-nums">
              {progressPct}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-600 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-500">
            {completedStepCount} of {totalStepCount} workflow steps completed
          </div>
        </div>
      </aside>
    </>
  );
};
