import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTransactionLedgerPlan,
  buildVoucherCompanyParticulars,
  buildVoucherHintText,
  extractStateFromAddress,
  getFirstUnfinishedGroupIndex,
  getFirstUnfinishedLedgerIndex,
  getFirstUnfinishedTxLedgerStepIndex,
  getFirstUnfinishedVoucherIndex,
  getInitialAssignmentPhase,
  getInitialVoucherCasePhase,
  getLedgerOptionsForCase,
  getSubGroupOptionsForLedgerAssignment,
  getVoucherGatewayTarget,
  getVoucherLedgerCreationStats,
  getVoucherLedgerTasks,
  isVoucherTypeAccepted,
  voucherKindToShortcut,
  voucherShortcutToKind,
} from './assignmentWalkthrough.ts';
import { createEmptyAssignmentProgress } from './assignmentsEngine.ts';
import { SESSION_FIVE_ASSIGNMENTS } from '../data/sessionFiveAssignmentData.ts';
import { SESSION_SIX_ASSIGNMENTS } from '../data/sessionSixAssignmentData.ts';
import { SESSION_SEVEN_EXAMPLES } from '../data/sessionSevenExamplesData.ts';

describe('assignmentWalkthrough helpers', () => {
  it('extracts Indian state from company addresses accurately', () => {
    assert.equal(extractStateFromAddress('Plot 14, Shivaji Nagar, Pune, Maharashtra 411005'), 'Maharashtra');
    assert.equal(extractStateFromAddress('MG Road, Bangalore, Karnataka 560001'), 'Karnataka');
    assert.equal(extractStateFromAddress('Unknown road'), 'Maharashtra');
  });

  it('starts groups from company-create when pending, ledgers at select-company, and vouchers from company-create until company is done', () => {
    assert.equal(getInitialAssignmentPhase('groups', false), 'company-create');
    assert.equal(getInitialAssignmentPhase('groups', true), 'gateway');
    assert.equal(getInitialAssignmentPhase('ledgers', false), 'select-company');
    assert.equal(getInitialAssignmentPhase('ledgers', true), 'select-company');
    assert.equal(getInitialAssignmentPhase('vouchers', false), 'company-create');
    assert.equal(getInitialAssignmentPhase('vouchers', true), 'gateway');
  });

  it('computes first unfinished item index for seamless one-by-one resume', () => {
    const empty = createEmptyAssignmentProgress();
    const g = SESSION_FIVE_ASSIGNMENTS[0];
    assert.equal(getFirstUnfinishedGroupIndex(g, empty), 0);

    const gProg = {
      ...empty,
      groupsDone: {
        [g.id]: {
          [g.subGroups[0].id]: true,
          [g.subGroups[1].id]: true,
        },
      },
    };
    assert.equal(getFirstUnfinishedGroupIndex(g, gProg), 2);

    const l = SESSION_SIX_ASSIGNMENTS[0];
    const lProg = {
      ...empty,
      ledgersDone: { [l.id]: { [l.ledgers[0].id]: true } },
    };
    assert.equal(getFirstUnfinishedLedgerIndex(l, lProg), 1);

    const v = SESSION_SEVEN_EXAMPLES[0];
    assert.equal(getFirstUnfinishedVoucherIndex(v, empty), 0);
  });

  it('maps voucher shortcuts and kinds bidirectionally including Alt+F5/Alt+F6', () => {
    const kinds = ['Contra', 'Payment', 'Receipt', 'Journal', 'Sales', 'Purchase', 'Debit Note', 'Credit Note'] as const;
    for (const k of kinds) {
      const sc = voucherKindToShortcut(k);
      assert.equal(voucherShortcutToKind(sc), k);
    }
    assert.equal(voucherShortcutToKind('Alt+F5'), 'Debit Note');
    assert.equal(voucherShortcutToKind('Alt+F6'), 'Credit Note');
  });

  it('builds complete hints and sorted unique dropdown option lists', () => {
    const ex7 = SESSION_SEVEN_EXAMPLES[6];
    const txG = ex7.transactions[6];
    assert.equal(isVoucherTypeAccepted(txG, 'Purchase'), true);
    const hint = buildVoucherHintText(txG);
    assert.ok(hint.includes('Purchase'));
    assert.ok(hint.includes('108'));
    assert.ok(hint.includes('Aroma Traders'));

    const ledgers = getLedgerOptionsForCase(ex7);
    assert.ok(ledgers.includes('Aroma Traders'));
    assert.ok(ledgers.includes('Cash'));

    const subGroups = getSubGroupOptionsForLedgerAssignment(SESSION_SIX_ASSIGNMENTS[0]);
    assert.equal(subGroups.length, SESSION_SIX_ASSIGNMENTS[0].groups.length);
  });

  it('derives non-Cash ledger tasks, company FY defaults, and 3-step resume state for all 7 voucher examples', () => {
    assert.equal(SESSION_SEVEN_EXAMPLES.length, 7);
    let totalNonCash = 0;
    for (const ex of SESSION_SEVEN_EXAMPLES) {
      const co = buildVoucherCompanyParticulars(ex);
      assert.equal(co.name, ex.companyName);
      assert.equal(co.fyStartDate, ex.hasDates ? '1-Apr-10' : '1-Apr-26');

      const tasks = getVoucherLedgerTasks(ex);
      totalNonCash += tasks.length;
      assert.ok(tasks.length > 0);
      assert.equal(
        tasks.some((t) => t.ledgerName.toLowerCase() === 'cash'),
        false,
      );
      // Every non-Cash ledger used in a transaction must appear in Step 2
      for (const tx of ex.transactions) {
        for (const line of [...tx.debitLines, ...tx.creditLines]) {
          if (line.ledger.toLowerCase() === 'cash') continue;
          assert.ok(
            tasks.some((t) => t.ledgerName === line.ledger),
            `Missing ledger ${line.ledger} in ${ex.code}`,
          );
        }
      }
    }
    assert.equal(totalNonCash, 91);

    const ex1 = SESSION_SEVEN_EXAMPLES[0];
    const ex1Tasks = getVoucherLedgerTasks(ex1);
    const empty = createEmptyAssignmentProgress();
    assert.equal(getInitialVoucherCasePhase(ex1, empty), 'company-create');
    assert.equal(getVoucherGatewayTarget(ex1, empty), 'create');

    const withCo = {
      ...empty,
      companySetupsDone: { [ex1.id]: true },
    };
    assert.equal(getInitialVoucherCasePhase(ex1, withCo), 'gateway');
    assert.equal(getVoucherGatewayTarget(ex1, withCo), 'create');

    const partialLedgers = {
      ...withCo,
      ledgersDone: { [ex1.id]: { [ex1Tasks[0].id]: true } },
    };
    assert.equal(getVoucherLedgerCreationStats(ex1, partialLedgers).firstUnfinishedIndex, 1);
    assert.equal(getVoucherGatewayTarget(ex1, partialLedgers), 'create');

    const allLedgersDone = {
      ...withCo,
      ledgersDone: {
        [ex1.id]: Object.fromEntries(ex1Tasks.map((t) => [t.id, true])),
      },
    };
    assert.equal(getVoucherLedgerCreationStats(ex1, allLedgersDone).allDone, true);
    assert.equal(getVoucherGatewayTarget(ex1, allLedgersDone), 'vouchers');
  });

  it('builds transaction-order ledger plans introducing each non-Cash ledger once across all 7 examples', () => {
    let totalIntroduced = 0;
    for (const ex of SESSION_SEVEN_EXAMPLES) {
      const plan = buildTransactionLedgerPlan(ex);
      assert.equal(plan.length, ex.transactions.length);

      const seenIds = new Set<string>();
      for (const step of plan) {
        for (const nl of step.newLedgers) {
          assert.notEqual(nl.ledgerName.toLowerCase(), 'cash');
          assert.equal(seenIds.has(nl.id), false, `Duplicate ledger ${nl.ledgerName} in ${ex.code}`);
          seenIds.add(nl.id);
        }
        for (const rl of step.readyLedgers) {
          if (rl.name.toLowerCase() === 'cash') {
            assert.equal(rl.reason, 'pre-created');
          } else {
            assert.equal(rl.reason, 'earlier');
          }
        }
      }
      totalIntroduced += seenIds.size;
      assert.equal(seenIds.size, getVoucherLedgerTasks(ex).length);
    }
    assert.equal(totalIntroduced, 91);

    const ex1 = SESSION_SEVEN_EXAMPLES[0];
    const ex1Plan = buildTransactionLedgerPlan(ex1);
    assert.equal(ex1Plan.filter((s) => s.newLedgers.length > 0).length, 4);
    assert.equal(ex1Plan.filter((s) => s.newLedgers.length === 0).length, 8);
    assert.equal(ex1Plan[0].readyLedgers.some((r) => r.name === 'Cash' && r.reason === 'pre-created'), true);

    const empty = createEmptyAssignmentProgress();
    assert.equal(getFirstUnfinishedTxLedgerStepIndex(ex1, empty), 0);

    const firstTxDone = {
      ...empty,
      ledgersDone: {
        [ex1.id]: Object.fromEntries(ex1Plan[0].newLedgers.map((l) => [l.id, true])),
      },
    };
    const expectedNext = ex1Plan.findIndex((s, i) => i > 0 && s.newLedgers.length > 0);
    assert.equal(getFirstUnfinishedTxLedgerStepIndex(ex1, firstTxDone), expectedNext);

    const allDone = {
      ...empty,
      ledgersDone: {
        [ex1.id]: Object.fromEntries(getVoucherLedgerTasks(ex1).map((l) => [l.id, true])),
      },
    };
    assert.equal(getFirstUnfinishedTxLedgerStepIndex(ex1, allDone), 0);
  });
});

