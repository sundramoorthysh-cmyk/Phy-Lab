import React from 'react';
import { Calculator } from 'lucide-react';
import { CalculatedExperimentSummary, ObservationReading } from '../../../types/lab';
import { DIODE_SPECIMENS } from '../../../utils/diodePhysics';

interface StepCalculationsProps {
  summary: CalculatedExperimentSummary;
  readings: ObservationReading[];
  onGoToSimulation: () => void;
}

export const StepCalculations: React.FC<StepCalculationsProps> = ({
  summary,
  readings,
  onGoToSimulation,
}) => {
  const specimen = DIODE_SPECIMENS[summary.primarySpecimenId];

  if (readings.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
        <Calculator className="w-8 h-8 text-slate-400 mx-auto" />
        <h2 className="text-lg font-semibold text-slate-900">
          No Experimental Data Available for Calculation
        </h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Record forward and reverse bias readings on the Interactive Simulation bench (or load Sample Calibration Data in the Observation Table) to generate live formula substitutions and error analysis.
        </p>
        <button
          type="button"
          onClick={onGoToSimulation}
          className="px-4 py-2 bg-[#0f294a] hover:bg-[#173b69] text-white text-xs font-medium rounded-lg cursor-pointer"
        >
          Open Interactive Simulation
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
        <div>
          <div className="text-xs font-medium text-teal-700 tracking-wide">
            Step 8 · Automated Formula Substitutions
          </div>
          <h2 className="text-2xl font-semibold text-slate-900 mt-1">
            Scientific Calculations & Error Analysis
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            All derived parameters below are computed dynamically in SI units from your recorded {specimen.name} observations.
          </p>
        </div>

        {/* Formula Substitution Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* 1. Knee Voltage */}
          <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 space-y-3">
            <div className="text-xs font-semibold text-slate-500">
              1. Knee / Cut-in Voltage (V_γ)
            </div>
            <div className="font-mono text-xs bg-white border border-slate-200 rounded-md px-3 py-2 text-slate-700">
              V_γ = −c / m  (x-axis intercept of linear forward tangent I_F = m·V_F + c)
            </div>
            <div className="text-sm text-slate-700 space-y-1">
              <div className="flex justify-between">
                <span>Experimental V_γ:</span>
                <span className="font-mono font-semibold text-[#0f294a] tabular-nums">
                  {summary.kneeVoltageV !== null ? `${summary.kneeVoltageV.toFixed(3)} V` : 'Need ≥ 2 active forward trials'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Reference Value ({specimen.shortName}):</span>
                <span className="font-mono text-slate-700 tabular-nums">
                  {summary.referenceKneeVoltageV.toFixed(2)} V
                </span>
              </div>
              <div className="flex justify-between">
                <span>Percentage Deviation:</span>
                <span className="font-mono text-slate-700 tabular-nums">
                  {summary.kneeErrorPercent !== null ? `${summary.kneeErrorPercent.toFixed(2)} %` : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Static DC Resistance */}
          <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 space-y-3">
            <div className="text-xs font-semibold text-slate-500">
              2. Static (DC) Resistance (R_DC)
            </div>
            <div className="font-mono text-xs bg-white border border-slate-200 rounded-md px-3 py-2 text-slate-700">
              R_DC = V_F / I_F
              {summary.sampleVoltageV !== null && summary.sampleCurrentMa !== null
                ? ` = ${summary.sampleVoltageV.toFixed(3)} V / ${(summary.sampleCurrentMa / 1000).toFixed(5)} A = ${summary.sampleStaticResistanceOhm?.toFixed(2)} Ω`
                : ''}
            </div>
            <div className="text-sm text-slate-700 space-y-1">
              <div className="flex justify-between">
                <span>Mean Active Static Resistance:</span>
                <span className="font-mono font-semibold text-[#0f294a] tabular-nums">
                  {summary.meanStaticResistanceOhm !== null
                    ? `${summary.meanStaticResistanceOhm.toFixed(2)} Ω`
                    : 'Need active forward trials'}
                </span>
              </div>
              <p className="text-xs text-slate-500 pt-1">
                Assumption: Evaluated in the active conduction region (I_F ≥ 0.4 mA) where DC drop includes bulk resistance R_s.
              </p>
            </div>
          </div>

          {/* 3. Dynamic Resistance & Ideality Factor */}
          <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 space-y-3">
            <div className="text-xs font-semibold text-slate-500">
              3. Dynamic Resistance (r_d) & Ideality Factor (η)
            </div>
            <div className="font-mono text-xs bg-white border border-slate-200 rounded-md px-3 py-2 text-slate-700">
              r_d = ΔV_F / ΔI_F   ·   η = 1 / (slope[ln(I_F) vs V_F] · V_T)
            </div>
            <div className="text-sm text-slate-700 space-y-1">
              <div className="flex justify-between">
                <span>Mean Dynamic Resistance (r_d):</span>
                <span className="font-mono font-semibold text-[#0f294a] tabular-nums">
                  {summary.meanDynamicResistanceOhm !== null
                    ? `${summary.meanDynamicResistanceOhm.toFixed(2)} Ω`
                    : 'Need ≥ 2 active points'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Ideality Factor (η):</span>
                <span className="font-mono font-semibold text-teal-800 tabular-nums">
                  {summary.estimatedIdealityFactor !== null
                    ? summary.estimatedIdealityFactor.toFixed(2)
                    : 'Need ≥ 3 exponential points (0.02–10 mA)'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Reference η / % Error:</span>
                <span className="font-mono text-slate-700 tabular-nums">
                  {summary.referenceIdealityFactor.toFixed(2)} /{' '}
                  {summary.idealityErrorPercent !== null
                    ? `${summary.idealityErrorPercent.toFixed(2)} %`
                    : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* 4. Reverse Characteristics */}
          <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 space-y-3">
            <div className="text-xs font-semibold text-slate-500">
              4. Reverse Saturation & Blocking Resistance
            </div>
            <div className="font-mono text-xs bg-white border border-slate-200 rounded-md px-3 py-2 text-slate-700">
              R_rev = V_R / I_R   (prior to reverse breakdown onset)
            </div>
            <div className="text-sm text-slate-700 space-y-1">
              <div className="flex justify-between">
                <span>Mean Reverse Saturation Current:</span>
                <span className="font-mono font-semibold text-[#0f294a] tabular-nums">
                  {summary.meanReverseCurrentUa !== null
                    ? `${summary.meanReverseCurrentUa.toFixed(2)} µA`
                    : 'No blocking reverse trials'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Mean Reverse Blocking Resistance:</span>
                <span className="font-mono text-slate-800 tabular-nums">
                  {summary.meanReverseResistanceMohm !== null
                    ? `${summary.meanReverseResistanceMohm.toFixed(2)} MΩ`
                    : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Observed Breakdown Voltage (V_BR):</span>
                <span className="font-mono text-amber-800 font-semibold tabular-nums">
                  {summary.observedBreakdownVoltageV !== null
                    ? `${summary.observedBreakdownVoltageV.toFixed(2)} V`
                    : 'Not reached in recorded trials'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Pair-by-pair Dynamic Resistance Breakdown */}
        {summary.dynamicResistancePairs.length > 0 && (
          <div className="space-y-3 pt-2">
            <h3 className="text-base font-semibold text-slate-900">
              Interval-by-Interval Dynamic Resistance (r_d = ΔV_F / ΔI_F)
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-xs md:text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs text-slate-600">
                    <th className="py-2.5 px-3 font-semibold">Trial Interval</th>
                    <th className="py-2.5 px-3 font-semibold">ΔV_F (V)</th>
                    <th className="py-2.5 px-3 font-semibold">ΔI_F (mA)</th>
                    <th className="py-2.5 px-3 font-semibold">Mid-Point I_F (mA)</th>
                    <th className="py-2.5 px-3 font-semibold">Dynamic Resistance r_d (Ω)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {summary.dynamicResistancePairs.map((pair, idx) => (
                    <tr key={idx}>
                      <td className="py-2 px-3 font-mono text-slate-700 tabular-nums">
                        Trial {pair.fromTrial} → Trial {pair.toTrial}
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums text-slate-700">
                        {pair.deltaV.toFixed(4)}
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums text-slate-700">
                        {pair.deltaIMa.toFixed(3)}
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums text-slate-600">
                        {pair.midCurrentMa.toFixed(3)}
                      </td>
                      <td className="py-2 px-3 font-mono font-semibold text-[#0f294a] tabular-nums">
                        {pair.rdOhm.toFixed(2)} Ω
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
