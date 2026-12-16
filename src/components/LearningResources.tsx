import React from 'react';
import {
  LEARNING_RESOURCES_DATA,
  PN_JUNCTION_CONTENT,
} from '../data/pnJunctionContent';

export const LearningResources: React.FC = () => {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-2">
        <div className="text-xs font-medium text-teal-700">
          Reference Library · Semiconductor Physics
        </div>
        <h1 className="text-2xl font-semibold text-slate-900">
          Learning Resources & Formula Sheet
        </h1>
        <p className="text-sm text-slate-600">
          Consolidated theoretical reference, key equations, error analysis guide, and engineering applications for P-N Junction Diode Characteristics.
        </p>
      </div>

      {/* Formula Reference */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Key Governing Equations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PN_JUNCTION_CONTENT.theoryEquations.map((eq, idx) => (
            <div key={idx} className="border border-slate-200 rounded-lg p-4 bg-slate-50/50 space-y-1.5">
              <div className="text-xs font-semibold text-slate-800">{eq.name}</div>
              <div className="font-mono text-sm font-semibold text-[#0f294a] bg-white border border-slate-200 rounded px-3 py-2">
                {eq.formula}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{eq.explanation}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Glossary */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Semiconductor Glossary</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LEARNING_RESOURCES_DATA.glossary.map((item, idx) => (
            <div key={idx} className="border border-slate-200 rounded-lg p-4 space-y-1">
              <div className="text-sm font-semibold text-slate-900">{item.term}</div>
              <p className="text-xs text-slate-600 leading-relaxed">{item.definition}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Common Errors & Troubleshooting */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Common Measurement Errors & Troubleshooting
        </h2>
        <div className="space-y-3">
          {LEARNING_RESOURCES_DATA.errorSources.map((err, idx) => (
            <div
              key={idx}
              className="border border-slate-200 rounded-lg p-4 bg-slate-50/40 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs"
            >
              <div className="font-semibold text-slate-900">{err.source}</div>
              <div className="text-slate-600">
                <span className="font-medium text-slate-800">Impact: </span>
                {err.impact}
              </div>
              <div className="text-teal-800">
                <span className="font-medium">Mitigation: </span>
                {err.mitigation}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Engineering Applications */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Real-World Engineering Applications
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {LEARNING_RESOURCES_DATA.applications.map((app, idx) => (
            <div key={idx} className="border border-slate-200 rounded-lg p-4 space-y-1">
              <div className="text-sm font-semibold text-[#0f294a]">{app.title}</div>
              <p className="text-xs text-slate-600 leading-relaxed">{app.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
