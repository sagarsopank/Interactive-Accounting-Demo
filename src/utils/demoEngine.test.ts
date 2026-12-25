import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateProgress,
  clearStudentProgress,
  computeHotspotFromDrag,
  formatHotspotSnippet,
  getNextTopic,
  getStudentProgressKey,
  groupTopicsByModule,
  LEGACY_PROGRESS_STORAGE_KEY,
  loadStudentProgress,
  matchesShortcut,
  mergeFormPrefill,
  recordTopicCompletion,
  saveStudentProgress,
  validateStepAnswer,
} from './demoEngine';
import { ASSIGNMENT_DEMO_TOPICS } from '../data/assignmentTopics';

const topics = ASSIGNMENT_DEMO_TOPICS;

function createMemoryStorage(initial: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    store,
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
}

test('groupTopicsByModule groups the 4 practical assignment modules (Modules 2-5) cleanly', () => {
  const groups = groupTopicsByModule(topics);
  assert.equal(groups.length, 4);
  assert.equal(groups[0].moduleName, 'Module 2: Accounting Groups Assignments (5.3)');
  assert.equal(groups[1].moduleName, 'Module 3: Ledger Creation Assignments (6.2)');
  assert.equal(groups[2].moduleName, 'Module 4: Voucher Types Practical Cases (7.3)');
  assert.equal(groups[2].topics.length, 7);
  assert.equal(groups[3].moduleName, 'Module 5: Cost Center Assignments');
  assert.equal(groups[3].topics.length, 4);
});

test('calculateProgress computes completed count and percentage accurately', () => {
  assert.deepEqual(calculateProgress(topics, {}), {
    completed: 0,
    total: topics.length,
    percent: 0,
  });
  const firstId = topics[0].id;
  assert.deepEqual(
    calculateProgress(topics, {
      [firstId]: true,
      'unknown-id': true,
    }),
    { completed: 1, total: topics.length, percent: Math.round((1 / topics.length) * 100) },
  );
  const allCompleted = Object.fromEntries(topics.map((t) => [t.id, true]));
  assert.deepEqual(calculateProgress(topics, allCompleted), {
    completed: topics.length,
    total: topics.length,
    percent: 100,
  });
});

test('recordTopicCompletion marks topic as completed', () => {
  const updated = recordTopicCompletion({}, 'ex-1');
  assert.deepEqual(updated, { 'ex-1': true });
  assert.deepEqual(recordTopicCompletion(updated, 'ex-2'), {
    'ex-1': true,
    'ex-2': true,
  });
});

test('getNextTopic returns sequential topic and null at end', () => {
  assert.equal(getNextTopic(topics, topics[0].id)?.id, topics[1].id);
  assert.equal(getNextTopic(topics, topics[topics.length - 1].id), null);
});

test('computeHotspotFromDrag converts pixel drag to clamped percentage rectangle', () => {
  const rect = computeHotspotFromDrag(800, 400, 200, 100, 1000, 500);
  assert.deepEqual(rect, { top: 20, left: 20, width: 60, height: 60 });

  const clamped = computeHotspotFromDrag(-50, -20, 1200, 600, 1000, 500);
  assert.deepEqual(clamped, { top: 0, left: 0, width: 100, height: 100 });

  assert.equal(
    formatHotspotSnippet({ top: 4.1, left: 11.4, width: 7.4, height: 3.4 }),
    'hotspot: { top: 4.1, left: 11.4, width: 7.4, height: 3.4 }',
  );
});

test('matchesShortcut matches Alt+K, Ctrl+A, F11, and Enter accurately', () => {
  assert.equal(matchesShortcut({ key: 'k', altKey: true, ctrlKey: false, metaKey: false }, 'Alt+K'), true);
  assert.equal(matchesShortcut({ key: 'K', altKey: true, ctrlKey: false, metaKey: false }, 'Alt+K'), true);
  assert.equal(matchesShortcut({ key: 'k', altKey: false, ctrlKey: false, metaKey: false }, 'Alt+K'), false);

  assert.equal(matchesShortcut({ key: 'a', altKey: false, ctrlKey: true, metaKey: false }, 'Ctrl+A'), true);
  assert.equal(matchesShortcut({ key: 'a', altKey: false, ctrlKey: false, metaKey: true }, 'Ctrl+A'), true);
  assert.equal(matchesShortcut({ key: 'F11', altKey: false, ctrlKey: false, metaKey: false }, 'F11'), true);
  assert.equal(matchesShortcut({ key: 'Enter', altKey: false, ctrlKey: false, metaKey: false }, 'Enter'), true);
  assert.equal(matchesShortcut({ key: 'F5', altKey: false, ctrlKey: false, metaKey: false }, 'F5'), true);
  assert.equal(matchesShortcut({ key: 'F7', altKey: false, ctrlKey: false, metaKey: false }, 'F7'), true);
  assert.equal(matchesShortcut({ key: 'f', altKey: false, ctrlKey: true, metaKey: false }, 'Ctrl+F'), true);
});

test('mergeFormPrefill applies only provided fields while keeping others intact', () => {
  const merged = mergeFormPrefill(
    { companyName: 'Old', state: 'Not Applicable', country: 'India' },
    { companyName: 'Sangam Electronic', state: 'Maharashtra' },
  );
  assert.deepEqual(merged, {
    companyName: 'Sangam Electronic',
    state: 'Maharashtra',
    country: 'India',
  });
});

test('validateStepAnswer validates normalized text answers accurately', () => {
  const step = {
    id: 'test-step',
    screenType: 'company-creation' as const,
    screenshotUrl: null,
    title: 'Company Name',
    instruction: 'Enter company name',
    shortcut: 'Enter',
    hotspot: { top: 0, left: 0, width: 0, height: 0 },
    tooltipPosition: 'right' as const,
    validations: [
      {
        field: 'companyName' as const,
        expected: 'Sangam Electronic',
        errorMessage: 'Enter Sangam Electronic to continue.',
        focusId: 'tally-company-name',
      },
    ],
  };

  assert.deepEqual(validateStepAnswer(step, { companyName: '' }), {
    valid: false,
    message: 'Enter Sangam Electronic to continue.',
    focusId: 'tally-company-name',
  });
  assert.equal(
    validateStepAnswer(step, { companyName: '  sangam   ELECTRONIC ' }).valid,
    true,
  );
});

test('student progress keys are isolated per normalized email and ignore legacy shared key', () => {
  const storage = createMemoryStorage({
    [LEGACY_PROGRESS_STORAGE_KEY]: JSON.stringify(['topic-1']),
  });

  assert.equal(
    getStudentProgressKey('  StudentA@Example.com '),
    'tallyprime_demo_progress_v2:studenta@example.com',
  );
  assert.deepEqual(loadStudentProgress(storage, 'studenta@example.com'), {});

  saveStudentProgress(storage, ' StudentA@Example.com ', { 'topic-1': true });
  saveStudentProgress(storage, 'studentb@example.com', { 'topic-1': true });
  clearStudentProgress(storage, 'STUDENTB@example.com');

  assert.deepEqual(loadStudentProgress(storage, 'studenta@example.com'), { 'topic-1': true });
  assert.deepEqual(loadStudentProgress(storage, 'studentb@example.com'), {});
  assert.equal(storage.getItem(LEGACY_PROGRESS_STORAGE_KEY), JSON.stringify(['topic-1']));
});

test('loadStudentProgress reads older per-student guided/independent entries as completed', () => {
  const storage = createMemoryStorage({
    [getStudentProgressKey('legacy-user@example.com')]: JSON.stringify({
      'topic-1': 'guided',
      'topic-2': 'independent',
      'topic-3': true,
    }),
  });

  assert.deepEqual(loadStudentProgress(storage, 'legacy-user@example.com'), {
    'topic-1': true,
    'topic-2': true,
    'topic-3': true,
  });
});

test('loadStudentProgress gracefully handles corrupted JSON', () => {
  const badStorage = { getItem: () => '{not-valid-json' };
  assert.deepEqual(loadStudentProgress(badStorage, 'a@b.com'), {});
});
