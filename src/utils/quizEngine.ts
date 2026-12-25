import type {
  AccountType,
  JournalDirection,
  JournalTransaction,
} from '../data/curriculumData';

/**
 * Evaluates a multi-select Account Identification MCQ (Part A or Part B).
 * Exact set match is required: every correct key must be selected and no wrong keys.
 */
export function evaluateAccountMcq(
  selectedKeys: readonly string[],
  correctKeys: readonly string[]
): {
  isExactMatch: boolean;
  correctSelected: string[];
  wrongSelected: string[];
  missedCorrect: string[];
} {
  const correctSet = new Set(correctKeys);
  const selectedSet = new Set(selectedKeys);

  const correctSelected = selectedKeys.filter((k) => correctSet.has(k));
  const wrongSelected = selectedKeys.filter((k) => !correctSet.has(k));
  const missedCorrect = correctKeys.filter((k) => !selectedSet.has(k));

  const isExactMatch =
    wrongSelected.length === 0 &&
    missedCorrect.length === 0 &&
    correctSelected.length === correctSet.size;

  return { isExactMatch, correctSelected, wrongSelected, missedCorrect };
}

/**
 * Evaluates a two-ledger Account Classification question (Personal / Real / Nominal).
 */
export function evaluateTypesQuiz(
  selected1: AccountType | null,
  selected2: AccountType | null,
  correct1: AccountType,
  correct2: AccountType
): {
  ledger1Correct: boolean;
  ledger2Correct: boolean;
  allCorrect: boolean;
} {
  const ledger1Correct = selected1 === correct1;
  const ledger2Correct = selected2 === correct2;
  return {
    ledger1Correct,
    ledger2Correct,
    allCorrect: ledger1Correct && ledger2Correct,
  };
}

/**
 * Step 1 validation in Journal Entry Solver: exact set match on affected ledgers.
 */
export function validateJournalLedgers(
  selectedLedgers: readonly string[],
  correctLedgers: readonly string[]
): {
  isValid: boolean;
  wrongLedgers: string[];
  missingLedgers: string[];
} {
  const selectedSet = new Set(selectedLedgers);
  const correctSet = new Set(correctLedgers);

  const wrongLedgers = selectedLedgers.filter((l) => !correctSet.has(l));
  const missingLedgers = correctLedgers.filter((l) => !selectedSet.has(l));

  return {
    isValid: wrongLedgers.length === 0 && missingLedgers.length === 0,
    wrongLedgers,
    missingLedgers,
  };
}

/**
 * Step 2 validation in Journal Entry Solver: Personal / Real / Nominal classification
 * for each required ledger.
 */
export function validateJournalClassifications(
  selectedMap: Partial<Record<string, AccountType>>,
  expectedMap: Record<string, AccountType>,
  ledgers: readonly string[]
): {
  isValid: boolean;
  incorrectLedgers: string[];
} {
  const incorrectLedgers: string[] = [];
  for (const ledger of ledgers) {
    if (selectedMap[ledger] !== expectedMap[ledger]) {
      incorrectLedgers.push(ledger);
    }
  }
  return {
    isValid: incorrectLedgers.length === 0 && ledgers.length > 0,
    incorrectLedgers,
  };
}

/**
 * Step 3 validation in Journal Entry Solver: Debit (Dr) / Credit (Cr) designation
 * for each required ledger.
 */
export function validateJournalDirections(
  selectedMap: Partial<Record<string, JournalDirection>>,
  expectedMap: Record<string, JournalDirection>,
  ledgers: readonly string[]
): {
  isValid: boolean;
  incorrectLedgers: string[];
} {
  const incorrectLedgers: string[] = [];
  for (const ledger of ledgers) {
    if (selectedMap[ledger] !== expectedMap[ledger]) {
      incorrectLedgers.push(ledger);
    }
  }
  return {
    isValid: incorrectLedgers.length === 0 && ledgers.length > 0,
    incorrectLedgers,
  };
}

/**
 * Exam Test Mode scoring formula from specification:
 * Base = 100 pts, Deduction = 30 pts per wrong attempt, Minimum = 20 pts.
 */
export function computeTestModeScore(wrongAttempts: number): number {
  const safeWrong = Math.max(0, Math.floor(wrongAttempts));
  return Math.max(20, 100 - safeWrong * 30);
}

/**
 * Parses an Indian Rupee string like "₹5,00,000" or "Rs 12,500.50" into a numeric value.
 */
export function parseRupeeAmount(formatted: string): number {
  const cleaned = formatted.replace(/[^0-9.-]/g, '');
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Formats a number in the Indian numbering system with ₹ prefix (e.g. ₹5,00,000).
 */
export function formatIndianRupees(amount: number): string {
  const isWhole = Math.abs(amount - Math.round(amount)) < 0.001;
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Computes total Debit and total Credit amounts for a Journal Transaction and verifies
 * double-entry equilibrium (Sum(Dr) === Sum(Cr)).
 */
export function computeJournalTotals(
  ledgerAmounts: Record<string, string>,
  directions: Record<string, JournalDirection>,
  ledgers: readonly string[]
): {
  totalDr: number;
  totalCr: number;
  isBalanced: boolean;
} {
  let totalDr = 0;
  let totalCr = 0;

  for (const ledger of ledgers) {
    const amount = parseRupeeAmount(ledgerAmounts[ledger] ?? '0');
    if (directions[ledger] === 'Dr') {
      totalDr += amount;
    } else if (directions[ledger] === 'Cr') {
      totalCr += amount;
    }
  }

  return {
    totalDr,
    totalCr,
    isBalanced: Math.abs(totalDr - totalCr) < 0.01 && totalDr > 0,
  };
}

export interface TallyVoucherRecommendation {
  voucherName: 'Contra' | 'Payment' | 'Receipt' | 'Purchase' | 'Sales' | 'Journal';
  shortcutKey: 'F4' | 'F5' | 'F6' | 'F7' | 'F8' | 'F9';
}

/**
 * Infers the appropriate Tally Prime Voucher Type & Function Key for a solved journal entry.
 */
export function inferTallyVoucherType(
  tx: Pick<JournalTransaction, 'correctLedgers' | 'directions' | 'category'>
): TallyVoucherRecommendation {
  const lowerLedgers = tx.correctLedgers.map((l) => l.toLowerCase());
  const isCashOrBank = (name: string) =>
    name.includes('cash') || name.includes('bank') || name.includes('sbi') || name.includes('hdfc') || name.includes('icici') || name.includes('boi') || name.includes('pnb');

  const allCashOrBank =
    lowerLedgers.length >= 2 && lowerLedgers.every((l) => isCashOrBank(l));
  if (allCashOrBank) {
    return { voucherName: 'Contra', shortcutKey: 'F4' };
  }

  const hasSalesCr = tx.correctLedgers.some(
    (l) => l.toLowerCase().includes('sales') && tx.directions[l] === 'Cr'
  );
  if (hasSalesCr) {
    return { voucherName: 'Sales', shortcutKey: 'F8' };
  }

  const hasPurchaseDr = tx.correctLedgers.some(
    (l) => l.toLowerCase().includes('purchase') && tx.directions[l] === 'Dr'
  );
  if (hasPurchaseDr) {
    return { voucherName: 'Purchase', shortcutKey: 'F9' };
  }

  const hasCashOrBankDr = tx.correctLedgers.some(
    (l) => isCashOrBank(l.toLowerCase()) && tx.directions[l] === 'Dr'
  );
  const hasCashOrBankCr = tx.correctLedgers.some(
    (l) => isCashOrBank(l.toLowerCase()) && tx.directions[l] === 'Cr'
  );

  if (hasCashOrBankDr && !hasCashOrBankCr) {
    return { voucherName: 'Receipt', shortcutKey: 'F6' };
  }
  if (hasCashOrBankCr && !hasCashOrBankDr) {
    return { voucherName: 'Payment', shortcutKey: 'F5' };
  }

  return { voucherName: 'Journal', shortcutKey: 'F7' };
}

/**
 * Returns localized text for a Journal Transaction according to selected language ('en' | 'mr' | 'hi').
 */
export function getLocalizedTransactionCopy(
  tx: JournalTransaction,
  languageCode: string
): {
  category: string;
  prompt: string;
  secondaryPrompt?: string;
  hint: string;
  explanation: string;
} {
  if (languageCode === 'mr') {
    return {
      category: tx.categoryMarathi || tx.category,
      prompt: tx.textMarathi || tx.text,
      secondaryPrompt: tx.text,
      hint: tx.hintMarathi || tx.hint,
      explanation: tx.explanationMarathi || tx.explanation,
    };
  }
  if (languageCode === 'hi') {
    return {
      category: tx.categoryHindi || tx.category,
      prompt: tx.textHindi || tx.text,
      hint: tx.hintHindi || tx.hint,
      explanation: tx.explanationHindi || tx.explanation,
    };
  }
  return {
    category: tx.category,
    prompt: tx.text,
    hint: tx.hint,
    explanation: tx.explanation,
  };
}
