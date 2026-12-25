import type {
  CompanyParticulars,
  VoucherCaseAssignment,
  VoucherTaskItem,
} from '../types/assignments';
import { SESSION_SEVEN_EXAMPLES } from '../data/sessionSevenExamplesData';
import { buildVoucherCompanyParticulars } from './assignmentWalkthrough';

export const EXAM_TOPIC_ID = 'm4-voucher-practical-exam';
export const EXAM_DURATION_SECONDS = 50 * 60; // 50 minutes
export const EXAM_COMPANY_MARKS = 5;
export const EXAM_LEDGER_TOTAL_MARKS = 15;
export const EXAM_VOUCHER_TOTAL_MARKS = 30;
export const EXAM_TOTAL_MARKS = EXAM_COMPANY_MARKS + EXAM_LEDGER_TOTAL_MARKS + EXAM_VOUCHER_TOTAL_MARKS; // 50
export const EXAM_PASS_MARKS = 30; // 60% of 50
export const EXAM_VOUCHER_COUNT = 14;
export const EXAM_WRONG_CLICKS_PER_HINT = 3;
export const EXAM_HINTS_PER_QUESTION = 2;

const PRE_SEEDED_LEDGERS = new Set(['cash', 'profit & loss a/c', 'profit and loss a/c']);

export interface ExamLedgerItem {
  id: string;
  index: number;
  ledgerName: string;
  group: string;
  txNumber: number; // 1..14
  sourceCaseCode: string;
  txPrompt: string;
}

export interface ExamVoucherItem {
  id: string;
  index: number; // 0..13
  txNumber: number; // 1..14
  sourceCaseId: string;
  sourceCaseCode: string;
  sourceCompanyName: string;
  prompt: string;
  transaction: VoucherTaskItem;
  allLedgers: Array<{ ledgerName: string; group: string }>;
}

export interface ExamAttemptBlueprint {
  attemptId: string;
  createdAt: string;
  sourceCaseCode: string;
  company: CompanyParticulars;
  companyState: string;
  /** Phase 2: All missing custom ledgers ordered transaction-by-transaction (15 marks pool) */
  ledgerQueue: ExamLedgerItem[];
  /** Phase 3: All 14 randomly drawn self-contained vouchers (30 marks pool) */
  voucherQueue: ExamVoucherItem[];
}

export type ExamItemStatus = 'pending' | 'correct' | 'missed' | 'unanswered';

export interface ExamItemResult {
  id: string;
  status: ExamItemStatus;
  wrongClicksTotal: number;
  hintsUsed: number;
}

export type ExamSectionMode = 'full' | 'company' | 'ledgers' | 'vouchers';

export interface ExamSectionConfig {
  mode: ExamSectionMode;
  number: string;
  label: string;
  shortLabel: string;
  description: string;
  totalMarks: number;
  durationSeconds: number;
  durationLabel: string;
  passMarks: number;
}

export const EXAM_SECTIONS: Record<ExamSectionMode, ExamSectionConfig> = {
  full: {
    mode: 'full',
    number: '1',
    label: 'Full Exam',
    shortLabel: 'Full Exam',
    description: 'Company Creation, all Ledgers first, then all 14 random Vouchers.',
    totalMarks: EXAM_TOTAL_MARKS, // 50
    durationSeconds: 50 * 60, // 50 min
    durationLabel: '50:00',
    passMarks: EXAM_PASS_MARKS, // 30/50
  },
  company: {
    mode: 'company',
    number: '2',
    label: 'Company Creation',
    shortLabel: 'Company',
    description: 'Create the assigned company in TallyPrime (flexible Address & E-mail).',
    totalMarks: EXAM_COMPANY_MARKS, // 5
    durationSeconds: 5 * 60, // 5 min
    durationLabel: '05:00',
    passMarks: 5, // 5/5 (single task)
  },
  ledgers: {
    mode: 'ledgers',
    number: '3',
    label: 'Ledger Creation',
    shortLabel: 'Ledgers',
    description: 'From Gateway of Tally, create all missing ledgers for 14 random transactions.',
    totalMarks: EXAM_LEDGER_TOTAL_MARKS, // 15
    durationSeconds: 20 * 60, // 20 min
    durationLabel: '20:00',
    passMarks: 9, // 9/15 (60%)
  },
  vouchers: {
    mode: 'vouchers',
    number: '4',
    label: 'Voucher Creation',
    shortLabel: 'Vouchers',
    description: 'Ledgers pre-created. From Gateway of Tally, record 14 random vouchers.',
    totalMarks: EXAM_VOUCHER_TOTAL_MARKS, // 30
    durationSeconds: 20 * 60, // 20 min
    durationLabel: '20:00',
    passMarks: 18, // 18/30 (60%)
  },
};

export const EXAM_SECTION_LIST: ExamSectionConfig[] = [
  EXAM_SECTIONS.full,
  EXAM_SECTIONS.company,
  EXAM_SECTIONS.ledgers,
  EXAM_SECTIONS.vouchers,
];

export interface ExamScoreBreakdown {
  companyMarks: number; // 0 or 5
  ledgerMarks: number; // 0..15
  voucherMarks: number; // 0..30
  totalMarks: number; // earned marks for active section
  maxMarks: number; // 50 | 5 | 15 | 30
  passMarks: number; // 30 | 5 | 9 | 18
  companyDone: boolean;
  ledgersCorrect: number;
  ledgersTotal: number;
  vouchersCorrect: number;
  vouchersTotal: number;
  percent: number;
  passed: boolean;
}

export type ExamEndedReason = 'completed' | 'timeout' | 'ended-early';

export interface ExamSavedAttemptSummary {
  attemptId: string;
  mode: ExamSectionMode;
  score: number;
  totalMarks: number;
  companyMarks: number;
  ledgerMarks: number;
  voucherMarks: number;
  passed: boolean;
  timeUsedSeconds: number;
  endedReason: ExamEndedReason;
  completedAt: string;
}

export interface ExamHistoryState {
  version: 2;
  bestScore: number;
  bestByMode: Partial<Record<ExamSectionMode, number>>;
  attemptsCount: number;
  lastAttempt: ExamSavedAttemptSummary | null;
}

// Versioned v2 key so earlier /15 scores never mix with new /50 scores
const HISTORY_STORAGE_KEY_PREFIX = 'tallylab:m4-exam-history-v2:';

const CASE_STATES: Record<string, string> = {
  '7.3.1': 'Maharashtra',
  '7.3.2': 'Gujarat',
  '7.3.3': 'Karnataka',
  '7.3.4': 'Maharashtra',
  '7.3.5': 'Rajasthan',
  '7.3.6': 'Madhya Pradesh',
  '7.3.7': 'Delhi',
};

function fisherYatesShuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function normalizeExamText(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/\s*\/\s*/g, '/');
}

export function parseExamAmount(raw: string): number {
  const cleaned = raw.replace(/[₹,\s]/g, '').trim();
  if (!cleaned) return Number.NaN;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : Number.NaN;
}

export function formatExamClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function buildExamCompanyFromCase(chosenCase: VoucherCaseAssignment): {
  company: CompanyParticulars;
  stateName: string;
} {
  const base = buildVoucherCompanyParticulars(chosenCase);
  const stateName = CASE_STATES[chosenCase.code] ?? 'Maharashtra';
  const cityByState: Record<string, string> = {
    Maharashtra: 'Pune, Maharashtra',
    Gujarat: 'Ahmedabad, Gujarat',
    Karnataka: 'Bengaluru, Karnataka',
    Rajasthan: 'Jaipur, Rajasthan',
    'Madhya Pradesh': 'Indore, Madhya Pradesh',
    Delhi: 'New Delhi, Delhi',
  };
  return {
    company: {
      ...base,
      address: cityByState[stateName] ?? base.address,
      financialYear: '2026-27',
      fyStartDate: '1-Apr-26',
    },
    stateName,
  };
}

/**
 * Generates a fresh 50-mark Module 4 Practical Exam attempt:
 * - Stage 1: Company Creation (5 marks)
 * - Stage 2: Transaction-wise Ledger Creation queue across all 14 sampled vouchers (15 marks total)
 * - Stage 3: 14 randomly drawn self-contained vouchers (30 marks total; excludes dependent Agst Ref)
 */
export function generateVoucherExamAttempt(): ExamAttemptBlueprint {
  const chosenCase =
    SESSION_SEVEN_EXAMPLES[Math.floor(Math.random() * SESSION_SEVEN_EXAMPLES.length)] ??
    SESSION_SEVEN_EXAMPLES[0];
  const { company, stateName } = buildExamCompanyFromCase(chosenCase);

  const pool: Array<{ sourceCase: VoucherCaseAssignment; tx: VoucherTaskItem }> = [];
  for (const c of SESSION_SEVEN_EXAMPLES) {
    for (const tx of c.transactions) {
      if (tx.billRefType === 'Agst Ref') continue;
      pool.push({ sourceCase: c, tx });
    }
  }

  const sampled = fisherYatesShuffle(pool).slice(0, EXAM_VOUCHER_COUNT);
  const introducedLedgers = new Set<string>(PRE_SEEDED_LEDGERS);
  const ledgerQueue: ExamLedgerItem[] = [];

  const voucherQueue: ExamVoucherItem[] = sampled.map(({ sourceCase, tx }, idx) => {
    const txNumber = idx + 1;
    const allLedgers: Array<{ ledgerName: string; group: string }> = [];
    const seenInTx = new Set<string>();

    for (const line of [...tx.debitLines, ...tx.creditLines]) {
      const ledgerName = line.ledger.trim();
      const key = normalizeExamText(ledgerName);
      if (!key || seenInTx.has(key)) continue;
      seenInTx.add(key);

      if (!PRE_SEEDED_LEDGERS.has(key)) {
        allLedgers.push({ ledgerName, group: line.group.trim() });
      }
      if (!introducedLedgers.has(key)) {
        introducedLedgers.add(key);
        ledgerQueue.push({
          id: `exam-led-${ledgerQueue.length + 1}-${tx.id}`,
          index: ledgerQueue.length,
          ledgerName,
          group: line.group.trim(),
          txNumber,
          sourceCaseCode: sourceCase.code,
          txPrompt: tx.description,
        });
      }
    }

    return {
      id: `exam-vch-${String(txNumber).padStart(2, '0')}-${tx.id}`,
      index: idx,
      txNumber,
      sourceCaseId: sourceCase.id,
      sourceCaseCode: sourceCase.code,
      sourceCompanyName: sourceCase.companyName,
      prompt: tx.description,
      transaction: {
        ...tx,
        date: tx.date ?? '1-Apr-26',
      },
      allLedgers,
    };
  });

  return {
    attemptId: `exam-v2-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    createdAt: new Date().toISOString(),
    sourceCaseCode: chosenCase.code,
    company,
    companyState: stateName,
    ledgerQueue,
    voucherQueue,
  };
}

export function computeExamScore(
  companyResult: ExamItemResult,
  ledgerResults: ExamItemResult[],
  voucherResults: ExamItemResult[],
  mode: ExamSectionMode = 'full',
): ExamScoreBreakdown {
  const companyDone = companyResult.status === 'correct';
  const companyMarks = companyDone ? EXAM_COMPANY_MARKS : 0;

  const ledgersTotal = ledgerResults.length;
  const ledgersCorrect = ledgerResults.filter((r) => r.status === 'correct').length;
  const ledgerMarks =
    ledgersTotal === 0
      ? EXAM_LEDGER_TOTAL_MARKS
      : Math.round((ledgersCorrect / ledgersTotal) * EXAM_LEDGER_TOTAL_MARKS);

  const vouchersTotal = voucherResults.length;
  const vouchersCorrect = voucherResults.filter((r) => r.status === 'correct').length;
  const voucherMarks =
    vouchersTotal === 0
      ? 0
      : Math.round((vouchersCorrect / vouchersTotal) * EXAM_VOUCHER_TOTAL_MARKS);

  const cfg = EXAM_SECTIONS[mode];
  const totalMarks =
    mode === 'company'
      ? companyMarks
      : mode === 'ledgers'
        ? ledgerMarks
        : mode === 'vouchers'
          ? voucherMarks
          : companyMarks + ledgerMarks + voucherMarks;

  const maxMarks = cfg.totalMarks;
  const passMarks = cfg.passMarks;
  const percent = maxMarks > 0 ? Math.round((totalMarks / maxMarks) * 100) : 0;

  return {
    companyMarks,
    ledgerMarks,
    voucherMarks,
    totalMarks,
    maxMarks,
    passMarks,
    companyDone,
    ledgersCorrect,
    ledgersTotal,
    vouchersCorrect,
    vouchersTotal,
    percent,
    passed: totalMarks >= passMarks,
  };
}

export function createInitialExamItemResults(blueprint: ExamAttemptBlueprint): {
  companyResult: ExamItemResult;
  ledgerResults: ExamItemResult[];
  voucherResults: ExamItemResult[];
} {
  return {
    companyResult: {
      id: 'exam-company',
      status: 'pending',
      wrongClicksTotal: 0,
      hintsUsed: 0,
    },
    ledgerResults: blueprint.ledgerQueue.map((l) => ({
      id: l.id,
      status: 'pending',
      wrongClicksTotal: 0,
      hintsUsed: 0,
    })),
    voucherResults: blueprint.voucherQueue.map((v) => ({
      id: v.id,
      status: 'pending',
      wrongClicksTotal: 0,
      hintsUsed: 0,
    })),
  };
}

export function loadExamHistory(
  storage: Storage | null | undefined,
  userEmail?: string | null,
): ExamHistoryState {
  const empty: ExamHistoryState = {
    version: 2,
    bestScore: 0,
    bestByMode: {},
    attemptsCount: 0,
    lastAttempt: null,
  };
  if (!storage) return empty;
  try {
    const key = `${HISTORY_STORAGE_KEY_PREFIX}${(userEmail || 'guest').trim().toLowerCase()}`;
    const raw = storage.getItem(key);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<ExamHistoryState>;
    if (typeof parsed.bestScore !== 'number') return empty;
    return {
      version: 2,
      bestScore: parsed.bestScore,
      bestByMode: parsed.bestByMode && typeof parsed.bestByMode === 'object' ? parsed.bestByMode : {},
      attemptsCount: typeof parsed.attemptsCount === 'number' ? parsed.attemptsCount : 0,
      lastAttempt: parsed.lastAttempt ?? null,
    };
  } catch {
    return empty;
  }
}

export function saveExamHistory(
  storage: Storage | null | undefined,
  userEmail: string | null | undefined,
  summary: ExamSavedAttemptSummary,
): ExamHistoryState {
  const prev = loadExamHistory(storage, userEmail);
  const prevModeBest = prev.bestByMode[summary.mode] ?? 0;
  const next: ExamHistoryState = {
    version: 2,
    bestScore: summary.mode === 'full' ? Math.max(prev.bestScore, summary.score) : prev.bestScore,
    bestByMode: {
      ...prev.bestByMode,
      [summary.mode]: Math.max(prevModeBest, summary.score),
    },
    attemptsCount: prev.attemptsCount + 1,
    lastAttempt: summary,
  };
  if (!storage) return next;
  try {
    const key = `${HISTORY_STORAGE_KEY_PREFIX}${(userEmail || 'guest').trim().toLowerCase()}`;
    storage.setItem(key, JSON.stringify(next));
  } catch {
    // Ignore quota errors gracefully
  }
  return next;
}
