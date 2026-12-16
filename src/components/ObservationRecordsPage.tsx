import React, { useState } from 'react';
import { Download, RotateCcw, Trash2 } from 'lucide-react';
import { BiasMode, ObservationReading } from '../types/lab';
import { exportObservationsToCsv } from '../utils/csvExport';

interface ObservationRecordsPageProps {
  readings: ObservationReading[];
  onDeleteReading: (id: string) => void;
  onResetAll: () => void;
  onGoToExperiment: () => void;
}

export const ObservationRecordsPage: React.FC<ObservationRecordsPageProps> = ({
  readings,
  onDeleteReading,
  onResetAll,
  onGoToExperiment,
}) => {
  const [biasFilter, setBiasFilter] = useState<'all' | BiasMode>('all');
  const [specimenFilter, setSpecimenFilter] = useState<string>('all');

  const filtered = readings.filter((r) => {
    if (biasFilter !== 'all' && r.biasMode !== biasFilter) return false;
    if (specimenFilter !== 'all' && r.specimenId !== specimenFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Observation Records Archive
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Consolidated log of all forward and reverse bias diode trials recorded across your sessions.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => exportObservationsToCsv(filtered)}
              disabled={filtered.length === 0}
              className="px-3.5 py-2 bg-[#0f294a] hover:bg-[#173b69] disabled:opacity-40 text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Export Filtered CSV ({filtered.length})
            </button>
            <button
              type="button"
              onClick={onResetAll}
              disabled={readings.length === 0}
              className="px-3.5 py-2 border border-rose-200 hover:bg-rose-50 disabled:opacity-40 text-rose-700 text-xs font-medium rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset All
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 border-b border-slate-200 pb-4">
          <div className="inline-flex p-1 bg-slate-100 rounded-lg">
            {(['all', 'forward', 'reverse'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setBiasFilter(mode)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer capitalize ${
                  biasFilter === mode
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode === 'all' ? 'All Modes' : `${mode} Bias`}
              </button>
            ))}
          </div>

          <select
            value={specimenFilter}
            onChange={(e) => setSpecimenFilter(e.target.value)}
            aria-label="Filter by diode specimen"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-700"
          >
            <option value="all">All Diode Specimens</option>
            <option value="si-1n4007">Silicon (1N4007)</option>
            <option value="ge-oa79">Germanium (OA79)</option>
            <option value="si-zener">Zener (1N4734A)</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center space-y-3 bg-slate-50/50">
            <p className="text-sm font-medium text-slate-800">
              No matching observation records found.
            </p>
            <button
              type="button"
              onClick={onGoToExperiment}
              className="px-4 py-2 bg-[#0f294a] hover:bg-[#173b69] text-white text-xs font-medium rounded-lg cursor-pointer"
            >
              Open Simulation Bench
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-xs md:text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs text-slate-600">
                  <th className="py-2.5 px-3 font-semibold">#</th>
                  <th className="py-2.5 px-3 font-semibold">Bias</th>
                  <th className="py-2.5 px-3 font-semibold">Specimen</th>
                  <th className="py-2.5 px-3 font-semibold">V_CC (V)</th>
                  <th className="py-2.5 px-3 font-semibold">V_D (V)</th>
                  <th className="py-2.5 px-3 font-semibold">I_D</th>
                  <th className="py-2.5 px-3 font-semibold">R_DC</th>
                  <th className="py-2.5 px-3 font-semibold">Origin</th>
                  <th className="py-2.5 px-3 text-right font-semibold">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 px-3 font-mono text-slate-500 tabular-nums">
                      {r.trialNumber}
                    </td>
                    <td className="py-2.5 px-3 capitalize text-slate-800">
                      {r.biasMode}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">{r.specimenLabel}</td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-700">
                      {r.supplyVoltageV.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 font-mono tabular-nums font-medium text-slate-900">
                      {r.diodeVoltageV.toFixed(3)}
                    </td>
                    <td className="py-2.5 px-3 font-mono tabular-nums font-semibold text-[#0f294a]">
                      {r.biasMode === 'forward'
                        ? `${r.diodeCurrentMa.toFixed(3)} mA`
                        : `${(r.diodeCurrentMa * 1000).toFixed(2)} µA`}
                    </td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-700">
                      {r.staticResistanceOhm !== null
                        ? r.staticResistanceOhm >= 1e6
                          ? `${(r.staticResistanceOhm / 1e6).toFixed(2)} MΩ`
                          : `${r.staticResistanceOhm.toFixed(1)} Ω`
                        : '∞'}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-slate-500">
                      {r.isSampleData ? 'Sample Calibration' : 'Virtual Bench'}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteReading(r.id)}
                        aria-label="Delete record"
                        className="p-1 text-slate-400 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
