import { useEffect, useMemo, useState } from 'react';
import { AboutLab } from './components/AboutLab';
import { Dashboard } from './components/Dashboard';
import { ExperimentWorkspace } from './components/experiment/ExperimentWorkspace';
import { Header } from './components/Header';
import { HistoryPanel } from './components/HistoryPanel';
import { LearningResources } from './components/LearningResources';
import { ObservationRecordsPage } from './components/ObservationRecordsPage';
import { ReportGenerator } from './components/ReportGenerator';
import { Sidebar } from './components/Sidebar';
import {
  buildSampleCalibrationReadings,
  PN_JUNCTION_CONTENT,
  WORKFLOW_STEPS,
} from './data/pnJunctionContent';
import {
  AppSection,
  BiasMode,
  ExperimentHistoryEntry,
  ExperimentStepId,
  ObservationReading,
  SimulationState,
  StudentProfile,
} from './types/lab';
import {
  calculateExperimentResults,
  DIODE_SPECIMENS,
  solveDiodeCircuit,
} from './utils/diodePhysics';
import {
  loadActiveSpecimen,
  loadCheckedProcedure,
  loadCompletedSteps,
  loadConclusion,
  loadHistory,
  loadReadings,
  loadStudentProfile,
  saveActiveSpecimen,
  saveCheckedProcedure,
  saveCompletedSteps,
  saveConclusion,
  saveHistory,
  saveReadings,
  saveStudentProfile,
} from './utils/storage';

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('dashboard');
  const [activeStep, setActiveStep] = useState<ExperimentStepId>('introduction');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [readings, setReadings] = useState<ObservationReading[]>(() => loadReadings());
  const [completedSteps, setCompletedSteps] = useState<ExperimentStepId[]>(() =>
    loadCompletedSteps()
  );
  const [checkedProcedure, setCheckedProcedure] = useState<string[]>(() =>
    loadCheckedProcedure()
  );
  const [conclusion, setConclusion] = useState<string>(() => loadConclusion());
  const [profile, setProfile] = useState<StudentProfile>(() => loadStudentProfile());
  const [history, setHistory] = useState<ExperimentHistoryEntry[]>(() => loadHistory());

  const [simState, setSimState] = useState<SimulationState>(() => ({
    biasMode: 'forward',
    specimenId: loadActiveSpecimen(),
    supplyVoltageV: 0.85,
    loadResistanceOhm: 470,
    temperatureK: 300,
  }));

  const simResult = useMemo(() => solveDiodeCircuit(simState), [simState]);
  const summary = useMemo(
    () => calculateExperimentResults(readings, simState.specimenId),
    [readings, simState.specimenId]
  );

  // Persist updates cleanly
  useEffect(() => {
    saveReadings(readings);
  }, [readings]);

  useEffect(() => {
    saveCompletedSteps(completedSteps);
  }, [completedSteps]);

  useEffect(() => {
    saveCheckedProcedure(checkedProcedure);
  }, [checkedProcedure]);

  useEffect(() => {
    saveConclusion(conclusion);
  }, [conclusion]);

  useEffect(() => {
    saveStudentProfile(profile);
  }, [profile]);

  useEffect(() => {
    saveActiveSpecimen(simState.specimenId);
  }, [simState.specimenId]);

  // Synchronize current session into Experiment History whenever experiment is opened or updated
  useEffect(() => {
    if (
      activeSection !== 'experiment' &&
      readings.length === 0 &&
      completedSteps.length === 0
    ) {
      return;
    }

    const fwdCount = readings.filter((r) => r.biasMode === 'forward').length;
    const revCount = readings.filter((r) => r.biasMode === 'reverse').length;
    const now = new Date().toISOString();
    const status =
      completedSteps.length >= WORKFLOW_STEPS.length
        ? 'Completed'
        : completedSteps.length > 0 || readings.length > 0 || activeSection === 'experiment'
        ? 'In Progress'
        : 'Not Started';

    setHistory((prev) => {
      const existing = prev.find((h) => h.experimentId === 'pn-junction');
      const updatedEntry: ExperimentHistoryEntry = {
        id: existing?.id ?? 'session-pn-junction',
        experimentId: 'pn-junction',
        experimentTitle: PN_JUNCTION_CONTENT.title,
        openedAt: existing?.openedAt ?? now,
        lastUpdatedAt: now,
        completedSteps,
        forwardReadingsCount: fwdCount,
        reverseReadingsCount: revCount,
        status,
        latestKneeVoltageV: summary.kneeVoltageV,
        latestDynamicResistanceOhm: summary.meanDynamicResistanceOhm,
      };
      const next = [updatedEntry, ...prev.filter((h) => h.experimentId !== 'pn-junction')];
      saveHistory(next);
      return next;
    });
  }, [
    activeSection,
    readings,
    completedSteps,
    summary.kneeVoltageV,
    summary.meanDynamicResistanceOhm,
  ]);

  const handleStartExperiment = (step: ExperimentStepId = 'introduction') => {
    setActiveStep(step);
    setActiveSection('experiment');
  };

  const handleMarkStepComplete = (step: ExperimentStepId) => {
    setCompletedSteps((prev) => (prev.includes(step) ? prev : [...prev, step]));
  };

  const handleToggleProcedure = (id: string) => {
    setCheckedProcedure((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRecordFromSimulation = () => {
    const specimen = DIODE_SPECIMENS[simState.specimenId];
    const currentMa = Math.abs(simResult.diodeCurrentA) * 1000;
    const sameModeCount = readings.filter((r) => r.biasMode === simState.biasMode).length;

    const newReading: ObservationReading = {
      id: `obs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      trialNumber: sameModeCount + 1,
      biasMode: simState.biasMode,
      specimenId: simState.specimenId,
      specimenLabel: specimen.shortName,
      temperatureK: simState.temperatureK,
      supplyVoltageV: Number(simState.supplyVoltageV.toFixed(2)),
      loadResistanceOhm: simState.loadResistanceOhm,
      diodeVoltageV: Number(Math.abs(simResult.diodeVoltageV).toFixed(4)),
      diodeCurrentMa: Number(currentMa.toFixed(5)),
      theoreticalCurrentMa: Number(currentMa.toFixed(5)),
      staticResistanceOhm:
        simResult.staticResistanceOhm !== null
          ? Number(simResult.staticResistanceOhm.toFixed(2))
          : null,
      powerMw: Number(simResult.powerMw.toFixed(3)),
      isSampleData: false,
      recordedAt: new Date().toISOString(),
    };

    setReadings((prev) => [...prev, newReading]);
    handleMarkStepComplete('simulation');
  };

  const handleAddManualReading = (
    patch: Omit<ObservationReading, 'id' | 'trialNumber' | 'recordedAt'>
  ) => {
    const sameModeCount = readings.filter((r) => r.biasMode === patch.biasMode).length;
    const newReading: ObservationReading = {
      ...patch,
      id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      trialNumber: sameModeCount + 1,
      recordedAt: new Date().toISOString(),
    };
    setReadings((prev) => [...prev, newReading]);
  };

  const handleUpdateReading = (id: string, patch: Partial<ObservationReading>) => {
    setReadings((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => {
      const remaining = prev.filter((r) => r.id !== id);
      // Re-index trial numbers cleanly per bias mode
      let fwdIdx = 1;
      let revIdx = 1;
      return remaining.map((r) => ({
        ...r,
        trialNumber: r.biasMode === 'forward' ? fwdIdx++ : revIdx++,
      }));
    });
  };

  const handleResetReadings = (biasMode?: BiasMode) => {
    if (!biasMode) {
      setReadings([]);
      return;
    }
    setReadings((prev) => prev.filter((r) => r.biasMode !== biasMode));
  };

  const handleLoadSampleData = () => {
    const sample = buildSampleCalibrationReadings(simState.specimenId);
    setReadings(sample);
  };

  const handleResetBench = () => {
    setSimState((prev) => ({
      ...prev,
      supplyVoltageV: 0,
      loadResistanceOhm: 470,
      temperatureK: 300,
    }));
  };

  const handleClearHistory = () => {
    setHistory([]);
    saveHistory([]);
  };

  const handleSelectStep = (step: ExperimentStepId) => {
    setActiveStep(step);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        completedStepCount={completedSteps.length}
        totalStepCount={WORKFLOW_STEPS.length}
        readingsCount={readings.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          {activeSection === 'dashboard' && (
            <Dashboard
              completedSteps={completedSteps}
              readings={readings}
              history={history}
              onStartExperiment={handleStartExperiment}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'experiment' && (
            <ExperimentWorkspace
              activeStep={activeStep}
              completedSteps={completedSteps}
              onSelectStep={handleSelectStep}
              onMarkStepComplete={handleMarkStepComplete}
              simState={simState}
              simResult={simResult}
              onChangeSimState={setSimState}
              readings={readings}
              onRecordReading={handleRecordFromSimulation}
              onAddManualReading={handleAddManualReading}
              onUpdateReading={handleUpdateReading}
              onDeleteReading={handleDeleteReading}
              onResetReadings={handleResetReadings}
              onLoadSampleData={handleLoadSampleData}
              onResetBench={handleResetBench}
              checkedProcedure={checkedProcedure}
              onToggleProcedure={handleToggleProcedure}
              summary={summary}
              conclusion={conclusion}
              onChangeConclusion={setConclusion}
              onOpenReport={() => setActiveSection('reports')}
              activeSpecimenId={simState.specimenId}
            />
          )}

          {activeSection === 'observations' && (
            <ObservationRecordsPage
              readings={readings}
              onDeleteReading={handleDeleteReading}
              onResetAll={() => handleResetReadings()}
              onGoToExperiment={() => handleStartExperiment('simulation')}
            />
          )}

          {activeSection === 'reports' && (
            <ReportGenerator
              profile={profile}
              onChangeProfile={(patch) => setProfile((prev) => ({ ...prev, ...patch }))}
              readings={readings}
              summary={summary}
              conclusion={conclusion}
              onChangeConclusion={setConclusion}
            />
          )}

          {activeSection === 'history' && (
            <HistoryPanel
              history={history}
              onRevisitExperiment={handleStartExperiment}
              onClearHistory={handleClearHistory}
            />
          )}

          {activeSection === 'resources' && <LearningResources />}

          {activeSection === 'about' && <AboutLab />}
        </main>
      </div>
    </div>
  );
}
