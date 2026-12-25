import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildGoToItems,
  computeLedgerBalances,
  computePendingBills,
  createDefaultSandboxState,
  evaluateCalculatorExpression,
  F11_FEATURE_ROWS,
  formatTallyAmount,
  isSettingVisible,
  loadSandboxState,
  resetSandboxState,
  saveSandboxState,
  sumBillAllocations,
} from './tallySandboxStore';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
  };
}

describe('tallySandboxStore', () => {
  it('exposes official TallyHelp F11 sections and tier visibility rules', () => {
    const sections = new Set(F11_FEATURE_ROWS.map((r) => r.section));
    assert.ok(sections.has('Accounting'));
    assert.ok(sections.has('Inventory'));
    assert.ok(sections.has('Taxation'));
    assert.ok(sections.has('Online Access'));
    assert.ok(sections.has('Payroll'));
    assert.ok(sections.has('Others'));

    assert.equal(isSettingVisible('basic', false, false), true);
    assert.equal(isSettingVisible('more', false, false), false);
    assert.equal(isSettingVisible('more', true, false), true);
    assert.equal(isSettingVisible('all', true, false), false);
    assert.equal(isSettingVisible('all', false, true), true);
  });

  it('isolates Sandbox state per user email and keeps guest in-memory only', () => {
    const storage = createMemoryStorage();
    const stateA = createDefaultSandboxState();
    stateA.f11.enableCostCentres = true;
    stateA.company.name = 'Alpha Traders';

    saveSandboxState(storage, 'Alice@Test.com', false, stateA);
    saveSandboxState(storage, 'guest@local', true, {
      ...stateA,
      company: { ...stateA.company, name: 'Should Not Persist' },
    });

    const loadedAlice = loadSandboxState(storage, 'alice@test.com', false);
    assert.equal(loadedAlice.company.name, 'Alpha Traders');
    assert.equal(loadedAlice.f11.enableCostCentres, true);

    const loadedBob = loadSandboxState(storage, 'bob@test.com', false);
    assert.equal(loadedBob.company.name, 'Tavish Electronics');
    assert.equal(loadedBob.f11.enableCostCentres, false);

    const loadedGuest = loadSandboxState(storage, 'guest@local', true);
    assert.equal(loadedGuest.company.name, 'Tavish Electronics');

    resetSandboxState(storage, 'alice@test.com', false);
    assert.equal(loadSandboxState(storage, 'alice@test.com', false).company.name, 'Tavish Electronics');
  });

  it('tracks Bill-wise New Ref and Agst Ref pending balances accurately', () => {
    const state = createDefaultSandboxState();
    const initialBills = computePendingBills(state.vouchers);
    assert.equal(initialBills.length, 1);
    assert.equal(initialBills[0].billName, 'APX/26-27/01');
    assert.equal(initialBills[0].pendingAmount, 45000);

    const withPartialPayment = [
      ...state.vouchers,
      {
        id: 'vch-pay-1',
        voucherType: 'Payment' as const,
        voucherNo: '1',
        date: '5-Apr-26',
        narration: 'Partial payment',
        lines: [
          {
            ledgerName: 'Apex Consultants',
            side: 'Dr' as const,
            amount: 20000,
            billAllocations: [
              {
                id: 'ba-pay-1',
                refType: 'Agst Ref' as const,
                billName: 'APX/26-27/01',
                dueDate: '1-May-26',
                amount: 20000,
                side: 'Dr' as const,
              },
            ],
          },
          { ledgerName: 'HDFC Bank', side: 'Cr' as const, amount: 20000 },
        ],
      },
    ];

    const updatedBills = computePendingBills(withPartialPayment);
    assert.equal(updatedBills[0].pendingAmount, 25000);
    assert.equal(
      sumBillAllocations(withPartialPayment[1].lines[0].billAllocations ?? []),
      20000,
    );
  });

  it('computes closing ledger balances and Indian currency formatting', () => {
    const state = createDefaultSandboxState();
    const balances = computeLedgerBalances(state.ledgers, state.vouchers);
    const profFees = balances.find((b) => b.name === 'Professional Fees');
    const apex = balances.find((b) => b.name === 'Apex Consultants');

    assert.equal(profFees?.closingBalance, 50000);
    assert.equal(profFees?.closingSide, 'Dr');
    assert.equal(apex?.closingBalance, 45000);
    assert.equal(apex?.closingSide, 'Cr');
    assert.equal(formatTallyAmount(125000, true), '1,25,000.00');
  });

  it('safely evaluates TallyPrime calculator expressions without eval', () => {
    assert.deepEqual(evaluateCalculatorExpression('50000*10%'), { ok: true, value: 5000 });
    assert.deepEqual(evaluateCalculatorExpression('(100+50)*2 - 20'), { ok: true, value: 280 });
    assert.deepEqual(evaluateCalculatorExpression('1,000 / 4'), { ok: true, value: 250 });
    assert.equal(evaluateCalculatorExpression('10/0').ok, false);
    assert.equal(evaluateCalculatorExpression('alert(1)').ok, false);
    assert.equal(evaluateCalculatorExpression('').ok, false);
  });

  it('builds Go To palette entries including dynamic ledgers', () => {
    const state = createDefaultSandboxState();
    const items = buildGoToItems(state.ledgers);
    assert.ok(items.some((i) => i.label.includes('Company Features (F11)')));
    assert.ok(items.some((i) => i.label.includes('Bills Receivable & Payable')));
    assert.ok(items.some((i) => i.label.includes('Apex Consultants')));
  });
});
