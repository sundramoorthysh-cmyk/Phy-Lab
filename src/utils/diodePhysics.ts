import {
  BiasMode,
  CalculatedExperimentSummary,
  DiodeSpecimen,
  DiodeSpecimenId,
  ObservationReading,
  OperatingRegime,
  SimulationResult,
  SimulationState,
} from '../types/lab';

// Fundamental Physical Constants (CODATA SI)
export const BOLTZMANN_K = 1.380649e-23; // J/K
export const ELECTRON_CHARGE_Q = 1.602176634e-19; // C

export const DIODE_SPECIMENS: Record<DiodeSpecimenId, DiodeSpecimen> = {
  'si-1n4007': {
    id: 'si-1n4007',
    name: 'Silicon P-N Junction Diode (1N4007 Lab Model)',
    shortName: 'Si (1N4007)',
    material: 'Silicon (Si)',
    partNumber: '1N4007-LAB',
    bandgapEv: 1.12,
    builtInPotentialV: 0.72,
    kneeVoltageRefV: 0.7,
    saturationCurrent300A: 25e-9, // 25 nA effective recombination-scaled I_s
    idealityFactor: 1.8,
    seriesResistanceOhm: 0.8,
    breakdownVoltageV: 22.0, // Bench-scaled PIV for safe observation inside 0-30 V supply
    breakdownSlopeV: 0.25,
    leakageResistanceOhm: 8.0e6,
    zeroBiasDepletionUm: 0.85,
    maxPowerMw: 500,
    description:
      'Standard silicon rectifier diode. Exhibits ~0.7 V forward cut-in voltage, very low reverse saturation current (nA–µA), and lab-scaled 22 V avalanche breakdown.',
  },
  'ge-oa79': {
    id: 'ge-oa79',
    name: 'Germanium P-N Diode (OA79)',
    shortName: 'Ge (OA79)',
    material: 'Germanium (Ge)',
    partNumber: 'OA79',
    bandgapEv: 0.67,
    builtInPotentialV: 0.32,
    kneeVoltageRefV: 0.28,
    saturationCurrent300A: 2.5e-6, // 2.5 µA higher intrinsic carrier concentration
    idealityFactor: 1.25,
    seriesResistanceOhm: 1.6,
    breakdownVoltageV: 15.0,
    breakdownSlopeV: 0.3,
    leakageResistanceOhm: 1.2e6,
    zeroBiasDepletionUm: 0.65,
    maxPowerMw: 250,
    description:
      'Narrower bandgap germanium signal diode. Conducts early around ~0.3 V forward bias with noticeably higher reverse saturation current.',
  },
  'si-zener': {
    id: 'si-zener',
    name: 'Silicon Zener Reference Diode (1N4734A)',
    shortName: 'Zener (1N4734A)',
    material: 'Silicon (Si)',
    partNumber: '1N4734A',
    bandgapEv: 1.12,
    builtInPotentialV: 0.75,
    kneeVoltageRefV: 0.72,
    saturationCurrent300A: 15e-9,
    idealityFactor: 1.7,
    seriesResistanceOhm: 0.6,
    breakdownVoltageV: 5.6,
    breakdownSlopeV: 0.06,
    leakageResistanceOhm: 10.0e6,
    zeroBiasDepletionUm: 0.35,
    maxPowerMw: 600,
    description:
      'Heavily doped silicon diode with a narrow depletion region engineered for sharp, non-destructive reverse Zener breakdown at 5.6 V.',
  },
};

export function getThermalVoltageV(temperatureK: number): number {
  return (BOLTZMANN_K * temperatureK) / ELECTRON_CHARGE_Q;
}

export function getTemperatureScaledParams(specimen: DiodeSpecimen, temperatureK: number) {
  const vt = getThermalVoltageV(temperatureK);
  const tRef = 300;
  // Energy gap in eV: q*Eg / k_B = Eg / (k_B / q)
  const vtRefRatio = ELECTRON_CHARGE_Q / BOLTZMANN_K;
  const expArg = Math.max(
    -30,
    Math.min(25, specimen.bandgapEv * vtRefRatio * (1 / tRef - 1 / temperatureK))
  );
  const saturationCurrentA =
    specimen.saturationCurrent300A * Math.pow(temperatureK / tRef, 3) * Math.exp(expArg);

  // Built-in barrier potential decreases ~2 mV/K with rising temperature
  const builtInPotentialV = Math.max(
    0.12,
    specimen.builtInPotentialV - 0.002 * (temperatureK - tRef)
  );

  // Zener/Avalanche breakdown temperature shift (small positive tempco for >5V avalanche)
  const breakdownShift = specimen.id === 'si-zener' ? 0.0015 * (temperatureK - tRef) : 0.008 * (temperatureK - tRef);
  const breakdownVoltageV = Math.max(2.0, specimen.breakdownVoltageV + breakdownShift);

  return {
    vt,
    saturationCurrentA,
    builtInPotentialV,
    breakdownVoltageV,
  };
}

/**
 * Evaluates diode current I_D (Amperes) and its derivative dI/dV_J as a function of
 * internal junction voltage V_J (before bulk series resistance R_s).
 */
function evaluateJunctionCurrentAndDerivative(
  vj: number,
  specimen: DiodeSpecimen,
  temperatureK: number
): { currentA: number; dIdVj: number } {
  const { vt, saturationCurrentA, breakdownVoltageV } = getTemperatureScaledParams(
    specimen,
    temperatureK
  );
  const nVt = specimen.idealityFactor * vt;

  // Forward + Reverse Shockley equation (clamped exponent for numerical stability)
  const fwdArg = vj / nVt;
  let shockleyI: number;
  let dShockley: number;

  if (fwdArg > 42) {
    const expMax = Math.exp(42);
    const slope = (saturationCurrentA / nVt) * expMax;
    shockleyI = saturationCurrentA * (expMax - 1) + slope * (vj - 42 * nVt);
    dShockley = slope;
  } else if (fwdArg < -40) {
    shockleyI = -saturationCurrentA;
    dShockley = 1e-18;
  } else {
    const expVal = Math.exp(fwdArg);
    shockleyI = saturationCurrentA * (expVal - 1);
    dShockley = (saturationCurrentA / nVt) * expVal;
  }

  // Reverse surface leakage conductance (only significant in reverse bias)
  const leakConductance = vj < 0 ? 1 / specimen.leakageResistanceOhm : 0;
  const leakI = vj < 0 ? vj * leakConductance : 0;

  // Reverse avalanche/Zener breakdown current (onset at -breakdownVoltageV where I_br = 1 mA)
  const brRefCurrent = 0.001; // 1 mA at nominal V_BR
  const brArg = -(vj + breakdownVoltageV) / specimen.breakdownSlopeV;
  let brI = 0;
  let dBr = 0;

  if (brArg > -25) {
    if (brArg > 35) {
      const expMax = Math.exp(35);
      const slope = (brRefCurrent / specimen.breakdownSlopeV) * expMax;
      brI = -brRefCurrent * expMax - slope * (-(vj + breakdownVoltageV) - 35 * specimen.breakdownSlopeV);
      dBr = slope;
    } else {
      const expBr = Math.exp(brArg);
      brI = -brRefCurrent * expBr;
      dBr = (brRefCurrent / specimen.breakdownSlopeV) * expBr;
    }
  }

  return {
    currentA: shockleyI + leakI + brI,
    dIdVj: dShockley + leakConductance + dBr,
  };
}

/**
 * Solves KVL circuit: V_supply = V_J + I(V_J) * (R_s + R_L)
 * Returns exact steady-state operating point of the diode and circuit.
 */
export function solveDiodeCircuit(state: SimulationState): SimulationResult {
  const specimen = DIODE_SPECIMENS[state.specimenId];
  const signedSupplyV =
    state.biasMode === 'forward'
      ? Math.abs(state.supplyVoltageV)
      : -Math.abs(state.supplyVoltageV);

  const rTotal = specimen.seriesResistanceOhm + Math.max(1, state.loadResistanceOhm);
  const { vt, saturationCurrentA, builtInPotentialV, breakdownVoltageV } =
    getTemperatureScaledParams(specimen, state.temperatureK);

  // Monotonically increasing function f(vj) = vj + I(vj)*rTotal - signedSupplyV
  const evalResidual = (vj: number) => {
    const { currentA, dIdVj } = evaluateJunctionCurrentAndDerivative(
      vj,
      specimen,
      state.temperatureK
    );
    return {
      f: vj + currentA * rTotal - signedSupplyV,
      df: 1 + dIdVj * rTotal,
      currentA,
      dIdVj,
    };
  };

  // Guaranteed bracket for monotonic function
  let lo = -45.0;
  let hi = 15.0;

  // Adjust bracket if supply exceeds bounds
  while (evalResidual(lo).f > 0) lo -= 20;
  while (evalResidual(hi).f < 0) hi += 20;

  // 50 bisection steps narrow bracket to < 1e-13 V
  for (let i = 0; i < 50; i++) {
    const mid = 0.5 * (lo + hi);
    if (evalResidual(mid).f < 0) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  let vj = 0.5 * (lo + hi);
  // 4 Newton-Raphson polish steps
  for (let i = 0; i < 4; i++) {
    const { f, df } = evalResidual(vj);
    if (Math.abs(f) < 1e-12 || df <= 0) break;
    const next = vj - f / df;
    if (next >= lo && next <= hi) vj = next;
  }

  const finalEval = evaluateJunctionCurrentAndDerivative(vj, specimen, state.temperatureK);
  const diodeCurrentA = finalEval.currentA;
  const diodeVoltageV = vj + diodeCurrentA * specimen.seriesResistanceOhm;

  // Dynamic resistance r_d = dV_D / dI = R_s + (dI / dV_J)^-1
  const dynamicResistanceOhm = Math.min(
    1e9,
    specimen.seriesResistanceOhm + 1 / Math.max(1e-12, finalEval.dIdVj)
  );

  // Static DC resistance R_DC = V_D / I_D
  const staticResistanceOhm =
    Math.abs(diodeCurrentA) > 1e-9 ? Math.abs(diodeVoltageV / diodeCurrentA) : null;

  // Depletion width modulation: W = W_0 * sqrt(max(0.06, 1 - V_D / V_bi))
  const ratio = diodeVoltageV / builtInPotentialV;
  const depletionFactor = Math.sqrt(Math.max(0.06, 1 - Math.min(0.94, ratio)));
  const depletionWidthUm = specimen.zeroBiasDepletionUm * depletionFactor;
  const effectiveBarrierV = Math.max(0.02, builtInPotentialV - diodeVoltageV);

  const powerMw = Math.abs(diodeVoltageV * diodeCurrentA) * 1000;
  const isBreakdown =
    state.biasMode === 'reverse' &&
    (Math.abs(diodeVoltageV) >= breakdownVoltageV * 0.96 || Math.abs(diodeCurrentA) >= 0.0004);
  const isOverPower = powerMw > specimen.maxPowerMw;

  let regime: OperatingRegime;
  if (Math.abs(signedSupplyV) < 0.005) {
    regime = 'Equilibrium (Zero Bias)';
  } else if (isOverPower) {
    regime = 'Thermal / Power Limit Warning';
  } else if (state.biasMode === 'forward') {
    regime =
      diodeVoltageV >= specimen.kneeVoltageRefV * 0.72 && diodeCurrentA >= 0.0002
        ? 'Forward Conduction'
        : 'Cut-off Region';
  } else {
    regime = isBreakdown ? 'Reverse Breakdown' : 'Reverse Blocking';
  }

  // Current display unit: mA in forward or reverse breakdown, µA in reverse blocking
  const useMicroAmps = state.biasMode === 'reverse' && Math.abs(diodeCurrentA) < 0.001;
  const diodeCurrentDisplay = useMicroAmps
    ? Math.abs(diodeCurrentA) * 1e6
    : Math.abs(diodeCurrentA) * 1e3;

  return {
    signedSupplyV,
    diodeVoltageV,
    diodeCurrentA,
    diodeCurrentDisplay,
    currentUnit: useMicroAmps ? 'µA' : 'mA',
    thermalVoltageMv: vt * 1000,
    saturationCurrentA,
    builtInPotentialV,
    effectiveBarrierV,
    depletionWidthUm,
    staticResistanceOhm,
    dynamicResistanceOhm,
    powerMw,
    regime,
    isBreakdown,
    isOverPower,
  };
}

/**
 * Computes theoretical diode current (mA) at a specified diode terminal voltage V_D (signed)
 * by inverting V_D = V_J + I(V_J)*R_s.
 */
export function evaluateTheoreticalCurrentAtDiodeVoltage(
  diodeVoltageV: number,
  specimenId: DiodeSpecimenId,
  temperatureK: number
): number {
  const specimen = DIODE_SPECIMENS[specimenId];
  let lo = diodeVoltageV - 2.0;
  let hi = diodeVoltageV + 2.0;
  for (let i = 0; i < 40; i++) {
    const mid = 0.5 * (lo + hi);
    const { currentA } = evaluateJunctionCurrentAndDerivative(mid, specimen, temperatureK);
    const vd = mid + currentA * specimen.seriesResistanceOhm;
    if (vd < diodeVoltageV) lo = mid;
    else hi = mid;
  }
  const vj = 0.5 * (lo + hi);
  return evaluateJunctionCurrentAndDerivative(vj, specimen, temperatureK).currentA * 1000;
}

/**
 * Generates an array of theoretical (V_D, I_D) curve points for overlaying on graphs.
 */
export function generateTheoreticalCurve(
  biasMode: BiasMode,
  specimenId: DiodeSpecimenId,
  temperatureK: number,
  loadResistanceOhm: number
): Array<{ voltageV: number; currentMa: number; currentUa: number }> {
  const maxSupply = biasMode === 'forward' ? 8.0 : 28.0;
  const steps = 90;
  const points: Array<{ voltageV: number; currentMa: number; currentUa: number }> = [];

  for (let i = 0; i <= steps; i++) {
    const vSupply = (i / steps) * maxSupply;
    const res = solveDiodeCircuit({
      biasMode,
      specimenId,
      supplyVoltageV: vSupply,
      loadResistanceOhm,
      temperatureK,
    });
    points.push({
      voltageV: Number(Math.abs(res.diodeVoltageV).toFixed(4)),
      currentMa: Number((Math.abs(res.diodeCurrentA) * 1000).toFixed(5)),
      currentUa: Number((Math.abs(res.diodeCurrentA) * 1e6).toFixed(3)),
    });
  }
  return points;
}

/**
 * Computes comprehensive scientific outcomes from student's recorded observation readings.
 */
export function calculateExperimentResults(
  readings: ObservationReading[],
  activeSpecimenId: DiodeSpecimenId
): CalculatedExperimentSummary {
  const forward = readings
    .filter((r) => r.biasMode === 'forward')
    .sort((a, b) => a.diodeVoltageV - b.diodeVoltageV);
  const reverse = readings
    .filter((r) => r.biasMode === 'reverse')
    .sort((a, b) => a.diodeVoltageV - b.diodeVoltageV);

  const primarySpecimenId =
    forward[0]?.specimenId ?? reverse[0]?.specimenId ?? activeSpecimenId;
  const specimen = DIODE_SPECIMENS[primarySpecimenId];

  // 1. Dynamic resistance pairs in active forward conduction (I > 0.5 mA)
  const activeForward = forward.filter((r) => r.diodeCurrentMa >= 0.4);
  const dynamicPairs: CalculatedExperimentSummary['dynamicResistancePairs'] = [];

  for (let i = 1; i < activeForward.length; i++) {
    const prev = activeForward[i - 1];
    const curr = activeForward[i];
    const deltaV = curr.diodeVoltageV - prev.diodeVoltageV;
    const deltaIMa = curr.diodeCurrentMa - prev.diodeCurrentMa;
    if (deltaIMa > 0.05 && deltaV > 0.0005) {
      const rdOhm = deltaV / (deltaIMa / 1000);
      dynamicPairs.push({
        fromTrial: prev.trialNumber,
        toTrial: curr.trialNumber,
        deltaV: Number(deltaV.toFixed(4)),
        deltaIMa: Number(deltaIMa.toFixed(3)),
        rdOhm: Number(rdOhm.toFixed(2)),
        midVoltageV: Number(((prev.diodeVoltageV + curr.diodeVoltageV) / 2).toFixed(3)),
        midCurrentMa: Number(((prev.diodeCurrentMa + curr.diodeCurrentMa) / 2).toFixed(3)),
      });
    }
  }

  const meanDynamicResistanceOhm =
    dynamicPairs.length > 0
      ? dynamicPairs.reduce((acc, p) => acc + p.rdOhm, 0) / dynamicPairs.length
      : null;

  // 2. Knee Voltage V_gamma via tangent intercept from upper active conduction region
  let kneeVoltageV: number | null = null;
  if (activeForward.length >= 2) {
    // Take top half of active forward points to fit linear slope I = m*V + c
    const fitStart = Math.max(0, Math.floor(activeForward.length / 2) - 1);
    const fitPoints = activeForward.slice(fitStart);
    if (fitPoints.length >= 2) {
      const n = fitPoints.length;
      const sumV = fitPoints.reduce((s, p) => s + p.diodeVoltageV, 0);
      const sumI = fitPoints.reduce((s, p) => s + p.diodeCurrentMa, 0);
      const sumVV = fitPoints.reduce((s, p) => s + p.diodeVoltageV * p.diodeVoltageV, 0);
      const sumVI = fitPoints.reduce((s, p) => s + p.diodeVoltageV * p.diodeCurrentMa, 0);
      const denom = n * sumVV - sumV * sumV;
      if (Math.abs(denom) > 1e-9) {
        const slope = (n * sumVI - sumV * sumI) / denom;
        const intercept = (sumI - slope * sumV) / n;
        if (slope > 0.1) {
          const vIntercept = -intercept / slope;
          if (vIntercept > 0.05 && vIntercept < 1.5) {
            kneeVoltageV = Number(vIntercept.toFixed(3));
          }
        }
      }
    }
  }

  const kneeErrorPercent =
    kneeVoltageV !== null
      ? Number(
          (
            (Math.abs(kneeVoltageV - specimen.kneeVoltageRefV) / specimen.kneeVoltageRefV) *
            100
          ).toFixed(2)
        )
      : null;

  // 3. Static resistance in active forward conduction
  const activeStatic = activeForward
    .map((r) => (r.diodeCurrentMa > 0 ? r.diodeVoltageV / (r.diodeCurrentMa / 1000) : null))
    .filter((v): v is number => v !== null);
  const meanStaticResistanceOhm =
    activeStatic.length > 0
      ? Number((activeStatic.reduce((s, v) => s + v, 0) / activeStatic.length).toFixed(2))
      : null;

  // 4. Ideality Factor eta from slope of ln(I_F) vs V_F in exponential region (0.05 mA <= I <= 8 mA)
  let estimatedIdealityFactor: number | null = null;
  const expRegion = forward.filter(
    (r) => r.diodeCurrentMa >= 0.02 && r.diodeCurrentMa <= 10.0 && r.diodeVoltageV > 0.12
  );
  if (expRegion.length >= 3) {
    const avgTemp = expRegion.reduce((s, r) => s + r.temperatureK, 0) / expRegion.length;
    const vt = getThermalVoltageV(avgTemp);
    const n = expRegion.length;
    const pts = expRegion.map((r) => ({
      v: r.diodeVoltageV,
      lnI: Math.log(r.diodeCurrentMa / 1000),
    }));
    const sumV = pts.reduce((s, p) => s + p.v, 0);
    const sumY = pts.reduce((s, p) => s + p.lnI, 0);
    const sumVV = pts.reduce((s, p) => s + p.v * p.v, 0);
    const sumVY = pts.reduce((s, p) => s + p.v * p.lnI, 0);
    const denom = n * sumVV - sumV * sumV;
    if (Math.abs(denom) > 1e-9) {
      const slope = (n * sumVY - sumV * sumY) / denom; // slope = 1 / (eta * V_T)
      if (slope > 5) {
        const eta = 1 / (slope * vt);
        if (eta >= 0.8 && eta <= 3.5) {
          estimatedIdealityFactor = Number(eta.toFixed(2));
        }
      }
    }
  }

  const idealityErrorPercent =
    estimatedIdealityFactor !== null
      ? Number(
          (
            (Math.abs(estimatedIdealityFactor - specimen.idealityFactor) /
              specimen.idealityFactor) *
            100
          ).toFixed(2)
        )
      : null;

  // 5. Reverse characteristics analysis
  const blockingReverse = reverse.filter((r) => r.diodeCurrentMa < 0.25); // < 250 uA
  const meanReverseCurrentUa =
    blockingReverse.length > 0
      ? Number(
          (
            (blockingReverse.reduce((s, r) => s + r.diodeCurrentMa, 0) / blockingReverse.length) *
            1000
          ).toFixed(2)
        )
      : null;

  const reverseResistancesMohm = blockingReverse
    .filter((r) => r.diodeCurrentMa > 1e-6 && r.diodeVoltageV > 0.2)
    .map((r) => r.diodeVoltageV / (r.diodeCurrentMa / 1000) / 1e6);
  const meanReverseResistanceMohm =
    reverseResistancesMohm.length > 0
      ? Number(
          (
            reverseResistancesMohm.reduce((s, v) => s + v, 0) / reverseResistancesMohm.length
          ).toFixed(2)
        )
      : null;

  const breakdownPoints = reverse.filter((r) => r.diodeCurrentMa >= 0.5);
  const observedBreakdownVoltageV =
    breakdownPoints.length > 0 ? Number(breakdownPoints[0].diodeVoltageV.toFixed(2)) : null;

  const maxPowerMw =
    readings.length > 0
      ? Number(Math.max(...readings.map((r) => r.powerMw)).toFixed(2))
      : 0;

  // Representative active point (middle of active forward list)
  const samplePoint =
    activeForward.length > 0 ? activeForward[Math.floor(activeForward.length / 2)] : null;

  return {
    forwardCount: forward.length,
    reverseCount: reverse.length,
    primarySpecimenId,
    kneeVoltageV,
    referenceKneeVoltageV: specimen.kneeVoltageRefV,
    kneeErrorPercent,
    meanStaticResistanceOhm,
    meanDynamicResistanceOhm:
      meanDynamicResistanceOhm !== null ? Number(meanDynamicResistanceOhm.toFixed(2)) : null,
    dynamicResistancePairs: dynamicPairs,
    estimatedIdealityFactor,
    referenceIdealityFactor: specimen.idealityFactor,
    idealityErrorPercent,
    meanReverseCurrentUa,
    meanReverseResistanceMohm,
    observedBreakdownVoltageV,
    maxPowerMw,
    sampleVoltageV: samplePoint ? samplePoint.diodeVoltageV : null,
    sampleCurrentMa: samplePoint ? samplePoint.diodeCurrentMa : null,
    sampleStaticResistanceOhm: samplePoint?.staticResistanceOhm ?? null,
  };
}
