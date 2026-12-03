import { Lock, Mail, MessageSquare } from 'lucide-react';
import {
  StepAnswerRecord,
  StepOption,
  StudentInfo,
  WORKPLACE_CASES,
  WorkplaceCase,
  calculateCaseSummary,
  formatTotalPointsLabel,
} from '../data/cases';
import { WhatsAppCaseView } from './WhatsAppCaseView';
import { EmailCaseView } from './EmailCaseView';
import { CaseCompletionCard } from './CaseCompletionCard';

interface CaseWorkspaceProps {
  student: StudentInfo;
  currentCase: WorkplaceCase;
  currentCaseIndex: number;
  currentStepIndex: number;
  isShowingCaseCompletion: boolean;
  isPaused: boolean;
  answersByCase: Record<number, StepAnswerRecord[]>;
  completedCaseIds: number[];
  onSelectOption: (option: StepOption) => void;
  onAdvanceStep: () => void;
  onRetryCurrentCase: () => void;
  onProceedToNextCase: () => void;
  onOpenUnlockedCase: (caseIndex: number) => void;
  onBackToOverview: () => void;
}

export function CaseWorkspace({
  student,
  currentCase,
  currentCaseIndex,
  currentStepIndex,
  isShowingCaseCompletion,
  isPaused,
  answersByCase,
  completedCaseIds,
  onSelectOption,
  onAdvanceStep,
  onRetryCurrentCase,
  onProceedToNextCase,
  onOpenUnlockedCase,
  onBackToOverview,
}: CaseWorkspaceProps) {
  const currentCaseAnswers = answersByCase[currentCase.id] ?? [];
  const totalCases = WORKPLACE_CASES.length;
  const isLastCase = currentCaseIndex === totalCases - 1;

  const overallRunningPoints = Object.values(answersByCase)
    .flat()
    .reduce((sum, item) => sum + item.points, 0);

  const allCasesCompleted = WORKPLACE_CASES.every((c) =>
    completedCaseIds.includes(c.id),
  );

  const currentCaseSummary = isShowingCaseCompletion
    ? calculateCaseSummary(currentCase, currentCaseAnswers)
    : null;

  const canNavigateToCase = (targetCaseId: number, targetIndex: number): boolean => {
    if (!isShowingCaseCompletion) return false;
    if (targetIndex === currentCaseIndex) return false;
    const highestCompletedIndex = WORKPLACE_CASES.reduce(
      (maxIdx, item, idx) =>
        completedCaseIds.includes(item.id) ? Math.max(maxIdx, idx) : maxIdx,
      -1,
    );
    return (
      completedCaseIds.includes(targetCaseId) ||
      targetIndex === highestCompletedIndex + 1
    );
  };

  return (
    <div className="mx-auto flex h-full max-w-[1160px] flex-col overflow-hidden px-3 py-3 sm:px-6 sm:py-4">
      {/* Main single-page grid (fills exact remaining height) */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-5 overflow-hidden lg:grid-cols-12">
        {/* Main Interactive Conversation Stage (8 cols) */}
        <div className="flex h-full min-h-0 flex-col overflow-hidden lg:col-span-8">
          {isShowingCaseCompletion && currentCaseSummary ? (
            <CaseCompletionCard
              summary={currentCaseSummary}
              isLastCase={isLastCase}
              allCasesCompleted={allCasesCompleted}
              onRetryCase={onRetryCurrentCase}
              onNextCase={onProceedToNextCase}
              onBackToOverview={onBackToOverview}
            />
          ) : currentCase.channel === 'whatsapp' ? (
            <WhatsAppCaseView
              key={currentCase.id}
              student={student}
              workplaceCase={currentCase}
              currentStepIndex={currentStepIndex}
              answers={currentCaseAnswers}
              isPaused={isPaused}
              onSelectOption={onSelectOption}
              onAdvanceStep={onAdvanceStep}
            />
          ) : (
            <EmailCaseView
              key={currentCase.id}
              student={student}
              workplaceCase={currentCase}
              currentStepIndex={currentStepIndex}
              answers={currentCaseAnswers}
              isPaused={isPaused}
              onSelectOption={onSelectOption}
              onAdvanceStep={onAdvanceStep}
            />
          )}
        </div>

        {/* Right Side Case List & Tips (desktop only so mobile keeps 100% space for conversation) */}
        <aside className="hidden min-h-0 flex-col gap-3 overflow-hidden lg:col-span-4 lg:flex">
          <div className="shrink-0 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                Alle zes casussen
              </h2>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {formatTotalPointsLabel(overallRunningPoints)}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {isShowingCaseCompletion
                ? 'Open de volgende casus of bekijk een afgeronde casus opnieuw.'
                : 'Rond eerst de huidige casus af om verder te gaan.'}
            </p>

            <ol className="mt-3 divide-y divide-slate-100">
              {WORKPLACE_CASES.map((item, idx) => {
                const isActive = idx === currentCaseIndex;
                const isCompleted = completedCaseIds.includes(item.id);
                const itemAnswers = answersByCase[item.id] ?? [];
                const itemPoints = itemAnswers.reduce((sum, a) => sum + a.points, 0);
                const clickable = canNavigateToCase(item.id, idx);

                const rowContent = (
                  <>
                    <div className="flex min-w-0 items-center gap-2">
                      {item.channel === 'whatsapp' ? (
                        <MessageSquare
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isActive
                              ? 'text-[#0F5C52]'
                              : isCompleted
                                ? 'text-slate-600'
                                : 'text-slate-300'
                          }`}
                          aria-hidden="true"
                        />
                      ) : (
                        <Mail
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isActive
                              ? 'text-blue-700'
                              : isCompleted
                                ? 'text-slate-600'
                                : 'text-slate-300'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                      <p
                        className={`truncate text-xs sm:text-[13px] ${
                          isActive
                            ? 'font-semibold text-blue-700'
                            : isCompleted
                              ? 'font-medium text-slate-800'
                              : 'text-slate-400'
                        }`}
                      >
                        {item.id}. {item.shortTitle}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      {isCompleted ? (
                        <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                          {formatTotalPointsLabel(itemPoints)}
                        </span>
                      ) : isActive ? (
                        <span className="text-xs font-medium text-blue-700">
                          Bezig
                        </span>
                      ) : (
                        <Lock
                          className="h-3.5 w-3.5 text-slate-300"
                          aria-label="Vergrendeld tot vorige casus is afgerond"
                        />
                      )}
                    </div>
                  </>
                );

                return (
                  <li key={item.id} className="py-1.5 first:pt-0 last:pb-0">
                    {clickable ? (
                      <button
                        type="button"
                        onClick={() => onOpenUnlockedCase(idx)}
                        className="flex w-full items-center justify-between gap-2 rounded py-0.5 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                      >
                        {rowContent}
                      </button>
                    ) : (
                      <div className="flex items-center justify-between gap-2 py-0.5">
                        {rowContent}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Tips voor dit gesprek
            </h2>
            <ul className="mt-2 space-y-2 text-xs leading-relaxed text-slate-600">
              {currentCase.id === 6 ? (
                <>
                  <li>
                    <span className="font-semibold text-slate-800">
                      Persoonlijke gegevens:
                    </span>{' '}
                    Een telefoonnummer of herkenbare foto is informatie over iemand en deel je niet zomaar.
                  </li>
                  <li>
                    <span className="font-semibold text-slate-800">
                      Veilige werkwijze:
                    </span>{' '}
                    Controleer altijd eerst wat in deze situatie veilig en gepast is.
                  </li>
                  <li>
                    <span className="font-semibold text-slate-800">
                      Vriendelijk helpen:
                    </span>{' '}
                    Denk mee met je collega, bijvoorbeeld door de werkapp voor te stellen.
                  </li>
                </>
              ) : currentCase.channel === 'whatsapp' ? (
                <>
                  <li>
                    <span className="font-semibold text-slate-800">
                      Duidelijk en beleefd:
                    </span>{' '}
                    Ook via een berichtenapp schrijf je nette, volledige zinnen.
                  </li>
                  <li>
                    <span className="font-semibold text-slate-800">
                      Geen afkortingen:
                    </span>{' '}
                    Vermijd straattaal, emoji’s en afkortingen zoals “yo”, “isg”, “yw” en “thx”.
                  </li>
                  <li>
                    <span className="font-semibold text-slate-800">
                      Netjes afsluiten:
                    </span>{' '}
                    Sluit af met een kort bedankje of een duidelijke afspraak.
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <span className="font-semibold text-slate-800">
                      Nette aanhef:
                    </span>{' '}
                    Begin een e-mail aan een klant of leverancier met “Beste mevrouw/meneer”.
                  </li>
                  <li>
                    <span className="font-semibold text-slate-800">
                      Kort en duidelijk:
                    </span>{' '}
                    Gebruik eenvoudige zinnen en beantwoord alle vragen concreet.
                  </li>
                  <li>
                    <span className="font-semibold text-slate-800">
                      Nette afsluiting:
                    </span>{' '}
                    Sluit af met “Met vriendelijke groet” en je naam.
                  </li>
                </>
              )}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
