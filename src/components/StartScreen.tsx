import React, { useRef, useState } from 'react';
import { ArrowRight, AlertCircle, MessageSquare } from 'lucide-react';
import { StudentInfo } from '../data/cases';

interface StartScreenProps {
  initialStudent: StudentInfo;
  onSubmit: (student: StudentInfo) => void;
}

const HERO_IMAGE_SRC =
  '/src/assets/images/workplace_communication_hero_1795605967251.jpg';

export function StartScreen({ initialStudent, onSubmit }: StartScreenProps) {
  const [naam, setNaam] = useState(initialStudent.naam);
  const [klas, setKlas] = useState(initialStudent.klas);
  const [touched, setTouched] = useState<{ naam: boolean; klas: boolean }>({
    naam: false,
    klas: false,
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  const naamInputRef = useRef<HTMLInputElement>(null);
  const klasInputRef = useRef<HTMLInputElement>(null);

  const naamValid = naam.trim().length > 0;
  const klasValid = klas.trim().length > 0;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setTouched({ naam: true, klas: true });

    if (!naamValid && !klasValid) {
      setFormError('Vul eerst zowel je naam als je klas in om te beginnen.');
      naamInputRef.current?.focus();
      return;
    }

    if (!naamValid) {
      setFormError('Vul eerst je naam in om te beginnen.');
      naamInputRef.current?.focus();
      return;
    }

    if (!klasValid) {
      setFormError('Vul eerst je klas in om te beginnen.');
      klasInputRef.current?.focus();
      return;
    }

    setFormError(null);
    onSubmit({
      naam: naam.trim(),
      klas: klas.trim(),
    });
  };

  return (
    <div className="mx-auto flex h-full max-w-[1160px] flex-col justify-between gap-4 overflow-hidden px-4 py-4 sm:px-6 sm:py-5">
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-5 overflow-hidden lg:grid-cols-12 lg:items-stretch">
        {/* Left column: Intro + Student Form */}
        <section className="flex min-h-0 flex-col justify-between overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-6">
          <div>
            <p className="text-xs font-medium text-blue-700 sm:text-sm">
              Praktijkoefening · Formeel en informeel taalgebruik
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Communicatie op het werk
            </h1>
            <p className="mt-2.5 max-w-[54ch] text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              Oefen met zes herkenbare werksituaties via chat en e-mail. Kies per
              bericht de beste reactie, krijg direct feedback en download na afloop je
              resultaat als PDF.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="student-naam"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Naam <span className="text-rose-700" aria-hidden="true">*</span>
                </label>
                <input
                  ref={naamInputRef}
                  id="student-naam"
                  name="naam"
                  type="text"
                  autoComplete="name"
                  required
                  value={naam}
                  onChange={(e) => {
                    setNaam(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  onBlur={() => setTouched((prev) => ({ ...prev, naam: true }))}
                  placeholder="Bijvoorbeeld: Sara de Jong"
                  aria-invalid={touched.naam && !naamValid}
                  aria-describedby={
                    touched.naam && !naamValid ? 'student-naam-error' : undefined
                  }
                  className={`mt-1 block min-h-[42px] w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-700/20 sm:text-base ${
                    touched.naam && !naamValid
                      ? 'border-rose-400 bg-rose-50/40 focus:border-rose-600'
                      : 'border-slate-300 bg-white focus:border-blue-700'
                  }`}
                />
                {touched.naam && !naamValid && (
                  <p
                    id="student-naam-error"
                    className="mt-1 flex items-center gap-1.5 text-xs font-medium text-rose-700"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Vul je naam in.</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="student-klas"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Klas <span className="text-rose-700" aria-hidden="true">*</span>
                </label>
                <input
                  ref={klasInputRef}
                  id="student-klas"
                  name="klas"
                  type="text"
                  required
                  value={klas}
                  onChange={(e) => {
                    setKlas(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  onBlur={() => setTouched((prev) => ({ ...prev, klas: true }))}
                  placeholder="Bijvoorbeeld: MBO-2B"
                  aria-invalid={touched.klas && !klasValid}
                  aria-describedby={
                    touched.klas && !klasValid ? 'student-klas-error' : undefined
                  }
                  className={`mt-1 block min-h-[42px] w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-700/20 sm:text-base ${
                    touched.klas && !klasValid
                      ? 'border-rose-400 bg-rose-50/40 focus:border-rose-600'
                      : 'border-slate-300 bg-white focus:border-blue-700'
                  }`}
                />
                {touched.klas && !klasValid && (
                  <p
                    id="student-klas-error"
                    className="mt-1 flex items-center gap-1.5 text-xs font-medium text-rose-700"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Vul je klas in.</span>
                  </p>
                )}
              </div>

              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 sm:text-sm"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="pt-1">
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 sm:w-auto whitespace-nowrap shrink-0"
                >
                  <span>Start de oefening</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>

          <p className="mt-4 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-500">
            Je naam en klas worden niet opgeslagen in een database en alleen lokaal
            gebruikt voor je resultaat en PDF.
          </p>
        </section>

        {/* Right column: Editorial Workplace Illustration */}
        <aside className="hidden min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-6 lg:flex">
          <div className="relative min-h-0 flex-1 bg-slate-100">
            {!imageFailed ? (
              <img
                src={HERO_IMAGE_SRC}
                alt="Twee collega's in een rustig en professioneel gesprek op een lichte werkplek"
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-blue-50/60 to-slate-100 p-6 text-center">
                <MessageSquare className="h-10 w-10 text-blue-700/70" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold text-slate-800">
                  Communicatie op het werk
                </p>
              </div>
            )}
          </div>
          <div className="shrink-0 border-t border-slate-200 bg-white px-5 py-3.5">
            <p className="text-sm font-semibold text-slate-900">
              Eerst een korte uitlegvideo bekijken?
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
              Na het invullen van je naam en klas kun je een kort filmpje bekijken over
              formeel en informeel taalgebruik, of meteen met casus 1 beginnen.
            </p>
          </div>
        </aside>
      </div>

      {/* Compact full-width 4-column summary strip */}
      <section
        aria-label="Overzicht van de oefening"
        className="hidden shrink-0 grid-cols-2 divide-x divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid lg:grid-cols-4"
      >
        <div className="px-4 py-3">
          <p className="text-[11px] font-medium text-slate-500">Omvang</p>
          <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
            6 praktijkcasussen
          </p>
          <p className="text-[11px] text-slate-600">
            4 chatgesprekken (10) en 2 e-mails (3)
          </p>
        </div>
        <div className="px-4 py-3">
          <p className="text-[11px] font-medium text-slate-500">Puntentelling</p>
          <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
            -1 · 1 · 3 punten
          </p>
          <p className="text-[11px] text-slate-600">
            Directe feedback na elk antwoord
          </p>
        </div>
        <div className="px-4 py-3">
          <p className="text-[11px] font-medium text-slate-500">Beoordelingsgrens</p>
          <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
            80% voor voldoende
          </p>
          <p className="text-[11px] text-slate-600">
            -1 pt = 0% · 1 pt = 79% · 3 pt = 100%
          </p>
        </div>
        <div className="px-4 py-3">
          <p className="text-[11px] font-medium text-slate-500">Afronding</p>
          <p className="mt-0.5 text-sm font-semibold text-slate-900">
            Direct als PDF
          </p>
          <p className="text-[11px] text-slate-600">
            Met naam, klas, score per casus en uitslag
          </p>
        </div>
      </section>
    </div>
  );
}
