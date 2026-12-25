export const INDIAN_STATES: readonly string[] = [
  'Andaman & Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra & Nagar Haveli and Daman & Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttarakhand',
  'Uttar Pradesh',
  'West Bengal',
];

export const STATE_LIST_OPTIONS: readonly string[] = ['Not Applicable', ...INDIAN_STATES];

export const REGISTRATION_TYPE_OPTIONS: readonly string[] = [
  'Regular',
  'Composition',
  'Regular - SEZ',
];

export const YES_NO_OPTIONS: readonly ('Yes' | 'No')[] = ['Yes', 'No'];

/** Filters options to those starting with the normalized query (case-insensitive prefix match). */
export function filterByPrefix(options: readonly string[], query: string): string[] {
  const normalizedQuery = query.trim().replace(/\s+/g, ' ').toLowerCase();
  if (!normalizedQuery) {
    return [...options];
  }
  return options.filter((opt) =>
    opt.trim().replace(/\s+/g, ' ').toLowerCase().startsWith(normalizedQuery),
  );
}

export type ListSearchMode = 'prefix' | 'smart';

/**
 * Filters options with prefix matches ranked first, followed by substring matches
 * (case-insensitive, normalized whitespace). Ensures typing "cash" or "capital"
 * always finds ledgers like "Sangam Electronic (Capital)" immediately.
 */
export function smartFilterOptions(options: readonly string[], query: string): string[] {
  const normalizedQuery = query.trim().replace(/\s+/g, ' ').toLowerCase();
  if (!normalizedQuery) {
    return [...options];
  }
  const prefixMatches: string[] = [];
  const subMatches: string[] = [];
  for (const opt of options) {
    const lower = opt.trim().replace(/\s+/g, ' ').toLowerCase();
    if (lower.startsWith(normalizedQuery)) {
      prefixMatches.push(opt);
    } else if (lower.includes(normalizedQuery)) {
      subMatches.push(opt);
    }
  }
  return [...prefixMatches, ...subMatches];
}

/** Unified filter entry point for both prefix-only and smart (prefix + substring) lists. */
export function filterListOptions(
  options: readonly string[],
  query: string,
  mode: ListSearchMode = 'prefix',
): string[] {
  return mode === 'smart' ? smartFilterOptions(options, query) : filterByPrefix(options, query);
}

/** Computes synchronized query, filtered options, and highlight index without React updater side effects. */
export function applyListSearchChange(
  options: readonly string[],
  nextQuery: string,
  mode: ListSearchMode = 'prefix',
): { query: string; options: string[]; highlightedIndex: number } {
  const filtered = filterListOptions(options, nextQuery, mode);
  return {
    query: nextQuery,
    options: filtered,
    highlightedIndex: filtered.length > 0 ? 0 : -1,
  };
}

/** Returns the active highlighted option, safely falling back to the first match if the index drifted. */
export function resolveHighlightedOption(
  filteredOptions: readonly string[],
  highlightedIndex: number,
): string | undefined {
  if (filteredOptions.length === 0) return undefined;
  return filteredOptions[highlightedIndex] ?? filteredOptions[0];
}

export type TopKeyboardLayer =
  | 'completed'
  | 'briefing'
  | 'accept-confirm'
  | 'modal'
  | 'state-list'
  | 'reg-list'
  | 'yes-no'
  | 'right-list'
  | 'screen';

export interface KeyboardLayerFlags {
  completed?: boolean;
  briefingOpen?: boolean;
  acceptConfirmOpen?: boolean;
  modalOpen?: boolean;
  stateListOpen?: boolean;
  regListOpen?: boolean;
  yesNoOpen?: boolean;
  rightListOpen?: boolean;
}

/**
 * Resolves the single topmost interactive layer that owns keyboard events.
 * Capture-phase listeners route Enter, arrows, Escape, Backspace, and typing
 * strictly to this layer before any background input or button can react.
 */
export function resolveTopKeyboardLayer(flags: KeyboardLayerFlags): TopKeyboardLayer {
  if (flags.completed) return 'completed';
  if (flags.briefingOpen) return 'briefing';
  if (flags.acceptConfirmOpen) return 'accept-confirm';
  if (flags.modalOpen) return 'modal';
  if (flags.stateListOpen) return 'state-list';
  if (flags.regListOpen) return 'reg-list';
  if (flags.yesNoOpen) return 'yes-no';
  if (flags.rightListOpen) return 'right-list';
  return 'screen';
}

/** Moves the active option index up (-1) or down (+1), clamping within list bounds. */
export function moveHighlightIndex(
  currentIndex: number,
  direction: 1 | -1,
  listLength: number,
): number {
  if (listLength <= 0) return -1;
  if (currentIndex < 0) return 0;
  return Math.max(0, Math.min(listLength - 1, currentIndex + direction));
}

/** Finds the best initial highlight index for a list given its currently selected value. */
export function getInitialHighlightIndex(
  options: readonly string[],
  currentValue: string,
): number {
  if (options.length === 0) return -1;
  const target = currentValue.trim().toLowerCase();
  if (!target) return 0;
  const exactIdx = options.findIndex((opt) => opt.trim().toLowerCase() === target);
  return exactIdx >= 0 ? exactIdx : 0;
}

/** Maps Y / N key presses to canonical Yes / No values. */
export function resolveYesNoKey(key: string): 'Yes' | 'No' | null {
  const lower = key.toLowerCase();
  if (lower === 'y') return 'Yes';
  if (lower === 'n') return 'No';
  return null;
}

export interface SearchKeyLikeEvent {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
}

/** True when a keyboard event represents a printable search character (without modifiers). */
export function isPrintableSearchKey(event: SearchKeyLikeEvent): boolean {
  if (event.ctrlKey || event.metaKey || event.altKey) return false;
  if (event.key.length !== 1) return false;
  return /^[a-z0-9 &\-()]$/i.test(event.key);
}

/** Authentic TallyPrime List of Groups (from attached Ledger Creation screenshot). */
export const TALLY_GROUPS: readonly string[] = [
  'Bank Accounts',
  'Bank OCC A/c',
  'Bank OD A/c',
  'Branch / Divisions',
  'Capital Account',
  'Cash-in-Hand',
  'Current Assets',
  'Current Liabilities',
  'Deposits (Asset)',
  'Direct Expenses',
  'Direct Incomes',
  'Duties & Taxes',
  'Expenses (Direct)',
  'Expenses (Indirect)',
  'Fixed Assets',
  'Income (Direct)',
  'Income (Indirect)',
  'Indirect Expenses',
  'Indirect Incomes',
  'Investments',
  'Loans & Advances (Asset)',
  'Loans (Liability)',
  'Misc. Expenses (ASSET)',
  'Provisions',
  'Purchase Accounts',
  'Reserves & Surplus',
  'Retained Earnings',
  'Sales Accounts',
  'Secured Loans',
  'Stock-in-Hand',
  'Sundry Creditors',
  'Sundry Debtors',
  'Suspense A/c',
  'Unsecured Loans',
];

/** Authentic TallyPrime Deductee Type list (from attached Deductee Type screenshot). */
export const DEDUCTEE_TYPES: readonly string[] = [
  'Unknown',
  'AOP (Companies as Members) - Non Resident',
  'AOP (Companies as Members) - Resident',
  'AOP - Non Resident',
  'AOP - Resident',
  'Artificial Juridical Person',
  'Artificial Juridical Person - Non Resident',
  'Artificial Juridical Person - Resident',
  'Association of Persons',
  'Body of Individuals',
  'BOI - Non Resident',
  'BOI - Resident',
  'Company - Non Resident',
  'Company - Resident',
  'Co-Operative Society - Non Resident',
  'Co-Operative Society - Resident',
  'Firm - Non Resident',
  'Firm - Resident',
  'Government',
  'HUF - Non Resident',
  'HUF - Resident',
  'Individual/HUF - Non Resident',
  'Individual/HUF - Resident',
  'Individual - Non Resident',
  'Individual - Resident',
  'Local Authority',
  'Others - Non Resident',
  'Others - Resident',
  'Partnership Firm',
];

export const NATURE_OF_PAYMENTS: readonly string[] = [
  'Not Applicable',
  'Commission or Brokerage',
  'Contractors',
  'Professional Fees',
  'Rent - Land/Building',
];

export const DUTY_TAX_TYPES: readonly string[] = ['Others', 'GST', 'TCS', 'TDS'];

export const TDS_APPLICABILITY_OPTIONS: readonly string[] = [
  'Not Applicable',
  'Applicable',
  'Undefined',
];

/** Authentic TallyPrime List of Ledger Accounts for voucher entry (matching attached Payment screenshot). */
export const VOUCHER_LEDGERS: readonly string[] = [
  'Apex Consultants',
  'Capital Account',
  'CGST',
  'HDFC Bank',
  'IGST',
  'Professional Fees',
  'Purchase Account',
  'Sale Account',
  'SGST',
  'TDS Payable',
];

/** Normalizes a numeric amount string by removing commas, currency symbols, and trailing .00. */
export function normalizeAmount(value: string): string {
  const cleaned = value.replace(/[₹,\s]/g, '').trim();
  if (!cleaned) return '';
  const num = Number(cleaned);
  if (!Number.isFinite(num)) return cleaned;
  return String(num);
}

/** Formats a numeric amount string in Indian grouping format with two decimals (e.g. "50,000.00"). */
export function formatInrAmount(value: string): string {
  const cleaned = value.replace(/[₹,\s]/g, '').trim();
  const num = Number(cleaned);
  if (!cleaned || !Number.isFinite(num)) return '';
  return num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** Computes net TDS payable check: returns true when Dr equals Cr1 + Cr2. */
export function isBalancedJournal(dr: string, cr1: string, cr2: string): boolean {
  const d = Number(normalizeAmount(dr) || 'NaN');
  const c1 = Number(normalizeAmount(cr1) || 'NaN');
  const c2 = Number(normalizeAmount(cr2) || 'NaN');
  if (!Number.isFinite(d) || !Number.isFinite(c1) || !Number.isFinite(c2)) return false;
  return d > 0 && Math.abs(d - (c1 + c2)) < 0.01;
}
