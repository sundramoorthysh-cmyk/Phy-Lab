import React from 'react';
import { Printer } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';
import {
  APPARATUS_ITEMS,
  PN_JUNCTION_CONTENT,
  VIVA_QUESTIONS,
} from '../data/pnJunctionContent';
import {
  CalculatedExperimentSummary,
  ObservationReading,
  StudentProfile,
} from '../types/lab';
import { DIODE_SPECIMENS } from '../utils/diodePhysics';

interface ReportGeneratorProps {
  profile: StudentProfile;
  onChangeProfile: (patch: Partial<StudentProfile>) => void;
  readings: ObservationReading[];
  summary: CalculatedExperimentSummary;
  conclusion: string;
  onChangeConclusion: (val: string) => void;
}

export const ReportGenerator: React.FC<ReportGeneratorProps> = ({
  profile,
  onChangeProfile,
  readings,
  summary,
  conclusion,
  onChangeConclusion,
}) => {
  const specimen = DIODE_SPECIMENS[summary.primarySpecimenId];
  const forwardReadings = readings
    .filter((r) => r.biasMode === 'forward')
    .sort((a, b) => a.diodeVoltageV - b.diodeVoltageV);
  const reverseReadings = readings
    .filter((r) => r.biasMode === 'reverse')
    .sort((a, b) => a.diodeVoltageV - b.diodeVoltageV);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Screen-only Configuration Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 no-print">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              Student Lab Report Generator
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Fill in your academic details below. Use your browser’s Print dialog (“Save as PDF”) to export a formatted A4 report.
            </p>
          </div>
          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2.5 bg-[#0f294a] hover:bg-[#173b69] text-white text-xs font-medium rounded-lg inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            Print / Save as PDF
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Student Name
            </label>
            <input
              type="text"
              value={profile.studentName}
              onChange={(e) => onChangeProfile({ studentName: e.target.value })}
              placeholder="e.g., A. Karthik"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Roll Number / Reg. ID
            </label>
            <input
              type="text"
              value={profile.rollNumber}
              onChange={(e) => onChangeProfile({ rollNumber: e.target.value })}
              placeholder="e.g., 24PHY1042"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Date of Experiment
            </label>
            <input
              type="date"
              value={profile.experimentDate}
              onChange={(e) => onChangeProfile({ experimentDate: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Department
            </label>
            <input
              type="text"
              value={profile.department}
              onChange={(e) => onChangeProfile({ department: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Institution
            </label>
            <input
              type="text"
              value={profile.institution}
              onChange={(e) => onChangeProfile({ institution: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Course / Subject
            </label>
            <input
              type="text"
              value={profile.course}
              onChange={(e) => onChangeProfile({ course: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Print-Ready Academic Report Sheet */}
      <article className="bg-white border border-slate-200 rounded-xl p-8 md:p-10 space-y-8 print-container">
        {/* Report Title Block */}
        <header className="border-b-2 border-[#0f294a] pb-5 space-y-4">
          <div className="flex flex-wrap justify-between items-start gap-4">
            <div>
              <div className="text-xs font-semibold text-teal-800 uppercase tracking-wider">
                {profile.institution} · {profile.department}
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mt-1">
                Laboratory Report: {PN_JUNCTION_CONTENT.title}
              </h2>
              <div className="text-xs text-slate-600 mt-1">{profile.course}</div>
            </div>
            <div className="text-xs font-mono text-slate-700 space-y-1 text-right">
              <div>Date: {profile.experimentDate}</div>
              <div>Specimen: {specimen.shortName}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs border-t border-slate-200">
            <div>
              <span className="text-slate-500 block">Student Name</span>
              <span className="font-semibold text-slate-900">
                {profile.studentName.trim() || '______________________'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Roll Number</span>
              <span className="font-mono font-semibold text-slate-900">
                {profile.rollNumber.trim() || '______________'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Recorded Trials</span>
              <span className="font-mono font-semibold text-slate-900">
                {forwardReadings.length} Fwd / {reverseReadings.length} Rev
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Signature / Grade</span>
              <span className="font-mono text-slate-400">______________</span>
            </div>
          </div>
        </header>

        {/* 1. Aim & Objectives */}
        <section className="space-y-2 print-avoid-break">
          <h3 className="text-sm font-bold text-[#0f294a] uppercase tracking-wide">
            1. Aim & Objectives
          </h3>
          <p className="text-sm text-slate-800 leading-relaxed">
            <strong>Aim:</strong> {PN_JUNCTION_CONTENT.aim}
          </p>
          <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
            {PN_JUNCTION_CONTENT.objectives.map((o, idx) => (
              <li key={idx}>{o}</li>
            ))}
          </ul>
        </section>

        {/* 2. Apparatus */}
        <section className="space-y-2 print-avoid-break">
          <h3 className="text-sm font-bold text-[#0f294a] uppercase tracking-wide">
            2. Apparatus Used
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
            {APPARATUS_ITEMS.map((item) => (
              <div key={item.id} className="border border-slate-200 rounded px-3 py-2">
                <span className="font-semibold text-slate-900">{item.name}</span> ({item.range})
              </div>
            ))}
          </div>
        </section>

        {/* 3. Theory & Governing Equations */}
        <section className="space-y-2 print-avoid-break">
          <h3 className="text-sm font-bold text-[#0f294a] uppercase tracking-wide">
            3. Theory & Governing Equations
          </h3>
          <p className="text-xs text-slate-700 leading-relaxed">
            A P-N junction diode conducts exponentially under forward bias once the applied voltage overcomes the built-in barrier potential (V_bi), and blocks majority carriers under reverse bias with only a microampere minority-carrier saturation current I_S until breakdown.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PN_JUNCTION_CONTENT.theoryEquations.slice(0, 4).map((eq, idx) => (
              <div key={idx} className="border border-slate-200 rounded p-2.5 text-xs">
                <div className="text-slate-500 font-medium">{eq.name}</div>
                <div className="font-mono font-semibold text-slate-900 mt-0.5">{eq.formula}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Procedure */}
        <section className="space-y-2 print-avoid-break">
          <h3 className="text-sm font-bold text-[#0f294a] uppercase tracking-wide">
            4. Experimental Procedure Summary
          </h3>
          <ol className="list-decimal pl-5 text-xs text-slate-700 space-y-1">
            {PN_JUNCTION_CONTENT.procedureForward.map((p) => (
              <li key={p.id}>{p.text}</li>
            ))}
            {PN_JUNCTION_CONTENT.procedureReverse.map((p) => (
              <li key={p.id}>{p.text}</li>
            ))}
          </ol>
        </section>

        {/* 5. Observation Tables */}
        <section className="space-y-4 print-break-before">
          <h3 className="text-sm font-bold text-[#0f294a] uppercase tracking-wide">
            5. Observation Tables
          </h3>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-800">
              Table A: Forward Bias Observations ({forwardReadings.length} trials)
            </div>
            {forwardReadings.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No forward bias trials recorded.</p>
            ) : (
              <table className="w-full text-xs border border-slate-300 border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-left">
                    <th className="border border-slate-300 px-2 py-1.5">#</th>
                    <th className="border border-slate-300 px-2 py-1.5">V_CC (V)</th>
                    <th className="border border-slate-300 px-2 py-1.5">V_F (V)</th>
                    <th className="border border-slate-300 px-2 py-1.5">I_F (mA)</th>
                    <th className="border border-slate-300 px-2 py-1.5">R_DC (Ω)</th>
                    <th className="border border-slate-300 px-2 py-1.5">P_D (mW)</th>
                  </tr>
                </thead>
                <tbody>
                  {forwardReadings.map((r) => (
                    <tr key={r.id}>
                      <td className="border border-slate-300 px-2 py-1 font-mono">{r.trialNumber}</td>
                      <td className="border border-slate-300 px-2 py-1 font-mono">{r.supplyVoltageV.toFixed(2)}</td>
                      <td className="border border-slate-300 px-2 py-1 font-mono">{r.diodeVoltageV.toFixed(3)}</td>
                      <td className="border border-slate-300 px-2 py-1 font-mono">{r.diodeCurrentMa.toFixed(3)}</td>
                      <td className="border border-slate-300 px-2 py-1 font-mono">
                        {r.staticResistanceOhm !== null ? r.staticResistanceOhm.toFixed(1) : '∞'}
                      </td>
                      <td className="border border-slate-300 px-2 py-1 font-mono">{r.powerMw.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-800">
              Table B: Reverse Bias Observations ({reverseReadings.length} trials)
            </div>
            {reverseReadings.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No reverse bias trials recorded.</p>
            ) : (
              <table className="w-full text-xs border border-slate-300 border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-left">
                    <th className="border border-slate-300 px-2 py-1.5">#</th>
                    <th className="border border-slate-300 px-2 py-1.5">V_CC (V)</th>
                    <th className="border border-slate-300 px-2 py-1.5">V_R (V)</th>
                    <th className="border border-slate-300 px-2 py-1.5">I_R (µA)</th>
                    <th className="border border-slate-300 px-2 py-1.5">R_DC</th>
                  </tr>
                </thead>
                <tbody>
                  {reverseReadings.map((r) => (
                    <tr key={r.id}>
                      <td className="border border-slate-300 px-2 py-1 font-mono">{r.trialNumber}</td>
                      <td className="border border-slate-300 px-2 py-1 font-mono">{r.supplyVoltageV.toFixed(2)}</td>
                      <td className="border border-slate-300 px-2 py-1 font-mono">{r.diodeVoltageV.toFixed(3)}</td>
                      <td className="border border-slate-300 px-2 py-1 font-mono">
                        {(r.diodeCurrentMa * 1000).toFixed(2)}
                      </td>
                      <td className="border border-slate-300 px-2 py-1 font-mono">
                        {r.staticResistanceOhm !== null
                          ? r.staticResistanceOhm >= 1e6
                            ? `${(r.staticResistanceOhm / 1e6).toFixed(2)} MΩ`
                            : `${r.staticResistanceOhm.toFixed(1)} Ω`
                          : '∞'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* 6. Characteristic Graphs */}
        {readings.length > 0 && (
          <section className="space-y-3 print-avoid-break">
            <h3 className="text-sm font-bold text-[#0f294a] uppercase tracking-wide">
              6. V-I Characteristic Graphs
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-slate-200 rounded-lg p-3">
                <div className="text-xs font-semibold text-slate-800 mb-2">
                  Forward Bias V-I Curve (I_F mA vs V_F V)
                </div>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={forwardReadings}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="diodeVoltageV" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} width={40} />
                      <Line
                        type="monotone"
                        dataKey="diodeCurrentMa"
                        stroke="#0f294a"
                        strokeWidth={2}
                        dot={{ r: 3 }}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg p-3">
                <div className="text-xs font-semibold text-slate-800 mb-2">
                  Reverse Bias V-I Curve (I_R mA vs V_R V)
                </div>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={reverseReadings}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="diodeVoltageV" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} width={45} />
                      <Line
                        type="monotone"
                        dataKey="diodeCurrentMa"
                        stroke="#dc2626"
                        strokeWidth={2}
                        dot={{ r: 3 }}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 7. Calculations & Results */}
        <section className="space-y-2 print-avoid-break">
          <h3 className="text-sm font-bold text-[#0f294a] uppercase tracking-wide">
            7. Calculated Results Summary
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div className="border border-slate-200 rounded p-3">
              <div className="text-slate-500">Knee Voltage (V_γ)</div>
              <div className="font-mono font-bold text-slate-900 text-sm mt-0.5">
                {summary.kneeVoltageV !== null ? `${summary.kneeVoltageV.toFixed(3)} V` : '—'}
              </div>
            </div>
            <div className="border border-slate-200 rounded p-3">
              <div className="text-slate-500">Mean Static Resistance (R_DC)</div>
              <div className="font-mono font-bold text-slate-900 text-sm mt-0.5">
                {summary.meanStaticResistanceOhm !== null
                  ? `${summary.meanStaticResistanceOhm.toFixed(2)} Ω`
                  : '—'}
              </div>
            </div>
            <div className="border border-slate-200 rounded p-3">
              <div className="text-slate-500">Mean Dynamic Resistance (r_d)</div>
              <div className="font-mono font-bold text-slate-900 text-sm mt-0.5">
                {summary.meanDynamicResistanceOhm !== null
                  ? `${summary.meanDynamicResistanceOhm.toFixed(2)} Ω`
                  : '—'}
              </div>
            </div>
            <div className="border border-slate-200 rounded p-3">
              <div className="text-slate-500">Ideality Factor (η)</div>
              <div className="font-mono font-bold text-slate-900 text-sm mt-0.5">
                {summary.estimatedIdealityFactor !== null
                  ? summary.estimatedIdealityFactor.toFixed(2)
                  : '—'}
              </div>
            </div>
            <div className="border border-slate-200 rounded p-3">
              <div className="text-slate-500">Mean Reverse Current (I_S)</div>
              <div className="font-mono font-bold text-slate-900 text-sm mt-0.5">
                {summary.meanReverseCurrentUa !== null
                  ? `${summary.meanReverseCurrentUa.toFixed(2)} µA`
                  : '—'}
              </div>
            </div>
            <div className="border border-slate-200 rounded p-3">
              <div className="text-slate-500">Observed Breakdown (V_BR)</div>
              <div className="font-mono font-bold text-slate-900 text-sm mt-0.5">
                {summary.observedBreakdownVoltageV !== null
                  ? `${summary.observedBreakdownVoltageV.toFixed(2)} V`
                  : 'Not reached'}
              </div>
            </div>
          </div>
        </section>

        {/* 8. Conclusion */}
        <section className="space-y-2 print-avoid-break">
          <h3 className="text-sm font-bold text-[#0f294a] uppercase tracking-wide">
            8. Conclusion
          </h3>
          <textarea
            rows={4}
            value={conclusion}
            onChange={(e) => onChangeConclusion(e.target.value)}
            placeholder="Enter your final conclusion here (synced with Experiment Step 11)..."
            className="w-full rounded-lg border border-slate-300 p-3 text-xs leading-relaxed text-slate-800 no-print"
          />
          <p className="hidden print:block text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
            {conclusion.trim() ||
              'Forward and reverse bias V-I characteristics of the P-N junction diode were verified experimentally.'}
          </p>
        </section>

        {/* 9. Selected Viva Questions */}
        <section className="space-y-2 print-break-before">
          <h3 className="text-sm font-bold text-[#0f294a] uppercase tracking-wide">
            9. Viva Voce Reference
          </h3>
          <div className="space-y-2">
            {VIVA_QUESTIONS.slice(0, 6).map((vq) => (
              <div key={vq.id} className="text-xs border-b border-slate-100 pb-2">
                <div className="font-semibold text-slate-900">
                  Q{vq.id}. {vq.question}
                </div>
                <div className="text-slate-700 mt-0.5">{vq.answer}</div>
              </div>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
};
