import React, { useMemo, useState } from 'react';
import { LineChart as LineChartIcon } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ComposedChart,
} from 'recharts';
import {
  CalculatedExperimentSummary,
  DiodeSpecimenId,
  ObservationReading,
} from '../../../types/lab';
import { generateTheoreticalCurve } from '../../../utils/diodePhysics';

interface StepGraphsProps {
  readings: ObservationReading[];
  summary: CalculatedExperimentSummary;
  activeSpecimenId: DiodeSpecimenId;
  onGoToSimulation: () => void;
  onLoadSampleData: () => void;
}

export const StepGraphs: React.FC<StepGraphsProps> = ({
  readings,
  summary,
  activeSpecimenId,
  onGoToSimulation,
  onLoadSampleData,
}) => {
  const [showTheoreticalOverlay, setShowTheoreticalOverlay] = useState(true);

  const forwardReadings = useMemo(
    () =>
      readings
        .filter((r) => r.biasMode === 'forward')
        .sort((a, b) => a.diodeVoltageV - b.diodeVoltageV),
    [readings]
  );

  const reverseReadings = useMemo(
    () =>
      readings
        .filter((r) => r.biasMode === 'reverse')
        .sort((a, b) => a.diodeVoltageV - b.diodeVoltageV),
    [readings]
  );

  const specimenToPlot = summary.primarySpecimenId ?? activeSpecimenId;
  const avgTemp =
    readings.length > 0
      ? Math.round(readings.reduce((s, r) => s + r.temperatureK, 0) / readings.length)
      : 300;

  const forwardData = useMemo(() => {
    const empirical = forwardReadings.map((r) => ({
      v: r.diodeVoltageV,
      empiricalMa: r.diodeCurrentMa,
      theoryMa: r.theoreticalCurrentMa,
    }));
    return empirical;
  }, [forwardReadings]);

  const reverseData = useMemo(() => {
    return reverseReadings.map((r) => ({
      v: r.diodeVoltageV,
      empiricalUa: Number((r.diodeCurrentMa * 1000).toFixed(2)),
      theoryUa: Number((r.theoreticalCurrentMa * 1000).toFixed(2)),
    }));
  }, [reverseReadings]);

  const combinedQuadrantData = useMemo(() => {
    const revPts = [...reverseReadings]
      .sort((a, b) => b.diodeVoltageV - a.diodeVoltageV)
      .map((r) => ({
        vSigned: Number((-r.diodeVoltageV).toFixed(3)),
        iSignedMa: Number((-r.diodeCurrentMa).toFixed(4)),
      }));
    const fwdPts = forwardReadings.map((r) => ({
      vSigned: Number(r.diodeVoltageV.toFixed(3)),
      iSignedMa: Number(r.diodeCurrentMa.toFixed(4)),
    }));
    return [...revPts, { vSigned: 0, iSignedMa: 0 }, ...fwdPts];
  }, [forwardReadings, reverseReadings]);

  const semiLogData = useMemo(() => {
    return forwardReadings
      .filter((r) => r.diodeCurrentMa > 0.005)
      .map((r) => ({
        v: r.diodeVoltageV,
        lnI: Number(Math.log(r.diodeCurrentMa / 1000).toFixed(3)),
      }));
  }, [forwardReadings]);

  // Theoretical reference preview only if user toggles it or compares against empirical
  const theoryFwdCurve = useMemo(
    () => generateTheoreticalCurve('forward', specimenToPlot, avgTemp, 470),
    [specimenToPlot, avgTemp]
  );

  if (readings.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
        <LineChartIcon className="w-8 h-8 text-slate-400 mx-auto" />
        <h2 className="text-lg font-semibold text-slate-900">
          Record Observations to Plot V-I Graphs
        </h2>
        <p className="text-sm text-slate-600 max-w-lg mx-auto">
          Scientific graphs are plotted directly from your Observation Table trials. Record points on the Virtual Workbench or load clearly labeled Sample Calibration Data to inspect the curves.
        </p>
        <div className="flex items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onGoToSimulation}
            className="px-4 py-2 bg-[#0f294a] hover:bg-[#173b69] text-white text-xs font-medium rounded-lg cursor-pointer"
          >
            Open Simulation Bench
          </button>
          <button
            type="button"
            onClick={onLoadSampleData}
            className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg cursor-pointer"
          >
            Load Sample Calibration Data
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-teal-700 tracking-wide">
            Step 9 · Empirical V-I Characteristic Plots
          </div>
          <h2 className="text-xl font-semibold text-slate-900 mt-0.5">
            Scientific Characteristic Graphs
          </h2>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showTheoreticalOverlay}
            onChange={(e) => setShowTheoreticalOverlay(e.target.checked)}
            className="rounded border-slate-300 text-[#0f294a] focus:ring-[#0f294a]"
          />
          Overlay Theoretical Shockley Model Comparison
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Graph 1: Forward Bias V-I Curve */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              1. Forward Bias V-I Characteristic (I_F vs V_F)
            </h3>
            <p className="text-xs text-slate-500">
              {forwardData.length} empirical forward trials · Knee V_γ ={' '}
              {summary.kneeVoltageV !== null ? `${summary.kneeVoltageV.toFixed(3)} V` : 'Pending'}
            </p>
          </div>
          <div className="h-72 w-full">
            {forwardData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg">
                No forward bias readings recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={forwardData} margin={{ top: 10, right: 20, left: 6, bottom: 14 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="v"
                    type="number"
                    domain={[0, 'auto']}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    label={{
                      value: 'Forward Diode Voltage V_F (V)',
                      position: 'insideBottom',
                      offset: -8,
                      fontSize: 11,
                      fill: '#475569',
                    }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#475569' }}
                    width={52}
                    label={{
                      value: 'Forward Current I_F (mA)',
                      angle: -90,
                      position: 'insideLeft',
                      fontSize: 11,
                      fill: '#475569',
                    }}
                  />
                  <Tooltip
                    contentStyle={{ fontSize: '12px', borderRadius: '8px' }}
                    labelFormatter={(lbl) => `V_F = ${Number(lbl).toFixed(3)} V`}
                  />
                  <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: '11px' }} />
                  {summary.kneeVoltageV !== null && (
                    <ReferenceLine
                      x={summary.kneeVoltageV}
                      stroke="#d97706"
                      strokeDasharray="4 4"
                      label={{
                        value: `V_γ ≈ ${summary.kneeVoltageV}V`,
                        position: 'top',
                        fontSize: 10,
                        fill: '#b45309',
                      }}
                    />
                  )}
                  {showTheoreticalOverlay && (
                    <Line
                      type="monotone"
                      dataKey="theoryMa"
                      name="Theoretical Model (mA)"
                      stroke="#94a3b8"
                      strokeDasharray="5 4"
                      strokeWidth={2}
                      dot={false}
                    />
                  )}
                  <Line
                    type="monotone"
                    dataKey="empiricalMa"
                    name="Measured I_F (mA)"
                    stroke="#0f294a"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#0d9488', stroke: '#ffffff', strokeWidth: 1.5 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Graph 2: Reverse Bias V-I Curve */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              2. Reverse Bias V-I Characteristic (I_R vs V_R)
            </h3>
            <p className="text-xs text-slate-500">
              {reverseData.length} empirical reverse trials · Blocking current in µA
            </p>
          </div>
          <div className="h-72 w-full">
            {reverseData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg">
                No reverse bias readings recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={reverseData} margin={{ top: 10, right: 20, left: 6, bottom: 14 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="v"
                    type="number"
                    domain={[0, 'auto']}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    label={{
                      value: 'Reverse Voltage Magnitude V_R (V)',
                      position: 'insideBottom',
                      offset: -8,
                      fontSize: 11,
                      fill: '#475569',
                    }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#475569' }}
                    width={58}
                    label={{
                      value: 'Reverse Current I_R (µA)',
                      angle: -90,
                      position: 'insideLeft',
                      fontSize: 11,
                      fill: '#475569',
                    }}
                  />
                  <Tooltip
                    contentStyle={{ fontSize: '12px', borderRadius: '8px' }}
                    labelFormatter={(lbl) => `V_R = ${Number(lbl).toFixed(2)} V`}
                  />
                  <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: '11px' }} />
                  {showTheoreticalOverlay && (
                    <Line
                      type="monotone"
                      dataKey="theoryUa"
                      name="Theoretical Model (µA)"
                      stroke="#94a3b8"
                      strokeDasharray="5 4"
                      strokeWidth={2}
                      dot={false}
                    />
                  )}
                  <Line
                    type="monotone"
                    dataKey="empiricalUa"
                    name="Measured I_R (µA)"
                    stroke="#dc2626"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#dc2626', stroke: '#ffffff', strokeWidth: 1.5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Graph 3: Combined Full-Quadrant V-I Curve */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              3. Full-Quadrant Diode Characteristic (Q1 Forward + Q3 Reverse)
            </h3>
            <p className="text-xs text-slate-500">
              Unified signed plot illustrating asymmetric conduction across Quadrant I and Quadrant III.
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={combinedQuadrantData} margin={{ top: 10, right: 20, left: 6, bottom: 14 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="vSigned"
                  type="number"
                  domain={['auto', 'auto']}
                  tick={{ fontSize: 11, fill: '#475569' }}
                  label={{
                    value: 'Signed Diode Voltage V_D (V)',
                    position: 'insideBottom',
                    offset: -8,
                    fontSize: 11,
                    fill: '#475569',
                  }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#475569' }}
                  width={54}
                  label={{
                    value: 'Signed Current I_D (mA)',
                    angle: -90,
                    position: 'insideLeft',
                    fontSize: 11,
                    fill: '#475569',
                  }}
                />
                <ReferenceLine x={0} stroke="#64748b" strokeWidth={1.2} />
                <ReferenceLine y={0} stroke="#64748b" strokeWidth={1.2} />
                <Tooltip
                  contentStyle={{ fontSize: '12px', borderRadius: '8px' }}
                  labelFormatter={(lbl) => `V_D = ${Number(lbl).toFixed(3)} V`}
                />
                <Line
                  type="monotone"
                  dataKey="iSignedMa"
                  name="Signed I_D (mA)"
                  stroke="#0284c7"
                  strokeWidth={2.4}
                  dot={{ r: 3.5, fill: '#0f294a' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Graph 4: Semi-Log ln(I_F) vs V_F Linearity Plot */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              4. Semi-Log Plot ln(I_F) vs V_F (Ideality Factor Extraction)
            </h3>
            <p className="text-xs text-slate-500">
              Slope = 1 / (η · V_T) · Estimated η ={' '}
              {summary.estimatedIdealityFactor !== null
                ? summary.estimatedIdealityFactor.toFixed(2)
                : 'Need ≥ 3 active exponential points'}
            </p>
          </div>
          <div className="h-72 w-full">
            {semiLogData.length < 2 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg">
                Record at least 2 forward bias trials with I_F &gt; 0.005 mA to view semi-log linearity.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 10, right: 20, left: 6, bottom: 14 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="v"
                    type="number"
                    name="V_F"
                    unit=" V"
                    domain={['auto', 'auto']}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    label={{
                      value: 'Forward Voltage V_F (V)',
                      position: 'insideBottom',
                      offset: -8,
                      fontSize: 11,
                      fill: '#475569',
                    }}
                  />
                  <YAxis
                    dataKey="lnI"
                    type="number"
                    name="ln(I_F)"
                    tick={{ fontSize: 11, fill: '#475569' }}
                    width={54}
                    label={{
                      value: 'ln(I_F [A])',
                      angle: -90,
                      position: 'insideLeft',
                      fontSize: 11,
                      fill: '#475569',
                    }}
                  />
                  <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                  <Scatter name="Empirical ln(I_F)" data={semiLogData} fill="#0d9488" />
                </ScatterChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Reference Shockley Envelope Note */}
      {theoryFwdCurve.length > 0 && (
        <div className="text-xs text-slate-500 text-right">
          Theoretical overlay computed at T = {avgTemp} K for {specimenToPlot.toUpperCase()}.
        </div>
      )}
    </div>
  );
};
