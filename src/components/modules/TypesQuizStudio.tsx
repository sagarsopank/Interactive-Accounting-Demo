import { useCallback, useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import {
  GOLDEN_RULE_BY_TYPE,
  TYPES_QUIZZES,
  type AccountType,
} from '../../data/curriculumData';
import { TYPES_QUIZ_MR } from '../../data/marathiQuizzesData';
import { evaluateTypesQuiz } from '../../utils/quizEngine';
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

interface TypesQuizStudioProps {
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

const ACCOUNT_TYPES: AccountType[] = ['Personal', 'Real', 'Nominal'];

export function TypesQuizStudio({
  fontScale,
  selectedLanguage,
  mode,
  onModeChange,
}: TypesQuizStudioProps) {
  const isMarathi = selectedLanguage === 'mr';
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answersMap, setAnswersMap] = useState<
    Record<string, { l1: AccountType | null; l2: AccountType | null }>
  >({});
  const [submittedMap, setSubmittedMap] = useState<Record<string, boolean>>({});
  const [testAnswersMap, setTestAnswersMap] = useState<
    Record<string, { l1: AccountType | null; l2: AccountType | null }>
  >({});
  const [testSubmitted, setTestSubmitted] = useState(false);

  const { elapsedSeconds, resetTimer } = useQuizTestTimer(mode === 'test' && !testSubmitted);

  const currentQ = TYPES_QUIZZES[currentIndex];
  const mrCopy = TYPES_QUIZ_MR[currentQ.id];
  const choice =
    mode === 'test'
      ? (testAnswersMap[currentQ.id] ?? { l1: null, l2: null })
      : (answersMap[currentQ.id] ?? { l1: null, l2: null });
  const isRevealed = mode === 'test' ? testSubmitted : Boolean(submittedMap[currentQ.id]);

  const evaluation = useMemo(
    () =>
      isRevealed
        ? evaluateTypesQuiz(
            choice.l1,
            choice.l2,
            currentQ.ledger1.correctType,
            currentQ.ledger2.correctType
          )
        : null,
    [isRevealed, choice, currentQ]
  );

  const practiceStats = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    for (const q of TYPES_QUIZZES) {
      if (submittedMap[q.id]) {
        attempted += 1;
        const ans = answersMap[q.id];
        if (
          ans &&
          evaluateTypesQuiz(ans.l1, ans.l2, q.ledger1.correctType, q.ledger2.correctType)
            .allCorrect
        ) {
          correct += 1;
        }
      }
    }
    return { attempted, correct };
  }, [answersMap, submittedMap]);

  const testStats = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    for (const q of TYPES_QUIZZES) {
      const ans = testAnswersMap[q.id];
      if (ans?.l1 && ans?.l2) {
        attempted += 1;
        if (
          evaluateTypesQuiz(ans.l1, ans.l2, q.ledger1.correctType, q.ledger2.correctType)
            .allCorrect
        ) {
          correct += 1;
        }
      }
    }
    return { attempted, correct };
  }, [testAnswersMap]);

  const activeStats = mode === 'test' ? testStats : practiceStats;

  const setLedgerChoice = (slot: 'l1' | 'l2', value: AccountType) => {
    if (isRevealed) return;
    const nextChoice = {
      l1: slot === 'l1' ? value : choice.l1,
      l2: slot === 'l2' ? value : choice.l2,
    };
    if (mode === 'test') {
      setTestAnswersMap((prev) => ({ ...prev, [currentQ.id]: nextChoice }));
      return;
    }
    setAnswersMap((prev) => ({ ...prev, [currentQ.id]: nextChoice }));
    if (nextChoice.l1 && nextChoice.l2) {
      setSubmittedMap((prev) => ({ ...prev, [currentQ.id]: true }));
    }
  };

  const handleSubmit = useCallback(() => {
    if (mode === 'test' || !choice.l1 || !choice.l2 || submittedMap[currentQ.id]) return;
    setSubmittedMap((prev) => ({ ...prev, [currentQ.id]: true }));
  }, [mode, choice.l1, choice.l2, submittedMap, currentQ.id]);

  const handleReset = useCallback(() => {
    if (mode === 'test') return;
    setAnswersMap((prev) => {
      const next = { ...prev };
      delete next[currentQ.id];
      return next;
    });
    setSubmittedMap((prev) => {
      const next = { ...prev };
      delete next[currentQ.id];
      return next;
    });
  }, [mode, currentQ.id]);

  const handleSubmitTest = useCallback(() => {
    if (testStats.attempted === 0) return;
    setTestSubmitted(true);
  }, [testStats.attempted]);

  const handleRetakeTest = useCallback(() => {
    setTestAnswersMap({});
    setTestSubmitted(false);
    resetTimer();
    setCurrentIndex(0);
  }, [resetTimer]);

  useQuizKeyboardNav({
    onEnter: () => {
      if (mode === 'test') {
        if (currentIndex < TYPES_QUIZZES.length - 1) setCurrentIndex((i) => i + 1);
        return;
      }
      if (!isRevealed) handleSubmit();
      else if (currentIndex < TYPES_QUIZZES.length - 1) setCurrentIndex((i) => i + 1);
    },
    onPrev: () => setCurrentIndex((i) => Math.max(0, i - 1)),
    onNext: () => setCurrentIndex((i) => Math.min(TYPES_QUIZZES.length - 1, i + 1)),
    onReset: mode === 'practice' && isRevealed ? handleReset : undefined,
  });

  const txText = isMarathi && mrCopy ? mrCopy.transactionText : currentQ.transactionText;
  const explanationText = isMarathi && mrCopy ? mrCopy.explanation : currentQ.explanation;

  const renderLedgerCard = (
    label: string,
    ledgerName: string,
    slot: 'l1' | 'l2',
    correctType: AccountType,
    reason: string,
    isOk?: boolean
  ) => {
    const picked = choice[slot];
    return (
      <div
        className={`rounded-[12px] border p-4 space-y-3 transition-colors ${
          !isRevealed
            ? 'bg-[#F8FAFD] border-black/[0.08]'
            : isOk
              ? 'bg-emerald-50/60 border-emerald-300'
              : 'bg-rose-50/60 border-rose-300'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10.5px] font-mono font-semibold uppercase tracking-[0.06em] text-slate-400">
              {label}
            </p>
            <h4 className={`font-display font-bold text-[#0B2342] mt-0.5 ${FONT_BODY[fontScale]}`}>
              {ledgerName}
            </h4>
          </div>
          {isRevealed &&
            (isOk ? (
              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0" aria-hidden="true" />
            ) : (
              <XCircle className="w-4.5 h-4.5 text-rose-600 shrink-0" aria-hidden="true" />
            ))}
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {ACCOUNT_TYPES.map((type) => {
            const selected = picked === type;
            const isAnswer = type === correctType;
            let cls =
              'bg-white border-black/[0.09] text-[#0B2342] hover:bg-[#EDF4FF] hover:border-[#0969E8]/50';
            if (isRevealed) {
              if (isAnswer) cls = 'bg-emerald-600 border-emerald-600 text-white';
              else if (selected && !isAnswer) cls = 'bg-rose-600 border-rose-600 text-white';
              else cls = 'bg-white/60 border-black/[0.05] text-slate-400';
            } else if (selected) {
              cls = 'bg-[#0969E8] border-[#0969E8] text-white';
            }
            return (
              <button
                key={type}
                type="button"
                onClick={() => setLedgerChoice(slot, type)}
                disabled={isRevealed}
                className={`py-2 px-2 rounded-[8px] border text-[12px] font-semibold transition-colors cursor-pointer disabled:cursor-default ${cls}`}
              >
                {type}
              </button>
            );
          })}
        </div>

        {isRevealed && (
          <div className="pt-2.5 mac-pane-border-t space-y-1">
            <p className="text-[11px] font-bold text-[#0969E8]">
              {GOLDEN_RULE_BY_TYPE[correctType]}
            </p>
            <p lang={isMarathi ? 'mr' : 'en'} className="text-[12px] text-slate-700 leading-relaxed">
              {reason}
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <MacQuizShell
      title="Ledger Types Quiz"
      mode={mode}
      testSubmitted={testSubmitted}
      testElapsedSeconds={elapsedSeconds}
      onSubmitTest={handleSubmitTest}
      onRetakeTest={handleRetakeTest}
      testScorecard={
        <MacTestScorecard
          correct={testStats.correct}
          attempted={testStats.attempted}
          total={TYPES_QUIZZES.length}
          elapsedSeconds={elapsedSeconds}
          onRetake={handleRetakeTest}
          onSwitchToPractice={() => onModeChange('practice')}
        />
      }
      score={activeStats.correct}
      attempted={activeStats.attempted}
      total={40}
      showDrawer={isRevealed && Boolean(evaluation)}
      onSwipePrev={() => setCurrentIndex((i) => Math.max(0, i - 1))}
      onSwipeNext={() => setCurrentIndex((i) => Math.min(TYPES_QUIZZES.length - 1, i + 1))}
      drawer={
        evaluation ? (
          <MacExplanationDrawer
            isCorrect={evaluation.allCorrect}
            hideRetry={mode === 'test'}
            verdictTitle={
              evaluation.allCorrect
                ? 'Both Ledgers Correct (+1 Point)'
                : 'Review Needed — Both ledgers must match'
            }
            explanation={explanationText}
            isMarathi={isMarathi}
            bodyClassName={FONT_BODY[fontScale]}
            onRetry={handleReset}
            hasNext={currentIndex < TYPES_QUIZZES.length - 1}
            onNext={() => setCurrentIndex((i) => Math.min(TYPES_QUIZZES.length - 1, i + 1))}
          />
        ) : undefined
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
        <span className="font-medium text-slate-500">
          <strong className="font-mono font-bold text-[#0969E8]">Q{currentQ.num}</strong>
          <span className="mx-1.5 text-slate-300">·</span>
          <span>Pick both account types {mode === 'test' ? 'for this question' : 'to check'}</span>
        </span>
        <span className="font-mono text-slate-400 tabular-nums">{currentIndex + 1} / 40</span>
      </div>

      <div className="space-y-1">
        <p
          lang={isMarathi ? 'mr' : 'en'}
          className={`font-display font-bold text-[#0B2342] leading-snug ${FONT_BODY[fontScale]}`}
        >
          “{txText}”
        </p>
        {isMarathi && (
          <p className="text-[12px] text-slate-400">Original: {currentQ.transactionText}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {renderLedgerCard(
          'Ledger 1',
          currentQ.ledger1.ledgerName,
          'l1',
          currentQ.ledger1.correctType,
          isMarathi && mrCopy ? mrCopy.ledger1Reason : currentQ.ledger1.reason,
          evaluation?.ledger1Correct
        )}
        {renderLedgerCard(
          'Ledger 2',
          currentQ.ledger2.ledgerName,
          'l2',
          currentQ.ledger2.correctType,
          isMarathi && mrCopy ? mrCopy.ledger2Reason : currentQ.ledger2.reason,
          evaluation?.ledger2Correct
        )}
      </div>

      <MacQuizActionBar
        mode={mode}
        testSubmitted={testSubmitted}
        testAnsweredCount={testStats.attempted}
        testTotal={TYPES_QUIZZES.length}
        onSubmitTest={handleSubmitTest}
        onRetakeTest={handleRetakeTest}
        instantFeedback
        practiceHint={
          isMarathi
            ? 'त्वरित उत्तरासाठी दोन्ही खात्यांचे प्रकार निवडा'
            : 'Pick both account types for instant feedback'
        }
        isSubmitted={isRevealed}
        canSubmit={Boolean(choice.l1 && choice.l2)}
        submitLabel="Check Answer"
        onSubmit={handleSubmit}
        onReset={handleReset}
        onPrev={() => setCurrentIndex((i) => Math.max(0, i - 1))}
        onNext={() => setCurrentIndex((i) => Math.min(TYPES_QUIZZES.length - 1, i + 1))}
        canPrev={currentIndex > 0}
        canNext={currentIndex < TYPES_QUIZZES.length - 1}
      />
    </MacQuizShell>
  );
}
