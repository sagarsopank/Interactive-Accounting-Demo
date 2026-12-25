import React, { useState } from 'react';
import {
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileText,
  Layers,
  LayoutGrid,
  Receipt,
  Settings,
  Target,
} from 'lucide-react';
import type { DemoModuleGroup, TopicProgressMap } from '../types/demo';
import { TOPICS_DATA } from '../data/topicsData';
import { ProgressTrack, TallyLabBrandMark, TallyLabWordmark } from './ui/DesignSystem';

export type WorkspaceSection = 'dashboard' | 'lesson' | 'course' | 'shortcuts' | 'settings';

interface SidebarProps {
  groups: DemoModuleGroup[];
  activeSection: WorkspaceSection;
  selectedTopicId: string | null;
  activeGstSubItemId: string | null;
  gstCompletedIds: ReadonlySet<string>;
  progressMap: TopicProgressMap;
  progress: {
    completed: number;
    total: number;
    percent: number;
  };
  collapsed: boolean;
  onToggleCollapse: () => void;
  onSelectDashboard: () => void;
  onSelectTopic: (topicId: string) => void;
  onSelectGstSubItem: (subItemId: string) => void;
  onSelectSettings: () => void;
}

const GST_MODULE_KEY = 'Module 1: Tally Prime with GST (7 Sessions)';

export const Sidebar: React.FC<SidebarProps> = ({
  groups,
  activeSection,
  selectedTopicId,
  activeGstSubItemId,
  gstCompletedIds,
  progressMap,
  progress,
  collapsed,
  onSelectDashboard,
  onSelectTopic,
  onSelectGstSubItem,
  onSelectSettings,
}) => {
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = { [GST_MODULE_KEY]: true };
    groups.forEach((g) => {
      initial[g.moduleName] = true;
    });
    return initial;
  });
  const [expandedGstSessions, setExpandedGstSessions] = useState<Record<string, boolean>>({});

  const toggleModule = (moduleName: string) => {
    setExpandedModules((prev) => ({ ...prev, [moduleName]: !prev[moduleName] }));
  };

  const toggleGstSession = (sessionId: string) => {
    setExpandedGstSessions((prev) => ({ ...prev, [sessionId]: !prev[sessionId] }));
  };

  const getModuleShortTitle = (name: string, index: number) => {
    const parts = name.split(':');
    if (parts.length > 1) return parts.slice(1).join(':').trim();
    const fallbacks = [
      'Accounting Groups Assignments (5.3)',
      'Ledger Creation Assignments (6.2)',
      'Voucher Types Practical Cases (7.3)',
      'Cost Center Assignments',
    ];
    return fallbacks[index] ?? name;
  };

  const MODULE_ICONS = [Layers, BookMarked, Receipt, Target];

  return (
    <aside
      aria-label="Course and module navigation"
      className={`h-full tp-sidebar-bg text-white relative flex flex-col shrink-0 overflow-hidden transition-[width] duration-250 ease-out select-none border-r border-[#17355E]/70 shadow-[8px_0_28px_rgba(7,26,51,0.16)] ${
        collapsed ? 'w-[74px]' : 'w-[274px]'
      }`}
    >
      {/* Decorative blue & golden yellow swoosh matching Reference Image 2 */}
      <svg
        viewBox="0 0 280 112"
        preserveAspectRatio="none"
        className="pointer-events-none absolute top-0 left-0 w-full h-[104px] opacity-95 select-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="sidebarSwooshBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(57,137,245,0.42)" />
            <stop offset="100%" stopColor="rgba(9,105,232,0)" />
          </linearGradient>
        </defs>
        <path
          d="M0,66 C80,92 178,74 280,104 L280,112 L0,112 Z"
          fill="url(#sidebarSwooshBlue)"
        />
        <path
          d="M-8,82 C72,102 158,84 286,108"
          stroke="#FFC83D"
          strokeWidth="4.5"
          fill="none"
          opacity="0.92"
        />
      </svg>

      {/* Top Brand Lockup */}
      <div
        className={`relative z-10 h-[84px] flex items-center shrink-0 ${
          collapsed ? 'justify-center px-2' : 'px-5'
        }`}
      >
        <button
          type="button"
          onClick={onSelectDashboard}
          title={collapsed ? 'Disha Computer' : undefined}
          className="cursor-pointer min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC83D] rounded-xl"
        >
          {collapsed ? (
            <TallyLabBrandMark size="md" />
          ) : (
            <TallyLabWordmark
              variant="dark"
              subtitle="Tally Prime GST Course"
            />
          )}
        </button>
      </div>

      {/* Scrollable Navigation Body */}
      <nav
        aria-label="Modules and lessons"
        className={`relative z-10 flex-1 min-h-0 overflow-y-auto navy-scroll pt-3 pb-4 space-y-3 ${
          collapsed ? 'px-2.5' : 'px-3.5'
        }`}
      >
        {/* ALWAYS FIRST BUTTON: Dashboard */}
        <button
          type="button"
          onClick={onSelectDashboard}
          title={collapsed ? 'Dashboard' : undefined}
          className={`w-full rounded-[15px] flex items-center transition-all duration-200 cursor-pointer active:scale-[0.985] ${
            collapsed ? 'h-[46px] justify-center px-0' : 'h-[48px] px-3.5 gap-3'
          } ${
            activeSection === 'dashboard'
              ? 'tp-nav-active text-white font-bold'
              : 'tp-sidebar-card text-[#DCE9F9] hover:text-white hover:bg-white/[0.08] font-semibold'
          }`}
        >
          <span
            className={`w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 ${
              activeSection === 'dashboard'
                ? 'bg-white/22 text-white'
                : 'bg-[#1D3E6B]/80 text-[#9CC1ED]'
            }`}
          >
            <LayoutGrid className="w-[17px] h-[17px]" strokeWidth={2.2} aria-hidden="true" />
          </span>
          {!collapsed && <span className="text-[14.5px] truncate">Dashboard</span>}
        </button>

        {/* Modules Header & Overall Slim Progress */}
        {!collapsed && (
          <div className="px-1 pt-2">
            <div className="flex items-center justify-between text-[11px] font-bold tracking-[0.07em] uppercase text-[#8FB0D9] mb-1.5">
              <span>Modules</span>
              <span className="font-mono text-[#D5E6FB] tabular-nums">
                {progress.completed}/{progress.total}
              </span>
            </div>
            <ProgressTrack
              percent={progress.percent}
              trackClass="bg-white/12"
              fillClass="bg-gradient-to-r from-[#FFC83D] to-[#3989F5]"
              heightClass="h-[4px]"
              ariaLabel="Overall lesson completion progress"
            />
          </div>
        )}

        {/* Expandable Glass Module Cards */}
        {collapsed ? (
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => {
                const firstSubId = TOPICS_DATA[0]?.subItems[0]?.id;
                if (firstSubId) onSelectGstSubItem(firstSubId);
              }}
              title="Module 1: Tally Prime with GST (7 Sessions)"
              className={`w-full h-[44px] rounded-[13px] flex items-center justify-center transition-all cursor-pointer ${
                activeSection === 'course'
                  ? 'tp-nav-active text-white'
                  : 'tp-sidebar-card text-[#FFC83D] hover:text-white'
              }`}
            >
              <BookOpen className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
            </button>
            {groups.map((group, gIdx) => {
              const firstTopic = group.topics[0];
              const hasActiveTopic =
                activeSection === 'lesson' &&
                group.topics.some((t) => t.id === selectedTopicId);
              const doneCount = group.topics.filter((t) => Boolean(progressMap[t.id])).length;
              const ModIcon = MODULE_ICONS[gIdx % MODULE_ICONS.length];
              return (
                <button
                  key={group.moduleName}
                  type="button"
                  onClick={() => firstTopic && onSelectTopic(firstTopic.id)}
                  title={`${group.moduleName} (${doneCount}/${group.topics.length})`}
                  className={`w-full h-[44px] rounded-[13px] flex items-center justify-center transition-all cursor-pointer ${
                    hasActiveTopic
                      ? 'tp-nav-active text-white'
                      : 'tp-sidebar-card text-[#A9C6E8] hover:text-white'
                  }`}
                >
                  <ModIcon className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
                </button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            {/* Module 1: Tally Prime with GST (7 Sessions) */}
            <section className="tp-sidebar-card rounded-[16px] overflow-hidden">
              <button
                type="button"
                onClick={() => toggleModule(GST_MODULE_KEY)}
                aria-expanded={expandedModules[GST_MODULE_KEY] ?? true}
                className="w-full px-3.5 py-3 flex items-center gap-2.5 text-left hover:bg-white/[0.04] transition-colors cursor-pointer"
              >
                <span className="w-7 h-7 rounded-[9px] bg-[#FFC83D]/18 text-[#FFC83D] flex items-center justify-center shrink-0">
                  <BookOpen className="w-[15px] h-[15px]" strokeWidth={2} aria-hidden="true" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-[12.5px] font-bold text-white leading-snug line-clamp-2">
                    Tally Prime with GST
                  </div>
                </div>
                {(expandedModules[GST_MODULE_KEY] ?? true) ? (
                  <ChevronDown className="w-4 h-4 text-[#A7C2E4] shrink-0" aria-hidden="true" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[#A7C2E4] shrink-0" aria-hidden="true" />
                )}
              </button>

              {(expandedModules[GST_MODULE_KEY] ?? true) && (
                <div className="px-2 pb-2.5 pt-0.5 space-y-0.5">
                  {TOPICS_DATA.map((session, sIdx) => {
                    const hasActiveSub =
                      activeSection === 'course' &&
                      session.subItems.some((sub) => sub.id === activeGstSubItemId);
                    const isSessionExpanded =
                      expandedGstSessions[session.id] ?? hasActiveSub;
                    const sessionDone =
                      session.subItems.length > 0 &&
                      session.subItems.every((sub) => gstCompletedIds.has(sub.id));

                    return (
                      <div key={session.id}>
                        <button
                          type="button"
                          onClick={() => toggleGstSession(session.id)}
                          aria-expanded={isSessionExpanded}
                          title={`${session.sessionNumber}: ${session.title}`}
                          className={`w-full px-2.5 py-2 rounded-[10px] flex items-center gap-2 text-left transition-all duration-150 cursor-pointer ${
                            hasActiveSub
                              ? 'bg-white/[0.10] text-white font-semibold'
                              : 'text-[#C6DAF2] hover:bg-white/[0.07] hover:text-white'
                          }`}
                        >
                          {sessionDone ? (
                            <CheckCircle2
                              className="w-3.5 h-3.5 shrink-0 text-[#19A875]"
                              aria-hidden="true"
                            />
                          ) : (
                            <FileText
                              className={`w-3.5 h-3.5 shrink-0 ${
                                hasActiveSub ? 'text-[#FFC83D]' : 'text-[#89A8CE]'
                              }`}
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={`text-[11px] font-mono tabular-nums shrink-0 ${
                              hasActiveSub ? 'text-white/95' : 'text-[#8FB0D9]'
                            }`}
                          >
                            1.{sIdx + 1}
                          </span>
                          <span className="flex-1 min-w-0 text-[12px] leading-snug truncate">
                            {session.title}
                          </span>
                          {isSessionExpanded ? (
                            <ChevronDown className="w-3.5 h-3.5 text-[#A7C2E4] shrink-0" aria-hidden="true" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5 text-[#89A8CE] shrink-0" aria-hidden="true" />
                          )}
                        </button>

                        {isSessionExpanded && (
                          <div className="mt-0.5 ml-4 pl-2 border-l border-white/15 space-y-0.5">
                            {session.subItems.map((sub) => {
                              const isSubActive =
                                activeSection === 'course' && activeGstSubItemId === sub.id;
                              const isSubDone = gstCompletedIds.has(sub.id);
                              return (
                                <button
                                  key={sub.id}
                                  type="button"
                                  onClick={() => onSelectGstSubItem(sub.id)}
                                  title={`${sub.code} ${sub.title}`}
                                  className={`w-full px-2 py-1.5 rounded-[8px] flex items-center gap-2 text-left transition-all duration-150 cursor-pointer ${
                                    isSubActive
                                      ? 'tp-nav-active text-white font-semibold'
                                      : 'text-[#B5CDE8] hover:bg-white/[0.07] hover:text-white'
                                  }`}
                                >
                                  {isSubDone ? (
                                    <CheckCircle2
                                      className={`w-3 h-3 shrink-0 ${
                                        isSubActive ? 'text-white' : 'text-[#19A875]'
                                      }`}
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <span
                                      className={`text-[10.5px] font-mono tabular-nums shrink-0 ${
                                        isSubActive ? 'text-white/95' : 'text-[#8FB0D9]'
                                      }`}
                                    >
                                      {sub.code}
                                    </span>
                                  )}
                                  <span className="flex-1 min-w-0 text-[11.5px] leading-snug truncate">
                                    {sub.title}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Modules 2-4: Practical Assignment Modules */}
            {groups.map((group, gIdx) => {
              const isExpanded = expandedModules[group.moduleName] ?? true;
              const shortTitle = getModuleShortTitle(group.moduleName, gIdx);
              const ModIcon = MODULE_ICONS[gIdx % MODULE_ICONS.length];
              const displayModuleNum = gIdx + 2;

              return (
                <section
                  key={group.moduleName}
                  className="tp-sidebar-card rounded-[16px] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleModule(group.moduleName)}
                    aria-expanded={isExpanded}
                    className="w-full px-3.5 py-3 flex items-center gap-2.5 text-left hover:bg-white/[0.04] transition-colors cursor-pointer"
                  >
                    <span className="w-7 h-7 rounded-[9px] bg-white/10 text-white flex items-center justify-center shrink-0">
                      <ModIcon className="w-[15px] h-[15px]" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-[12.5px] font-bold text-white leading-snug line-clamp-2">
                        {shortTitle}
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-[#A7C2E4] shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#A7C2E4] shrink-0" aria-hidden="true" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="px-2 pb-2.5 pt-0.5 space-y-0.5">
                      {group.topics.map((topic, tIdx) => {
                        const isActive =
                          activeSection === 'lesson' && selectedTopicId === topic.id;
                        const isDone = Boolean(progressMap[topic.id]);
                        const numLabel = `${displayModuleNum}.${tIdx + 1}`;
                        return (
                          <button
                            key={topic.id}
                            type="button"
                            onClick={() => onSelectTopic(topic.id)}
                            title={topic.title}
                            className={`w-full px-2.5 py-2 rounded-[10px] flex items-center gap-2 text-left transition-all duration-150 cursor-pointer ${
                              isActive
                                ? 'tp-nav-active text-white font-semibold'
                                : 'text-[#C6DAF2] hover:bg-white/[0.07] hover:text-white'
                            }`}
                          >
                            {isDone ? (
                              <CheckCircle2
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  isActive ? 'text-white' : 'text-[#19A875]'
                                }`}
                                aria-hidden="true"
                              />
                            ) : (
                              <FileText
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  isActive ? 'text-white' : 'text-[#89A8CE]'
                                }`}
                                aria-hidden="true"
                              />
                            )}
                            <span
                              className={`text-[11px] font-mono tabular-nums shrink-0 ${
                                isActive ? 'text-white/95' : 'text-[#8FB0D9]'
                              }`}
                            >
                              {numLabel}
                            </span>
                            <span className="flex-1 min-w-0 text-[12px] leading-snug truncate">
                              {topic.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </nav>

      {/* Bottom Pinned Settings Glass Button */}
      <div
        className={`relative z-10 border-t border-white/10 py-3 shrink-0 ${
          collapsed ? 'px-2.5' : 'px-3.5'
        }`}
      >
        <button
          type="button"
          onClick={onSelectSettings}
          title={collapsed ? 'Settings' : undefined}
          className={`w-full h-[42px] rounded-[13px] flex items-center transition-all duration-200 cursor-pointer active:scale-[0.985] ${
            collapsed ? 'justify-center px-0' : 'px-3.5 gap-2.5'
          } ${
            activeSection === 'settings'
              ? 'tp-nav-active text-white font-bold'
              : 'tp-sidebar-card text-[#D6E6F9] hover:text-white hover:bg-white/[0.08] font-semibold'
          }`}
        >
          <Settings className="w-[17px] h-[17px]" strokeWidth={2} aria-hidden="true" />
          {!collapsed && <span className="text-[13.5px]">Settings</span>}
        </button>
      </div>
    </aside>
  );
};
