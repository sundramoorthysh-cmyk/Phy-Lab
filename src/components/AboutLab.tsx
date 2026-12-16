import React from 'react';
import { PN_JUNCTION_CONTENT } from '../data/pnJunctionContent';

export const AboutLab: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-5">
        <div>
          <div className="text-xs font-medium text-teal-700">
            Academic Architecture & Numerical Solver
          </div>
          <h1 className="text-2xl font-semibold text-slate-900 mt-1">
            About the Physics Virtual Laboratory
          </h1>
        </div>

        <p className="text-sm md:text-[15px] text-slate-700 leading-relaxed">
          The Physics Virtual Laboratory is designed for undergraduate physics and engineering students to conduct structured, quantitative semiconductor experiments directly inside a web browser. Every instrument readout, observation record, characteristic plot, and derived calculation is governed by self-consistent solid-state equations.
        </p>

        <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/70 space-y-3">
          <h2 className="text-base font-semibold text-slate-900">
            Simulation Physics & Numerical Method
          </h2>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
            <li>
              <strong>Circuit Solver:</strong> Solves Kirchhoff’s Voltage Law (<span className="font-mono">V_CC = V_J + I_D · (R_s + R_L)</span>) using bracketed bisection refined by Newton-Raphson iterations to machine precision.
            </li>
            <li>
              <strong>Temperature Coupling:</strong> Computes thermal voltage <span className="font-mono">V_T = k_B T / q</span>, bandgap-scaled reverse saturation current <span className="font-mono">I_S(T)</span>, and built-in barrier shift (<span className="font-mono">−2 mV/K</span>).
            </li>
            <li>
              <strong>Depletion Modulation:</strong> Updates junction space-charge width <span className="font-mono">W(V_D)</span> dynamically and animates majority/minority carrier transport in real time.
            </li>
            <li>
              <strong>Local Persistence:</strong> Observations, completed steps, student profile metadata, and lab report conclusions are persisted automatically in browser storage (<span className="font-mono">localStorage</span>).
            </li>
          </ul>
        </div>

        <div className="border border-amber-200 bg-amber-50/70 rounded-xl p-5 space-y-1.5">
          <h2 className="text-sm font-semibold text-amber-950">
            Transparent Simulation Limitations
          </h2>
          <p className="text-sm text-amber-900/90 leading-relaxed">
            {PN_JUNCTION_CONTENT.simulationLimitations}
          </p>
        </div>
      </div>
    </div>
  );
};
