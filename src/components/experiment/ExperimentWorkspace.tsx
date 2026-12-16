import React from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { WORKFLOW_STEPS } from '../../data/pnJunctionContent';
import {
  BiasMode,
  CalculatedExperimentSummary,
  DiodeSpecimenId,
  ExperimentStepId,
  ObservationReading,
  SimulationResult,
  SimulationState,
} from '../../types/lab';
import { StepApparatus } from './steps/StepApparatus';
import { StepCalculations } from './steps/StepCalculations';
import { StepGraphs } from './steps/StepGraphs';
import { StepObservation } from './steps/StepObservation';
import {
  StepConclusion,
  StepResults,
  StepViva,
} from './steps/StepResultsConclusionViva';
import { StepSimulation } from './steps/StepSimulation';
import {
  StepIntroduction,
  StepObjectives,
  StepProcedure,
  StepTheory,
} from './steps/StepTheoryAndIntro';

interface ExperimentWorkspaceProps {
  activeStep: ExperimentStepId;
  completedSteps: ExperimentStepId[];
  onSelectStep: (step: ExperimentStepId) => void;
  onMarkStepComplete: (step: ExperimentStepId) => void;
  simState: SimulationState;
  simResult: SimulationResult;
  onChangeSimState: (updater: (prev: SimulationState) => SimulationState) => void;
  readings: ObservationReading[];
  onRecordReading: () => void;
  onAddManualReading: (
    reading: Omit<ObservationReading, 'id' | 'trialNumber' | 'recordedAt'>
  ) => void;
  onUpdateReading: (id: string, patch: Partial<ObservationReading>) => void;
  onDeleteReading: (id: string) => void;
  onResetReadings: (biasMode?: BiasMode) => void;
  onLoadSampleData: () => void;
  onResetBench: () => void;
  checkedProcedure: string[];
  onToggleProcedure: (id: string) => void;
  summary: CalculatedExperimentSummary;
  conclusion: string;
  onChangeConclusion: (val: string) => void;
  onOpenReport: () => void;
  activeSpecimenId: DiodeSpecimenId;
}

export const ExperimentWorkspace: React.FC<ExperimentWorkspaceProps> = ({
  activeStep,
  completedSteps,
  onSelectStep,
  onMarkStepComplete,
  simState,
  simResult,
  onChangeSimState,
  readings,
  onRecordReading,
  onAddManualReading,
  onUpdateReading,
  onDeleteReading,
  onResetReadings,
  onLoadSampleData,
  onResetBench,
  checkedProcedure,
  onToggleProcedure,
  summary,
  conclusion,
  onChangeConclusion,
  onOpenReport,
  activeSpecimenId,
}) => {
  const currentIndex = WORKFLOW_STEPS.findIndex((s) => s.id === activeStep);
  const prevStep = currentIndex > 0 ? WORKFLOW_STEPS[currentIndex - 1] : null;
  const nextStep =
    currentIndex < WORKFLOW_STEPS.length - 1 ? WORKFLOW_STEPS[currentIndex + 1] : null;

  const handleNext = () => {
    onMarkStepComplete(activeStep);
    if (nextStep) {
      onSelectStep(nextStep.id);
    } else {
      onOpenReport();
    }
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      {/* 12-Step Horizontal Academic Stepper */}
      <div className="bg-white border border-slate-200 rounded-xl p-2.5 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {WORKFLOW_STEPS.map((step) => {
            const isActive = step.id === activeStep;
            const isDone = completedSteps.includes(step.id);
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onSelectStep(step.id)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#0f294a] text-white'
                    : isDone
                    ? 'bg-teal-50 text-teal-800 hover:bg-teal-100'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    isActive ? 'text-teal-300' : isDone ? 'text-teal-700' : 'text-slate-400'
                  }`}
                >
                  {isDone && !isActive ? (
                    <Check className="w-3.5 h-3.5 inline" />
                  ) : (
                    `${step.number}.`
                  )}
                </span>
                <span>{step.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Step Content */}
      <div>
        {activeStep === 'introduction' && (
          <StepIntroduction onGoToSimulation={() => onSelectStep('simulation')} />
        )}
        {activeStep === 'objectives' && <StepObjectives />}
        {activeStep === 'theory' && <StepTheory />}
        {activeStep === 'apparatus' && <StepApparatus />}
        {activeStep === 'procedure' && (
          <StepProcedure
            checkedItems={checkedProcedure}
            onToggleItem={onToggleProcedure}
            onGoToSimulation={() => onSelectStep('simulation')}
          />
        )}
        {activeStep === 'simulation' && (
          <StepSimulation
            simState={simState}
            simResult={simResult}
            onChangeSimState={onChangeSimState}
            onRecordReading={onRecordReading}
            onLoadCalibrationSweep={onLoadSampleData}
            onResetBench={onResetBench}
            recordedCount={readings.length}
          />
        )}
        {activeStep === 'observation' && (
          <StepObservation
            readings={readings}
            activeSpecimenId={activeSpecimenId}
            onAddReading={onAddManualReading}
            onUpdateReading={onUpdateReading}
            onDeleteReading={onDeleteReading}
            onResetReadings={onResetReadings}
            onLoadSampleData={onLoadSampleData}
            onGoToSimulation={() => onSelectStep('simulation')}
          />
        )}
        {activeStep === 'calculations' && (
          <StepCalculations
            summary={summary}
            readings={readings}
            onGoToSimulation={() => onSelectStep('simulation')}
          />
        )}
        {activeStep === 'graphs' && (
          <StepGraphs
            readings={readings}
            summary={summary}
            activeSpecimenId={activeSpecimenId}
            onGoToSimulation={() => onSelectStep('simulation')}
            onLoadSampleData={onLoadSampleData}
          />
        )}
        {activeStep === 'results' && (
          <StepResults summary={summary} onOpenReport={onOpenReport} />
        )}
        {activeStep === 'conclusion' && (
          <StepConclusion
            conclusion={conclusion}
            onChangeConclusion={onChangeConclusion}
            summary={summary}
          />
        )}
        {activeStep === 'viva' && <StepViva />}
      </div>

      {/* Step Footer Navigation */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => prevStep && onSelectStep(prevStep.id)}
          disabled={!prevStep}
          className="px-4 py-2 border border-slate-200 hover:bg-slate-50 disabled:opacity-40 text-slate-700 text-xs font-medium rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4" />
          {prevStep ? `Previous: ${prevStep.shortLabel}` : 'Start of Workflow'}
        </button>

        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
          <button
            type="button"
            onClick={() => onMarkStepComplete(activeStep)}
            className="text-teal-700 hover:underline font-medium cursor-pointer"
          >
            {completedSteps.includes(activeStep) ? '✓ Step Completed' : 'Mark Step Complete'}
          </button>
        </div>

        <button
          type="button"
          onClick={handleNext}
          className="px-4 py-2 bg-[#0f294a] hover:bg-[#173b69] text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          {nextStep ? (
            <>
              Complete & Next: {nextStep.shortLabel}
              <ChevronRight className="w-4 h-4" />
            </>
          ) : (
            <>
              Complete & Generate Report
              <ChevronRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
