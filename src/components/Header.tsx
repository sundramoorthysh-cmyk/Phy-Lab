import React from 'react';
import { Menu } from 'lucide-react';
import { AppSection } from '../types/lab';

interface HeaderProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  onOpenMobileMenu: () => void;
}

const SECTION_LABELS: Record<AppSection, string> = {
  dashboard: 'Laboratory Dashboard',
  experiment: 'P-N Junction Diode Characteristics',
  observations: 'Observation Records',
  reports: 'Student Lab Reports',
  history: 'Experiment History',
  resources: 'Learning Resources',
  about: 'About Virtual Lab',
};

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  onSelectSection,
  onOpenMobileMenu,
}) => {
  return (
    <header className="bg-white border-b border-slate-200 px-4 md:px-8 h-16 flex items-center justify-between gap-8 shrink-0 no-print">
      {/* Zone 1: Brand / Active Section Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <span className="text-base md:text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap truncate">
          {SECTION_LABELS[activeSection]}
        </span>
      </div>

      {/* Zone 2: Concise single-line quick links */}
      <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
        <button
          type="button"
          onClick={() => onSelectSection('dashboard')}
          className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeSection === 'dashboard' ? 'text-[#0f294a] underline underline-offset-4' : ''
          }`}
        >
          Overview
        </button>
        <button
          type="button"
          onClick={() => onSelectSection('experiment')}
          className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeSection === 'experiment' ? 'text-[#0f294a] underline underline-offset-4' : ''
          }`}
        >
          Simulation
        </button>
        <button
          type="button"
          onClick={() => onSelectSection('observations')}
          className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeSection === 'observations' ? 'text-[#0f294a] underline underline-offset-4' : ''
          }`}
        >
          Records
        </button>
        <button
          type="button"
          onClick={() => onSelectSection('resources')}
          className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeSection === 'resources' ? 'text-[#0f294a] underline underline-offset-4' : ''
          }`}
        >
          Resources
        </button>
      </nav>

      {/* Zone 3: 1 Primary Action */}
      <div className="shrink-0">
        <button
          type="button"
          onClick={() =>
            onSelectSection(activeSection === 'reports' ? 'experiment' : 'reports')
          }
          className="px-4 py-2 text-xs font-medium text-white bg-[#0f294a] hover:bg-[#173b69] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {activeSection === 'reports' ? 'Return to Lab' : 'Lab Report'}
        </button>
      </div>
    </header>
  );
};
