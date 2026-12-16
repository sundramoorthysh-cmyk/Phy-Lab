import React, { useState } from 'react';
import {
  Download,
  Edit3,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { BiasMode, DiodeSpecimenId, ObservationReading } from '../../../types/lab';
import {
  DIODE_SPECIMENS,
  evaluateTheoreticalCurrentAtDiodeVoltage,
} from '../../../utils/diodePhysics';
import { exportObservationsToCsv } from '../../../utils/csvExport';

interface StepObservationProps {
  readings: ObservationReading[];
  activeSpecimenId: DiodeSpecimenId;
  onAddReading: (reading: Omit<ObservationReading, 'id' | 'trialNumber' | 'recordedAt'>) => void;
  onUpdateReading: (id: string, patch: Partial<ObservationReading>) => void;
  onDeleteReading: (id: string) => void;
  onResetReadings: (biasMode?: BiasMode) => void;
  onLoadSampleData: () => void;
  onGoToSimulation: () => void;
}

export const StepObservation: React.FC<StepObservationProps> = ({
  readings,
  activeSpecimenId,
  onAddReading,
  onUpdateReading,
  onDeleteReading,
  onResetReadings,
  onLoadSampleData,
  onGoToSimulation,
}) => {
  const [activeTab, setActiveTab] = useState<BiasMode>('forward');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editVoltage, setEditVoltage] = useState('');
  const [editCurrent, setEditCurrent] = useState('');

  // Manual entry form state
  const [manualSupply, setManualSupply] = useState('1.00');
  const [manualVoltage, setManualVoltage] = useState('0.68');
  const [manualCurrent, setManualCurrent] = useState(activeTab === 'forward' ? '1.20' : '2.40');
  const [manualLoad, setManualLoad] = useState('470');
  const [manualTemp, setManualTemp] = useState('300');
  const [formError, setFormError] = useState<string | null>(null);

  const filteredReadings = readings
    .filter((r) => r.biasMode === activeTab)
    .sort((a, b) => a.trialNumber - b.trialNumber);

  const hasSampleData = filteredReadings.some((r) => r.isSampleData);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const vcc = Number(manualSupply);
    const vd = Number(manualVoltage);
    const currInput = Number(manualCurrent);
    const rLoad = Number(manualLoad);
    const temp = Number(manualTemp);

    if (
      [vcc, vd, currInput, rLoad, temp].some((n) => Number.isNaN(n) || n < 0)
    ) {
      setFormError('All measured physical quantities must be valid non-negative numbers.');
      return;
    }
    if (vd > 35 || vcc > 35) {
      setFormError('Voltage must remain within the 0–35 V bench limit.');
      return;
    }
    if (temp < 200 || temp > 450) {
      setFormError('Temperature must be between 200 K and 450 K.');
      return;
    }

    const specimen = DIODE_SPECIMENS[activeSpecimenId];
    // For reverse tab, input field is in µA; convert to mA for canonical storage
    const currentMa = activeTab === 'forward' ? currInput : currInput / 1000;
    const signedVd = activeTab === 'forward' ? vd : -vd;
    const theoreticalMa = Math.abs(
      evaluateTheoreticalCurrentAtDiodeVoltage(signedVd, activeSpecimenId, temp)
    );
    const staticResistanceOhm =
      currentMa > 1e-6 ? Number((vd / (currentMa / 1000)).toFixed(2)) : null;
    const powerMw = Number((vd * currentMa).toFixed(3));

    onAddReading({
      biasMode: activeTab,
      specimenId: activeSpecimenId,
      specimenLabel: specimen.shortName,
      temperatureK: temp,
      supplyVoltageV: vcc,
      loadResistanceOhm: rLoad,
      diodeVoltageV: Number(vd.toFixed(4)),
      diodeCurrentMa: Number(currentMa.toFixed(5)),
      theoreticalCurrentMa: Number(theoreticalMa.toFixed(5)),
      staticResistanceOhm,
      powerMw,
      isSampleData: false,
    });
  };

  const startEdit = (r: ObservationReading) => {
    setEditingId(r.id);
    setEditVoltage(r.diodeVoltageV.toFixed(4));
    setEditCurrent(
      r.biasMode === 'forward'
        ? r.diodeCurrentMa.toFixed(3)
        : (r.diodeCurrentMa * 1000).toFixed(2)
    );
  };

  const saveEdit = (r: ObservationReading) => {
    const vd = Number(editVoltage);
    const cVal = Number(editCurrent);
    if (Number.isNaN(vd) || Number.isNaN(cVal) || vd < 0 || cVal < 0) return;

    const currentMa = r.biasMode === 'forward' ? cVal : cVal / 1000;
    const signedVd = r.biasMode === 'forward' ? vd : -vd;
    const theoreticalMa = Math.abs(
      evaluateTheoreticalCurrentAtDiodeVoltage(signedVd, r.specimenId, r.temperatureK)
    );
    const staticResistanceOhm =
      currentMa > 1e-6 ? Number((vd / (currentMa / 1000)).toFixed(2)) : null;
    const powerMw = Number((vd * currentMa).toFixed(3));

    onUpdateReading(r.id, {
      diodeVoltageV: Number(vd.toFixed(4)),
      diodeCurrentMa: Number(currentMa.toFixed(5)),
      theoreticalCurrentMa: Number(theoreticalMa.toFixed(5)),
      staticResistanceOhm,
      powerMw,
      isSampleData: false,
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        {/* Header & Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-teal-700 tracking-wide">
              Step 7 · Empirical Data & Derived Quantities
            </div>
            <h2 className="text-2xl font-semibold text-slate-900 mt-1">
              Laboratory Observation Table
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Measured terminal values are clearly separated from automatically calculated resistance, power, and theoretical comparison columns.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onLoadSampleData}
              className="px-3 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-medium text-slate-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-teal-700" />
              Load Sample Calibration Data
            </button>
            <button
              type="button"
              onClick={() => exportObservationsToCsv(readings)}
              disabled={readings.length === 0}
              className="px-3 py-2 bg-[#0f294a] hover:bg-[#173b69] disabled:opacity-40 text-white rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV ({readings.length})
            </button>
            <button
              type="button"
              onClick={() => onResetReadings(activeTab)}
              disabled={filteredReadings.length === 0}
              className="px-3 py-2 border border-rose-200 hover:bg-rose-50 disabled:opacity-40 text-rose-700 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear {activeTab === 'forward' ? 'Forward' : 'Reverse'}
            </button>
          </div>
        </div>

        {/* Bias Mode Segmented Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="inline-flex p-1 bg-slate-100 rounded-lg">
            {(['forward', 'reverse'] as BiasMode[]).map((mode) => {
              const count = readings.filter((r) => r.biasMode === mode).length;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setActiveTab(mode);
                    setManualCurrent(mode === 'forward' ? '1.20' : '2.40');
                  }}
                  className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === mode
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mode === 'forward' ? 'Part A: Forward Bias' : 'Part B: Reverse Bias'} ({count})
                </button>
              );
            })}
          </div>

          {hasSampleData && (
            <span className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1">
              Note: Table contains labeled Sample Calibration Data
            </span>
          )}
        </div>

        {/* Data Table */}
        {filteredReadings.length === 0 ? (
          <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center space-y-3 bg-slate-50/50">
            <p className="text-sm font-medium text-slate-800">
              No {activeTab === 'forward' ? 'Forward Bias' : 'Reverse Bias'} observations recorded yet.
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Record readings directly from the Interactive Simulation bench, enter manual readings below, or load sample calibration data to inspect the analysis workflow.
            </p>
            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={onGoToSimulation}
                className="px-4 py-2 bg-[#0f294a] hover:bg-[#173b69] text-white text-xs font-medium rounded-lg cursor-pointer"
              >
                Go to Simulation Bench
              </button>
              <button
                type="button"
                onClick={onLoadSampleData}
                className="px-4 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg cursor-pointer"
              >
                Load Sample Calibration Data
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-xs md:text-sm border-collapse">
              <thead>
                <tr className="bg-slate-100/80 border-b border-slate-200 text-slate-600 text-[11px]">
                  <th colSpan={6} className="py-1.5 px-3 text-left font-semibold border-r border-slate-200">
                    Measured Experimental Parameters
                  </th>
                  <th colSpan={4} className="py-1.5 px-3 text-left font-semibold text-teal-800 bg-teal-50/50">
                    Calculated Derived Parameters
                  </th>
                  <th className="py-1.5 px-3 text-right font-semibold">Actions</th>
                </tr>
                <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs text-slate-600">
                  <th className="py-2.5 px-3 font-semibold">#</th>
                  <th className="py-2.5 px-3 font-semibold">Specimen</th>
                  <th className="py-2.5 px-3 font-semibold">V_CC (V)</th>
                  <th className="py-2.5 px-3 font-semibold">T (K)</th>
                  <th className="py-2.5 px-3 font-semibold">
                    {activeTab === 'forward' ? 'V_F (V)' : 'V_R (V)'}
                  </th>
                  <th className="py-2.5 px-3 font-semibold border-r border-slate-200">
                    {activeTab === 'forward' ? 'I_F (mA)' : 'I_R (µA)'}
                  </th>
                  <th className="py-2.5 px-3 font-semibold bg-teal-50/30">R_DC</th>
                  <th className="py-2.5 px-3 font-semibold bg-teal-50/30">P_D (mW)</th>
                  <th className="py-2.5 px-3 font-semibold bg-teal-50/30">
                    Theory ({activeTab === 'forward' ? 'mA' : 'µA'})
                  </th>
                  <th className="py-2.5 px-3 font-semibold bg-teal-50/30">Source</th>
                  <th className="py-2.5 px-3 text-right font-semibold">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReadings.map((r) => {
                  const isEditing = editingId === r.id;
                  const currentShown =
                    r.biasMode === 'forward'
                      ? r.diodeCurrentMa.toFixed(3)
                      : (r.diodeCurrentMa * 1000).toFixed(2);
                  const theoryShown =
                    r.biasMode === 'forward'
                      ? r.theoreticalCurrentMa.toFixed(3)
                      : (r.theoreticalCurrentMa * 1000).toFixed(2);

                  const rdcLabel =
                    r.staticResistanceOhm === null
                      ? '∞'
                      : r.staticResistanceOhm >= 1e6
                      ? `${(r.staticResistanceOhm / 1e6).toFixed(2)} MΩ`
                      : r.staticResistanceOhm >= 1000
                      ? `${(r.staticResistanceOhm / 1000).toFixed(2)} kΩ`
                      : `${r.staticResistanceOhm.toFixed(1)} Ω`;

                  return (
                    <tr key={r.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 font-mono text-slate-500 tabular-nums">
                        {r.trialNumber}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">
                        {r.specimenLabel}
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-700">
                        {r.supplyVoltageV.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600">
                        {r.temperatureK}
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums font-medium text-slate-900">
                        {isEditing ? (
                          <input
                            type="number"
                            step="0.001"
                            value={editVoltage}
                            onChange={(e) => setEditVoltage(e.target.value)}
                            className="w-20 border border-slate-300 rounded px-1.5 py-0.5 font-mono text-xs"
                          />
                        ) : (
                          r.diodeVoltageV.toFixed(3)
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums font-semibold text-[#0f294a] border-r border-slate-200">
                        {isEditing ? (
                          <input
                            type="number"
                            step="0.01"
                            value={editCurrent}
                            onChange={(e) => setEditCurrent(e.target.value)}
                            className="w-20 border border-slate-300 rounded px-1.5 py-0.5 font-mono text-xs"
                          />
                        ) : (
                          currentShown
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-700 bg-teal-50/20 whitespace-nowrap">
                        {rdcLabel}
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-700 bg-teal-50/20">
                        {r.powerMw.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600 bg-teal-50/20">
                        {theoryShown}
                      </td>
                      <td className="py-2.5 px-3 text-[11px] text-slate-500 bg-teal-50/20 whitespace-nowrap">
                        {r.isSampleData ? 'Sample Data' : 'Bench'}
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        {isEditing ? (
                          <span className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => saveEdit(r)}
                              aria-label="Save edited reading"
                              className="p-1 text-teal-700 hover:bg-teal-50 rounded cursor-pointer"
                            >
                              <Save className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              aria-label="Cancel edit"
                              className="p-1 text-slate-500 hover:bg-slate-100 rounded cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => startEdit(r)}
                              aria-label={`Edit trial ${r.trialNumber}`}
                              className="p-1 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteReading(r.id)}
                              aria-label={`Delete trial ${r.trialNumber}`}
                              className="p-1 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Manual Entry Row */}
        <form
          onSubmit={handleManualSubmit}
          className="border border-slate-200 rounded-xl p-4 bg-slate-50/60 space-y-3"
        >
          <div className="text-xs font-semibold text-slate-800">
            Add Manual Observation ({activeTab === 'forward' ? 'Forward Bias' : 'Reverse Bias'} ·{' '}
            {DIODE_SPECIMENS[activeSpecimenId].shortName})
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 items-end">
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Supply V_CC (V)</label>
              <input
                type="number"
                step="0.05"
                value={manualSupply}
                onChange={(e) => setManualSupply(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">
                Measured {activeTab === 'forward' ? 'V_F (V)' : 'V_R (V)'}
              </label>
              <input
                type="number"
                step="0.001"
                value={manualVoltage}
                onChange={(e) => setManualVoltage(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">
                Measured {activeTab === 'forward' ? 'I_F (mA)' : 'I_R (µA)'}
              </label>
              <input
                type="number"
                step="0.01"
                value={manualCurrent}
                onChange={(e) => setManualCurrent(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Load R_L (Ω)</label>
              <input
                type="number"
                step="10"
                value={manualLoad}
                onChange={(e) => setManualLoad(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Temp T (K)</label>
              <input
                type="number"
                step="1"
                value={manualTemp}
                onChange={(e) => setManualTemp(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
              />
            </div>
            <button
              type="submit"
              className="py-2 px-3 bg-teal-700 hover:bg-teal-800 text-white text-xs font-medium rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Row
            </button>
          </div>
          {formError && <p className="text-xs text-rose-700 font-medium">{formError}</p>}
        </form>
      </div>
    </div>
  );
};
