import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, GraduationCap } from 'lucide-react';
import { ASSIGNMENT_DEMO_TOPICS, getAssignmentBinding } from './data/assignmentTopics';
import type { AuthUser, TopicProgressMap } from './types/demo';
import type { AssignmentKind, AssignmentProgressState } from './types/assignments';
import {
  clearAssignmentProgress,
  createEmptyAssignmentProgress,
  getCompletedMainAssignmentTopicIds,
  loadAssignmentProgress,
  saveAssignmentProgress,
} from './utils/assignmentsEngine';
import { AssignmentLabModal } from './components/assignments/AssignmentLabModal';
import { InventoryLabModal } from './components/assignments/InventoryLabModal';
import { OrderVouchersLabModal } from './components/assignments/OrderVouchersLabModal';
import { VoucherPracticalExamModal } from './components/assignments/VoucherPracticalExamModal';
import {
  calculateProgress,
  clearStudentProgress,
  groupTopicsByModule,
  loadStoredUser,
  loadStudentProgress,
  saveStoredUser,
  saveStudentProgress,
} from './utils/demoEngine';
import { getNextUnfinishedTopic } from './utils/workspaceHelpers';
import { LoginScreen } from './components/LoginScreen';
import { Sidebar, type WorkspaceSection } from './components/Sidebar';
import { TallySandbox } from './components/tally/TallySandbox';
import {
  COURSE_QUIZ_TYPES,
  COURSE_SLIDE_DECK_TYPES,
  CourseContentViewer,
} from './components/course/CourseContentViewer';
import type { QuizHeaderMode } from './components/modules/MacQuizShell';
import { TOPICS_DATA } from './data/topicsData';
import { flattenSubItems, getPaginationState } from './utils/viewerState';
import { WorkspaceHeader } from './components/workspace/WorkspaceHeader';
import { DashboardView } from './components/workspace/DashboardView';
import { LessonDetailView } from './components/workspace/LessonDetailView';
import { SettingsView, type TextScaleOption } from './components/workspace/SettingsView';
import {
  AboutDialog,
  ResetConfirmDialog,
  ShortcutsDialog,
  ShortcutsPanel,
} from './components/desktop/FluentDialogs';

const TOPICS = ASSIGNMENT_DEMO_TOPICS;
const TOTAL_STEPS = TOPICS.reduce((sum, t) => sum + t.steps.length, 0);
const UI_PREFS_KEY = 'tally_demo_ui_prefs_v1';
const GST_COMPLETED_KEY = 'disha-tpg-completed';
const GST_LANGUAGE_KEY = 'disha-tpg-language';

function readGstCompletedFromStorage(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(GST_COMPLETED_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((id): id is string => typeof id === 'string'));
    }
  } catch {
    // Restricted browsing fallback
  }
  return new Set();
}

function readGstLanguageFromStorage(): string {
  if (typeof window === 'undefined') return 'en';
  try {
    const raw = window.localStorage.getItem(GST_LANGUAGE_KEY);
    if (raw === 'en' || raw === 'mr') return raw;
  } catch {
    // Restricted browsing fallback
  }
  return 'en';
}

interface UiPrefs {
  textScale: TextScaleOption;
  defaultCollapsed: boolean;
}

function loadUiPrefs(): UiPrefs {
  if (typeof window === 'undefined') {
    return { textScale: 'md', defaultCollapsed: false };
  }
  try {
    const raw = window.localStorage.getItem(UI_PREFS_KEY);
    if (!raw) return { textScale: 'md', defaultCollapsed: false };
    const parsed = JSON.parse(raw) as Partial<UiPrefs>;
    const textScale: TextScaleOption =
      parsed.textScale === 'sm' || parsed.textScale === 'lg' ? parsed.textScale : 'md';
    return {
      textScale,
      defaultCollapsed: Boolean(parsed.defaultCollapsed),
    };
  } catch {
    return { textScale: 'md', defaultCollapsed: false };
  }
}

function saveUiPrefs(prefs: UiPrefs): void {
  try {
    window.localStorage.setItem(UI_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

function getInitialSession(): { user: AuthUser | null; progress: TopicProgressMap } {
  if (typeof window === 'undefined') {
    return { user: null, progress: {} };
  }
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') {
    return {
      user: { name: 'Guest Learner', email: 'guest@tallydemo.local', isGuest: true },
      progress: {},
    };
  }
  const storedUser = loadStoredUser(window.localStorage);
  if (!storedUser || storedUser.isGuest) {
    return { user: storedUser, progress: {} };
  }
  return {
    user: storedUser,
    progress: loadStudentProgress(window.localStorage, storedUser.email),
  };
}

export default function App() {
  const initial = useMemo(() => getInitialSession(), []);
  const initialPrefs = useMemo(() => loadUiPrefs(), []);

  const [user, setUser] = useState<AuthUser | null>(initial.user);
  const [progressMap, setProgressMap] = useState<TopicProgressMap>(initial.progress);
  const [assignmentProgress, setAssignmentProgress] = useState<AssignmentProgressState>(() =>
    initial.user
      ? loadAssignmentProgress(window.localStorage, initial.user.email, initial.user.isGuest)
      : createEmptyAssignmentProgress(),
  );
  const [activeAssignmentLab, setActiveAssignmentLab] = useState<{
    kind: AssignmentKind;
    assignmentId: string;
  } | null>(null);
  const [sandboxOpen, setSandboxOpen] = useState(false);

  // Module 1 (Tally Prime with GST) inline state
  const gstFlatItems = useMemo(() => flattenSubItems(TOPICS_DATA), []);
  const [activeGstSubItemId, setActiveGstSubItemId] = useState<string>(
    gstFlatItems[0]?.subItem.id ?? 'topic-01-notes',
  );
  const [gstCompletedIds, setGstCompletedIds] = useState<Set<string>>(() =>
    readGstCompletedFromStorage(),
  );
  const [gstLanguage, setGstLanguage] = useState<string>(() => readGstLanguageFromStorage());
  const [quizMode, setQuizMode] = useState<QuizHeaderMode>('practice');
  const [gstSlideshowTrigger, setGstSlideshowTrigger] = useState(0);

  // Post-login workspace state
  const [textScale, setTextScale] = useState<TextScaleOption>(initialPrefs.textScale);
  const [defaultCollapsed, setDefaultCollapsed] = useState<boolean>(
    initialPrefs.defaultCollapsed,
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(
    initialPrefs.defaultCollapsed,
  );
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('dashboard');
  const [selectedTopicId, setSelectedTopicId] = useState<string>(TOPICS[0]?.id ?? '');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Dialogs & feedback notice
  const [shortcutsDialogOpen, setShortcutsDialogOpen] = useState(false);
  const [aboutDialogOpen, setAboutDialogOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const groups = useMemo(() => groupTopicsByModule(TOPICS), []);
  const effectiveProgressMap = useMemo<TopicProgressMap>(() => {
    const derived = getCompletedMainAssignmentTopicIds(assignmentProgress);
    if (derived.length === 0) return progressMap;
    const merged: TopicProgressMap = { ...progressMap };
    derived.forEach((id) => {
      merged[id] = true;
    });
    return merged;
  }, [progressMap, assignmentProgress]);
  const progress = useMemo(
    () => calculateProgress(TOPICS, effectiveProgressMap),
    [effectiveProgressMap],
  );

  const gstPagination = useMemo(
    () => getPaginationState(gstFlatItems, activeGstSubItemId),
    [gstFlatItems, activeGstSubItemId],
  );
  const activeGstEntry = gstPagination.current ?? gstFlatItems[0] ?? null;

  useEffect(() => {
    try {
      window.localStorage.setItem(
        GST_COMPLETED_KEY,
        JSON.stringify(Array.from(gstCompletedIds)),
      );
    } catch {
      // Ignore storage quota errors.
    }
  }, [gstCompletedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(GST_LANGUAGE_KEY, gstLanguage);
    } catch {
      // Ignore storage quota errors.
    }
  }, [gstLanguage]);

  const selectedTopicIndex = useMemo(() => {
    const idx = TOPICS.findIndex((t) => t.id === selectedTopicId);
    return idx >= 0 ? idx : 0;
  }, [selectedTopicId]);

  const selectedTopic = TOPICS[selectedTopicIndex] ?? null;

  const selectedTopicLocation = useMemo(() => {
    if (!selectedTopic) return { moduleIndex: 0, lessonIndexInModule: 0 };
    for (let mIdx = 0; mIdx < groups.length; mIdx++) {
      const lIdx = groups[mIdx].topics.findIndex((t) => t.id === selectedTopic.id);
      if (lIdx >= 0) {
        return { moduleIndex: mIdx, lessonIndexInModule: lIdx };
      }
    }
    return { moduleIndex: 0, lessonIndexInModule: 0 };
  }, [groups, selectedTopic]);

  const nextUnfinished = useMemo(
    () => getNextUnfinishedTopic(TOPICS, effectiveProgressMap),
    [effectiveProgressMap],
  );

  const fontScaleClass =
    textScale === 'sm' ? 'text-[92%]' : textScale === 'lg' ? 'text-[106%]' : 'text-[100%]';

  const handleTextScaleChange = useCallback(
    (scale: TextScaleOption) => {
      setTextScale(scale);
      saveUiPrefs({ textScale: scale, defaultCollapsed });
    },
    [defaultCollapsed],
  );

  const handleDefaultCollapsedChange = useCallback(
    (collapsed: boolean) => {
      setDefaultCollapsed(collapsed);
      setSidebarCollapsed(collapsed);
      saveUiPrefs({ textScale, defaultCollapsed: collapsed });
    },
    [textScale],
  );

  useEffect(() => {
    if (!statusNotice) return;
    const timer = window.setTimeout(() => setStatusNotice(null), 2400);
    return () => window.clearTimeout(timer);
  }, [statusNotice]);

  useEffect(() => {
    const syncFullscreen = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be restricted inside preview frames.
    }
  }, []);

  const handleSelectTopic = useCallback((topicId: string) => {
    setSelectedTopicId(topicId);
    setActiveSection('lesson');
    setMobileSidebarOpen(false);
  }, []);

  const handleSelectGstSubItem = useCallback(
    (subItemId?: string) => {
      const targetId =
        subItemId && gstFlatItems.some((item) => item.subItem.id === subItemId)
          ? subItemId
          : gstFlatItems[0]?.subItem.id ?? 'topic-01-notes';
      setActiveGstSubItemId(targetId);
      setActiveSection('course');
      setMobileSidebarOpen(false);
    },
    [gstFlatItems],
  );

  const handleLaunchTopic = useCallback((topicId: string) => {
    setSelectedTopicId(topicId);
    const binding = getAssignmentBinding(topicId);
    if (binding) {
      setActiveAssignmentLab(binding);
    }
  }, []);

  const handleUpdateAssignmentProgress = useCallback(
    (updater: (prev: AssignmentProgressState) => AssignmentProgressState) => {
      setAssignmentProgress((prev) => {
        const next = updater(prev);
        if (user && !user.isGuest) {
          saveAssignmentProgress(window.localStorage, user.email, false, next);
        }
        return next;
      });
    },
    [user],
  );

  const handleLogin = (loggedInUser: AuthUser) => {
    const normalizedUser: AuthUser = loggedInUser.isGuest
      ? loggedInUser
      : { ...loggedInUser, email: loggedInUser.email.trim().toLowerCase() };

    setUser(normalizedUser);
    setActiveAssignmentLab(null);
    setActiveSection('dashboard');

    if (normalizedUser.isGuest) {
      setProgressMap({});
      setAssignmentProgress(createEmptyAssignmentProgress());
      saveStoredUser(window.localStorage, null);
    } else {
      setProgressMap(loadStudentProgress(window.localStorage, normalizedUser.email));
      setAssignmentProgress(loadAssignmentProgress(window.localStorage, normalizedUser.email, false));
      saveStoredUser(window.localStorage, normalizedUser);
    }
  };

  const handleLogout = () => {
    setActiveAssignmentLab(null);
    setSandboxOpen(false);
    setProgressMap({});
    setAssignmentProgress(createEmptyAssignmentProgress());
    setUser(null);
    setActiveSection('dashboard');
    setResetDialogOpen(false);
    setShortcutsDialogOpen(false);
    setAboutDialogOpen(false);
    saveStoredUser(window.localStorage, null);
  };

  const handleConfirmResetProgress = () => {
    setProgressMap({});
    setAssignmentProgress(createEmptyAssignmentProgress());
    if (user && !user.isGuest) {
      clearStudentProgress(window.localStorage, user.email);
      clearAssignmentProgress(window.localStorage, user.email, false);
    }
    setResetDialogOpen(false);
    setStatusNotice('Lesson and assignment progress cleared');
  };

  // Global keyboard shortcuts (disabled inside Sandbox / Assignment Lab)
  useEffect(() => {
    if (!user || activeAssignmentLab || sandboxOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setSidebarCollapsed((prev) => !prev);
        return;
      }

      if (e.key === 'F1') {
        e.preventDefault();
        setShortcutsDialogOpen((prev) => !prev);
        return;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [user, activeAssignmentLab, sandboxOpen]);

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const breadcrumbParent =
    activeSection === 'dashboard'
      ? 'Dashboard'
      : activeSection === 'course'
        ? `Module 01 · ${activeGstEntry?.sessionNumber ?? 'Session'}`
        : activeSection === 'shortcuts'
          ? 'Practice'
          : activeSection === 'settings'
            ? 'Workspace'
            : `Module ${String(selectedTopicLocation.moduleIndex + 2).padStart(2, '0')}`;

  const breadcrumbCurrent =
    activeSection === 'dashboard'
      ? 'Overview'
      : activeSection === 'course'
        ? activeGstEntry?.subItem.title ?? 'Tally Prime with GST'
        : activeSection === 'shortcuts'
          ? 'Keyboard Shortcuts'
          : activeSection === 'settings'
            ? 'Settings'
            : selectedTopic?.title ?? 'Lesson';

  const prevTopic = selectedTopicIndex > 0 ? TOPICS[selectedTopicIndex - 1] : null;
  const followingTopic =
    selectedTopicIndex < TOPICS.length - 1 ? TOPICS[selectedTopicIndex + 1] : null;

  const handleToggleSidebar = () => {
    if (window.innerWidth < 768) {
      setMobileSidebarOpen((o) => !o);
    } else {
      setSidebarCollapsed((c) => !c);
    }
  };

  return (
    <div className="h-dvh w-screen overflow-hidden flex tp-canvas-bg text-[#102A4C]">
      {/* Desktop Left Deep-Navy Sidebar */}
      <div className="hidden md:flex h-full shrink-0">
        <Sidebar
          groups={groups}
          activeSection={activeSection}
          selectedTopicId={selectedTopicId}
          activeGstSubItemId={activeGstSubItemId}
          gstCompletedIds={gstCompletedIds}
          progressMap={effectiveProgressMap}
          progress={progress}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          onSelectDashboard={() => setActiveSection('dashboard')}
          onSelectTopic={handleSelectTopic}
          onSelectGstSubItem={handleSelectGstSubItem}
          onSelectSettings={() => setActiveSection('settings')}
        />
      </div>

      {/* Mobile Collapsible Navigation Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div
            className="absolute inset-0 bg-[#071A33]/45 backdrop-blur-xs"
            onClick={() => setMobileSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full flex">
            <Sidebar
              groups={groups}
              activeSection={activeSection}
              selectedTopicId={selectedTopicId}
              activeGstSubItemId={activeGstSubItemId}
              gstCompletedIds={gstCompletedIds}
              progressMap={effectiveProgressMap}
              progress={progress}
              collapsed={false}
              onToggleCollapse={() => setMobileSidebarOpen(false)}
              onSelectDashboard={() => {
                setActiveSection('dashboard');
                setMobileSidebarOpen(false);
              }}
              onSelectTopic={handleSelectTopic}
              onSelectGstSubItem={handleSelectGstSubItem}
              onSelectSettings={() => {
                setActiveSection('settings');
                setMobileSidebarOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Right Main Workspace Column */}
      <div className="flex-1 min-w-0 h-full flex flex-col overflow-hidden">
        <WorkspaceHeader
          breadcrumbParent={breadcrumbParent}
          breadcrumbCurrent={breadcrumbCurrent}
          user={user}
          textScale={textScale}
          canResetProgress={progress.completed > 0}
          isFullscreen={isFullscreen}
          showQuizModeSwitch={
            activeSection === 'course' &&
            Boolean(activeGstEntry && COURSE_QUIZ_TYPES.has(activeGstEntry.subItem.type))
          }
          quizMode={quizMode}
          onSelectQuizMode={setQuizMode}
          showLanguageSwitch={activeSection === 'course' && Boolean(activeGstEntry)}
          selectedLanguage={gstLanguage}
          showSlideShow={
            activeSection === 'course' &&
            Boolean(activeGstEntry && COURSE_SLIDE_DECK_TYPES.has(activeGstEntry.subItem.type))
          }
          onSelectLanguage={setGstLanguage}
          onStartSlideshow={() => setGstSlideshowTrigger((n) => n + 1)}
          onToggleSidebar={handleToggleSidebar}
          onTextScaleChange={handleTextScaleChange}
          onRequestReset={() => setResetDialogOpen(true)}
          onToggleFullscreen={handleToggleFullscreen}
          onOpenSettings={() => setActiveSection('settings')}
          onLogout={handleLogout}
        />

        {/* Scrollable Primary Canvas */}
        <main className="flex-1 min-h-0 overflow-y-auto fluent-scroll relative">
          {activeSection === 'dashboard' ? (
            <DashboardView
              groups={groups}
              topics={TOPICS}
              progressMap={effectiveProgressMap}
              progress={progress}
              totalSteps={TOTAL_STEPS}
              nextUnfinished={nextUnfinished}
              fontScaleClass={fontScaleClass}
              onLaunchTopic={handleLaunchTopic}
              onSelectTopic={handleSelectTopic}
              onOpenGstCourse={() => handleSelectGstSubItem()}
              onOpenSandbox={() => setSandboxOpen(true)}
              onOpenShortcuts={() => setActiveSection('shortcuts')}
            />
          ) : activeSection === 'course' && activeGstEntry ? (
            <CourseContentViewer
              sessionNumber={activeGstEntry.sessionNumber}
              topicTitle={activeGstEntry.topicTitle}
              subItem={activeGstEntry.subItem}
              fontScale={textScale}
              selectedLanguage={gstLanguage}
              quizMode={quizMode}
              slideshowTrigger={gstSlideshowTrigger}
              onSelectLanguage={setGstLanguage}
              onQuizModeChange={setQuizMode}
            />
          ) : activeSection === 'lesson' && selectedTopic ? (
            <LessonDetailView
              topic={selectedTopic}
              moduleIndex={selectedTopicLocation.moduleIndex}
              lessonIndexInModule={selectedTopicLocation.lessonIndexInModule}
              isCompleted={Boolean(effectiveProgressMap[selectedTopic.id])}
              isAssignment={Boolean(getAssignmentBinding(selectedTopic.id))}
              fontScaleClass={fontScaleClass}
              onStartLesson={handleLaunchTopic}
            />
          ) : activeSection === 'shortcuts' ? (
            <div className="h-full flex flex-col max-w-[1040px] mx-auto w-full px-3 sm:px-6 py-4">
              <div className="mb-2">
                <button
                  type="button"
                  onClick={() => setActiveSection('dashboard')}
                  className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#0969E8] hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  Back to Dashboard
                </button>
              </div>
              <div className="flex-1 min-h-0 tp-glass-panel rounded-[22px] overflow-hidden">
                <ShortcutsPanel />
              </div>
            </div>
          ) : (
            <SettingsView
              user={user}
              textScale={textScale}
              defaultCollapsed={defaultCollapsed}
              progress={progress}
              moduleCount={groups.length + 1}
              totalSteps={TOTAL_STEPS}
              onTextScaleChange={handleTextScaleChange}
              onDefaultCollapsedChange={handleDefaultCollapsedChange}
              onRequestReset={() => setResetDialogOpen(true)}
              onOpenAbout={() => setAboutDialogOpen(true)}
              onLogout={handleLogout}
            />
          )}
        </main>

        {/* Bottom Translucent Glass Footer Strip (hidden on Study Notes & Quizzes per clean reading mode) */}
        {activeSection !== 'course' && (
          <footer className="h-[46px] bg-white/75 backdrop-blur-md border-t border-white/85 px-4 sm:px-6 flex items-center justify-between gap-4 text-[12.5px] text-[#687B96] shrink-0 select-none">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-2 h-2 rounded-full bg-[#19A875] shrink-0"
                aria-hidden="true"
              />
              <span className="font-semibold text-[#102A4C] tabular-nums whitespace-nowrap">
                {activeSection === 'lesson'
                  ? `Lesson ${selectedTopicIndex + 1} of ${TOPICS.length}`
                  : `${progress.completed} of ${progress.total} completed (${progress.percent}%)`}
              </span>
              {statusNotice && (
                <>
                  <span className="text-[#C5D4E8]" aria-hidden="true">·</span>
                  <span className="text-[#0969E8] font-semibold truncate">{statusNotice}</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {activeSection === 'lesson' ? (
                <>
                  <button
                    type="button"
                    disabled={!prevTopic}
                    onClick={() => prevTopic && handleSelectTopic(prevTopic.id)}
                    className="h-[30px] px-3.5 rounded-full border border-[#DCE7F7] bg-white/85 hover:bg-white text-[#0B2342] text-[12px] font-semibold inline-flex items-center gap-1 disabled:opacity-40 disabled:cursor-default cursor-pointer transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    disabled={!followingTopic}
                    onClick={() => followingTopic && handleSelectTopic(followingTopic.id)}
                    className="h-[30px] px-3.5 rounded-full bg-gradient-to-r from-[#0B2342] to-[#123562] hover:from-[#10305A] hover:to-[#18447A] text-white text-[12px] font-semibold inline-flex items-center gap-1 disabled:opacity-40 disabled:cursor-default cursor-pointer transition-all"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </>
              ) : (
                <span className="hidden sm:inline-flex items-center gap-2 text-[12px] font-medium text-[#687B96] whitespace-nowrap">
                  <GraduationCap className="w-3.5 h-3.5 text-[#0B2342]" aria-hidden="true" />
                  <span>Groups | Ledgers | Vouchers · {TOPICS.length} assignments</span>
                </span>
              )}
            </div>
          </footer>
        )}
      </div>

      {/* Dialogs */}
      {shortcutsDialogOpen && (
        <ShortcutsDialog onClose={() => setShortcutsDialogOpen(false)} />
      )}
      {aboutDialogOpen && (
        <AboutDialog
          moduleCount={groups.length + 1}
          topicCount={TOPICS.length}
          stepCount={TOTAL_STEPS}
          user={user}
          onClose={() => setAboutDialogOpen(false)}
        />
      )}
      {resetDialogOpen && (
        <ResetConfirmDialog
          completedCount={progress.completed}
          userEmail={user.email}
          isGuest={user.isGuest}
          onCancel={() => setResetDialogOpen(false)}
          onConfirm={handleConfirmResetProgress}
        />
      )}

      {/* Full-Screen Free Practice TallyPrime Sandbox */}
      {sandboxOpen && (
        <div className="fixed inset-0 z-50">
          <TallySandbox user={user} onBack={() => setSandboxOpen(false)} />
        </div>
      )}

      {/* Full-Screen Interactive Practical Assignment Lab (Modules 2-6) */}
      {activeAssignmentLab && activeAssignmentLab.kind === 'inventory' && (
        <InventoryLabModal
          assignmentId={activeAssignmentLab.assignmentId}
          progress={assignmentProgress}
          onUpdateProgress={handleUpdateAssignmentProgress}
          onSelectAssignment={(nextId) =>
            setActiveAssignmentLab({ kind: 'inventory', assignmentId: nextId })
          }
          onClose={() => setActiveAssignmentLab(null)}
        />
      )}
      {activeAssignmentLab && activeAssignmentLab.kind === 'order-vouchers' && (
        <OrderVouchersLabModal
          assignmentId={activeAssignmentLab.assignmentId}
          progress={assignmentProgress}
          onUpdateProgress={handleUpdateAssignmentProgress}
          onClose={() => setActiveAssignmentLab(null)}
        />
      )}
      {activeAssignmentLab && activeAssignmentLab.kind === 'voucher-exam' && (
        <VoucherPracticalExamModal
          userEmail={user?.isGuest ? 'guest' : user?.email}
          onClose={() => setActiveAssignmentLab(null)}
        />
      )}
      {activeAssignmentLab &&
        activeAssignmentLab.kind !== 'inventory' &&
        activeAssignmentLab.kind !== 'order-vouchers' &&
        activeAssignmentLab.kind !== 'voucher-exam' && (
          <AssignmentLabModal
            kind={activeAssignmentLab.kind}
            assignmentId={activeAssignmentLab.assignmentId}
            progress={assignmentProgress}
            onUpdateProgress={handleUpdateAssignmentProgress}
            onSelectAssignment={(kind, nextId) =>
              setActiveAssignmentLab({ kind, assignmentId: nextId })
            }
            onClose={() => setActiveAssignmentLab(null)}
          />
        )}
    </div>
  );
}
