import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  LayoutGrid,
  RotateCcw,
} from 'lucide-react';
import {
  CaseResultSummary,
  formatPointsLabel,
  formatTotalPointsLabel,
} from '../data/cases';

interface CaseCompletionCardProps {
  summary: CaseResultSummary;
  isLastCase: boolean;
  allCasesCompleted: boolean;
  onRetryCase: () => void;
  onNextCase: () => void;
  onBackToOverview: () => void;
}

export function CaseCompletionCard({
  summary,
  isLastCase,
  allCasesCompleted,
  onRetryCase,
  onNextCase,
  onBackToOverview,
}: CaseCompletionCardProps) {
  const channelLabel =
    summary.channel === 'whatsapp' ? 'Chatgesprek' : 'E-mailgesprek';

  return (
    <section
      aria-label={`Afronding casus ${summary.caseId}`}
      className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      {/* Header */}
      <div className="shrink-0">
        <p className="text-xs font-medium text-blue-700">
          Casus {summary.caseId} afgerond · {channelLabel}
        </p>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          {summary.caseTitle}
        </h1>
      </div>

      {/* Score Summary Block */}
      <div
        className={`mt-4 shrink-0 rounded-xl border p-4 sm:p-5 ${
          summary.isPassed
            ? 'border-emerald-200 bg-emerald-50/70'
            : 'border-amber-200 bg-amber-50/70'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              {summary.isPassed ? (
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
              ) : (
                <AlertCircle
                  className="h-5 w-5 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
              )}
              <span
                className={`text-sm font-bold sm:text-base ${
                  summary.isPassed ? 'text-emerald-800' : 'text-amber-800'
                }`}
              >
                {summary.isPassed
                  ? 'Goed resultaat voor deze casus'
                  : 'Casus afgerond'}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
              {summary.positiveFeedback}
            </p>
          </div>

          <div className="flex shrink-0 items-baseline gap-5">
            <div>
              <p className="text-[11px] font-medium text-slate-600">Score</p>
              <p className="font-mono text-xl font-bold text-slate-900 tabular-nums sm:text-2xl">
                {formatTotalPointsLabel(summary.totalPoints)}
              </p>
              <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                max. {summary.maxPoints}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-600">Percentage</p>
              <p className="font-mono text-xl font-bold text-slate-900 tabular-nums sm:text-2xl">
                {summary.roundedPercentage}%
              </p>
              <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                {summary.answerCount} antwoorden
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Internally scrollable answer breakdown */}
      <div className="mt-4 flex min-h-0 flex-1 flex-col overflow-hidden">
        <h2 className="shrink-0 text-xs font-semibold text-slate-900 sm:text-sm">
          Overzicht van jouw antwoorden
        </h2>
        <div className="mt-2 min-h-0 flex-1 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200">
          {summary.answers.map((item) => (
            <div
              key={item.stepNumber}
              className="flex items-center justify-between gap-3 px-3.5 py-2 text-xs sm:text-sm"
            >
              <div className="min-w-0 truncate">
                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {summary.channel === 'whatsapp' ? 'Bericht' : 'Reactie'}{' '}
                  {item.stepNumber}
                </span>
                <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                <span className="text-slate-700">{item.feedbackTitle}</span>
              </div>
              <div className="flex shrink-0 items-center gap-2.5 font-mono text-xs tabular-nums">
                <span
                  className={`font-semibold ${
                    item.points === 3
                      ? 'text-emerald-700'
                      : item.points === 1
                        ? 'text-amber-700'
                        : 'text-rose-700'
                  }`}
                >
                  {formatPointsLabel(item.points)}
                </span>
                <span className="w-9 text-right text-slate-500">
                  {item.percentage}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons: Opnieuw oefenen, Terug naar het casusoverzicht, and Volgende casus / Eindresultaat */}
      <div className="mt-4 flex shrink-0 flex-wrap items-center gap-2.5 border-t border-slate-200 pt-4">
        <button
          type="button"
          onClick={onRetryCase}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Opnieuw oefenen</span>
        </button>

        <button
          type="button"
          onClick={onBackToOverview}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
        >
          <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Terug naar het casusoverzicht</span>
        </button>

        {(!isLastCase || allCasesCompleted) && (
          <button
            type="button"
            onClick={onNextCase}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
          >
            <span>
              {allCasesCompleted
                ? 'Bekijk mijn eindresultaat'
                : 'Volgende casus'}
            </span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}
