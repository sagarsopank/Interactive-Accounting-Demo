import { useCallback, useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import {
  ACCOUNT_PART_A_MCQS,
  ACCOUNT_PART_B_MCQS,
  type AccountQuizPart,
} from '../../data/curriculumData';
import { ACCOUNT_QUIZ_MR } from '../../data/marathiQuizzesData';
import { evaluateAccountMcq } from '../../utils/quizEngine';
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

interface AccountQuizStudioProps {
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

const ALL_MCQS = [...ACCOUNT_PART_A_MCQS, ...ACCOUNT_PART_B_MCQS];

export function AccountQuizStudio({
  fontScale,
  selectedLanguage,
  mode,
  onModeChange,
}: AccountQuizStudioProps) {
  const isMarathi = selectedLanguage === 'mr';
  const [activePart, setActivePart] = useState<AccountQuizPart>('A');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedMap, setSelectedMap] = useState<Record<string, string[]>>({});
  const [submittedMap, setSubmittedMap] = useState<Record<string, boolean>>({});
  const [testSelectedMap, setTestSelectedMap] = useState<Record<string, string[]>>({});
  const [testSubmitted, setTestSubmitted] = useState(false);

  const { elapsedSeconds, resetTimer } = useQuizTestTimer(mode === 'test' && !testSubmitted);

  const currentMcq = ALL_MCQS[currentIndex];
  const mrCopy = ACCOUNT_QUIZ_MR[currentMcq.id];
  const selectedKeys =
    mode === 'test'
      ? (testSelectedMap[currentMcq.id] ?? [])
      : (selectedMap[currentMcq.id] ?? []);
  const isRevealed = mode === 'test' ? testSubmitted : Boolean(submittedMap[currentMcq.id]);

  const evaluation = useMemo(
    () => (isRevealed ? evaluateAccountMcq(selectedKeys, currentMcq.correctKeys) : null),
    [isRevealed, selectedKeys, currentMcq.correctKeys]
  );

  const practiceStats = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    let partADone = 0;
    let partBDone = 0;
    for (const q of ALL_MCQS) {
      if (submittedMap[q.id]) {
        attempted += 1;
        if (evaluateAccountMcq(selectedMap[q.id] ?? [], q.correctKeys).isExactMatch) {
          correct += 1;
        }
        if (q.part === 'A') partADone += 1;
        else partBDone += 1;
      }
    }
    return { attempted, correct, partADone, partBDone };
  }, [selectedMap, submittedMap]);

  const testStats = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    let partADone = 0;
    let partBDone = 0;
    for (const q of ALL_MCQS) {
      const picks = testSelectedMap[q.id] ?? [];
      if (picks.length === q.targetCount) {
        attempted += 1;
        if (evaluateAccountMcq(picks, q.correctKeys).isExactMatch) {
          correct += 1;
        }
        if (q.part === 'A') partADone += 1;
        else partBDone += 1;
      }
    }
    return { attempted, correct, partADone, partBDone };
  }, [testSelectedMap]);

  const activeStats = mode === 'test' ? testStats : practiceStats;

  const jumpToGlobal = useCallback((idx: number) => {
    const safeIdx = Math.max(0, Math.min(ALL_MCQS.length - 1, idx));
    setCurrentIndex(safeIdx);
    setActivePart(ALL_MCQS[safeIdx].part);
  }, []);

  const handlePartSwitch = (part: AccountQuizPart) => {
    setActivePart(part);
    const idx = ALL_MCQS.findIndex((q) => q.part === part);
    if (idx >= 0) setCurrentIndex(idx);
  };

  const toggleOption = useCallback(
    (key: string) => {
      if (isRevealed) return;
      const curr = selectedKeys;
      let next: string[];
      if (curr.includes(key)) {
        next = curr.filter((k) => k !== key);
      } else if (curr.length >= currentMcq.targetCount) {
        next = [...curr.slice(1), key];
      } else {
        next = [...curr, key];
      }

      if (mode === 'test') {
        setTestSelectedMap((prev) => ({ ...prev, [currentMcq.id]: next }));
        return;
      }

      setSelectedMap((prev) => ({ ...prev, [currentMcq.id]: next }));
      if (next.length === currentMcq.targetCount) {
        setSubmittedMap((prev) => ({ ...prev, [currentMcq.id]: true }));
      }
    },
    [isRevealed, selectedKeys, mode, currentMcq.id, currentMcq.targetCount]
  );

  const handleSubmit = useCallback(() => {
    if (mode === 'test' || selectedKeys.length !== currentMcq.targetCount || submittedMap[currentMcq.id]) {
      return;
    }
    setSubmittedMap((prev) => ({ ...prev, [currentMcq.id]: true }));
  }, [mode, selectedKeys.length, currentMcq.targetCount, submittedMap, currentMcq.id]);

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
      if (opt) toggleOption(opt.key);
    },
    onEnter: () => {
      if (mode === 'test') {
        if (currentIndex < ALL_MCQS.length - 1) jumpToGlobal(currentIndex + 1);
        return;
      }
      if (!isRevealed) handleSubmit();
      else if (currentIndex < ALL_MCQS.length - 1) jumpToGlobal(currentIndex + 1);
    },
    onPrev: () => jumpToGlobal(currentIndex - 1),
    onNext: () => jumpToGlobal(currentIndex + 1),
    onReset: mode === 'practice' && isRevealed ? handleReset : undefined,
  });

  const promptText = isMarathi && mrCopy ? mrCopy.transactionText : currentMcq.transactionText;
  const explanationText = isMarathi && mrCopy ? mrCopy.explanation : currentMcq.explanation;
  const takeawayText = isMarathi && mrCopy ? mrCopy.keyTakeaway : currentMcq.keyTakeaway;

  return (
    <MacQuizShell
      title="Account Quiz"
      mode={mode}
      testSubmitted={testSubmitted}
      testElapsedSeconds={elapsedSeconds}
      onSubmitTest={handleSubmitTest}
      onRetakeTest={handleRetakeTest}
      testScorecard={
        <MacTestScorecard
          correct={testStats.correct}
          attempted={testStats.attempted}
          total={ALL_MCQS.length}
          elapsedSeconds={elapsedSeconds}
          onRetake={handleRetakeTest}
          onSwitchToPractice={() => onModeChange('practice')}
        />
      }
      score={activeStats.correct}
      attempted={activeStats.attempted}
      total={40}
      showDrawer={isRevealed && Boolean(evaluation)}
      onSwipePrev={() => jumpToGlobal(currentIndex - 1)}
      onSwipeNext={() => jumpToGlobal(currentIndex + 1)}
      controlsSlot={
        <div
          className="inline-flex rounded-[8px] bg-black/[0.045] p-0.5"
          role="tablist"
          aria-label="Quiz parts"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activePart === 'A'}
            onClick={() => handlePartSwitch('A')}
            className={`px-2 py-1 rounded-[6px] text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activePart === 'A'
                ? 'bg-white text-[#0B2342] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                : 'text-slate-600 hover:text-[#0B2342]'
            }`}
          >
            Part A
            <span className="ml-1 font-mono text-[10.5px] text-slate-400 tabular-nums">
              {activeStats.partADone}/20
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activePart === 'B'}
            onClick={() => handlePartSwitch('B')}
            className={`px-2 py-1 rounded-[6px] text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activePart === 'B'
                ? 'bg-white text-[#0B2342] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                : 'text-slate-600 hover:text-[#0B2342]'
            }`}
          >
            Part B
            <span className="ml-1 font-mono text-[10.5px] text-slate-400 tabular-nums">
              {activeStats.partBDone}/20
            </span>
          </button>
        </div>
      }
      drawer={
        evaluation ? (
          <MacExplanationDrawer
            isCorrect={evaluation.isExactMatch}
            hideRetry={mode === 'test'}
            verdictTitle={
              evaluation.isExactMatch
                ? 'Exact Match — All accounts correct'
                : `Not quite — Correct accounts: ${currentMcq.correctKeys.join(', ')}`
            }
            explanation={explanationText}
            takeaway={takeawayText}
            isMarathi={isMarathi}
            bodyClassName={FONT_BODY[fontScale]}
            onRetry={handleReset}
            hasNext={currentIndex < ALL_MCQS.length - 1}
            onNext={() => jumpToGlobal(currentIndex + 1)}
          />
        ) : undefined
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
        <span className="font-medium text-slate-500">
          <strong className="font-mono font-bold text-[#0969E8]">
            Part {currentMcq.part} · Q{currentMcq.num}
          </strong>
          <span className="mx-1.5 text-slate-300">·</span>
          <span className="text-emerald-700 font-semibold">
            {currentMcq.targetCountText} ({selectedKeys.length}/{currentMcq.targetCount})
          </span>
        </span>
        <span className="font-mono text-slate-400 tabular-nums">{currentIndex + 1} / 40</span>
      </div>

      <div className="space-y-1">
        <p
          lang={isMarathi ? 'mr' : 'en'}
          className={`font-display font-bold text-[#0B2342] leading-snug ${FONT_BODY[fontScale]}`}
        >
          {promptText}
        </p>
        {isMarathi && (
          <p className="text-[12px] text-slate-400">Original: {currentMcq.transactionText}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {currentMcq.options.map((opt, idx) => {
          const isPicked = selectedKeys.includes(opt.key);
          const isCorrectOpt = currentMcq.correctKeys.includes(opt.key);
          const isMissed = evaluation?.missedCorrect.includes(opt.key);
          const isWrongPick = evaluation?.wrongSelected.includes(opt.key);

          let cardCls =
            'bg-white border-black/[0.09] text-[#0B2342] hover:border-[#0969E8]/55 hover:bg-[#F5F9FF]';
          let badgeCls = 'bg-slate-100 text-slate-600';

          if (isRevealed) {
            if (isPicked && isCorrectOpt) {
              cardCls = 'bg-emerald-50/90 border-emerald-400 text-emerald-950';
              badgeCls = 'bg-emerald-600 text-white';
            } else if (isWrongPick) {
              cardCls = 'bg-rose-50/90 border-rose-400 text-rose-950';
              badgeCls = 'bg-rose-600 text-white';
            } else if (isMissed) {
              cardCls = 'bg-amber-50/90 border-amber-400 border-dashed text-amber-950';
              badgeCls = 'bg-amber-500 text-white';
            } else {
              cardCls = 'bg-white/60 border-black/[0.05] text-slate-400';
            }
          } else if (isPicked) {
            cardCls = 'bg-[#EDF4FF] border-[#0969E8] text-[#0B2342] ring-1 ring-[#0969E8]/25';
            badgeCls = 'bg-[#0969E8] text-white';
          }

          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => toggleOption(opt.key)}
              disabled={isRevealed}
              className={`w-full text-left rounded-[11px] border px-3.5 py-3 flex items-center gap-2.5 transition-colors cursor-pointer disabled:cursor-default ${cardCls}`}
            >
              <span
                className={`w-6 h-6 rounded-[6px] shrink-0 flex items-center justify-center font-mono text-[11px] font-bold ${badgeCls}`}
              >
                {opt.key}
              </span>
              <span className={`flex-1 font-medium leading-snug ${FONT_BODY[fontScale]}`}>
                {opt.label}
              </span>
              {!isRevealed && idx < 4 && (
                <kbd className="hidden sm:inline-flex mac-kbd shrink-0 opacity-70">{idx + 1}</kbd>
              )}
              {isRevealed && isPicked && isCorrectOpt && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              )}
              {isRevealed && isWrongPick && (
                <XCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
              )}
              {isRevealed && isMissed && (
                <span className="text-[10px] font-mono font-bold uppercase text-amber-700 shrink-0">
                  Missed
                </span>
              )}
            </button>
          );
        })}
      </div>

      <MacQuizActionBar
        mode={mode}
        testSubmitted={testSubmitted}
        testAnsweredCount={testStats.attempted}
        testTotal={ALL_MCQS.length}
        onSubmitTest={handleSubmitTest}
        onRetakeTest={handleRetakeTest}
        instantFeedback
        practiceHint={
          isMarathi
            ? `त्वरित उत्तरासाठी ${currentMcq.targetCount} पर्याय निवडा (${selectedKeys.length}/${currentMcq.targetCount})`
            : `Select ${currentMcq.targetCount} accounts for instant feedback (${selectedKeys.length}/${currentMcq.targetCount})`
        }
        isSubmitted={isRevealed}
        canSubmit={selectedKeys.length === currentMcq.targetCount}
        submitLabel={`Check Answer (${selectedKeys.length}/${currentMcq.targetCount})`}
        onSubmit={handleSubmit}
        onReset={handleReset}
        onPrev={() => jumpToGlobal(currentIndex - 1)}
        onNext={() => jumpToGlobal(currentIndex + 1)}
        canPrev={currentIndex > 0}
        canNext={currentIndex < ALL_MCQS.length - 1}
      />
    </MacQuizShell>
  );
}
