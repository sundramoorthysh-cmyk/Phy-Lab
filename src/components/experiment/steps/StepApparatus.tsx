import React, { useState } from 'react';
import { APPARATUS_ITEMS } from '../../../data/pnJunctionContent';
import { DIODE_SPECIMENS } from '../../../utils/diodePhysics';
import { ApparatusItem } from '../../../types/lab';

export const StepApparatus: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(APPARATUS_ITEMS[0].id);
  const selectedItem: ApparatusItem =
    APPARATUS_ITEMS.find((a) => a.id === selectedId) ?? APPARATUS_ITEMS[0];

  const isHighlighted = (id: string) => selectedId === id;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
        <div>
          <div className="text-xs font-medium text-teal-700 tracking-wide">
            Step 4 · Interactive Equipment Schematic
          </div>
          <h2 className="text-2xl font-semibold text-slate-900 mt-1">
            Apparatus & Instrumentation Explorer
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Click or hover any instrument on the circuit schematic below to inspect its measurement range, least count, and physical role.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive SVG Schematic */}
          <div className="lg:col-span-8 border border-slate-200 rounded-xl bg-slate-50 p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
              <span className="font-medium text-slate-700">
                Standardized Diode V-I Test Circuit Diagram
              </span>
              <span>Click any component to inspect</span>
            </div>

            <svg
              viewBox="0 0 740 310"
              className="w-full h-auto select-none"
              role="img"
              aria-label="Interactive P-N Junction Diode test circuit apparatus schematic"
            >
              {/* Grid background */}
              <defs>
                <pattern id="appGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path
                    d="M 20 0 L 0 0 0 20"
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="0.7"
                  />
                </pattern>
              </defs>
              <rect width="740" height="310" rx="8" fill="#ffffff" />
              <rect width="740" height="310" rx="8" fill="url(#appGrid)" />

              {/* Main circuit loop wires */}
              <path
                d="M 106 128 L 106 94 L 196 94 M 292 94 L 324 94 M 440 94 L 472 94 M 568 94 L 635 94 L 635 152 M 635 232 L 635 272 L 106 272 L 106 240"
                fill="none"
                stroke="#334155"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Parallel Voltmeter branch */}
              <path
                d="M 635 126 L 480 126 L 480 158 M 480 228 L 480 256 L 635 256"
                fill="none"
                stroke="#0284c7"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
              {/* Junction nodes */}
              <circle cx="635" cy="126" r="4" fill="#0284c7" />
              <circle cx="635" cy="256" r="4" fill="#0284c7" />

              {/* 1. Regulated DC Supply */}
              <g
                onClick={() => setSelectedId('dc-supply')}
                onMouseEnter={() => setSelectedId('dc-supply')}
                className="cursor-pointer"
              >
                <rect
                  x="42"
                  y="128"
                  width="128"
                  height="112"
                  rx="8"
                  fill={isHighlighted('dc-supply') ? '#eff6ff' : '#f8fafc'}
                  stroke={isHighlighted('dc-supply') ? '#0f294a' : '#94a3b8'}
                  strokeWidth={isHighlighted('dc-supply') ? 2.5 : 1.5}
                />
                <rect x="56" y="142" width="100" height="28" rx="4" fill="#0f294a" />
                <text
                  x="106"
                  y="161"
                  textAnchor="middle"
                  fill="#38bdf8"
                  className="font-mono text-xs font-semibold"
                >
                  0–30V DC
                </text>
                <circle cx="82" cy="196" r="14" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
                <line x1="82" y1="196" x2="90" y2="186" stroke="#0f294a" strokeWidth="2" />
                <circle cx="132" cy="196" r="8" fill="#dc2626" />
                <circle cx="132" cy="218" r="8" fill="#1e293b" />
                <text x="106" y="233" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="600">
                  DC Supply (V_CC)
                </text>
              </g>

              {/* 2. DPDT Polarity Switch */}
              <g
                onClick={() => setSelectedId('dpdt-switch')}
                onMouseEnter={() => setSelectedId('dpdt-switch')}
                className="cursor-pointer"
              >
                <rect
                  x="196"
                  y="64"
                  width="96"
                  height="64"
                  rx="8"
                  fill={isHighlighted('dpdt-switch') ? '#f0fdfa' : '#ffffff'}
                  stroke={isHighlighted('dpdt-switch') ? '#0d9488' : '#94a3b8'}
                  strokeWidth={isHighlighted('dpdt-switch') ? 2.5 : 1.5}
                />
                <circle cx="216" cy="94" r="4" fill="#0f294a" />
                <circle cx="272" cy="94" r="4" fill="#0f294a" />
                <line x1="216" y1="94" x2="262" y2="78" stroke="#0d9488" strokeWidth="2.5" />
                <text x="244" y="116" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="600">
                  DPDT Switch
                </text>
              </g>

              {/* 3. Protective Series Resistor */}
              <g
                onClick={() => setSelectedId('resistor')}
                onMouseEnter={() => setSelectedId('resistor')}
                className="cursor-pointer"
              >
                <rect
                  x="324"
                  y="66"
                  width="116"
                  height="56"
                  rx="8"
                  fill={isHighlighted('resistor') ? '#fefce8' : '#ffffff'}
                  stroke={isHighlighted('resistor') ? '#d97706' : '#94a3b8'}
                  strokeWidth={isHighlighted('resistor') ? 2.5 : 1.5}
                />
                <polyline
                  points="336,94 346,94 352,82 362,106 372,82 382,106 392,82 402,106 408,94 428,94"
                  fill="none"
                  stroke="#b45309"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                <text x="382" y="116" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="600">
                  Series Load (R_L)
                </text>
              </g>

              {/* 4. Series Ammeter */}
              <g
                onClick={() => setSelectedId('ammeter')}
                onMouseEnter={() => setSelectedId('ammeter')}
                className="cursor-pointer"
              >
                <rect
                  x="472"
                  y="56"
                  width="96"
                  height="74"
                  rx="8"
                  fill={isHighlighted('ammeter') ? '#f0fdfa' : '#ffffff'}
                  stroke={isHighlighted('ammeter') ? '#0d9488' : '#94a3b8'}
                  strokeWidth={isHighlighted('ammeter') ? 2.5 : 1.5}
                />
                <circle cx="520" cy="86" r="19" fill="#f8fafc" stroke="#0f294a" strokeWidth="2" />
                <text x="520" y="90" textAnchor="middle" fill="#0f294a" fontSize="11" fontWeight="700">
                  mA/µA
                </text>
                <text x="520" y="121" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="600">
                  Ammeter
                </text>
              </g>

              {/* 5. P-N Junction Diode */}
              <g
                onClick={() => setSelectedId('diode')}
                onMouseEnter={() => setSelectedId('diode')}
                className="cursor-pointer"
              >
                <rect
                  x="588"
                  y="148"
                  width="94"
                  height="86"
                  rx="8"
                  fill={isHighlighted('diode') ? '#eff6ff' : '#ffffff'}
                  stroke={isHighlighted('diode') ? '#0f294a' : '#94a3b8'}
                  strokeWidth={isHighlighted('diode') ? 2.5 : 1.5}
                />
                {/* Diode symbol */}
                <polygon points="620,174 650,174 635,202" fill="#0f294a" />
                <line x1="617" y1="202" x2="653" y2="202" stroke="#0f294a" strokeWidth="3.2" />
                <text x="606" y="176" fill="#0d9488" fontSize="10" fontWeight="700">
                  P (+)
                </text>
                <text x="606" y="210" fill="#64748b" fontSize="10" fontWeight="700">
                  N (−)
                </text>
                <text x="635" y="226" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="600">
                  P-N Diode (D1)
                </text>
              </g>

              {/* 6. Parallel Voltmeter */}
              <g
                onClick={() => setSelectedId('voltmeter')}
                onMouseEnter={() => setSelectedId('voltmeter')}
                className="cursor-pointer"
              >
                <rect
                  x="432"
                  y="158"
                  width="96"
                  height="70"
                  rx="8"
                  fill={isHighlighted('voltmeter') ? '#f0f9ff' : '#ffffff'}
                  stroke={isHighlighted('voltmeter') ? '#0284c7' : '#94a3b8'}
                  strokeWidth={isHighlighted('voltmeter') ? 2.5 : 1.5}
                />
                <circle cx="480" cy="186" r="18" fill="#f0f9ff" stroke="#0284c7" strokeWidth="2" />
                <text x="480" y="191" textAnchor="middle" fill="#0284c7" fontSize="13" fontWeight="700">
                  V
                </text>
                <text x="480" y="219" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="600">
                  Voltmeter (V_D)
                </text>
              </g>
            </svg>

            {/* Quick selector buttons */}
            <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-200">
              {APPARATUS_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    selectedId === item.id
                      ? 'bg-[#0f294a] text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.symbol} · {item.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Inspector Card */}
          <div className="lg:col-span-4 border border-slate-200 rounded-xl bg-slate-50 p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div>
                <div className="text-xs font-mono text-teal-700 font-semibold">
                  {selectedItem.symbol} · {selectedItem.role}
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mt-1">
                  {selectedItem.name}
                </h3>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">
                {selectedItem.description}
              </p>

              <div className="border-t border-slate-200 pt-4 space-y-2.5 text-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Operating Range</span>
                  <span className="font-mono font-medium text-slate-900 text-right tabular-nums">
                    {selectedItem.range}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Resolution / Least Count</span>
                  <span className="font-mono font-medium text-slate-900 text-right tabular-nums">
                    {selectedItem.leastCount}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Quantity</span>
                  <span className="font-mono font-medium text-slate-900 text-right tabular-nums">
                    {selectedItem.quantity}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-3.5 text-xs text-slate-600">
              <span className="font-semibold text-slate-800">Connection Rule: </span>
              The ammeter is wired strictly in series with the diode and R_L, while the voltmeter is connected directly in parallel across the diode terminals.
            </div>
          </div>
        </div>
      </div>

      {/* Semiconductor Specimen Specifications */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">
          Available Diode Specimens & Reference Parameters (300 K)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                <th className="py-2.5 pr-4 font-semibold">Specimen</th>
                <th className="py-2.5 pr-4 font-semibold">Material</th>
                <th className="py-2.5 pr-4 font-semibold">Bandgap E_g</th>
                <th className="py-2.5 pr-4 font-semibold">Knee Voltage V_γ</th>
                <th className="py-2.5 pr-4 font-semibold">I_S (300 K)</th>
                <th className="py-2.5 pr-4 font-semibold">Ideality η</th>
                <th className="py-2.5 font-semibold">Breakdown V_BR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {Object.values(DIODE_SPECIMENS).map((sp) => (
                <tr key={sp.id}>
                  <td className="py-3 pr-4 font-medium text-slate-900">{sp.name}</td>
                  <td className="py-3 pr-4 text-slate-600">{sp.material}</td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-slate-800">
                    {sp.bandgapEv.toFixed(2)} eV
                  </td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-slate-800">
                    {sp.kneeVoltageRefV.toFixed(2)} V
                  </td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-slate-800">
                    {sp.saturationCurrent300A >= 1e-6
                      ? `${(sp.saturationCurrent300A * 1e6).toFixed(1)} µA`
                      : `${(sp.saturationCurrent300A * 1e9).toFixed(0)} nA`}
                  </td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-slate-800">
                    {sp.idealityFactor.toFixed(2)}
                  </td>
                  <td className="py-3 font-mono tabular-nums text-slate-800">
                    {sp.breakdownVoltageV.toFixed(1)} V
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
