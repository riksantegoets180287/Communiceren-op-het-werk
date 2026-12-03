import {
  ArrowRight,
  CheckCircle2,
  Lock,
  Mail,
  MessageSquare,
  RotateCcw,
} from 'lucide-react';
import {
  StepAnswerRecord,
  StudentInfo,
  WORKPLACE_CASES,
  calculateCaseSummary,
  formatTotalPointsLabel,
} from '../data/cases';

interface CaseOverviewProps {
  student: StudentInfo;
  answersByCase: Record<number, StepAnswerRecord[]>;
  completedCaseIds: number[];
  onStartOrRetryCase: (caseIndex: number) => void;
  onViewFinalResult: () => void;
}

export function CaseOverview({
  student,
  answersByCase,
  completedCaseIds,
  onStartOrRetryCase,
  onViewFinalResult,
}: CaseOverviewProps) {
  const allCompleted = WORKPLACE_CASES.every((c) =>
    completedCaseIds.includes(c.id),
  );
  const highestCompletedIndex = WORKPLACE_CASES.reduce(
    (maxIdx, item, idx) =>
      completedCaseIds.includes(item.id) ? Math.max(maxIdx, idx) : maxIdx,
    -1,
  );
  const totalPoints = Object.values(answersByCase)
    .flat()
    .reduce((sum, item) => sum + item.points, 0);

  return (
    <div className="mx-auto flex h-full max-w-[1160px] flex-col overflow-hidden px-4 py-4 sm:px-6 sm:py-5">
      {/* Header row */}
      <div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {student.naam} · Klas {student.klas} · {completedCaseIds.length} van{' '}
            {WORKPLACE_CASES.length} casussen afgerond
          </p>
          <h1 className="mt-0.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Casusoverzicht
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
            Totaal: {formatTotalPointsLabel(totalPoints)}
          </span>
          {allCompleted && (
            <button
              type="button"
              onClick={onViewFinalResult}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
            >
              <span>Bekijk mijn eindresultaat</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* 6-case grid fitting on one page (internal scroll only if needed on tiny mobile) */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3 lg:content-start">
        {WORKPLACE_CASES.map((item, idx) => {
          const isCompleted = completedCaseIds.includes(item.id);
          const isUnlocked =
            isCompleted || idx <= highestCompletedIndex + 1;
          const itemAnswers = answersByCase[item.id] ?? [];
          const summary = isCompleted
            ? calculateCaseSummary(item, itemAnswers)
            : null;

          return (
            <article
              key={item.id}
              className={`flex flex-col justify-between rounded-xl border p-4 ${
                isUnlocked
                  ? 'border-slate-200 bg-white'
                  : 'border-slate-200/70 bg-slate-50/70 opacity-75'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    {item.channel === 'whatsapp' ? (
                      <MessageSquare
                        className="h-3.5 w-3.5 text-[#0F5C52] shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <Mail
                        className="h-3.5 w-3.5 text-blue-700 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span>
                      Casus {item.id} ·{' '}
                      {item.channel === 'whatsapp' ? 'Chat (10)' : 'E-mail (3)'}
                    </span>
                  </span>

                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Klaar</span>
                    </span>
                  ) : !isUnlocked ? (
                    <Lock className="h-3.5 w-3.5 text-slate-400" aria-label="Vergrendeld" />
                  ) : null}
                </div>

                <h2 className="mt-2 text-sm font-bold text-slate-900 sm:text-base">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs leading-snug text-slate-600 line-clamp-2">
                  {item.introNote}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                {summary ? (
                  <span className="font-mono text-xs font-semibold text-slate-800 tabular-nums">
                    {summary.totalPoints}/{summary.maxPoints} pt ·{' '}
                    {summary.roundedPercentage}%
                  </span>
                ) : (
                  <span className="text-xs text-slate-500">
                    {isUnlocked ? 'Klaar om te starten' : 'Rond vorige casus af'}
                  </span>
                )}

                {isUnlocked && (
                  <button
                    type="button"
                    onClick={() => onStartOrRetryCase(idx)}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      isCompleted
                        ? 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                        : 'bg-blue-700 text-white hover:bg-blue-800'
                    }`}
                  >
                    {isCompleted ? (
                      <>
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Opnieuw</span>
                      </>
                    ) : (
                      <>
                        <span>Starten</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </>
                    )}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
