import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Lightbulb,
  Maximize2,
  Minimize2,
  RotateCcw,
  ShieldAlert,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import {
  TALLY_PRIMARY_GROUPS,
  type VoucherKind,
  type VoucherShortcutKey,
} from '../../types/assignments';
import type { DemoStep } from '../../types/demo';
import { formatInr } from '../../utils/assignmentsEngine';
import { smartFilterOptions, STATE_LIST_OPTIONS } from '../../utils/tallyListHelpers';
import {
  computeExamScore,
  createInitialExamItemResults,
  EXAM_COMPANY_MARKS,
  EXAM_HINTS_PER_QUESTION,
  EXAM_LEDGER_TOTAL_MARKS,
  EXAM_SECTION_LIST,
  EXAM_SECTIONS,
  EXAM_VOUCHER_COUNT,
  EXAM_VOUCHER_TOTAL_MARKS,
  EXAM_WRONG_CLICKS_PER_HINT,
  formatExamClock,
  generateVoucherExamAttempt,
  loadExamHistory,
  normalizeExamText,
  parseExamAmount,
  saveExamHistory,
  type ExamAttemptBlueprint,
  type ExamEndedReason,
  type ExamHistoryState,
  type ExamItemResult,
  type ExamLedgerItem,
  type ExamSectionMode,
  type ExamVoucherItem,
} from '../../utils/voucherExam';
import { TallyBottomBar, TallyRightBar, TallyTopBar } from '../tally/TallyChrome';
import { TallyCompanyCreationScreen } from '../tally/TallyCompanyCreationScreen';
import { TallyGatewayScreen } from '../tally/TallyGatewayScreen';
import { TallyListOfStatesPanel } from '../tally/TallyListOfStatesPanel';
import {
  TallyLedgerCreationScreen,
  TallyMasterCreationScreen,
} from '../tally/TallyMastersScreens';
import {
  TallyAccountingVoucherScreen,
  type TallyBillMethod,
  type TallyVoucherLine,
} from '../tally/TallyAccountingVoucherScreen';
import { TallyBillWiseModal } from '../tally/TallyBillWiseModal';
import { TallyRightListPanel } from '../tally/TallyRightListPanel';
import { WalkthroughOverlay } from '../WalkthroughOverlay';

interface VoucherPracticalExamModalProps {
  userEmail?: string | null;
  onClose: () => void;
}

type ExamScreenMode = 'briefing' | 'running' | 'result';
type ExamStage =
  | 'company-create'
  | 'gateway-for-ledgers'
  | 'master-list-for-ledgers'
  | 'ledger-create'
  | 'gateway-for-vouchers'
  | 'voucher-entry';
type CompanyFieldKey = 'companyName' | 'address' | 'state' | 'email' | 'fyFrom' | 'accept';
type LedgerFieldKey = 'ledgerName' | 'ledgerUnder' | 'accept';
type ResultFilter = 'all' | 'company' | 'ledgers' | 'vouchers' | 'missed';

interface ExpectedVoucherRow {
  id: string;
  side: 'Dr' | 'Cr';
  ledger: string;
  group: string;
  amount: number;
}

type AnswerRevealPayload =
  | { kind: 'company'; blueprint: ExamAttemptBlueprint }
  | { kind: 'ledger'; item: ExamLedgerItem }
  | { kind: 'voucher'; item: ExamVoucherItem };

const SHORTCUT_TO_VOUCHER: Record<string, VoucherKind> = {
  F4: 'Contra',
  F5: 'Payment',
  F6: 'Receipt',
  F7: 'Journal',
  F8: 'Sales',
  F9: 'Purchase',
  'Alt+F5': 'Debit Note',
  'Alt+F6': 'Credit Note',
};

const VOUCHER_TO_SHORTCUT: Record<VoucherKind, VoucherShortcutKey> = {
  Contra: 'F4',
  Payment: 'F5',
  Receipt: 'F6',
  Journal: 'F7',
  Sales: 'F8',
  Purchase: 'F9',
  'Debit Note': 'Alt+F5',
  'Credit Note': 'Alt+F6',
};

const ANSWER_REVEAL_MS = 2600;

function buildExpectedRowsForTx(item: ExamVoucherItem): ExpectedVoucherRow[] {
  const rows: ExpectedVoucherRow[] = [];
  let idx = 1;
  for (const d of item.transaction.debitLines) {
    rows.push({
      id: `r${idx++}`,
      side: 'Dr',
      ledger: d.ledger,
      group: d.group,
      amount: d.amount,
    });
  }
  for (const c of item.transaction.creditLines) {
    rows.push({
      id: `r${idx++}`,
      side: 'Cr',
      ledger: c.ledger,
      group: c.group,
      amount: c.amount,
    });
  }
  return rows;
}

function getSafeStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export const VoucherPracticalExamModal: React.FC<VoucherPracticalExamModalProps> = ({
  userEmail,
  onClose,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const answerAdvanceTimerRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const lastAutoOpenedKeyRef = useRef<string>('');
  const finishedRef = useRef<boolean>(false);

  const [history, setHistory] = useState<ExamHistoryState>(() =>
    loadExamHistory(getSafeStorage(), userEmail),
  );
  const [selectedMode, setSelectedMode] = useState<ExamSectionMode>('full');
  const activeSection = EXAM_SECTIONS[selectedMode];
  const [screenMode, setScreenMode] = useState<ExamScreenMode>('briefing');
  const [examStage, setExamStage] = useState<ExamStage>('company-create');

  const [blueprint, setBlueprint] = useState<ExamAttemptBlueprint>(() =>
    generateVoucherExamAttempt(),
  );
  const [companyResult, setCompanyResult] = useState<ExamItemResult>(
    () => createInitialExamItemResults(blueprint).companyResult,
  );
  const [ledgerResults, setLedgerResults] = useState<ExamItemResult[]>(
    () => createInitialExamItemResults(blueprint).ledgerResults,
  );
  const [voucherResults, setVoucherResults] = useState<ExamItemResult[]>(
    () => createInitialExamItemResults(blueprint).voucherResults,
  );

  const [ledgerIdx, setLedgerIdx] = useState<number>(0);
  const [voucherIdx, setVoucherIdx] = useState<number>(0);

  // Countdown timer using absolute deadline timestamp
  const [deadlineTs, setDeadlineTs] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(EXAM_SECTIONS.full.durationSeconds);
  const [endedReason, setEndedReason] = useState<ExamEndedReason>('completed');
  const [timeUsedSeconds, setTimeUsedSeconds] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [confirmEndOpen, setConfirmEndOpen] = useState<boolean>(false);
  const [resultFilter, setResultFilter] = useState<ResultFilter>('all');

  // Penalty & hint state for current active item
  const [stepWrongClicks, setStepWrongClicks] = useState<number>(0);
  const [hintsRemaining, setHintsRemaining] = useState<number>(EXAM_HINTS_PER_QUESTION);
  const [hintActive, setHintActive] = useState<boolean>(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [correctFlash, setCorrectFlash] = useState<string | null>(null);
  const [answerReveal, setAnswerReveal] = useState<AnswerRevealPayload | null>(null);

  // Live exam company ledger directory (starts ONLY with pre-seeded Cash & P&L)
  const [createdLedgers, setCreatedLedgers] = useState<Array<{ name: string; group: string }>>([
    { name: 'Cash', group: 'Cash-in-Hand' },
    { name: 'Profit & Loss A/c', group: 'Primary' },
  ]);

  // Stage 1: Company Creation form state
  const [companyForm, setCompanyForm] = useState<Record<string, string>>({
    companyName: '',
    mailingName: '',
    address: '',
    state: 'Not Applicable',
    country: 'India',
    pincode: '',
    mobile: '',
    email: '',
    fyFrom: '1-Apr-26',
    booksFrom: '1-Apr-26',
  });
  const [companyField, setCompanyField] = useState<CompanyFieldKey>('companyName');
  const [stateListOpen, setStateListOpen] = useState<boolean>(false);
  const [stateSearch, setStateSearch] = useState<string>('');
  const [stateHighlightIdx, setStateHighlightIdx] = useState<number>(0);

  // Stage 2: Ledger Creation form state
  const [ledgerForm, setLedgerForm] = useState<Record<string, string>>({
    ledgerName: '',
    ledgerUnder: '',
  });
  const [ledgerField, setLedgerField] = useState<LedgerFieldKey>('ledgerName');
  const [groupListOpen, setGroupListOpen] = useState<boolean>(false);
  const [groupSearch, setGroupSearch] = useState<string>('');
  const [groupHighlightIdx, setGroupHighlightIdx] = useState<number>(0);

  // Stage 3: Voucher Entry state
  const [voucherType, setVoucherType] = useState<VoucherKind>('Payment');
  const [voucherLines, setVoucherLines] = useState<TallyVoucherLine[]>([
    { id: 'r1', side: 'Dr', ledger: '', amount: '' },
  ]);
  const [activeLineIdx, setActiveLineIdx] = useState<number>(0);
  const [activeLinePart, setActiveLinePart] = useState<'ledger' | 'amount'>('ledger');
  const [ledgerListOpenForLine, setLedgerListOpenForLine] = useState<string | null>(null);
  const [ledgerSearch, setLedgerSearch] = useState<string>('');
  const [ledgerHighlightIdx, setLedgerHighlightIdx] = useState<number>(0);
  const [narration, setNarration] = useState<string>('');
  const [voucherReadyToAccept, setVoucherReadyToAccept] = useState<boolean>(false);
  const [billModalOpen, setBillModalOpen] = useState<boolean>(false);
  const [billRefType, setBillRefType] = useState<TallyBillMethod>('New Ref');
  const [billRefValue, setBillRefValue] = useState<string>('');
  const [billConfirmed, setBillConfirmed] = useState<boolean>(false);

  const currentLedgerItem = blueprint.ledgerQueue[ledgerIdx] ?? null;
  const currentVoucherItem = blueprint.voucherQueue[voucherIdx] ?? null;

  const expectedRows = useMemo(
    () => (currentVoucherItem ? buildExpectedRowsForTx(currentVoucherItem) : []),
    [currentVoucherItem],
  );

  const liveScore = useMemo(
    () => computeExamScore(companyResult, ledgerResults, voucherResults, selectedMode),
    [companyResult, ledgerResults, voucherResults, selectedMode],
  );

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (answerAdvanceTimerRef.current) window.clearTimeout(answerAdvanceTimerRef.current);
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  // Track browser fullscreen state
  useEffect(() => {
    const handleFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handleFs);
    return () => document.removeEventListener('fullscreenchange', handleFs);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await rootRef.current?.requestFullscreen?.();
      }
    } catch {
      // Ignore fullscreen denial inside restricted iframes
    }
  };

  const showSuccessFlash = useCallback((message: string) => {
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    setCorrectFlash(message);
    flashTimerRef.current = window.setTimeout(() => setCorrectFlash(null), 1700);
  }, []);

  const resetPenaltyForStep = useCallback(() => {
    setHintActive(false);
    setStepWrongClicks(0);
    setFeedbackError(null);
  }, []);

  const resetPenaltyForNewItem = useCallback(() => {
    setHintActive(false);
    setStepWrongClicks(0);
    setHintsRemaining(EXAM_HINTS_PER_QUESTION);
    setFeedbackError(null);
    lastAutoOpenedKeyRef.current = '';
  }, []);

  // Finalize exam & persist 50-mark summary
  const finishExam = useCallback(
    (
      reason: ExamEndedReason,
      overrides?: {
        companyResult?: ExamItemResult;
        ledgerResults?: ExamItemResult[];
        voucherResults?: ExamItemResult[];
      },
    ) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      if (answerAdvanceTimerRef.current) {
        window.clearTimeout(answerAdvanceTimerRef.current);
        answerAdvanceTimerRef.current = null;
      }

      const elapsed = deadlineTs
        ? Math.min(
            activeSection.durationSeconds,
            Math.max(
              0,
              Math.round(
                (activeSection.durationSeconds * 1000 - Math.max(0, deadlineTs - Date.now())) / 1000,
              ),
            ),
          )
        : 0;

      const finalCompany: ExamItemResult =
        (overrides?.companyResult ?? companyResult).status === 'pending'
          ? { ...(overrides?.companyResult ?? companyResult), status: 'unanswered' }
          : (overrides?.companyResult ?? companyResult);

      const finalLedgers = (overrides?.ledgerResults ?? ledgerResults).map((r) =>
        r.status === 'pending' ? { ...r, status: 'unanswered' as const } : r,
      );

      const finalVouchers = (overrides?.voucherResults ?? voucherResults).map((r) =>
        r.status === 'pending' ? { ...r, status: 'unanswered' as const } : r,
      );

      const score = computeExamScore(finalCompany, finalLedgers, finalVouchers, selectedMode);

      setCompanyResult(finalCompany);
      setLedgerResults(finalLedgers);
      setVoucherResults(finalVouchers);
      setTimeUsedSeconds(elapsed);
      setEndedReason(reason);
      setAnswerReveal(null);
      setConfirmEndOpen(false);
      setScreenMode('result');

      const nextHistory = saveExamHistory(getSafeStorage(), userEmail, {
        attemptId: blueprint.attemptId,
        mode: selectedMode,
        score: score.totalMarks,
        totalMarks: activeSection.totalMarks,
        companyMarks: score.companyMarks,
        ledgerMarks: score.ledgerMarks,
        voucherMarks: score.voucherMarks,
        passed: score.passed,
        timeUsedSeconds: elapsed,
        endedReason: reason,
        completedAt: new Date().toISOString(),
      });
      setHistory(nextHistory);
    },
    [
      activeSection.durationSeconds,
      activeSection.totalMarks,
      blueprint.attemptId,
      companyResult,
      deadlineTs,
      ledgerResults,
      selectedMode,
      userEmail,
      voucherResults,
    ],
  );

  // Live 20-minute countdown timer
  useEffect(() => {
    if (screenMode !== 'running' || !deadlineTs) return;
    const tick = () => {
      const leftMs = deadlineTs - Date.now();
      const leftSecs = Math.max(0, Math.ceil(leftMs / 1000));
      setRemainingSeconds(leftSecs);
      if (leftSecs <= 0) finishExam('timeout');
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [deadlineTs, finishExam, screenMode]);

  const prepareVoucherEditorForItem = useCallback((item: ExamVoucherItem) => {
    const firstSide: 'Dr' | 'Cr' = item.transaction.debitLines.length > 0 ? 'Dr' : 'Cr';
    setVoucherLines([{ id: 'r1', side: firstSide, ledger: '', amount: '' }]);
    setActiveLineIdx(0);
    setActiveLinePart('ledger');
    setLedgerListOpenForLine(null);
    setLedgerSearch('');
    setLedgerHighlightIdx(0);
    setNarration('');
    setVoucherReadyToAccept(false);
    setBillModalOpen(false);
    setBillRefType('New Ref');
    setBillRefValue('');
    setBillConfirmed(false);
    // Start on a different voucher type when possible so learner chooses it
    setVoucherType(item.transaction.voucherType === 'Payment' ? 'Contra' : 'Payment');
  }, []);

  // Start / Retry fresh exam for the chosen section
  const startNewExam = useCallback(
    (modeOverride?: ExamSectionMode) => {
      if (answerAdvanceTimerRef.current) {
        window.clearTimeout(answerAdvanceTimerRef.current);
        answerAdvanceTimerRef.current = null;
      }
      const mode = modeOverride ?? selectedMode;
      const cfg = EXAM_SECTIONS[mode];
      setSelectedMode(mode);

      const fresh = generateVoucherExamAttempt();
      const init = createInitialExamItemResults(fresh);
      finishedRef.current = false;

      // Voucher-only mode pre-seeds every required custom ledger so learner records vouchers directly
      const initialLedgers: Array<{ name: string; group: string }> = [
        { name: 'Cash', group: 'Cash-in-Hand' },
        { name: 'Profit & Loss A/c', group: 'Primary' },
      ];
      if (mode === 'vouchers') {
        const seen = new Set(initialLedgers.map((l) => normalizeExamText(l.name)));
        for (const l of fresh.ledgerQueue) {
          const norm = normalizeExamText(l.ledgerName);
          if (!seen.has(norm)) {
            seen.add(norm);
            initialLedgers.push({ name: l.ledgerName, group: l.group });
          }
        }
      }

      setBlueprint(fresh);
      setCompanyResult(init.companyResult);
      setLedgerResults(init.ledgerResults);
      setVoucherResults(init.voucherResults);
      setLedgerIdx(0);
      setVoucherIdx(0);
      setCreatedLedgers(initialLedgers);
      setCompanyForm({
        companyName: '',
        mailingName: '',
        address: '',
        state: 'Not Applicable',
        country: 'India',
        pincode: '',
        mobile: '',
        email: '',
        fyFrom: '1-Apr-26',
        booksFrom: '1-Apr-26',
      });
      setCompanyField('companyName');
      setStateListOpen(false);
      setStateSearch('');
      setStateHighlightIdx(0);
      setLedgerForm({ ledgerName: '', ledgerUnder: '' });
      setLedgerField('ledgerName');
      setGroupListOpen(false);
      setGroupSearch('');
      setGroupHighlightIdx(0);
      if (fresh.voucherQueue[0]) {
        prepareVoucherEditorForItem(fresh.voucherQueue[0]);
      }
      setAnswerReveal(null);
      setConfirmEndOpen(false);
      setCorrectFlash(null);
      setResultFilter(mode === 'full' ? 'all' : mode);
      resetPenaltyForNewItem();

      const now = Date.now();
      setDeadlineTs(now + cfg.durationSeconds * 1000);
      setRemainingSeconds(cfg.durationSeconds);

      const initialStage: ExamStage =
        mode === 'ledgers'
          ? fresh.ledgerQueue.length > 0
            ? 'gateway-for-ledgers'
            : 'gateway-for-vouchers'
          : mode === 'vouchers'
            ? 'gateway-for-vouchers'
            : 'company-create';
      setExamStage(initialStage);
      setScreenMode('running');
    },
    [prepareVoucherEditorForItem, resetPenaltyForNewItem, selectedMode],
  );

  // Complete Company Creation (Stage 1 -> Gateway of Tally for Ledgers OR Vouchers)
  const completeCompanyStage = useCallback(
    (outcome: 'correct' | 'missed', updatedCompanyOverride?: ExamItemResult) => {
      const nextCo: ExamItemResult = {
        ...(updatedCompanyOverride ?? companyResult),
        status: outcome,
      };
      setCompanyResult(nextCo);
      setStateListOpen(false);
      resetPenaltyForNewItem();

      if (outcome === 'correct') {
        showSuccessFlash(`Company Created · +${EXAM_COMPANY_MARKS} Marks`);
      }

      if (selectedMode === 'company') {
        finishExam('completed', { companyResult: nextCo });
        return;
      }

      if (blueprint.ledgerQueue.length > 0) {
        setLedgerIdx(0);
        setLedgerForm({ ledgerName: '', ledgerUnder: '' });
        setLedgerField('ledgerName');
        setExamStage('gateway-for-ledgers');
      } else {
        setVoucherIdx(0);
        if (blueprint.voucherQueue[0]) prepareVoucherEditorForItem(blueprint.voucherQueue[0]);
        setExamStage('gateway-for-vouchers');
      }
    },
    [
      blueprint.ledgerQueue.length,
      blueprint.voucherQueue,
      companyResult,
      finishExam,
      prepareVoucherEditorForItem,
      resetPenaltyForNewItem,
      selectedMode,
      showSuccessFlash,
    ],
  );

  // Complete one Ledger item (Stage 2 -> next Ledger OR Gateway of Tally for Vouchers)
  const completeLedgerItem = useCallback(
    (outcome: 'correct' | 'missed', updatedLedgersOverride?: ExamItemResult[]) => {
      const activeItem = blueprint.ledgerQueue[ledgerIdx];
      const base = updatedLedgersOverride ?? ledgerResults;
      const nextResults = base.map((r, i) => (i === ledgerIdx ? { ...r, status: outcome } : r));
      setLedgerResults(nextResults);

      // Always register ledger into exam directory so later voucher entries stay solvable
      if (activeItem) {
        setCreatedLedgers((prev) => {
          const exists = prev.some(
            (l) => normalizeExamText(l.name) === normalizeExamText(activeItem.ledgerName),
          );
          return exists
            ? prev
            : [...prev, { name: activeItem.ledgerName, group: activeItem.group }];
        });
      }

      setGroupListOpen(false);
      setGroupSearch('');
      setGroupHighlightIdx(0);
      setLedgerForm({ ledgerName: '', ledgerUnder: '' });
      setLedgerField('ledgerName');
      resetPenaltyForNewItem();

      if (outcome === 'correct' && activeItem) {
        showSuccessFlash(`Ledger "${activeItem.ledgerName}" saved`);
      }

      if (ledgerIdx + 1 < blueprint.ledgerQueue.length) {
        setLedgerIdx(ledgerIdx + 1);
        setExamStage('ledger-create');
      } else if (selectedMode === 'ledgers') {
        finishExam('completed', { ledgerResults: nextResults });
      } else {
        // All ledgers done -> return to Gateway of Tally for Voucher phase
        setVoucherIdx(0);
        if (blueprint.voucherQueue[0]) prepareVoucherEditorForItem(blueprint.voucherQueue[0]);
        setExamStage('gateway-for-vouchers');
        showSuccessFlash('All Ledgers Created · Proceed to Vouchers');
      }
    },
    [
      blueprint.ledgerQueue,
      blueprint.voucherQueue,
      finishExam,
      ledgerIdx,
      ledgerResults,
      prepareVoucherEditorForItem,
      resetPenaltyForNewItem,
      selectedMode,
      showSuccessFlash,
    ],
  );

  // Complete one Voucher item (Stage 3 -> next Voucher OR finish exam)
  const completeVoucherItem = useCallback(
    (outcome: 'correct' | 'missed', updatedVouchersOverride?: ExamItemResult[]) => {
      const base = updatedVouchersOverride ?? voucherResults;
      const nextResults = base.map((r, i) => (i === voucherIdx ? { ...r, status: outcome } : r));
      setVoucherResults(nextResults);
      setLedgerListOpenForLine(null);
      setBillModalOpen(false);
      resetPenaltyForNewItem();

      if (outcome === 'correct') {
        showSuccessFlash(`Voucher ${voucherIdx + 1}/${EXAM_VOUCHER_COUNT} Recorded`);
      }

      if (voucherIdx + 1 >= blueprint.voucherQueue.length) {
        finishExam('completed', { voucherResults: nextResults });
        return;
      }

      const nextIdx = voucherIdx + 1;
      setVoucherIdx(nextIdx);
      prepareVoucherEditorForItem(blueprint.voucherQueue[nextIdx]);
    },
    [
      blueprint.voucherQueue,
      finishExam,
      prepareVoucherEditorForItem,
      resetPenaltyForNewItem,
      showSuccessFlash,
      voucherIdx,
      voucherResults,
    ],
  );

  // Trigger brief Answer Reveal (~2.6s) and auto-advance after exhausting both hints
  const triggerMissedAutoAdvance = useCallback(
    (
      payload: AnswerRevealPayload,
      overrides?: {
        companyResult?: ExamItemResult;
        ledgerResults?: ExamItemResult[];
        voucherResults?: ExamItemResult[];
      },
    ) => {
      setStateListOpen(false);
      setGroupListOpen(false);
      setLedgerListOpenForLine(null);
      setBillModalOpen(false);
      setHintActive(false);
      setFeedbackError(null);
      setAnswerReveal(payload);

      if (answerAdvanceTimerRef.current) window.clearTimeout(answerAdvanceTimerRef.current);
      answerAdvanceTimerRef.current = window.setTimeout(() => {
        answerAdvanceTimerRef.current = null;
        setAnswerReveal(null);
        if (payload.kind === 'company') {
          completeCompanyStage('missed', overrides?.companyResult);
        } else if (payload.kind === 'ledger') {
          completeLedgerItem('missed', overrides?.ledgerResults);
        } else {
          completeVoucherItem('missed', overrides?.voucherResults);
        }
      }, ANSWER_REVEAL_MS);
    },
    [completeCompanyStage, completeLedgerItem, completeVoucherItem],
  );

  // Record wrong click / invalid Enter against active item
  const registerWrongAttempt = useCallback(
    (reason: string) => {
      if (screenMode !== 'running' || answerReveal) return;

      const incrementMetrics = (hintSpent: boolean) => {
        if (examStage === 'company-create') {
          const next: ExamItemResult = {
            ...companyResult,
            wrongClicksTotal: companyResult.wrongClicksTotal + 1,
            hintsUsed: companyResult.hintsUsed + (hintSpent ? 1 : 0),
          };
          setCompanyResult(next);
          return { companyResult: next };
        }
        if (
          examStage === 'gateway-for-ledgers' ||
          examStage === 'master-list-for-ledgers' ||
          examStage === 'ledger-create'
        ) {
          const next = ledgerResults.map((r, i) =>
            i === ledgerIdx
              ? {
                  ...r,
                  wrongClicksTotal: r.wrongClicksTotal + 1,
                  hintsUsed: r.hintsUsed + (hintSpent ? 1 : 0),
                }
              : r,
          );
          setLedgerResults(next);
          return { ledgerResults: next };
        }
        const next = voucherResults.map((r, i) =>
          i === voucherIdx
            ? {
                ...r,
                wrongClicksTotal: r.wrongClicksTotal + 1,
                hintsUsed: r.hintsUsed + (hintSpent ? 1 : 0),
              }
            : r,
        );
        setVoucherResults(next);
        return { voucherResults: next };
      };

      const nextStepWrong = stepWrongClicks + 1;

      if (nextStepWrong >= EXAM_WRONG_CLICKS_PER_HINT) {
        if (hintsRemaining > 0) {
          const nextHints = hintsRemaining - 1;
          incrementMetrics(true);
          setHintsRemaining(nextHints);
          setStepWrongClicks(0);
          setHintActive(true);
          setFeedbackError(
            `3 wrong clicks — Hint revealed (${nextHints} hint${nextHints === 1 ? '' : 's'} left). Follow the arrow.`,
          );
        } else {
          const overrides = incrementMetrics(false);
          setStepWrongClicks(0);
          if (examStage === 'company-create') {
            triggerMissedAutoAdvance({ kind: 'company', blueprint }, overrides);
          } else if (
            (examStage === 'gateway-for-ledgers' ||
              examStage === 'master-list-for-ledgers' ||
              examStage === 'ledger-create') &&
            currentLedgerItem
          ) {
            triggerMissedAutoAdvance({ kind: 'ledger', item: currentLedgerItem }, overrides);
          } else if (currentVoucherItem) {
            triggerMissedAutoAdvance({ kind: 'voucher', item: currentVoucherItem }, overrides);
          }
        }
      } else {
        incrementMetrics(false);
        const left = EXAM_WRONG_CLICKS_PER_HINT - nextStepWrong;
        setStepWrongClicks(nextStepWrong);
        setFeedbackError(
          `${reason} · ${left} wrong click${left === 1 ? '' : 's'} left before ${
            hintsRemaining > 0 ? 'hint is revealed' : 'answer is shown'
          }.`,
        );
      }
    },
    [
      answerReveal,
      blueprint,
      companyResult,
      currentLedgerItem,
      currentVoucherItem,
      examStage,
      hintsRemaining,
      ledgerIdx,
      ledgerResults,
      screenMode,
      stepWrongClicks,
      triggerMissedAutoAdvance,
      voucherIdx,
      voucherResults,
    ],
  );

  // Manual Hint button (spends 1 hint immediately)
  const handleManualHint = useCallback(() => {
    if (screenMode !== 'running' || answerReveal || hintsRemaining <= 0 || hintActive) return;
    const nextHints = hintsRemaining - 1;
    setHintsRemaining(nextHints);
    setStepWrongClicks(0);
    setHintActive(true);
    setFeedbackError(
      `Hint revealed (${nextHints} hint${nextHints === 1 ? '' : 's'} left).`,
    );

    if (examStage === 'company-create') {
      setCompanyResult((prev) => ({ ...prev, hintsUsed: prev.hintsUsed + 1 }));
    } else if (
      examStage === 'gateway-for-ledgers' ||
      examStage === 'master-list-for-ledgers' ||
      examStage === 'ledger-create'
    ) {
      setLedgerResults((prev) =>
        prev.map((r, i) => (i === ledgerIdx ? { ...r, hintsUsed: r.hintsUsed + 1 } : r)),
      );
    } else {
      setVoucherResults((prev) =>
        prev.map((r, i) => (i === voucherIdx ? { ...r, hintsUsed: r.hintsUsed + 1 } : r)),
      );
    }
  }, [answerReveal, examStage, hintActive, hintsRemaining, ledgerIdx, screenMode, voucherIdx]);

  // Filtered dropdown lists
  const filteredStates = useMemo(
    () => smartFilterOptions(STATE_LIST_OPTIONS, stateSearch),
    [stateSearch],
  );
  const filteredGroups = useMemo(
    () => smartFilterOptions(TALLY_PRIMARY_GROUPS, groupSearch),
    [groupSearch],
  );
  const availableLedgerNames = useMemo(
    () => createdLedgers.map((l) => l.name).sort((a, b) => a.localeCompare(b)),
    [createdLedgers],
  );
  const filteredLedgers = useMemo(
    () => smartFilterOptions(availableLedgerNames, ledgerSearch),
    [availableLedgerNames, ledgerSearch],
  );

  const getCurBalanceLabel = useCallback(
    (ledgerName: string) => {
      const match = createdLedgers.find(
        (l) => normalizeExamText(l.name) === normalizeExamText(ledgerName),
      );
      return match ? `Under: ${match.group}` : undefined;
    },
    [createdLedgers],
  );

  // Active target & hint instruction (ONLY visible when hintActive === true!)
  const activeStepMeta = useMemo<{
    target: string;
    title: string;
    instruction: string;
    screenType: DemoStep['screenType'];
    shortcut: string;
  }>(() => {
    if (examStage === 'company-create') {
      const map: Record<CompanyFieldKey, { title: string; instruction: string; shortcut: string }> = {
        companyName: {
          title: 'Enter Company Name',
          instruction: `Type "${blueprint.company.name}" and press Enter.`,
          shortcut: 'Enter',
        },
        address: {
          title: 'Enter Address',
          instruction: 'Type any address (typos allowed) and press Enter.',
          shortcut: 'Enter',
        },
        state: {
          title: 'Select State',
          instruction: `Choose "${blueprint.companyState}" from List of States.`,
          shortcut: 'Enter',
        },
        email: {
          title: 'Enter E-mail',
          instruction: 'Type any e-mail (typos allowed) and press Enter.',
          shortcut: 'Enter',
        },
        fyFrom: {
          title: 'Confirm FY Date',
          instruction: `Confirm "${blueprint.company.fyStartDate}" by clicking it or pressing Enter.`,
          shortcut: 'Enter',
        },
        accept: {
          title: 'Save Company',
          instruction: 'Click "A: Accept" or press Ctrl+A.',
          shortcut: 'Ctrl+A',
        },
      };
      return { target: companyField, screenType: 'company-creation', ...map[companyField] };
    }

    if (examStage === 'gateway-for-ledgers') {
      return {
        target: 'gwCreate',
        screenType: 'gateway',
        title: 'Open Master Creation',
        instruction: 'Click "Create" (or press C) under Masters to create missing ledgers first.',
        shortcut: 'C',
      };
    }

    if (examStage === 'master-list-for-ledgers') {
      return {
        target: 'masterLedger',
        screenType: 'master-creation',
        title: 'Select Ledger',
        instruction: 'Click "Ledger" (or press L) under Accounting Masters.',
        shortcut: 'L',
      };
    }

    if (examStage === 'ledger-create' && currentLedgerItem) {
      const map: Record<LedgerFieldKey, { title: string; instruction: string; shortcut: string }> = {
        ledgerName: {
          title: 'Enter Ledger Name',
          instruction: `Type "${currentLedgerItem.ledgerName}" and press Enter.`,
          shortcut: 'Enter',
        },
        ledgerUnder: {
          title: 'Select Primary Group',
          instruction: `Pick "${currentLedgerItem.group}" from List of Groups.`,
          shortcut: 'Enter',
        },
        accept: {
          title: 'Save Ledger',
          instruction: 'Click "A: Accept" or press Ctrl+A.',
          shortcut: 'Ctrl+A',
        },
      };
      return { target: ledgerField, screenType: 'ledger-creation', ...map[ledgerField] };
    }

    if (examStage === 'gateway-for-vouchers') {
      return {
        target: 'gwVouchers',
        screenType: 'gateway',
        title: 'Open Vouchers',
        instruction: 'Click "Vouchers" (or press V) under Transactions to start recording vouchers.',
        shortcut: 'V',
      };
    }

    if (examStage === 'voucher-entry' && currentVoucherItem) {
      const tx = currentVoucherItem.transaction;
      if (voucherType !== tx.voucherType) {
        return {
          target: 'vchTypeBadge',
          screenType: 'voucher-journal',
          title: `Switch to ${tx.voucherType}`,
          instruction: `Press ${tx.shortcut} or click "${tx.shortcut}: ${tx.voucherType}" on the right button bar.`,
          shortcut: tx.shortcut,
        };
      }
      if (voucherReadyToAccept) {
        return {
          target: 'accept',
          screenType: 'voucher-journal',
          title: 'Accept Voucher',
          instruction: 'Click "A: Accept" or press Ctrl+A.',
          shortcut: 'Ctrl+A',
        };
      }
      if (billModalOpen) {
        return {
          target: 'billRef',
          screenType: 'voucher-journal',
          title: 'Bill-wise Details',
          instruction: `Set "${tx.billRefType ?? 'New Ref'}" and Bill No. "${tx.billRef ?? ''}".`,
          shortcut: 'Enter',
        };
      }
      const expRow = expectedRows[activeLineIdx];
      const liveLine = voucherLines[activeLineIdx];
      if (expRow && liveLine) {
        if (activeLinePart === 'ledger') {
          return {
            target: `vchLedger-${liveLine.id}`,
            screenType: 'voucher-journal',
            title: `Select ${expRow.side} Ledger`,
            instruction: `Choose "${expRow.ledger}" (${expRow.group}).`,
            shortcut: 'Enter',
          };
        }
        return {
          target: `vchAmount-${liveLine.id}`,
          screenType: 'voucher-journal',
          title: `Enter ${expRow.side} Amount`,
          instruction: `Type ₹${formatInr(expRow.amount)} for "${expRow.ledger}" and press Enter.`,
          shortcut: 'Enter',
        };
      }
    }

    return {
      target: 'accept',
      screenType: 'voucher-journal',
      title: 'Accept',
      instruction: 'Press Ctrl+A or click A: Accept.',
      shortcut: 'Ctrl+A',
    };
  }, [
    activeLineIdx,
    activeLinePart,
    billModalOpen,
    blueprint.company.fyStartDate,
    blueprint.company.name,
    blueprint.companyState,
    companyField,
    currentLedgerItem,
    currentVoucherItem,
    examStage,
    expectedRows,
    ledgerField,
    voucherLines,
    voucherReadyToAccept,
    voucherType,
  ]);

  // Auto-focus active input / auto-open side list once per field transition
  useEffect(() => {
    if (screenMode !== 'running' || answerReveal || confirmEndOpen) return;

    const transitionKey = `${examStage}|${ledgerIdx}|${voucherIdx}|${activeStepMeta.target}`;
    const alreadyOpened = lastAutoOpenedKeyRef.current === transitionKey;

    const raf = window.requestAnimationFrame(() => {
      if (examStage === 'company-create') {
        if (companyField === 'state') {
          if (!alreadyOpened) {
            lastAutoOpenedKeyRef.current = transitionKey;
            setStateSearch('');
            setStateHighlightIdx(0);
            setStateListOpen(true);
          }
          return;
        }
        if (companyField === 'accept') {
          (stageRef.current?.querySelector('[data-walkthrough-target="accept"]') as HTMLElement | null)?.focus({
            preventScroll: true,
          });
          return;
        }
        const idMap: Record<Exclude<CompanyFieldKey, 'state' | 'accept'>, string> = {
          companyName: 'tally-company-name',
          address: 'tally-address',
          email: 'tally-email',
          fyFrom: 'tally-fy-from',
        };
        const el = document.getElementById(idMap[companyField]) as HTMLElement | null;
        if (el && !alreadyOpened) {
          lastAutoOpenedKeyRef.current = transitionKey;
          el.focus({ preventScroll: true });
          if (el instanceof HTMLInputElement) el.select();
        }
        return;
      }

      if (examStage === 'ledger-create') {
        if (ledgerField === 'ledgerUnder') {
          if (!alreadyOpened) {
            lastAutoOpenedKeyRef.current = transitionKey;
            setGroupSearch('');
            setGroupHighlightIdx(0);
            setGroupListOpen(true);
          }
          return;
        }
        if (ledgerField === 'accept') {
          (stageRef.current?.querySelector('[data-walkthrough-target="accept"]') as HTMLElement | null)?.focus({
            preventScroll: true,
          });
          return;
        }
        const el = document.getElementById('ledger-name') as HTMLElement | null;
        if (el && !alreadyOpened) {
          lastAutoOpenedKeyRef.current = transitionKey;
          el.focus({ preventScroll: true });
          if (el instanceof HTMLInputElement) el.select();
        }
        return;
      }

      if (
        examStage === 'voucher-entry' &&
        currentVoucherItem &&
        voucherType === currentVoucherItem.transaction.voucherType
      ) {
        if (voucherReadyToAccept) {
          (stageRef.current?.querySelector('[data-walkthrough-target="accept"]') as HTMLElement | null)?.focus({
            preventScroll: true,
          });
          return;
        }
        if (billModalOpen) return;
        const line = voucherLines[activeLineIdx];
        if (!line) return;
        if (activeLinePart === 'ledger') {
          if (!alreadyOpened) {
            lastAutoOpenedKeyRef.current = transitionKey;
            setLedgerSearch('');
            setLedgerHighlightIdx(0);
            setLedgerListOpenForLine(line.id);
          }
        } else if (!alreadyOpened) {
          // Only focus & select ONCE when entering the amount cell so typing multi-digit numbers (e.g. 10,000) never overwrites itself
          lastAutoOpenedKeyRef.current = transitionKey;
          const amtEl = document.getElementById(`vch-amount-${line.id}`) as HTMLInputElement | null;
          if (amtEl) {
            amtEl.focus({ preventScroll: true });
            amtEl.select();
          }
        }
      }
    });

    return () => window.cancelAnimationFrame(raf);
  }, [
    activeLineIdx,
    activeLinePart,
    activeStepMeta.target,
    answerReveal,
    billModalOpen,
    companyField,
    confirmEndOpen,
    currentVoucherItem,
    examStage,
    ledgerField,
    ledgerIdx,
    screenMode,
    voucherIdx,
    voucherLines,
    voucherReadyToAccept,
    voucherType,
  ]);

  // Stage 1: Company Creation handlers (STRICT Name & State, FLEXIBLE Address & E-mail!)
  const handleSelectStateOption = useCallback(
    (selected: string) => {
      if (normalizeExamText(selected) === normalizeExamText(blueprint.companyState)) {
        setCompanyForm((prev) => ({ ...prev, state: selected }));
        setStateListOpen(false);
        setStateSearch('');
        resetPenaltyForStep();
        setCompanyField('email');
      } else {
        registerWrongAttempt(`"${selected}" is not the correct state`);
      }
    },
    [blueprint.companyState, registerWrongAttempt, resetPenaltyForStep],
  );

  const handleAcceptCompany = useCallback(() => {
    const nameOk =
      normalizeExamText(companyForm.companyName) === normalizeExamText(blueprint.company.name);
    const stateOk =
      normalizeExamText(companyForm.state) === normalizeExamText(blueprint.companyState);

    // Address and E-mail are intentionally flexible (typos/incomplete still allowed!)
    if (nameOk && stateOk) {
      completeCompanyStage('correct');
    } else if (!nameOk) {
      registerWrongAttempt('Company Name must match accurately');
    } else {
      registerWrongAttempt('Select the correct State before accepting');
    }
  }, [
    blueprint.company.name,
    blueprint.companyState,
    companyForm.companyName,
    companyForm.state,
    completeCompanyStage,
    registerWrongAttempt,
  ]);

  const handleCompanyEnter = useCallback(() => {
    if (companyField === 'companyName') {
      if (
        normalizeExamText(companyForm.companyName) === normalizeExamText(blueprint.company.name)
      ) {
        resetPenaltyForStep();
        setCompanyField('address');
      } else {
        registerWrongAttempt('Company Name does not match');
      }
    } else if (companyField === 'address') {
      // Flexible: allow typos, partial or incomplete address — proceed directly with zero penalty
      resetPenaltyForStep();
      setCompanyField('state');
    } else if (companyField === 'state') {
      if (!stateListOpen) {
        setStateSearch('');
        setStateHighlightIdx(0);
        setStateListOpen(true);
      }
    } else if (companyField === 'email') {
      // Flexible: allow typos, partial or incomplete email — proceed directly with zero penalty
      resetPenaltyForStep();
      setCompanyField('fyFrom');
    } else if (companyField === 'fyFrom') {
      resetPenaltyForStep();
      setCompanyField('accept');
    } else if (companyField === 'accept') {
      handleAcceptCompany();
    }
  }, [
    blueprint.company.name,
    companyField,
    companyForm.companyName,
    handleAcceptCompany,
    registerWrongAttempt,
    resetPenaltyForStep,
    stateListOpen,
  ]);

  // Stage 2: Ledger Creation handlers
  const handleSelectGroupOption = useCallback(
    (selected: string) => {
      if (!currentLedgerItem) return;
      if (normalizeExamText(selected) === normalizeExamText(currentLedgerItem.group)) {
        setLedgerForm((prev) => ({ ...prev, ledgerUnder: selected }));
        setGroupListOpen(false);
        setGroupSearch('');
        resetPenaltyForStep();
        setLedgerField('accept');
      } else {
        registerWrongAttempt(`"${selected}" is not the correct group`);
      }
    },
    [currentLedgerItem, registerWrongAttempt, resetPenaltyForStep],
  );

  const handleAcceptLedger = useCallback(() => {
    if (!currentLedgerItem) return;
    const nameOk =
      normalizeExamText(ledgerForm.ledgerName) === normalizeExamText(currentLedgerItem.ledgerName);
    const groupOk =
      normalizeExamText(ledgerForm.ledgerUnder) === normalizeExamText(currentLedgerItem.group);

    if (!nameOk || !groupOk) {
      registerWrongAttempt('Enter the exact ledger name and group first');
      return;
    }
    completeLedgerItem('correct');
  }, [completeLedgerItem, currentLedgerItem, ledgerForm, registerWrongAttempt]);

  const handleLedgerEnter = useCallback(() => {
    if (!currentLedgerItem) return;
    if (ledgerField === 'ledgerName') {
      if (
        normalizeExamText(ledgerForm.ledgerName) === normalizeExamText(currentLedgerItem.ledgerName)
      ) {
        resetPenaltyForStep();
        setLedgerField('ledgerUnder');
      } else {
        registerWrongAttempt('Ledger Name does not match');
      }
    } else if (ledgerField === 'ledgerUnder') {
      if (!groupListOpen) {
        setGroupSearch('');
        setGroupHighlightIdx(0);
        setGroupListOpen(true);
      }
    } else if (ledgerField === 'accept') {
      handleAcceptLedger();
    }
  }, [
    currentLedgerItem,
    groupListOpen,
    handleAcceptLedger,
    ledgerField,
    ledgerForm.ledgerName,
    registerWrongAttempt,
    resetPenaltyForStep,
  ]);

  // Stage 3: Voucher Entry handlers
  const handleVoucherShortcut = useCallback(
    (shortcutKey: string) => {
      if (examStage !== 'voucher-entry' || !currentVoucherItem || answerReveal) return;
      const targetKind = SHORTCUT_TO_VOUCHER[shortcutKey];
      if (!targetKind) return;

      if (targetKind === currentVoucherItem.transaction.voucherType) {
        setVoucherType(targetKind);
        resetPenaltyForStep();
      } else {
        registerWrongAttempt(`${shortcutKey} (${targetKind}) is the wrong voucher type`);
      }
    },
    [answerReveal, currentVoucherItem, examStage, registerWrongAttempt, resetPenaltyForStep],
  );

  const handleSelectVoucherLedger = useCallback(
    (lineId: string, selectedLedger: string) => {
      const expRow = expectedRows[activeLineIdx];
      if (!expRow) return;
      if (normalizeExamText(selectedLedger) === normalizeExamText(expRow.ledger)) {
        setVoucherLines((prev) =>
          prev.map((l) => (l.id === lineId ? { ...l, ledger: selectedLedger } : l)),
        );
        setLedgerListOpenForLine(null);
        setLedgerSearch('');
        resetPenaltyForStep();
        setActiveLinePart('amount');
      } else {
        registerWrongAttempt(`"${selectedLedger}" is not the expected ${expRow.side} ledger`);
      }
    },
    [activeLineIdx, expectedRows, registerWrongAttempt, resetPenaltyForStep],
  );

  const advanceAfterLineAmount = useCallback(
    (completedIdx: number) => {
      const nextIdx = completedIdx + 1;
      if (nextIdx < expectedRows.length) {
        const nextExp = expectedRows[nextIdx];
        setVoucherLines((prev) => {
          if (prev[nextIdx]) return prev;
          return [...prev, { id: nextExp.id, side: nextExp.side, ledger: '', amount: '' }];
        });
        setActiveLineIdx(nextIdx);
        setActiveLinePart('ledger');
      } else {
        setVoucherReadyToAccept(true);
      }
    },
    [expectedRows],
  );

  const handleVoucherAmountEnter = useCallback(
    (lineId: string) => {
      if (!currentVoucherItem) return;
      const expRow = expectedRows[activeLineIdx];
      const liveLine = voucherLines[activeLineIdx];
      if (!expRow || !liveLine || liveLine.id !== lineId) return;

      const typedNum = parseExamAmount(liveLine.amount);
      if (!Number.isFinite(typedNum) || Math.abs(typedNum - expRow.amount) >= 0.01) {
        registerWrongAttempt('Amount is incorrect');
        return;
      }

      setVoucherLines((prev) =>
        prev.map((l) =>
          l.id === lineId
            ? {
                ...l,
                amount: expRow.amount.toLocaleString('en-IN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }),
              }
            : l,
        ),
      );
      resetPenaltyForStep();

      const tx = currentVoucherItem.transaction;
      const needsBill =
        Boolean(tx.billRef && tx.billRefType) &&
        !billConfirmed &&
        normalizeExamText(expRow.ledger) ===
          normalizeExamText(tx.billPartyLedger ?? expRow.ledger);

      if (needsBill) {
        setBillRefType(tx.billRefType ?? 'New Ref');
        setBillRefValue('');
        setBillModalOpen(true);
        return;
      }

      advanceAfterLineAmount(activeLineIdx);
    },
    [
      activeLineIdx,
      advanceAfterLineAmount,
      billConfirmed,
      currentVoucherItem,
      expectedRows,
      registerWrongAttempt,
      resetPenaltyForStep,
      voucherLines,
    ],
  );

  const handleBillAccept = useCallback(() => {
    if (!currentVoucherItem) return;
    const tx = currentVoucherItem.transaction;
    const typeOk = billRefType === (tx.billRefType ?? 'New Ref');
    const refOk =
      normalizeExamText(billRefValue).replace(/^bill\s*(no\.?)?\s*:?\s*/i, '') ===
      normalizeExamText(tx.billRef ?? '');
    if (!typeOk || !refOk) {
      registerWrongAttempt('Bill-wise details do not match');
      return;
    }
    setBillConfirmed(true);
    setBillModalOpen(false);
    resetPenaltyForStep();
    advanceAfterLineAmount(activeLineIdx);
  }, [
    activeLineIdx,
    advanceAfterLineAmount,
    billRefType,
    billRefValue,
    currentVoucherItem,
    registerWrongAttempt,
    resetPenaltyForStep,
  ]);

  const handleAcceptVoucher = useCallback(() => {
    if (!currentVoucherItem) return;
    if (voucherType !== currentVoucherItem.transaction.voucherType) {
      registerWrongAttempt('Select the correct voucher type first');
      return;
    }
    if (!voucherReadyToAccept) {
      registerWrongAttempt('Complete all debit and credit entries before accepting');
      return;
    }
    completeVoucherItem('correct');
  }, [completeVoucherItem, currentVoucherItem, registerWrongAttempt, voucherReadyToAccept, voucherType]);

  // Unified keyboard listener (Enter, Arrows, prefix search, Gateway C/V, List of Masters L, F4-F9, Ctrl+A)
  useEffect(() => {
    if (screenMode !== 'running' || answerReveal || confirmEndOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      // Ctrl+A accepts the active form screen
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
        const activeTag = document.activeElement?.tagName;
        const readyToAccept =
          (examStage === 'company-create' && companyField === 'accept') ||
          (examStage === 'ledger-create' && ledgerField === 'accept') ||
          (examStage === 'voucher-entry' && voucherReadyToAccept);
        if (readyToAccept || (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA')) {
          e.preventDefault();
          if (examStage === 'company-create') handleAcceptCompany();
          else if (examStage === 'ledger-create') handleAcceptLedger();
          else if (examStage === 'voucher-entry') handleAcceptVoucher();
        }
        return;
      }

      if (e.key === 'Escape') {
        if (stateListOpen) {
          e.preventDefault();
          setStateListOpen(false);
        } else if (groupListOpen) {
          e.preventDefault();
          setGroupListOpen(false);
        } else if (ledgerListOpenForLine) {
          e.preventDefault();
          setLedgerListOpenForLine(null);
        } else if (billModalOpen) {
          e.preventDefault();
          setBillModalOpen(false);
        }
        return;
      }

      // Gateway of Tally & List of Masters hotkeys
      if (examStage === 'gateway-for-ledgers' && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        if (e.key.toLowerCase() === 'c') {
          resetPenaltyForStep();
          setExamStage('master-list-for-ledgers');
        } else {
          registerWrongAttempt('Wrong option selected on Gateway of Tally');
        }
        return;
      }

      if (examStage === 'master-list-for-ledgers' && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        if (e.key.toLowerCase() === 'l') {
          resetPenaltyForStep();
          setExamStage('ledger-create');
        } else {
          registerWrongAttempt('Wrong master type selected');
        }
        return;
      }

      if (examStage === 'gateway-for-vouchers' && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        if (e.key.toLowerCase() === 'v') {
          resetPenaltyForStep();
          setExamStage('voucher-entry');
        } else {
          registerWrongAttempt('Wrong option selected on Gateway of Tally');
        }
        return;
      }

      // Dropdown list keyboard navigation
      if (stateListOpen) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setStateHighlightIdx((i) => Math.min(filteredStates.length - 1, i + 1));
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setStateHighlightIdx((i) => Math.max(0, i - 1));
        } else if (e.key === 'Enter') {
          e.preventDefault();
          const chosen = filteredStates[stateHighlightIdx];
          if (chosen) handleSelectStateOption(chosen);
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          setStateSearch((s) => s.slice(0, -1));
          setStateHighlightIdx(0);
        } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          setStateSearch((s) => s + e.key);
          setStateHighlightIdx(0);
        }
        return;
      }

      if (groupListOpen) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setGroupHighlightIdx((i) => Math.min(filteredGroups.length - 1, i + 1));
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setGroupHighlightIdx((i) => Math.max(0, i - 1));
        } else if (e.key === 'Enter') {
          e.preventDefault();
          const chosen = filteredGroups[groupHighlightIdx];
          if (chosen) handleSelectGroupOption(chosen);
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          setGroupSearch((s) => s.slice(0, -1));
          setGroupHighlightIdx(0);
        } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          setGroupSearch((s) => s + e.key);
          setGroupHighlightIdx(0);
        }
        return;
      }

      if (ledgerListOpenForLine) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setLedgerHighlightIdx((i) => Math.min(filteredLedgers.length - 1, i + 1));
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setLedgerHighlightIdx((i) => Math.max(0, i - 1));
        } else if (e.key === 'Enter') {
          e.preventDefault();
          const chosen = filteredLedgers[ledgerHighlightIdx];
          if (chosen) handleSelectVoucherLedger(ledgerListOpenForLine, chosen);
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          setLedgerSearch((s) => s.slice(0, -1));
          setLedgerHighlightIdx(0);
        } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          setLedgerSearch((s) => s + e.key);
          setLedgerHighlightIdx(0);
        }
        return;
      }

      // Voucher F-keys during Voucher Entry
      if (examStage === 'voucher-entry' && !billModalOpen) {
        if (e.altKey && (e.key === 'F5' || e.key === 'F6')) {
          e.preventDefault();
          handleVoucherShortcut(`Alt+${e.key}`);
          return;
        }
        if (!e.altKey && !e.ctrlKey && /^F[4-9]$/.test(e.key)) {
          e.preventDefault();
          handleVoucherShortcut(e.key);
          return;
        }
      }

      // Enter key progression
      if (e.key === 'Enter' && !billModalOpen) {
        const activeTag = document.activeElement?.tagName;
        if (
          activeTag === 'BUTTON' &&
          (document.activeElement as HTMLElement).dataset.examChrome === 'true'
        ) {
          return;
        }
        if (examStage === 'company-create') {
          e.preventDefault();
          handleCompanyEnter();
        } else if (examStage === 'ledger-create') {
          e.preventDefault();
          handleLedgerEnter();
        } else if (examStage === 'voucher-entry' && currentVoucherItem) {
          if (voucherReadyToAccept) {
            e.preventDefault();
            handleAcceptVoucher();
          } else if (voucherType === currentVoucherItem.transaction.voucherType) {
            const liveLine = voucherLines[activeLineIdx];
            if (liveLine && activeLinePart === 'ledger') {
              e.preventDefault();
              setLedgerSearch('');
              setLedgerHighlightIdx(0);
              setLedgerListOpenForLine(liveLine.id);
            } else if (liveLine && activeLinePart === 'amount') {
              e.preventDefault();
              handleVoucherAmountEnter(liveLine.id);
            }
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeLineIdx,
    activeLinePart,
    answerReveal,
    billModalOpen,
    companyField,
    confirmEndOpen,
    currentVoucherItem,
    examStage,
    filteredGroups,
    filteredLedgers,
    filteredStates,
    groupHighlightIdx,
    groupListOpen,
    handleAcceptCompany,
    handleAcceptLedger,
    handleAcceptVoucher,
    handleCompanyEnter,
    handleLedgerEnter,
    handleSelectGroupOption,
    handleSelectStateOption,
    handleSelectVoucherLedger,
    handleVoucherAmountEnter,
    handleVoucherShortcut,
    ledgerField,
    ledgerHighlightIdx,
    ledgerListOpenForLine,
    registerWrongAttempt,
    resetPenaltyForStep,
    screenMode,
    stateHighlightIdx,
    stateListOpen,
    voucherLines,
    voucherReadyToAccept,
    voucherType,
  ]);

  // Catch wrong clicks on TallyPrime screens without penalizing inputs, dropdowns, or chrome buttons
  const handleStageClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (screenMode !== 'running' || answerReveal || confirmEndOpen) return;
    const target = e.target as HTMLElement | null;
    if (!target) return;

    if (
      target.closest(
        'input, textarea, select, [data-dropdown-open="true"], [data-exam-safe="true"], [role="dialog"]',
      )
    ) {
      return;
    }

    const clickedTarget = target.closest('[data-walkthrough-target]') as HTMLElement | null;
    if (clickedTarget) {
      const key = clickedTarget.getAttribute('data-walkthrough-target');
      if (key === activeStepMeta.target) return;
      registerWrongAttempt('Wrong option clicked');
      return;
    }

    if (target.closest('button')) return;
    registerWrongAttempt('Wrong click inside TallyPrime screen');
  };

  // Minimal header text: ONLY the current task/transaction title (NO default step instructions!)
  const headerTaskInfo = useMemo(() => {
    if (examStage === 'company-create') {
      return {
        badge: 'COMPANY',
        title: `Create Company: "${blueprint.company.name}" (${blueprint.companyState})`,
        suffix: null as string | null,
        sub: `Addr: ${blueprint.company.address} · Email: ${blueprint.company.email} · FY ${blueprint.company.fyStartDate}`,
      };
    }
    if (
      (examStage === 'gateway-for-ledgers' ||
        examStage === 'master-list-for-ledgers' ||
        examStage === 'ledger-create') &&
      currentLedgerItem
    ) {
      return {
        badge: `LEDGER ${ledgerIdx + 1}/${blueprint.ledgerQueue.length}`,
        title: `Tx ${currentLedgerItem.txNumber}: ${currentLedgerItem.txPrompt}`,
        suffix: `(${currentLedgerItem.ledgerName})`,
        sub: null,
      };
    }
    if (currentVoucherItem) {
      return {
        badge: `VOUCHER ${voucherIdx + 1}/${EXAM_VOUCHER_COUNT}`,
        title: currentVoucherItem.prompt,
        suffix: null as string | null,
        sub: currentVoucherItem.transaction.billRef
          ? `Bill Ref: ${currentVoucherItem.transaction.billRefType} ${currentVoucherItem.transaction.billRef}`
          : null,
      };
    }
    return { badge: 'EXAM', title: '', suffix: null as string | null, sub: null };
  }, [
    blueprint.company.address,
    blueprint.company.email,
    blueprint.company.fyStartDate,
    blueprint.company.name,
    blueprint.companyState,
    blueprint.ledgerQueue.length,
    currentLedgerItem,
    currentVoucherItem,
    examStage,
    ledgerIdx,
    voucherIdx,
  ]);

  const warningThreshold = Math.min(180, Math.floor(activeSection.durationSeconds * 0.3));
  const timerState =
    remainingSeconds <= 60
      ? 'urgent'
      : remainingSeconds <= warningThreshold
        ? 'warning'
        : 'normal';
  const wrongClicksRemaining = Math.max(0, EXAM_WRONG_CLICKS_PER_HINT - stepWrongClicks);

  const hintOverlayStep = useMemo<DemoStep>(
    () => ({
      id: `exam-hint-${examStage}-${activeStepMeta.target}`,
      screenType: activeStepMeta.screenType,
      screenshotUrl: null,
      title: activeStepMeta.title,
      instruction: activeStepMeta.instruction,
      shortcut: activeStepMeta.shortcut,
      hotspot: { top: 0, left: 0, width: 0, height: 0 },
      tooltipPosition: 'right',
    }),
    [activeStepMeta, examStage],
  );

  // Current TallyPrime screen type for top/right chrome
  const currentScreenType =
    examStage === 'company-create'
      ? 'company-creation'
      : examStage === 'gateway-for-ledgers' || examStage === 'gateway-for-vouchers'
        ? 'gateway'
        : examStage === 'master-list-for-ledgers'
          ? 'master-creation'
          : examStage === 'ledger-create'
            ? 'ledger-creation'
            : 'voucher-journal';

  const currentSubTitle =
    examStage === 'company-create'
      ? 'Company Creation'
      : examStage === 'gateway-for-ledgers' || examStage === 'gateway-for-vouchers'
        ? 'Gateway of Tally'
        : examStage === 'master-list-for-ledgers'
          ? 'Master Creation'
          : examStage === 'ledger-create'
            ? 'Ledger Creation'
            : 'Accounting Voucher Creation';

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Module 4 Practical Exam"
      className="fixed inset-0 z-50 bg-[#f3f3f3] flex flex-col overflow-hidden text-[#0f172a]"
    >
      {/* ===================== BRIEFING SCREEN ===================== */}
      {screenMode === 'briefing' && (
        <div className="flex-1 overflow-y-auto flex items-center justify-center p-4 sm:p-6 bg-[#f3f3f3]">
          <div className="w-full max-w-[720px] bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-200">
              <div className="text-xs font-mono font-semibold text-[#0969E8] flex flex-wrap items-center gap-x-2">
                <span>MODULE 4</span>
                <span aria-hidden="true">·</span>
                <span>PRACTICAL EXAM</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {activeSection.totalMarks} MARKS · {activeSection.durationLabel}
                </span>
              </div>
              <h1 className="font-display text-2xl font-extrabold text-[#0B2342] mt-1">
                Voucher Types Practical Exam
              </h1>
              <p className="text-sm text-[#475569] mt-1 leading-relaxed">
                Choose the full exam or practice any single section under timed TallyPrime conditions.
              </p>
            </div>

            {/* 4 Selectable Exam Section Cards */}
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
              <div className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-3">
                Select Exam Section
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Exam section">
                {EXAM_SECTION_LIST.map((cfg) => {
                  const isSelected = selectedMode === cfg.mode;
                  const savedBest =
                    cfg.mode === 'full'
                      ? (history.bestByMode.full ?? history.bestScore)
                      : history.bestByMode[cfg.mode];
                  const hasBest = typeof savedBest === 'number' && savedBest > 0;
                  return (
                    <button
                      key={cfg.mode}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setSelectedMode(cfg.mode)}
                      className={`text-left rounded-lg border p-3.5 transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                        isSelected
                          ? 'border-[#0969E8] bg-[#F0F7FF] ring-1 ring-[#0969E8]'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[11px] font-bold text-[#0969E8]">
                              0{cfg.number}
                            </span>
                            <span className="text-sm font-bold text-[#0B2342]">{cfg.label}</span>
                          </div>
                          <p className="text-xs text-[#475569] mt-1 leading-snug">
                            {cfg.description}
                          </p>
                        </div>
                        {isSelected ? (
                          <CheckCircle2 className="w-4 h-4 text-[#0969E8] shrink-0 mt-0.5" aria-hidden="true" />
                        ) : (
                          <span
                            className="w-4 h-4 rounded-full border border-slate-300 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 text-[11.5px] font-mono tabular-nums">
                        <span className="font-bold text-[#0B2342]">
                          {cfg.totalMarks} Marks · {cfg.durationLabel}
                        </span>
                        <span className={hasBest ? 'text-[#059669] font-semibold' : 'text-[#64748B]'}>
                          {hasBest ? `Best ${savedBest}/${cfg.totalMarks}` : `Pass ${cfg.passMarks}/${cfg.totalMarks}`}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="px-6 py-4 space-y-2 text-xs sm:text-[13px] text-[#334155]">
              <div className="flex items-center justify-between gap-2 mb-1">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  {activeSection.label} Rules
                </h2>
                <span className="text-xs font-mono font-semibold text-[#059669] tabular-nums">
                  Pass Mark: {activeSection.passMarks}/{activeSection.totalMarks}
                </span>
              </div>
              {(selectedMode === 'full' || selectedMode === 'company') && (
                <div className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#0969E8] mt-0.5 shrink-0">01</span>
                  <span>
                    <strong>Company Creation ({EXAM_COMPANY_MARKS} Marks):</strong> Company Name and State are checked strictly. Typos or partial entries in Address and E-mail still proceed cleanly.
                  </span>
                </div>
              )}
              {(selectedMode === 'full' || selectedMode === 'ledgers') && (
                <div className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#0969E8] mt-0.5 shrink-0">
                    {selectedMode === 'full' ? '02' : '01'}
                  </span>
                  <span>
                    <strong>Ledger Creation ({EXAM_LEDGER_TOTAL_MARKS} Marks):</strong> From Gateway of Tally, create every missing custom ledger. Matching is case-insensitive and the ledger name appears in blue brackets in the header.
                  </span>
                </div>
              )}
              {(selectedMode === 'full' || selectedMode === 'vouchers') && (
                <div className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#0969E8] mt-0.5 shrink-0">
                    {selectedMode === 'full' ? '03' : '01'}
                  </span>
                  <span>
                    <strong>Voucher Creation ({EXAM_VOUCHER_TOTAL_MARKS} Marks):</strong>{' '}
                    {selectedMode === 'vouchers'
                      ? 'All required ledgers are already created. Start directly from Gateway of Tally and record 14 random vouchers.'
                      : 'Return to Gateway of Tally and record all 14 random voucher transactions one by one.'}
                  </span>
                </div>
              )}
              <div className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-bold text-[#0969E8] mt-0.5 shrink-0">
                  {selectedMode === 'full' ? '04' : '02'}
                </span>
                <span>
                  <strong>3 Wrong Clicks → 1 Hint (2 Hints each):</strong> After spending both hints and missing again, the answer appears briefly and advances. At <strong>00:00</strong>, the exam closes automatically.
                </span>
              </div>
            </div>

            <div className="px-6 py-4 bg-white border-t border-slate-200 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="h-[38px] px-4 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-[#334155] cursor-pointer"
              >
                Back to Module 4
              </button>
              <button
                type="button"
                onClick={() => startNewExam(selectedMode)}
                className="h-[38px] px-5 rounded-lg bg-[#0969E8] hover:bg-[#0756C2] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <Clock className="w-4 h-4" aria-hidden="true" />
                <span>
                  Begin {activeSection.shortLabel} ({activeSection.durationLabel})
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== RUNNING EXAM ===================== */}
      {screenMode === 'running' && (
        <>
          {/* Minimal Single-Row Header: ONLY current phase + transaction title (NO default step instructions) */}
          <header
            data-exam-safe="true"
            className="min-h-[48px] bg-white border-b border-slate-200 px-2.5 sm:px-3.5 py-1.5 flex items-center justify-between gap-2.5 shrink-0"
          >
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                data-exam-chrome="true"
                onClick={() => setConfirmEndOpen(true)}
                className="h-[28px] px-2.5 rounded-[4px] border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#334155] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>End</span>
              </button>
              <span className="font-mono text-[11px] font-bold text-[#0969E8] whitespace-nowrap">
                {headerTaskInfo.badge}
              </span>
            </div>

            <div className="min-w-0 flex-1 text-center px-1">
              <div className="flex items-center justify-center gap-1 min-w-0 text-[12.5px] sm:text-[13px] font-bold text-[#0B2342]">
                <span className="truncate min-w-0">{headerTaskInfo.title}</span>
                {headerTaskInfo.suffix && (
                  <span className="shrink-0 whitespace-nowrap text-[#0969E8]">
                    {headerTaskInfo.suffix}
                  </span>
                )}
              </div>
              {headerTaskInfo.sub && (
                <div className="text-[10.5px] text-[#64748B] truncate tabular-nums">
                  {headerTaskInfo.sub}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0 text-xs">
              <span
                className={`font-mono font-semibold tabular-nums whitespace-nowrap hidden md:inline-flex items-center gap-1 ${
                  wrongClicksRemaining === 1 ? 'text-rose-700' : 'text-[#475569]'
                }`}
                title="Wrong clicks remaining before hint is revealed"
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{wrongClicksRemaining}/3</span>
              </span>

              <button
                type="button"
                data-exam-chrome="true"
                disabled={hintsRemaining === 0 || hintActive}
                onClick={handleManualHint}
                className={`h-[26px] px-2 rounded-[4px] border text-[11.5px] font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                  hintActive
                    ? 'border-[#F2BA8C] bg-[#FFF1E5] text-[#9A3412] cursor-default'
                    : hintsRemaining === 0
                      ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'border-slate-200 bg-white hover:bg-[#FFF1E5] text-[#0B2342]'
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="font-mono tabular-nums">
                  Hint {hintsRemaining}/{EXAM_HINTS_PER_QUESTION}
                </span>
              </button>

              <span className="font-mono font-bold text-[#059669] tabular-nums whitespace-nowrap hidden sm:inline">
                {liveScore.totalMarks}/{activeSection.totalMarks}
              </span>

              <span
                className={`font-mono font-bold tabular-nums whitespace-nowrap inline-flex items-center gap-1 ${
                  timerState === 'urgent'
                    ? 'text-rose-700'
                    : timerState === 'warning'
                      ? 'text-amber-700'
                      : 'text-[#0B2342]'
                }`}
                aria-label={`Time remaining ${formatExamClock(remainingSeconds)}`}
              >
                {timerState === 'urgent' ? (
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{formatExamClock(remainingSeconds)}</span>
              </span>

              <button
                type="button"
                data-exam-chrome="true"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                className="h-[26px] w-[26px] rounded-[4px] border border-slate-200 hover:bg-slate-50 inline-flex items-center justify-center text-[#334155] cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </header>

          {/* Show feedback strip ONLY on wrong click OR brief success flash — NO default step instructions */}
          {(feedbackError || correctFlash) && (
            <div
              data-exam-safe="true"
              className={`shrink-0 px-3.5 py-1 text-[11.5px] border-b flex items-center gap-1.5 font-semibold ${
                feedbackError
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              {feedbackError ? (
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-rose-600" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
              )}
              <span className="truncate">{feedbackError ?? correctFlash}</span>
            </div>
          )}

          {/* Authentic TallyPrime Stage */}
          <div
            ref={stageRef}
            onClickCapture={handleStageClickCapture}
            className="relative flex-1 min-h-0 flex flex-col overflow-hidden bg-[#152b3d]"
          >
            <TallyTopBar
              screenType={currentScreenType}
              subTitle={currentSubTitle}
              companyHeaderLabel={examStage === 'company-create' ? undefined : blueprint.company.name}
            />

            <div className="relative flex-1 min-h-0 flex overflow-hidden">
              <div className="relative flex-1 min-w-0 flex flex-col overflow-hidden">
                {/* Stage 1: Company Creation */}
                {examStage === 'company-create' && (
                  <>
                    <TallyCompanyCreationScreen
                      formState={companyForm}
                      activeField={companyField}
                      highlightTarget={hintActive ? activeStepMeta.target : undefined}
                      isStateListOpen={stateListOpen}
                      onToggleStateList={() => {
                        setStateSearch('');
                        setStateHighlightIdx(0);
                        setStateListOpen((v) => !v);
                      }}
                      onFieldChange={(key, value) => {
                        setFeedbackError(null);
                        setCompanyForm((prev) => ({ ...prev, [key]: value }));
                      }}
                      onTargetClick={() => {
                        if (companyField === 'fyFrom') {
                          resetPenaltyForStep();
                          setCompanyField('accept');
                        }
                      }}
                    />
                    {stateListOpen && (
                      <TallyListOfStatesPanel
                        options={filteredStates}
                        highlightedIndex={stateHighlightIdx}
                        selectedValue={companyForm.state || 'Not Applicable'}
                        searchQuery={stateSearch}
                        onSearchChange={(q) => {
                          setStateSearch(q);
                          setStateHighlightIdx(0);
                        }}
                        onHighlightIndexChange={setStateHighlightIdx}
                        onSelect={handleSelectStateOption}
                        onClose={() => setStateListOpen(false)}
                      />
                    )}
                  </>
                )}

                {/* Stage 2a & Stage 3a: Authentic Gateway of Tally */}
                {(examStage === 'gateway-for-ledgers' || examStage === 'gateway-for-vouchers') && (
                  <TallyGatewayScreen
                    companyName={blueprint.company.name}
                    showCompanyDropdown={false}
                    allowUnguidedClicks
                    highlightTarget={hintActive ? activeStepMeta.target : undefined}
                    onSelectGatewayCreate={() => {
                      if (examStage === 'gateway-for-ledgers') {
                        resetPenaltyForStep();
                        setExamStage('master-list-for-ledgers');
                      } else {
                        registerWrongAttempt('All ledgers are already created — open Vouchers');
                      }
                    }}
                    onSelectGatewayVouchers={() => {
                      if (examStage === 'gateway-for-vouchers') {
                        resetPenaltyForStep();
                        setExamStage('voucher-entry');
                      } else {
                        registerWrongAttempt('Create all missing ledgers first under Masters');
                      }
                    }}
                  />
                )}

                {/* Stage 2b: List of Masters */}
                {examStage === 'master-list-for-ledgers' && (
                  <TallyMasterCreationScreen
                    companyName={blueprint.company.name}
                    financialYear={blueprint.company.financialYear}
                    allowUnguidedClicks
                    highlightTarget={hintActive ? activeStepMeta.target : undefined}
                    onSelectLedger={() => {
                      resetPenaltyForStep();
                      setExamStage('ledger-create');
                    }}
                    onSelectGroup={() => registerWrongAttempt('Wrong master selected')}
                    onSelectCostCategory={() => registerWrongAttempt('Wrong master selected')}
                    onSelectCostCentre={() => registerWrongAttempt('Wrong master selected')}
                    onSelectStockGroup={() => registerWrongAttempt('Wrong master selected')}
                    onSelectStockCategory={() => registerWrongAttempt('Wrong master selected')}
                    onSelectStockItem={() => registerWrongAttempt('Wrong master selected')}
                    onSelectUnit={() => registerWrongAttempt('Wrong master selected')}
                    onSelectGodown={() => registerWrongAttempt('Wrong master selected')}
                    onSelectTdsNop={() => registerWrongAttempt('Wrong master selected')}
                  />
                )}

                {/* Stage 2c: Ledger Creation */}
                {examStage === 'ledger-create' && currentLedgerItem && (
                  <>
                    <TallyLedgerCreationScreen
                      mode="standard"
                      showOpeningBalanceBox={false}
                      companyState={blueprint.companyState}
                      fyStartDate="1-Apr-26"
                      formState={ledgerForm}
                      activeField={ledgerField}
                      highlightTarget={hintActive ? activeStepMeta.target : undefined}
                      openListKey={groupListOpen ? 'ledgerUnder' : null}
                      onFieldChange={(key, value) => {
                        setFeedbackError(null);
                        setLedgerForm((prev) => ({ ...prev, [key]: value }));
                      }}
                      onToggleList={(key) => {
                        if (key === 'ledgerUnder') {
                          setGroupSearch('');
                          setGroupHighlightIdx(0);
                          setGroupListOpen((v) => !v);
                        }
                      }}
                    />
                    {groupListOpen && (
                      <TallyRightListPanel
                        title="List of Groups"
                        options={filteredGroups}
                        highlightedIndex={groupHighlightIdx}
                        selectedValue={ledgerForm.ledgerUnder}
                        searchQuery={groupSearch}
                        onSearchChange={(q) => {
                          setGroupSearch(q);
                          setGroupHighlightIdx(0);
                        }}
                        onHighlightIndexChange={setGroupHighlightIdx}
                        onSelect={handleSelectGroupOption}
                        onClose={() => setGroupListOpen(false)}
                      />
                    )}
                  </>
                )}

                {/* Stage 3b: Accounting Voucher Entry */}
                {examStage === 'voucher-entry' && currentVoucherItem && (
                  <>
                    <TallyAccountingVoucherScreen
                      voucherType={voucherType}
                      voucherNo={String(voucherIdx + 1)}
                      dateValue={currentVoucherItem.transaction.date ?? '1-Apr-26'}
                      lines={voucherLines}
                      narration={narration}
                      highlightTarget={hintActive ? activeStepMeta.target : undefined}
                      openListTarget={ledgerListOpenForLine}
                      isOverlayOpen={billModalOpen}
                      billAllocation={
                        currentVoucherItem.transaction.billRef
                          ? {
                              enabled: true,
                              confirmed: billConfirmed,
                              partyLedger: currentVoucherItem.transaction.billPartyLedger,
                              refType: billRefType,
                              refNo: billRefValue,
                            }
                          : undefined
                      }
                      onLedgerClick={(lineId) => {
                        if (voucherType !== currentVoucherItem.transaction.voucherType) {
                          registerWrongAttempt('Select the correct voucher type first');
                          return;
                        }
                        setLedgerSearch('');
                        setLedgerHighlightIdx(0);
                        setLedgerListOpenForLine((prev) => (prev === lineId ? null : lineId));
                      }}
                      onAmountChange={(lineId, value) => {
                        setFeedbackError(null);
                        setVoucherLines((prev) =>
                          prev.map((l) => (l.id === lineId ? { ...l, amount: value } : l)),
                        );
                      }}
                      onAmountEnter={handleVoucherAmountEnter}
                      onNarrationChange={setNarration}
                      onNarrationEnter={handleAcceptVoucher}
                      onBillClick={() => {
                        if (currentVoucherItem.transaction.billRef) setBillModalOpen(true);
                      }}
                      getCurBalance={getCurBalanceLabel}
                    />

                    {ledgerListOpenForLine && (
                      <TallyRightListPanel
                        title="List of Ledger Accounts"
                        options={filteredLedgers}
                        highlightedIndex={ledgerHighlightIdx}
                        selectedValue={
                          voucherLines.find((l) => l.id === ledgerListOpenForLine)?.ledger ?? ''
                        }
                        searchQuery={ledgerSearch}
                        utilityLinks={['Create']}
                        onSearchChange={(q) => {
                          setLedgerSearch(q);
                          setLedgerHighlightIdx(0);
                        }}
                        onHighlightIndexChange={setLedgerHighlightIdx}
                        onSelect={(val) => handleSelectVoucherLedger(ledgerListOpenForLine, val)}
                        onClose={() => setLedgerListOpenForLine(null)}
                      />
                    )}

                    {billModalOpen && (
                      <TallyBillWiseModal
                        partyName={
                          currentVoucherItem.transaction.billPartyLedger ??
                          voucherLines[activeLineIdx]?.ledger ??
                          ''
                        }
                        amount={expectedRows[activeLineIdx]?.amount ?? 0}
                        side={expectedRows[activeLineIdx]?.side ?? 'Dr'}
                        dateValue={currentVoucherItem.transaction.date ?? '1-Apr-26'}
                        billRefType={billRefType}
                        billRef={billRefValue}
                        pendingBills={[]}
                        onChangeRefType={setBillRefType}
                        onChangeBillRef={setBillRefValue}
                        onAccept={handleBillAccept}
                        onClose={() => setBillModalOpen(false)}
                      />
                    )}
                  </>
                )}
              </div>

              <TallyRightBar
                screenType={currentScreenType}
                activeVoucherKey={
                  examStage === 'voucher-entry' ? VOUCHER_TO_SHORTCUT[voucherType] : undefined
                }
                allowAllRightButtons={examStage === 'voucher-entry'}
                onTriggerShortcut={(key) => {
                  if (examStage === 'voucher-entry') handleVoucherShortcut(key);
                }}
              />
            </div>

            <TallyBottomBar
              highlightTarget={hintActive && activeStepMeta.target === 'accept' ? 'accept' : undefined}
              onAccept={() => {
                if (examStage === 'company-create') handleAcceptCompany();
                else if (examStage === 'ledger-create') handleAcceptLedger();
                else if (examStage === 'voucher-entry') handleAcceptVoucher();
              }}
              onQuit={() => setConfirmEndOpen(true)}
            />

            {/* Hint Overlay — ONLY rendered after 3 wrong clicks or manual Hint click */}
            {hintActive && !answerReveal && !confirmEndOpen && (
              <WalkthroughOverlay
                step={hintOverlayStep}
                stepIndex={0}
                totalSteps={1}
                stepLabel="Hint"
                highlightTarget={activeStepMeta.target}
                stageRef={stageRef}
                validationError={null}
              />
            )}

            {/* Brief Answer Reveal Overlay (~2.6s) after exhausting both hints */}
            {answerReveal && (
              <div
                data-exam-safe="true"
                className="absolute inset-0 z-40 bg-slate-900/55 flex items-center justify-center p-4"
              >
                <div className="w-full max-w-[520px] bg-white border border-rose-200 rounded-xl shadow-xl overflow-hidden">
                  <div className="px-5 py-3.5 bg-rose-50 border-b border-rose-200 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
                      <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>2 Hints Used — Moving to Next</span>
                    </div>
                    <span className="text-xs font-mono text-rose-700">Advancing...</span>
                  </div>

                  <div className="p-5 space-y-2.5 text-xs text-[#0B2342]">
                    {answerReveal.kind === 'company' && (
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1">
                        <div><strong>Company Name:</strong> {answerReveal.blueprint.company.name}</div>
                        <div><strong>State:</strong> {answerReveal.blueprint.companyState}</div>
                        <div><strong>FY From:</strong> {answerReveal.blueprint.company.fyStartDate}</div>
                      </div>
                    )}
                    {answerReveal.kind === 'ledger' && (
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1">
                        <div><strong>Ledger Name:</strong> {answerReveal.item.ledgerName}</div>
                        <div><strong>Under Primary Group:</strong> {answerReveal.item.group}</div>
                      </div>
                    )}
                    {answerReveal.kind === 'voucher' && (
                      <>
                        <div className="font-semibold">
                          Voucher: {answerReveal.item.transaction.voucherType}{' '}
                          <span className="font-mono text-[#0969E8]">
                            ({answerReveal.item.transaction.shortcut})
                          </span>
                        </div>
                        <table className="w-full border border-slate-200 bg-white">
                          <thead className="bg-slate-100">
                            <tr>
                              <th className="py-1.5 px-2.5 text-left w-10">Dr/Cr</th>
                              <th className="py-1.5 px-2.5 text-left">Ledger (Group)</th>
                              <th className="py-1.5 px-2.5 text-right">Amount</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {answerReveal.item.transaction.debitLines.map((d, i) => (
                              <tr key={`d-${i}`}>
                                <td className="py-1.5 px-2.5 font-mono font-bold">Dr</td>
                                <td className="py-1.5 px-2.5">
                                  {d.ledger} <span className="text-slate-500">({d.group})</span>
                                </td>
                                <td className="py-1.5 px-2.5 text-right font-mono tabular-nums">
                                  ₹{formatInr(d.amount)}
                                </td>
                              </tr>
                            ))}
                            {answerReveal.item.transaction.creditLines.map((c, i) => (
                              <tr key={`c-${i}`}>
                                <td className="py-1.5 px-2.5 font-mono font-bold">Cr</td>
                                <td className="py-1.5 px-2.5">
                                  {c.ledger} <span className="text-slate-500">({c.group})</span>
                                </td>
                                <td className="py-1.5 px-2.5 text-right font-mono tabular-nums">
                                  ₹{formatInr(c.amount)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Safe End Exam Confirmation */}
            {confirmEndOpen && (
              <div
                data-exam-safe="true"
                className="absolute inset-0 z-40 bg-slate-900/50 flex items-center justify-center p-4"
              >
                <div className="w-full max-w-[400px] bg-white border border-slate-200 rounded-xl shadow-xl p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <h2 className="text-base font-bold text-[#0B2342]">
                        End {activeSection.label} Early?
                      </h2>
                      <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                        Any remaining unanswered items in this section will score 0 marks and your result screen will open immediately.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmEndOpen(false)}
                      className="h-[34px] px-3.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#334155] cursor-pointer"
                    >
                      Continue Exam
                    </button>
                    <button
                      type="button"
                      onClick={() => finishExam('ended-early')}
                      className="h-[34px] px-3.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                    >
                      End &amp; See Result
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* ===================== RESULT SCREEN ===================== */}
      {screenMode === 'result' && (
        <div className="flex-1 overflow-y-auto bg-[#f3f3f3] p-4 sm:p-6">
          <div className="max-w-[940px] mx-auto space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div
                className={`px-6 py-5 border-b flex flex-wrap items-center justify-between gap-4 ${
                  liveScore.passed
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-rose-50 border-rose-200'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  {liveScore.passed ? (
                    <Trophy className="w-8 h-8 text-emerald-600 shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-8 h-8 text-rose-600 shrink-0" aria-hidden="true" />
                  )}
                  <div>
                    <div
                      className={`text-xs font-mono font-bold uppercase tracking-wider ${
                        liveScore.passed ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {activeSection.label.toUpperCase()} · {liveScore.passed ? 'PASSED' : 'NEEDS RETRY'} · PASS MARK {liveScore.passMarks}/{liveScore.maxMarks}
                    </div>
                    <h1 className="font-display text-2xl font-extrabold text-[#0B2342]">
                      {liveScore.passed
                        ? `${activeSection.label} Passed`
                        : 'Below Pass Mark — Review & Retry'}
                    </h1>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-mono text-3xl font-extrabold text-[#0B2342] tabular-nums">
                    {liveScore.totalMarks} / {liveScore.maxMarks}
                  </div>
                  <div className="text-xs font-mono text-[#475569] tabular-nums">
                    {liveScore.percent}% ·{' '}
                    {endedReason === 'timeout'
                      ? 'Time Expired'
                      : endedReason === 'ended-early'
                        ? 'Ended Early'
                        : 'Completed'}
                  </div>
                </div>
              </div>

              {/* Section-Scoped Score Breakdown */}
              <div
                className={`px-6 py-4 grid gap-4 text-xs border-b border-slate-200 ${
                  selectedMode === 'full' ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-3'
                }`}
              >
                {(selectedMode === 'full' || selectedMode === 'company') && (
                  <div>
                    <div className="text-[#64748B]">Company Creation</div>
                    <div className="font-mono font-bold text-base text-[#0B2342] tabular-nums mt-0.5">
                      {liveScore.companyMarks} / {EXAM_COMPANY_MARKS}
                    </div>
                  </div>
                )}
                {(selectedMode === 'full' || selectedMode === 'ledgers') && (
                  <div>
                    <div className="text-[#64748B]">
                      Ledgers ({liveScore.ledgersCorrect}/{liveScore.ledgersTotal})
                    </div>
                    <div className="font-mono font-bold text-base text-[#0B2342] tabular-nums mt-0.5">
                      {liveScore.ledgerMarks} / {EXAM_LEDGER_TOTAL_MARKS}
                    </div>
                  </div>
                )}
                {(selectedMode === 'full' || selectedMode === 'vouchers') && (
                  <div>
                    <div className="text-[#64748B]">
                      Vouchers ({liveScore.vouchersCorrect}/{liveScore.vouchersTotal})
                    </div>
                    <div className="font-mono font-bold text-base text-[#0B2342] tabular-nums mt-0.5">
                      {liveScore.voucherMarks} / {EXAM_VOUCHER_TOTAL_MARKS}
                    </div>
                  </div>
                )}
                <div>
                  <div className="text-[#64748B]">Time Used</div>
                  <div className="font-mono font-bold text-base text-[#0B2342] tabular-nums mt-0.5">
                    {formatExamClock(timeUsedSeconds)} / {activeSection.durationLabel}
                  </div>
                </div>
                <div>
                  <div className="text-[#64748B]">Best Score</div>
                  <div className="font-mono font-bold text-base text-[#0B2342] tabular-nums mt-0.5">
                    {(selectedMode === 'full'
                      ? (history.bestByMode.full ?? history.bestScore)
                      : (history.bestByMode[selectedMode] ?? 0))}{' '}
                    / {activeSection.totalMarks}
                  </div>
                </div>
              </div>

              <div className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {(selectedMode === 'full'
                    ? ([
                        ['all', 'All'],
                        ['company', 'Company (5)'],
                        ['ledgers', `Ledgers (${blueprint.ledgerQueue.length})`],
                        ['vouchers', `Vouchers (${EXAM_VOUCHER_COUNT})`],
                        ['missed', 'Missed / Unanswered'],
                      ] as Array<[ResultFilter, string]>)
                    : ([
                        [selectedMode, `All (${activeSection.shortLabel})`],
                        ['missed', 'Missed / Unanswered'],
                      ] as Array<[ResultFilter, string]>)
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setResultFilter(key)}
                      className={`h-[28px] px-2.5 rounded-md border font-semibold cursor-pointer ${
                        resultFilter === key
                          ? 'bg-[#0B2342] text-white border-[#0B2342]'
                          : 'bg-white text-[#475569] border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setScreenMode('briefing')}
                    className="h-[34px] px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#334155] cursor-pointer"
                  >
                    Change Section
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-[34px] px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#334155] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Back to Module 4</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startNewExam(selectedMode)}
                    className="h-[34px] px-4 rounded-lg bg-[#0969E8] hover:bg-[#0756C2] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Retry {activeSection.shortLabel}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Review Sections */}
            <div className="space-y-3">
              {/* Company Creation Review */}
              {(selectedMode === 'full' || selectedMode === 'company') &&
                (resultFilter === 'all' ||
                  resultFilter === 'company' ||
                  (resultFilter === 'missed' && companyResult.status !== 'correct')) && (
                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-bold text-[#0B2342]">
                      Stage 1 · Company Creation ({EXAM_COMPANY_MARKS} Marks)
                    </div>
                    <span
                      className={`text-xs font-mono font-bold inline-flex items-center gap-1 ${
                        companyResult.status === 'correct' ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {companyResult.status === 'correct' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {companyResult.status === 'correct'
                          ? `Correct · ${EXAM_COMPANY_MARKS}/${EXAM_COMPANY_MARKS}`
                          : `${companyResult.status === 'missed' ? 'Missed' : 'Unanswered'} · 0/${EXAM_COMPANY_MARKS}`}
                      </span>
                    </span>
                  </div>
                  <div className="text-xs text-[#475569] bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 flex flex-wrap gap-x-4 gap-y-1">
                    <span><strong>Name:</strong> {blueprint.company.name}</span>
                    <span><strong>State:</strong> {blueprint.companyState}</span>
                    <span><strong>FY:</strong> {blueprint.company.fyStartDate}</span>
                    <span className="font-mono">
                      Hints: {companyResult.hintsUsed}/{EXAM_HINTS_PER_QUESTION} · Wrong clicks: {companyResult.wrongClicksTotal}
                    </span>
                  </div>
                </div>
              )}

              {/* Ledger Creation Review */}
              {(selectedMode === 'full' || selectedMode === 'ledgers') &&
                (resultFilter === 'all' || resultFilter === 'ledgers' || resultFilter === 'missed') &&
                blueprint.ledgerQueue
                  .map((item, idx) => ({ item, res: ledgerResults[idx] }))
                  .filter(({ res }) => resultFilter !== 'missed' || res.status !== 'correct')
                  .length > 0 && (
                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold text-[#0B2342]">
                        Stage 2 · Ledger Creation ({liveScore.ledgerMarks} / {EXAM_LEDGER_TOTAL_MARKS} Marks)
                      </h2>
                      <span className="text-xs font-mono text-[#64748B] tabular-nums">
                        {liveScore.ledgersCorrect}/{liveScore.ledgersTotal} created
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs border border-slate-200 bg-white">
                        <thead className="bg-slate-50 text-[#0B2342]">
                          <tr>
                            <th className="py-1.5 px-2.5 text-left w-14">Tx</th>
                            <th className="py-1.5 px-2.5 text-left">Ledger Name</th>
                            <th className="py-1.5 px-2.5 text-left">Under Primary Group</th>
                            <th className="py-1.5 px-2.5 text-center w-24">Hints / Err</th>
                            <th className="py-1.5 px-2.5 text-right w-28">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {blueprint.ledgerQueue
                            .map((item, idx) => ({ item, res: ledgerResults[idx] }))
                            .filter(({ res }) => resultFilter !== 'missed' || res.status !== 'correct')
                            .map(({ item, res }) => (
                              <tr key={item.id}>
                                <td className="py-1.5 px-2.5 font-mono text-[#0969E8]">Tx {item.txNumber}</td>
                                <td className="py-1.5 px-2.5 font-semibold text-[#0B2342]">{item.ledgerName}</td>
                                <td className="py-1.5 px-2.5 text-[#475569]">{item.group}</td>
                                <td className="py-1.5 px-2.5 text-center font-mono tabular-nums text-[#64748B]">
                                  {res.hintsUsed}/{EXAM_HINTS_PER_QUESTION} · {res.wrongClicksTotal}
                                </td>
                                <td
                                  className={`py-1.5 px-2.5 text-right font-mono font-bold ${
                                    res.status === 'correct' ? 'text-emerald-700' : 'text-rose-700'
                                  }`}
                                >
                                  {res.status === 'correct'
                                    ? 'Correct'
                                    : res.status === 'missed'
                                      ? 'Missed'
                                      : 'Unanswered'}
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

              {/* Voucher Creation Review */}
              {(selectedMode === 'full' || selectedMode === 'vouchers') &&
                (resultFilter === 'all' || resultFilter === 'vouchers' || resultFilter === 'missed') &&
                blueprint.voucherQueue
                  .map((item, idx) => ({ item, res: voucherResults[idx] }))
                  .filter(({ res }) => resultFilter !== 'missed' || res.status !== 'correct')
                  .map(({ item, res }) => (
                    <div
                      key={item.id}
                      className="bg-white border border-slate-200 rounded-xl p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#64748B]">
                            <span className="font-mono font-bold text-[#0969E8]">
                              Voucher {item.txNumber}/{EXAM_VOUCHER_COUNT}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>Case {item.sourceCaseCode}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              Hints: {res.hintsUsed}/{EXAM_HINTS_PER_QUESTION}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              Wrong clicks: {res.wrongClicksTotal}
                            </span>
                          </div>
                          <div className="text-sm font-bold text-[#0B2342] mt-0.5">{item.prompt}</div>
                        </div>
                        <span
                          className={`text-xs font-mono font-bold inline-flex items-center gap-1 shrink-0 ${
                            res.status === 'correct' ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {res.status === 'correct' ? (
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>
                            {res.status === 'correct'
                              ? 'Correct'
                              : res.status === 'missed'
                                ? 'Missed'
                                : 'Unanswered'}
                          </span>
                        </span>
                      </div>

                      <div className="overflow-x-auto">
                        <div className="text-xs text-[#475569] mb-1">
                          <strong>Voucher Type:</strong> {item.transaction.voucherType}{' '}
                          <span className="font-mono text-[#0969E8]">
                            ({item.transaction.shortcut})
                          </span>
                          {item.transaction.billRef && (
                            <>
                              {' '}· <strong>Bill Ref:</strong> {item.transaction.billRefType} {item.transaction.billRef}
                            </>
                          )}
                        </div>
                        <table className="w-full text-xs border border-slate-200 bg-white">
                          <thead className="bg-slate-50 text-[#0B2342]">
                            <tr>
                              <th className="py-1 px-2.5 text-left w-12">Dr/Cr</th>
                              <th className="py-1 px-2.5 text-left">Ledger</th>
                              <th className="py-1 px-2.5 text-left">Under Group</th>
                              <th className="py-1 px-2.5 text-right">Amount</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {item.transaction.debitLines.map((d, idx) => (
                              <tr key={`d-${idx}`}>
                                <td className="py-1 px-2.5 font-mono font-bold">Dr</td>
                                <td className="py-1 px-2.5 font-medium text-[#0B2342]">{d.ledger}</td>
                                <td className="py-1 px-2.5 text-[#64748B]">{d.group}</td>
                                <td className="py-1 px-2.5 text-right font-mono tabular-nums">
                                  ₹{formatInr(d.amount)}
                                </td>
                              </tr>
                            ))}
                            {item.transaction.creditLines.map((c, idx) => (
                              <tr key={`c-${idx}`}>
                                <td className="py-1 px-2.5 font-mono font-bold">Cr</td>
                                <td className="py-1 px-2.5 font-medium text-[#0B2342]">{c.ledger}</td>
                                <td className="py-1 px-2.5 text-[#64748B]">{c.group}</td>
                                <td className="py-1 px-2.5 text-right font-mono tabular-nums">
                                  ₹{formatInr(c.amount)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
