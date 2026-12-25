import type {
  AssignmentKind,
  AssignmentProgressState,
  CompanyParticulars,
  CostCenterAssignment,
  GroupAssignment,
  LedgerAssignment,
  LedgerTaskItem,
  VoucherCaseAssignment,
  VoucherKind,
  VoucherShortcutKey,
  VoucherTaskItem,
} from '../types/assignments';
import { INDIAN_STATES } from './tallyListHelpers';

export type AssignmentPhase =
  | 'company-create'
  | 'select-company'
  | 'gateway'
  | 'master-list'
  | 'group-create'
  | 'ledger-create'
  | 'cost-category-create'
  | 'cost-centre-create'
  | 'voucher-entry';

export function extractStateFromAddress(address: string, fallback = 'Maharashtra'): string {
  const lower = address.toLowerCase();
  const match = INDIAN_STATES.find((st) => lower.includes(st.toLowerCase()));
  return match ?? fallback;
}

export function getFirstUnfinishedGroupIndex(
  assignment: GroupAssignment,
  progress: AssignmentProgressState,
): number {
  const doneMap = progress.groupsDone[assignment.id] ?? {};
  const idx = assignment.subGroups.findIndex((g) => !doneMap[g.id]);
  return idx === -1 ? 0 : idx;
}

export function getFirstUnfinishedLedgerIndex(
  assignment: LedgerAssignment,
  progress: AssignmentProgressState,
): number {
  const doneMap = progress.ledgersDone[assignment.id] ?? {};
  const idx = assignment.ledgers.findIndex((l) => !doneMap[l.id]);
  return idx === -1 ? 0 : idx;
}

export function getFirstUnfinishedVoucherIndex(
  voucherCase: VoucherCaseAssignment,
  progress: AssignmentProgressState,
): number {
  const doneMap = progress.vouchersDone[voucherCase.id] ?? {};
  const idx = voucherCase.transactions.findIndex((tx) => !doneMap[tx.id]);
  return idx === -1 ? 0 : idx;
}

/** Builds default TallyPrime Company Creation particulars for a Session 07 voucher example. */
export function buildVoucherCompanyParticulars(
  voucherCase: VoucherCaseAssignment,
): CompanyParticulars {
  const slug = voucherCase.companyName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 18) || 'company';
  const fyStartDate = voucherCase.hasDates ? '1-Apr-10' : '1-Apr-26';
  const financialYear = voucherCase.hasDates ? '2010-11' : '2026-27';
  return {
    name: voucherCase.companyName,
    address: 'Mumbai, Maharashtra',
    contact: '+91 98200 10001',
    email: `accounts@${slug}.in`,
    financialYear,
    fyStartDate,
    otherDetails: voucherCase.focus,
  };
}

/**
 * Derives the exact Step 2 ledger creation queue for a voucher case from its transactions,
 * skipping "Cash" because TallyPrime pre-creates Cash by default in every new company.
 */
export function getVoucherLedgerTasks(voucherCase: VoucherCaseAssignment): LedgerTaskItem[] {
  const seen = new Map<string, { name: string; group: string }>();
  for (const entry of voucherCase.ledgerDirectory) {
    const key = entry.name.trim().toLowerCase();
    if (!key || key === 'cash') continue;
    if (!seen.has(key)) {
      seen.set(key, { name: entry.name.trim(), group: entry.group.trim() });
    }
  }
  for (const tx of voucherCase.transactions) {
    for (const line of [...tx.debitLines, ...tx.creditLines]) {
      const key = line.ledger.trim().toLowerCase();
      if (!key || key === 'cash') continue;
      if (!seen.has(key)) {
        seen.set(key, { name: line.ledger.trim(), group: line.group.trim() });
      }
    }
  }
  return Array.from(seen.values())
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((entry, idx) => ({
      id: `${voucherCase.id}-led-${idx + 1}`,
      order: idx + 1,
      ledgerName: entry.name,
      subGroupName: entry.group,
      primaryGroup: entry.group,
    }));
}

export function getVoucherLedgerCreationStats(
  voucherCase: VoucherCaseAssignment,
  progress: AssignmentProgressState,
): {
  companyDone: boolean;
  total: number;
  completed: number;
  allDone: boolean;
  firstUnfinishedIndex: number;
} {
  const tasks = getVoucherLedgerTasks(voucherCase);
  const doneMap = progress.ledgersDone[voucherCase.id] ?? {};
  const completed = tasks.filter((t) => Boolean(doneMap[t.id])).length;
  const firstIdx = tasks.findIndex((t) => !doneMap[t.id]);
  return {
    companyDone: Boolean(progress.companySetupsDone[voucherCase.id]),
    total: tasks.length,
    completed,
    allDone: tasks.length > 0 && completed >= tasks.length,
    firstUnfinishedIndex: firstIdx === -1 ? 0 : firstIdx,
  };
}

export interface ReadyLedgerRef {
  name: string;
  group: string;
  reason: 'pre-created' | 'earlier';
}

export interface TransactionLedgerPlanItem {
  tx: VoucherTaskItem;
  txIndex: number;
  newLedgers: LedgerTaskItem[];
  readyLedgers: ReadyLedgerRef[];
}

/**
 * Maps every transaction in order (Tx 1 -> Tx N) to the new ledgers introduced
 * for the first time in that transaction (excluding pre-created "Cash") and any
 * already-ready ledgers, while reusing canonical task IDs from getVoucherLedgerTasks.
 */
export function buildTransactionLedgerPlan(
  voucherCase: VoucherCaseAssignment,
): TransactionLedgerPlanItem[] {
  const canonicalTasks = getVoucherLedgerTasks(voucherCase);
  const taskByLowerName = new Map<string, LedgerTaskItem>();
  for (const t of canonicalTasks) {
    taskByLowerName.set(t.ledgerName.trim().toLowerCase(), t);
  }

  const seenIntroduced = new Set<string>();
  return voucherCase.transactions.map((tx, txIndex) => {
    const newLedgers: LedgerTaskItem[] = [];
    const readyLedgers: ReadyLedgerRef[] = [];
    const seenInTx = new Set<string>();

    for (const line of [...tx.debitLines, ...tx.creditLines]) {
      const name = line.ledger.trim();
      const key = name.toLowerCase();
      if (!key || seenInTx.has(key)) continue;
      seenInTx.add(key);

      if (key === 'cash') {
        readyLedgers.push({ name, group: line.group.trim(), reason: 'pre-created' });
        continue;
      }
      if (seenIntroduced.has(key)) {
        readyLedgers.push({ name, group: line.group.trim(), reason: 'earlier' });
        continue;
      }
      seenIntroduced.add(key);
      const task = taskByLowerName.get(key);
      if (task) {
        newLedgers.push(task);
      }
    }

    return { tx, txIndex, newLedgers, readyLedgers };
  });
}

/** Returns the index of the first transaction that still has an uncreated ledger, or 0 if all done. */
export function getFirstUnfinishedTxLedgerStepIndex(
  voucherCase: VoucherCaseAssignment,
  progress: AssignmentProgressState,
): number {
  const plan = buildTransactionLedgerPlan(voucherCase);
  const doneMap = progress.ledgersDone[voucherCase.id] ?? {};
  const idx = plan.findIndex((item) => item.newLedgers.some((l) => !doneMap[l.id]));
  return idx === -1 ? 0 : idx;
}

/** Determines whether Gateway of Tally guides to Create (Step 2 ledgers) or Vouchers (Step 3). */
export function getVoucherGatewayTarget(
  voucherCase: VoucherCaseAssignment,
  progress: AssignmentProgressState,
): 'create' | 'vouchers' {
  const st = getVoucherLedgerCreationStats(voucherCase, progress);
  return st.allDone ? 'vouchers' : 'create';
}

export function getInitialVoucherCasePhase(
  voucherCase: VoucherCaseAssignment,
  progress: AssignmentProgressState,
): AssignmentPhase {
  return progress.companySetupsDone[voucherCase.id] ? 'gateway' : 'company-create';
}

export function getInitialAssignmentPhase(
  kind: AssignmentKind,
  isCompanyDone: boolean,
): AssignmentPhase {
  if (kind === 'groups') {
    return isCompanyDone ? 'gateway' : 'company-create';
  }
  if (kind === 'ledgers') {
    return 'select-company';
  }
  return isCompanyDone ? 'gateway' : 'company-create';
}

export type CostCenterGatewayTarget =
  | 'create-ledger'
  | 'create-category'
  | 'create-centre'
  | 'vouchers';

export function getFirstUnfinishedCostCenterLedgerIndex(
  assignment: CostCenterAssignment,
  progress: AssignmentProgressState,
): number {
  const doneMap = progress.ledgersDone[assignment.id] ?? {};
  const idx = assignment.ledgers.findIndex((l) => !doneMap[l.id]);
  return idx === -1 ? 0 : idx;
}

export function getFirstUnfinishedCostCategoryIndex(
  assignment: CostCenterAssignment,
  progress: AssignmentProgressState,
): number {
  const doneMap = progress.costCategoriesDone?.[assignment.id] ?? {};
  const idx = assignment.costCategories.findIndex((c) => !doneMap[c.id]);
  return idx === -1 ? 0 : idx;
}

export function getFirstUnfinishedCostCentreIndex(
  assignment: CostCenterAssignment,
  progress: AssignmentProgressState,
): number {
  const doneMap = progress.costCentresDone?.[assignment.id] ?? {};
  const idx = assignment.costCentres.findIndex((c) => !doneMap[c.id]);
  return idx === -1 ? 0 : idx;
}

export function getFirstUnfinishedCostCenterVoucherIndex(
  assignment: CostCenterAssignment,
  progress: AssignmentProgressState,
): number {
  const doneMap = progress.vouchersDone[assignment.id] ?? {};
  const idx = assignment.transactions.findIndex((tx) => !doneMap[tx.id]);
  return idx === -1 ? 0 : idx;
}

export function getCostCenterGatewayTarget(
  assignment: CostCenterAssignment,
  progress: AssignmentProgressState,
): CostCenterGatewayTarget {
  const ledMap = progress.ledgersDone[assignment.id] ?? {};
  if (assignment.ledgers.some((l) => !ledMap[l.id])) return 'create-ledger';
  const catMap = progress.costCategoriesDone?.[assignment.id] ?? {};
  if (assignment.costCategories.some((c) => !catMap[c.id])) return 'create-category';
  const ctrMap = progress.costCentresDone?.[assignment.id] ?? {};
  if (assignment.costCentres.some((c) => !ctrMap[c.id])) return 'create-centre';
  return 'vouchers';
}

export function getInitialCostCenterPhase(
  assignment: CostCenterAssignment,
  progress: AssignmentProgressState,
): AssignmentPhase {
  return progress.companySetupsDone[assignment.id] ? 'gateway' : 'company-create';
}

export function getLedgerOptionsForCostCenterAssignment(
  assignment: CostCenterAssignment,
): string[] {
  const names = new Set<string>(['Cash']);
  for (const l of assignment.ledgers) {
    if (l.ledgerName.trim()) names.add(l.ledgerName.trim());
  }
  for (const tx of assignment.transactions) {
    for (const d of tx.debitLines) names.add(d.ledger.trim());
    for (const c of tx.creditLines) names.add(c.ledger.trim());
  }
  return Array.from(names).sort((a, b) => a.localeCompare(b));
}

export function voucherShortcutToKind(shortcut: string): VoucherKind | null {
  switch (shortcut) {
    case 'F4':
      return 'Contra';
    case 'F5':
      return 'Payment';
    case 'F6':
      return 'Receipt';
    case 'F7':
      return 'Journal';
    case 'F8':
      return 'Sales';
    case 'F9':
      return 'Purchase';
    case 'Alt+F5':
      return 'Debit Note';
    case 'Alt+F6':
      return 'Credit Note';
    default:
      return null;
  }
}

export function voucherKindToShortcut(kind: VoucherKind): VoucherShortcutKey {
  switch (kind) {
    case 'Contra':
      return 'F4';
    case 'Payment':
      return 'F5';
    case 'Receipt':
      return 'F6';
    case 'Journal':
      return 'F7';
    case 'Sales':
      return 'F8';
    case 'Purchase':
      return 'F9';
    case 'Debit Note':
      return 'Alt+F5';
    case 'Credit Note':
      return 'Alt+F6';
  }
}

export function isVoucherTypeAccepted(expected: VoucherTaskItem, actual: VoucherKind): boolean {
  const allowed: VoucherKind[] = [
    expected.voucherType,
    ...(expected.alternateVoucherTypes ?? []),
  ];
  return allowed.includes(actual);
}

/**
 * Formats a compact hint listing the required Dr/Cr entries for a voucher task
 * without revealing them until the learner explicitly toggles "Show hint".
 */
export function buildVoucherHintText(tx: VoucherTaskItem): string {
  const drText = tx.debitLines.map((d) => `${d.ledger} (₹${d.amount.toLocaleString('en-IN')})`).join(' + ');
  const crText = tx.creditLines.map((c) => `${c.ledger} (₹${c.amount.toLocaleString('en-IN')})`).join(' + ');
  const parts = [`Voucher: ${tx.voucherType} (${tx.shortcut})`];
  if (tx.date) parts.push(`Date: ${tx.date}`);
  if (tx.billRef && tx.billRefType) parts.push(`${tx.billRefType}: ${tx.billRef}`);
  parts.push(`Dr: ${drText}`);
  parts.push(`Cr: ${crText}`);
  return parts.join(' · ');
}

export function getLedgerOptionsForCase(voucherCase: VoucherCaseAssignment): string[] {
  const names = new Set<string>();
  for (const entry of voucherCase.ledgerDirectory) {
    if (entry.name.trim()) names.add(entry.name.trim());
  }
  for (const tx of voucherCase.transactions) {
    for (const d of tx.debitLines) names.add(d.ledger.trim());
    for (const c of tx.creditLines) names.add(c.ledger.trim());
  }
  return Array.from(names).sort((a, b) => a.localeCompare(b));
}

export function getSubGroupOptionsForLedgerAssignment(assignment: LedgerAssignment): string[] {
  const names = new Set<string>();
  for (const block of assignment.groups) {
    names.add(block.subGroupName);
  }
  return Array.from(names).sort((a, b) => a.localeCompare(b));
}

export function getParentPrimaryGroupMap(assignment: LedgerAssignment): Record<string, string> {
  const map: Record<string, string> = {};
  for (const block of assignment.groups) {
    map[block.subGroupName] = block.primaryGroup;
  }
  return map;
}
