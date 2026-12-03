import { useEffect, useRef } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Mail,
  Reply,
  XCircle,
} from 'lucide-react';
import {
  StepAnswerRecord,
  StepOption,
  StudentInfo,
  WorkplaceCase,
  buildStudentEmailAddress,
  formatPointsLabel,
  formatTotalPointsLabel,
  personalizeText,
  pointsToPercentage,
} from '../data/cases';
import { soundEngine } from '../utils/soundEngine';

interface EmailCaseViewProps {
  student: StudentInfo;
  workplaceCase: WorkplaceCase;
  currentStepIndex: number;
  answers: StepAnswerRecord[];
  isPaused: boolean;
  onSelectOption: (option: StepOption) => void;
  onAdvanceStep: () => void;
}

export function EmailCaseView({
  student,
  workplaceCase,
  currentStepIndex,
  answers,
  isPaused,
  onSelectOption,
  onAdvanceStep,
}: EmailCaseViewProps) {
  const threadScrollRef = useRef<HTMLDivElement>(null);
  const lastPlayedIncomingKeyRef = useRef<string | null>(null);

  const totalSteps = workplaceCase.steps.length;
  const currentStep = workplaceCase.steps[currentStepIndex];
  const incomingKey = `${workplaceCase.id}-${currentStep.stepNumber}`;
  const currentAnswer = answers.find(
    (item) => item.stepNumber === currentStep.stepNumber,
  );
  const isWaitingForNext = Boolean(currentAnswer);
  const isLastStep = currentStepIndex === totalSteps - 1;
  const caseRunningPoints = answers.reduce((sum, item) => sum + item.points, 0);

  const studentEmail = buildStudentEmailAddress(student.naam);
  const baseSubject = workplaceCase.emailSubject ?? workplaceCase.title;
  const emailDate = workplaceCase.emailDate ?? 'Vandaag';
  const contactEmail = workplaceCase.contactEmail ?? 'contact@bedrijf.nl';

  // Play distinct email incoming notification sound once when a new incoming email appears
  useEffect(() => {
    if (isPaused || isWaitingForNext) return;
    if (lastPlayedIncomingKeyRef.current === incomingKey) return;
    lastPlayedIncomingKeyRef.current = incomingKey;
    soundEngine.playEmailIncoming();
  }, [incomingKey, isPaused, isWaitingForNext]);

  useEffect(() => {
    const container = threadScrollRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: 'smooth',
    });
  }, [currentStepIndex, answers.length]);

  const handleChooseOption = (option: StepOption) => {
    if (isWaitingForNext) return;
    soundEngine.unlock();
    onSelectOption(option);
    soundEngine.playSentThenScore('email', option.points);
  };

  const handleAdvance = () => {
    soundEngine.unlock();
    soundEngine.cancelPending();
    onAdvanceStep();
  };

  const visibleSteps = workplaceCase.steps.slice(0, currentStepIndex + 1);

  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5 overflow-hidden">
      {/* Email Client Frame (fills available viewport height; ONLY email thread scrolls internally) */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm">
        {/* Mail App Top Bar + Subject */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-100 px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 sm:text-sm">
            <Mail className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
            <span>Postvak IN</span>
            <span className="text-slate-400" aria-hidden="true">·</span>
            <span className="truncate font-bold text-slate-900">{baseSubject}</span>
          </div>
        </div>

        {/* Internally Scrollable Full Email Thread */}
        <div
          ref={threadScrollRef}
          aria-label="E-mailgesprek"
          className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC] p-3 sm:p-4"
        >
          {visibleSteps.map((step) => {
            const stepAnswer = answers.find(
              (a) => a.stepNumber === step.stepNumber,
            );
            const incomingSubject = step.emailSubject ?? baseSubject;
            const replySubject = baseSubject.startsWith('Re:')
              ? baseSubject
              : `Re: ${baseSubject}`;

            return (
              <div key={step.stepNumber} className="space-y-2.5">
                {/* Incoming Email Card */}
                <article className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                  <header className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 px-3.5 py-2.5">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <div
                        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-slate-100 font-display text-[11px] font-bold text-slate-700"
                        aria-hidden="true"
                      >
                        {workplaceCase.contactInitials}
                      </div>
                      <div className="min-w-0 text-xs">
                        <p className="font-semibold text-slate-900">
                          Van: {workplaceCase.contactName}{' '}
                          <span className="font-normal text-slate-500">
                            &lt;{contactEmail}&gt;
                          </span>
                        </p>
                        <p className="text-slate-600">
                          Aan: {student.naam} &lt;{studentEmail}&gt; ·{' '}
                          <span className="text-slate-500">{incomingSubject}</span>
                        </p>
                      </div>
                    </div>

                    <time className="shrink-0 font-mono text-[11px] text-slate-500 tabular-nums">
                      {emailDate} · {step.incomingTime}
                    </time>
                  </header>

                  <div className="px-3.5 py-3 text-sm leading-snug text-slate-800 whitespace-pre-line">
                    {personalizeText(step.incomingText, student.naam)}
                  </div>
                </article>

                {/* Sent Student Email Reply Card */}
                {stepAnswer && (
                  <article className="overflow-hidden rounded-lg border border-blue-200 bg-white">
                    <header className="flex flex-wrap items-start justify-between gap-2 border-b border-blue-100 bg-blue-50/60 px-3.5 py-2">
                      <div className="min-w-0 text-xs">
                        <p className="font-semibold text-slate-900">
                          Van: {student.naam}{' '}
                          <span className="font-normal text-slate-500">
                            &lt;{studentEmail}&gt;
                          </span>
                        </p>
                        <p className="text-slate-600">
                          Aan: {workplaceCase.contactName} · {replySubject}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <span className="text-[11px] font-semibold text-blue-700">
                          Verzonden ·{' '}
                        </span>
                        <time className="font-mono text-[11px] text-slate-500 tabular-nums">
                          {stepAnswer.replyTime}
                        </time>
                      </div>
                    </header>

                    <div className="px-3.5 py-3 text-sm leading-snug text-slate-800 whitespace-pre-line">
                      {stepAnswer.optionText}
                    </div>
                  </article>
                )}
              </div>
            );
          })}
        </div>

        {/* Compact Reply Composer (disappears once student selects a reply) */}
        {!isWaitingForNext && (
          <div className="shrink-0 border-t border-slate-200 bg-white px-3.5 py-2.5 sm:px-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                <Reply className="h-3.5 w-3.5 shrink-0 text-blue-700" aria-hidden="true" />
                <span>Beantwoorden (kies jouw e-mailreactie):</span>
              </div>
              <span className="text-[11px] text-slate-500">
                Aan: {workplaceCase.contactName}
              </span>
            </div>

            <div
              className="grid grid-cols-1 gap-2 md:grid-cols-3"
              role="group"
              aria-label="Mogelijke e-mailreacties"
            >
              {currentStep.options.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleChooseOption(option)}
                  className="flex flex-col items-start gap-1 rounded-lg border border-slate-300 bg-slate-50/60 p-2.5 text-left transition-colors hover:border-blue-600 hover:bg-blue-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                >
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-300 bg-white font-mono text-[11px] font-semibold text-slate-700">
                    {option.label}
                  </span>
                  <span className="text-xs leading-snug text-slate-800 whitespace-pre-line">
                    {personalizeText(option.text, student.naam)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Separate Feedback Block STRICTLY OUTSIDE the email cards */}
      {isWaitingForNext && currentAnswer && (
        <div
          role="status"
          aria-live="polite"
          className={`shrink-0 rounded-xl border px-4 py-3 ${
            currentAnswer.points === 3
              ? 'border-emerald-200 bg-emerald-50/90'
              : currentAnswer.points === 1
                ? 'border-amber-200 bg-amber-50/90'
                : 'border-rose-200 bg-rose-50/90'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-start gap-2.5">
              {currentAnswer.points === 3 && (
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
              )}
              {currentAnswer.points === 1 && (
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
              )}
              {currentAnswer.points === -1 && (
                <XCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-rose-700"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {currentAnswer.feedbackTitle}
                  </h3>
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums ${
                      currentAnswer.points === 3
                        ? 'text-emerald-800'
                        : currentAnswer.points === 1
                          ? 'text-amber-800'
                          : 'text-rose-800'
                    }`}
                  >
                    {formatPointsLabel(currentAnswer.points)} (
                    {pointsToPercentage(currentAnswer.points)}%)
                  </span>
                </div>
                <p className="mt-0.5 text-xs leading-snug text-slate-700 sm:text-sm">
                  {currentAnswer.feedbackText}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <span className="hidden font-mono text-xs text-slate-600 tabular-nums sm:inline">
                Casus: {formatTotalPointsLabel(caseRunningPoints)}
              </span>
              <button
                type="button"
                onClick={handleAdvance}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
              >
                <span>{isLastStep ? 'Afronden' : 'Verder'}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
