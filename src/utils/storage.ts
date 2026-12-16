import {
  DiodeSpecimenId,
  ExperimentHistoryEntry,
  ExperimentStepId,
  ObservationReading,
  StudentProfile,
} from '../types/lab';

const STORAGE_KEYS = {
  READINGS: 'pvl_pn_junction_readings_v1',
  COMPLETED_STEPS: 'pvl_pn_junction_completed_steps_v1',
  CHECKED_PROCEDURE: 'pvl_pn_junction_procedure_v1',
  CONCLUSION: 'pvl_pn_junction_conclusion_v1',
  PROFILE: 'pvl_student_profile_v1',
  HISTORY: 'pvl_experiment_history_v1',
  ACTIVE_SPECIMEN: 'pvl_active_specimen_v1',
};

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  studentName: '',
  rollNumber: '',
  department: 'Department of Applied Physics',
  institution: 'University Physics Virtual Laboratory',
  course: 'PHY-102: Solid-State Electronics Lab',
  experimentDate: new Date().toISOString().slice(0, 10),
};

export function loadReadings(): ObservationReading[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.READINGS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveReadings(readings: ObservationReading[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.READINGS, JSON.stringify(readings));
  } catch {
    // ignore storage quota failures
  }
}

export function loadCompletedSteps(): ExperimentStepId[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.COMPLETED_STEPS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCompletedSteps(steps: ExperimentStepId[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.COMPLETED_STEPS, JSON.stringify(steps));
  } catch {
    // ignore
  }
}

export function loadCheckedProcedure(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CHECKED_PROCEDURE);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCheckedProcedure(items: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CHECKED_PROCEDURE, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function loadConclusion(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.CONCLUSION) ?? '';
  } catch {
    return '';
  }
}

export function saveConclusion(text: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CONCLUSION, text);
  } catch {
    // ignore
  }
}

export function loadStudentProfile(): StudentProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (!raw) return DEFAULT_STUDENT_PROFILE;
    return { ...DEFAULT_STUDENT_PROFILE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STUDENT_PROFILE;
  }
}

export function saveStudentProfile(profile: StudentProfile): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

export function loadHistory(): ExperimentHistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(entries: ExperimentHistoryEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(entries));
  } catch {
    // ignore
  }
}

export function loadActiveSpecimen(): DiodeSpecimenId {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.ACTIVE_SPECIMEN);
    if (val === 'si-1n4007' || val === 'ge-oa79' || val === 'si-zener') {
      return val;
    }
    return 'si-1n4007';
  } catch {
    return 'si-1n4007';
  }
}

export function saveActiveSpecimen(id: DiodeSpecimenId): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_SPECIMEN, id);
  } catch {
    // ignore
  }
}
