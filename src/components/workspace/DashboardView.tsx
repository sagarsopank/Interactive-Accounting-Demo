import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Keyboard,
  Play,
  SlidersHorizontal,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import type { DemoModuleGroup, DemoTopic, TopicProgressMap } from '../../types/demo';
import heroStudentsPhoto from '../../assets/images/tally_students_hero_1797737539428.jpg';
import {
  AccentButton,
  GlassCard,
  NavyButton,
  PrimaryButton,
  ProgressTrack,
  SecondaryButton,
} from '../ui/DesignSystem';

interface DashboardViewProps {
  groups: DemoModuleGroup[];
  topics: DemoTopic[];
  progressMap: TopicProgressMap;
  progress: {
    completed: number;
    total: number;
    percent: number;
  };
  totalSteps: number;
  nextUnfinished: DemoTopic | null;
  fontScaleClass: string;
  onLaunchTopic: (topicId: string) => void;
  onSelectTopic: (topicId: string) => void;
  onOpenGstCourse: () => void;
  onOpenSandbox: () => void;
  onOpenShortcuts: () => void;
}

const STAGE_STYLES = [
  {
    circle: 'bg-gradient-to-br from-[#3989F5] to-[#0969E8] text-white shadow-[0_6px_16px_rgba(9,105,232,0.30)]',
  },
  {
    circle: 'bg-gradient-to-br from-[#59A5FF] to-[#267BE8] text-white shadow-[0_6px_16px_rgba(57,137,245,0.28)]',
  },
  {
    circle: 'bg-gradient-to-br from-[#7B61FF] to-[#4F46E5] text-white shadow-[0_6px_16px_rgba(99,102,241,0.28)]',
  },
  {
    circle: 'bg-gradient-to-br from-[#2CC68B] to-[#19A875] text-white shadow-[0_6px_16px_rgba(25,168,117,0.28)]',
  },
  {
    circle: 'bg-gradient-to-br from-[#0EA5E9] to-[#0D9488] text-white shadow-[0_6px_16px_rgba(13,148,136,0.28)]',
  },
] as const;

export const DashboardView: React.FC<DashboardViewProps> = ({
  groups,
  topics,
  progressMap,
  progress,
  totalSteps,
  nextUnfinished,
  fontScaleClass,
  onLaunchTopic,
  onSelectTopic,
  onOpenGstCourse,
  onOpenSandbox,
  onOpenShortcuts,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const remaining = Math.max(0, progress.total - progress.completed);
  const completedRatio = progress.total > 0 ? Math.round((progress.completed / progress.total) * 100) : 0;
  const remainingRatio = progress.total > 0 ? Math.round((remaining / progress.total) * 100) : 0;

  const mod2 = groups[0];
  const mod3 = groups[1];
  const mod4 = groups[2];
  const mod5 = groups[3];
  const stages = [
    {
      num: '01',
      title: 'Tally Prime with GST',
      sub: '7 Sessions · EN/मराठी',
      action: onOpenGstCourse,
    },
    {
      num: '02',
      title: 'Groups (5.3)',
      sub: 'Accounting Sub-Groups',
      action: () => mod2?.topics[0] && onSelectTopic(mod2.topics[0].id),
    },
    {
      num: '03',
      title: 'Ledgers (6.2)',
      sub: 'Ledger Creation',
      action: () => mod3?.topics[0] && onSelectTopic(mod3.topics[0].id),
    },
    {
      num: '04',
      title: 'Vouchers (7.3)',
      sub: 'Practical Voucher Cases',
      action: () => mod4?.topics[0] && onSelectTopic(mod4.topics[0].id),
    },
    {
      num: '05',
      title: 'Cost Centers',
      sub: 'Categories & Allocations',
      action: () => mod5?.topics[0] && onSelectTopic(mod5.topics[0].id),
    },
  ];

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

  const MODULE_BADGE_STYLES = [
    { box: 'bg-[#EEF2FF] text-[#4F46E5]', bar: 'bg-gradient-to-r from-[#818CF8] to-[#4F46E5]' },
    { box: 'bg-[#FEF3C7] text-[#B45309]', bar: 'bg-gradient-to-r from-[#FBBF24] to-[#D97706]' },
    { box: 'bg-[#E0F2FE] text-[#0284C7]', bar: 'bg-gradient-to-r from-[#38BDF8] to-[#0284C7]' },
    { box: 'bg-[#CCFBF1] text-[#0F766E]', bar: 'bg-gradient-to-r from-[#2DD4BF] to-[#0F766E]' },
  ];

  const handleStartLearning = () => {
    if (nextUnfinished) {
      onLaunchTopic(nextUnfinished.id);
    } else {
      onOpenSandbox();
    }
  };

  return (
    <div
      className={`max-w-[1160px] mx-auto px-4 sm:px-7 lg:px-9 py-4 sm:py-5 space-y-4 ${fontScaleClass}`}
    >
      {/* Top Page Title & Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 tp-enter">
        <h1 className="font-display text-[26px] sm:text-[28px] font-extrabold tracking-[-0.025em] text-[#0B2342] leading-tight">
          Dashboard
        </h1>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <SecondaryButton size="md" onClick={onOpenShortcuts}>
            <Play className="w-3.5 h-3.5 text-[#0969E8] fill-[#0969E8]" aria-hidden="true" />
            <span>Shortcuts</span>
          </SecondaryButton>
          <NavyButton size="md" onClick={onOpenSandbox}>
            <ExternalLink className="w-3.5 h-3.5 text-white" aria-hidden="true" />
            <span>Open Sandbox</span>
          </NavyButton>
        </div>
      </div>

      {/* Main Glassmorphism Hero Card with Blended Student Photography */}
      <section className="relative overflow-hidden rounded-[24px] tp-hero-surface tp-enter">
        {/* Blended Student Collaboration Photo on Right Half */}
        {!heroImgFailed && (
          <div
            aria-hidden="true"
            className="hidden md:block pointer-events-none absolute inset-y-0 right-0 w-[60%] lg:w-[58%] overflow-hidden"
          >
            <img
              src={heroStudentsPhoto}
              alt="Indian college students collaborating around a computer"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover object-[center_26%] tp-hero-photo-mask select-none"
            />
          </div>
        )}

        {/* Subtle golden-yellow corner curve accent matching Reference Image 2 */}
        <svg
          viewBox="0 0 220 70"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute bottom-0 right-0 w-[160px] h-[38px] opacity-90"
        >
          <path d="M10,70 C70,30 140,16 220,46 L220,70 Z" fill="#FFC83D" opacity="0.88" />
          <path d="M68,70 C120,46 175,42 220,58 L220,70 Z" fill="#0969E8" opacity="0.32" />
        </svg>

        {/* Left Foreground Editorial Copy & Start Learning Yellow Pill CTA */}
        <div className="relative z-10 px-6 sm:px-9 lg:px-10 py-6 sm:py-7 md:max-w-[56%] lg:max-w-[53%]">
          <p className="inline-block text-[11px] font-extrabold tracking-[0.09em] text-[#0969E8] uppercase bg-[#DCEBFF]/90 px-3 py-1 rounded-full mb-3">
            TallyPrime Lab · Guided Workspace
          </p>

          <h2
            className="font-display text-[30px] sm:text-[36px] lg:text-[40px] font-extrabold text-[#0B2342] leading-[1.08] tracking-[-0.03em]"
            style={{ textWrap: 'balance' }}
          >
            Accounting &amp; Tax Practice
          </h2>

          <p className="text-[14px] sm:text-[14.5px] font-medium text-[#4A617D] leading-relaxed mt-2.5 max-w-[460px]">
            Complete hands-on practical assignments across accounting groups, ledger creation,
            and voucher entries, or jump directly into the TallyPrime sandbox.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <AccentButton size="lg" onClick={handleStartLearning}>
              <span className="w-6 h-6 rounded-full bg-[#0B2342] flex items-center justify-center shrink-0">
                <Play className="w-3 h-3 text-[#FFC83D] fill-[#FFC83D] ml-0.5" aria-hidden="true" />
              </span>
              <span>{nextUnfinished ? 'Start Learning' : 'Open Sandbox'}</span>
              <ChevronRight className="w-4 h-4 -mr-1" strokeWidth={2.6} aria-hidden="true" />
            </AccentButton>
          </div>
        </div>
      </section>

      {/* Four Stages of Practice Pipeline Glass Card */}
      <GlassCard className="px-5 sm:px-7 py-4 tp-enter-delay-1">
        <div className="flex items-center gap-2.5 mb-3.5">
          <span className="w-7 h-7 rounded-[9px] bg-[#E8F2FF] text-[#0969E8] flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
          </span>
          <h3 className="font-display text-[15px] font-extrabold text-[#0B2342]">
            Five Stages of Practice
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 lg:gap-2">
          {stages.map((stage, idx) => {
            const style = STAGE_STYLES[idx] ?? STAGE_STYLES[0];
            const isLast = idx === stages.length - 1;
            return (
              <button
                key={stage.num}
                type="button"
                onClick={stage.action}
                className="group relative flex flex-col items-center text-center rounded-[14px] px-3 py-1.5 hover:bg-[#EDF4FF]/70 transition-colors cursor-pointer"
              >
                <div className="w-full flex items-center justify-center relative mb-2">
                  <span
                    className={`w-[40px] h-[40px] rounded-full font-display text-[13.5px] font-extrabold flex items-center justify-center tabular-nums transition-transform duration-200 group-hover:scale-105 z-10 ${style.circle}`}
                  >
                    {stage.num}
                  </span>
                  {!isLast && (
                    <div
                      aria-hidden="true"
                      className="hidden lg:flex items-center absolute left-[calc(50%+26px)] right-[calc(-50%+20px)] top-1/2 -translate-y-1/2 text-[#9EB7D8]"
                    >
                      <span className="flex-1 h-px bg-[#C7D9F2]" />
                      <ChevronRight className="w-3.5 h-3.5 -ml-1.5 shrink-0" />
                    </div>
                  )}
                </div>
                <span className="text-[13.5px] font-extrabold text-[#0B2342] group-hover:text-[#0969E8] transition-colors">
                  {stage.title}
                </span>
                <span className="text-[11.5px] font-medium text-[#687B96] mt-0.5 leading-snug">
                  {stage.sub}
                </span>
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* Four Individual Pastel Glass Statistics Cards */}
      <section
        aria-label="Overall progress metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 tp-enter-delay-2"
      >
        {/* Completed */}
        <div className="tp-stat-blue tp-glass-card-hover rounded-[20px] p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-full bg-gradient-to-br from-[#3989F5] to-[#0969E8] text-white flex items-center justify-center shrink-0 shadow-[0_6px_14px_rgba(9,105,232,0.28)]">
              <Check className="w-5 h-5" strokeWidth={2.8} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[12.5px] font-semibold text-[#3C5678]">Completed</p>
              <p className="font-display text-[26px] font-extrabold text-[#0B2342] tabular-nums leading-none mt-0.5">
                {progress.completed}
                <span className="text-[16px] font-semibold text-[#687B96]">
                  {' '}
                  / {progress.total}
                </span>
              </p>
            </div>
          </div>
          <ProgressTrack
            percent={completedRatio}
            trackClass="bg-[#CFE1FB]"
            fillClass="bg-gradient-to-r from-[#3989F5] to-[#0969E8]"
            ariaLabel="Completed lessons ratio"
          />
        </div>

        {/* Remaining */}
        <div className="tp-stat-green tp-glass-card-hover rounded-[20px] p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-full bg-[#D9F4E8] text-[#19A875] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" strokeWidth={2.3} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[12.5px] font-semibold text-[#356355]">Remaining</p>
              <p className="font-display text-[26px] font-extrabold text-[#0B2342] tabular-nums leading-none mt-0.5">
                {remaining}
              </p>
            </div>
          </div>
          <ProgressTrack
            percent={remainingRatio}
            trackClass="bg-[#CBEEDB]"
            fillClass="bg-gradient-to-r from-[#2EC78C] to-[#19A875]"
            ariaLabel="Remaining lessons ratio"
          />
        </div>

        {/* Interactive Steps */}
        <div className="tp-stat-indigo tp-glass-card-hover rounded-[20px] p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-full bg-[#E5E3FF] text-[#5B4CE6] flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" strokeWidth={2.3} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[12.5px] font-semibold text-[#4E4C80]">Interactive Steps</p>
              <p className="font-display text-[26px] font-extrabold text-[#0B2342] tabular-nums leading-none mt-0.5">
                {totalSteps}
              </p>
            </div>
          </div>
          <ProgressTrack
            percent={progress.total > 0 ? Math.max(18, progress.percent) : 0}
            trackClass="bg-[#DDD9FA]"
            fillClass="bg-gradient-to-r from-[#8B7BFF] to-[#5B4CE6]"
            ariaLabel="Interactive steps progress"
          />
        </div>

        {/* Completion */}
        <div className="tp-stat-cyan tp-glass-card-hover rounded-[20px] p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-full bg-[#D3F3F7] text-[#0D94A8] flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[12.5px] font-semibold text-[#2E626B]">Completion</p>
              <p className="font-display text-[26px] font-extrabold text-[#0B2342] tabular-nums leading-none mt-0.5">
                {progress.percent}%
              </p>
            </div>
          </div>
          <ProgressTrack
            percent={progress.percent}
            trackClass="bg-[#C5EDF2]"
            fillClass="bg-gradient-to-r from-[#22B8CF] to-[#0D94A8]"
            ariaLabel="Course completion percentage"
          />
        </div>
      </section>

      {/* Lower Existing Curriculum & Action Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.32fr_0.88fr] gap-5 items-start">
        {/* Left Column: Resume Next Lesson + Module Progress Breakdown */}
        <div className="space-y-4">
          {nextUnfinished ? (
            <GlassCard hoverable className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[12px] font-bold text-[#0969E8] mb-1">
                  {progress.completed === 0 ? 'Start First Lesson' : 'Up Next'}{' '}
                  <span className="text-[#687B96] font-medium">
                    · {nextUnfinished.steps.length} steps · {nextUnfinished.duration}
                  </span>
                </p>
                <h3 className="font-display text-[18px] font-extrabold text-[#0B2342] leading-snug truncate">
                  {nextUnfinished.title}
                </h3>
                <p className="text-[13px] font-medium text-[#687B96] mt-1 line-clamp-2">
                  {nextUnfinished.description}
                </p>
              </div>
              <PrimaryButton size="md" onClick={() => onLaunchTopic(nextUnfinished.id)}>
                <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                <span>{progress.completed === 0 ? 'Start Lesson' : 'Resume Lesson'}</span>
              </PrimaryButton>
            </GlassCard>
          ) : (
            <div className="tp-stat-green rounded-[22px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="w-5 h-5 text-[#19A875] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="font-display text-[16.5px] font-extrabold text-[#0B2342]">
                    All {topics.length} guided lessons completed
                  </h3>
                  <p className="text-[13px] font-medium text-[#426658] mt-0.5">
                    Practice freely in the Sandbox or replay any lesson from the sidebar.
                  </p>
                </div>
              </div>
              <NavyButton size="md" onClick={onOpenSandbox}>
                Open Sandbox
              </NavyButton>
            </div>
          )}

          {/* Module Progress Card */}
          <GlassCard className="overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E5EEF9] flex items-center justify-between">
              <h3 className="font-display text-[15px] font-extrabold text-[#0B2342]">
                Module Progress
              </h3>
              <span className="text-[12px] font-semibold text-[#687B96] tabular-nums">
                {groups.length + 1} modules
              </span>
            </div>
            <div className="divide-y divide-[#EAF1FB]">
              {/* Module 1: Tally Prime with GST (7 Sessions) */}
              <button
                type="button"
                onClick={onOpenGstCourse}
                className="w-full px-6 py-4 flex items-center gap-4 text-left hover:bg-[#F2F7FF]/80 transition-colors cursor-pointer group"
              >
                <span className="w-10 h-10 rounded-[13px] flex items-center justify-center font-mono text-[12.5px] font-bold shrink-0 bg-[#E6F0FF] text-[#0969E8]">
                  M1
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="text-[13.5px] font-bold text-[#0B2342] group-hover:text-[#0969E8] transition-colors truncate">
                      Tally Prime with GST
                    </span>
                    <span className="text-[12px] font-mono font-semibold text-[#687B96] tabular-nums shrink-0">
                      7 sessions
                    </span>
                  </div>
                  <p className="text-[12px] text-[#687B96] truncate">
                    12 bilingual English/Marathi notes, quizzes &amp; studio
                  </p>
                </div>
                <ArrowRight
                  className="w-4 h-4 text-[#89A1BE] group-hover:text-[#0969E8] shrink-0 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>

              {groups.map((group, idx) => {
                const doneCount = group.topics.filter((t) => Boolean(progressMap[t.id])).length;
                const total = group.topics.length;
                const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
                const firstPending =
                  group.topics.find((t) => !progressMap[t.id]) ?? group.topics[0];
                return (
                  <button
                    key={group.moduleName}
                    type="button"
                    onClick={() => firstPending && onSelectTopic(firstPending.id)}
                    className="w-full px-6 py-4 flex items-center gap-4 text-left hover:bg-[#F2F7FF]/80 transition-colors cursor-pointer group"
                  >
                    <span
                      className={`w-10 h-10 rounded-[13px] flex items-center justify-center font-mono text-[12.5px] font-bold shrink-0 ${
                        MODULE_BADGE_STYLES[idx % MODULE_BADGE_STYLES.length].box
                      }`}
                    >
                      M{idx + 2}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[13.5px] font-bold text-[#0B2342] group-hover:text-[#0969E8] transition-colors truncate">
                          {getModuleShortTitle(group.moduleName, idx)}
                        </span>
                        <span className="text-[12px] font-mono font-semibold text-[#687B96] tabular-nums shrink-0">
                          {doneCount}/{total}
                        </span>
                      </div>
                      <ProgressTrack
                        percent={pct}
                        fillClass={MODULE_BADGE_STYLES[idx % MODULE_BADGE_STYLES.length].bar}
                        ariaLabel={`${group.moduleName} progress`}
                      />
                    </div>
                    <ArrowRight
                      className="w-4 h-4 text-[#89A1BE] group-hover:text-[#0969E8] shrink-0 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </GlassCard>
        </div>

        {/* Right Column: Practice Sandbox + Shortcuts */}
        <div className="space-y-4">

          <button
            type="button"
            onClick={onOpenSandbox}
            className="w-full rounded-[22px] bg-gradient-to-br from-[#103059] via-[#0B2342] to-[#071A33] text-white p-5 sm:p-6 text-left tp-glass-card-hover cursor-pointer group shadow-[0_12px_28px_rgba(11,35,66,0.22)] border border-white/10"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="w-10 h-10 rounded-[13px] bg-white/10 flex items-center justify-center">
                <SlidersHorizontal className="w-5 h-5 text-[#75B5FF]" aria-hidden="true" />
              </span>
              <ArrowRight
                className="w-4 h-4 text-[#9BB7D9] group-hover:text-white group-hover:translate-x-0.5 transition-all"
                aria-hidden="true"
              />
            </div>
            <h3 className="font-display text-[16.5px] font-extrabold text-white">
              Practice Sandbox
            </h3>
            <p className="text-[12.5px] text-[#B8CDE6] leading-relaxed mt-1">
              Explore enabled TallyPrime menus, F11/F12 settings, Bill-wise details, Masters,
              and Vouchers freely.
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenShortcuts}
            className="w-full tp-glass-panel tp-glass-card-hover rounded-[22px] p-5 text-left cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-2.5">
              <span className="w-10 h-10 rounded-[13px] bg-[#E8F2FF] flex items-center justify-center">
                <Keyboard className="w-5 h-5 text-[#0969E8]" aria-hidden="true" />
              </span>
              <kbd className="font-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white border border-[#DCE7F7] text-[#0B2342]">
                F1
              </kbd>
            </div>
            <h3 className="font-display text-[15.5px] font-extrabold text-[#0B2342] group-hover:text-[#0969E8] transition-colors">
              Keyboard Shortcuts
            </h3>
            <p className="text-[12.5px] font-medium text-[#687B96] leading-relaxed mt-1">
              Browse quick navigation keys and TallyPrime simulation bindings for faster
              practice.
            </p>
          </button>
        </div>
      </div>
    </div>
  );
};
