import { useCallback, useEffect, useRef, useState, type ReactNode, type WheelEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Lightbulb,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';

export type QuizHeaderMode = 'practice' | 'test';

export function formatQuizTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function useQuizTestTimer(running: boolean) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const resetTimer = useCallback(() => setElapsedSeconds(0), []);
  return { elapsedSeconds, resetTimer };
}

export interface MacQuizDotItem {
  id: string;
  label: number;
  status: 'unanswered' | 'correct' | 'incorrect';
  isCurrent: boolean;
  onSelect: () => void;
}

interface MacQuizShellProps {
  title: string;
  subtitle?: string;
  score: number;
  attempted: number;
  total: number;
  mode?: QuizHeaderMode;
  onModeChange?: (mode: QuizHeaderMode) => void;
  testSubmitted?: boolean;
  testElapsedSeconds?: number;
  onSubmitTest?: () => void;
  onRetakeTest?: () => void;
  testScorecard?: ReactNode;
  controlsSlot?: ReactNode;
  navigatorItems?: MacQuizDotItem[];
  showDrawer: boolean;
  drawer?: ReactNode;
  onSwipePrev?: () => void;
  onSwipeNext?: () => void;
  children: ReactNode;
}

export function useQuizKeyboardNav({
  enabled = true,
  onSelectNumber,
  onEnter,
  onPrev,
  onNext,
  onReset,
}: {
  enabled?: boolean;
  onSelectNumber?: (indexZeroBased: number) => void;
  onEnter?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onReset?: () => void;
}) {
  useEffect(() => {
    if (!enabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key >= '1' && e.key <= '4' && onSelectNumber) {
        e.preventDefault();
        onSelectNumber(Number(e.key) - 1);
      } else if (e.key === 'Enter' && onEnter) {
        // Avoid double-triggering when a button is explicitly focused
        if (target && target.tagName === 'BUTTON') return;
        e.preventDefault();
        onEnter();
      } else if (e.key === 'ArrowLeft' && onPrev) {
        e.preventDefault();
        onPrev();
      } else if (e.key === 'ArrowRight' && onNext) {
        e.preventDefault();
        onNext();
      } else if ((e.key === 'r' || e.key === 'R') && onReset) {
        e.preventDefault();
        onReset();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, onSelectNumber, onEnter, onPrev, onNext, onReset]);
}

export function useHorizontalSwipe(onPrev?: () => void, onNext?: () => void) {
  const lockRef = useRef(0);
  return useCallback(
    (e: WheelEvent<HTMLDivElement>) => {
      if (Math.abs(e.deltaX) < 42 || Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.4) return;
      const now = Date.now();
      if (now - lockRef.current < 420) return;
      lockRef.current = now;
      if (e.deltaX > 0) onNext?.();
      else onPrev?.();
    },
    [onPrev, onNext]
  );
}

export function MacQuizShell({
  title,
  score,
  attempted,
  total,
  mode = 'practice',
  testSubmitted = false,
  testElapsedSeconds = 0,
  onSubmitTest,
  onRetakeTest,
  testScorecard,
  controlsSlot,
  showDrawer,
  drawer,
  onSwipePrev,
  onSwipeNext,
  children,
}: MacQuizShellProps) {
  const handleWheel = useHorizontalSwipe(onSwipePrev, onSwipeNext);
  const accuracy =
    mode === 'test' && testSubmitted
      ? total > 0
        ? Math.round((score / total) * 100)
        : 0
      : attempted > 0
        ? Math.round((score / attempted) * 100)
        : null;

  return (
    <div
      onWheel={handleWheel}
      className={`mx-auto w-full transition-[max-width] duration-200 space-y-3 ${
        showDrawer ? 'max-w-[1140px]' : 'max-w-[820px]'
      }`}
    >
      {/* Compact single-row quiz header (mode toggle lives in top WorkspaceHeader beside language) */}
      <div className="space-y-1.5 pb-2.5 mac-pane-border-b">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <h2 className="font-display font-bold text-[#0B2342] text-[15px] sm:text-[16px] tracking-[-0.01em] leading-none whitespace-nowrap">
              {title}
            </h2>
            {controlsSlot && (
              <>
                <span className="h-3.5 w-px bg-black/10 shrink-0 hidden sm:inline-block" aria-hidden="true" />
                <div className="shrink-0">{controlsSlot}</div>
              </>
            )}
          </div>

          <div className="flex items-center gap-2.5 text-[11.5px] font-mono tabular-nums shrink-0 whitespace-nowrap">
            {mode === 'test' ? (
              <>
                <span className="inline-flex items-center gap-1 font-bold text-amber-800">
                  <Clock className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                  <span>{formatQuizTimer(testElapsedSeconds)}</span>
                </span>
                <span className="h-3 w-px bg-black/10" aria-hidden="true" />
                {!testSubmitted ? (
                  <>
                    <div className="flex items-baseline gap-1">
                      <span className="text-slate-400 font-sans text-[11px] font-medium">Answered</span>
                      <span className="font-semibold text-[#0B2342]">
                        {attempted}/{total}
                      </span>
                    </div>
                    {onSubmitTest && (
                      <button
                        type="button"
                        onClick={onSubmitTest}
                        disabled={attempted === 0}
                        className="h-7 px-2.5 rounded-[7px] bg-amber-600 hover:bg-amber-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-sans text-[11px] font-bold transition-colors cursor-pointer"
                      >
                        Submit Test
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <div className="flex items-baseline gap-1">
                      <span className="text-slate-400 font-sans text-[11px] font-medium">Score</span>
                      <span className="font-bold text-emerald-700">
                        {score}/{total}
                      </span>
                      {accuracy !== null && (
                        <span className="text-[10.5px] text-slate-400">({accuracy}%)</span>
                      )}
                    </div>
                    {onRetakeTest && (
                      <button
                        type="button"
                        onClick={onRetakeTest}
                        className="h-7 px-2.5 rounded-[7px] border border-black/10 bg-white hover:bg-slate-50 text-[#0B2342] font-sans text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        <span>Retake</span>
                      </button>
                    )}
                  </>
                )}
              </>
            ) : (
              <>
                <div className="flex items-baseline gap-1">
                  <span className="text-slate-400 font-sans text-[11px] font-medium">Score</span>
                  <span className="font-bold text-emerald-700">
                    {score}/{attempted}
                  </span>
                  {accuracy !== null && (
                    <span className="text-[10.5px] text-slate-400">({accuracy}%)</span>
                  )}
                </div>
                <span className="h-3 w-px bg-black/10" aria-hidden="true" />
                <div className="flex items-baseline gap-1">
                  <span className="text-slate-400 font-sans text-[11px] font-medium">Progress</span>
                  <span className="font-semibold text-[#0B2342]">
                    {attempted}/{total}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {mode === 'test' && !testSubmitted && (
          <p className="text-[11px] text-slate-500 pt-0.5">
            Answers stay hidden until you click <strong>Submit Test</strong>.
          </p>
        )}
      </div>

      {/* Optional Test Result Summary Card */}
      {mode === 'test' && testSubmitted && testScorecard}

      {/* Main Split Stage: Centered question card, expanding beside Explanation Drawer on check */}
      <div
        className={`grid gap-4 items-start ${
          showDrawer ? 'grid-cols-1 lg:grid-cols-[minmax(0,1.18fr)_minmax(310px,0.82fr)]' : 'grid-cols-1'
        }`}
      >
        <div className="mac-elevated-card rounded-[16px] p-5 sm:p-6 space-y-4 min-w-0">
          {children}
        </div>

        {showDrawer && drawer && (
          <aside
            aria-label="Answer explanation"
            className="mac-elevated-card rounded-[16px] p-5 sm:p-6 mac-drawer-in lg:sticky lg:top-0 min-w-0"
          >
            {drawer}
          </aside>
        )}
      </div>
    </div>
  );
}

interface MacTestScorecardProps {
  correct: number;
  attempted: number;
  total: number;
  elapsedSeconds: number;
  onRetake: () => void;
  onSwitchToPractice: () => void;
}

export function MacTestScorecard({
  correct,
  attempted,
  total,
  elapsedSeconds,
  onRetake,
  onSwitchToPractice,
}: MacTestScorecardProps) {
  const wrong = Math.max(0, attempted - correct);
  const unanswered = Math.max(0, total - attempted);
  const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
  const passed = percent >= 60;

  return (
    <div
      className={`rounded-[14px] border p-4 flex flex-wrap items-center justify-between gap-4 ${
        passed
          ? 'bg-emerald-50/80 border-emerald-200'
          : 'bg-rose-50/80 border-rose-200'
      }`}
    >
      <div className="flex items-center gap-3">
        {passed ? (
          <Trophy className="w-7 h-7 text-emerald-600 shrink-0" aria-hidden="true" />
        ) : (
          <XCircle className="w-7 h-7 text-rose-600 shrink-0" aria-hidden="true" />
        )}
        <div>
          <div
            className={`text-[10.5px] font-mono font-bold uppercase tracking-[0.06em] ${
              passed ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            {passed ? 'PASSED' : 'NEEDS REVIEW'} · PASS MARK 60%
          </div>
          <div className="text-[15px] font-display font-extrabold text-[#0B2342] tabular-nums">
            {correct} / {total} ({percent}%) · Time {formatQuizTimer(elapsedSeconds)}
          </div>
          <div className="text-[11.5px] text-slate-600 font-mono tabular-nums mt-0.5">
            Correct {correct} · Wrong {wrong} · Unanswered {unanswered}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onSwitchToPractice}
          className="h-8 px-3 rounded-[8px] border border-black/10 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0B2342] cursor-pointer"
        >
          Practice Mode
        </button>
        <button
          type="button"
          onClick={onRetake}
          className="h-8 px-3.5 rounded-[8px] bg-[#0969E8] hover:bg-[#0758c4] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Retake Test</span>
        </button>
      </div>
    </div>
  );
}

interface MacExplanationDrawerProps {
  isCorrect: boolean;
  verdictTitle: string;
  explanation: string;
  takeaway?: string;
  isMarathi?: boolean;
  bodyClassName?: string;
  hideRetry?: boolean;
  onRetry: () => void;
  onNext?: () => void;
  hasNext?: boolean;
}

export function MacExplanationDrawer({
  isCorrect,
  verdictTitle,
  explanation,
  takeaway,
  isMarathi = false,
  bodyClassName = 'text-[13.5px]',
  hideRetry = false,
  onRetry,
  onNext,
  hasNext = false,
}: MacExplanationDrawerProps) {
  return (
    <div className="space-y-4">
      {/* Verdict header (icon + clear text label, never color-only) */}
      <div className="flex items-start gap-2.5 pb-3.5 mac-pane-border-b">
        {isCorrect ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
        ) : (
          <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
        )}
        <div className="min-w-0">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
            {isMarathi ? 'स्पष्टीकरण' : 'Explanation'}
          </p>
          <p
            className={`text-[14px] font-display font-bold leading-snug mt-0.5 ${
              isCorrect ? 'text-emerald-800' : 'text-rose-800'
            }`}
          >
            {verdictTitle}
          </p>
        </div>
      </div>

      {/* Explanation copy */}
      <p
        lang={isMarathi ? 'mr' : 'en'}
        className={`text-[#102A4C] leading-relaxed ${bodyClassName}`}
      >
        {explanation}
      </p>

      {/* Key takeaway */}
      {takeaway && (
        <div className="pt-3.5 mac-pane-border-t flex items-start gap-2.5">
          <Lightbulb className="w-4 h-4 text-[#0969E8] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#0969E8]">
              {isMarathi ? 'मुख्य मुद्दा' : 'Key Takeaway'}
            </p>
            <p lang={isMarathi ? 'mr' : 'en'} className="text-[12.5px] font-medium text-[#0B2342] mt-0.5 leading-relaxed">
              {takeaway}
            </p>
          </div>
        </div>
      )}

      {/* Quick drawer actions */}
      <div className="pt-3.5 mac-pane-border-t flex items-center justify-between gap-2">
        {!hideRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold text-slate-600 mac-hover border border-black/[0.08] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isMarathi ? 'पुन्हा प्रयत्न करा' : 'Retry'}</span>
            <kbd className="mac-kbd ml-0.5">R</kbd>
          </button>
        ) : (
          <span className="text-[11px] font-mono text-slate-400">Test Review</span>
        )}

        {hasNext && onNext && (
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#0969E8] hover:bg-[#0758c4] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <span>{isMarathi ? 'पुढील प्रश्न' : 'Next'}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

interface MacQuizActionBarProps {
  mode?: QuizHeaderMode;
  testSubmitted?: boolean;
  testAnsweredCount?: number;
  testTotal?: number;
  onSubmitTest?: () => void;
  onRetakeTest?: () => void;
  instantFeedback?: boolean;
  practiceHint?: string;
  isSubmitted: boolean;
  canSubmit: boolean;
  submitLabel?: string;
  onSubmit: () => void;
  onReset: () => void;
  onPrev: () => void;
  onNext: () => void;
  canPrev: boolean;
  canNext: boolean;
}

export function MacQuizActionBar({
  mode = 'practice',
  testSubmitted = false,
  testAnsweredCount = 0,
  testTotal = 0,
  onSubmitTest,
  onRetakeTest,
  instantFeedback = true,
  practiceHint = 'Select an option for instant feedback',
  isSubmitted,
  canSubmit,
  submitLabel = 'Check Answer',
  onSubmit,
  onReset,
  onPrev,
  onNext,
  canPrev,
  canNext,
}: MacQuizActionBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 pt-4 mac-pane-border-t">
      <div className="flex flex-wrap items-center gap-2">
        {mode === 'test' ? (
          !testSubmitted ? (
            <button
              type="button"
              onClick={onSubmitTest}
              disabled={testAnsweredCount === 0}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-[9px] bg-amber-600 hover:bg-amber-700 text-white text-[13px] font-semibold disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                Submit Test ({testAnsweredCount}/{testTotal})
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onRetakeTest}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[9px] bg-white border border-black/10 text-[#0B2342] text-[12.5px] font-semibold mac-hover transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Retake Test</span>
            </button>
          )
        ) : !isSubmitted ? (
          instantFeedback ? (
            <span className="text-[12px] font-medium text-slate-500">
              {practiceHint}
            </span>
          ) : (
            <button
              type="button"
              onClick={onSubmit}
              disabled={!canSubmit}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-[9px] bg-[#0969E8] hover:bg-[#0758c4] text-white text-[13px] font-semibold disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <span>{submitLabel}</span>
              {canSubmit && (
                <kbd className="hidden sm:inline-flex items-center justify-center h-4.5 px-1.5 rounded bg-white/20 text-white font-mono text-[10px]">
                  ↵
                </kbd>
              )}
            </button>
          )
        ) : (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[9px] bg-white border border-black/10 text-[#0B2342] text-[12.5px] font-semibold mac-hover transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onPrev}
          disabled={!canPrev}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[9px] text-[12.5px] font-semibold text-[#0B2342] mac-hover disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Prev</span>
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={!canNext}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[9px] bg-[#0B2342] hover:bg-[#14335c] text-white text-[12.5px] font-semibold disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <span>Next</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
