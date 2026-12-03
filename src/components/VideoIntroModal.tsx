import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ExternalLink,
  Play,
  SkipForward,
  Video,
  AlertTriangle,
} from 'lucide-react';
import { YOUTUBE_EMBED_URL, YOUTUBE_WATCH_URL } from '../data/cases';

interface VideoIntroModalProps {
  isOpen: boolean;
  studentName: string;
  isRevisit?: boolean;
  onContinue: () => void;
}

const VIDEO_PREVIEW_SRC =
  '/src/assets/images/video_formal_informal_preview_1795605964672.jpg';

export function VideoIntroModal({
  isOpen,
  studentName,
  isRevisit = false,
  onContinue,
}: VideoIntroModalProps) {
  const [showPlayer, setShowPlayer] = useState(false);
  const [embedFailed, setEmbedFailed] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setShowPlayer(false);
      setEmbedFailed(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onContinue();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onContinue]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
    >
      <div className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="shrink-0 border-b border-slate-200 px-5 py-4 sm:px-6">
          <p className="text-xs font-medium text-blue-700">
            Voorbereiding · Formeel en informeel taalgebruik
          </p>
          <h2
            id="video-modal-title"
            className="mt-1 text-lg font-bold tracking-tight text-slate-900 sm:text-xl"
          >
            {isRevisit
              ? 'Uitlegfilmpje over formeel en informeel taalgebruik'
              : `Welkom ${studentName}, bekijk eventueel eerst het filmpje`}
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
            In dit korte filmpje krijg je uitleg over het verschil tussen formeel en
            informeel taalgebruik op het werk. Je kunt het filmpje eerst bekijken of
            direct overslaan om met de casussen te starten.
          </p>
        </div>

        {/* Media area */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          {!showPlayer && !embedFailed && (
            <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-slate-100 aspect-video">
              {!previewFailed ? (
                <img
                  src={VIDEO_PREVIEW_SRC}
                  alt="Illustratie bij het uitlegfilmpje over formeel en informeel taalgebruik"
                  referrerPolicy="no-referrer"
                  onError={() => setPreviewFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 p-6 text-center">
                  <Video className="h-10 w-10 text-blue-700" aria-hidden="true" />
                  <p className="mt-2 text-sm font-medium text-slate-800">
                    Uitlegfilmpje: Formeel en informeel taalgebruik
                  </p>
                </div>
              )}

              {/* Subtle scrim with clear manual play affordance (never autoplays) */}
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-slate-950/75 via-slate-900/35 to-slate-900/15 p-6 text-center">
                <button
                  type="button"
                  onClick={() => setShowPlayer(true)}
                  className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-white text-blue-700 shadow-md transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
                  aria-label="Bekijk het filmpje"
                >
                  <Play className="ml-0.5 h-6 w-6 fill-current" aria-hidden="true" />
                </button>
                <p className="mt-3 text-sm font-semibold text-white">
                  Formeel en informeel taalgebruik
                </p>
                <p className="mt-1 text-xs text-slate-200">
                  Klik op “Bekijk het filmpje” om de YouTube-speler te openen
                </p>
              </div>
            </div>
          )}

          {showPlayer && !embedFailed && (
            <div>
              <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-slate-950 aspect-video">
                <iframe
                  src={YOUTUBE_EMBED_URL}
                  title="Uitlegfilmpje over formeel en informeel taalgebruik"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  onError={() => setEmbedFailed(true)}
                  className="h-full w-full border-0"
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <span>
                  Start het filmpje zelf met de afspeelknop in de video.
                </span>
                <button
                  type="button"
                  onClick={() => setEmbedFailed(true)}
                  className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-800 whitespace-nowrap shrink-0"
                >
                  Laadt de video niet?
                </button>
              </div>
            </div>
          )}

          {embedFailed && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-5">
              <div className="flex items-start gap-3">
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    De video kan hier niet direct worden ingesloten
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">
                    Geen probleem: je kunt het filmpje over formeel en informeel taalgebruik
                    in een nieuw tabblad openen op YouTube, of de video overslaan en direct
                    met de oefening starten.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          {!showPlayer && !embedFailed && (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowPlayer(true)}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                >
                  <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Bekijk het filmpje</span>
                </button>
                <button
                  type="button"
                  onClick={onContinue}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                >
                  <SkipForward className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Overslaan</span>
                </button>
              </div>
              <a
                href={YOUTUBE_WATCH_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Open in nieuw tabblad</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </>
          )}

          {showPlayer && !embedFailed && (
            <>
              <a
                href={YOUTUBE_WATCH_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
              >
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Open in nieuw tabblad</span>
              </a>
              <button
                type="button"
                onClick={onContinue}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
              >
                <span>Verder naar de oefening</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </>
          )}

          {embedFailed && (
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={YOUTUBE_WATCH_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Open filmpje in nieuw tabblad</span>
                </a>
                <button
                  type="button"
                  onClick={onContinue}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                >
                  <SkipForward className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Overslaan</span>
                </button>
              </div>
              <button
                type="button"
                onClick={onContinue}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
              >
                <span>Verder naar de oefening</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
