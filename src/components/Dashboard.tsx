import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Cpu,
  FileText,
  ShieldAlert,
} from 'lucide-react';
import {
  LAB_SAFETY_INSTRUCTIONS,
  PN_JUNCTION_CONTENT,
  WORKFLOW_STEPS,
} from '../data/pnJunctionContent';
import {
  AppSection,
  ExperimentHistoryEntry,
  ExperimentStepId,
  ObservationReading,
} from '../types/lab';

interface DashboardProps {
  completedSteps: ExperimentStepId[];
  readings: ObservationReading[];
  history: ExperimentHistoryEntry[];
  onStartExperiment: (step?: ExperimentStepId) => void;
  onNavigate: (section: AppSection) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  completedSteps,
  readings,
  history,
  onStartExperiment,
  onNavigate,
}) => {
  const forwardCount = readings.filter((r) => r.biasMode === 'forward').length;
  const reverseCount = readings.filter((r) => r.biasMode === 'reverse').length;
  const progressPct = Math.round((completedSteps.length / WORKFLOW_STEPS.length) * 100);
  const isCompleted = completedSteps.length >= WORKFLOW_STEPS.length;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Hero Banner */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="text-xs font-medium text-teal-700">
                Department of Physics · Semiconductor & Solid-State Electronics Laboratory
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight text-balance">
                Physics Virtual Laboratory
              </h1>
              <p className="text-sm md:text-[15px] text-slate-600 leading-relaxed max-w-2xl">
                An interactive undergraduate engineering and physics workbench for investigating semiconductor device behavior, capturing empirical V-I measurements, performing automated error analysis, and compiling formal laboratory reports.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onStartExperiment('simulation')}
                className="px-5 py-2.5 bg-[#0f294a] hover:bg-[#173b69] text-white text-sm font-medium rounded-lg transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Cpu className="w-4 h-4 text-teal-300" />
                {completedSteps.length > 0 ? 'Continue Experiment' : 'Start Experiment'}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onStartExperiment('introduction')}
                className="px-4 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Read Lab Manual
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-100 border-t lg:border-t-0 lg:border-l border-slate-200 relative min-h-[220px]">
            <img
              src="/src/assets/images/hero_physics_workbench_1797439902880.jpg"
              alt="University semiconductor physics workbench with digital multimeter, DC power supply, breadboard diode circuit, and oscilloscope"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Lab Status Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
          <div className="text-xs text-slate-500">Available Experiments</div>
          <div className="text-2xl font-mono font-semibold text-slate-900 tabular-nums">
            01
          </div>
          <div className="text-xs text-slate-500">Solid-State Physics</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
          <div className="text-xs text-slate-500">Workflow Completion</div>
          <div className="text-2xl font-mono font-semibold text-[#0f294a] tabular-nums">
            {progressPct}%
          </div>
          <div className="text-xs text-slate-500">
            {completedSteps.length}/{WORKFLOW_STEPS.length} Steps
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
          <div className="text-xs text-slate-500">Recorded Observations</div>
          <div className="text-2xl font-mono font-semibold text-teal-700 tabular-nums">
            {readings.length}
          </div>
          <div className="text-xs text-slate-500">
            {forwardCount} Forward · {reverseCount} Reverse
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
          <div className="text-xs text-slate-500">Report Readiness</div>
          <div className="text-2xl font-mono font-semibold text-slate-900 tabular-nums">
            {readings.length >= 4 ? 'Ready' : 'In Progress'}
          </div>
          <div className="text-xs text-slate-500">Printable PDF Export</div>
        </div>
      </section>

      {/* Experiment Module Card */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Assigned Laboratory Experiment
          </h2>
          <span className="text-xs text-slate-500">
            Course {PN_JUNCTION_CONTENT.courseCode} · Undergraduate Physics
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-4 border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
            <img
              src="/src/assets/images/pn_junction_crystal_1797439901808.jpg"
              alt="P-N junction semiconductor schematic illustration"
              referrerPolicy="no-referrer"
              className="w-full h-44 object-cover"
            />
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-slate-500">
                Experiment 01 · Semiconductor Electronics ·{' '}
                {isCompleted
                  ? '● Completed'
                  : completedSteps.length > 0
                  ? '● In Progress'
                  : '○ Ready to Start'}
              </div>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                12-Step Academic Workflow
              </span>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-slate-900">
                {PN_JUNCTION_CONTENT.title}
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                {PN_JUNCTION_CONTENT.aim}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
              {PN_JUNCTION_CONTENT.objectives.slice(0, 4).map((obj, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 shrink-0 mt-0.5" />
                  <span>{obj}</span>
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onStartExperiment('introduction')}
                className="px-4 py-2 bg-[#0f294a] hover:bg-[#173b69] text-white text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Start Full Workflow
              </button>
              <button
                type="button"
                onClick={() => onStartExperiment('simulation')}
                className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Direct to Simulation Bench
              </button>
              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5" />
                Lab Report
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Instructions & Safety + Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-700" />
            <h2 className="text-base font-semibold text-slate-900">
              Laboratory Safety & Instrument Guidelines
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {LAB_SAFETY_INSTRUCTIONS.map((item, idx) => (
              <div
                key={idx}
                className="border border-slate-200 rounded-lg p-3.5 bg-slate-50/60 space-y-1"
              >
                <div className="text-xs font-semibold text-slate-900">
                  {idx + 1}. {item.title}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Recent Experiment Activity
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="text-xs font-medium text-[#0f294a] hover:underline cursor-pointer"
              >
                View History
              </button>
            </div>

            {history.length === 0 ? (
              <div className="border border-dashed border-slate-200 rounded-lg p-5 text-center space-y-2">
                <p className="text-xs text-slate-500">
                  No recorded sessions yet. Open the P-N Junction module to begin logging your progress.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {history.slice(0, 3).map((entry) => (
                  <div
                    key={entry.id}
                    className="border border-slate-200 rounded-lg p-3 bg-slate-50/50 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900">
                        {entry.experimentTitle}
                      </span>
                      <span className="font-mono text-slate-500">
                        {entry.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {entry.forwardReadingsCount + entry.reverseReadingsCount} trials · Updated{' '}
                      {new Date(entry.lastUpdatedAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 pt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigate('observations')}
              className="text-xs font-medium text-slate-700 hover:text-slate-900 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ClipboardList className="w-3.5 h-3.5 text-teal-700" />
              Observation Records
            </button>
            <button
              type="button"
              onClick={() => onNavigate('resources')}
              className="text-xs font-medium text-slate-700 hover:text-slate-900 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#0f294a]" />
              Study Formula Sheet
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
