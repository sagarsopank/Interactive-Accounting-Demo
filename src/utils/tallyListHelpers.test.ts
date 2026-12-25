import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyListSearchChange,
  DEDUCTEE_TYPES,
  filterByPrefix,
  filterListOptions,
  formatInrAmount,
  getInitialHighlightIndex,
  INDIAN_STATES,
  isBalancedJournal,
  isPrintableSearchKey,
  moveHighlightIndex,
  REGISTRATION_TYPE_OPTIONS,
  resolveHighlightedOption,
  resolveTopKeyboardLayer,
  resolveYesNoKey,
  smartFilterOptions,
  STATE_LIST_OPTIONS,
  TALLY_GROUPS,
  VOUCHER_LEDGERS,
} from './tallyListHelpers';

test('INDIAN_STATES includes all 36 Indian States and Union Territories with Not Applicable first in STATE_LIST_OPTIONS', () => {
  assert.equal(INDIAN_STATES.length, 36);
  assert.equal(STATE_LIST_OPTIONS.length, 37);
  assert.equal(STATE_LIST_OPTIONS[0], 'Not Applicable');
  assert.equal(INDIAN_STATES.includes('Maharashtra'), true);
  assert.equal(INDIAN_STATES.includes('Ladakh'), true);
  assert.equal(INDIAN_STATES.includes('West Bengal'), true);
});

test('filterByPrefix filters states starting with typed prefix case-insensitively', () => {
  assert.equal(filterByPrefix(STATE_LIST_OPTIONS, '').length, 37);
  assert.deepEqual(filterByPrefix(STATE_LIST_OPTIONS, 'm'), [
    'Madhya Pradesh',
    'Maharashtra',
    'Manipur',
    'Meghalaya',
    'Mizoram',
  ]);
  assert.deepEqual(filterByPrefix(STATE_LIST_OPTIONS, '  MA '), [
    'Madhya Pradesh',
    'Maharashtra',
    'Manipur',
  ]);
  assert.deepEqual(filterByPrefix(STATE_LIST_OPTIONS, 'mah'), ['Maharashtra']);
  assert.deepEqual(filterByPrefix(STATE_LIST_OPTIONS, 'me'), ['Meghalaya']);
  assert.deepEqual(filterByPrefix(STATE_LIST_OPTIONS, 'not'), ['Not Applicable']);
  assert.deepEqual(filterByPrefix(STATE_LIST_OPTIONS, 'zz'), []);
});

test('filterByPrefix filters Registration Types accurately', () => {
  assert.deepEqual(filterByPrefix(REGISTRATION_TYPE_OPTIONS, 'r'), [
    'Regular',
    'Regular - SEZ',
  ]);
  assert.deepEqual(filterByPrefix(REGISTRATION_TYPE_OPTIONS, 'c'), ['Composition']);
});

test('moveHighlightIndex clamps cleanly inside bounds and handles empty lists', () => {
  assert.equal(moveHighlightIndex(0, -1, 5), 0);
  assert.equal(moveHighlightIndex(0, 1, 5), 1);
  assert.equal(moveHighlightIndex(4, 1, 5), 4);
  assert.equal(moveHighlightIndex(-1, 1, 5), 0);
  assert.equal(moveHighlightIndex(0, 1, 0), -1);
});

test('getInitialHighlightIndex finds current selection or defaults safely', () => {
  assert.equal(getInitialHighlightIndex(STATE_LIST_OPTIONS, 'maharashtra'), 21);
  assert.equal(getInitialHighlightIndex(STATE_LIST_OPTIONS, 'Not Applicable'), 0);
  assert.equal(getInitialHighlightIndex(STATE_LIST_OPTIONS, ''), 0);
  assert.equal(getInitialHighlightIndex([], 'Maharashtra'), -1);
});

test('resolveYesNoKey maps Y/y to Yes, N/n to No, and ignores other keys', () => {
  assert.equal(resolveYesNoKey('y'), 'Yes');
  assert.equal(resolveYesNoKey('Y'), 'Yes');
  assert.equal(resolveYesNoKey('n'), 'No');
  assert.equal(resolveYesNoKey('N'), 'No');
  assert.equal(resolveYesNoKey('Enter'), null);
  assert.equal(resolveYesNoKey('a'), null);
});

test('isPrintableSearchKey accepts letters/digits without modifiers and rejects shortcuts/control keys', () => {
  assert.equal(isPrintableSearchKey({ key: 'm', ctrlKey: false, metaKey: false, altKey: false }), true);
  assert.equal(isPrintableSearchKey({ key: 'M', ctrlKey: false, metaKey: false, altKey: false }), true);
  assert.equal(isPrintableSearchKey({ key: 'k', ctrlKey: false, metaKey: false, altKey: true }), false);
  assert.equal(isPrintableSearchKey({ key: 'a', ctrlKey: true, metaKey: false, altKey: false }), false);
  assert.equal(isPrintableSearchKey({ key: 'Enter', ctrlKey: false, metaKey: false, altKey: false }), false);
  assert.equal(isPrintableSearchKey({ key: 'ArrowDown', ctrlKey: false, metaKey: false, altKey: false }), false);
});

test('Module 2: TALLY_GROUPS, DEDUCTEE_TYPES, and VOUCHER_LEDGERS support prefix filtering', () => {
  assert.equal(TALLY_GROUPS.length, 34);
  assert.deepEqual(filterByPrefix(TALLY_GROUPS, 'ind'), [
    'Indirect Expenses',
    'Indirect Incomes',
  ]);
  assert.deepEqual(filterByPrefix(TALLY_GROUPS, 'sun'), [
    'Sundry Creditors',
    'Sundry Debtors',
  ]);
  assert.deepEqual(filterByPrefix(DEDUCTEE_TYPES, 'part'), ['Partnership Firm']);
  assert.equal(DEDUCTEE_TYPES[0], 'Unknown');
  assert.deepEqual(filterByPrefix(VOUCHER_LEDGERS, 'hdfc'), ['HDFC Bank']);
  assert.deepEqual(filterByPrefix(VOUCHER_LEDGERS, 'tds'), ['TDS Payable']);
});

test('Module 2: formatInrAmount and isBalancedJournal work accurately', () => {
  assert.equal(formatInrAmount('50000'), '50,000.00');
  assert.equal(formatInrAmount('5,000'), '5,000.00');
  assert.equal(formatInrAmount(''), '');
  assert.equal(isBalancedJournal('50000', '45000', '5000'), true);
  assert.equal(isBalancedJournal('50,000.00', '45,000', '5,000.00'), true);
  assert.equal(isBalancedJournal('50000', '45000', '4000'), false);
  assert.equal(isBalancedJournal('0', '0', '0'), false);
});

test('smartFilterOptions ranks prefix matches before substring matches case-insensitively', () => {
  const ledgers = [
    'Bank of Baroda',
    'Cash',
    'Petty Cash',
    'Sangam Electronic (Capital)',
    'Capital Account',
  ];
  assert.deepEqual(smartFilterOptions(ledgers, 'cash'), ['Cash', 'Petty Cash']);
  assert.deepEqual(smartFilterOptions(ledgers, 'capital'), [
    'Capital Account',
    'Sangam Electronic (Capital)',
  ]);
  assert.deepEqual(smartFilterOptions(ledgers, '  ami  '), []);
  assert.deepEqual(filterListOptions(ledgers, 'cash', 'prefix'), ['Cash']);
  assert.deepEqual(filterListOptions(ledgers, 'cash', 'smart'), ['Cash', 'Petty Cash']);
});

test('applyListSearchChange and resolveHighlightedOption keep highlight synchronized', () => {
  const ledgers = ['Bank of Baroda', 'Cash', 'Deep Bajwal', 'Sales A/c'];
  const hit = applyListSearchChange(ledgers, 'ca', 'smart');
  assert.equal(hit.query, 'ca');
  assert.deepEqual(hit.options, ['Cash']);
  assert.equal(hit.highlightedIndex, 0);
  assert.equal(resolveHighlightedOption(hit.options, hit.highlightedIndex), 'Cash');
  // Fallback when index drifted out of bounds
  assert.equal(resolveHighlightedOption(hit.options, -1), 'Cash');
  assert.equal(resolveHighlightedOption(ledgers, 1), 'Cash');

  const miss = applyListSearchChange(ledgers, 'zzz', 'smart');
  assert.deepEqual(miss.options, []);
  assert.equal(miss.highlightedIndex, -1);
  assert.equal(resolveHighlightedOption(miss.options, miss.highlightedIndex), undefined);
});

test('resolveTopKeyboardLayer enforces strict modal/list priority above background fields', () => {
  assert.equal(resolveTopKeyboardLayer({}), 'screen');
  assert.equal(resolveTopKeyboardLayer({ rightListOpen: true }), 'right-list');
  assert.equal(
    resolveTopKeyboardLayer({ rightListOpen: true, yesNoOpen: true }),
    'yes-no',
  );
  assert.equal(
    resolveTopKeyboardLayer({ rightListOpen: true, modalOpen: true }),
    'modal',
  );
  assert.equal(
    resolveTopKeyboardLayer({ rightListOpen: true, acceptConfirmOpen: true }),
    'accept-confirm',
  );
  assert.equal(
    resolveTopKeyboardLayer({
      briefingOpen: true,
      acceptConfirmOpen: true,
      modalOpen: true,
      stateListOpen: true,
      rightListOpen: true,
    }),
    'briefing',
  );
  assert.equal(
    resolveTopKeyboardLayer({
      completed: true,
      briefingOpen: true,
      acceptConfirmOpen: true,
      modalOpen: true,
      stateListOpen: true,
      rightListOpen: true,
    }),
    'completed',
  );
});

