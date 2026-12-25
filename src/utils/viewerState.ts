import type { Topic, TopicSubItem } from '../data/topicsData';

export type FontScaleKey = 'sm' | 'md' | 'lg' | 'xl';

export const FONT_SCALE_ORDER: FontScaleKey[] = ['sm', 'md', 'lg', 'xl'];

export interface FontScaleSpec {
  key: FontScaleKey;
  label: string;
  percentLabel: string;
  bodyClass: string;
  headingClass: string;
  subHeadingClass: string;
}

export const FONT_SCALE_SPECS: Record<FontScaleKey, FontScaleSpec> = {
  sm: {
    key: 'sm',
    label: 'Compact',
    percentLabel: '90%',
    bodyClass: 'text-[0.95rem] leading-7',
    headingClass: 'text-2xl sm:text-[1.75rem]',
    subHeadingClass: 'text-lg',
  },
  md: {
    key: 'md',
    label: 'Default',
    percentLabel: '100%',
    bodyClass: 'text-[1.0625rem] leading-[1.8]',
    headingClass: 'text-[1.65rem] sm:text-[2rem]',
    subHeadingClass: 'text-[1.2rem]',
  },
  lg: {
    key: 'lg',
    label: 'Large',
    percentLabel: '115%',
    bodyClass: 'text-[1.1875rem] leading-[1.85]',
    headingClass: 'text-[1.85rem] sm:text-[2.25rem]',
    subHeadingClass: 'text-[1.35rem]',
  },
  xl: {
    key: 'xl',
    label: 'Extra Large',
    percentLabel: '130%',
    bodyClass: 'text-[1.3125rem] leading-[1.9]',
    headingClass: 'text-[2.05rem] sm:text-[2.5rem]',
    subHeadingClass: 'text-[1.5rem]',
  },
};

export interface FlattenedNavItem {
  topicId: string;
  topicTitle: string;
  sessionNumber: string;
  subItem: TopicSubItem;
  index: number;
}

/**
 * Flattens the hierarchical topic tree into an ordered list of navigable sub-items
 * for Footer prev/next pagination and progress tracking.
 */
export function flattenSubItems(topics: Topic[]): FlattenedNavItem[] {
  const flat: FlattenedNavItem[] = [];
  for (const topic of topics) {
    for (const subItem of topic.subItems) {
      flat.push({
        topicId: topic.id,
        topicTitle: topic.title,
        sessionNumber: topic.sessionNumber,
        subItem,
        index: flat.length,
      });
    }
  }
  return flat;
}

/**
 * Resolves the active navigation entry along with previous/next pagination targets.
 */
export function getPaginationState(
  flatItems: FlattenedNavItem[],
  activeSubItemId: string
): {
  current: FlattenedNavItem | null;
  currentIndex: number;
  total: number;
  prevItem: FlattenedNavItem | null;
  nextItem: FlattenedNavItem | null;
} {
  const total = flatItems.length;
  if (total === 0) {
    return { current: null, currentIndex: -1, total: 0, prevItem: null, nextItem: null };
  }

  const foundIndex = flatItems.findIndex((item) => item.subItem.id === activeSubItemId);
  const currentIndex = foundIndex >= 0 ? foundIndex : 0;

  return {
    current: flatItems[currentIndex],
    currentIndex,
    total,
    prevItem: currentIndex > 0 ? flatItems[currentIndex - 1] : null,
    nextItem: currentIndex < total - 1 ? flatItems[currentIndex + 1] : null,
  };
}

/**
 * Steps font scale up or down within valid bounds ('sm' .. 'xl').
 */
export function stepFontScale(current: FontScaleKey, delta: -1 | 1): FontScaleKey {
  const idx = FONT_SCALE_ORDER.indexOf(current);
  const safeIdx = idx === -1 ? 1 : idx;
  const nextIdx = Math.max(0, Math.min(FONT_SCALE_ORDER.length - 1, safeIdx + delta));
  return FONT_SCALE_ORDER[nextIdx];
}

/**
 * Checks whether all sub-items within a topic are marked completed.
 */
export function isTopicCompleted(topic: Topic, completedIds: ReadonlySet<string>): boolean {
  if (topic.subItems.length === 0) return false;
  return topic.subItems.every((sub) => completedIds.has(sub.id));
}

/**
 * Computes completion counts and integer percentage across all flattened sub-items.
 */
export function computeCourseProgress(
  flatItems: FlattenedNavItem[],
  completedIds: ReadonlySet<string>
): { completedCount: number; totalCount: number; percent: number } {
  const totalCount = flatItems.length;
  if (totalCount === 0) {
    return { completedCount: 0, totalCount: 0, percent: 0 };
  }
  let completedCount = 0;
  for (const item of flatItems) {
    if (completedIds.has(item.subItem.id)) {
      completedCount += 1;
    }
  }
  const percent = Math.round((completedCount / totalCount) * 100);
  return { completedCount, totalCount, percent };
}
