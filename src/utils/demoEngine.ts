import type {
  AuthUser,
  DemoModuleGroup,
  DemoStep,
  DemoTopic,
  FormPrefillData,
  HotspotRect,
  TopicProgressMap,
  ValidationResult,
} from '../types/demo';

/** Legacy shared key kept untouched — never read into individual student profiles. */
export const LEGACY_PROGRESS_STORAGE_KEY = 'tallyprime_demo_completed_topics_v1';
export const STUDENT_PROGRESS_KEY_PREFIX = 'tallyprime_demo_progress_v2:';
export const AUTH_STORAGE_KEY = 'tallyprime_demo_user_v1';

/** Builds the per-student localStorage key from a trimmed, lowercase email. */
export function getStudentProgressKey(email: string): string {
  return `${STUDENT_PROGRESS_KEY_PREFIX}${email.trim().toLowerCase()}`;
}

/** Normalizes text input by trimming edges, collapsing inner spaces, and lowercasing. */
export function normalizeTextAnswer(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

/** Normalizes a TAN string by trimming and converting to uppercase. */
export function normalizeTan(value: string): string {
  return value.trim().toUpperCase();
}

/** Checks every validation rule attached to a step before allowing forward navigation. */
export function validateStepAnswer(
  step: DemoStep | undefined,
  formState: Record<string, string>,
): ValidationResult {
  if (!step?.validations || step.validations.length === 0) {
    return { valid: true };
  }

  for (const rule of step.validations) {
    const rawValue = formState[rule.field] ?? '';

    if (rule.formatRegex) {
      const normalized = normalizeTan(rawValue);
      const regex = new RegExp(rule.formatRegex);
      if (!regex.test(normalized)) {
        return {
          valid: false,
          message: rule.formatMessage ?? rule.errorMessage,
          focusId: rule.focusId,
        };
      }
      if (normalized !== rule.expected.trim().toUpperCase()) {
        return {
          valid: false,
          message: rule.errorMessage,
          focusId: rule.focusId,
        };
      }
      continue;
    }

    if (rule.field.toLowerCase().includes('amount') || rule.field === 'nopThreshold' || rule.field === 'nopRateIndividual' || rule.field === 'nopRateOthers') {
      const cleanVal = (v: string) => v.replace(/[₹,%\s]/g, '').trim();
      const numVal = Number(cleanVal(rawValue));
      const numExp = Number(cleanVal(rule.expected));
      if (
        !cleanVal(rawValue) ||
        !Number.isFinite(numVal) ||
        Math.abs(numVal - numExp) > 0.001
      ) {
        return {
          valid: false,
          message: rule.errorMessage,
          focusId: rule.focusId,
        };
      }
      continue;
    }

    if (normalizeTextAnswer(rawValue) !== normalizeTextAnswer(rule.expected)) {
      return {
        valid: false,
        message: rule.errorMessage,
        focusId: rule.focusId,
      };
    }
  }

  return { valid: true };
}

/** Groups flat demo topics by their module name while preserving insertion order. */
export function groupTopicsByModule(topics: DemoTopic[]): DemoModuleGroup[] {
  const map = new Map<string, DemoTopic[]>();
  for (const topic of topics) {
    const existing = map.get(topic.module);
    if (existing) {
      existing.push(topic);
    } else {
      map.set(topic.module, [topic]);
    }
  }
  return Array.from(map.entries()).map(([moduleName, groupTopics]) => ({
    moduleName,
    topics: groupTopics,
  }));
}

/** Marks a topic as completed cleanly. */
export function recordTopicCompletion(
  progress: TopicProgressMap,
  topicId: string,
): TopicProgressMap {
  if (progress[topicId]) {
    return progress;
  }
  return { ...progress, [topicId]: true };
}

/** Computes overall completion count and rounded percentage. */
export function calculateProgress(
  topics: DemoTopic[],
  progress: TopicProgressMap,
): { completed: number; total: number; percent: number } {
  let completed = 0;
  for (const topic of topics) {
    if (progress[topic.id]) {
      completed += 1;
    }
  }
  const total = topics.length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { completed, total, percent };
}

/** Finds the next topic in the sequence after `currentTopicId`, or null if at the end. */
export function getNextTopic(topics: DemoTopic[], currentTopicId: string): DemoTopic | null {
  const idx = topics.findIndex((t) => t.id === currentTopicId);
  if (idx === -1 || idx + 1 >= topics.length) {
    return null;
  }
  return topics[idx + 1];
}

/** Merges step prefill values cleanly into the current form state without dropping existing fields. */
export function mergeFormPrefill(
  current: Required<FormPrefillData> | Record<string, string>,
  prefill?: FormPrefillData,
): Record<string, string> {
  if (!prefill) {
    return { ...current };
  }
  const next: Record<string, string> = { ...current };
  for (const [key, value] of Object.entries(prefill)) {
    if (typeof value === 'string') {
      next[key] = value;
    }
  }
  return next;
}

/** Converts drag start/end pixel coordinates inside a container rect to clamped percentage hotspot coords. */
export function computeHotspotFromDrag(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  containerWidth: number,
  containerHeight: number,
): HotspotRect {
  if (containerWidth <= 0 || containerHeight <= 0) {
    return { top: 0, left: 0, width: 0, height: 0 };
  }
  const clampedStartX = Math.max(0, Math.min(containerWidth, startX));
  const clampedStartY = Math.max(0, Math.min(containerHeight, startY));
  const clampedEndX = Math.max(0, Math.min(containerWidth, endX));
  const clampedEndY = Math.max(0, Math.min(containerHeight, endY));

  const minX = Math.min(clampedStartX, clampedEndX);
  const minY = Math.min(clampedStartY, clampedEndY);
  const rawW = Math.abs(clampedEndX - clampedStartX);
  const rawH = Math.abs(clampedEndY - clampedStartY);

  const round1 = (n: number) => Math.round(n * 10) / 10;

  return {
    top: round1((minY / containerHeight) * 100),
    left: round1((minX / containerWidth) * 100),
    width: round1((rawW / containerWidth) * 100),
    height: round1((rawH / containerHeight) * 100),
  };
}

/** Formats hotspot percentage coordinates into a clean JSON snippet for demosData.js. */
export function formatHotspotSnippet(rect: HotspotRect): string {
  return `hotspot: { top: ${rect.top.toFixed(1)}, left: ${rect.left.toFixed(1)}, width: ${rect.width.toFixed(1)}, height: ${rect.height.toFixed(1)} }`;
}

export interface KeyLikeEvent {
  key: string;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
}

/** Matches a real keyboard event against a TallyPrime shortcut string like "Alt+K", "Ctrl+A", "F11", "F5", "F7", "Enter", or compound "Alt+K / F11". */
export function matchesShortcut(event: KeyLikeEvent, shortcut: string): boolean {
  if (shortcut.includes('/')) {
    return shortcut
      .split('/')
      .some((part) => matchesShortcut(event, part.trim()));
  }
  const normalized = shortcut.trim().toLowerCase();
  const key = event.key.toLowerCase();

  if (normalized === 'alt+k') {
    return event.altKey && !event.ctrlKey && key === 'k';
  }
  if (normalized === 'ctrl+a') {
    return (event.ctrlKey || event.metaKey) && !event.altKey && key === 'a';
  }
  if (normalized === 'ctrl+f') {
    return (event.ctrlKey || event.metaKey) && !event.altKey && key === 'f';
  }
  if (/^f([1-9]|1[0-2])$/.test(normalized)) {
    return key === normalized;
  }
  if (normalized === 'enter') {
    return key === 'enter';
  }
  if (normalized === 'escape' || normalized === 'esc') {
    return key === 'escape';
  }
  if (normalized.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
    return key === normalized;
  }
  return false;
}

/** Loads progress strictly for the given student email. Treats past 'guided'/'independent' values as Completed. */
export function loadStudentProgress(
  storage: Pick<Storage, 'getItem'> | null,
  email: string,
): TopicProgressMap {
  if (!storage || !email.trim()) return {};
  try {
    const raw = storage.getItem(getStudentProgressKey(email));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const sanitized: TopicProgressMap = {};
    for (const [topicId, value] of Object.entries(parsed)) {
      if (value === true || value === 'guided' || value === 'independent') {
        sanitized[topicId] = true;
      }
    }
    return sanitized;
  } catch {
    return {};
  }
}

/** Saves progress strictly under the given student's email key. */
export function saveStudentProgress(
  storage: Pick<Storage, 'setItem'> | null,
  email: string,
  progress: TopicProgressMap,
): void {
  if (!storage || !email.trim()) return;
  try {
    storage.setItem(getStudentProgressKey(email), JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private-browsing failures.
  }
}

/** Clears progress strictly for the given student's email key. */
export function clearStudentProgress(
  storage: Pick<Storage, 'removeItem'> | null,
  email: string,
): void {
  if (!storage || !email.trim()) return;
  try {
    storage.removeItem(getStudentProgressKey(email));
  } catch {
    // Ignore storage failures.
  }
}

/** Safely reads the logged-in user from storage. */
export function loadStoredUser(storage: Pick<Storage, 'getItem'> | null): AuthUser | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthUser>;
    if (typeof parsed.name === 'string' && typeof parsed.email === 'string') {
      return { name: parsed.name, email: parsed.email, isGuest: Boolean(parsed.isGuest) };
    }
    return null;
  } catch {
    return null;
  }
}

/** Safely persists or clears the logged-in user in storage. */
export function saveStoredUser(
  storage: Pick<Storage, 'setItem' | 'removeItem'> | null,
  user: AuthUser | null,
): void {
  if (!storage) return;
  try {
    if (user) {
      storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      storage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors.
  }
}
