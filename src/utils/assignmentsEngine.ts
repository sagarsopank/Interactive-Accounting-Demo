import type {
  AssignmentProgressState,
  BillRefMode,
  CompanyParticulars,
  CostAllocationEntry,
  CostCategoryTaskItem,
  CostCenterAssignment,
  CostCentreTaskItem,
  GroupAssignment,
  GroupTaskItem,
  LedgerAssignment,
  LedgerTaskItem,
  SavedVoucherRecord,
  VoucherCaseAssignment,
  VoucherKind,
  VoucherTaskItem,
} from '../types/assignments';
import { SESSION_FIVE_ASSIGNMENTS } from '../data/sessionFiveAssignmentData';
import { SESSION_SIX_ASSIGNMENTS } from '../data/sessionSixAssignmentData';
import { SESSION_SEVEN_EXAMPLES } from '../data/sessionSevenExamplesData';
import { COST_CENTER_ASSIGNMENTS } from '../data/costCenterAssignmentData';
import { INVENTORY_ASSIGNMENTS } from '../data/inventoryAssignmentData';
import { ORDER_VOUCHER_ASSIGNMENTS } from '../data/orderVoucherData';
import { getInventoryAssignmentStats } from './inventoryEngine';
import { getOrderVoucherStats } from './orderVoucherEngine';

export const ASSIGNMENTS_STORAGE_PREFIX = 'tallyprime_assignments_v1:';
export const COURSE_COMPLETED_STORAGE_KEY = 'disha-tpg-completed';

export function getAssignmentsStorageKey(email: string): string {
  return `${ASSIGNMENTS_STORAGE_PREFIX}${email.trim().toLowerCase()}`;
}

export function createEmptyAssignmentProgress(): AssignmentProgressState {
  return {
    version: 1,
    companySetupsDone: {},
    groupsDone: {},
    ledgersDone: {},
    costCategoriesDone: {},
    costCentresDone: {},
    unitsDone: {},
    stockGroupsDone: {},
    stockCategoriesDone: {},
    godownsDone: {},
    stockItemsDone: {},
    voucherTypesDone: {},
    orderVouchersDone: {},
    vouchersDone: {},
  };
}

export function loadAssignmentProgress(
  storage: Pick<Storage, 'getItem'> | null | undefined,
  email: string,
  isGuest: boolean,
): AssignmentProgressState {
  if (isGuest || !storage || !email.trim()) return createEmptyAssignmentProgress();
  try {
    const raw = storage.getItem(getAssignmentsStorageKey(email));
    if (!raw) return createEmptyAssignmentProgress();
    const parsed = JSON.parse(raw) as Partial<AssignmentProgressState>;
    return {
      version: 1,
      companySetupsDone:
        parsed.companySetupsDone && typeof parsed.companySetupsDone === 'object'
          ? parsed.companySetupsDone
          : {},
      groupsDone:
        parsed.groupsDone && typeof parsed.groupsDone === 'object' ? parsed.groupsDone : {},
      ledgersDone:
        parsed.ledgersDone && typeof parsed.ledgersDone === 'object' ? parsed.ledgersDone : {},
      costCategoriesDone:
        parsed.costCategoriesDone && typeof parsed.costCategoriesDone === 'object'
          ? parsed.costCategoriesDone
          : {},
      costCentresDone:
        parsed.costCentresDone && typeof parsed.costCentresDone === 'object'
          ? parsed.costCentresDone
          : {},
      unitsDone:
        parsed.unitsDone && typeof parsed.unitsDone === 'object' ? parsed.unitsDone : {},
      stockGroupsDone:
        parsed.stockGroupsDone && typeof parsed.stockGroupsDone === 'object'
          ? parsed.stockGroupsDone
          : {},
      stockCategoriesDone:
        parsed.stockCategoriesDone && typeof parsed.stockCategoriesDone === 'object'
          ? parsed.stockCategoriesDone
          : {},
      godownsDone:
        parsed.godownsDone && typeof parsed.godownsDone === 'object' ? parsed.godownsDone : {},
      stockItemsDone:
        parsed.stockItemsDone && typeof parsed.stockItemsDone === 'object'
          ? parsed.stockItemsDone
          : {},
      voucherTypesDone:
        parsed.voucherTypesDone && typeof parsed.voucherTypesDone === 'object'
          ? parsed.voucherTypesDone
          : {},
      orderVouchersDone:
        parsed.orderVouchersDone && typeof parsed.orderVouchersDone === 'object'
          ? parsed.orderVouchersDone
          : {},
      vouchersDone:
        parsed.vouchersDone && typeof parsed.vouchersDone === 'object' ? parsed.vouchersDone : {},
    };
  } catch {
    return createEmptyAssignmentProgress();
  }
}

export function saveAssignmentProgress(
  storage: Pick<Storage, 'setItem'> | null | undefined,
  email: string,
  isGuest: boolean,
  state: AssignmentProgressState,
): void {
  if (isGuest || !storage || !email.trim()) return;
  try {
    storage.setItem(getAssignmentsStorageKey(email), JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted frames.
  }
}

export function clearAssignmentProgress(
  storage: Pick<Storage, 'removeItem'> | null | undefined,
  email: string,
  isGuest: boolean,
): void {
  if (isGuest || !storage || !email.trim()) return;
  try {
    storage.removeItem(getAssignmentsStorageKey(email));
  } catch {
    // Ignore storage errors.
  }
}

export function formatInr(amount: number): string {
  return Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function parseInrAmount(raw: string): number {
  const cleaned = raw.replace(/[₹,\s]/g, '').trim();
  if (!cleaned) return NaN;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : NaN;
}

export function normalizeLabel(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function normalizeDateToken(value: string): string {
  return value.trim().replace(/[-/]/g, ' ').replace(/\s+/g, ' ').toLowerCase();
}

export interface ValidationOutcome {
  ok: boolean;
  errors: string[];
  checklist?: Array<{ label: string; ok: boolean; detail?: string }>;
}

export function validateCompanyFields(
  expected: CompanyParticulars,
  actual: { name: string; address: string; email: string; fyStartDate: string },
): ValidationOutcome {
  const errors: string[] = [];
  const nameOk = normalizeLabel(actual.name) === normalizeLabel(expected.name);
  const addressOk = actual.address.trim().length >= 8;
  const emailOk = normalizeLabel(actual.email) === normalizeLabel(expected.email);
  const fyOk =
    normalizeDateToken(actual.fyStartDate) === normalizeDateToken(expected.fyStartDate) ||
    actual.fyStartDate.includes(expected.financialYear.slice(0, 4));

  if (!nameOk) {
    errors.push(`Enter Company Name exactly as "${expected.name}".`);
  }
  if (!addressOk) {
    errors.push('Enter the company mailing address.');
  }
  if (!emailOk) {
    errors.push(`Enter E-Mail as "${expected.email}".`);
  }
  if (!fyOk) {
    errors.push(`Set Financial Year Beginning From "${expected.fyStartDate}" (FY ${expected.financialYear}).`);
  }

  return {
    ok: errors.length === 0,
    errors,
    checklist: [
      { label: 'Company Name', ok: nameOk },
      { label: 'Address', ok: addressOk },
      { label: 'E-Mail', ok: emailOk },
      { label: 'Financial Year', ok: fyOk },
    ],
  };
}

export function validateGroupEntry(
  expected: GroupTaskItem,
  name: string,
  primaryGroup: string,
): ValidationOutcome {
  const errors: string[] = [];
  const nameOk = normalizeLabel(name) === normalizeLabel(expected.subGroupName);
  const groupOk = normalizeLabel(primaryGroup) === normalizeLabel(expected.primaryGroup);

  if (!nameOk) {
    errors.push(`Group Name should be "${expected.subGroupName}".`);
  }
  if (!groupOk) {
    errors.push(`Select Primary Group "${expected.primaryGroup}" under the "Under" field.`);
  }

  return {
    ok: errors.length === 0,
    errors,
    checklist: [
      { label: 'Sub-Group Name', ok: nameOk, detail: nameOk ? expected.subGroupName : undefined },
      { label: 'Under Primary Group', ok: groupOk, detail: groupOk ? expected.primaryGroup : undefined },
    ],
  };
}

export function validateLedgerEntry(
  expected: LedgerTaskItem,
  name: string,
  subGroup: string,
): ValidationOutcome {
  const errors: string[] = [];
  const nameOk = normalizeLabel(name) === normalizeLabel(expected.ledgerName);
  const groupOk = normalizeLabel(subGroup) === normalizeLabel(expected.subGroupName);

  if (!nameOk) {
    errors.push(`Ledger Name should be "${expected.ledgerName}".`);
  }
  if (!groupOk) {
    errors.push(
      `Select Sub-Group "${expected.subGroupName}" (${expected.primaryGroup}) under "Under".`,
    );
  }

  return {
    ok: errors.length === 0,
    errors,
    checklist: [
      { label: 'Ledger Name', ok: nameOk },
      { label: 'Under Sub-Group', ok: groupOk, detail: expected.primaryGroup },
    ],
  };
}

export function validateCostCategoryEntry(
  expected: CostCategoryTaskItem,
  name: string,
  allocateRevenue: boolean,
  allocateNonRevenue: boolean,
): ValidationOutcome {
  const errors: string[] = [];
  const nameOk = normalizeLabel(name) === normalizeLabel(expected.name);
  const revOk = allocateRevenue === expected.allocateRevenue;
  const nonRevOk = allocateNonRevenue === expected.allocateNonRevenue;

  if (!nameOk) {
    errors.push(`Cost Category Name should be "${expected.name}".`);
  }
  if (!revOk) {
    errors.push(
      `Set "Allocate Revenue Items" to "${expected.allocateRevenue ? 'Yes' : 'No'}".`,
    );
  }
  if (!nonRevOk) {
    errors.push(
      `Set "Allocate Non-revenue items" to "${expected.allocateNonRevenue ? 'Yes' : 'No'}".`,
    );
  }

  return {
    ok: errors.length === 0,
    errors,
    checklist: [
      { label: 'Category Name', ok: nameOk, detail: expected.name },
      { label: 'Allocate Revenue Items', ok: revOk },
      { label: 'Allocate Non-revenue items', ok: nonRevOk },
    ],
  };
}

export function validateCostCentreEntry(
  expected: CostCentreTaskItem,
  category: string,
  name: string,
  under = 'Primary',
): ValidationOutcome {
  const errors: string[] = [];
  const catOk = normalizeLabel(category) === normalizeLabel(expected.category);
  const nameOk = normalizeLabel(name) === normalizeLabel(expected.name);
  const underOk = normalizeLabel(under) === normalizeLabel(expected.under);

  if (!catOk) {
    errors.push(`Select Cost Category "${expected.category}".`);
  }
  if (!nameOk) {
    errors.push(`Cost Centre Name should be "${expected.name}".`);
  }
  if (!underOk) {
    errors.push(`Keep Under as "${expected.under}".`);
  }

  return {
    ok: errors.length === 0,
    errors,
    checklist: [
      { label: 'Category', ok: catOk, detail: expected.category },
      { label: 'Cost Centre Name', ok: nameOk, detail: expected.name },
      { label: 'Under', ok: underOk, detail: expected.under },
    ],
  };
}

export function validateCostAllocations(
  expected: CostAllocationEntry[],
  actual: CostAllocationEntry[],
  expectedTotal: number,
): ValidationOutcome {
  const errors: string[] = [];
  const cleanedActual = actual.filter(
    (entry) => entry.category.trim() && entry.costCentre.trim() && Number.isFinite(entry.amount) && entry.amount > 0,
  );
  const actualSum = cleanedActual.reduce((s, e) => s + e.amount, 0);
  if (Math.abs(actualSum - expectedTotal) >= 0.01) {
    errors.push(
      `Total allocated (₹${formatInr(actualSum)}) must equal ₹${formatInr(expectedTotal)}.`,
    );
  }
  if (cleanedActual.length !== expected.length) {
    errors.push(
      `Allocate across ${expected.length} cost centre${expected.length === 1 ? '' : 's'} (found ${cleanedActual.length}).`,
    );
  } else {
    const used = new Array<boolean>(cleanedActual.length).fill(false);
    for (const exp of expected) {
      const idx = cleanedActual.findIndex(
        (a, i) =>
          !used[i] &&
          normalizeLabel(a.category) === normalizeLabel(exp.category) &&
          normalizeLabel(a.costCentre) === normalizeLabel(exp.costCentre) &&
          Math.abs(a.amount - exp.amount) < 0.01,
      );
      if (idx === -1) {
        errors.push(
          `Expected ${exp.category} → ${exp.costCentre}: ₹${formatInr(exp.amount)}.`,
        );
        break;
      }
      used[idx] = true;
    }
  }
  return { ok: errors.length === 0, errors };
}

export interface VoucherDraftLine {
  id: string;
  ledger: string;
  amount: string;
}

export interface VoucherDraft {
  voucherType: VoucherKind;
  date: string;
  billRefType: BillRefMode;
  billRef: string;
  debitLines: VoucherDraftLine[];
  creditLines: VoucherDraftLine[];
  narration: string;
}

function matchLinesBag(
  expected: Array<{ ledger: string; amount: number }>,
  actual: VoucherDraftLine[],
): { ok: boolean; mismatchNote?: string } {
  const nonEmptyActual = actual
    .map((l) => ({
      ledger: normalizeLabel(l.ledger),
      rawLedger: l.ledger.trim(),
      amount: parseInrAmount(l.amount),
    }))
    .filter((l) => l.ledger !== '' || Number.isFinite(l.amount));

  if (nonEmptyActual.length !== expected.length) {
    return {
      ok: false,
      mismatchNote: `Expected ${expected.length} line${expected.length === 1 ? '' : 's'}, got ${nonEmptyActual.length}.`,
    };
  }

  const used = new Array<boolean>(nonEmptyActual.length).fill(false);

  for (const exp of expected) {
    const expName = normalizeLabel(exp.ledger);
    const idx = nonEmptyActual.findIndex(
      (a, i) =>
        !used[i] &&
        a.ledger === expName &&
        Number.isFinite(a.amount) &&
        Math.abs(a.amount - exp.amount) < 0.01,
    );
    if (idx === -1) {
      return {
        ok: false,
        mismatchNote: `Missing or mismatched "${exp.ledger}" for ₹${formatInr(exp.amount)}.`,
      };
    }
    used[idx] = true;
  }

  return { ok: true };
}

export function validateVoucherEntry(
  expected: VoucherTaskItem,
  draft: VoucherDraft,
): ValidationOutcome {
  const errors: string[] = [];

  const allowedTypes: VoucherKind[] = [
    expected.voucherType,
    ...(expected.alternateVoucherTypes ?? []),
  ];
  const typeOk = allowedTypes.includes(draft.voucherType);
  if (!typeOk) {
    errors.push(
      `Switch voucher type to ${expected.voucherType} (${expected.shortcut})${
        expected.alternateVoucherTypes?.length
          ? ` or ${expected.alternateVoucherTypes.join(' / ')}`
          : ''
      }.`,
    );
  }

  let dateOk = true;
  if (expected.date) {
    dateOk = normalizeDateToken(draft.date) === normalizeDateToken(expected.date);
    if (!dateOk) {
      errors.push(`Use F2 (Change Date) to set voucher date to "${expected.date}".`);
    }
  }

  let billOk = true;
  if (expected.billRef && expected.billRefType) {
    const refModeOk = draft.billRefType === expected.billRefType;
    const refNoOk =
      normalizeLabel(draft.billRef).replace(/^bill\s*(no\.?)?\s*:?\s*/i, '') ===
      normalizeLabel(expected.billRef);
    billOk = refModeOk && refNoOk;
    if (!billOk) {
      errors.push(
        `Open Bill-wise Details and set "${expected.billRefType}" for Bill No. "${expected.billRef}".`,
      );
    }
  }

  const drSum = draft.debitLines.reduce((s, l) => {
    const n = parseInrAmount(l.amount);
    return s + (Number.isFinite(n) ? n : 0);
  }, 0);
  const crSum = draft.creditLines.reduce((s, l) => {
    const n = parseInrAmount(l.amount);
    return s + (Number.isFinite(n) ? n : 0);
  }, 0);
  const balancedOk = drSum > 0 && Math.abs(drSum - crSum) < 0.01;

  if (!balancedOk) {
    errors.push(
      `Debit total (₹${formatInr(drSum)}) must equal Credit total (₹${formatInr(crSum)}).`,
    );
  }

  const drMatch = matchLinesBag(expected.debitLines, draft.debitLines);
  if (!drMatch.ok) {
    errors.push(`Debit (Dr): ${drMatch.mismatchNote}`);
  }

  const crMatch = matchLinesBag(expected.creditLines, draft.creditLines);
  if (!crMatch.ok) {
    errors.push(`Credit (Cr): ${crMatch.mismatchNote}`);
  }

  const checklist: Array<{ label: string; ok: boolean; detail?: string }> = [
    { label: 'Voucher Type', ok: typeOk, detail: `${expected.voucherType} (${expected.shortcut})` },
  ];
  if (expected.date) {
    checklist.push({ label: 'Date (F2)', ok: dateOk, detail: expected.date });
  }
  if (expected.billRef && expected.billRefType) {
    checklist.push({
      label: 'Bill-wise Ref',
      ok: billOk,
      detail: `${expected.billRefType} · ${expected.billRef}`,
    });
  }
  checklist.push(
    { label: 'Debit Lines (Dr)', ok: drMatch.ok },
    { label: 'Credit Lines (Cr)', ok: crMatch.ok },
    { label: 'Dr = Cr Balance', ok: balancedOk },
  );

  return {
    ok: errors.length === 0,
    errors,
    checklist,
  };
}

export function getGroupAssignmentStats(
  assignment: GroupAssignment,
  progress: AssignmentProgressState,
): { companyDone: boolean; completed: number; total: number; isComplete: boolean; percent: number } {
  const companyDone = Boolean(progress.companySetupsDone[assignment.id]);
  const doneMap = progress.groupsDone[assignment.id] ?? {};
  const completed = assignment.subGroups.filter((g) => Boolean(doneMap[g.id])).length;
  const total = assignment.subGroups.length;
  const isComplete = companyDone && completed === total && total > 0;
  const totalSteps = total + 1;
  const doneSteps = completed + (companyDone ? 1 : 0);
  const percent = totalSteps === 0 ? 0 : Math.round((doneSteps / totalSteps) * 100);
  return { companyDone, completed, total, isComplete, percent };
}

export function getLedgerAssignmentStats(
  assignment: LedgerAssignment,
  progress: AssignmentProgressState,
): { completed: number; total: number; isComplete: boolean; percent: number } {
  const doneMap = progress.ledgersDone[assignment.id] ?? {};
  const completed = assignment.ledgers.filter((l) => Boolean(doneMap[l.id])).length;
  const total = assignment.ledgers.length;
  return {
    completed,
    total,
    isComplete: total > 0 && completed === total,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

export function getVoucherCaseStats(
  voucherCase: VoucherCaseAssignment,
  progress: AssignmentProgressState,
): { completed: number; total: number; isComplete: boolean; percent: number } {
  const doneMap = progress.vouchersDone[voucherCase.id] ?? {};
  const completed = voucherCase.transactions.filter((tx) => Boolean(doneMap[tx.id])).length;
  const total = voucherCase.transactions.length;
  return {
    completed,
    total,
    isComplete: total > 0 && completed === total,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

export function getAllPendingBillsForCase(
  voucherCase: VoucherCaseAssignment,
  savedMap: Record<string, SavedVoucherRecord>,
): Array<{ billRef: string; party: string; original: number; pending: number; side: 'Dr' | 'Cr' }> {
  const bills = new Map<
    string,
    { billRef: string; party: string; original: number; pending: number; side: 'Dr' | 'Cr' }
  >();

  for (const tx of voucherCase.transactions) {
    const saved = savedMap[tx.id];
    if (!saved || !saved.billRef || !saved.billRefType) continue;
    const key = saved.billRef.toLowerCase();
    const party = tx.billPartyLedger ?? 'Party';
    const amount =
      saved.debitLines.find((l) => normalizeLabel(l.ledger) === normalizeLabel(party))?.amount ??
      saved.creditLines.find((l) => normalizeLabel(l.ledger) === normalizeLabel(party))?.amount ??
      0;
    const side: 'Dr' | 'Cr' = tx.debitLines.some(
      (l) => normalizeLabel(l.ledger) === normalizeLabel(party),
    )
      ? 'Dr'
      : 'Cr';

    if (saved.billRefType === 'New Ref') {
      bills.set(key, {
        billRef: saved.billRef,
        party,
        original: amount,
        pending: amount,
        side,
      });
    } else if (saved.billRefType === 'Agst Ref') {
      const existing = bills.get(key);
      if (existing) {
        existing.pending = Math.max(0, Number((existing.pending - amount).toFixed(2)));
      }
    }
  }

  return Array.from(bills.values());
}

/**
 * Derive completed course sub-item IDs ('topic-05-assignments', 'topic-06-assignments', 'topic-07-assignments')
 * from fine-grained assignment progress.
 */
export function getCompletedCourseAssignmentIds(progress: AssignmentProgressState): string[] {
  const done: string[] = [];
  if (SESSION_FIVE_ASSIGNMENTS.every((a) => getGroupAssignmentStats(a, progress).isComplete)) {
    done.push('topic-05-assignments');
  }
  if (SESSION_SIX_ASSIGNMENTS.every((a) => getLedgerAssignmentStats(a, progress).isComplete)) {
    done.push('topic-06-assignments');
  }
  if (SESSION_SEVEN_EXAMPLES.every((c) => getVoucherCaseStats(c, progress).isComplete)) {
    done.push('topic-07-assignments');
  }
  return done;
}

export function getCostCenterAssignmentStats(
  assignment: CostCenterAssignment,
  progress: AssignmentProgressState,
): {
  companyDone: boolean;
  ledgersDone: number;
  ledgersTotal: number;
  categoriesDone: number;
  categoriesTotal: number;
  centresDone: number;
  centresTotal: number;
  vouchersDone: number;
  vouchersTotal: number;
  completedSteps: number;
  totalSteps: number;
  isComplete: boolean;
  percent: number;
} {
  const companyDone = Boolean(progress.companySetupsDone[assignment.id]);
  const ledMap = progress.ledgersDone[assignment.id] ?? {};
  const catMap = progress.costCategoriesDone?.[assignment.id] ?? {};
  const ctrMap = progress.costCentresDone?.[assignment.id] ?? {};
  const vchMap = progress.vouchersDone[assignment.id] ?? {};

  const ledgersDone = assignment.ledgers.filter((l) => Boolean(ledMap[l.id])).length;
  const categoriesDone = assignment.costCategories.filter((c) => Boolean(catMap[c.id])).length;
  const centresDone = assignment.costCentres.filter((c) => Boolean(ctrMap[c.id])).length;
  const vouchersDone = assignment.transactions.filter((tx) => Boolean(vchMap[tx.id])).length;

  const ledgersTotal = assignment.ledgers.length;
  const categoriesTotal = assignment.costCategories.length;
  const centresTotal = assignment.costCentres.length;
  const vouchersTotal = assignment.transactions.length;

  const completedSteps =
    (companyDone ? 1 : 0) + ledgersDone + categoriesDone + centresDone + vouchersDone;
  const totalSteps = 1 + ledgersTotal + categoriesTotal + centresTotal + vouchersTotal;
  const isComplete =
    companyDone &&
    ledgersDone === ledgersTotal &&
    categoriesDone === categoriesTotal &&
    centresDone === centresTotal &&
    vouchersDone === vouchersTotal &&
    vouchersTotal > 0;
  const percent = totalSteps === 0 ? 0 : Math.round((completedSteps / totalSteps) * 100);

  return {
    companyDone,
    ledgersDone,
    ledgersTotal,
    categoriesDone,
    categoriesTotal,
    centresDone,
    centresTotal,
    vouchersDone,
    vouchersTotal,
    completedSteps,
    totalSteps,
    isComplete,
    percent,
  };
}

/**
 * Derive completed main-workspace topic IDs (Modules 2, 3, 4, 5) from fine-grained progress.
 */
export function getCompletedMainAssignmentTopicIds(progress: AssignmentProgressState): string[] {
  const done: string[] = [];
  for (const a of SESSION_FIVE_ASSIGNMENTS) {
    if (getGroupAssignmentStats(a, progress).isComplete) done.push(a.id);
  }
  for (const a of SESSION_SIX_ASSIGNMENTS) {
    if (getLedgerAssignmentStats(a, progress).isComplete) done.push(a.id);
  }
  for (const c of SESSION_SEVEN_EXAMPLES) {
    if (getVoucherCaseStats(c, progress).isComplete) done.push(c.id);
  }
  for (const cc of COST_CENTER_ASSIGNMENTS) {
    if (getCostCenterAssignmentStats(cc, progress).isComplete) done.push(cc.id);
  }
  for (const inv of INVENTORY_ASSIGNMENTS) {
    if (getInventoryAssignmentStats(inv, progress).isComplete) done.push(inv.id);
  }
  for (const ord of ORDER_VOUCHER_ASSIGNMENTS) {
    if (getOrderVoucherStats(ord, progress).isComplete) done.push(ord.id);
  }
  return done;
}
