import { ObservationReading } from '../types/lab';

function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportObservationsToCsv(
  readings: ObservationReading[],
  filenamePrefix = 'PN_Junction_Diode_Observations'
): void {
  const headers = [
    'Trial No.',
    'Bias Mode',
    'Diode Specimen',
    'Temperature (K)',
    'Supply Voltage V_CC (V)',
    'Load Resistance R_L (Ohm)',
    'Measured Diode Voltage V_D (V)',
    'Measured Diode Current I_D (mA)',
    'Measured Diode Current I_D (uA)',
    'Theoretical Current I_th (mA)',
    'Calculated Static Resistance R_DC (Ohm)',
    'Calculated Power Dissipation P_D (mW)',
    'Data Origin',
    'Recorded Timestamp',
  ];

  const rows = readings.map((r) => [
    r.trialNumber,
    r.biasMode === 'forward' ? 'Forward Bias' : 'Reverse Bias',
    r.specimenLabel,
    r.temperatureK,
    r.supplyVoltageV.toFixed(2),
    r.loadResistanceOhm,
    r.diodeVoltageV.toFixed(4),
    r.diodeCurrentMa.toFixed(5),
    (r.diodeCurrentMa * 1000).toFixed(2),
    r.theoreticalCurrentMa.toFixed(5),
    r.staticResistanceOhm !== null ? r.staticResistanceOhm.toFixed(2) : 'Infinity',
    r.powerMw.toFixed(3),
    r.isSampleData ? 'Sample Calibration Data' : 'Virtual Bench Measurement',
    r.recordedAt,
  ]);

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStr = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `${filenamePrefix}_${dateStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
