import {
  ApparatusItem,
  DiodeSpecimenId,
  ExperimentStepId,
  ObservationReading,
  VivaQuestion,
} from '../types/lab';
import { DIODE_SPECIMENS, solveDiodeCircuit } from '../utils/diodePhysics';

export const WORKFLOW_STEPS: Array<{
  id: ExperimentStepId;
  number: number;
  label: string;
  shortLabel: string;
}> = [
  { id: 'introduction', number: 1, label: 'Introduction', shortLabel: 'Intro' },
  { id: 'objectives', number: 2, label: 'Objectives', shortLabel: 'Objectives' },
  { id: 'theory', number: 3, label: 'Theory', shortLabel: 'Theory' },
  { id: 'apparatus', number: 4, label: 'Apparatus', shortLabel: 'Apparatus' },
  { id: 'procedure', number: 5, label: 'Procedure', shortLabel: 'Procedure' },
  { id: 'simulation', number: 6, label: 'Interactive Simulation', shortLabel: 'Simulation' },
  { id: 'observation', number: 7, label: 'Observation Table', shortLabel: 'Observations' },
  { id: 'calculations', number: 8, label: 'Calculations', shortLabel: 'Calculations' },
  { id: 'graphs', number: 9, label: 'Graphs', shortLabel: 'Graphs' },
  { id: 'results', number: 10, label: 'Results', shortLabel: 'Results' },
  { id: 'conclusion', number: 11, label: 'Conclusion', shortLabel: 'Conclusion' },
  { id: 'viva', number: 12, label: 'Viva Voce', shortLabel: 'Viva Voce' },
];

export const LAB_SAFETY_INSTRUCTIONS = [
  {
    title: 'Current Limiting Protection',
    detail:
      'Always keep a series current-limiting resistor (R_L >= 100 Ω) connected in series with the diode to prevent thermal runaway during forward conduction or reverse breakdown.',
  },
  {
    title: 'Ammeter Range Selection',
    detail:
      'Use a milliammeter (0–100 mA) in forward bias and switch to a microammeter (0–500 µA) in reverse blocking. Never apply forward bias while the microammeter range is active.',
  },
  {
    title: 'Power Supply Zeroing',
    detail:
      'Set the regulated DC supply voltage to 0.00 V before reversing polarity or switching semiconductor diode specimens.',
  },
  {
    title: 'Maximum Power Rating',
    detail:
      'Monitor junction power dissipation (P_D = V_D · I_D). Exceeding the specimen dissipation rating causes junction overheating in physical hardware.',
  },
];

export const PN_JUNCTION_CONTENT = {
  title: 'P-N Junction Diode Characteristics',
  department: 'Department of Physics · Semiconductor & Solid-State Electronics Laboratory',
  courseCode: 'PHY-102',
  aim: 'To study the forward and reverse bias Voltage-Current (V-I) characteristics of a P-N junction diode and determine its knee voltage, static resistance, dynamic resistance, and reverse saturation behavior.',
  introduction: [
    'A P-N junction diode is the foundational building block of modern semiconductor electronics. Formed by joining a p-type semiconductor (doped with trivalent acceptor impurities such as boron or indium, rich in mobile holes) and an n-type semiconductor (doped with pentavalent donor impurities such as phosphorus or arsenic, rich in mobile electrons), the interface creates an asymmetric electrical valve that conducts strongly in one polarity and blocks current in the opposite polarity.',
    'Understanding the nonlinear V-I response of a P-N junction bridges solid-state physics and practical circuit engineering. From AC-to-DC power rectifiers, voltage clamping, and logic gating to high-frequency RF detection, solar photovoltaic cells, and light-emitting diodes, virtually every semiconductor device relies on controlling carrier diffusion and drift across a space-charge depletion barrier.',
    'In this virtual laboratory, you will operate a calibrated DC test bench alongside a microscopic carrier-dynamics visualizer, sweep bias voltage across Silicon, Germanium, and Zener specimens, record empirical trials, compute static and dynamic resistances, plot V-I characteristic curves, and compile a complete academic laboratory report.',
  ],
  simulationLimitations:
    'Mathematical Model Scope: This interactive simulation solves Kirchhoff’s Voltage Law coupled with the temperature-dependent Shockley diode equation, bulk series resistance, surface leakage conductance, and a smooth exponential reverse breakdown approximation via numerical root-finding. It is an educational physics model rather than a 3D TCAD finite-element drift-diffusion solver or a physical hardware bench with parasitic lead inductance.',
  objectives: [
    'Observe the physical narrowing and widening of the depletion region under forward and reverse bias conditions.',
    'Measure forward voltage (V_F) and forward current (I_F) to plot the forward V-I characteristic curve and experimentally determine the knee (cut-in) voltage V_γ.',
    'Compute the static (DC) resistance R_DC = V_D / I_D and dynamic (AC) resistance r_d = ΔV_D / ΔI_D across the conduction region.',
    'Estimate the semiconductor ideality factor (η) from the semi-logarithmic plot of ln(I_F) versus V_F.',
    'Measure reverse saturation current (I_S) in microamperes and observe reverse avalanche or Zener breakdown behavior.',
    'Compare semiconductor materials (Silicon vs. Germanium vs. Zener) and analyze the effect of junction temperature (T) on barrier potential and leakage current.',
  ],
  theoryEquations: [
    {
      name: 'Shockley Ideal Diode Equation',
      formula: 'I_D = I_S [ exp( V_J / (η · V_T) ) − 1 ]',
      explanation:
        'Relates diode junction current I_D to junction voltage V_J, reverse saturation current I_S, ideality factor η (1 to 2), and thermal voltage V_T.',
    },
    {
      name: 'Thermal Voltage',
      formula: 'V_T = (k_B · T) / q  ≈  25.85 mV at T = 300 K',
      explanation:
        'Where k_B = 1.380649 × 10⁻²³ J/K is Boltzmann’s constant, q = 1.602176 × 10⁻¹⁹ C is elementary charge, and T is absolute temperature in Kelvin.',
    },
    {
      name: 'Static (DC) Resistance',
      formula: 'R_DC = V_D / I_D',
      explanation:
        'Ratio of total DC voltage across the diode terminals to the steady-state DC current at a specific operating Q-point (measured in Ohms).',
    },
    {
      name: 'Dynamic (AC) Resistance',
      formula: 'r_d = ΔV_D / ΔI_D  ≈  (η · V_T) / I_D + R_s',
      explanation:
        'Slope resistance to small signal variations around the operating point. Decreases inversely as forward current increases.',
    },
    {
      name: 'Depletion Width Modulation',
      formula: 'W(V_D) = W_0 · √( 1 − V_D / V_bi )',
      explanation:
        'Depletion width shrinks under forward bias (V_D > 0) allowing majority carrier diffusion, and widens under reverse bias (V_D < 0) blocking conduction.',
    },
    {
      name: 'Kirchhoff Load-Line Equation',
      formula: 'V_CC = V_D + I_D · R_L',
      explanation:
        'Governs the series test circuit consisting of DC supply V_CC, protective series load resistor R_L, and diode terminal drop V_D.',
    },
  ],
  siUnitsTable: [
    { symbol: 'V_D', quantity: 'Diode Terminal Voltage', unit: 'Volt (V)' },
    { symbol: 'I_D', quantity: 'Diode Current', unit: 'Ampere (A) / mA / µA' },
    { symbol: 'I_S', quantity: 'Reverse Saturation Current', unit: 'nA or µA' },
    { symbol: 'V_T', quantity: 'Thermal Voltage', unit: 'Millivolt (mV)' },
    { symbol: 'V_γ', quantity: 'Knee / Cut-in Voltage', unit: 'Volt (V)' },
    { symbol: 'R_DC, r_d', quantity: 'Static & Dynamic Resistance', unit: 'Ohm (Ω)' },
    { symbol: 'W', quantity: 'Depletion Layer Width', unit: 'Micrometer (µm)' },
    { symbol: 'T', quantity: 'Absolute Junction Temperature', unit: 'Kelvin (K)' },
  ],
  assumptions: [
    'One-dimensional abrupt P-N junction geometry with uniform doping on both P and N sides.',
    'Low-level injection regime where minority carrier concentration remains small compared to majority doping density.',
    'Lumped series resistance R_s accounts for bulk semiconductor and ohmic contact resistance.',
    'Isothermal operation at the selected junction temperature T (self-heating drift is neglected unless power rating is exceeded).',
  ],
  procedureForward: [
    {
      id: 'fwd-1',
      text: 'Select "Forward Bias" mode and choose the Silicon (1N4007) specimen in the Interactive Simulation bench.',
    },
    {
      id: 'fwd-2',
      text: 'Verify the protective load resistor is set to R_L = 470 Ω and junction temperature is at room temperature (T = 300 K).',
    },
    {
      id: 'fwd-3',
      text: 'Confirm the DC supply voltage starts at 0.00 V; observe that V_D = 0.000 V and I_D = 0.00 mA while the depletion region remains at equilibrium width.',
    },
    {
      id: 'fwd-4',
      text: 'Incrementally increase supply voltage V_CC in fine steps (0.20 V, 0.40 V, 0.60 V, 0.80 V, 1.00 V, 1.50 V, 2.00 V, 3.00 V, 5.00 V, 8.00 V).',
    },
    {
      id: 'fwd-5',
      text: 'Observe the cut-in threshold near V_D ≈ 0.70 V (for Silicon) where the depletion barrier narrows and current rises exponentially. Click "Record Reading" at each step.',
    },
  ],
  procedureReverse: [
    {
      id: 'rev-1',
      text: 'Return the DC supply to 0.00 V, then toggle the Polarity Switch to "Reverse Bias" mode (anode negative, cathode positive).',
    },
    {
      id: 'rev-2',
      text: 'Observe the widening of the depletion region and switch of the ammeter scale to microamperes (µA).',
    },
    {
      id: 'rev-3',
      text: 'Increase reverse supply voltage V_CC in larger steps (2 V, 4 V, 8 V, 12 V, 16 V, 20 V) and record the steady reverse saturation current I_R.',
    },
    {
      id: 'rev-4',
      text: 'Slowly advance beyond 21 V (or switch to Zener 1N4734A near 5.6 V) to observe the sharp onset of Reverse Breakdown.',
    },
    {
      id: 'rev-5',
      text: 'Navigate to Observation Table, Calculations, and Graphs to inspect your V-I plots, compute R_DC, r_d, and V_γ, and generate your lab report.',
    },
  ],
};

export const APPARATUS_ITEMS: ApparatusItem[] = [
  {
    id: 'dc-supply',
    name: 'Regulated DC Power Supply',
    symbol: 'V_CC',
    range: '0 – 30 V DC',
    leastCount: '0.05 V',
    quantity: '1 Unit',
    role: 'Variable Excitation Source',
    description:
      'Provides calibrated, ripple-free DC voltage across the series diode circuit. Adjustable from 0–10 V in fine steps for forward bias and 0–30 V for reverse bias.',
    svgBounds: { x: 42, y: 128, w: 128, h: 112 },
  },
  {
    id: 'dpdt-switch',
    name: 'Polarity Reversal Switch (DPDT)',
    symbol: 'SW1',
    range: 'Forward / Reverse',
    leastCount: '2-State',
    quantity: '1 Unit',
    role: 'Bias Polarity Control',
    description:
      'Double-pole double-throw commutator switch allowing instant reversal of potential applied across the diode without rewiring leads.',
    svgBounds: { x: 196, y: 74, w: 96, h: 72 },
  },
  {
    id: 'resistor',
    name: 'Series Current-Limiting Resistor',
    symbol: 'R_L',
    range: '100 Ω – 2.2 kΩ',
    leastCount: '10 Ω',
    quantity: '1 Unit',
    role: 'Thermal & Over-Current Protection',
    description:
      'Limits circuit current once the diode enters forward conduction or reverse breakdown, establishing a safe DC load line.',
    svgBounds: { x: 324, y: 66, w: 116, h: 52 },
  },
  {
    id: 'ammeter',
    name: 'Dual-Range Digital Ammeter',
    symbol: 'mA / µA',
    range: '0–100 mA (Fwd) / 0–500 µA (Rev)',
    leastCount: '0.01 mA / 0.1 µA',
    quantity: '1 Unit',
    role: 'Series Current Measurement',
    description:
      'Connected in series with the diode to measure forward current in milliamperes and reverse leakage current in microamperes with negligible voltage burden.',
    svgBounds: { x: 472, y: 58, w: 96, h: 70 },
  },
  {
    id: 'diode',
    name: 'P-N Junction Diode Specimen',
    symbol: 'D1',
    range: 'Si 1N4007 / Ge OA79 / Zener 1N4734A',
    leastCount: 'DUT',
    quantity: '3 Specimens',
    role: 'Device Under Test (DUT)',
    description:
      'Semiconductor P-N junction mounted on the test fixture. Supports switching between Silicon, Germanium, and Zener reference diodes.',
    svgBounds: { x: 588, y: 148, w: 94, h: 86 },
  },
  {
    id: 'voltmeter',
    name: 'Digital Voltmeter',
    symbol: 'V_D',
    range: '0 – 30 V DC',
    leastCount: '0.001 V',
    quantity: '1 Unit',
    role: 'Parallel Terminal Drop Measurement',
    description:
      'High-input-impedance voltmeter connected strictly in parallel across the diode anode and cathode to measure true diode terminal voltage V_D.',
    svgBounds: { x: 432, y: 158, w: 96, h: 70 },
  },
];

export const VIVA_QUESTIONS: VivaQuestion[] = [
  {
    id: 1,
    category: 'Fundamental Theory',
    question: 'What is a P-N junction diode and how is the depletion region formed at equilibrium?',
    answer:
      'A P-N junction is formed by joining p-type and n-type semiconductor regions in a single crystal. Due to the steep concentration gradient, holes diffuse from P to N and electrons diffuse from N to P, leaving behind uncovered fixed negative acceptor ions on the P-side and positive donor ions on the N-side. This space-charge zone is called the depletion region because it is depleted of mobile carriers, creating an internal electric field that opposes further diffusion until equilibrium is reached.',
  },
  {
    id: 2,
    category: 'Working Principle',
    question: 'Why does the depletion layer narrow under forward bias and widen under reverse bias?',
    answer:
      'In forward bias (positive terminal to P, negative to N), the external electric field opposes the built-in barrier field, lowering the effective barrier potential (V_bi − V_D) and pushing majority carriers toward the junction, which narrows the depletion width. In reverse bias, the external field reinforces the internal field, pulling majority carriers away from the junction and widening the depletion zone.',
  },
  {
    id: 3,
    category: 'Material Physics',
    question: 'Why is the knee (cut-in) voltage ~0.7 V for Silicon but ~0.3 V for Germanium?',
    answer:
      'The cut-in voltage correlates directly with the semiconductor bandgap energy E_g and built-in barrier potential. Silicon has a larger bandgap (1.12 eV) and much lower intrinsic carrier concentration (~1.5 × 10¹⁰ cm⁻³), yielding a higher barrier (~0.7 V) than Germanium (E_g = 0.67 eV, barrier ~0.3 V).',
  },
  {
    id: 4,
    category: 'Governing Equations',
    question: 'Write the Shockley diode equation and explain the physical significance of the ideality factor η.',
    answer:
      'The Shockley equation is I_D = I_S [exp(V_J / (η V_T)) − 1], where I_S is reverse saturation current and V_T = k_B T / q ≈ 25.85 mV at 300 K. The ideality factor η (typically between 1 and 2) accounts for carrier recombination inside the depletion region (η ≈ 2 at low current dominated by recombination, η ≈ 1 when diffusion dominates).',
  },
  {
    id: 5,
    category: 'Measurement & Resistance',
    question: 'Distinguish between static (DC) resistance R_DC and dynamic (AC) resistance r_d of a diode.',
    answer:
      'Static resistance R_DC = V_D / I_D represents the total opposition to direct current at a single fixed Q-point. Dynamic resistance r_d = ΔV_D / ΔI_D = (dI_D / dV_D)⁻¹ represents the local slope resistance to small AC fluctuations around that Q-point. Because the V-I curve is exponential, r_d is significantly smaller than R_DC in the forward conduction region.',
  },
  {
    id: 6,
    category: 'Reverse Characteristics',
    question: 'What causes the small reverse saturation current I_S, and why does Germanium have a much larger I_S than Silicon?',
    answer:
      'Reverse saturation current is carried by thermally generated minority carriers (electrons in the P-side and holes in the N-side) swept across the junction by the reverse electric field. Because Germanium has a smaller bandgap (0.67 eV vs. 1.12 eV), far more electron-hole pairs are thermally generated at room temperature, making Ge reverse saturation current orders of magnitude larger (µA vs. nA).',
  },
  {
    id: 7,
    category: 'Temperature Effects',
    question: 'How does an increase in junction temperature affect the forward voltage drop and reverse saturation current?',
    answer:
      'Rising temperature increases thermally generated carriers, causing I_S to roughly double for every 10 K rise. In forward bias at constant current, the required forward voltage V_D decreases by approximately 2 mV/K (negative temperature coefficient).',
  },
  {
    id: 8,
    category: 'Breakdown Mechanisms',
    question: 'Differentiate between Zener breakdown and Avalanche breakdown.',
    answer:
      'Zener breakdown occurs in heavily doped junctions with very narrow depletion layers at lower reverse voltages (< ~5–6 V) due to direct quantum mechanical tunneling of valence electrons across the high electric field. Avalanche breakdown occurs in lightly doped, wider junctions at higher voltages when accelerated carriers collide with lattice atoms (impact ionization), creating an avalanche of electron-hole pairs.',
  },
  {
    id: 9,
    category: 'Apparatus & Circuit Design',
    question: 'Why is a series resistor R_L always connected in the diode test circuit?',
    answer:
      'Once a diode exceeds its cut-in voltage or enters reverse breakdown, its dynamic resistance drops sharply and current grows exponentially with tiny voltage increases. Without a series current-limiting resistor R_L to drop excess supply voltage, excessive current would destroy the diode by Joule overheating.',
  },
  {
    id: 10,
    category: 'Instrumentation',
    question: 'Why do we use a milliammeter in forward bias and a microammeter in reverse bias?',
    answer:
      'Forward currents typically range from 1 mA to 50 mA, whereas reverse leakage currents prior to breakdown are only a few nanoamperes to microamperes. Using a milliammeter in reverse bias would give zero readable deflection, while leaving a microammeter connected in forward bias would immediately peg and damage the meter.',
  },
  {
    id: 11,
    category: 'Experimental Errors',
    question: 'What are the major sources of error when measuring V-I characteristics in a real physical lab?',
    answer:
      'Major errors include voltmeter loading (if voltmeter input resistance is not much larger than reverse diode resistance), ammeter series voltage drop, junction self-heating at high forward currents, contact resistance at breadboard terminals, and zero-offset drift in analog or uncalibrated meters.',
  },
  {
    id: 12,
    category: 'Applications',
    question: 'List four practical engineering applications of P-N junction diodes.',
    answer:
      '1) Half-wave and full-wave bridge rectifiers in DC power supplies; 2) Clipper and clamper waveshaping circuits; 3) Reverse-polarity protection and freewheeling flyback protection across inductive loads; 4) Voltage regulation (Zener diodes), optical emission (LEDs), and photodetection / solar cells (photodiodes).',
  },
];

export const LEARNING_RESOURCES_DATA = {
  glossary: [
    {
      term: 'Depletion Region (Space-Charge Layer)',
      definition:
        'The insulating zone around the P-N metallurgical junction devoid of free mobile carriers, containing fixed ionized donor (+) and acceptor (−) atoms.',
    },
    {
      term: 'Built-in Potential (V_bi)',
      definition:
        'The equilibrium electrostatic potential difference across an unbiased P-N junction (~0.7 V for Si, ~0.3 V for Ge) that balances drift and diffusion.',
    },
    {
      term: 'Knee / Cut-in Voltage (V_γ)',
      definition:
        'The forward bias voltage threshold above which diode current begins to increase rapidly and exponentially.',
    },
    {
      term: 'Reverse Saturation Current (I_S)',
      definition:
        'The nearly voltage-independent reverse leakage current produced by thermally generated minority carriers drifting across the junction.',
    },
    {
      term: 'Peak Inverse Voltage (PIV)',
      definition:
        'The maximum reverse bias voltage a diode can withstand safely without entering destructive breakdown.',
    },
    {
      term: 'Ideality Factor (η)',
      definition:
        'A dimensionless constant (1 ≤ η ≤ 2) describing how closely a real diode follows the ideal diffusion Shockley equation versus space-charge recombination.',
    },
  ],
  errorSources: [
    {
      source: 'Ammeter Burden Voltage',
      impact: 'Causes measured supply voltage to differ slightly from true diode voltage if voltmeter is placed outside the ammeter.',
      mitigation: 'Always connect the voltmeter directly across the diode terminals (anode to cathode) as done in this lab.',
    },
    {
      source: 'Self-Heating Thermal Drift',
      impact: 'High forward current heats the junction, lowering V_F by ~2 mV/°C and shifting the curve leftward during slow manual sweeps.',
      mitigation: 'Record high-current readings briskly and use a current-limiting resistor R_L.',
    },
    {
      source: 'Voltmeter Input Impedance Loading (Reverse Bias)',
      impact: 'In reverse blocking, diode resistance is MΩ-range; a low-impedance voltmeter draws bypass current through the ammeter.',
      mitigation: 'Use a digital multimeter with >= 10 MΩ input impedance.',
    },
  ],
  applications: [
    {
      title: 'AC-to-DC Power Rectification',
      detail: 'Converts alternating mains voltage into pulsating DC using half-wave or full-wave bridge diode topologies.',
    },
    {
      title: 'Zener Voltage Regulation & Surge Clamping',
      detail: 'Maintains stable reference voltages in power supplies and protects sensitive CMOS inputs from electrostatic transients.',
    },
    {
      title: 'Signal Demodulation & Mixing',
      detail: 'Low-barrier Germanium and Schottky diodes detect high-frequency AM radio envelopes with minimal turn-on loss.',
    },
    {
      title: 'Optoelectronic Transducers',
      detail: 'Direct-bandgap P-N junctions emit light under forward bias (LEDs) or convert incident photons into current (photodiodes & solar cells).',
    },
  ],
};

/**
 * Generates an accurately solved Sample Calibration Dataset for students who want
 * to test observation tables, calculations, and graphs immediately.
 * Marked clearly with `isSampleData: true`.
 */
export function buildSampleCalibrationReadings(
  specimenId: DiodeSpecimenId = 'si-1n4007'
): ObservationReading[] {
  const specimen = DIODE_SPECIMENS[specimenId];
  const rLoad = 470;
  const tempK = 300;
  const now = new Date().toISOString();

  const fwdSupplies = [0.2, 0.4, 0.55, 0.65, 0.75, 0.9, 1.2, 1.8, 2.8, 4.5, 6.5, 8.5];
  const revSupplies =
    specimenId === 'si-zener'
      ? [1.0, 2.5, 4.0, 5.0, 5.5, 6.0, 7.0, 8.5]
      : specimenId === 'ge-oa79'
      ? [2.0, 5.0, 8.0, 11.0, 14.0, 15.5, 17.5, 20.0]
      : [2.0, 5.0, 10.0, 15.0, 20.0, 22.0, 24.0, 27.0];

  const readings: ObservationReading[] = [];
  let trial = 1;

  for (const vcc of fwdSupplies) {
    const res = solveDiodeCircuit({
      biasMode: 'forward',
      specimenId,
      supplyVoltageV: vcc,
      loadResistanceOhm: rLoad,
      temperatureK: tempK,
    });
    const currentMa = Math.abs(res.diodeCurrentA) * 1000;
    readings.push({
      id: `sample-fwd-${trial}`,
      trialNumber: trial++,
      biasMode: 'forward',
      specimenId,
      specimenLabel: specimen.shortName,
      temperatureK: tempK,
      supplyVoltageV: vcc,
      loadResistanceOhm: rLoad,
      diodeVoltageV: Number(Math.abs(res.diodeVoltageV).toFixed(4)),
      diodeCurrentMa: Number(currentMa.toFixed(5)),
      theoreticalCurrentMa: Number(currentMa.toFixed(5)),
      staticResistanceOhm:
        res.staticResistanceOhm !== null ? Number(res.staticResistanceOhm.toFixed(2)) : null,
      powerMw: Number(res.powerMw.toFixed(3)),
      isSampleData: true,
      recordedAt: now,
    });
  }

  let revTrial = 1;
  for (const vcc of revSupplies) {
    const res = solveDiodeCircuit({
      biasMode: 'reverse',
      specimenId,
      supplyVoltageV: vcc,
      loadResistanceOhm: rLoad,
      temperatureK: tempK,
    });
    const currentMa = Math.abs(res.diodeCurrentA) * 1000;
    readings.push({
      id: `sample-rev-${revTrial}`,
      trialNumber: revTrial++,
      biasMode: 'reverse',
      specimenId,
      specimenLabel: specimen.shortName,
      temperatureK: tempK,
      supplyVoltageV: vcc,
      loadResistanceOhm: rLoad,
      diodeVoltageV: Number(Math.abs(res.diodeVoltageV).toFixed(4)),
      diodeCurrentMa: Number(currentMa.toFixed(5)),
      theoreticalCurrentMa: Number(currentMa.toFixed(5)),
      staticResistanceOhm:
        res.staticResistanceOhm !== null ? Number(res.staticResistanceOhm.toFixed(2)) : null,
      powerMw: Number(res.powerMw.toFixed(3)),
      isSampleData: true,
      recordedAt: now,
    });
  }

  return readings;
}
