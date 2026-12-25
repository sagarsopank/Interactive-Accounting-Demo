import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ORDER_VOUCHER_ASSIGNMENTS } from '../data/orderVoucherData.ts';
import {
  buildSavedOrderVoucherRecord,
  computeOpeningBalanceTotals,
  computeOrderGodownStock,
  getAutoVoucherNumberForTask,
  validateOrderVoucherEntry,
  validateVoucherTypeAlteration,
} from './orderVoucherEngine.ts';
import type { SavedOrderVoucherRecord } from '../types/assignments.ts';

describe('Order Vouchers — Memorex Electronics', () => {
  const memorex = ORDER_VOUCHER_ASSIGNMENTS[0];

  it('has balanced opening balances of Rs. 1,15,000 Dr === Cr', () => {
    const totals = computeOpeningBalanceTotals(memorex);
    assert.equal(totals.drTotal, 115000);
    assert.equal(totals.crTotal, 115000);
    assert.equal(totals.balanced, true);
  });

  it('has exact Step 2, Step 3, Step 4, and Step 5 counts', () => {
    assert.equal(memorex.stockGroups.length, 1);
    assert.equal(memorex.units.length, 1);
    assert.equal(memorex.godowns.length, 2);
    assert.equal(memorex.stockItems.length, 2);
    assert.equal(memorex.voucherTypes.length, 4);
    assert.equal(memorex.ledgers.length, 12);
    assert.equal(memorex.transactions.length, 18);
  });

  it('auto-numbers vouchers using Step 3 prefix + width 4 + prefill zero settings', () => {
    const byOrder = (n: number) => memorex.transactions.find((t) => t.order === n)!;
    assert.equal(getAutoVoucherNumberForTask(memorex, byOrder(1)), 'PO0001');
    assert.equal(getAutoVoucherNumberForTask(memorex, byOrder(6)), 'PO0002');
    assert.equal(getAutoVoucherNumberForTask(memorex, byOrder(5)), 'Del Note0001');
    assert.equal(getAutoVoucherNumberForTask(memorex, byOrder(11)), 'Invoice No0001');
    assert.equal(getAutoVoucherNumberForTask(memorex, byOrder(14)), 'Invoice No0002');
    assert.equal(getAutoVoucherNumberForTask(memorex, byOrder(15)), 'DN0001');
  });

  it('validates Sales Voucher Type alteration including Print Title and Declaration', () => {
    const salesVt = memorex.voucherTypes.find((v) => v.name === 'Sales')!;
    const ok = validateVoucherTypeAlteration(salesVt, {
      abbreviation: 'Sale',
      methodOfNumbering: 'Automatic',
      useAdvanceConfig: 'Yes',
      startingNumber: '1',
      widthOfNumericalPart: '4',
      prefillWithZero: 'Yes',
      restartApplicableFrom: '01-Apr-2026',
      restartStartingNumber: '1',
      restartPeriodicity: 'Yearly',
      prefixApplicableFrom: '01-Apr-2026',
      prefix: 'Invoice No',
      suffix: '',
      useEffectiveDates: 'No',
      optionalAsDefault: 'No',
      useCommonNarration: 'Yes',
      narrationForEachEntry: 'Yes',
      printAfterSaving: 'No',
      defaultPrintTitle: 'Invoice',
      declaration: 'Goods once sold cannot be taken back',
    });
    assert.equal(ok.valid, true);
  });

  it('reconciles godown book stock (48 TV / 42 WM) and physical count (45 TV / 40 WM)', () => {
    const saved: Record<string, SavedOrderVoucherRecord> = {};
    for (const tx of memorex.transactions.slice(0, 17)) {
      saved[tx.id] = buildSavedOrderVoucherRecord(memorex, tx, {
        voucherType: tx.voucherType,
        date: tx.date,
        referenceNo: tx.supplierInvoiceNo ?? tx.referenceNo ?? '',
        partyLedger: tx.partyLedger ?? '',
        accountingLedger: tx.accountingLedger ?? '',
        orderNo: tx.orderNo ?? '',
        trackingNo: tx.trackingNo ?? '',
        originalInvoiceDate: '',
        items: (tx.items ?? []).map((it) => ({
          itemName: it.itemName,
          godown: it.godown,
          quantity: String(it.quantity),
          rate: String(it.rate),
          amount: String(it.amount),
          trackingNo: it.trackingNo,
          orderNo: it.orderNo,
        })),
        sourceItems: (tx.sourceItems ?? []).map((s) => ({
          itemName: s.itemName,
          godown: s.godown,
          quantity: String(s.quantity),
          rate: String(s.rate),
          amount: String(s.amount),
        })),
        destinationItems: (tx.destinationItems ?? []).map((d) => ({
          itemName: d.itemName,
          godown: d.godown,
          quantity: String(d.quantity),
          rate: String(d.rate),
          amount: String(d.amount),
        })),
        physicalItems: [],
        bankAccount: tx.bankAccount ?? '',
        amount: tx.amount ? String(tx.amount) : '',
        billRefType: tx.billRefType ?? 'Agst Ref',
        billRef: tx.billRef ?? '',
        instrumentNo: tx.instrumentNo ?? '',
        instrumentBank: tx.instrumentBank ?? '',
        instrumentBranch: tx.instrumentBranch ?? '',
        narration: tx.narration,
      });
    }
    const book = computeOrderGodownStock(memorex, saved);
    assert.equal(book.find((b) => b.itemName === 'TV' && b.godown === 'Warehouse')?.quantity, 48);
    assert.equal(
      book.find((b) => b.itemName === 'Washing Machine' && b.godown === 'Shop')?.quantity,
      42,
    );

    const tx18 = memorex.transactions[17];
    saved[tx18.id] = buildSavedOrderVoucherRecord(memorex, tx18, {
      voucherType: 'Physical Stock',
      date: tx18.date,
      referenceNo: '',
      partyLedger: '',
      accountingLedger: '',
      orderNo: '',
      trackingNo: '',
      originalInvoiceDate: '',
      items: [],
      sourceItems: [],
      destinationItems: [],
      physicalItems: (tx18.physicalItems ?? []).map((p) => ({
        itemName: p.itemName,
        godown: p.godown,
        quantity: String(p.quantity),
      })),
      bankAccount: '',
      amount: '',
      billRefType: 'Agst Ref',
      billRef: '',
      instrumentNo: '',
      instrumentBank: '',
      instrumentBranch: '',
      narration: tx18.narration,
    });
    const afterPhysical = computeOrderGodownStock(memorex, saved);
    assert.equal(
      afterPhysical.find((b) => b.itemName === 'TV' && b.godown === 'Warehouse')?.quantity,
      45,
    );
    assert.equal(
      afterPhysical.find((b) => b.itemName === 'Washing Machine' && b.godown === 'Shop')?.quantity,
      40,
    );
  });

  it('accepts Cheque No. 654897 and rejects 568702 on Voucher 16', () => {
    const tx16 = memorex.transactions.find((t) => t.order === 16)!;
    const base = {
      voucherType: 'Receipt' as const,
      date: tx16.date,
      referenceNo: '',
      partyLedger: tx16.partyLedger!,
      accountingLedger: '',
      orderNo: '',
      trackingNo: '',
      originalInvoiceDate: '',
      items: [],
      sourceItems: [],
      destinationItems: [],
      physicalItems: [],
      bankAccount: tx16.bankAccount!,
      amount: '300000',
      billRefType: 'Agst Ref',
      billRef: 'Invoice No0002',
      instrumentNo: '654897',
      instrumentBank: 'Bank of Baroda (India)',
      instrumentBranch: 'Kothrud',
      narration: tx16.narration,
    };
    assert.equal(validateOrderVoucherEntry(tx16, base).valid, true);
    assert.equal(validateOrderVoucherEntry(tx16, { ...base, instrumentNo: '568702' }).valid, false);
  });
});
