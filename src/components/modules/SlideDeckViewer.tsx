import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Globe,
  Minimize2,
} from 'lucide-react';
import type { FontScaleKey } from '../../utils/viewerState';

export interface PresentationSlide {
  id: string;
  title: string;
  content: ReactNode;
  preview?: string;
}

export interface SlideTypographyScale {
  coverTitle: string;
  subtitle: string;
  slideHeading: string;
  body: string;
  cardTitle: string;
  cardBody: string;
  small: string;
  statValue: string;
  tableCell: string;
}

export const SLIDE_TYPE_SCALES: Record<FontScaleKey, SlideTypographyScale> = {
  sm: {
    coverTitle: 'text-2xl sm:text-3xl',
    subtitle: 'text-xs sm:text-sm',
    slideHeading: 'text-lg sm:text-xl',
    body: 'text-xs sm:text-[0.875rem] leading-relaxed',
    cardTitle: 'text-xs sm:text-sm',
    cardBody: 'text-xs sm:text-[0.8125rem] leading-relaxed',
    small: 'text-[11px] sm:text-xs',
    statValue: 'text-lg sm:text-xl',
    tableCell: 'text-xs',
  },
  md: {
    coverTitle: 'text-3xl sm:text-[2.25rem] lg:text-[2.65rem]',
    subtitle: 'text-sm sm:text-base',
    slideHeading: 'text-lg sm:text-[1.4rem]',
    body: 'text-sm sm:text-[0.96rem] leading-relaxed',
    cardTitle: 'text-sm sm:text-[0.96rem]',
    cardBody: 'text-xs sm:text-sm leading-relaxed',
    small: 'text-xs sm:text-[0.8125rem]',
    statValue: 'text-xl sm:text-2xl',
    tableCell: 'text-xs sm:text-sm',
  },
  lg: {
    coverTitle: 'text-3xl sm:text-[2.55rem] lg:text-[2.9rem]',
    subtitle: 'text-base sm:text-lg',
    slideHeading: 'text-xl sm:text-[1.6rem]',
    body: 'text-base sm:text-[1.06rem] leading-relaxed',
    cardTitle: 'text-base sm:text-lg',
    cardBody: 'text-sm sm:text-[0.94rem] leading-relaxed',
    small: 'text-xs sm:text-sm',
    statValue: 'text-2xl sm:text-[1.6rem]',
    tableCell: 'text-sm sm:text-[0.94rem]',
  },
  xl: {
    coverTitle: 'text-4xl sm:text-[2.85rem] lg:text-[3.15rem]',
    subtitle: 'text-lg sm:text-xl',
    slideHeading: 'text-2xl sm:text-[1.8rem]',
    body: 'text-lg sm:text-[1.15rem] leading-relaxed',
    cardTitle: 'text-lg sm:text-xl',
    cardBody: 'text-base sm:text-[1.02rem] leading-relaxed',
    small: 'text-sm',
    statValue: 'text-2xl sm:text-3xl',
    tableCell: 'text-base',
  },
};

interface SlideDeckViewerProps {
  /** Unique deck identifier (e.g. subItem.id); changing this resets to Slide 1 */
  deckId: string;
  sessionNumber: string;
  subItemCode: string;
  subItemTitle: string;
  deckTopicTitle: string;
  slides: PresentationSlide[];
  selectedLanguage: string;
  onSelectLanguage?: (code: string) => void;
  /** Incrementing trigger from workspace header "Slide Show" button */
  slideshowTrigger?: number;
}

/** Computes compact pagination items (e.g. [0, 1, 2, 'ellipsis', 14]) for Slide Show footer */
function getSlideShowPagination(
  current: number,
  total: number
): Array<number | 'ellipsis-left' | 'ellipsis-right'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i);
  }
  if (current <= 2) {
    return [0, 1, 2, 'ellipsis-right', total - 1];
  }
  if (current >= total - 3) {
    return [0, 'ellipsis-left', total - 3, total - 2, total - 1];
  }
  return [0, 'ellipsis-left', current - 1, current, current + 1, 'ellipsis-right', total - 1];
}

export function SlideDeckViewer({
  deckId,
  sessionNumber,
  subItemCode,
  subItemTitle,
  deckTopicTitle,
  slides,
  selectedLanguage,
  onSelectLanguage,
  slideshowTrigger = 0,
}: SlideDeckViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSlideshow, setIsSlideshow] = useState(false);

  const readerScrollRef = useRef<HTMLDivElement | null>(null);
  const slideBodyRef = useRef<HTMLDivElement | null>(null);
  const enteredNativeFullscreenRef = useRef(false);
  const prevTriggerRef = useRef(slideshowTrigger);
  const swipeLockRef = useRef(0);

  // Reset to Note 1 when switching decks (NOT when toggling EN / मराठी)
  useEffect(() => {
    setCurrentIndex(0);
  }, [deckId]);

  const enterSlideshow = useCallback(() => {
    setIsSlideshow(true);
    try {
      const el = document.documentElement;
      if (el.requestFullscreen && !document.fullscreenElement) {
        const res = el.requestFullscreen();
        if (res && typeof res.then === 'function') {
          res
            .then(() => {
              enteredNativeFullscreenRef.current = true;
            })
            .catch(() => {
              enteredNativeFullscreenRef.current = false;
            });
        }
      }
    } catch {
      enteredNativeFullscreenRef.current = false;
    }
  }, []);

  const exitSlideshow = useCallback(() => {
    setIsSlideshow(false);
    enteredNativeFullscreenRef.current = false;
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } catch {
      // Ignore fullscreen exit errors
    }
  }, []);

  useEffect(() => {
    if (slideshowTrigger > prevTriggerRef.current) {
      prevTriggerRef.current = slideshowTrigger;
      enterSlideshow();
    } else {
      prevTriggerRef.current = slideshowTrigger;
    }
  }, [slideshowTrigger, enterSlideshow]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && enteredNativeFullscreenRef.current) {
        enteredNativeFullscreenRef.current = false;
        setIsSlideshow(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    return () => {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, []);

  const totalSlides = slides.length;
  const safeIndex = Math.min(Math.max(currentIndex, 0), Math.max(totalSlides - 1, 0));
  const currentSlide = slides[safeIndex];
  const isFirstSlide = safeIndex === 0;
  const isLastSlide = safeIndex === totalSlides - 1;
  const isMarathi = selectedLanguage === 'mr';
  const paddedSlideNumber = String(safeIndex + 1).padStart(2, '0');

  const slideshowPageItems = useMemo(
    () => getSlideShowPagination(safeIndex, totalSlides),
    [safeIndex, totalSlides]
  );

  useEffect(() => {
    if (readerScrollRef.current) readerScrollRef.current.scrollTop = 0;
    if (slideBodyRef.current) slideBodyRef.current.scrollTop = 0;
  }, [safeIndex, deckId, isSlideshow]);

  // Keyboard navigation: Left/Right arrows, PageUp/PageDown, Space (in slideshow), Home/End, F, Esc
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === 'Escape' && isSlideshow) {
        event.preventDefault();
        exitSlideshow();
      } else if (event.key === 'f' || event.key === 'F') {
        event.preventDefault();
        if (isSlideshow) exitSlideshow();
        else enterSlideshow();
      } else if (
        event.key === 'ArrowRight' ||
        event.key === 'PageDown' ||
        (isSlideshow && event.key === ' ')
      ) {
        event.preventDefault();
        setCurrentIndex((prev) => Math.min(prev + 1, totalSlides - 1));
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault();
        setCurrentIndex((prev) => Math.max(prev - 1, 0));
      } else if (event.key === 'Home') {
        event.preventDefault();
        setCurrentIndex(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        setCurrentIndex(totalSlides - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [totalSlides, isSlideshow, enterSlideshow, exitSlideshow]);

  const handleWheelSwipe = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (Math.abs(e.deltaX) < 38 || Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.4) {
        return;
      }
      const now = Date.now();
      if (now - swipeLockRef.current < 420) return;
      swipeLockRef.current = now;
      if (e.deltaX > 0) {
        setCurrentIndex((prev) => Math.min(prev + 1, totalSlides - 1));
      } else {
        setCurrentIndex((prev) => Math.max(prev - 1, 0));
      }
    },
    [totalSlides]
  );

  if (!currentSlide) return null;

  // ===================== OPTIONAL FULL-SCREEN SLIDE SHOW MODE =====================
  if (isSlideshow) {
    return (
      <div
        data-testid="ppt-slide-deck"
        data-slide-index={safeIndex + 1}
        data-slide-total={totalSlides}
        data-slideshow="true"
        onWheel={handleWheelSwipe}
        className="fixed inset-0 z-50 bg-[#F2F5FA] flex flex-col px-4 sm:px-6 lg:px-8 py-3 sm:py-4"
        lang={isMarathi ? 'mr' : 'en'}
      >
        <header className="no-print shrink-0 h-[44px] flex items-center justify-between gap-3 mb-2.5 select-none">
          <div className="flex items-center gap-2.5 min-w-0">
            <BookOpen className="w-4.5 h-4.5 text-[#0969E8] shrink-0" strokeWidth={2} aria-hidden="true" />
            <span className="font-display font-bold text-sm sm:text-base text-[#0B2342] whitespace-nowrap">
              {deckTopicTitle}
            </span>
            <span className="text-slate-300" aria-hidden="true">/</span>
            <span className="text-xs sm:text-sm font-medium text-slate-600 truncate">
              {subItemTitle}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span
              data-testid="slideshow-counter"
              className="text-xs font-mono font-medium text-slate-600 tabular-nums whitespace-nowrap"
            >
              {safeIndex + 1} / {totalSlides}
            </span>

            {onSelectLanguage && (
              <button
                type="button"
                onClick={() => onSelectLanguage(isMarathi ? 'en' : 'mr')}
                aria-label={isMarathi ? 'Switch language to English' : 'Switch language to Marathi'}
                className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-white border border-black/10 text-xs font-semibold text-[#0B2342] mac-hover transition-colors cursor-pointer whitespace-nowrap"
              >
                <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                <span>{isMarathi ? 'EN' : 'मराठी'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={exitSlideshow}
              data-testid="exit-slideshow-btn"
              title="Exit Slide Show (Esc)"
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#0B2342] hover:bg-[#13325C] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Minimize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Exit</span>
            </button>
          </div>
        </header>

        <section
          aria-roledescription="slide"
          aria-label={`Slide ${safeIndex + 1} of ${totalSlides}: ${currentSlide.title}`}
          className="relative flex-1 min-h-0 w-full bg-[#FFF8F0] rounded-2xl border border-[#EAE0D5] flex flex-col overflow-hidden shadow-[0_14px_40px_rgba(10,34,66,0.1)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-[#BCE3C9]/65"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-16 w-44 h-44 rounded-full bg-[#F7BA89]/70"
          />
          <div
            ref={slideBodyRef}
            data-testid="slide-body"
            className="relative flex-1 min-h-0 overflow-y-auto mac-scroll px-6 sm:px-10 lg:px-14 pt-7 pb-4 flex flex-col"
          >
            <div
              key={currentSlide.id}
              className="my-auto w-full max-w-[1200px] mx-auto lg:[zoom:1.1] xl:[zoom:1.16] mac-stage-in"
            >
              {currentSlide.content}
            </div>
          </div>

          <div className="relative z-10 shrink-0 px-6 sm:px-10 lg:px-14 pb-3.5 select-none">
            <div className="border-t border-[#D6CCC0] pt-2.5 flex items-center justify-between text-xs font-medium text-[#0B2342]/75">
              <span>Disha Computers</span>
              <span data-testid="slide-number-badge" className="font-mono tabular-nums font-semibold text-[#0B2342]">
                {paddedSlideNumber}
              </span>
            </div>
          </div>
        </section>

        <div className="no-print shrink-0 pt-3 flex items-center justify-between gap-3 select-none">
          <button
            type="button"
            onClick={() => setCurrentIndex((prev) => Math.max(prev - 1, 0))}
            disabled={isFirstSlide}
            data-testid="prev-slide-btn"
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-white border border-black/10 text-xs font-semibold text-[#0B2342] mac-hover disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <nav aria-label="Slide pagination" className="flex items-center gap-1.5">
            {slideshowPageItems.map((item) => {
              if (typeof item !== 'number') {
                return (
                  <span key={item} className="px-1 text-slate-400 font-semibold" aria-hidden="true">
                    …
                  </span>
                );
              }
              const isActive = item === safeIndex;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCurrentIndex(item)}
                  aria-label={`Go to Slide ${item + 1}: ${slides[item]?.title ?? ''}`}
                  aria-current={isActive ? 'step' : undefined}
                  className={`w-8 h-8 rounded-full text-xs font-mono font-semibold tabular-nums inline-flex items-center justify-center transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#0969E8] text-white'
                      : 'bg-white border border-black/10 text-[#0B2342] hover:border-[#0969E8]/60 hover:text-[#0969E8]'
                  }`}
                >
                  {item + 1}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setCurrentIndex((prev) => Math.min(prev + 1, totalSlides - 1))}
            disabled={isLastSlide}
            data-testid="next-slide-btn"
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#0969E8] hover:bg-[#0758c4] text-white text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>Next</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  // ===================== CLEAN SINGLE-CANVAS STUDY NOTES READER =====================
  return (
    <div
      data-testid="ppt-slide-deck"
      data-slide-index={safeIndex + 1}
      data-slide-total={totalSlides}
      data-slideshow="false"
      onWheel={handleWheelSwipe}
      className="h-full w-full flex flex-col bg-white overflow-hidden mac-print-expand"
      lang={isMarathi ? 'mr' : 'en'}
    >
      <section
        aria-roledescription="note"
        aria-label={`Note ${safeIndex + 1} of ${totalSlides}: ${currentSlide.title}`}
        className="flex-1 min-h-0 flex flex-col bg-white mac-print-expand"
      >
        <div
          ref={readerScrollRef}
          data-testid="slide-body"
          className="flex-1 min-h-0 overflow-y-auto mac-scroll px-5 sm:px-8 lg:px-12 py-6 sm:py-8 mac-print-expand"
        >
          <article
            key={currentSlide.id}
            className="w-full max-w-[920px] mx-auto mac-reader-measure mac-stage-in"
          >
            <header className="mb-5 pb-4 mac-pane-border-b flex flex-wrap items-baseline justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-400 tracking-wide">
                  {sessionNumber} · {subItemCode} · {deckTopicTitle}
                </p>
                <h2
                  lang={isMarathi ? 'mr' : 'en'}
                  className="font-display font-bold text-lg sm:text-[22px] text-[#0B2342] tracking-[-0.015em] leading-snug mt-0.5"
                >
                  {currentSlide.title}
                </h2>
              </div>
              <span
                data-testid="slide-number-badge"
                className="font-mono text-[11px] font-medium text-slate-400 tabular-nums shrink-0"
              >
                {paddedSlideNumber} / {String(totalSlides).padStart(2, '0')}
              </span>
            </header>

            <div className="rounded-2xl bg-[#FFFDF9] border border-black/[0.06] p-5 sm:p-7">
              {currentSlide.content}
            </div>
          </article>
        </div>

        {/* Clean single navigation footer inside the note canvas */}
        <footer className="no-print shrink-0 h-[52px] px-5 sm:px-8 lg:px-12 mac-pane-border-t bg-white/95 flex items-center justify-between gap-3 select-none">
          <button
            type="button"
            onClick={() => setCurrentIndex((prev) => Math.max(prev - 1, 0))}
            disabled={isFirstSlide}
            data-testid="prev-slide-btn"
            className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg text-xs font-semibold text-[#0B2342] mac-hover disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isMarathi ? 'मागील' : 'Previous'}</span>
          </button>

          <span
            data-testid="slide-counter"
            className="text-xs font-mono font-medium text-slate-500 tabular-nums whitespace-nowrap"
          >
            {isMarathi
              ? `पान ${safeIndex + 1} / ${totalSlides}`
              : `Note ${safeIndex + 1} of ${totalSlides}`}
          </span>

          <button
            type="button"
            onClick={() => setCurrentIndex((prev) => Math.min(prev + 1, totalSlides - 1))}
            disabled={isLastSlide}
            data-testid="next-slide-btn"
            className="inline-flex items-center gap-1.5 h-8 px-4 rounded-lg bg-[#0969E8] hover:bg-[#0758c4] text-white text-xs font-semibold disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{isMarathi ? 'पुढील' : 'Next'}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </footer>
      </section>
    </div>
  );
}
