import type { DemoTopic, TopicProgressMap } from '../types/demo';

export type LessonStatusFilter = 'all' | 'remaining' | 'completed';
export type LessonSortOption = 'order' | 'duration' | 'steps';

export interface WorkspaceFilterState {
  moduleName: string | null; // null means All Modules
  status: LessonStatusFilter;
  query: string;
  sort: LessonSortOption;
}

/**
 * Parse a human duration label like "3 min" or "2.5 min" into numeric minutes.
 */
export function parseDurationMinutes(duration: string): number {
  const match = duration.match(/[\d.]+/);
  if (!match) return 0;
  const value = Number.parseFloat(match[0]);
  return Number.isFinite(value) ? value : 0;
}

/**
 * Filter and sort curriculum topics for the desktop data grid without mutating input.
 */
export function filterAndSortTopics(
  topics: DemoTopic[],
  progressMap: TopicProgressMap,
  state: WorkspaceFilterState,
): DemoTopic[] {
  const normalizedQuery = state.query.trim().toLowerCase();

  const filtered = topics.filter((topic) => {
    if (state.moduleName && topic.module !== state.moduleName) {
      return false;
    }

    const isDone = Boolean(progressMap[topic.id]);
    if (state.status === 'completed' && !isDone) return false;
    if (state.status === 'remaining' && isDone) return false;

    if (normalizedQuery) {
      const haystack = [
        topic.title,
        topic.description,
        topic.module,
        ...topic.steps.map((s) => `${s.title} ${s.shortcut ?? ''}`),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });

  if (state.sort === 'order') {
    return filtered;
  }

  return [...filtered].sort((a, b) => {
    if (state.sort === 'duration') {
      return parseDurationMinutes(a.duration) - parseDurationMinutes(b.duration);
    }
    return b.steps.length - a.steps.length;
  });
}

/**
 * Extract unique keyboard shortcut labels actually used across a topic's steps.
 */
export function deriveTopicShortcuts(topic: DemoTopic): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const step of topic.steps) {
    const raw = step.shortcut?.trim();
    if (!raw) continue;
    const key = raw.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(raw);
  }

  return result;
}

/**
 * Count completed and remaining topics within a scoped subset.
 */
export function countTopicsByStatus(
  topics: DemoTopic[],
  progressMap: TopicProgressMap,
): { all: number; completed: number; remaining: number } {
  let completed = 0;
  for (const topic of topics) {
    if (progressMap[topic.id]) completed += 1;
  }
  return {
    all: topics.length,
    completed,
    remaining: topics.length - completed,
  };
}

/**
 * Find the first uncompleted topic in curriculum order, falling back to the first topic.
 */
export function getNextUnfinishedTopic(
  topics: DemoTopic[],
  progressMap: TopicProgressMap,
): DemoTopic | null {
  if (topics.length === 0) return null;
  return topics.find((t) => !progressMap[t.id]) ?? topics[0];
}
