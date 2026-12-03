import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileCheck2,
  LayoutGrid,
  Mail,
  MessageSquare,
  RotateCcw,
  UserPen,
} from 'lucide-react';
import {
  ExerciseResultSummary,
  PASS_THRESHOLD_PERCENTAGE,
  StudentInfo,
  formatDutchDate,
  formatTotalPointsLabel,
} from '../data/cases';
import { generateResultPdf } from '../utils/pdfExport';

interface ResultScreenProps {
  student: StudentInfo;
  result: ExerciseResultSummary;
  completedAt: Date;
  onRetryAllCases: () => void;
  onRetrySingleCase: (caseIndex: number) => void;
  onOpenOverview: () => void;
  onEditStudent: () => void;
}

export function ResultScreen({
  student,
  result,
  completedAt,
  onRetryAllCases,
  onRetrySingleCase,
  onOpenOverview,
  onEditStudent,
}: ResultScreenProps) {
  const [downloadStatus, setDownloadStatus] = useState<{
    type: 'idle' | 'success' | 'error';
    message?: string;
  }>({ type: 'idle' });

  const hasValidStudentInfo =
    student.naam.trim().length > 0 && student.klas.trim().length > 0;
  const formattedDate = formatDutchDate(completedAt);

  const handleDownloadPdf = () => {
    const response = generateResultPdf(student, result, completedAt);
    if (response.ok) {
      setDownloadStatus({
        type: 'success',
        message: `Je resultaat is gedownload als ${response.fileName}.`,
      });
    } else {
      setDownloadStatus({
        type: 'error',
        message:
          response.error ??
          'Het maken van de PDF is niet gelukt. Controleer of je naam en klas zijn ingevuld.',
      });
    }
  };

  return (
    <div className="mx-auto flex h-full max-w-[1160px] flex-col gap-4 overflow-hidden px-4 py-4 sm:px-6 sm:py-5">
      {/* Compact Header */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs text-slate-600 sm:text-sm">
            <span className="font-semibold text-slate-900">{student.naam}</span>
            <span className="mx-2 text-slate-400" aria-hidden="true">·</span>
            <span>Klas {student.klas}</span>
            <span className="mx-2 text-slate-400" aria-hidden="true">·</span>
            <span>Afgerond op {formattedDate}</span>
          </p>
          <h1 className="mt-0.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Eindresultaat communicatie op het werk
          </h1>
        </div>

        <button
          type="button"
          onClick={onEditStudent}
          className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 sm:text-sm whitespace-nowrap shrink-0"
        >
          <UserPen className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Naam of klas wijzigen</span>
        </button>
      </div>

      {/* Main Outcome Banner */}
      <section
        aria-label="Samenvatting van je uitslag"
        className={`shrink-0 rounded-xl border p-4 sm:p-5 ${
          result.isPassed
            ? 'border-emerald-200 bg-emerald-50/60'
            : 'border-amber-200 bg-amber-50/60'
        }`}
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-2">
              {result.isPassed ? (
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
                className={`text-base font-bold ${
                  result.isPassed ? 'text-emerald-800' : 'text-amber-800'
                }`}
              >
                {result.verdictLabel}
              </span>
              <span className="text-xs text-slate-500" aria-hidden="true">·</span>
              <span className="text-xs text-slate-600">
                Grens: {PASS_THRESHOLD_PERCENTAGE}%
              </span>
            </div>

            <p className="mt-1.5 text-sm leading-snug text-slate-800">
              {result.friendlyExplanation}
            </p>
            <p className="mt-1 text-xs leading-snug text-slate-600">
              {result.pdfFeedback}
            </p>

            {/* Threshold bar */}
            <div className="mt-3 max-w-md">
              <div className="relative h-2 w-full rounded-full bg-white/90 ring-1 ring-slate-200">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    result.isPassed ? 'bg-emerald-600' : 'bg-amber-600'
                  }`}
                  style={{
                    width: `${Math.min(100, Math.max(0, result.roundedPercentage))}%`,
                  }}
                />
                <div
                  className="absolute -top-0.5 bottom-[-2px] w-0.5 bg-slate-800"
                  style={{ left: `${PASS_THRESHOLD_PERCENTAGE}%` }}
                  aria-hidden="true"
                />
              </div>
              <div className="relative mt-1 h-3.5 font-mono text-[10px] text-slate-500 tabular-nums">
                <span className="absolute left-0">0%</span>
                <span
                  className="absolute -translate-x-1/2 font-semibold text-slate-800"
                  style={{ left: `${PASS_THRESHOLD_PERCENTAGE}%` }}
                >
                  80%
                </span>
                <span className="absolute right-0">100%</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-slate-200/80 pt-3 lg:col-span-5 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
            <div>
              <p className="text-xs font-medium text-slate-600">Eindpercentage</p>
              <p className="mt-0.5 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-4xl">
                {result.roundedPercentage}%
              </p>
              <p className="text-[11px] text-slate-600 tabular-nums">
                Gemiddelde ({result.totalAnswers} antwoorden)
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-600">Totaalscore</p>
              <p className="mt-0.5 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
                {formatTotalPointsLabel(result.totalPoints)}
              </p>
              <p className="font-mono text-[11px] text-slate-600 tabular-nums">
                Maximaal {result.maxPoints} punten
              </p>
            </div>
          </div>
        </div>

        {/* Actions row */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-slate-200/80 pt-3.5">
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={!hasValidStudentInfo}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Download mijn resultaat als PDF</span>
          </button>

          <button
            type="button"
            onClick={onRetryAllCases}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Casussen opnieuw oefenen</span>
          </button>

          <button
            type="button"
            onClick={onOpenOverview}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
          >
            <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Terug naar het casusoverzicht</span>
          </button>

          {downloadStatus.type !== 'idle' && (
            <div
              role="status"
              aria-live="polite"
              className={`ml-auto flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs ${
                downloadStatus.type === 'success'
                  ? 'border-blue-200 bg-white text-slate-800'
                  : 'border-rose-200 bg-rose-50 text-rose-800'
              }`}
            >
              {downloadStatus.type === 'success' ? (
                <FileCheck2 className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
              )}
              <span>{downloadStatus.message}</span>
            </div>
          )}
        </div>
      </section>

      {/* Per-Case Breakdown Table (internally scrollable if screen is short) */}
      <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex shrink-0 flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 px-5 py-3">
          <h2 className="text-sm font-bold text-slate-900 sm:text-base">
            Score per casus
          </h2>
          <p className="font-mono text-[11px] text-slate-500 tabular-nums">
            -1 pt = 0% · 1 pt = 79% · 3 pt = 100%
          </p>
        </div>

        <div className="min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead className="sticky top-0 z-10 bg-slate-50">
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th scope="col" className="px-5 py-2.5">
                  Casus
                </th>
                <th scope="col" className="px-3 py-2.5 whitespace-nowrap">
                  Vorm
                </th>
                <th scope="col" className="px-3 py-2.5 text-right whitespace-nowrap">
                  Punten
                </th>
                <th scope="col" className="px-3 py-2.5 text-right whitespace-nowrap">
                  Percentage
                </th>
                <th scope="col" className="px-5 py-2.5 text-right whitespace-nowrap">
                  Oefenen
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.caseSummaries.map((item, idx) => (
                <tr key={item.caseId} className="align-middle">
                  <td className="px-5 py-2.5 font-medium text-slate-900">
                    {item.caseId}. {item.caseTitle}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      {item.channel === 'whatsapp' ? (
                        <MessageSquare
                          className="h-3.5 w-3.5 shrink-0 text-[#0F5C52]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Mail
                          className="h-3.5 w-3.5 shrink-0 text-blue-700"
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        {item.channel === 'whatsapp'
                          ? `Chat (${item.answerCount})`
                          : `E-mail (${item.answerCount})`}
                      </span>
                    </span>
                  </td>
                  <td
                    className={`px-3 py-2.5 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                      item.isPassed
                        ? 'text-emerald-700'
                        : item.rawPercentage >= 60
                          ? 'text-amber-700'
                          : 'text-rose-700'
                    }`}
                  >
                    {item.totalPoints} / {item.maxPoints} pt
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono font-medium text-slate-900 tabular-nums whitespace-nowrap">
                    {item.roundedPercentage}%
                  </td>
                  <td className="px-5 py-2.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onRetrySingleCase(idx)}
                      className="text-xs font-semibold text-blue-700 hover:text-blue-800 hover:underline underline-offset-2"
                    >
                      Opnieuw doen
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-200 bg-slate-50 font-semibold text-slate-900">
                <td colSpan={2} className="px-5 py-2.5">
                  Eindresultaat ({result.verdictLabel})
                </td>
                <td className="px-3 py-2.5 text-right font-mono tabular-nums whitespace-nowrap">
                  {result.totalPoints} / {result.maxPoints} pt
                </td>
                <td className="px-3 py-2.5 text-right font-mono tabular-nums whitespace-nowrap">
                  {result.roundedPercentage}%
                </td>
                <td className="px-5 py-2.5" />
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}
