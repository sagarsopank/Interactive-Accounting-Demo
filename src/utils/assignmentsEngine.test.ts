import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  SESSION_FIVE_ASSIGNMENTS,
  TOTAL_SESSION_FIVE_GROUPS,
} from '../data/sessionFiveAssignmentData.ts';
import {
  SESSION_SIX_ASSIGNMENTS,
  TOTAL_SESSION_SIX_LEDGERS,
} from '../data/sessionSixAssignmentData.ts';
import {
  SESSION_SEVEN_EXAMPLES,
  TOTAL_SESSION_SEVEN_TRANSACTIONS,
} from '../data/sessionSevenExamplesData.ts';
import {
  createEmptyAssignmentProgress,
  getAllPendingBillsForCase,
  getCompletedCourseAssignmentIds,
  getCompletedMainAssignmentTopicIds,
  validateCompanyFields,
  validateGroupEntry,
  validateLedgerEntry,
  validateVoucherEntry,
} from './assignmentsEngine.ts';
import { TALLY_PRIMARY_GROUPS } from '../types/assignments.ts';

describe('Assignment datasets integrity', () => {
  it('has exact Session 05 counts (3 companies, 55 sub-groups, valid primary groups)', () => {
    assert.equal(SESSION_FIVE_ASSIGNMENTS.length, 3);
    assert.equal(TOTAL_SESSION_FIVE_GROUPS, 55);
    assert.deepEqual(
      SESSION_FIVE_ASSIGNMENTS.map((a) => a.subGroups.length),
      [23, 16, 16],
    );
    const validPrimary = new Set<string>(TALLY_PRIMARY_GROUPS);
    for (const a of SESSION_FIVE_ASSIGNMENTS) {
      for (const g of a.subGroups) {
        assert.ok(
          validPrimary.has(g.primaryGroup),
          `Invalid primary group "${g.primaryGroup}" on ${g.subGroupName}`,
        );
      }
    }
  });

  it('has exact Session 06 counts (3 companies, 165 ledgers, 3 per sub-group)', () => {
    assert.equal(SESSION_SIX_ASSIGNMENTS.length, 3);
    assert.equal(TOTAL_SESSION_SIX_LEDGERS, 165);
    assert.deepEqual(
      SESSION_SIX_ASSIGNMENTS.map((a) => a.ledgers.length),
      [69, 48, 48],
    );
    for (const a of SESSION_SIX_ASSIGNMENTS) {
      for (const block of a.groups) {
        assert.equal(block.ledgers.length, 3);
      }
    }
  });

  it('has exact Session 07 counts (7 cases, 92 transactions) and every transaction balances Dr === Cr', () => {
    assert.equal(SESSION_SEVEN_EXAMPLES.length, 7);
    assert.equal(TOTAL_SESSION_SEVEN_TRANSACTIONS, 92);
    assert.deepEqual(
      SESSION_SEVEN_EXAMPLES.map((c) => c.transactions.length),
      [12, 12, 14, 14, 10, 13, 17],
    );

    for (const c of SESSION_SEVEN_EXAMPLES) {
      for (const tx of c.transactions) {
        const dr = tx.debitLines.reduce((s, d) => s + d.amount, 0);
        const cr = tx.creditLines.reduce((s, crl) => s + crl.amount, 0);
        assert.equal(
          dr,
          cr,
          `Unbalanced tx ${c.code} ${tx.refLabel}: Dr=${dr} Cr=${cr}`,
        );
        assert.ok(dr > 0, `Zero amount tx ${c.code} ${tx.refLabel}`);
      }
    }
  });
});

describe('Assignment validators & progress sync', () => {
  it('validates Session 05 company and group creation accurately', () => {
    const jmd = SESSION_FIVE_ASSIGNMENTS[0];
    const badCo = validateCompanyFields(jmd.company, {
      name: 'Wrong Co',
      address: '',
      email: 'bad',
      fyStartDate: '',
    });
    assert.equal(badCo.ok, false);
    assert.ok(badCo.errors.length >= 3);

    const goodCo = validateCompanyFields(jmd.company, {
      name: jmd.company.name,
      address: jmd.company.address,
      email: jmd.company.email,
      fyStartDate: '1-Apr-23',
    });
    assert.equal(goodCo.ok, true);

    const g1 = jmd.subGroups[0];
    assert.equal(validateGroupEntry(g1, g1.subGroupName, 'Indirect Expenses').ok, false);
    assert.equal(validateGroupEntry(g1, g1.subGroupName.toLowerCase(), g1.primaryGroup).ok, true);
  });

  it('validates Session 06 ledger creation accurately', () => {
    const jmd = SESSION_SIX_ASSIGNMENTS[0];
    const l1 = jmd.ledgers[0];
    assert.equal(validateLedgerEntry(l1, l1.ledgerName, 'Wrong Group').ok, false);
    assert.equal(validateLedgerEntry(l1, l1.ledgerName, l1.subGroupName).ok, true);
  });

  it('validates Session 07 compound, dated, and bill-wise voucher entries', () => {
    // Compound entry Ex 3 E (Discount Allowed)
    const ex3 = SESSION_SEVEN_EXAMPLES[2];
    const txE = ex3.transactions[4];
    const passE = validateVoucherEntry(txE, {
      voucherType: 'Receipt',
      date: '1-Apr-26',
      billRefType: 'New Ref',
      billRef: '',
      // Order reversed intentionally to confirm bag-matching
      debitLines: [
        { id: 'd1', ledger: 'Discount Allowed', amount: '5,000' },
        { id: 'd2', ledger: 'Cash', amount: '95,000' },
      ],
      creditLines: [{ id: 'c1', ledger: 'Shital Pvt Ltd', amount: '1,00,000' }],
      narration: '',
    });
    assert.equal(passE.ok, true);

    // Dated & Bill-wise Ex 7 G (Bill No 108)
    const ex7 = SESSION_SEVEN_EXAMPLES[6];
    const txG = ex7.transactions[6];
    const failDate = validateVoucherEntry(txG, {
      voucherType: 'Purchase',
      date: '01 Oct 2010',
      billRefType: 'New Ref',
      billRef: '108',
      debitLines: [{ id: 'd1', ledger: 'Purchase A/c', amount: '85000' }],
      creditLines: [{ id: 'c1', ledger: 'Aroma Traders', amount: '85000' }],
      narration: '',
    });
    assert.equal(failDate.ok, false);

    const passG = validateVoucherEntry(txG, {
      voucherType: 'Purchase',
      date: '05 Oct 2010',
      billRefType: 'New Ref',
      billRef: '108',
      debitLines: [{ id: 'd1', ledger: 'Purchase A/c', amount: '85000' }],
      creditLines: [{ id: 'c1', ledger: 'Aroma Traders', amount: '85000' }],
      narration: '',
    });
    assert.equal(passG.ok, true);

    // Pending bill math for Bill 108: 85,000 - 5,000 (Debit Note) - 25,000 (Payment) = 55,000
    const pending = getAllPendingBillsForCase(ex7, {
      [txG.id]: {
        taskId: txG.id,
        voucherType: 'Purchase',
        date: '05 Oct 2010',
        billRef: '108',
        billRefType: 'New Ref',
        debitLines: [{ ledger: 'Purchase A/c', amount: 85000 }],
        creditLines: [{ ledger: 'Aroma Traders', amount: 85000 }],
        narration: '',
        savedAt: '',
      },
      [ex7.transactions[8].id]: {
        taskId: ex7.transactions[8].id,
        voucherType: 'Debit Note',
        date: '08 Oct 2010',
        billRef: '108',
        billRefType: 'Agst Ref',
        debitLines: [{ ledger: 'Aroma Traders', amount: 5000 }],
        creditLines: [{ ledger: 'Purchase Return', amount: 5000 }],
        narration: '',
        savedAt: '',
      },
      [ex7.transactions[9].id]: {
        taskId: ex7.transactions[9].id,
        voucherType: 'Payment',
        date: '10 Oct 2010',
        billRef: '108',
        billRefType: 'Agst Ref',
        debitLines: [{ ledger: 'Aroma Traders', amount: 25000 }],
        creditLines: [{ ledger: 'Cash', amount: 25000 }],
        narration: '',
        savedAt: '',
      },
    });
    assert.equal(pending.length, 1);
    assert.equal(pending[0].pending, 55000);
  });

  it('derives synced course & main-workspace completion flags accurately', () => {
    const empty = createEmptyAssignmentProgress();
    assert.deepEqual(getCompletedCourseAssignmentIds(empty), []);
    assert.deepEqual(getCompletedMainAssignmentTopicIds(empty), []);

    const jmd = SESSION_FIVE_ASSIGNMENTS[0];
    const groupsDone = Object.fromEntries(jmd.subGroups.map((g) => [g.id, true]));
    const partial = {
      ...empty,
      companySetupsDone: { [jmd.id]: true },
      groupsDone: { [jmd.id]: groupsDone },
    };
    assert.deepEqual(getCompletedMainAssignmentTopicIds(partial), [jmd.id]);
    assert.deepEqual(getCompletedCourseAssignmentIds(partial), []);
  });
});
