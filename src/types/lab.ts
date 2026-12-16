export type AppSection =
  | 'dashboard'
  | 'experiment'
  | 'history'
  | 'observations'
  | 'reports'
  | 'resources'
  | 'about';

export type ExperimentStepId =
  | 'introduction'
  | 'objectives'
  | 'theory'
  | 'apparatus'
  | 'procedure'
  | 'simulation'
  | 'observation'
  | 'calculations'
  | 'graphs'
  | 'results'
  | 'conclusion'
  | 'viva';

export type BiasMode = 'forward' | 'reverse';

export type DiodeSpecimenId = 'si-1n4007' | 'ge-oa79' | 'si-zener';

export interface DiodeSpecimen {
  id: DiodeSpecimenId;
  name: string;
  shortName: string;
  material: 'Silicon (Si)' | 'Germanium (Ge)';
  partNumber: string;
  bandgapEv: number;
  builtInPotentialV: number;
  kneeVoltageRefV: number;
  saturationCurrent300A: number;
  idealityFactor: number;
  seriesResistanceOhm: number;
  breakdownVoltageV: number;
  breakdownSlopeV: number;
  leakageResistanceOhm: number;
  zeroBiasDepletionUm: number;
  maxPowerMw: number;
  description: string;
}

export type OperatingRegime =
  | 'Equilibrium (Zero Bias)'
  | 'Cut-off Region'
  | 'Forward Conduction'
  | 'Reverse Blocking'
  | 'Reverse Breakdown'
  | 'Thermal / Power Limit Warning';

export interface SimulationState {
  biasMode: BiasMode;
  specimenId: DiodeSpecimenId;
  supplyVoltageV: number; // Magnitude 0..10 (forward) or 0..30 (reverse)
  loadResistanceOhm: number; // 100..2200
  temperatureK: number; // 250..375
}

export interface SimulationResult {
  signedSupplyV: number;
  diodeVoltageV: number; // V_D (signed: + in forward, - in reverse)
  diodeCurrentA: number; // I_D (signed: + in forward, - in reverse)
  diodeCurrentDisplay: number; // magnitude in mA (forward/breakdown) or uA (reverse blocking)
  currentUnit: 'mA' | 'µA';
  thermalVoltageMv: number;
  saturationCurrentA: number;
  builtInPotentialV: number;
  effectiveBarrierV: number;
  depletionWidthUm: number;
  staticResistanceOhm: number | null;
  dynamicResistanceOhm: number;
  powerMw: number;
  regime: OperatingRegime;
  isBreakdown: boolean;
  isOverPower: boolean;
}

export interface ObservationReading {
  id: string;
  trialNumber: number;
  biasMode: BiasMode;
  specimenId: DiodeSpecimenId;
  specimenLabel: string;
  temperatureK: number;
  supplyVoltageV: number; // magnitude stored cleanly or signed per bias
  loadResistanceOhm: number;
  diodeVoltageV: number; // magnitude V_F or V_R
  diodeCurrentMa: number; // stored consistently in mA for math, formatted in µA when reverse
  theoreticalCurrentMa: number;
  staticResistanceOhm: number | null;
  powerMw: number;
  isSampleData?: boolean;
  recordedAt: string;
}

export interface CalculatedExperimentSummary {
  forwardCount: number;
  reverseCount: number;
  primarySpecimenId: DiodeSpecimenId;
  kneeVoltageV: number | null;
  referenceKneeVoltageV: number;
  kneeErrorPercent: number | null;
  meanStaticResistanceOhm: number | null;
  meanDynamicResistanceOhm: number | null;
  dynamicResistancePairs: Array<{
    fromTrial: number;
    toTrial: number;
    deltaV: number;
    deltaIMa: number;
    rdOhm: number;
    midVoltageV: number;
    midCurrentMa: number;
  }>;
  estimatedIdealityFactor: number | null;
  referenceIdealityFactor: number;
  idealityErrorPercent: number | null;
  meanReverseCurrentUa: number | null;
  meanReverseResistanceMohm: number | null;
  observedBreakdownVoltageV: number | null;
  maxPowerMw: number;
  sampleVoltageV: number | null;
  sampleCurrentMa: number | null;
  sampleStaticResistanceOhm: number | null;
}

export interface StudentProfile {
  studentName: string;
  rollNumber: string;
  department: string;
  institution: string;
  course: string;
  experimentDate: string;
}

export interface ExperimentHistoryEntry {
  id: string;
  experimentId: string;
  experimentTitle: string;
  openedAt: string;
  lastUpdatedAt: string;
  completedSteps: ExperimentStepId[];
  forwardReadingsCount: number;
  reverseReadingsCount: number;
  status: 'Not Started' | 'In Progress' | 'Completed';
  latestKneeVoltageV: number | null;
  latestDynamicResistanceOhm: number | null;
}

export interface ApparatusItem {
  id: string;
  name: string;
  symbol: string;
  range: string;
  leastCount: string;
  quantity: string;
  role: string;
  description: string;
  svgBounds: { x: number; y: number; w: number; h: number };
}

export interface VivaQuestion {
  id: number;
  category: string;
  question: string;
  answer: string;
}
