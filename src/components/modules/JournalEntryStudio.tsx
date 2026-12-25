import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  HelpCircle,
  Keyboard,
  Lightbulb,
  RotateCcw,
  Scale,
  XCircle,
} from 'lucide-react';
import { useHorizontalSwipe, useQuizKeyboardNav, type QuizHeaderMode } from './MacQuizShell';
import {
  GOLDEN_RULE_BY_TYPE,
  JOURNAL_CASES_DATA,
  JOURNAL_CASES_META,
  JOURNAL_CASE_KEYS,
  type AccountType,
  type JournalDirection,
} from '../../data/curriculumData';
import {
  computeJournalTotals,
  computeTestModeScore,
  formatIndianRupees,
  getLocalizedTransactionCopy,
  inferTallyVoucherType,
  validateJournalClassifications,
  validateJournalDirections,
  validateJournalLedgers,
} from '../../utils/quizEngine';
import type { FontScaleKey } from '../../utils/viewerState';

interface JournalEntryStudioProps {
  fontScale: FontScaleKey;
  selectedLanguage: string;
  mode: QuizHeaderMode;
}

const FONT_BODY: Record<FontScaleKey, string> = {
  sm: 'text-xs sm:text-[13px]',
  md: 'text-sm sm:text-[15px]',
  lg: 'text-base sm:text-[16.5px]',
  xl: 'text-lg sm:text-[18px]',
};

const ACCOUNT_TYPES: AccountType[] = ['Personal', 'Real', 'Nominal'];

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function JournalEntryStudio({
  fontScale,
  selectedLanguage,
  mode,
}: JournalEntryStudioProps) {
  const isMarathi = selectedLanguage === 'mr';
  const [selectedCaseKey, setSelectedCaseKey] = useState<string>(JOURNAL_CASE_KEYS[0] ?? 'Example 1');
  const [txIndex, setTxIndex] = useState(0);

  // Per-tx step solver state
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [showHint, setShowHint] = useState(false);
  const [pickedLedgers, setPickedLedgers] = useState<string[]>([]);
  const [step1Error, setStep1Error] = useState<string | null>(null);
  const [pickedClasses, setPickedClasses] = useState<Partial<Record<string, AccountType>>>({});
  const [step2Error, setStep2Error] = useState<string | null>(null);
  const [pickedDirs, setPickedDirs] = useState<Partial<Record<string, JournalDirection>>>({});
  const [step3Error, setStep3Error] = useState<string | null>(null);
  const [solvedView, setSolvedView] = useState<'journal' | 'voucher'>('journal');

  // Completion & Exam Test mode scoring
  const [completedTxKeys, setCompletedTxKeys] = useState<Record<string, boolean>>({});
  const [wrongAttemptsMap, setWrongAttemptsMap] = useState<Record<string, number>>({});
  const [scoreMap, setScoreMap] = useState<Record<string, number>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showScorecard, setShowScorecard] = useState(false);

  const meta = JOURNAL_CASES_META[selectedCaseKey];
  const transactions = JOURNAL_CASES_DATA[selectedCaseKey] ?? [];
  const currentTx = transactions[txIndex] ?? transactions[0];
  const txKey = `${selectedCaseKey}::${currentTx?.id ?? 0}`;

  useEffect(() => {
    if (mode !== 'test' || showScorecard) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, showScorecard]);

  const resetCurrentSolver = () => {
    setStep(1);
    setShowHint(false);
    setPickedLedgers([]);
    setStep1Error(null);
    setPickedClasses({});
    setStep2Error(null);
    setPickedDirs({});
    setStep3Error(null);
    setSolvedView('journal');
  };

  const handleSelectCase = (key: string) => {
    setSelectedCaseKey(key);
    setTxIndex(0);
    setElapsedSeconds(0);
    setShowScorecard(false);
    resetCurrentSolver();
  };

  useEffect(() => {
    setShowScorecard(false);
    if (mode === 'test') {
      setElapsedSeconds(0);
      setTxIndex(0);
    }
    resetCurrentSolver();
  }, [mode]);

  const jumpToTx = (idx: number) => {
    const safeIdx = Math.max(0, Math.min(transactions.length - 1, idx));
    setTxIndex(safeIdx);
    setShowScorecard(false);
    resetCurrentSolver();
  };

  const recordWrongAttempt = () => {
    if (mode !== 'test') return;
    setWrongAttemptsMap((prev) => ({ ...prev, [txKey]: (prev[txKey] ?? 0) + 1 }));
  };

  const handleToggleLedger = (ledger: string) => {
    setStep1Error(null);
    setPickedLedgers((prev) =>
      prev.includes(ledger) ? prev.filter((item) => item !== ledger) : [...prev, ledger]
    );
  };

  const verifyStep1 = () => {
    const res = validateJournalLedgers(pickedLedgers, currentTx.correctLedgers);
    if (!res.isValid) {
      recordWrongAttempt();
      const parts: string[] = [];
      if (res.wrongLedgers.length > 0) parts.push(`Remove: ${res.wrongLedgers.join(', ')}`);
      if (res.missingLedgers.length > 0) parts.push(`Missing: ${res.missingLedgers.length} required ledger(s)`);
      setStep1Error(parts.join(' · ') || 'Check the affected ledgers carefully.');
      return;
    }
    setStep1Error(null);
    setStep(2);
  };

  const verifyStep2 = () => {
    const res = validateJournalClassifications(
      pickedClasses,
      currentTx.classifications,
      currentTx.correctLedgers
    );
    if (!res.isValid) {
      recordWrongAttempt();
      setStep2Error(
        `Check classification for: ${res.incorrectLedgers.join(', ')}. Remember Personal (persons/banks), Real (assets/cash), Nominal (expenses/incomes).`
      );
      return;
    }
    setStep2Error(null);
    setStep(3);
  };

  const verifyStep3 = () => {
    const res = validateJournalDirections(
      pickedDirs,
      currentTx.directions,
      currentTx.correctLedgers
    );
    if (!res.isValid) {
      recordWrongAttempt();
      setStep3Error(
        `Check Dr/Cr direction for: ${res.incorrectLedgers.join(', ')}. Apply the Golden Rule for each account type.`
      );
      return;
    }
    setStep3Error(null);
    setCompletedTxKeys((prev) => ({ ...prev, [txKey]: true }));
    if (mode === 'test') {
      const pts = computeTestModeScore(wrongAttemptsMap[txKey] ?? 0);
      setScoreMap((prev) => ({ ...prev, [txKey]: pts }));
    }
    setStep(4);
  };

  const caseStats = useMemo(() => {
    let solved = 0;
    let totalScore = 0;
    let totalWrong = 0;
    for (const tx of transactions) {
      const k = `${selectedCaseKey}::${tx.id}`;
      if (completedTxKeys[k]) solved += 1;
      totalScore += scoreMap[k] ?? 0;
      totalWrong += wrongAttemptsMap[k] ?? 0;
    }
    return { solved, total: transactions.length, totalScore, totalWrong, maxScore: transactions.length * 100 };
  }, [transactions, selectedCaseKey, completedTxKeys, scoreMap, wrongAttemptsMap]);

  const handleSwipe = useHorizontalSwipe(
    () => jumpToTx(txIndex - 1),
    () => jumpToTx(txIndex + 1)
  );

  useQuizKeyboardNav({
    enabled: !showScorecard,
    onPrev: () => jumpToTx(txIndex - 1),
    onNext: () => jumpToTx(txIndex + 1),
  });

  if (!currentTx) return null;

  const localized = getLocalizedTransactionCopy(currentTx, selectedLanguage);
  const totals = computeJournalTotals(
    currentTx.ledgerAmounts,
    currentTx.directions,
    currentTx.correctLedgers
  );
  const voucherRec = inferTallyVoucherType(currentTx);
  const showSideDrawer = !showScorecard && (step === 4 || showHint);

  return (
    <div
      onWheel={handleSwipe}
      className={`mx-auto w-full transition-[max-width] duration-200 space-y-3 ${
        showSideDrawer ? 'max-w-[1140px]' : 'max-w-[780px]'
      }`}
    >
      {/* Compact single-line header combining title, mode tabs, Score, and Progress */}
      <div className="flex items-center justify-between gap-2.5 pb-2.5 mac-pane-border-b overflow-x-auto mac-scroll">
        <div className="flex items-center gap-2.5 min-w-0 shrink-0">
          <h2 className="font-display font-bold text-[#0B2342] text-[15px] sm:text-[16px] tracking-[-0.01em] leading-none whitespace-nowrap">
            Journal Solver
          </h2>
          <span
            className={`text-[11px] font-semibold whitespace-nowrap ${
              mode === 'test' ? 'text-amber-700' : 'text-[#0969E8]'
            }`}
          >
            · {mode === 'test' ? 'Test Mode' : 'Practice Mode'}
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11.5px] font-mono tabular-nums shrink-0 whitespace-nowrap">
          {mode === 'test' && (
            <>
              <span className="inline-flex items-center gap-1 font-bold text-amber-800">
                <Clock className="w-3 h-3 text-amber-700" aria-hidden="true" />
                {formatTimer(elapsedSeconds)}
              </span>
              <span className="h-3 w-px bg-black/10" aria-hidden="true" />
              <div className="flex items-baseline gap-1">
                <span className="text-slate-400 font-sans text-[11px] font-medium">Score</span>
                <span className="font-bold text-emerald-700">
                  {caseStats.totalScore}/{caseStats.maxScore}
                </span>
              </div>
              <span className="h-3 w-px bg-black/10" aria-hidden="true" />
            </>
          )}
          <div className="flex items-baseline gap-1">
            <span className="text-slate-400 font-sans text-[11px] font-medium">Progress</span>
            <span className="font-semibold text-[#0B2342]">
              {caseStats.solved}/{caseStats.total}
            </span>
          </div>
        </div>
      </div>

      {/* Slim Case Selector Row */}
      <div className="flex items-center gap-2.5">
        <label className="text-[11px] font-bold uppercase tracking-[0.06em] text-slate-400 shrink-0" htmlFor="case-select">
          Case
        </label>
        <select
          id="case-select"
          value={selectedCaseKey}
          onChange={(e) => handleSelectCase(e.target.value)}
          className="flex-1 min-w-0 h-8 rounded-[8px] bg-white border border-black/[0.1] px-2.5 text-[12px] font-semibold text-[#0B2342] focus:outline-none focus:ring-2 focus:ring-[#0969E8]/20 focus:border-[#0969E8]"
        >
          {JOURNAL_CASE_KEYS.map((key) => {
            const m = JOURNAL_CASES_META[key];
            const title = isMarathi ? m.titleMr : m.titleEn;
            const diff = isMarathi ? m.difficultyMr : m.difficultyEn;
            return (
              <option key={key} value={key}>
                {key} — {title} ({m.txCount} Tx · {diff})
              </option>
            );
          })}
        </select>
        {mode === 'test' && (
          <button
            type="button"
            onClick={() => setShowScorecard((v) => !v)}
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-[8px] bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-semibold hover:bg-amber-100 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Award className="w-3.5 h-3.5" aria-hidden="true" />
            Scorecard
          </button>
        )}
      </div>

      {/* Exam Scorecard Panel */}
      {showScorecard ? (
        <div className="rounded-xl bg-[#0A2242] text-white p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Award className="w-6 h-6 text-[#FBC740]" />
              <div>
                <h3 className="font-display font-bold text-lg">Exam Test Scorecard — {selectedCaseKey}</h3>
                <p className="text-xs text-sky-200">Base 100 pts per transaction · −30 pts per wrong attempt · Min 20 pts</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowScorecard(false)}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
            >
              Back to Solver
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg bg-white/10 p-3.5">
              <p className="text-[11px] text-sky-200">Total Score</p>
              <p className="font-mono text-2xl font-bold tabular-nums">{caseStats.totalScore}/{caseStats.maxScore}</p>
            </div>
            <div className="rounded-lg bg-white/10 p-3.5">
              <p className="text-[11px] text-sky-200">Solved</p>
              <p className="font-mono text-2xl font-bold tabular-nums">{caseStats.solved}/{caseStats.total}</p>
            </div>
            <div className="rounded-lg bg-white/10 p-3.5">
              <p className="text-[11px] text-sky-200">Wrong Attempts</p>
              <p className="font-mono text-2xl font-bold tabular-nums text-amber-300">{caseStats.totalWrong}</p>
            </div>
            <div className="rounded-lg bg-white/10 p-3.5">
              <p className="text-[11px] text-sky-200">Elapsed Time</p>
              <p className="font-mono text-2xl font-bold tabular-nums">{formatTimer(elapsedSeconds)}</p>
            </div>
          </div>
        </div>
      ) : (
        /* Active 4-Step Solver Split Focus Stage */
        <div
          className={`grid gap-5 items-start ${
            showSideDrawer
              ? 'grid-cols-1 lg:grid-cols-[minmax(0,1.22fr)_minmax(300px,0.78fr)]'
              : 'grid-cols-1'
          }`}
        >
        <div className="mac-elevated-card rounded-[16px] p-5 sm:p-6 space-y-5 min-w-0">
          {/* Prompt Header */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 flex-1 min-w-0">
              <p className="text-[11.5px] font-medium text-slate-500">
                <strong className="font-mono font-bold text-[#0969E8]">
                  Tx #{txIndex + 1} / {transactions.length}
                </strong>
                <span className="mx-1.5 text-slate-300">·</span>
                <span>{localized.category}</span>
              </p>
              <p lang={isMarathi ? 'mr' : 'en'} className={`font-display font-bold text-[#0B2342] leading-snug ${FONT_BODY[fontScale]}`}>
                {localized.prompt}
              </p>
              {localized.secondaryPrompt && (
                <p className="text-[12px] text-slate-400">Original: {localized.secondaryPrompt}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-[8px] border text-[12px] font-semibold shrink-0 cursor-pointer transition-colors ${
                showHint
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-white border-black/[0.09] text-slate-600 mac-hover'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              {showHint ? 'Hide Hint' : 'Hint'}
            </button>
          </div>

          {/* 4-Step Segmented Progress Indicator */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {[
              { num: 1, label: 'Identify Ledgers' },
              { num: 2, label: 'Classify Types' },
              { num: 3, label: 'Debit / Credit' },
              { num: 4, label: 'Solved Voucher' },
            ].map((s) => {
              const active = step === s.num;
              const done = step > s.num;
              return (
                <div
                  key={s.num}
                  className={`rounded-[9px] border px-2.5 py-2 flex items-center gap-1.5 text-[11.5px] font-semibold ${
                    active
                      ? 'bg-[#0969E8] text-white border-[#0969E8]'
                      : done
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-[#F8FAFD] text-slate-400 border-black/[0.06]'
                  }`}
                >
                  <span className="font-mono font-bold">0{s.num}</span>
                  <span className="truncate">{s.label}</span>
                </div>
              );
            })}
          </div>

          {/* STEP 1: Identify Ledgers */}
          {step === 1 && (
            <div className="space-y-3 rounded-xl bg-white border border-slate-200 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0A2242]">
                Step 1 — Select all affected Ledgers ({pickedLedgers.length} selected)
              </p>
              <div className="flex flex-wrap gap-2">
                {currentTx.options.map((opt) => {
                  const picked = pickedLedgers.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleToggleLedger(opt)}
                      className={`px-3.5 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition cursor-pointer ${
                        picked
                          ? 'bg-[#0057FF] text-white border-[#0057FF] shadow-xs'
                          : 'bg-[#F8FAFC] text-[#0A2242] border-slate-300 hover:border-[#0057FF]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {step1Error && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800 flex items-center gap-2">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>{step1Error}</span>
                </div>
              )}
              <button
                type="button"
                onClick={verifyStep1}
                disabled={pickedLedgers.length === 0}
                className="px-4 py-2 rounded-lg bg-[#0057FF] text-white text-xs sm:text-sm font-semibold hover:bg-[#0046D6] disabled:opacity-45 cursor-pointer"
              >
                Verify Ledgers &amp; Continue
              </button>
            </div>
          )}

          {/* STEP 2: Classify Account Types */}
          {step === 2 && (
            <div className="space-y-3 rounded-xl bg-white border border-slate-200 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0A2242]">
                Step 2 — Classify each Ledger (Personal / Real / Nominal)
              </p>
              <div className="space-y-2.5">
                {currentTx.correctLedgers.map((ledger) => (
                  <div
                    key={ledger}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg bg-[#F8FAFC] border border-slate-200 p-3"
                  >
                    <span className="font-display font-bold text-sm text-[#0A2242]">{ledger}</span>
                    <div className="flex items-center gap-1.5">
                      {ACCOUNT_TYPES.map((type) => {
                        const selected = pickedClasses[ledger] === type;
                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() => {
                              setStep2Error(null);
                              setPickedClasses((p) => ({ ...p, [ledger]: type }));
                            }}
                            className={`px-3 py-1.5 rounded-md border text-xs font-semibold transition cursor-pointer ${
                              selected
                                ? 'bg-[#0057FF] text-white border-[#0057FF]'
                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            {type}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              {step2Error && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800 flex items-center gap-2">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>{step2Error}</span>
                </div>
              )}
              <button
                type="button"
                onClick={verifyStep2}
                disabled={currentTx.correctLedgers.some((l) => !pickedClasses[l])}
                className="px-4 py-2 rounded-lg bg-[#0057FF] text-white text-xs sm:text-sm font-semibold hover:bg-[#0046D6] disabled:opacity-45 cursor-pointer"
              >
                Verify Account Types
              </button>
            </div>
          )}

          {/* STEP 3: Debit / Credit */}
          {step === 3 && (
            <div className="space-y-3 rounded-xl bg-white border border-slate-200 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0A2242]">
                Step 3 — Designate Debit (Dr) or Credit (Cr)
              </p>
              <div className="space-y-2.5">
                {currentTx.correctLedgers.map((ledger) => {
                  const cls = currentTx.classifications[ledger];
                  return (
                    <div
                      key={ledger}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg bg-[#F8FAFC] border border-slate-200 p-3"
                    >
                      <div>
                        <p className="font-display font-bold text-sm text-[#0A2242]">
                          {ledger}{' '}
                          <span className="font-mono text-[11px] font-normal text-[#0057FF]">({cls})</span>
                        </p>
                        <p className="text-[11px] text-slate-500">{GOLDEN_RULE_BY_TYPE[cls]}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {(['Dr', 'Cr'] as JournalDirection[]).map((dir) => {
                          const selected = pickedDirs[ledger] === dir;
                          return (
                            <button
                              key={dir}
                              type="button"
                              onClick={() => {
                                setStep3Error(null);
                                setPickedDirs((p) => ({ ...p, [ledger]: dir }));
                              }}
                              className={`w-16 py-1.5 rounded-md border text-xs font-mono font-bold transition cursor-pointer ${
                                selected
                                  ? dir === 'Dr'
                                    ? 'bg-[#0057FF] text-white border-[#0057FF]'
                                    : 'bg-[#086D67] text-white border-[#086D67]'
                                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                              }`}
                            >
                              {dir}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
              {step3Error && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800 flex items-center gap-2">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>{step3Error}</span>
                </div>
              )}
              <button
                type="button"
                onClick={verifyStep3}
                disabled={currentTx.correctLedgers.some((l) => !pickedDirs[l])}
                className="px-4 py-2 rounded-lg bg-[#086D67] text-white text-xs sm:text-sm font-semibold hover:bg-[#065853] disabled:opacity-45 cursor-pointer"
              >
                Verify Dr / Cr &amp; Reveal Entry
              </button>
            </div>
          )}

          {/* STEP 4: Solved View + Voucher Toggle */}
          {step === 4 && (
            <div className="space-y-3 rounded-xl bg-white border border-emerald-300 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-emerald-800">
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="font-display font-bold text-sm">
                    Entry Solved! {mode === 'test' && `(+${scoreMap[txKey] ?? 100} pts)`}
                  </span>
                </div>
                <div className="inline-flex rounded-lg bg-[#F4F7FC] border border-slate-200 p-0.5">
                  <button
                    type="button"
                    onClick={() => setSolvedView('journal')}
                    className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${
                      solvedView === 'journal' ? 'bg-[#0A2242] text-white' : 'text-slate-600'
                    }`}
                  >
                    Journal Entry View
                  </button>
                  <button
                    type="button"
                    onClick={() => setSolvedView('voucher')}
                    className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${
                      solvedView === 'voucher' ? 'bg-[#0A2242] text-white' : 'text-slate-600'
                    }`}
                  >
                    Tally Prime Voucher View
                  </button>
                </div>
              </div>

              {solvedView === 'journal' ? (
                <div className="space-y-2">
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead className="bg-[#0A2242] text-white">
                        <tr>
                          <th className="px-3.5 py-2 font-semibold">Particulars</th>
                          <th className="px-3.5 py-2 font-semibold">Type</th>
                          <th className="px-3.5 py-2 font-semibold text-right">Debit (Dr)</th>
                          <th className="px-3.5 py-2 font-semibold text-right">Credit (Cr)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentTx.correctLedgers.map((ledger) => {
                          const dir = currentTx.directions[ledger];
                          const amt = currentTx.ledgerAmounts[ledger] ?? '—';
                          return (
                            <tr key={ledger} className="border-t border-slate-100">
                              <td className="px-3.5 py-2 font-semibold text-[#0A2242]">
                                {dir === 'Cr' ? `To ${ledger}` : `${ledger} A/c`}
                              </td>
                              <td className="px-3.5 py-2 font-mono text-xs text-[#0057FF]">
                                {currentTx.classifications[ledger]}
                              </td>
                              <td className="px-3.5 py-2 font-mono text-right tabular-nums text-[#0A2242]">
                                {dir === 'Dr' ? amt : '—'}
                              </td>
                              <td className="px-3.5 py-2 font-mono text-right tabular-nums text-[#086D67]">
                                {dir === 'Cr' ? amt : '—'}
                              </td>
                            </tr>
                          );
                        })}
                        <tr className="border-t-2 border-slate-300 bg-slate-50 font-mono font-bold">
                          <td colSpan={2} className="px-3.5 py-2 text-[#0A2242]">
                            Total (Double-Entry Check)
                          </td>
                          <td className="px-3.5 py-2 text-right tabular-nums text-[#0A2242]">
                            {formatIndianRupees(totals.totalDr)}
                          </td>
                          <td className="px-3.5 py-2 text-right tabular-nums text-[#086D67]">
                            {formatIndianRupees(totals.totalCr)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                    <Scale className="w-4 h-4" />
                    <span>
                      {totals.isBalanced
                        ? 'Balanced: Total Debit equals Total Credit'
                        : 'Check amounts for equilibrium'}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border-2 border-[#286699] bg-[#E9F0F6] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0F273C] text-white px-3.5 py-2 rounded">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold bg-[#FBC740] text-[#0F273C] px-2 py-0.5 rounded">
                        {voucherRec.voucherName} Voucher
                      </span>
                      <span className="text-xs text-sky-200">Recommended in Tally Prime</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold">
                      <Keyboard className="w-3.5 h-3.5" />
                      Shortcut: <kbd className="bg-white/15 px-2 py-0.5 rounded">{voucherRec.shortcutKey}</kbd>
                    </span>
                  </div>
                  <div className="space-y-1.5 bg-white border border-[#B8DDF2] rounded p-3">
                    {currentTx.correctLedgers.map((ledger) => {
                      const dir = currentTx.directions[ledger];
                      return (
                        <div key={ledger} className="flex items-center justify-between text-xs sm:text-sm font-mono">
                          <span>
                            <strong className={dir === 'Dr' ? 'text-[#0057FF]' : 'text-[#086D67]'}>{dir}</strong>{' '}
                            {ledger}
                          </span>
                          <span className="font-bold tabular-nums">{currentTx.ledgerAmounts[ledger] ?? '—'}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* Bottom Navigation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 mac-pane-border-t">
            <button
              type="button"
              onClick={resetCurrentSolver}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[9px] bg-white border border-black/10 text-[12.5px] font-semibold text-slate-700 mac-hover cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset
            </button>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => jumpToTx(txIndex - 1)}
                disabled={txIndex === 0}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[9px] text-[12.5px] font-semibold text-[#0B2342] mac-hover disabled:opacity-35 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Prev
              </button>
              <button
                type="button"
                onClick={() => jumpToTx(txIndex + 1)}
                disabled={txIndex >= transactions.length - 1}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[9px] bg-[#0B2342] text-white text-[12.5px] font-semibold hover:bg-[#14335c] disabled:bg-slate-100 disabled:text-slate-400 cursor-pointer"
              >
                Next
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Side-by-Side Hint / Solved Explanation Drawer */}
        {showSideDrawer && (
          <aside
            aria-label="Hint and accounting explanation"
            className="mac-elevated-card rounded-[16px] p-5 sm:p-6 space-y-4 mac-drawer-in lg:sticky lg:top-0 min-w-0"
          >
            {showHint && (
              <div className="space-y-1.5 pb-4 mac-pane-border-b">
                <p className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-amber-700">
                  <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                  {isMarathi ? 'मदत (Hint)' : 'Guided Hint'}
                </p>
                <p lang={isMarathi ? 'mr' : 'en'} className="text-[13px] text-[#102A4C] leading-relaxed">
                  {localized.hint}
                </p>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      {isMarathi ? 'स्पष्टीकरण' : 'Explanation'}
                    </p>
                    <p className="text-[14px] font-display font-bold text-emerald-800">
                      Double-Entry Verified
                    </p>
                  </div>
                </div>
                <p lang={isMarathi ? 'mr' : 'en'} className="text-[13px] text-[#102A4C] leading-relaxed">
                  {localized.explanation}
                </p>
                <div className="pt-3 mac-pane-border-t flex items-center justify-between text-[12px]">
                  <span className="text-slate-400">Recommended Voucher</span>
                  <span className="font-mono font-bold text-[#0B2342] inline-flex items-center gap-1.5">
                    {voucherRec.voucherName}
                    <kbd className="mac-kbd">{voucherRec.shortcutKey}</kbd>
                  </span>
                </div>
              </div>
            )}
          </aside>
        )}
        </div>
      )}
    </div>
  );
}
