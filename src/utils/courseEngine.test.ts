import assert from 'node:assert/strict';
import test from 'node:test';
import { TOPICS_DATA } from '../data/topicsData';
import {
  ACCOUNT_PART_A_MCQS,
  ACCOUNT_PART_B_MCQS,
  JOURNAL_CASES_DATA,
  JOURNAL_CASE_KEYS,
  TYPES_QUIZZES,
} from '../data/curriculumData';
import { SESSION_01_QUIZ_MCQS, SESSION_01_QUIZ_MR } from '../data/sessionOneQuizData';
import {
  PRIMARY_BALANCE_SHEET_GROUPS,
  PRIMARY_PNL_GROUPS,
  SUB_GROUPS,
} from '../data/sessionFiveNotesData';
import { SESSION_05_QUIZ_MCQS, SESSION_05_QUIZ_MR } from '../data/sessionFiveQuizData';
import {
  OTHER_TALLY_VOUCHERS,
  TALLY_ACCOUNTING_VOUCHERS,
  VOUCHER_TRAPS,
} from '../data/sessionSevenNotesData';
import { SESSION_07_QUIZ_MCQS, SESSION_07_QUIZ_MR } from '../data/sessionSevenQuizData';
import {
  computeCourseProgress,
  flattenSubItems,
  getPaginationState,
  stepFontScale,
} from './viewerState';
import {
  computeJournalTotals,
  computeTestModeScore,
  evaluateAccountMcq,
  evaluateTypesQuiz,
  inferTallyVoucherType,
  validateJournalLedgers,
} from './quizEngine';

test('curriculum scope strictly matches 7 sessions and 12 activities without 5.3, 6.2, and 7.3', () => {
  assert.equal(TOPICS_DATA.length, 7);
  const flat = flattenSubItems(TOPICS_DATA);
  assert.equal(flat.length, 12);

  const codes = flat.map((item) => item.subItem.code);
  assert.ok(!codes.includes('5.3'));
  assert.ok(!codes.includes('6.2'));
  assert.ok(!codes.includes('7.3'));
  assert.deepEqual(codes, [
    '1.1', '1.2',
    '2.1', '2.2',
    '3.1', '3.2',
    '4.1',
    '5.1', '5.2',
    '6.1',
    '7.1', '7.2',
  ]);
});

test('verbatim curriculum item counts match specification across all 7 sessions', () => {
  assert.equal(SESSION_01_QUIZ_MCQS.length, 50);
  assert.equal(Object.keys(SESSION_01_QUIZ_MR).length, 50);
  assert.equal(ACCOUNT_PART_A_MCQS.length, 20);
  assert.equal(ACCOUNT_PART_B_MCQS.length, 20);
  assert.equal(TYPES_QUIZZES.length, 40);
  assert.equal(JOURNAL_CASE_KEYS.length, 12);
  const totalTx = JOURNAL_CASE_KEYS.reduce(
    (sum, k) => sum + (JOURNAL_CASES_DATA[k]?.length ?? 0),
    0
  );
  assert.equal(totalTx, 167);
  assert.equal(PRIMARY_BALANCE_SHEET_GROUPS.length, 9);
  assert.equal(PRIMARY_PNL_GROUPS.length, 6);
  assert.equal(SUB_GROUPS.length, 13);
  assert.equal(SESSION_05_QUIZ_MCQS.length, 50);
  assert.equal(Object.keys(SESSION_05_QUIZ_MR).length, 50);
  assert.equal(TALLY_ACCOUNTING_VOUCHERS.length, 8);
  for (const v of TALLY_ACCOUNTING_VOUCHERS) {
    assert.equal(v.examples.length, 3);
  }
  assert.equal(OTHER_TALLY_VOUCHERS.length, 4);
  assert.equal(VOUCHER_TRAPS.length, 5);
  assert.equal(SESSION_07_QUIZ_MCQS.length, 45);
  assert.equal(Object.keys(SESSION_07_QUIZ_MR).length, 45);
});

test('viewerState pagination, progress, and font scaling behave accurately', () => {
  const flat = flattenSubItems(TOPICS_DATA);
  const p = getPaginationState(flat, 'topic-01-notes');
  assert.equal(p.currentIndex, 0);
  assert.equal(p.total, 12);
  assert.equal(p.prevItem, null);
  assert.equal(p.nextItem?.subItem.code, '1.2');

  const prog = computeCourseProgress(flat, new Set(['topic-01-notes', 'topic-01-quiz', 'topic-04-studio']));
  assert.equal(prog.completedCount, 3);
  assert.equal(prog.totalCount, 12);
  assert.equal(prog.percent, 25);

  assert.equal(stepFontScale('sm', -1), 'sm');
  assert.equal(stepFontScale('md', 1), 'lg');
  assert.equal(stepFontScale('xl', 1), 'xl');
});

test('quizEngine evaluators, scoring, totals, and Tally voucher inference work cleanly', () => {
  const accExact = evaluateAccountMcq(['A', 'B'], ['B', 'A']);
  assert.equal(accExact.isExactMatch, true);

  const accMiss = evaluateAccountMcq(['A', 'C'], ['A', 'B']);
  assert.equal(accMiss.isExactMatch, false);
  assert.deepEqual(accMiss.wrongSelected, ['C']);
  assert.deepEqual(accMiss.missedCorrect, ['B']);

  assert.equal(evaluateTypesQuiz('Real', 'Personal', 'Real', 'Personal').allCorrect, true);
  assert.equal(evaluateTypesQuiz('Real', 'Nominal', 'Real', 'Personal').allCorrect, false);

  assert.equal(validateJournalLedgers(['Cash', 'Capital'], ['Capital', 'Cash']).isValid, true);
  assert.equal(computeTestModeScore(0), 100);
  assert.equal(computeTestModeScore(2), 40);
  assert.equal(computeTestModeScore(10), 20);

  const totals = computeJournalTotals(
    { 'Cash Account': '₹5,00,000', 'Capital Account': '₹5,00,000' },
    { 'Cash Account': 'Dr', 'Capital Account': 'Cr' },
    ['Cash Account', 'Capital Account']
  );
  assert.equal(totals.isBalanced, true);
  assert.equal(totals.totalDr, 500000);

  const rec = inferTallyVoucherType({
    correctLedgers: ['Cash Account', 'SBI Bank A/c'],
    directions: { 'SBI Bank A/c': 'Dr', 'Cash Account': 'Cr' },
    category: 'Banking',
  });
  assert.equal(rec.voucherName, 'Contra');
  assert.equal(rec.shortcutKey, 'F4');
});
