/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  StepAnswerRecord,
  StepOption,
  StudentInfo,
  WORKPLACE_CASES,
  calculateExerciseResult,
  personalizeText,
  pointsToPercentage,
} from './data/cases';
import { soundEngine } from './utils/soundEngine';
import { StartScreen } from './components/StartScreen';
import { VideoIntroModal } from './components/VideoIntroModal';
import { CaseWorkspace } from './components/CaseWorkspace';
import { CaseOverview } from './components/CaseOverview';
import { ResultScreen } from './components/ResultScreen';

type AppStage = 'start' | 'exercise' | 'overview' | 'result';

export default function App() {
  const [student, setStudent] = useState<StudentInfo>({ naam: '', klas: '' });
  const [stage, setStage] = useState<AppStage>('start');
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [currentCaseIndex, setCurrentCaseIndex] = useState(0);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isShowingCaseCompletion, setIsShowingCaseCompletion] = useState(false);
  const [answersByCase, setAnswersByCase] = useState<
    Record<number, StepAnswerRecord[]>
  >({});
  const [completedCaseIds, setCompletedCaseIds] = useState<number[]>([]);
  const [completedAt, setCompletedAt] = useState<Date | null>(null);

  const currentCase = WORKPLACE_CASES[currentCaseIndex];

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEngine.setEnabled(next);
    if (next) {
      soundEngine.unlock();
      soundEngine.playToggleOnCue();
    }
  };

  const handleStartSubmit = (info: StudentInfo) => {
    soundEngine.unlock();
    setStudent(info);
    setAnswersByCase({});
    setCompletedCaseIds([]);
    setCurrentCaseIndex(0);
    setCurrentStepIndex(0);
    setIsShowingCaseCompletion(false);
    setCompletedAt(null);
    setStage('exercise');
    setShowVideoModal(true);
  };

  const handleCloseVideoModal = () => {
    soundEngine.unlock();
    setShowVideoModal(false);
  };

  const handleSelectOption = (option: StepOption) => {
    if (!currentCase) return;
    const activeStep = currentCase.steps[currentStepIndex];
    if (!activeStep) return;

    setAnswersByCase((prev) => {
      const existingForCase = prev[currentCase.id] ?? [];
      if (existingForCase.some((item) => item.stepNumber === activeStep.stepNumber)) {
        return prev;
      }

      const record: StepAnswerRecord = {
        caseId: currentCase.id,
        stepNumber: activeStep.stepNumber,
        optionId: option.id,
        optionLabel: option.label,
        optionText: personalizeText(option.text, student.naam),
        points: option.points,
        percentage: pointsToPercentage(option.points),
        feedbackTitle: option.feedbackTitle,
        feedbackText: option.feedbackText,
        replyTime: activeStep.replyTime,
      };

      return {
        ...prev,
        [currentCase.id]: [...existingForCase, record],
      };
    });
  };

  const handleAdvanceStep = () => {
    if (!currentCase) return;
    soundEngine.cancelPending();

    if (currentStepIndex < currentCase.steps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      setCompletedCaseIds((prev) =>
        prev.includes(currentCase.id) ? prev : [...prev, currentCase.id],
      );
      setIsShowingCaseCompletion(true);
    }
  };

  const handleRetryCurrentCase = () => {
    if (!currentCase) return;
    soundEngine.unlock();
    soundEngine.cancelPending();
    setAnswersByCase((prev) => ({
      ...prev,
      [currentCase.id]: [],
    }));
    setCompletedCaseIds((prev) => prev.filter((id) => id !== currentCase.id));
    setCurrentStepIndex(0);
    setIsShowingCaseCompletion(false);
  };

  const handleProceedToNextCase = () => {
    soundEngine.unlock();
    soundEngine.cancelPending();
    const allCasesCompleted = WORKPLACE_CASES.every((c) =>
      completedCaseIds.includes(c.id),
    );

    if (allCasesCompleted) {
      setCompletedAt(new Date());
      setStage('result');
      return;
    }

    if (currentCaseIndex < WORKPLACE_CASES.length - 1) {
      const nextIndex = currentCaseIndex + 1;
      const nextCase = WORKPLACE_CASES[nextIndex];
      const nextAlreadyCompleted = completedCaseIds.includes(nextCase.id);
      setCurrentCaseIndex(nextIndex);
      setCurrentStepIndex(0);
      setIsShowingCaseCompletion(nextAlreadyCompleted);
    }
  };

  const handleOpenUnlockedCase = (targetIndex: number) => {
    soundEngine.unlock();
    soundEngine.cancelPending();
    const targetCase = WORKPLACE_CASES[targetIndex];
    if (!targetCase) return;
    const isAlreadyDone = completedCaseIds.includes(targetCase.id);
    setCurrentCaseIndex(targetIndex);
    setCurrentStepIndex(0);
    setIsShowingCaseCompletion(isAlreadyDone);
    setStage('exercise');
  };

  const handleStartOrRetryFromOverview = (targetIndex: number) => {
    soundEngine.unlock();
    soundEngine.cancelPending();
    const targetCase = WORKPLACE_CASES[targetIndex];
    if (!targetCase) return;
    const isAlreadyDone = completedCaseIds.includes(targetCase.id);
    if (isAlreadyDone) {
      setAnswersByCase((prev) => ({
        ...prev,
        [targetCase.id]: [],
      }));
      setCompletedCaseIds((prev) => prev.filter((id) => id !== targetCase.id));
    }
    setCurrentCaseIndex(targetIndex);
    setCurrentStepIndex(0);
    setIsShowingCaseCompletion(false);
    setStage('exercise');
  };

  const handleBackToOverview = () => {
    soundEngine.cancelPending();
    setStage('overview');
  };

  const handleViewFinalResultFromOverview = () => {
    soundEngine.cancelPending();
    setCompletedAt((prev) => prev ?? new Date());
    setStage('result');
  };

  const handleRetryAllCases = () => {
    soundEngine.unlock();
    soundEngine.cancelPending();
    setAnswersByCase({});
    setCompletedCaseIds([]);
    setCurrentCaseIndex(0);
    setCurrentStepIndex(0);
    setIsShowingCaseCompletion(false);
    setCompletedAt(null);
    setStage('exercise');
  };

  const handleRetrySingleCaseFromResult = (caseIndex: number) => {
    soundEngine.unlock();
    soundEngine.cancelPending();
    const targetCase = WORKPLACE_CASES[caseIndex];
    if (!targetCase) return;
    setAnswersByCase((prev) => ({
      ...prev,
      [targetCase.id]: [],
    }));
    setCompletedCaseIds((prev) => prev.filter((id) => id !== targetCase.id));
    setCurrentCaseIndex(caseIndex);
    setCurrentStepIndex(0);
    setIsShowingCaseCompletion(false);
    setStage('exercise');
  };

  const handleEditStudent = () => {
    soundEngine.cancelPending();
    setStage('start');
  };

  const resultSummary = useMemo(() => {
    const hasAnyAnswers = Object.values(answersByCase).some(
      (list) => list.length > 0,
    );
    if (!hasAnyAnswers) return null;
    return calculateExerciseResult(answersByCase);
  }, [answersByCase]);

  return (
    <div className="flex h-dvh max-h-dvh flex-col overflow-hidden bg-[#F7F8FA] text-[#0F172A]">
      {/* Quiet minimal header with accessible sound toggle */}
      <header className="z-30 shrink-0 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-12 max-w-[1160px] items-center justify-between gap-4 px-4 sm:px-6">
          <span className="font-display text-sm font-bold tracking-tight text-slate-900 sm:text-base whitespace-nowrap shrink-0">
            Communicatie op het werk
          </span>

          <div className="flex shrink-0 items-center gap-3">
            {(stage === 'exercise' || stage === 'overview') && (
              <span className="hidden text-xs text-slate-500 sm:inline whitespace-nowrap shrink-0">
                {student.naam} · Klas {student.klas}
              </span>
            )}

            <button
              type="button"
              onClick={handleToggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Geluid uitzetten' : 'Geluid aanzetten'}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
            >
              {soundEnabled ? (
                <Volume2
                  className="h-3.5 w-3.5 shrink-0 text-blue-700"
                  aria-hidden="true"
                />
              ) : (
                <VolumeX
                  className="h-3.5 w-3.5 shrink-0 text-slate-400"
                  aria-hidden="true"
                />
              )}
              <span>{soundEnabled ? 'Geluid aan' : 'Geluid uit'}</span>
            </button>

            {stage === 'result' && (
              <button
                type="button"
                onClick={handleRetryAllCases}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Opnieuw oefenen</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Single-Page Main Viewport (never scrolls the outer page) */}
      <main className="min-h-0 flex-1 overflow-hidden">
        {stage === 'start' && (
          <StartScreen
            initialStudent={student}
            onSubmit={handleStartSubmit}
          />
        )}

        {stage === 'exercise' && currentCase && (
          <CaseWorkspace
            student={student}
            currentCase={currentCase}
            currentCaseIndex={currentCaseIndex}
            currentStepIndex={currentStepIndex}
            isShowingCaseCompletion={isShowingCaseCompletion}
            isPaused={showVideoModal}
            answersByCase={answersByCase}
            completedCaseIds={completedCaseIds}
            onSelectOption={handleSelectOption}
            onAdvanceStep={handleAdvanceStep}
            onRetryCurrentCase={handleRetryCurrentCase}
            onProceedToNextCase={handleProceedToNextCase}
            onOpenUnlockedCase={handleOpenUnlockedCase}
            onBackToOverview={handleBackToOverview}
          />
        )}

        {stage === 'overview' && (
          <CaseOverview
            student={student}
            answersByCase={answersByCase}
            completedCaseIds={completedCaseIds}
            onStartOrRetryCase={handleStartOrRetryFromOverview}
            onViewFinalResult={handleViewFinalResultFromOverview}
          />
        )}

        {stage === 'result' && resultSummary && completedAt && (
          <ResultScreen
            student={student}
            result={resultSummary}
            completedAt={completedAt}
            onRetryAllCases={handleRetryAllCases}
            onRetrySingleCase={handleRetrySingleCaseFromResult}
            onOpenOverview={handleBackToOverview}
            onEditStudent={handleEditStudent}
          />
        )}
      </main>

      {/* Video Pop-up before Case 1 */}
      <VideoIntroModal
        isOpen={showVideoModal}
        studentName={student.naam}
        onContinue={handleCloseVideoModal}
      />
    </div>
  );
}
