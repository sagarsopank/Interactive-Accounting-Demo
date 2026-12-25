import { useCallback, useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import {
  SESSION_05_QUIZ_MCQS,
  SESSION_05_QUIZ_MR,
  type GroupsMcqOptionKey,
  type SessionFiveQuizSet,
} from '../../data/sessionFiveQuizData';
import type { FontScaleKey } from '../../utils/viewerState';
import {
  MacExplanationDrawer,
  MacQuizActionBar,
  MacQuizShell,
  MacTestScorecard,
  useQuizKeyboardNav,
  useQuizTestTimer,
  type QuizHeaderMode,
} from './MacQuizShell';

interface SessionFiveQuizStudioProps {
  fontScale: FontScaleKey;
  selectedLanguage: string;
  mode: QuizHeaderMode;
  onModeChange: (mode: QuizHeaderMode) => void;
}

const FONT_BODY: Record<FontScaleKey, string> = {
  sm: 'text-[12.5px] sm:text-[13px]',
  md: 'text-[13.5px] sm:text-[14.5px]',
  lg: 'text-[15px] sm:text-[16px]',
  xl: 'text-[16.5px] sm:text-[17.5px]',
};

export function SessionFiveQuizStudio({
  fontScale,
  selectedLanguage,
  mode,
  onModeChange,
}: SessionFiveQuizStudioProps) {
  const isMarathi = selectedLanguage === 'mr';
  const [activeSet, setActiveSet] = useState<SessionFiveQuizSet>('set1');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedMap, setSelectedMap] = useState<Record<string, GroupsMcqOptionKey>>({});
  const [submittedMap, setSubmittedMap] = useState<Record<string, boolean>>({});
  const [testSelectedMap, setTestSelectedMap] = useState<Record<string, GroupsMcqOptionKey>>({});
  const [testSubmitted, setTestSubmitted] = useState(false);

  const { elapsedSeconds, resetTimer } = useQuizTestTimer(mode === 'test' && !testSubmitted);

  const currentMcq = SESSION_05_QUIZ_MCQS[currentIndex];
  const mrCopy = SESSION_05_QUIZ_MR[currentMcq.id];

  const practiceStats = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    let set1Done = 0;
    let set2Done = 0;
    for (const q of SESSION_05_QUIZ_MCQS) {
      if (submittedMap[q.id]) {
        attempted += 1;
        if (selectedMap[q.id] === q.correctKey) correct += 1;
        if (q.set === 'set1') set1Done += 1;
        else set2Done += 1;
      }
    }
    return { attempted, correct, set1Done, set2Done };
  }, [selectedMap, submittedMap]);

  const testStats = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    let set1Done = 0;
    let set2Done = 0;
    for (const q of SESSION_05_QUIZ_MCQS) {
      if (testSelectedMap[q.id]) {
        attempted += 1;
        if (testSelectedMap[q.id] === q.correctKey) correct += 1;
        if (q.set === 'set1') set1Done += 1;
        else set2Done += 1;
      }
    }
    return { attempted, correct, set1Done, set2Done };
  }, [testSelectedMap]);

  const activeStats = mode === 'test' ? testStats : practiceStats;
  const pickedKey =
    mode === 'test'
      ? (testSelectedMap[currentMcq.id] ?? null)
      : (selectedMap[currentMcq.id] ?? null);
  const isRevealed = mode === 'test' ? testSubmitted : Boolean(submittedMap[currentMcq.id]);
  const isCorrect = isRevealed && pickedKey === currentMcq.correctKey;

  const jumpToGlobal = useCallback((idx: number) => {
    const safeIdx = Math.max(0, Math.min(SESSION_05_QUIZ_MCQS.length - 1, idx));
    setCurrentIndex(safeIdx);
    setActiveSet(SESSION_05_QUIZ_MCQS[safeIdx].set);
  }, []);

  const handleSetSwitch = (set: SessionFiveQuizSet) => {
    setActiveSet(set);
    const idx = SESSION_05_QUIZ_MCQS.findIndex((q) => q.set === set);
    if (idx >= 0) setCurrentIndex(idx);
  };

  const handleSelect = useCallback(
    (key: GroupsMcqOptionKey) => {
      if (mode === 'test') {
        if (testSubmitted) return;
        setTestSelectedMap((p) => ({ ...p, [currentMcq.id]: key }));
        return;
      }
      if (submittedMap[currentMcq.id]) return;
      setSelectedMap((p) => ({ ...p, [currentMcq.id]: key }));
      setSubmittedMap((p) => ({ ...p, [currentMcq.id]: true }));
    },
    [mode, testSubmitted, submittedMap, currentMcq.id]
  );

  const handleSubmit = useCallback(() => {
    if (mode === 'test' || !pickedKey || submittedMap[currentMcq.id]) return;
    setSubmittedMap((p) => ({ ...p, [currentMcq.id]: true }));
  }, [mode, pickedKey, submittedMap, currentMcq.id]);

  const handleReset = useCallback(() => {
    if (mode === 'test') return;
    setSelectedMap((prev) => {
      const next = { ...prev };
      delete next[currentMcq.id];
      return next;
    });
    setSubmittedMap((prev) => {
      const next = { ...prev };
      delete next[currentMcq.id];
      return next;
    });
  }, [mode, currentMcq.id]);

  const handleSubmitTest = useCallback(() => {
    if (testStats.attempted === 0) return;
    setTestSubmitted(true);
  }, [testStats.attempted]);

  const handleRetakeTest = useCallback(() => {
    setTestSelectedMap({});
    setTestSubmitted(false);
    resetTimer();
    jumpToGlobal(0);
  }, [jumpToGlobal, resetTimer]);

  useQuizKeyboardNav({
    onSelectNumber: (idx) => {
      const opt = currentMcq.options[idx];
      if (opt) handleSelect(opt.key);
    },
    onEnter: () => {
      if (mode === 'test') {
        if (currentIndex < SESSION_05_QUIZ_MCQS.length - 1) jumpToGlobal(currentIndex + 1);
        return;
      }
      if (!isRevealed) handleSubmit();
      else if (currentIndex < SESSION_05_QUIZ_MCQS.length - 1) jumpToGlobal(currentIndex + 1);
    },
    onPrev: () => jumpToGlobal(currentIndex - 1),
    onNext: () => jumpToGlobal(currentIndex + 1),
    onReset: mode === 'practice' && isRevealed ? handleReset : undefined,
  });

  const qText = isMarathi && mrCopy ? mrCopy.question : currentMcq.question;
  const expText = isMarathi && mrCopy ? mrCopy.explanation : currentMcq.explanation;
  const takeawayText = isMarathi && mrCopy ? mrCopy.keyTakeaway : currentMcq.keyTakeaway;

  return (
    <MacQuizShell
      title="Groups Quiz"
      mode={mode}
      testSubmitted={testSubmitted}
      testElapsedSeconds={elapsedSeconds}
      onSubmitTest={handleSubmitTest}
      onRetakeTest={handleRetakeTest}
      testScorecard={
        <MacTestScorecard
          correct={testStats.correct}
          attempted={testStats.attempted}
          total={SESSION_05_QUIZ_MCQS.length}
          elapsedSeconds={elapsedSeconds}
          onRetake={handleRetakeTest}
          onSwitchToPractice={() => onModeChange('practice')}
        />
      }
      score={activeStats.correct}
      attempted={activeStats.attempted}
      total={50}
      showDrawer={isRevealed}
      onSwipePrev={() => jumpToGlobal(currentIndex - 1)}
      onSwipeNext={() => jumpToGlobal(currentIndex + 1)}
      controlsSlot={
        <div
          className="inline-flex rounded-[8px] bg-black/[0.045] p-0.5"
          role="tablist"
          aria-label="Group quiz sets"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeSet === 'set1'}
            onClick={() => handleSetSwitch('set1')}
            className={`px-2 py-1 rounded-[6px] text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeSet === 'set1'
                ? 'bg-white text-[#0B2342] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                : 'text-slate-600 hover:text-[#0B2342]'
            }`}
          >
            Primary
            <span className="ml-1 font-mono text-[10.5px] text-slate-400 tabular-nums">
              {activeStats.set1Done}/25
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSet === 'set2'}
            onClick={() => handleSetSwitch('set2')}
            className={`px-2 py-1 rounded-[6px] text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeSet === 'set2'
                ? 'bg-white text-[#0B2342] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                : 'text-slate-600 hover:text-[#0B2342]'
            }`}
          >
            Sub-Groups
            <span className="ml-1 font-mono text-[10.5px] text-slate-400 tabular-nums">
              {activeStats.set2Done}/25
            </span>
          </button>
        </div>
      }
      drawer={
        <MacExplanationDrawer
          isCorrect={isCorrect}
          hideRetry={mode === 'test'}
          verdictTitle={
            !pickedKey
              ? `Unanswered — Correct Option is ${currentMcq.correctKey}`
              : isCorrect
                ? 'Correct Group Placement'
                : `Incorrect — Correct Option is ${currentMcq.correctKey}`
          }
          explanation={expText}
          takeaway={takeawayText}
          isMarathi={isMarathi}
          bodyClassName={FONT_BODY[fontScale]}
          onRetry={handleReset}
          hasNext={currentIndex < SESSION_05_QUIZ_MCQS.length - 1}
          onNext={() => jumpToGlobal(currentIndex + 1)}
        />
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
        <span className="font-medium text-slate-500">
          <strong className="font-mono font-bold text-[#0969E8]">Q{currentMcq.num}</strong>
          <span className="mx-1.5 text-slate-300">·</span>
          <span>{currentMcq.categoryTag}</span>
        </span>
        <span className="font-mono text-slate-400 tabular-nums">{currentIndex + 1} / 50</span>
      </div>

      {/* Highlighted Ledger prompt strip */}
      <div className="rounded-[10px] bg-[#F5F8FD] border border-black/[0.06] px-4 py-3 flex items-center justify-between gap-3">
        <span className="text-[11px] uppercase tracking-[0.06em] font-semibold text-slate-400">
          Ledger Name
        </span>
        <span className="font-mono font-bold text-[15px] text-[#0B2342]">
          {currentMcq.ledgerName}
        </span>
      </div>

      <p
        lang={isMarathi ? 'mr' : 'en'}
        className={`font-display font-bold text-[#0B2342] leading-snug ${FONT_BODY[fontScale]}`}
      >
        {qText}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {currentMcq.options.map((opt, idx) => {
          const isSelected = pickedKey === opt.key;
          const isAnswer = opt.key === currentMcq.correctKey;
          let cardCls =
            'bg-white border-black/[0.09] text-[#0B2342] hover:border-[#0969E8]/55 hover:bg-[#F5F9FF]';
          let keyCls = 'bg-slate-100 text-slate-600';
          if (isRevealed) {
            if (isAnswer) {
              cardCls = 'bg-emerald-50/90 border-emerald-400 text-emerald-950';
              keyCls = 'bg-emerald-600 text-white';
            } else if (isSelected && !isAnswer) {
              cardCls = 'bg-rose-50/90 border-rose-400 text-rose-950';
              keyCls = 'bg-rose-600 text-white';
            } else {
              cardCls = 'bg-white/60 border-black/[0.05] text-slate-400';
            }
          } else if (isSelected) {
            cardCls = 'bg-[#EDF4FF] border-[#0969E8] text-[#0B2342] ring-1 ring-[#0969E8]/25';
            keyCls = 'bg-[#0969E8] text-white';
          }
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => handleSelect(opt.key)}
              disabled={isRevealed}
              className={`w-full text-left rounded-[11px] border px-3.5 py-3 flex items-center gap-2.5 transition-colors cursor-pointer disabled:cursor-default ${cardCls}`}
            >
              <span
                className={`w-6 h-6 rounded-[6px] shrink-0 flex items-center justify-center font-mono text-[11px] font-bold ${keyCls}`}
              >
                {opt.key}
              </span>
              <span className={`flex-1 font-medium leading-snug ${FONT_BODY[fontScale]}`}>
                {opt.label}
              </span>
              {!isRevealed && (
                <kbd className="hidden sm:inline-flex mac-kbd shrink-0 opacity-70">{idx + 1}</kbd>
              )}
              {isRevealed && isAnswer && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              )}
              {isRevealed && isSelected && !isAnswer && (
                <XCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      <MacQuizActionBar
        mode={mode}
        testSubmitted={testSubmitted}
        testAnsweredCount={testStats.attempted}
        testTotal={SESSION_05_QUIZ_MCQS.length}
        onSubmitTest={handleSubmitTest}
        onRetakeTest={handleRetakeTest}
        instantFeedback
        practiceHint={isMarathi ? 'त्वरित उत्तरासाठी पर्याय निवडा' : 'Select an option for instant feedback'}
        isSubmitted={isRevealed}
        canSubmit={Boolean(pickedKey)}
        onSubmit={handleSubmit}
        onReset={handleReset}
        onPrev={() => jumpToGlobal(currentIndex - 1)}
        onNext={() => jumpToGlobal(currentIndex + 1)}
        canPrev={currentIndex > 0}
        canNext={currentIndex < SESSION_05_QUIZ_MCQS.length - 1}
      />
    </MacQuizShell>
  );
}
