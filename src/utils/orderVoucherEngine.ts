import type {
  AssignmentProgressState,
  OrderItemLineDef,
  OrderLedgerTaskItem,
  OrderPhysicalStockLine,
  OrderStockJournalLine,
  OrderVoucherAssignment,
  OrderVoucherKind,
  OrderVoucherTaskItem,
  SavedOrderVoucherRecord,
  VoucherTypeAlterTask,
} from '../types/assignments';
import { formatInr, parseInrAmount } from './assignmentsEngine';

export function normalizeText(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export interface OrderVoucherValidationResult {
  valid: boolean;
  message?: string;
  focusId?: string;
}

export interface VoucherTypeAlterDraft {
  abbreviation: string;
  methodOfNumbering: string;
  useAdvanceConfig: string; // 'Yes' | 'No'
  startingNumber: string;
  widthOfNumericalPart: string;
  prefillWithZero: string; // 'Yes' | 'No'
  restartApplicableFrom: string;
  restartStartingNumber: string;
  restartPeriodicity: string;
  prefixApplicableFrom: string;
  prefix: string;
  suffix: string;
  useEffectiveDates: string;
  optionalAsDefault: string;
  useCommonNarration: string;
  narrationForEachEntry: string;
  printAfterSaving: string;
  defaultPrintTitle: string;
  declaration: string;
}

export interface OrderLedgerDraft {
  name: string;
  under: string;
  maintainBillByBill: string; // 'Yes' | 'No'
  openingBalance: string;
  openingBalanceType: 'Dr' | 'Cr' | '';
}

export interface PoOrderDetailsDraft {
  modeTermsOfPayment: string;
  otherReferences: string;
  termsOfDelivery: string;
  dispatchThrough: string;
  destination: string;
  carrierName: string;
  lrRrNo: string;
  lrRrDate: string;
  motorVehicleNo: string;
}

export interface PoPartyDetailsDraft {
  supplierName: string;
  mailingName: string;
  address: string;
  state: string;
  country: string;
  gstRegType: string;
  gstin: string;
  placeOfSupply: string;
}

export interface OrderVoucherDraft {
  voucherType: OrderVoucherKind | string;
  date: string;
  referenceNo: string;
  partyLedger: string;
  accountingLedger: string;
  orderNo: string;
  trackingNo: string;
  originalInvoiceDate: string;
  orderDetails?: PoOrderDetailsDraft;
  partyDetails?: PoPartyDetailsDraft;
  items: Array<{
    itemName: string;
    godown: string;
    quantity: string;
    rate: string;
    amount: string;
    discPct?: string;
    dueDate?: string;
    trackingNo?: string;
    orderNo?: string;
  }>;
  sourceItems: Array<{
    itemName: string;
    godown: string;
    quantity: string;
    rate: string;
    amount: string;
  }>;
  destinationItems: Array<{
    itemName: string;
    godown: string;
    quantity: string;
    rate: string;
    amount: string;
  }>;
  physicalItems: Array<{
    itemName: string;
    godown: string;
    quantity: string;
  }>;
  bankAccount: string;
  amount: string;
  billRefType: string;
  billRef: string;
  instrumentNo: string;
  instrumentBank: string;
  instrumentBranch: string;
  narration: string;
}

export function formatAutoVoucherNumber(
  rule: Pick<VoucherTypeAlterTask, 'prefix' | 'suffix' | 'widthOfNumericalPart' | 'prefillWithZero'>,
  seqNumber: number,
): string {
  const numStr = rule.prefillWithZero
    ? String(seqNumber).padStart(rule.widthOfNumericalPart, '0')
    : String(seqNumber);
  return `${rule.prefix}${numStr}${rule.suffix}`;
}

export function getAutoVoucherNumberForTask(
  assignment: OrderVoucherAssignment,
  tx: OrderVoucherTaskItem,
): string {
  const alterRule = assignment.voucherTypes.find((vt) => vt.name === tx.voucherType);
  if (!alterRule) {
    return tx.autoVoucherNo ?? String(tx.order);
  }
  const sameTypePrior = assignment.transactions.filter(
    (t) => t.voucherType === tx.voucherType && t.order < tx.order,
  ).length;
  return formatAutoVoucherNumber(alterRule, alterRule.startingNumber + sameTypePrior);
}

export function computeOpeningBalanceTotals(assignment: OrderVoucherAssignment): {
  drTotal: number;
  crTotal: number;
  balanced: boolean;
} {
  let drTotal = 0;
  let crTotal = 0;
  for (const l of assignment.ledgers) {
    const amt = l.openingBalance ?? 0;
    if (amt <= 0) continue;
    if (l.openingBalanceType === 'Dr') drTotal += amt;
    if (l.openingBalanceType === 'Cr') crTotal += amt;
  }
  return { drTotal, crTotal, balanced: drTotal === crTotal };
}

export interface GodownStockBalance {
  itemName: string;
  godown: string;
  unit: string;
  quantity: number;
}

export function computeOrderGodownStock(
  assignment: OrderVoucherAssignment,
  savedMap: Record<string, SavedOrderVoucherRecord>,
): GodownStockBalance[] {
  const map = new Map<string, GodownStockBalance>();
  const keyOf = (item: string, gd: string) => `${normalizeText(item)}||${normalizeText(gd)}`;
  const ensure = (item: string, gd: string, unit = 'Nos') => {
    const k = keyOf(item, gd);
    if (!map.has(k)) {
      map.set(k, { itemName: item, godown: gd, unit, quantity: 0 });
    }
    return map.get(k)!;
  };

  for (const item of assignment.stockItems) {
    for (const gd of assignment.godowns) {
      ensure(item.name, gd.name, item.unit);
    }
  }

  for (const tx of assignment.transactions) {
    const saved = savedMap[tx.id];
    if (!saved) continue;

    switch (saved.voucherType) {
      case 'Receipt Note':
        for (const it of saved.items ?? []) {
          ensure(it.itemName, it.godown, it.unit).quantity += it.quantity;
        }
        break;
      case 'Delivery Note':
        for (const it of saved.items ?? []) {
          ensure(it.itemName, it.godown, it.unit).quantity -= it.quantity;
        }
        break;
      case 'Rejections Out':
        for (const it of saved.items ?? []) {
          ensure(it.itemName, it.godown, it.unit).quantity -= it.quantity;
        }
        break;
      case 'Rejections In':
        for (const it of saved.items ?? []) {
          ensure(it.itemName, it.godown, it.unit).quantity += it.quantity;
        }
        break;
      case 'Stock Journal':
        for (const src of saved.sourceItems ?? []) {
          ensure(src.itemName, src.godown, src.unit).quantity -= src.quantity;
        }
        for (const dst of saved.destinationItems ?? []) {
          ensure(dst.itemName, dst.godown, dst.unit).quantity += dst.quantity;
        }
        break;
      case 'Sales':
        // Only direct cash/untracked sales reduce stock again; tracked sales already moved stock on Delivery Note.
        for (const it of saved.items ?? []) {
          if (!it.trackingNo || normalizeText(it.trackingNo) === 'not applicable') {
            ensure(it.itemName, it.godown, it.unit).quantity -= it.quantity;
          }
        }
        break;
      case 'Debit Note':
        for (const it of saved.items ?? []) {
          ensure(it.itemName, it.godown, it.unit).quantity -= it.quantity;
        }
        break;
      case 'Physical Stock':
        for (const ph of saved.physicalItems ?? []) {
          ensure(ph.itemName, ph.godown, ph.unit).quantity = ph.quantity;
        }
        break;
      default:
        break;
    }
  }

  return Array.from(map.values());
}

export interface OrderTrackingSnapshot {
  pendingPurchaseOrders: string[];
  pendingSalesOrders: string[];
  openReceiptNotes: string[];
  openDeliveryNotes: string[];
  billBalances: Array<{ billRef: string; party: string; pending: number; side: 'Dr' | 'Cr' }>;
}

export function computeOrderTrackingSnapshot(
  assignment: OrderVoucherAssignment,
  savedMap: Record<string, SavedOrderVoucherRecord>,
): OrderTrackingSnapshot {
  const poSet = new Set<string>();
  const soSet = new Set<string>();
  const rnSet = new Set<string>();
  const dnSet = new Set<string>();
  const bills = new Map<string, { billRef: string; party: string; pending: number; side: 'Dr' | 'Cr' }>();

  for (const tx of assignment.transactions) {
    const saved = savedMap[tx.id];
    if (!saved) continue;

    if (saved.voucherType === 'Purchase Order' && saved.orderNo) {
      poSet.add(saved.orderNo);
    } else if (saved.voucherType === 'Sales Order' && saved.orderNo) {
      soSet.add(saved.orderNo);
    } else if (saved.voucherType === 'Receipt Note') {
      if (saved.orderNo) poSet.delete(saved.orderNo);
      if (saved.trackingNo) rnSet.add(saved.trackingNo);
    } else if (saved.voucherType === 'Delivery Note') {
      if (saved.orderNo) soSet.delete(saved.orderNo);
      if (saved.trackingNo) dnSet.add(saved.trackingNo);
    } else if (saved.voucherType === 'Purchase') {
      for (const ref of tx.receiptNoteRefs ?? []) rnSet.delete(ref);
      const refNo = saved.referenceNo || tx.supplierInvoiceNo || saved.voucherNo;
      if (saved.partyLedger && refNo) {
        bills.set(refNo, {
          billRef: refNo,
          party: saved.partyLedger,
          pending: saved.amount,
          side: 'Cr',
        });
      }
    } else if (saved.voucherType === 'Sales') {
      if (tx.deliveryNoteRef) dnSet.delete(tx.deliveryNoteRef);
      if (saved.partyLedger && saved.partyLedger !== 'Cash A/c') {
        bills.set(saved.voucherNo, {
          billRef: saved.voucherNo,
          party: saved.partyLedger,
          pending: saved.amount,
          side: 'Dr',
        });
      }
    } else if (saved.voucherType === 'Debit Note' && tx.originalInvoiceNo) {
      const bill = bills.get(tx.originalInvoiceNo);
      if (bill) bill.pending = Math.max(0, bill.pending - saved.amount);
    } else if ((saved.voucherType === 'Receipt' || saved.voucherType === 'Payment') && saved.billRef) {
      const bill = bills.get(saved.billRef);
      if (bill) bill.pending = Math.max(0, bill.pending - saved.amount);
    }
  }

  return {
    pendingPurchaseOrders: Array.from(poSet),
    pendingSalesOrders: Array.from(soSet),
    openReceiptNotes: Array.from(rnSet),
    openDeliveryNotes: Array.from(dnSet),
    billBalances: Array.from(bills.values()),
  };
}

export function getOrderVoucherStats(
  assignment: OrderVoucherAssignment,
  progress: AssignmentProgressState,
) {
  const companyDone = Boolean(progress.companySetupsDone[assignment.id]);
  const sgMap = progress.stockGroupsDone?.[assignment.id] ?? {};
  const uMap = progress.unitsDone?.[assignment.id] ?? {};
  const gdMap = progress.godownsDone?.[assignment.id] ?? {};
  const siMap = progress.stockItemsDone?.[assignment.id] ?? {};
  const vtMap = progress.voucherTypesDone?.[assignment.id] ?? {};
  const ledMap = progress.ledgersDone[assignment.id] ?? {};
  const ovMap = progress.orderVouchersDone?.[assignment.id] ?? {};

  const invDone =
    assignment.stockGroups.filter((g) => Boolean(sgMap[g.id])).length +
    assignment.units.filter((u) => Boolean(uMap[u.id])).length +
    assignment.godowns.filter((g) => Boolean(gdMap[g.id])).length +
    assignment.stockItems.filter((i) => Boolean(siMap[i.id])).length;
  const invTotal =
    assignment.stockGroups.length +
    assignment.units.length +
    assignment.godowns.length +
    assignment.stockItems.length;

  const vtDone = assignment.voucherTypes.filter((v) => Boolean(vtMap[v.id])).length;
  const vtTotal = assignment.voucherTypes.length;
  const ledDone = assignment.ledgers.filter((l) => Boolean(ledMap[l.id])).length;
  const ledTotal = assignment.ledgers.length;
  const vchDone = assignment.transactions.filter((t) => Boolean(ovMap[t.id])).length;
  const vchTotal = assignment.transactions.length;

  const completedSteps = (companyDone ? 1 : 0) + invDone + vtDone + ledDone + vchDone;
  const totalSteps = 1 + invTotal + vtTotal + ledTotal + vchTotal;
  const percent = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  return {
    companyDone,
    invDone,
    invTotal,
    vtDone,
    vtTotal,
    ledDone,
    ledTotal,
    vchDone,
    vchTotal,
    completedSteps,
    totalSteps,
    percent,
    isComplete: completedSteps === totalSteps,
  };
}

function sameText(a: string | undefined, b: string | undefined): boolean {
  return normalizeText(a ?? '') === normalizeText(b ?? '');
}

function sameDate(a: string | undefined, b: string | undefined): boolean {
  const norm = (s: string) =>
    normalizeText(s)
      .replace(/^0+/, '')
      .replace(/-0+/g, '-')
      .replace(/\s+/g, '');
  return norm(a ?? '') === norm(b ?? '');
}

export function validateVoucherTypeAlteration(
  expected: VoucherTypeAlterTask,
  draft: VoucherTypeAlterDraft,
): OrderVoucherValidationResult {
  if (!sameText(draft.abbreviation, expected.abbreviation)) {
    return {
      valid: false,
      message: `Enter Abbreviation as "${expected.abbreviation}" for ${expected.name}.`,
      focusId: 'vt-abbr',
    };
  }
  if (!sameText(draft.methodOfNumbering, expected.methodOfNumbering)) {
    return {
      valid: false,
      message: 'Select Method of Voucher Numbering as "Automatic".',
      focusId: 'vt-method',
    };
  }
  if (expected.useAdvanceConfig && draft.useAdvanceConfig !== 'Yes') {
    return {
      valid: false,
      message: 'Set "Set/Alter additional numbering details" to Yes and configure the prefix.',
      focusId: 'vt-adv',
    };
  }
  if (Number(draft.startingNumber) !== expected.startingNumber) {
    return {
      valid: false,
      message: `Starting Number must be ${expected.startingNumber}.`,
      focusId: 'vt-start',
    };
  }
  if (Number(draft.widthOfNumericalPart) !== expected.widthOfNumericalPart) {
    return {
      valid: false,
      message: `Width of Numerical Part must be ${expected.widthOfNumericalPart}.`,
      focusId: 'vt-width',
    };
  }
  if (expected.prefillWithZero && draft.prefillWithZero !== 'Yes') {
    return {
      valid: false,
      message: 'Set "Prefill with zero" to Yes.',
      focusId: 'vt-zero',
    };
  }
  if (!sameText(draft.prefix, expected.prefix)) {
    return {
      valid: false,
      message: `Enter Prefix Particulars as "${expected.prefix}" (exact spacing).`,
      focusId: 'vt-prefix',
    };
  }
  if (expected.defaultPrintTitle && !sameText(draft.defaultPrintTitle, expected.defaultPrintTitle)) {
    return {
      valid: false,
      message: `Set Default Print Title to "${expected.defaultPrintTitle}".`,
      focusId: 'vt-print-title',
    };
  }
  if (expected.declaration && !sameText(draft.declaration, expected.declaration)) {
    return {
      valid: false,
      message: `Enter Declaration as "${expected.declaration}".`,
      focusId: 'vt-declaration',
    };
  }
  return { valid: true };
}

export function validateOrderLedgerEntry(
  expected: OrderLedgerTaskItem,
  draft: OrderLedgerDraft,
): OrderVoucherValidationResult {
  if (!sameText(draft.name, expected.ledgerName)) {
    return {
      valid: false,
      message: `Ledger Name should be "${expected.ledgerName}".`,
      focusId: 'ledger-name',
    };
  }
  if (!sameText(draft.under, expected.primaryGroup)) {
    return {
      valid: false,
      message: `Select "${expected.primaryGroup}" under the "Under" field.`,
      focusId: 'ledger-under',
    };
  }
  if (expected.maintainBillByBill && draft.maintainBillByBill !== 'Yes') {
    return {
      valid: false,
      message: 'Set "Maintain balances bill-by-bill" to Yes for this party ledger.',
      focusId: 'ledger-bill',
    };
  }
  const expectedOp = expected.openingBalance ?? 0;
  const typedOp = parseInrAmount(draft.openingBalance);
  if (expectedOp > 0) {
    if (Math.abs(typedOp - expectedOp) > 0.01) {
      return {
        valid: false,
        message: `Enter Opening Balance ₹${formatInr(expectedOp)}.`,
        focusId: 'ledger-opening',
      };
    }
    if (draft.openingBalanceType !== expected.openingBalanceType) {
      return {
        valid: false,
        message: `Select ${expected.openingBalanceType} beside the Opening Balance.`,
        focusId: 'ledger-opening-type',
      };
    }
  }
  return { valid: true };
}

export function validateOrderVoucherEntry(
  expected: OrderVoucherTaskItem,
  draft: OrderVoucherDraft,
): OrderVoucherValidationResult {
  if (!sameText(draft.voucherType, expected.voucherType)) {
    return {
      valid: false,
      message: `Switch to ${expected.voucherType} (${expected.shortcut}) using F10: Other Vouchers or its shortcut.`,
      focusId: 'ord-vch-type',
    };
  }

  if (expected.date && !sameDate(draft.date, expected.date)) {
    return {
      valid: false,
      message: `Change voucher date (F2) to ${expected.date}.`,
      focusId: 'ord-vch-date',
    };
  }

  if (expected.voucherType === 'Stock Journal') {
    const expSrc = expected.sourceItems ?? [];
    const expDst = expected.destinationItems ?? [];
    if (draft.sourceItems.length < expSrc.length) {
      return { valid: false, message: 'Enter all Source (Consumption) item rows.', focusId: 'sj-src-0' };
    }
    for (let i = 0; i < expSrc.length; i += 1) {
      const e = expSrc[i];
      const d = draft.sourceItems[i];
      if (!sameText(d.itemName, e.itemName)) {
        return { valid: false, message: `Source item row ${i + 1} should be ${e.itemName}.`, focusId: `sj-src-item-${i}` };
      }
      if (!sameText(d.godown, e.godown)) {
        return { valid: false, message: `Source godown should be ${e.godown}.`, focusId: `sj-src-gd-${i}` };
      }
      if (Number(d.quantity) !== e.quantity) {
        return { valid: false, message: `Source quantity should be ${e.quantity} ${e.unit}.`, focusId: `sj-src-qty-${i}` };
      }
      if (parseInrAmount(d.rate) !== e.rate) {
        return { valid: false, message: `Source rate should be ₹${formatInr(e.rate)}.`, focusId: `sj-src-rate-${i}` };
      }
    }
    for (let i = 0; i < expDst.length; i += 1) {
      const e = expDst[i];
      const d = draft.destinationItems[i];
      if (!d || !sameText(d.itemName, e.itemName)) {
        return { valid: false, message: `Destination item row ${i + 1} should be ${e.itemName}.`, focusId: `sj-dst-item-${i}` };
      }
      if (!sameText(d.godown, e.godown)) {
        return { valid: false, message: `Destination godown should be ${e.godown}.`, focusId: `sj-dst-gd-${i}` };
      }
      if (Number(d.quantity) !== e.quantity) {
        return { valid: false, message: `Destination quantity should be ${e.quantity} ${e.unit}.`, focusId: `sj-dst-qty-${i}` };
      }
      if (parseInrAmount(d.rate) !== e.rate) {
        return { valid: false, message: `Destination rate should be ₹${formatInr(e.rate)}.`, focusId: `sj-dst-rate-${i}` };
      }
    }
    return { valid: true };
  }

  if (expected.voucherType === 'Physical Stock') {
    const expPh = expected.physicalItems ?? [];
    for (let i = 0; i < expPh.length; i += 1) {
      const e = expPh[i];
      const match = draft.physicalItems.find(
        (d) => sameText(d.itemName, e.itemName) && sameText(d.godown, e.godown),
      );
      if (!match) {
        return {
          valid: false,
          message: `Add Physical Stock row for ${e.itemName} in ${e.godown}.`,
          focusId: `ph-item-${i}`,
        };
      }
      if (Number(match.quantity) !== e.quantity) {
        return {
          valid: false,
          message: `Physical count for ${e.itemName} (${e.godown}) must be ${e.quantity} ${e.unit}.`,
          focusId: `ph-qty-${i}`,
        };
      }
    }
    return { valid: true };
  }

  if (expected.voucherType === 'Receipt' || expected.voucherType === 'Payment') {
    if (!sameText(draft.bankAccount, expected.bankAccount)) {
      return {
        valid: false,
        message: `Select Account "${expected.bankAccount}".`,
        focusId: 'ord-bank-acc',
      };
    }
    if (!sameText(draft.partyLedger, expected.partyLedger)) {
      return {
        valid: false,
        message: `Select Party Ledger "${expected.partyLedger}".`,
        focusId: 'ord-party',
      };
    }
    const amt = parseInrAmount(draft.amount);
    if (Math.abs(amt - (expected.amount ?? 0)) > 0.01) {
      return {
        valid: false,
        message: `Enter amount ₹${formatInr(expected.amount ?? 0)}.`,
        focusId: 'ord-amt',
      };
    }
    if (expected.billRef && !sameText(draft.billRef, expected.billRef)) {
      return {
        valid: false,
        message: `Select Bill-wise Agst Ref "${expected.billRef}".`,
        focusId: 'ord-bill-ref',
      };
    }
    if (expected.instrumentNo && !sameText(draft.instrumentNo, expected.instrumentNo)) {
      return {
        valid: false,
        message: `Enter Cheque / Instrument No. as "${expected.instrumentNo}".`,
        focusId: 'ord-cheque-no',
      };
    }
    return { valid: true };
  }

  // Order / Note / Rejection / Item Invoice vouchers
  if (expected.partyLedger && !sameText(draft.partyLedger, expected.partyLedger)) {
    return {
      valid: false,
      message: `Select Party A/c Name as "${expected.partyLedger}".`,
      focusId: 'ord-party',
    };
  }
  if (expected.accountingLedger && !sameText(draft.accountingLedger, expected.accountingLedger)) {
    return {
      valid: false,
      message: `Select Ledger as "${expected.accountingLedger}".`,
      focusId: 'ord-acct-ledger',
    };
  }
  if (expected.supplierInvoiceNo && !sameText(draft.referenceNo, expected.supplierInvoiceNo)) {
    return {
      valid: false,
      message: `Enter Supplier Invoice No. as "${expected.supplierInvoiceNo}".`,
      focusId: 'ord-ref-no',
    };
  }
  if (expected.referenceNo && !expected.supplierInvoiceNo && !expected.autoVoucherNo?.includes('000') && !sameText(draft.referenceNo, expected.referenceNo)) {
    return {
      valid: false,
      message: `Enter Reference No. as "${expected.referenceNo}".`,
      focusId: 'ord-ref-no',
    };
  }
  if (expected.orderNo && expected.voucherType === 'Sales Order' && !sameText(draft.orderNo, expected.orderNo)) {
    return {
      valid: false,
      message: `Enter Order No. as "${expected.orderNo}".`,
      focusId: 'ord-order-no',
    };
  }

  const expItems = expected.items ?? [];
  for (let i = 0; i < expItems.length; i += 1) {
    const e = expItems[i];
    const match = draft.items.find(
      (d) => sameText(d.itemName, e.itemName) && sameText(d.godown, e.godown),
    );
    if (!match) {
      return {
        valid: false,
        message: `Add ${e.itemName} with Godown "${e.godown}" (${e.quantity} ${e.unit} @ ₹${formatInr(e.rate)}).`,
        focusId: `ord-item-${i}`,
      };
    }
    if (Number(match.quantity) !== e.quantity) {
      return {
        valid: false,
        message: `Quantity for ${e.itemName} (${e.godown}) must be ${e.quantity} ${e.unit}.`,
        focusId: `ord-qty-${i}`,
      };
    }
    if (parseInrAmount(match.rate) !== e.rate) {
      return {
        valid: false,
        message: `Rate for ${e.itemName} must be ₹${formatInr(e.rate)}.`,
        focusId: `ord-rate-${i}`,
      };
    }
  }

  return { valid: true };
}

export function buildSavedOrderVoucherRecord(
  assignment: OrderVoucherAssignment,
  tx: OrderVoucherTaskItem,
  draft: OrderVoucherDraft,
): SavedOrderVoucherRecord {
  const autoNo = getAutoVoucherNumberForTask(assignment, tx);
  const items: OrderItemLineDef[] | undefined = tx.items
    ? draft.items
        .filter((d) => d.itemName.trim())
        .map((d) => {
          const qty = Number(d.quantity) || 0;
          const rate = parseInrAmount(d.rate);
          return {
            itemName: d.itemName,
            unit: 'Nos',
            godown: d.godown,
            quantity: qty,
            rate,
            amount: qty * rate,
            dueDate: d.dueDate,
            trackingNo: d.trackingNo || tx.trackingNo,
            orderNo: d.orderNo || tx.orderNo,
          };
        })
    : undefined;

  const sourceItems: OrderStockJournalLine[] | undefined = tx.sourceItems
    ? draft.sourceItems
        .filter((d) => d.itemName.trim())
        .map((d) => {
          const qty = Number(d.quantity) || 0;
          const rate = parseInrAmount(d.rate);
          return { itemName: d.itemName, godown: d.godown, unit: 'Nos', quantity: qty, rate, amount: qty * rate };
        })
    : undefined;

  const destinationItems: OrderStockJournalLine[] | undefined = tx.destinationItems
    ? draft.destinationItems
        .filter((d) => d.itemName.trim())
        .map((d) => {
          const qty = Number(d.quantity) || 0;
          const rate = parseInrAmount(d.rate);
          return { itemName: d.itemName, godown: d.godown, unit: 'Nos', quantity: qty, rate, amount: qty * rate };
        })
    : undefined;

  const physicalItems: OrderPhysicalStockLine[] | undefined = tx.physicalItems
    ? draft.physicalItems
        .filter((d) => d.itemName.trim())
        .map((d) => ({ itemName: d.itemName, godown: d.godown, unit: 'Nos', quantity: Number(d.quantity) || 0 }))
    : undefined;

  const amount =
    tx.amount ??
    items?.reduce((s, x) => s + x.amount, 0) ??
    sourceItems?.reduce((s, x) => s + x.amount, 0) ??
    0;

  return {
    taskId: tx.id,
    voucherType: tx.voucherType,
    date: draft.date || tx.date,
    voucherNo: autoNo,
    referenceNo: draft.referenceNo || tx.supplierInvoiceNo || tx.referenceNo,
    partyLedger: draft.partyLedger || tx.partyLedger,
    accountingLedger: draft.accountingLedger || tx.accountingLedger,
    amount,
    items,
    sourceItems,
    destinationItems,
    physicalItems,
    orderNo: draft.orderNo || tx.orderNo,
    trackingNo: draft.trackingNo || tx.trackingNo,
    billRef: draft.billRef || tx.billRef,
    instrumentNo: draft.instrumentNo || tx.instrumentNo,
    narration: draft.narration || tx.narration,
    savedAt: new Date().toISOString(),
  };
}
