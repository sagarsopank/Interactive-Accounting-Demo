import type {
  AssignmentProgressState,
  GodownTaskItem,
  InventoryAssignment,
  InventoryVoucherItem,
  ItemGodownAllocation,
  SavedInvoiceItemLine,
  SavedVoucherRecord,
  StockCategoryTaskItem,
  StockGroupTaskItem,
  StockItemTaskItem,
  UnitTaskItem,
  VoucherKind,
} from '../types/assignments';
import {
  formatInr,
  normalizeDateToken,
  normalizeLabel,
  parseInrAmount,
  type ValidationOutcome,
} from './assignmentsEngine';

export interface InventoryAssignmentStats {
  companyDone: boolean;
  ledgersDone: number;
  ledgersTotal: number;
  unitsDone: number;
  unitsTotal: number;
  stockGroupsDone: number;
  stockGroupsTotal: number;
  stockCategoriesDone: number;
  stockCategoriesTotal: number;
  godownsDone: number;
  godownsTotal: number;
  stockItemsDone: number;
  stockItemsTotal: number;
  vouchersDone: number;
  vouchersTotal: number;
  completedSteps: number;
  totalSteps: number;
  isComplete: boolean;
  percent: number;
}

export function getInventoryAssignmentStats(
  assignment: InventoryAssignment,
  progress: AssignmentProgressState,
): InventoryAssignmentStats {
  const companyDone = Boolean(progress.companySetupsDone[assignment.id]);
  const ledMap = progress.ledgersDone[assignment.id] ?? {};
  const unitMap = progress.unitsDone?.[assignment.id] ?? {};
  const sgMap = progress.stockGroupsDone?.[assignment.id] ?? {};
  const scMap = progress.stockCategoriesDone?.[assignment.id] ?? {};
  const gdMap = progress.godownsDone?.[assignment.id] ?? {};
  const itemMap = progress.stockItemsDone?.[assignment.id] ?? {};
  const vchMap = progress.vouchersDone[assignment.id] ?? {};

  const ledgersDone = assignment.ledgers.filter((l) => Boolean(ledMap[l.id])).length;
  const unitsDone = assignment.units.filter((u) => Boolean(unitMap[u.id])).length;
  const stockGroupsDone = assignment.stockGroups.filter((g) => Boolean(sgMap[g.id])).length;
  const stockCategoriesDone = assignment.stockCategories.filter((c) => Boolean(scMap[c.id])).length;
  const godownsDone = assignment.godowns.filter((g) => Boolean(gdMap[g.id])).length;
  const stockItemsDone = assignment.stockItems.filter((i) => Boolean(itemMap[i.id])).length;
  const vouchersDone = assignment.transactions.filter((tx) => Boolean(vchMap[tx.id])).length;

  const ledgersTotal = assignment.ledgers.length;
  const unitsTotal = assignment.units.length;
  const stockGroupsTotal = assignment.stockGroups.length;
  const stockCategoriesTotal = assignment.stockCategories.length;
  const godownsTotal = assignment.godowns.length;
  const stockItemsTotal = assignment.stockItems.length;
  const vouchersTotal = assignment.transactions.length;

  const completedSteps =
    (companyDone ? 1 : 0) +
    ledgersDone +
    unitsDone +
    stockGroupsDone +
    stockCategoriesDone +
    godownsDone +
    stockItemsDone +
    vouchersDone;
  const totalSteps =
    1 +
    ledgersTotal +
    unitsTotal +
    stockGroupsTotal +
    stockCategoriesTotal +
    godownsTotal +
    stockItemsTotal +
    vouchersTotal;

  const isComplete =
    companyDone &&
    ledgersDone === ledgersTotal &&
    unitsDone === unitsTotal &&
    stockGroupsDone === stockGroupsTotal &&
    stockCategoriesDone === stockCategoriesTotal &&
    godownsDone === godownsTotal &&
    stockItemsDone === stockItemsTotal &&
    vouchersDone === vouchersTotal &&
    vouchersTotal > 0;

  return {
    companyDone,
    ledgersDone,
    ledgersTotal,
    unitsDone,
    unitsTotal,
    stockGroupsDone,
    stockGroupsTotal,
    stockCategoriesDone,
    stockCategoriesTotal,
    godownsDone,
    godownsTotal,
    stockItemsDone,
    stockItemsTotal,
    vouchersDone,
    vouchersTotal,
    completedSteps,
    totalSteps,
    isComplete,
    percent: totalSteps === 0 ? 0 : Math.round((completedSteps / totalSteps) * 100),
  };
}

export function formatQty(qty: number, decimalPlaces = 0): string {
  if (!Number.isFinite(qty)) return '0';
  const rounded = Number(qty.toFixed(decimalPlaces));
  const absStr = Math.abs(rounded).toLocaleString('en-IN', {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  });
  return rounded < 0 ? `(-)${absStr}` : absStr;
}

export function parseQty(raw: string): number {
  const cleaned = raw.replace(/[,\s]/g, '').replace(/[a-zA-Z]+$/g, '').trim();
  if (!cleaned) return NaN;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : NaN;
}

/**
 * Compute running stock balances (total + per godown) directly from saved vouchers.
 * Purchase & Credit Note (Sales Return) increase stock; Sales & Debit Note (Purchase Return) decrease stock.
 */
export function computeRunningStockBalances(
  assignment: InventoryAssignment,
  savedMap: Record<string, SavedVoucherRecord>,
): {
  byItem: Record<string, number>;
  byItemGodown: Record<string, Record<string, number>>;
} {
  const byItem: Record<string, number> = {};
  const byItemGodown: Record<string, Record<string, number>> = {};

  for (const item of assignment.stockItems) {
    byItem[item.name] = 0;
    byItemGodown[item.name] = {};
    for (const gd of assignment.godowns) {
      byItemGodown[item.name][gd.name] = 0;
    }
  }

  for (const tx of assignment.transactions) {
    const saved = savedMap[tx.id];
    if (!saved || !saved.itemLines?.length) continue;
    const sign =
      saved.voucherType === 'Purchase' || saved.voucherType === 'Credit Note'
        ? 1
        : saved.voucherType === 'Sales' || saved.voucherType === 'Debit Note'
          ? -1
          : 0;
    if (sign === 0) continue;

    for (const line of saved.itemLines) {
      const matchedItem = assignment.stockItems.find(
        (it) => normalizeLabel(it.name) === normalizeLabel(line.itemName),
      );
      const key = matchedItem ? matchedItem.name : line.itemName;
      byItem[key] = Number(((byItem[key] ?? 0) + sign * line.quantity).toFixed(3));

      if (line.godownAllocations?.length) {
        if (!byItemGodown[key]) byItemGodown[key] = {};
        for (const alloc of line.godownAllocations) {
          const matchedGd = assignment.godowns.find(
            (g) => normalizeLabel(g.name) === normalizeLabel(alloc.godown),
          );
          const gdKey = matchedGd ? matchedGd.name : alloc.godown;
          byItemGodown[key][gdKey] = Number(
            ((byItemGodown[key][gdKey] ?? 0) + sign * alloc.quantity).toFixed(3),
          );
        }
      }
    }
  }

  return { byItem, byItemGodown };
}

export function getInventoryLedgerOptions(assignment: InventoryAssignment): string[] {
  const set = new Set<string>(['Cash', 'Profit & Loss A/c']);
  for (const l of assignment.ledgers) set.add(l.ledgerName);
  return Array.from(set);
}

export function getInventoryPartyOptions(
  assignment: InventoryAssignment,
  voucherType: VoucherKind,
): string[] {
  const names = new Set<string>(['Cash']);
  for (const l of assignment.ledgers) {
    if (
      voucherType === 'Purchase' || voucherType === 'Debit Note'
        ? l.primaryGroup === 'Sundry Creditors' || l.primaryGroup === 'Bank Accounts'
        : l.primaryGroup === 'Sundry Debtors' || l.primaryGroup === 'Bank Accounts'
    ) {
      names.add(l.ledgerName);
    }
  }
  for (const l of assignment.ledgers) {
    if (l.primaryGroup === 'Sundry Creditors' || l.primaryGroup === 'Sundry Debtors') {
      names.add(l.ledgerName);
    }
  }
  return Array.from(names);
}

export function getInventoryAccountingLedgerOptions(
  assignment: InventoryAssignment,
  voucherType: VoucherKind,
): string[] {
  if (voucherType === 'Purchase' || voucherType === 'Debit Note') {
    return assignment.ledgers
      .filter((l) => l.primaryGroup === 'Purchase Accounts')
      .map((l) => l.ledgerName);
  }
  return assignment.ledgers
    .filter((l) => l.primaryGroup === 'Sales Accounts')
    .map((l) => l.ledgerName);
}

/* ============================================================================
 * Validation Helpers
 * ============================================================================ */

export function validateUnitEntry(
  expected: UnitTaskItem,
  actual: {
    unitType: 'Simple' | 'Compound';
    symbol: string;
    formalName: string;
    decimalPlaces: string;
    firstUnit: string;
    conversion: string;
    secondUnit: string;
  },
): ValidationOutcome {
  const errors: string[] = [];
  if (actual.unitType !== expected.unitType) {
    errors.push(`Change Type to "${expected.unitType}".`);
  }
  if (expected.unitType === 'Simple') {
    if (normalizeLabel(actual.symbol) !== normalizeLabel(expected.symbol)) {
      errors.push(`Symbol should be "${expected.symbol}".`);
    }
    const dec = Number(actual.decimalPlaces);
    if (!Number.isInteger(dec) || dec !== expected.decimalPlaces) {
      errors.push(`Set Number of decimal places to "${expected.decimalPlaces}".`);
    }
  } else {
    if (normalizeLabel(actual.firstUnit) !== normalizeLabel(expected.firstUnit ?? '')) {
      errors.push(`Select First Unit as "${expected.firstUnit}".`);
    }
    const conv = Number(actual.conversion);
    if (!Number.isFinite(conv) || conv !== expected.conversion) {
      errors.push(`Set Conversion to "${expected.conversion}".`);
    }
    if (normalizeLabel(actual.secondUnit) !== normalizeLabel(expected.secondUnit ?? '')) {
      errors.push(`Select Second Unit as "${expected.secondUnit}".`);
    }
  }
  return { ok: errors.length === 0, errors };
}

export function validateStockGroupEntry(
  expected: StockGroupTaskItem,
  actual: { name: string; under: string },
): ValidationOutcome {
  const errors: string[] = [];
  if (normalizeLabel(actual.name) !== normalizeLabel(expected.name)) {
    errors.push(`Stock Group Name should be "${expected.name}".`);
  }
  if (normalizeLabel(actual.under) !== normalizeLabel(expected.under)) {
    errors.push(`Select Under as "${expected.under}".`);
  }
  return { ok: errors.length === 0, errors };
}

export function validateStockCategoryEntry(
  expected: StockCategoryTaskItem,
  actual: { name: string; under: string },
): ValidationOutcome {
  const errors: string[] = [];
  if (normalizeLabel(actual.name) !== normalizeLabel(expected.name)) {
    errors.push(`Stock Category Name should be "${expected.name}".`);
  }
  if (normalizeLabel(actual.under) !== normalizeLabel(expected.under)) {
    errors.push(`Select Under as "${expected.under}".`);
  }
  return { ok: errors.length === 0, errors };
}

export function validateGodownEntry(
  expected: GodownTaskItem,
  actual: { name: string; under: string },
): ValidationOutcome {
  const errors: string[] = [];
  if (normalizeLabel(actual.name) !== normalizeLabel(expected.name)) {
    errors.push(`Godown Name should be "${expected.name}".`);
  }
  if (normalizeLabel(actual.under) !== normalizeLabel(expected.under)) {
    errors.push(`Keep Under as "${expected.under}".`);
  }
  return { ok: errors.length === 0, errors };
}

export function validateStockItemEntry(
  expected: StockItemTaskItem,
  actual: { name: string; underGroup: string; category: string; unit: string },
  hasCategories: boolean,
): ValidationOutcome {
  const errors: string[] = [];
  if (normalizeLabel(actual.name) !== normalizeLabel(expected.name)) {
    errors.push(`Stock Item Name should be "${expected.name}".`);
  }
  if (normalizeLabel(actual.underGroup) !== normalizeLabel(expected.underGroup)) {
    errors.push(`Select Under Stock Group as "${expected.underGroup}".`);
  }
  if (hasCategories) {
    const expCat = expected.category ?? 'Not Applicable';
    if (normalizeLabel(actual.category) !== normalizeLabel(expCat)) {
      errors.push(`Select Category as "${expCat}".`);
    }
  }
  if (normalizeLabel(actual.unit) !== normalizeLabel(expected.unit)) {
    errors.push(`Select Units as "${expected.unit}".`);
  }
  return { ok: errors.length === 0, errors };
}

export interface InvoiceDraftLine {
  id: string;
  itemName: string;
  quantity: string;
  rate: string;
  unit: string;
  godownAllocations?: ItemGodownAllocation[];
}

export interface ItemInvoiceDraft {
  voucherType: VoucherKind;
  date: string;
  partyLedger: string;
  accountingLedger: string;
  invoiceRef: string;
  lines: InvoiceDraftLine[];
  narration: string;
}

export function validateItemInvoiceEntry(
  expected: InventoryVoucherItem,
  draft: ItemInvoiceDraft,
  hasGodowns: boolean,
): { outcome: ValidationOutcome; normalizedLines: SavedInvoiceItemLine[]; total: number } {
  const errors: string[] = [];
  if (draft.voucherType !== expected.voucherType) {
    errors.push(`Switch voucher type to ${expected.voucherType} (${expected.shortcut}).`);
  }
  if (normalizeDateToken(draft.date) !== normalizeDateToken(expected.date)) {
    errors.push(`Set Date (F2) to "${expected.date}".`);
  }
  if (normalizeLabel(draft.partyLedger) !== normalizeLabel(expected.partyLedger ?? '')) {
    errors.push(`Select Party A/c name as "${expected.partyLedger}".`);
  }
  if (normalizeLabel(draft.accountingLedger) !== normalizeLabel(expected.accountingLedger ?? '')) {
    errors.push(
      `Select ${
        expected.voucherType === 'Purchase' || expected.voucherType === 'Debit Note'
          ? 'Purchase'
          : 'Sales'
      } ledger as "${expected.accountingLedger}".`,
    );
  }

  const nonEmptyLines = draft.lines.filter(
    (l) => l.itemName.trim() !== '' || l.quantity.trim() !== '' || l.rate.trim() !== '',
  );
  const expectedItems = expected.items ?? [];

  if (nonEmptyLines.length !== expectedItems.length) {
    errors.push(
      `Enter ${expectedItems.length} stock item line${expectedItems.length === 1 ? '' : 's'} (currently ${nonEmptyLines.length}).`,
    );
  }

  const normalizedLines: SavedInvoiceItemLine[] = [];
  let total = 0;
  const used = new Array<boolean>(nonEmptyLines.length).fill(false);

  for (const exp of expectedItems) {
    const matchIdx = nonEmptyLines.findIndex(
      (line, idx) =>
        !used[idx] && normalizeLabel(line.itemName) === normalizeLabel(exp.itemName),
    );
    if (matchIdx === -1) {
      errors.push(`Add item "${exp.itemName}" (${exp.quantity} ${exp.unit} @ ₹${formatInr(exp.rate)}).`);
      continue;
    }
    used[matchIdx] = true;
    const actual = nonEmptyLines[matchIdx];
    const qty = parseQty(actual.quantity);
    const rate = parseInrAmount(actual.rate);
    const qtyOk = Number.isFinite(qty) && Math.abs(qty - exp.quantity) < 0.001;
    const rateOk = Number.isFinite(rate) && Math.abs(rate - exp.rate) < 0.01;
    const lineAmt = qtyOk && rateOk ? exp.amount : Number(((qty || 0) * (rate || 0)).toFixed(2));
    total += lineAmt;

    if (!qtyOk) {
      errors.push(`"${exp.itemName}" quantity should be ${exp.quantity} ${exp.unit}.`);
    }
    if (!rateOk) {
      errors.push(`"${exp.itemName}" rate should be ₹${formatInr(exp.rate)}.`);
    }

    if (hasGodowns && exp.godownAllocations?.length) {
      const actualAllocs = (actual.godownAllocations ?? []).filter(
        (a) => a.godown.trim() && Number.isFinite(a.quantity) && a.quantity > 0,
      );
      if (actualAllocs.length !== exp.godownAllocations.length) {
        errors.push(
          `Allocate "${exp.itemName}" across ${exp.godownAllocations.length} godown${exp.godownAllocations.length === 1 ? '' : 's'} (${exp.godownAllocations.map((g) => `${g.godown}: ${g.quantity}`).join(', ')}).`,
        );
      } else {
        const gUsed = new Array<boolean>(actualAllocs.length).fill(false);
        for (const eg of exp.godownAllocations) {
          const gi = actualAllocs.findIndex(
            (ag, idx) =>
              !gUsed[idx] &&
              normalizeLabel(ag.godown) === normalizeLabel(eg.godown) &&
              Math.abs(ag.quantity - eg.quantity) < 0.001,
          );
          if (gi === -1) {
            errors.push(
              `"${exp.itemName}" godown allocation should include ${eg.godown}: ${eg.quantity} ${exp.unit}.`,
            );
            break;
          }
          gUsed[gi] = true;
        }
      }
    }

    normalizedLines.push({
      itemName: exp.itemName,
      unit: exp.unit,
      quantity: Number.isFinite(qty) ? qty : 0,
      rate: Number.isFinite(rate) ? rate : 0,
      amount: lineAmt,
      godownAllocations: actual.godownAllocations,
    });
  }

  return {
    outcome: { ok: errors.length === 0, errors },
    normalizedLines,
    total: Number(total.toFixed(2)),
  };
}
