import React from 'react';
import { ArrowRight, History, Trash2 } from 'lucide-react';
import { WORKFLOW_STEPS } from '../data/pnJunctionContent';
import { ExperimentHistoryEntry, ExperimentStepId } from '../types/lab';

interface HistoryPanelProps {
  history: ExperimentHistoryEntry[];
  onRevisitExperiment: (step?: ExperimentStepId) => void;
  onClearHistory: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  history,
  onRevisitExperiment,
  onClearHistory,
}) => {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Experiment History
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Persistent record of opened laboratory sessions, recorded trial counts, and calculated results stored in your browser.
            </p>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="px-3.5 py-2 border border-rose-200 hover:bg-rose-50 text-rose-700 text-xs font-medium rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear History
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center space-y-3 bg-slate-50/50">
            <History className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-medium text-slate-800">
              No experiment sessions logged yet.
            </p>
            <p className="text-xs text-slate-500">
              Open the P-N Junction Diode experiment module to automatically record session activity.
            </p>
            <button
              type="button"
              onClick={() => onRevisitExperiment('simulation')}
              className="px-4 py-2 bg-[#0f294a] hover:bg-[#173b69] text-white text-xs font-medium rounded-lg cursor-pointer"
            >
              Launch Experiment
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((entry) => (
              <div
                key={entry.id}
                className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-900 text-sm">
                      {entry.experimentTitle}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-medium ${
                        entry.status === 'Completed'
                          ? 'text-emerald-700'
                          : 'text-[#0f294a]'
                      }`}
                    >
                      {entry.status === 'Completed' ? '● Completed' : '● In Progress'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs pt-1">
                    <div>
                      <span className="text-slate-500 block">Opened</span>
                      <span className="font-mono text-slate-800">
                        {new Date(entry.openedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Last Activity</span>
                      <span className="font-mono text-slate-800">
                        {new Date(entry.lastUpdatedAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Steps Completed</span>
                      <span className="font-mono text-slate-800 tabular-nums">
                        {entry.completedSteps.length}/{WORKFLOW_STEPS.length}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Recorded Readings</span>
                      <span className="font-mono text-slate-800 tabular-nums">
                        {entry.forwardReadingsCount} Fwd · {entry.reverseReadingsCount} Rev
                      </span>
                    </div>
                  </div>

                  {(entry.latestKneeVoltageV !== null ||
                    entry.latestDynamicResistanceOhm !== null) && (
                    <div className="text-xs font-mono text-teal-800 pt-1">
                      Latest Snapshot:{' '}
                      {entry.latestKneeVoltageV !== null
                        ? `V_γ = ${entry.latestKneeVoltageV.toFixed(3)} V`
                        : ''}{' '}
                      {entry.latestDynamicResistanceOhm !== null
                        ? `· r_d = ${entry.latestDynamicResistanceOhm.toFixed(2)} Ω`
                        : ''}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onRevisitExperiment('simulation')}
                  className="px-4 py-2 bg-[#0f294a] hover:bg-[#173b69] text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap self-start md:self-center"
                >
                  Revisit Experiment
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
