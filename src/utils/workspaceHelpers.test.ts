import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { DemoStep, DemoTopic, TopicProgressMap } from '../types/demo';
import {
  countTopicsByStatus,
  deriveTopicShortcuts,
  filterAndSortTopics,
  getNextUnfinishedTopic,
  parseDurationMinutes,
} from './workspaceHelpers';

function makeStep(
  id: string,
  screenType: DemoStep['screenType'],
  title: string,
  shortcut = '',
): DemoStep {
  return {
    id,
    screenType,
    screenshotUrl: null,
    title,
    instruction: '',
    shortcut,
    hotspot: { top: 0, left: 0, width: 10, height: 10 },
    tooltipPosition: 'bottom',
  };
}

const SAMPLE_TOPICS: DemoTopic[] = [
  {
    id: 'create-company',
    module: 'Module 1: Setup',
    title: 'Create a New Company',
    description: 'Set up Tavish Electronics in Maharashtra.',
    duration: '3 min',
    steps: [
      makeStep('s1', 'gateway', 'Open Menu', 'Alt+K'),
      makeStep('s2', 'company-creation', 'Enter Name', 'Enter'),
      makeStep('s3', 'company-creation', 'Save', 'Enter'),
    ],
  },
  {
    id: 'tds-nature',
    module: 'Module 2: TDS',
    title: 'Create TDS Nature of Payment',
    description: 'Configure Section 194J fees.',
    duration: '2 min',
    steps: [
      makeStep('t1', 'master-creation', 'Pick TDS', 'Enter'),
    ],
  },
  {
    id: 'tds-journal',
    module: 'Module 2: TDS',
    title: 'Record TDS Journal',
    description: 'Deduct TDS on professional fees.',
    duration: '5 min',
    steps: [
      makeStep('j1', 'voucher-journal', 'Open Journal', 'F7'),
      makeStep('j2', 'voucher-journal', 'Debit Ledger', 'Enter'),
      makeStep('j3', 'voucher-journal', 'Credit Party', 'Enter'),
      makeStep('j4', 'voucher-journal', 'Accept', 'Ctrl+A'),
    ],
  },
];

describe('workspaceHelpers', () => {
  it('parses duration strings into numeric minutes', () => {
    assert.equal(parseDurationMinutes('3 min'), 3);
    assert.equal(parseDurationMinutes('2.5 mins'), 2.5);
    assert.equal(parseDurationMinutes(''), 0);
  });

  it('filters by module, status, and search query', () => {
    const progress: TopicProgressMap = {
      'tds-nature': true,
    };

    const m2Remaining = filterAndSortTopics(SAMPLE_TOPICS, progress, {
      moduleName: 'Module 2: TDS',
      status: 'remaining',
      query: '',
      sort: 'order',
    });
    assert.deepEqual(m2Remaining.map((t) => t.id), ['tds-journal']);

    const searchByShortcut = filterAndSortTopics(SAMPLE_TOPICS, progress, {
      moduleName: null,
      status: 'all',
      query: 'f7',
      sort: 'order',
    });
    assert.deepEqual(searchByShortcut.map((t) => t.id), ['tds-journal']);

    const completedOnly = filterAndSortTopics(SAMPLE_TOPICS, progress, {
      moduleName: null,
      status: 'completed',
      query: '',
      sort: 'order',
    });
    assert.deepEqual(completedOnly.map((t) => t.id), ['tds-nature']);
  });

  it('sorts by shortest duration and most steps without mutating source', () => {
    const byDuration = filterAndSortTopics(SAMPLE_TOPICS, {}, {
      moduleName: null,
      status: 'all',
      query: '',
      sort: 'duration',
    });
    assert.deepEqual(byDuration.map((t) => t.id), ['tds-nature', 'create-company', 'tds-journal']);

    const bySteps = filterAndSortTopics(SAMPLE_TOPICS, {}, {
      moduleName: null,
      status: 'all',
      query: '',
      sort: 'steps',
    });
    assert.deepEqual(bySteps.map((t) => t.id), ['tds-journal', 'create-company', 'tds-nature']);
    assert.equal(SAMPLE_TOPICS[0].id, 'create-company');
  });

  it('derives deduplicated shortcuts preserving first occurrence order', () => {
    assert.deepEqual(deriveTopicShortcuts(SAMPLE_TOPICS[0]), ['Alt+K', 'Enter']);
    assert.deepEqual(deriveTopicShortcuts(SAMPLE_TOPICS[2]), ['F7', 'Enter', 'Ctrl+A']);
  });

  it('counts status totals and selects next unfinished topic', () => {
    const progress: TopicProgressMap = {
      'create-company': true,
    };
    assert.deepEqual(countTopicsByStatus(SAMPLE_TOPICS, progress), {
      all: 3,
      completed: 1,
      remaining: 2,
    });
    assert.equal(getNextUnfinishedTopic(SAMPLE_TOPICS, progress)?.id, 'tds-nature');

    const allDone: TopicProgressMap = {
      'create-company': true,
      'tds-nature': true,
      'tds-journal': true,
    };
    assert.equal(getNextUnfinishedTopic(SAMPLE_TOPICS, allDone)?.id, 'create-company');
    assert.equal(getNextUnfinishedTopic([], {}), null);
  });
});
