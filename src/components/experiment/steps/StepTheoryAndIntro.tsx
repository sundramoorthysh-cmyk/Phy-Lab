import React from 'react';
import { CheckCircle2, Circle, Info, BookOpen, ListChecks, Cpu } from 'lucide-react';
import { PN_JUNCTION_CONTENT } from '../../../data/pnJunctionContent';

interface IntroProps {
  onGoToSimulation: () => void;
}

export const StepIntroduction: React.FC<IntroProps> = ({ onGoToSimulation }) => {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <div className="flex-1 space-y-4">
            <div className="text-xs font-medium text-teal-700 tracking-wide">
              Step 1 · Background & Engineering Relevance
            </div>
            <h2 className="text-2xl font-semibold text-slate-900 text-balance">
              {PN_JUNCTION_CONTENT.title}
            </h2>
            <p className="text-sm font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
              <span className="text-slate-900 font-semibold">Aim: </span>
              {PN_JUNCTION_CONTENT.aim}
            </p>
            <div className="space-y-3 text-sm md:text-base leading-relaxed text-slate-700">
              {PN_JUNCTION_CONTENT.introduction.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          <div className="w-full lg:w-80 shrink-0 space-y-3">
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
              <img
                src="/src/assets/images/pn_junction_crystal_1797439901808.jpg"
                alt="Scientific cross-section diagram of a silicon P-N junction crystal lattice and depletion layer"
                referrerPolicy="no-referrer"
                className="w-full h-52 object-cover"
              />
              <div className="p-3.5 border-t border-slate-200 bg-white">
                <p className="text-xs font-medium text-slate-800">
                  Silicon P-N Junction Space-Charge Structure
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Fixed acceptor (−) and donor (+) ions establish the internal electric field across depletion width W.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onGoToSimulation}
              className="w-full py-2.5 px-4 bg-[#0f294a] hover:bg-[#173b69] text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Jump to Interactive Simulation
            </button>
          </div>
        </div>
      </div>

      <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-5 flex items-start gap-3.5">
        <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-amber-950">
            Simulation Model Scope & Physical Assumptions
          </h3>
          <p className="text-sm text-amber-900/90 leading-relaxed">
            {PN_JUNCTION_CONTENT.simulationLimitations}
          </p>
        </div>
      </div>
    </div>
  );
};

export const StepObjectives: React.FC = () => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
      <div>
        <div className="text-xs font-medium text-teal-700 tracking-wide">
          Step 2 · Measurable Learning Outcomes
        </div>
        <h2 className="text-2xl font-semibold text-slate-900 mt-1">
          Experimental Objectives
        </h2>
        <p className="text-sm text-slate-600 mt-1.5">
          Upon completing this virtual experiment, you will be able to perform the following analyses accurately.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PN_JUNCTION_CONTENT.objectives.map((obj, index) => (
          <div
            key={index}
            className="border border-slate-200 rounded-lg p-4 bg-slate-50/60 flex items-start gap-3.5"
          >
            <span className="font-mono text-xs font-semibold text-[#0f294a] bg-white border border-slate-200 rounded-md px-2 py-1 shrink-0 tabular-nums">
              0{index + 1}
            </span>
            <p className="text-sm text-slate-700 leading-relaxed">{obj}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const StepTheory: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="text-xs font-medium text-teal-700 tracking-wide">
              Step 3 · Solid-State Physics & Mathematical Model
            </div>
            <h2 className="text-2xl font-semibold text-slate-900 mt-1">
              Theory & Governing Equations
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <BookOpen className="w-4 h-4 text-slate-400" />
            <span>Shockley Model · Abrupt Junction</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4 text-sm md:text-[15px] leading-relaxed text-slate-700">
            <div>
              <h3 className="text-base font-semibold text-slate-900 mb-1.5">
                1. Equilibrium & Depletion Barrier Formation
              </h3>
              <p>
                When a p-type semiconductor (majority holes) and an n-type semiconductor (majority electrons) form a metallurgical junction, thermal diffusion drives holes into the n-side and electrons into the p-side. Near the boundary, mobile carriers recombine and expose stationary ionized dopants—negatively charged acceptors on the p-side and positively charged donors on the n-side. This creates a space-charge depletion region of width <span className="font-mono font-medium">W</span> and a built-in electrostatic potential <span className="font-mono font-medium">V_bi</span> (roughly <span className="font-mono">0.72 V</span> in Silicon and <span className="font-mono">0.32 V</span> in Germanium at 300 K) that halts net diffusion at zero bias.
              </p>
            </div>

            <div>
              <h3 className="text-base font-semibold text-slate-900 mb-1.5">
                2. Forward Bias & Exponential Conduction
              </h3>
              <p>
                Connecting the positive terminal of a DC source to the p-region (anode) and negative to the n-region (cathode) opposes the internal field, reducing the net barrier to <span className="font-mono font-medium">V_bi − V_D</span>. Below the knee voltage <span className="font-mono font-medium">V_γ</span>, current remains minimal; above <span className="font-mono font-medium">V_γ</span>, majority carrier injection across the narrowed depletion zone grows exponentially according to the Shockley equation.
              </p>
            </div>

            <div>
              <h3 className="text-base font-semibold text-slate-900 mb-1.5">
                3. Reverse Bias, Saturation & Breakdown
              </h3>
              <p>
                Reversing polarity reinforces the internal field, widening the depletion layer and suppressing majority carrier diffusion. Only a tiny reverse saturation current <span className="font-mono font-medium">I_S</span> (carried by thermally generated minority carriers) flows until the reverse electric field reaches the critical breakdown threshold <span className="font-mono font-medium">V_BR</span>, triggering either Zener quantum tunneling (heavily doped junctions) or Avalanche impact ionization.
              </p>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-3">
            <img
              src="/src/assets/images/pn_junction_crystal_1797439901808.jpg"
              alt="P-N Junction depletion layer electric field"
              referrerPolicy="no-referrer"
              className="w-full h-44 object-cover rounded-lg border border-slate-200"
            />
            <h4 className="text-xs font-semibold text-slate-900">
              Modeling Assumptions
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              {PN_JUNCTION_CONTENT.assumptions.map((a, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-teal-700 font-mono font-bold mt-0.5">·</span>
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Equations Grid */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">
          Governing Equations & Physical Interpretation
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PN_JUNCTION_CONTENT.theoryEquations.map((eq, i) => (
            <div
              key={i}
              className="border border-slate-200 rounded-lg p-4 bg-slate-50/50 space-y-2"
            >
              <div className="text-xs font-semibold text-slate-700">{eq.name}</div>
              <div className="font-mono text-sm md:text-base font-semibold text-[#0f294a] bg-white border border-slate-200 rounded-md px-3 py-2">
                {eq.formula}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{eq.explanation}</p>
            </div>
          ))}
        </div>
      </div>

      {/* SI Units Reference */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">
          Variables & Standardized SI Units
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                <th className="py-2.5 pr-4 font-semibold">Symbol</th>
                <th className="py-2.5 pr-4 font-semibold">Physical Quantity</th>
                <th className="py-2.5 font-semibold">Standard Unit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {PN_JUNCTION_CONTENT.siUnitsTable.map((row, idx) => (
                <tr key={idx}>
                  <td className="py-2.5 pr-4 font-mono font-semibold text-[#0f294a]">
                    {row.symbol}
                  </td>
                  <td className="py-2.5 pr-4 text-slate-700">{row.quantity}</td>
                  <td className="py-2.5 font-mono text-xs text-slate-600">{row.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

interface ProcedureProps {
  checkedItems: string[];
  onToggleItem: (id: string) => void;
  onGoToSimulation: () => void;
}

export const StepProcedure: React.FC<ProcedureProps> = ({
  checkedItems,
  onToggleItem,
  onGoToSimulation,
}) => {
  const totalSteps =
    PN_JUNCTION_CONTENT.procedureForward.length +
    PN_JUNCTION_CONTENT.procedureReverse.length;
  const completedCount = checkedItems.length;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-teal-700 tracking-wide">
            Step 5 · Laboratory Protocol Checklist
          </div>
          <h2 className="text-2xl font-semibold text-slate-900 mt-1">
            Experimental Procedure
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Follow each numbered instruction sequentially. Check off steps as you execute them on the virtual test bench.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-mono text-slate-600 tabular-nums">
            {completedCount}/{totalSteps} Steps Checked
          </span>
          <button
            type="button"
            onClick={onGoToSimulation}
            className="py-2 px-4 bg-[#0f294a] hover:bg-[#173b69] text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5"
          >
            <Cpu className="w-3.5 h-3.5" />
            Open Simulation
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Part A */}
        <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <ListChecks className="w-4 h-4 text-teal-700" />
            <h3 className="text-base font-semibold text-slate-900">
              Part A · Forward Bias Characteristics
            </h3>
          </div>
          <ol className="space-y-3">
            {PN_JUNCTION_CONTENT.procedureForward.map((item, idx) => {
              const checked = checkedItems.includes(item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onToggleItem(item.id)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors flex items-start gap-3 cursor-pointer ${
                      checked
                        ? 'bg-teal-50/70 border-teal-200 text-slate-800'
                        : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    {checked ? (
                      <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                    )}
                    <div className="text-sm leading-relaxed">
                      <span className="font-mono font-semibold text-xs text-slate-500 mr-2">
                        A{idx + 1}.
                      </span>
                      <span className={checked ? 'line-through decoration-teal-600/40' : ''}>
                        {item.text}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Part B */}
        <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <ListChecks className="w-4 h-4 text-[#0f294a]" />
            <h3 className="text-base font-semibold text-slate-900">
              Part B · Reverse Bias Characteristics
            </h3>
          </div>
          <ol className="space-y-3">
            {PN_JUNCTION_CONTENT.procedureReverse.map((item, idx) => {
              const checked = checkedItems.includes(item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onToggleItem(item.id)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors flex items-start gap-3 cursor-pointer ${
                      checked
                        ? 'bg-teal-50/70 border-teal-200 text-slate-800'
                        : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    {checked ? (
                      <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                    )}
                    <div className="text-sm leading-relaxed">
                      <span className="font-mono font-semibold text-xs text-slate-500 mr-2">
                        B{idx + 1}.
                      </span>
                      <span className={checked ? 'line-through decoration-teal-600/40' : ''}>
                        {item.text}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
};
