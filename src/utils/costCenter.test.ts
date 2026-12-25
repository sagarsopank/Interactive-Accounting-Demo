import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { COST_CENTER_ASSIGNMENTS } from '../data/costCenterAssignmentData';
import {
  createEmptyAssignmentProgress,
  getCostCenterAssignmentStats,
  loadAssignmentProgress,
  validateCostAllocations,
  validateCostCategoryEntry,
  validateCostCentreEntry,
} from './assignmentsEngine';
import {
  getCostCenterGatewayTarget,
  getInitialCostCenterPhase,
  getLedgerOptionsForCostCenterAssignment,
} from './assignmentWalkthrough';
import type { SavedVoucherRecord } from '../types/assignments';

describe('Module 5: Cost Center Assignments data integrity', () => {
  it('contains exactly Assignments 1 to 4', () => {
    assert.equal(COST_CENTER_ASSIGNMENTS.length, 4);
    assert.deepEqual(
      COST_CENTER_ASSIGNMENTS.map((a) => a.code),
      ['5.1', '5.2', '5.3', '5.4'],
    );
  });

  it('has Assignment 3 following Helpline with one TEACHERS category and ALL DEPARTMENTS', () => {
    const a3 = COST_CENTER_ASSIGNMENTS.find((a) => a.id === 'cc-3');
    assert.ok(a3, 'Assignment 3 should exist');
    assert.deepEqual(
      a3.costCategories.map((c) => c.name),
      ['TEACHERS', 'ALL DEPARTMENTS'],
    );
    const teachers = a3.costCentres.filter((c) => c.category === 'TEACHERS');
    const depts = a3.costCentres.filter((c) => c.category === 'ALL DEPARTMENTS');
    assert.equal(teachers.length, 4);
    assert.equal(depts.length, 4);
  });

  it('balances Dr = Cr and allocation sums across every voucher in Assignments 1–4', () => {
    for (const assignment of COST_CENTER_ASSIGNMENTS) {
      const ledgerNames = new Set([
        'cash',
        ...assignment.ledgers.map((l) => l.ledgerName.trim().toLowerCase()),
      ]);
      const categoryNames = new Set(
        assignment.costCategories.map((c) => c.name.trim().toLowerCase()),
      );
      const centreByCat = new Set(
        assignment.costCentres.map(
          (c) => `${c.category.trim().toLowerCase()}::${c.name.trim().toLowerCase()}`,
        ),
      );

      for (const tx of assignment.transactions) {
        const drTotal = tx.debitLines.reduce((s, d) => s + d.amount, 0);
        const crTotal = tx.creditLines.reduce((s, c) => s + c.amount, 0);
        assert.equal(
          drTotal,
          crTotal,
          `${assignment.code} tx ${tx.order} (${tx.description}) Dr (${drTotal}) != Cr (${crTotal})`,
        );

        for (const line of [...tx.debitLines, ...tx.creditLines]) {
          assert.ok(
            ledgerNames.has(line.ledger.trim().toLowerCase()),
            `${assignment.code} tx ${tx.order} references missing ledger "${line.ledger}"`,
          );
        }

        if (tx.costAllocations && tx.costAllocations.length > 0) {
          assert.ok(
            tx.allocationLedger,
            `${assignment.code} tx ${tx.order} has costAllocations but no allocationLedger`,
          );
          const targetLine = [...tx.debitLines, ...tx.creditLines].find(
            (l) => l.ledger.trim().toLowerCase() === tx.allocationLedger!.trim().toLowerCase(),
          );
          assert.ok(
            targetLine,
            `${assignment.code} tx ${tx.order} allocationLedger "${tx.allocationLedger}" not in lines`,
          );

          const allocSum = tx.costAllocations.reduce((s, e) => s + e.amount, 0);
          assert.equal(
            allocSum,
            targetLine.amount,
            `${assignment.code} tx ${tx.order} allocation sum (${allocSum}) != ${targetLine.ledger} (${targetLine.amount})`,
          );

          for (const alloc of tx.costAllocations) {
            assert.ok(
              categoryNames.has(alloc.category.trim().toLowerCase()),
              `${assignment.code} tx ${tx.order} references missing category "${alloc.category}"`,
            );
            const key = `${alloc.category.trim().toLowerCase()}::${alloc.costCentre.trim().toLowerCase()}`;
            assert.ok(
              centreByCat.has(key),
              `${assignment.code} tx ${tx.order} references missing cost centre "${alloc.category} -> ${alloc.costCentre}"`,
            );
          }
        }
      }
    }
  });
});

describe('Module 5: Validation, progress, and walkthrough helpers', () => {
  it('validates Cost Category and Cost Centre entries accurately', () => {
    const a1 = COST_CENTER_ASSIGNMENTS[0];
    const cat = a1.costCategories[0];
    const ctr = a1.costCentres[0];

    assert.equal(
      validateCostCategoryEntry(cat, cat.name.toLowerCase(), cat.allocateRevenue, cat.allocateNonRevenue).ok,
      true,
    );
    assert.equal(
      validateCostCategoryEntry(cat, 'WRONG', cat.allocateRevenue, cat.allocateNonRevenue).ok,
      false,
    );
    assert.equal(
      validateCostCategoryEntry(cat, cat.name, !cat.allocateRevenue, cat.allocateNonRevenue).ok,
      false,
    );

    assert.equal(validateCostCentreEntry(ctr, ctr.category, ctr.name, 'Primary').ok, true);
    assert.equal(validateCostCentreEntry(ctr, 'OTHER', ctr.name, 'Primary').ok, false);
    assert.equal(validateCostCentreEntry(ctr, ctr.category, 'Wrong Name', 'Primary').ok, false);
  });

  it('validates Cost Centre allocations regardless of row order', () => {
    const a1 = COST_CENTER_ASSIGNMENTS[0];
    const txWithAlloc = a1.transactions.find((t) => t.costAllocations && t.costAllocations.length >= 2);
    assert.ok(txWithAlloc?.costAllocations);
    const total = txWithAlloc.costAllocations.reduce((s, e) => s + e.amount, 0);

    assert.equal(
      validateCostAllocations(
        txWithAlloc.costAllocations,
        [...txWithAlloc.costAllocations].reverse(),
        total,
      ).ok,
      true,
    );
    assert.equal(
      validateCostAllocations(
        txWithAlloc.costAllocations,
        txWithAlloc.costAllocations.slice(0, 1),
        total,
      ).ok,
      false,
    );
    assert.equal(
      validateCostAllocations(
        txWithAlloc.costAllocations,
        txWithAlloc.costAllocations.map((e, i) => (i === 0 ? { ...e, amount: e.amount + 100 } : e)),
        total,
      ).ok,
      false,
    );
  });

  it('advances gateway target strictly through company -> ledgers -> categories -> centres -> vouchers', () => {
    const a1 = COST_CENTER_ASSIGNMENTS[0];
    const prog = createEmptyAssignmentProgress();

    assert.equal(getInitialCostCenterPhase(a1, prog), 'company-create');
    assert.equal(getCostCenterGatewayTarget(a1, prog), 'create-ledger');

    prog.companySetupsDone[a1.id] = true;
    assert.equal(getInitialCostCenterPhase(a1, prog), 'gateway');
    assert.equal(getCostCenterGatewayTarget(a1, prog), 'create-ledger');

    prog.ledgersDone[a1.id] = Object.fromEntries(a1.ledgers.map((l) => [l.id, true]));
    assert.equal(getCostCenterGatewayTarget(a1, prog), 'create-category');

    prog.costCategoriesDone = {
      [a1.id]: Object.fromEntries(a1.costCategories.map((c) => [c.id, true])),
    };
    assert.equal(getCostCenterGatewayTarget(a1, prog), 'create-centre');

    prog.costCentresDone = {
      [a1.id]: Object.fromEntries(a1.costCentres.map((c) => [c.id, true])),
    };
    assert.equal(getCostCenterGatewayTarget(a1, prog), 'vouchers');

    const dummySaved = (taskId: string): SavedVoucherRecord => ({
      taskId,
      voucherType: 'Payment',
      date: '05-09-2018',
      debitLines: [],
      creditLines: [],
      narration: 'ok',
      savedAt: new Date().toISOString(),
    });
    prog.vouchersDone[a1.id] = Object.fromEntries(
      a1.transactions.map((tx) => [tx.id, dummySaved(tx.id)]),
    );

    const stats = getCostCenterAssignmentStats(a1, prog);
    assert.equal(stats.isComplete, true);
    assert.equal(stats.percent, 100);
    assert.ok(getLedgerOptionsForCostCenterAssignment(a1).includes('Cash'));
  });

  it('loads legacy saved progress safely without costCategoriesDone or costCentresDone', () => {
    const legacy = {
      version: 1,
      companySetupsDone: { 'g-1': true },
      groupsDone: {},
      ledgersDone: {},
      vouchersDone: {},
    };
    const fakeStorage = {
      getItem: () => JSON.stringify(legacy),
    };
    const loaded = loadAssignmentProgress(fakeStorage, 'student@example.com', false);
    assert.deepEqual(loaded.companySetupsDone, { 'g-1': true });
    assert.deepEqual(loaded.costCategoriesDone, {});
    assert.deepEqual(loaded.costCentresDone, {});
  });
});
