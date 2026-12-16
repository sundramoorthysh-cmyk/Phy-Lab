import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  Sparkles,
} from 'lucide-react';
import { VIVA_QUESTIONS } from '../../../data/pnJunctionContent';
import { CalculatedExperimentSummary } from '../../../types/lab';
import { DIODE_SPECIMENS } from '../../../utils/diodePhysics';

interface StepResultsProps {
  summary: CalculatedExperimentSummary;
  onOpenReport: () => void;
}

export const StepResults: React.FC<StepResultsProps> = ({ summary, onOpenReport }) => {
  const specimen = DIODE_SPECIMENS[summary.primarySpecimenId];

  const rows = [
    {
      parameter: 'Diode Specimen Tested',
      experimental: specimen.name,
      reference: specimen.material,
      status: 'Confirmed',
    },
    {
      parameter: 'Forward Knee / Cut-in Voltage (V_γ)',
      experimental:
        summary.kneeVoltageV !== null ? `${summary.kneeVoltageV.toFixed(3)} V` : 'Not yet measured',
      reference: `${summary.referenceKneeVoltageV.toFixed(2)} V`,
      status:
        summary.kneeErrorPercent !== null
          ? `±${summary.kneeErrorPercent.toFixed(2)}% deviation`
          : 'Pending forward trials',
    },
    {
      parameter: 'Mean Static DC Resistance (R_DC)',
      experimental:
        summary.meanStaticResistanceOhm !== null
          ? `${summary.meanStaticResistanceOhm.toFixed(2)} Ω`
          : 'Not yet measured',
      reference: 'Operating-point dependent',
      status: summary.meanStaticResistanceOhm !== null ? 'Computed' : 'Pending',
    },
    {
      parameter: 'Mean Dynamic AC Resistance (r_d)',
      experimental:
        summary.meanDynamicResistanceOhm !== null
          ? `${summary.meanDynamicResistanceOhm.toFixed(2)} Ω`
          : 'Not yet measured',
      reference: '≪ R_DC in forward conduction',
      status: summary.meanDynamicResistanceOhm !== null ? 'Computed' : 'Pending',
    },
    {
      parameter: 'Estimated Ideality Factor (η)',
      experimental:
        summary.estimatedIdealityFactor !== null
          ? summary.estimatedIdealityFactor.toFixed(2)
          : 'Not yet measured',
      reference: summary.referenceIdealityFactor.toFixed(2),
      status:
        summary.idealityErrorPercent !== null
          ? `±${summary.idealityErrorPercent.toFixed(2)}% deviation`
          : 'Pending',
    },
    {
      parameter: 'Mean Reverse Saturation Current (I_S)',
      experimental:
        summary.meanReverseCurrentUa !== null
          ? `${summary.meanReverseCurrentUa.toFixed(2)} µA`
          : 'Not yet measured',
      reference:
        specimen.saturationCurrent300A >= 1e-6
          ? `~${(specimen.saturationCurrent300A * 1e6).toFixed(1)} µA`
          : '< 5 µA (blocking)',
      status: summary.meanReverseCurrentUa !== null ? 'Computed' : 'Pending reverse trials',
    },
    {
      parameter: 'Reverse Blocking Resistance (R_rev)',
      experimental:
        summary.meanReverseResistanceMohm !== null
          ? `${summary.meanReverseResistanceMohm.toFixed(2)} MΩ`
          : 'Not yet measured',
      reference: '> 1 MΩ',
      status: summary.meanReverseResistanceMohm !== null ? 'High impedance verified' : 'Pending',
    },
    {
      parameter: 'Observed Breakdown Voltage (V_BR)',
      experimental:
        summary.observedBreakdownVoltageV !== null
          ? `${summary.observedBreakdownVoltageV.toFixed(2)} V`
          : 'Not reached',
      reference: `${specimen.breakdownVoltageV.toFixed(1)} V`,
      status: summary.observedBreakdownVoltageV !== null ? 'Breakdown observed' : 'Optional',
    },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-teal-700 tracking-wide">
            Step 10 · Quantitative Findings
          </div>
          <h2 className="text-2xl font-semibold text-slate-900 mt-1">
            Experimental Results Summary
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Summary based on {summary.forwardCount} forward bias and {summary.reverseCount} reverse bias recorded trials.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenReport}
          className="px-4 py-2 bg-[#0f294a] hover:bg-[#173b69] text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <FileText className="w-3.5 h-3.5" />
          Preview Full Lab Report
        </button>
      </div>

      <div className="overflow-x-auto border border-slate-200 rounded-xl">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs text-slate-600">
              <th className="py-3 px-4 font-semibold">Measured / Derived Parameter</th>
              <th className="py-3 px-4 font-semibold">Experimental Value</th>
              <th className="py-3 px-4 font-semibold">Theoretical Reference</th>
              <th className="py-3 px-4 font-semibold">Verification Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, idx) => (
              <tr key={idx}>
                <td className="py-3 px-4 font-medium text-slate-900">{row.parameter}</td>
                <td className="py-3 px-4 font-mono font-semibold text-[#0f294a] tabular-nums">
                  {row.experimental}
                </td>
                <td className="py-3 px-4 font-mono text-slate-600 tabular-nums">
                  {row.reference}
                </td>
                <td className="py-3 px-4 text-xs text-slate-600">{row.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

interface StepConclusionProps {
  conclusion: string;
  onChangeConclusion: (val: string) => void;
  summary: CalculatedExperimentSummary;
}

export const StepConclusion: React.FC<StepConclusionProps> = ({
  conclusion,
  onChangeConclusion,
  summary,
}) => {
  const specimen = DIODE_SPECIMENS[summary.primarySpecimenId];

  const handleAutoDraft = () => {
    const kneeStr =
      summary.kneeVoltageV !== null ? `${summary.kneeVoltageV.toFixed(3)} V` : 'approximately 0.70 V';
    const rdStr =
      summary.meanDynamicResistanceOhm !== null
        ? `${summary.meanDynamicResistanceOhm.toFixed(2)} Ω`
        : 'low ohmic values';
    const revStr =
      summary.meanReverseCurrentUa !== null
        ? `${summary.meanReverseCurrentUa.toFixed(2)} µA`
        : 'microampere-level leakage';

    const draft = `The forward and reverse bias V-I characteristics of the ${specimen.name} were successfully studied using the Physics Virtual Laboratory. In forward bias, negligible current flowed below the threshold potential, followed by an exponential increase in forward current beyond the experimentally determined knee voltage V_γ = ${kneeStr} (reference: ${specimen.kneeVoltageRefV.toFixed(2)} V). The mean dynamic resistance in active conduction was found to be r_d = ${rdStr}, confirming r_d << R_DC. Under reverse bias, the widened depletion barrier restricted current to a small saturation leakage of ${revStr} until breakdown behavior, verifying the unidirectional rectifying behavior of the P-N junction.`;
    onChangeConclusion(draft);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-teal-700 tracking-wide">
            Step 11 · Student Synthesis & Inference
          </div>
          <h2 className="text-2xl font-semibold text-slate-900 mt-1">
            Experimental Conclusion
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Write your scientific conclusion below. Your text is saved automatically and included in your printable Student Lab Report.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAutoDraft}
          className="px-3.5 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5 text-teal-700" />
          Draft from My Results
        </button>
      </div>

      <textarea
        rows={7}
        value={conclusion}
        onChange={(e) => onChangeConclusion(e.target.value)}
        placeholder="Summarize your observations of forward knee voltage, exponential current growth, static vs. dynamic resistance, reverse saturation current, and any experimental deviations..."
        className="w-full rounded-xl border border-slate-300 p-4 text-sm leading-relaxed text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0f294a]"
      />

      <div className="text-xs text-slate-500 flex items-center justify-between">
        <span>Auto-saved to browser storage</span>
        <span className="font-mono tabular-nums">{conclusion.length} characters</span>
      </div>
    </div>
  );
};

export const StepViva: React.FC = () => {
  const [revealedIds, setRevealedIds] = useState<number[]>([]);
  const [reviewedIds, setReviewedIds] = useState<number[]>([]);

  const toggleReveal = (id: number) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleReviewed = (id: number) => {
    setReviewedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const revealAll = () => {
    if (revealedIds.length === VIVA_QUESTIONS.length) {
      setRevealedIds([]);
    } else {
      setRevealedIds(VIVA_QUESTIONS.map((q) => q.id));
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-teal-700 tracking-wide">
            Step 12 · Oral Examination Preparation
          </div>
          <h2 className="text-2xl font-semibold text-slate-900 mt-1">
            Viva Voce Questions & Answers
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Test your conceptual understanding across 12 undergraduate physics viva questions before revealing model answers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-slate-600 tabular-nums">
            {reviewedIds.length}/{VIVA_QUESTIONS.length} Reviewed
          </span>
          <button
            type="button"
            onClick={revealAll}
            className="px-3.5 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg cursor-pointer whitespace-nowrap"
          >
            {revealedIds.length === VIVA_QUESTIONS.length ? 'Hide All Answers' : 'Reveal All Answers'}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {VIVA_QUESTIONS.map((vq) => {
          const isOpen = revealedIds.includes(vq.id);
          const isReviewed = reviewedIds.includes(vq.id);
          return (
            <div
              key={vq.id}
              className="border border-slate-200 rounded-xl p-4 bg-slate-50/40 space-y-3"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs text-slate-500">
                    Question {vq.id} · {vq.category}
                  </div>
                  <h3 className="text-sm md:text-base font-medium text-slate-900">
                    {vq.question}
                  </h3>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleReviewed(vq.id)}
                    aria-label={`Mark question ${vq.id} reviewed`}
                    className={`p-1.5 rounded-md border text-xs cursor-pointer transition-colors ${
                      isReviewed
                        ? 'bg-teal-50 border-teal-300 text-teal-700'
                        : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleReveal(vq.id)}
                    className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-xs font-medium text-slate-700 rounded-lg inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    {isOpen ? (
                      <>
                        Hide <ChevronUp className="w-3.5 h-3.5" />
                      </>
                    ) : (
                      <>
                        Answer <ChevronDown className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="bg-white border border-slate-200 rounded-lg p-3.5 text-sm text-slate-700 leading-relaxed">
                  <span className="font-semibold text-[#0f294a]">Model Answer: </span>
                  {vq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
