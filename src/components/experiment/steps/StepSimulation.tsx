import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Check,
  Minus,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BiasMode,
  DiodeSpecimenId,
  SimulationResult,
  SimulationState,
} from '../../../types/lab';
import {
  DIODE_SPECIMENS,
  generateTheoreticalCurve,
} from '../../../utils/diodePhysics';
import { JunctionCanvas } from './JunctionCanvas';

interface StepSimulationProps {
  simState: SimulationState;
  simResult: SimulationResult;
  onChangeSimState: (updater: (prev: SimulationState) => SimulationState) => void;
  onRecordReading: () => void;
  onLoadCalibrationSweep: () => void;
  onResetBench: () => void;
  recordedCount: number;
}

export const StepSimulation: React.FC<StepSimulationProps> = ({
  simState,
  simResult,
  onChangeSimState,
  onRecordReading,
  onLoadCalibrationSweep,
  onResetBench,
  recordedCount,
}) => {
  const [viewMode, setViewMode] = useState<'split' | 'circuit' | 'junction'>('split');
  const [justRecorded, setJustRecorded] = useState(false);

  const specimen = DIODE_SPECIMENS[simState.specimenId];
  const maxSupply = simState.biasMode === 'forward' ? 10.0 : 30.0;

  const miniCurveData = useMemo(() => {
    const pts = generateTheoreticalCurve(
      simState.biasMode,
      simState.specimenId,
      simState.temperatureK,
      simState.loadResistanceOhm
    );
    return pts.map((p) => ({
      v: p.voltageV,
      i: simState.biasMode === 'forward' ? p.currentMa : p.currentUa,
    }));
  }, [
    simState.biasMode,
    simState.specimenId,
    simState.temperatureK,
    simState.loadResistanceOhm,
  ]);

  const activePointX = Number(Math.abs(simResult.diodeVoltageV).toFixed(4));
  const activePointY =
    simState.biasMode === 'forward'
      ? Number((Math.abs(simResult.diodeCurrentA) * 1000).toFixed(4))
      : Number((Math.abs(simResult.diodeCurrentA) * 1e6).toFixed(2));

  const handleRecordClick = () => {
    onRecordReading();
    setJustRecorded(true);
    setTimeout(() => setJustRecorded(false), 1200);
  };

  const stepSupply = (delta: number) => {
    onChangeSimState((prev) => {
      const limit = prev.biasMode === 'forward' ? 10 : 30;
      const next = Math.min(limit, Math.max(0, Number((prev.supplyVoltageV + delta).toFixed(2))));
      return { ...prev, supplyVoltageV: next };
    });
  };

  // Current pulse speed indicator for SVG circuit wire
  const absMa = Math.abs(simResult.diodeCurrentA) * 1000;
  const hasCurrent = absMa > 0.005;

  // Regime badge styling (explicit icon + text label, never hue-only)
  const getRegimeDisplay = () => {
    switch (simResult.regime) {
      case 'Thermal / Power Limit Warning':
        return {
          text: '▲ Power Limit Exceeded',
          cls: 'text-rose-700 bg-rose-50 border-rose-200',
        };
      case 'Reverse Breakdown':
        return {
          text: '▲ Reverse Breakdown',
          cls: 'text-amber-800 bg-amber-50 border-amber-200',
        };
      case 'Forward Conduction':
        return {
          text: '● Forward Conduction',
          cls: 'text-emerald-800 bg-emerald-50 border-emerald-200',
        };
      case 'Reverse Blocking':
        return {
          text: '● Reverse Blocking',
          cls: 'text-sky-800 bg-sky-50 border-sky-200',
        };
      case 'Cut-off Region':
        return {
          text: '○ Cut-off (Below Knee)',
          cls: 'text-slate-700 bg-slate-100 border-slate-200',
        };
      default:
        return {
          text: '○ Zero-Bias Equilibrium',
          cls: 'text-slate-700 bg-slate-100 border-slate-200',
        };
    }
  };

  const regimeBadge = getRegimeDisplay();

  return (
    <div className="space-y-4">
      {/* Top Instrument Ribbon */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-medium text-teal-700">
            Step 6 · Live Virtual Workbench
          </span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="text-sm font-semibold text-slate-900">
            {specimen.name}
          </span>
          <span
            className={`px-2.5 py-1 rounded-md border text-xs font-medium ${regimeBadge.cls}`}
          >
            {regimeBadge.text}
          </span>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(
            [
              { id: 'split', label: 'Split Bench' },
              { id: 'circuit', label: 'Circuit View' },
              { id: 'junction', label: 'Junction Physics' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewMode(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Two-Zone Asymmetric Console */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT STAGE (65% -> 8 cols on xl) */}
        <div className="xl:col-span-8 space-y-4">
          {/* Interactive Bench & Microscopic Stage */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
            {(viewMode === 'split' || viewMode === 'circuit') && (
              <div className="border border-slate-200 rounded-lg bg-slate-50 p-3">
                <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
                  <span className="font-semibold text-slate-800">
                    Active Circuit Bench ({simState.biasMode === 'forward' ? 'Forward Bias' : 'Reverse Bias'})
                  </span>
                  <span className="font-mono tabular-nums">
                    V_CC = {simState.supplyVoltageV.toFixed(2)} V · R_L = {simState.loadResistanceOhm} Ω
                  </span>
                </div>

                <svg
                  viewBox="0 0 680 210"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Live P-N junction diode circuit simulation with voltmeter and ammeter readouts"
                >
                  <rect width="680" height="210" rx="6" fill="#ffffff" />

                  {/* Main conductive wire loop */}
                  <path
                    d="M 105 90 L 105 46 L 580 46 L 580 175 L 105 175 L 105 138"
                    fill="none"
                    stroke={hasCurrent ? '#0f294a' : '#64748b'}
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />

                  {/* Current flow indicator arrows when active */}
                  {hasCurrent && (
                    <path
                      d={
                        simState.biasMode === 'forward'
                          ? 'M 260 46 L 270 46 M 430 46 L 440 46 M 580 140 L 580 150 M 340 175 L 330 175'
                          : 'M 270 46 L 260 46 M 440 46 L 430 46'
                      }
                      fill="none"
                      stroke="#0d9488"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  )}

                  {/* Parallel Voltmeter wires */}
                  <path
                    d="M 580 72 L 455 72 L 455 152 L 580 152"
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth="1.8"
                    strokeDasharray="4 3"
                  />
                  <circle cx="580" cy="72" r="3.5" fill="#0284c7" />
                  <circle cx="580" cy="152" r="3.5" fill="#0284c7" />

                  {/* DC Supply Unit */}
                  <rect
                    x="30"
                    y="62"
                    width="150"
                    height="90"
                    rx="8"
                    fill="#f8fafc"
                    stroke="#0f294a"
                    strokeWidth="2"
                  />
                  <rect x="44" y="74" width="122" height="32" rx="4" fill="#0f294a" />
                  <text
                    x="105"
                    y="95"
                    textAnchor="middle"
                    fill="#38bdf8"
                    className="font-mono text-sm font-semibold"
                  >
                    {simState.biasMode === 'forward' ? '+' : '−'}
                    {simState.supplyVoltageV.toFixed(2)} V
                  </text>
                  <text x="105" y="124" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="600">
                    DC Supply ({simState.biasMode === 'forward' ? 'FWD' : 'REV'})
                  </text>
                  <text x="105" y="140" textAnchor="middle" fill="#64748b" fontSize="9">
                    {simState.biasMode === 'forward' ? 'Top: (+)  Bottom: (−)' : 'Top: (−)  Bottom: (+)'}
                  </text>

                  {/* Series Resistor R_L */}
                  <rect x="230" y="26" width="110" height="40" rx="6" fill="#fffbeb" stroke="#d97706" strokeWidth="1.6" />
                  <polyline
                    points="242,46 250,46 255,36 263,56 271,36 279,56 287,36 295,56 300,46 328,46"
                    fill="none"
                    stroke="#b45309"
                    strokeWidth="2"
                  />
                  <text x="285" y="80" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="600">
                    R_L = {simState.loadResistanceOhm} Ω
                  </text>

                  {/* Series Ammeter */}
                  <rect x="395" y="20" width="115" height="48" rx="6" fill="#0f294a" />
                  <text
                    x="452"
                    y="44"
                    textAnchor="middle"
                    fill="#5eead4"
                    className="font-mono text-sm font-semibold"
                  >
                    {simResult.diodeCurrentDisplay.toFixed(simResult.currentUnit === 'µA' ? 1 : 2)}{' '}
                    {simResult.currentUnit}
                  </text>
                  <text x="452" y="59" textAnchor="middle" fill="#94a3b8" fontSize="9">
                    AMMETER (SERIES)
                  </text>

                  {/* Parallel Voltmeter */}
                  <rect x="398" y="88" width="114" height="48" rx="6" fill="#0c4a6e" />
                  <text
                    x="455"
                    y="112"
                    textAnchor="middle"
                    fill="#e0f2fe"
                    className="font-mono text-sm font-semibold"
                  >
                    {Math.abs(simResult.diodeVoltageV).toFixed(3)} V
                  </text>
                  <text x="455" y="127" textAnchor="middle" fill="#bae6fd" fontSize="9">
                    VOLTMETER (V_D)
                  </text>

                  {/* Diode Device Under Test (DUT) */}
                  <rect
                    x="538"
                    y="80"
                    width="84"
                    height="64"
                    rx="8"
                    fill={
                      simResult.isOverPower
                        ? '#fef2f2'
                        : simResult.isBreakdown
                        ? '#fffbeb'
                        : '#f8fafc'
                    }
                    stroke={
                      simResult.isOverPower
                        ? '#dc2626'
                        : simResult.isBreakdown
                        ? '#d97706'
                        : '#0f294a'
                    }
                    strokeWidth="2"
                  />
                  {/* Flip orientation visually or show polarity labels cleanly */}
                  <polygon points="566,96 594,96 580,122" fill="#0f294a" />
                  <line x1="563" y1="122" x2="597" y2="122" stroke="#0f294a" strokeWidth="3" />
                  <text x="546" y="102" fill="#0d9488" fontSize="9" fontWeight="700">
                    P
                  </text>
                  <text x="546" y="126" fill="#64748b" fontSize="9" fontWeight="700">
                    N
                  </text>
                  <text x="580" y="138" textAnchor="middle" fill="#334155" fontSize="9.5" fontWeight="600">
                    {specimen.shortName}
                  </text>
                </svg>
              </div>
            )}

            {(viewMode === 'split' || viewMode === 'junction') && (
              <JunctionCanvas
                biasMode={simState.biasMode}
                result={simResult}
                temperatureK={simState.temperatureK}
              />
            )}

            {/* Digital Multimeter Readout Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/70">
                <div className="text-[11px] font-medium text-slate-500">
                  Diode Voltage (V_D)
                </div>
                <div className="mt-1 flex items-baseline">
                  <span className="text-xl font-mono font-semibold text-slate-900 tabular-nums">
                    {Math.abs(simResult.diodeVoltageV).toFixed(3)}
                  </span>
                  <span className="text-xs font-mono text-slate-500 ml-1">V</span>
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/70">
                <div className="text-[11px] font-medium text-slate-500">
                  Diode Current (I_D)
                </div>
                <div className="mt-1 flex items-baseline">
                  <span className="text-xl font-mono font-semibold text-[#0f294a] tabular-nums">
                    {simResult.diodeCurrentDisplay.toFixed(
                      simResult.currentUnit === 'µA' ? 1 : 2
                    )}
                  </span>
                  <span className="text-xs font-mono text-slate-500 ml-1">
                    {simResult.currentUnit}
                  </span>
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/70">
                <div className="text-[11px] font-medium text-slate-500">
                  Dynamic Resistance (r_d)
                </div>
                <div className="mt-1 flex items-baseline">
                  <span className="text-xl font-mono font-semibold text-slate-900 tabular-nums">
                    {simResult.dynamicResistanceOhm > 99999
                      ? `${(simResult.dynamicResistanceOhm / 1e6).toFixed(2)}`
                      : simResult.dynamicResistanceOhm.toFixed(1)}
                  </span>
                  <span className="text-xs font-mono text-slate-500 ml-1">
                    {simResult.dynamicResistanceOhm > 99999 ? 'MΩ' : 'Ω'}
                  </span>
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/70">
                <div className="text-[11px] font-medium text-slate-500">
                  Power Dissipation (P_D)
                </div>
                <div className="mt-1 flex items-baseline">
                  <span
                    className={`text-xl font-mono font-semibold tabular-nums ${
                      simResult.isOverPower ? 'text-rose-700' : 'text-slate-900'
                    }`}
                  >
                    {simResult.powerMw.toFixed(2)}
                  </span>
                  <span className="text-xs font-mono text-slate-500 ml-1">mW</span>
                </div>
              </div>
            </div>
          </div>

          {/* Live Operating Point V-I Characteristic Curve */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-teal-700" />
                  Live Operating Point on Theoretical {simState.biasMode === 'forward' ? 'Forward' : 'Reverse'} V-I Curve
                </h3>
                <p className="text-xs text-slate-500">
                  T = {simState.temperatureK} K · V_T = {simResult.thermalVoltageMv.toFixed(2)} mV · Effective Barrier = {simResult.effectiveBarrierV.toFixed(3)} V
                </p>
              </div>
              <div className="text-xs font-mono text-slate-700 tabular-nums bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1">
                Q({activePointX.toFixed(3)} V, {activePointY.toFixed(2)}{' '}
                {simState.biasMode === 'forward' ? 'mA' : 'µA'})
              </div>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={miniCurveData} margin={{ top: 10, right: 20, left: 6, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="v"
                    type="number"
                    domain={['auto', 'auto']}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    label={{
                      value:
                        simState.biasMode === 'forward'
                          ? 'Forward Voltage V_F (V)'
                          : 'Reverse Voltage V_R (V)',
                      position: 'insideBottom',
                      offset: -4,
                      fontSize: 11,
                      fill: '#475569',
                    }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#475569' }}
                    width={54}
                    label={{
                      value: simState.biasMode === 'forward' ? 'I_F (mA)' : 'I_R (µA)',
                      angle: -90,
                      position: 'insideLeft',
                      fontSize: 11,
                      fill: '#475569',
                    }}
                  />
                  <Tooltip
                    formatter={(val) => [
                      `${Number(val ?? 0).toFixed(3)} ${simState.biasMode === 'forward' ? 'mA' : 'µA'}`,
                      'Current',
                    ]}
                    labelFormatter={(lbl) => `V_D = ${Number(lbl ?? 0).toFixed(3)} V`}
                    contentStyle={{
                      fontSize: '12px',
                      borderRadius: '8px',
                      borderColor: '#cbd5e1',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="i"
                    stroke="#0f294a"
                    strokeWidth={2.2}
                    dot={false}
                    isAnimationActive={false}
                  />
                  <ReferenceDot
                    x={activePointX}
                    y={activePointY}
                    r={6}
                    fill="#0d9488"
                    stroke="#ffffff"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* RIGHT CONTROL & RECORDING DECK (35% -> 4 cols on xl) */}
        <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Instrument Control Deck
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Adjust circuit parameters and record points into your observation table.
            </p>
          </div>

          {/* Bias Mode Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700 block">
              Bias Polarity (DPDT Switch)
            </label>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg">
              {(['forward', 'reverse'] as BiasMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() =>
                    onChangeSimState((prev) => ({
                      ...prev,
                      biasMode: mode,
                      supplyVoltageV: mode === 'forward' ? 0.8 : 5.0,
                    }))
                  }
                  className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    simState.biasMode === mode
                      ? 'bg-[#0f294a] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mode === 'forward' ? 'Forward Bias' : 'Reverse Bias'}
                </button>
              ))}
            </div>
          </div>

          {/* Diode Specimen Dropdown */}
          <div className="space-y-2">
            <label htmlFor="specimen-select" className="text-xs font-semibold text-slate-700 block">
              Diode Specimen (DUT)
            </label>
            <select
              id="specimen-select"
              value={simState.specimenId}
              onChange={(e) =>
                onChangeSimState((prev) => ({
                  ...prev,
                  specimenId: e.target.value as DiodeSpecimenId,
                }))
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0f294a]"
            >
              {Object.values(DIODE_SPECIMENS).map((sp) => (
                <option key={sp.id} value={sp.id}>
                  {sp.name}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 leading-relaxed">{specimen.description}</p>
          </div>

          {/* Supply Voltage Control */}
          <div className="space-y-2 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="supply-input" className="text-xs font-semibold text-slate-700">
                Supply Voltage (V_CC)
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="supply-input"
                  type="number"
                  min={0}
                  max={maxSupply}
                  step={0.05}
                  value={simState.supplyVoltageV}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (!Number.isNaN(val)) {
                      onChangeSimState((prev) => ({
                        ...prev,
                        supplyVoltageV: Math.min(maxSupply, Math.max(0, val)),
                      }));
                    }
                  }}
                  className="w-20 rounded-md border border-slate-300 px-2 py-1 text-right font-mono text-xs text-slate-900 tabular-nums"
                />
                <span className="text-xs font-mono text-slate-500">V</span>
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={maxSupply}
              step={simState.biasMode === 'forward' ? 0.05 : 0.25}
              value={simState.supplyVoltageV}
              onChange={(e) =>
                onChangeSimState((prev) => ({
                  ...prev,
                  supplyVoltageV: Number(e.target.value),
                }))
              }
              aria-label="Supply Voltage Slider"
              className="w-full lab-slider"
            />

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => stepSupply(simState.biasMode === 'forward' ? -0.05 : -0.5)}
                className="px-2.5 py-1.5 border border-slate-200 rounded-md text-xs font-mono text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1 cursor-pointer"
              >
                <Minus className="w-3 h-3" />
                {simState.biasMode === 'forward' ? '0.05 V' : '0.5 V'}
              </button>
              <span className="text-[11px] text-slate-400 font-mono">
                0 – {maxSupply} V
              </span>
              <button
                type="button"
                onClick={() => stepSupply(simState.biasMode === 'forward' ? 0.05 : 0.5)}
                className="px-2.5 py-1.5 border border-slate-200 rounded-md text-xs font-mono text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                {simState.biasMode === 'forward' ? '0.05 V' : '0.5 V'}
              </button>
            </div>
          </div>

          {/* Series Load Resistor Control */}
          <div className="space-y-2 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="resistor-input" className="text-xs font-semibold text-slate-700">
                Series Load Resistor (R_L)
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="resistor-input"
                  type="number"
                  min={100}
                  max={2200}
                  step={10}
                  value={simState.loadResistanceOhm}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (!Number.isNaN(val)) {
                      onChangeSimState((prev) => ({
                        ...prev,
                        loadResistanceOhm: Math.min(2200, Math.max(100, val)),
                      }));
                    }
                  }}
                  className="w-20 rounded-md border border-slate-300 px-2 py-1 text-right font-mono text-xs text-slate-900 tabular-nums"
                />
                <span className="text-xs font-mono text-slate-500">Ω</span>
              </div>
            </div>
            <input
              type="range"
              min={100}
              max={2200}
              step={10}
              value={simState.loadResistanceOhm}
              onChange={(e) =>
                onChangeSimState((prev) => ({
                  ...prev,
                  loadResistanceOhm: Number(e.target.value),
                }))
              }
              aria-label="Load Resistance Slider"
              className="w-full lab-slider"
            />
            <div className="flex justify-between text-[11px] text-slate-400 font-mono">
              <span>100 Ω</span>
              <span>2200 Ω</span>
            </div>
          </div>

          {/* Temperature Control */}
          <div className="space-y-2 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="temp-input" className="text-xs font-semibold text-slate-700">
                Junction Temperature (T)
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="temp-input"
                  type="number"
                  min={250}
                  max={375}
                  step={1}
                  value={simState.temperatureK}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (!Number.isNaN(val)) {
                      onChangeSimState((prev) => ({
                        ...prev,
                        temperatureK: Math.min(375, Math.max(250, val)),
                      }));
                    }
                  }}
                  className="w-16 rounded-md border border-slate-300 px-2 py-1 text-right font-mono text-xs text-slate-900 tabular-nums"
                />
                <span className="text-xs font-mono text-slate-500">
                  K ({(simState.temperatureK - 273.15).toFixed(0)}°C)
                </span>
              </div>
            </div>
            <input
              type="range"
              min={250}
              max={375}
              step={1}
              value={simState.temperatureK}
              onChange={(e) =>
                onChangeSimState((prev) => ({
                  ...prev,
                  temperatureK: Number(e.target.value),
                }))
              }
              aria-label="Temperature Slider"
              className="w-full lab-slider"
            />
            <div className="flex justify-between text-[11px] text-slate-400 font-mono">
              <span>250 K (−23°C)</span>
              <span>300 K</span>
              <span>375 K (102°C)</span>
            </div>
          </div>

          {/* Power Dissipation Warning */}
          {simResult.isOverPower && (
            <div className="border border-rose-200 bg-rose-50 rounded-lg p-3 flex items-start gap-2.5 text-xs text-rose-800">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>
                Dissipation ({simResult.powerMw.toFixed(1)} mW) exceeds {specimen.maxPowerMw} mW specimen rating. Increase R_L or reduce supply voltage.
              </span>
            </div>
          )}

          {/* Primary Actions */}
          <div className="border-t border-slate-200 pt-4 space-y-2.5">
            <button
              type="button"
              onClick={handleRecordClick}
              className="w-full py-2.5 px-4 bg-[#0f294a] hover:bg-[#173b69] text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {justRecorded ? (
                <>
                  <Check className="w-4 h-4 text-teal-300" />
                  Reading Recorded ({recordedCount} Total)
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Record Reading to Table ({recordedCount})
                </>
              )}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onLoadCalibrationSweep}
                className="py-2 px-3 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-teal-700" />
                Sample Sweep
              </button>
              <button
                type="button"
                onClick={onResetBench}
                className="py-2 px-3 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                Reset Bench
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
