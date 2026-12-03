import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCheck,
  CheckCircle2,
  Send,
  XCircle,
} from 'lucide-react';
import {
  StepAnswerRecord,
  StepOption,
  StudentInfo,
  WorkplaceCase,
  formatPointsLabel,
  formatTotalPointsLabel,
  personalizeText,
  pointsToPercentage,
} from '../data/cases';
import { soundEngine } from '../utils/soundEngine';

interface WhatsAppCaseViewProps {
  student: StudentInfo;
  workplaceCase: WorkplaceCase;
  currentStepIndex: number;
  answers: StepAnswerRecord[];
  isPaused: boolean;
  onSelectOption: (option: StepOption) => void;
  onAdvanceStep: () => void;
}

const TYPING_DURATION_MS = 1250;

export function WhatsAppCaseView({
  student,
  workplaceCase,
  currentStepIndex,
  answers,
  isPaused,
  onSelectOption,
  onAdvanceStep,
}: WhatsAppCaseViewProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [revealedStepKey, setRevealedStepKey] = useState<string | null>(null);

  const totalSteps = workplaceCase.steps.length;
  const currentStep = workplaceCase.steps[currentStepIndex];
  const stepKey = `${workplaceCase.id}-${currentStep.stepNumber}`;
  const currentAnswer = answers.find(
    (item) => item.stepNumber === currentStep.stepNumber,
  );

  const isCurrentStepRevealed =
    Boolean(currentAnswer) || revealedStepKey === stepKey;
  const isTyping = !isPaused && !isCurrentStepRevealed;
  const isWaitingForNext = Boolean(currentAnswer);
  const isLastStep = currentStepIndex === totalSteps - 1;
  const caseRunningPoints = answers.reduce((sum, item) => sum + item.points, 0);

  // Trigger short typing indicator before each incoming message from boss/colleague
  useEffect(() => {
    if (isPaused || isCurrentStepRevealed) return;

    const timer = window.setTimeout(() => {
      setRevealedStepKey(stepKey);
      soundEngine.playWhatsAppIncoming();
    }, TYPING_DURATION_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isPaused, isCurrentStepRevealed, stepKey]);

  // Smoothly scroll to newest message or typing indicator
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: 'smooth',
    });
  }, [currentStepIndex, answers.length, isTyping, isCurrentStepRevealed]);

  const handleChooseOption = (option: StepOption) => {
    if (isWaitingForNext || isTyping || !isCurrentStepRevealed) return;
    soundEngine.unlock();
    onSelectOption(option);
    soundEngine.playSentThenScore('whatsapp', option.points);
  };

  const handleAdvance = () => {
    soundEngine.unlock();
    soundEngine.cancelPending();
    onAdvanceStep();
  };

  // Show all previous steps; include current step only once revealed (after typing finishes)
  const visibleSteps = isCurrentStepRevealed
    ? workplaceCase.steps.slice(0, currentStepIndex + 1)
    : workplaceCase.steps.slice(0, currentStepIndex);

  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5 overflow-hidden">
      {/* Messaging App Frame (fills remaining height; ONLY messages scroll internally) */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-300 bg-[#EFEAE2] shadow-sm">
        {/* Chat Top Bar */}
        <div className="flex shrink-0 items-center justify-between gap-3 bg-[#0F5C52] px-4 py-2.5 text-white">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 font-display text-xs font-bold text-white ring-1 ring-white/25"
              aria-hidden="true"
            >
              {workplaceCase.contactInitials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-tight text-white">
                {workplaceCase.contactName}
              </p>
              <p className="truncate text-[11px] leading-tight text-emerald-100/90">
                {isTyping ? 'aan het typen…' : workplaceCase.contactRole}
              </p>
            </div>
          </div>
        </div>

        {/* Internally Scrollable Chat History */}
        <div
          ref={scrollContainerRef}
          aria-label="Chatgesprek"
          className="min-h-0 flex-1 overflow-y-auto px-3 py-3 sm:px-4"
          style={{
            backgroundImage:
              'radial-gradient(rgba(15, 23, 42, 0.055) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        >
          <div className="mb-3 flex justify-center">
            <span className="rounded-md bg-white/85 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 shadow-[0_1px_1px_rgba(15,23,42,0.06)]">
              Vandaag
            </span>
          </div>

          <div className="space-y-2.5">
            {visibleSteps.map((step) => {
              const stepAnswer = answers.find(
                (a) => a.stepNumber === step.stepNumber,
              );

              return (
                <div key={step.stepNumber} className="space-y-2">
                  {/* Incoming message on left */}
                  <div className="flex justify-start">
                    <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-slate-200/70 bg-white px-3 py-2 text-slate-900 shadow-[0_1px_1px_rgba(15,23,42,0.07)] sm:max-w-[78%]">
                      <p className="text-[11px] font-semibold text-[#0F5C52]">
                        {workplaceCase.contactName}
                      </p>
                      <p className="mt-0.5 text-sm leading-snug text-slate-800">
                        {personalizeText(step.incomingText, student.naam)}
                      </p>
                      <div className="mt-0.5 flex justify-end">
                        <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                          {step.incomingTime}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Outgoing student bubble on right */}
                  {stepAnswer && (
                    <div className="flex justify-end">
                      <div className="max-w-[88%] rounded-2xl rounded-tr-sm border border-emerald-200/80 bg-[#DCF8C6] px-3 py-2 text-slate-900 shadow-[0_1px_1px_rgba(15,23,42,0.07)] sm:max-w-[78%]">
                        <p className="text-sm leading-snug text-slate-900">
                          {stepAnswer.optionText}
                        </p>
                        <div className="mt-0.5 flex items-center justify-end gap-1">
                          <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                            {stepAnswer.replyTime}
                          </span>
                          <CheckCheck
                            className="h-3.5 w-3.5 text-sky-600"
                            aria-label="Verzonden en gelezen"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Typing Indicator Bubble (only when boss/colleague is composing a message) */}
            {isTyping && (
              <div className="flex justify-start" role="status" aria-live="polite">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-slate-200/70 bg-white px-3.5 py-2.5 text-slate-600 shadow-[0_1px_1px_rgba(15,23,42,0.07)]">
                  <span className="text-xs font-medium text-slate-600">
                    {workplaceCase.contactName} is aan het typen
                  </span>
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    <span
                      className="typing-dot h-1.5 w-1.5 rounded-full bg-slate-400"
                      style={{ animationDelay: '0ms' }}
                    />
                    <span
                      className="typing-dot h-1.5 w-1.5 rounded-full bg-slate-400"
                      style={{ animationDelay: '160ms' }}
                    />
                    <span
                      className="typing-dot h-1.5 w-1.5 rounded-full bg-slate-400"
                      style={{ animationDelay: '320ms' }}
                    />
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Compact Choice Suggestions above input bar (only shown once incoming message has arrived and before student answers) */}
        {isCurrentStepRevealed && !isWaitingForNext && (
          <div className="shrink-0 border-t border-slate-300/80 bg-[#F7F5F0] px-3 py-2.5 sm:px-4">
            <p className="mb-1.5 text-[11px] font-semibold text-slate-700">
              Kies jouw antwoord:
            </p>
            <div className="space-y-1.5" role="group" aria-label="Antwoordkeuzes">
              {currentStep.options.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleChooseOption(option)}
                  className="flex min-h-[38px] w-full items-start gap-2.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-left transition-colors hover:border-[#0F5C52] hover:bg-emerald-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C52]"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-slate-100 font-mono text-[11px] font-semibold text-slate-700">
                    {option.label}
                  </span>
                  <span className="flex-1 text-xs leading-snug text-slate-800 sm:text-sm">
                    {personalizeText(option.text, student.naam)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Phone Input Bar */}
        <div className="flex shrink-0 items-center gap-2 border-t border-slate-200 bg-[#F0F2F5] px-3 py-2 sm:px-4">
          <div className="flex-1 truncate rounded-full border border-slate-300/90 bg-white px-3.5 py-1.5 text-xs text-slate-500">
            {isTyping
              ? `${workplaceCase.contactName} is aan het typen…`
              : isWaitingForNext
                ? 'Bericht verzonden · bekijk de feedback hieronder'
                : 'Kies hierboven een antwoord om te versturen...'}
          </div>
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0F5C52]/85 text-white"
            aria-hidden="true"
          >
            <Send className="h-3.5 w-3.5" />
          </div>
        </div>
      </div>

      {/* Separate Feedback Block STRICTLY OUTSIDE chat bubbles */}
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
                  <h2 className="text-sm font-semibold text-slate-900">
                    {currentAnswer.feedbackTitle}
                  </h2>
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
