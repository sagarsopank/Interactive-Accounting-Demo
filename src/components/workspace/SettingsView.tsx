import React, { useState } from 'react';
import { Info, LogOut, RotateCcw, User } from 'lucide-react';
import type { AuthUser } from '../../types/demo';
import learnerAvatar from '../../assets/images/learner_avatar_photo_1797737539852.jpg';
import { GlassCard, SecondaryButton } from '../ui/DesignSystem';

export type TextScaleOption = 'sm' | 'md' | 'lg';

interface SettingsViewProps {
  user: AuthUser;
  textScale: TextScaleOption;
  defaultCollapsed: boolean;
  progress: {
    completed: number;
    total: number;
    percent: number;
  };
  moduleCount: number;
  totalSteps: number;
  onTextScaleChange: (scale: TextScaleOption) => void;
  onDefaultCollapsedChange: (collapsed: boolean) => void;
  onRequestReset: () => void;
  onOpenAbout: () => void;
  onLogout: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  user,
  textScale,
  defaultCollapsed,
  progress,
  moduleCount,
  totalSteps,
  onTextScaleChange,
  onDefaultCollapsedChange,
  onRequestReset,
  onOpenAbout,
  onLogout,
}) => {
  const [avatarFailed, setAvatarFailed] = useState(false);

  const scaleOptions: { id: TextScaleOption; label: string; sample: string }[] = [
    { id: 'sm', label: 'A-', sample: 'Compact' },
    { id: 'md', label: 'A', sample: 'Default' },
    { id: 'lg', label: 'A+', sample: 'Comfortable' },
  ];

  return (
    <div className="max-w-[840px] mx-auto px-4 sm:px-7 lg:px-9 py-6 space-y-5">
      <div className="tp-enter">
        <h1 className="font-display text-[26px] sm:text-[30px] font-extrabold tracking-[-0.025em] text-[#0B2342]">
          Settings
        </h1>
        <p className="text-[14px] font-medium text-[#687B96] mt-1">
          Manage your reading size, workspace layout, profile, and saved training progress.
        </p>
      </div>

      {/* Display & Layout Preferences */}
      <GlassCard className="divide-y divide-[#EAF1FB] tp-enter-delay-1">
        <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-[14.5px] font-bold text-[#0B2342]">Reading Text Size</h2>
            <p className="text-[12.5px] font-medium text-[#687B96] mt-0.5">
              Synced with the A- / A / A+ toggle in the top bar.
            </p>
          </div>
          <div
            role="group"
            aria-label="Reading text size"
            className="inline-flex items-center p-1 rounded-full border border-[#DCE7F7] bg-[#EFF5FF] shrink-0"
          >
            {scaleOptions.map((opt) => {
              const active = textScale === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onTextScaleChange(opt.id)}
                  aria-pressed={active}
                  className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0B2342] text-white shadow-xs'
                      : 'text-[#3C5678] hover:text-[#0B2342]'
                  }`}
                >
                  {opt.label} · {opt.sample}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-[14.5px] font-bold text-[#0B2342]">Default Sidebar State</h2>
            <p className="text-[12.5px] font-medium text-[#687B96] mt-0.5">
              Choose whether the left module sidebar starts expanded or collapsed.
            </p>
          </div>
          <div
            role="group"
            aria-label="Default sidebar state"
            className="inline-flex items-center p-1 rounded-full border border-[#DCE7F7] bg-[#EFF5FF] shrink-0"
          >
            <button
              type="button"
              onClick={() => onDefaultCollapsedChange(false)}
              aria-pressed={!defaultCollapsed}
              className={`px-4 py-1.5 rounded-full text-[12.5px] font-bold transition-all cursor-pointer ${
                !defaultCollapsed
                  ? 'bg-[#0B2342] text-white shadow-xs'
                  : 'text-[#3C5678] hover:text-[#0B2342]'
              }`}
            >
              Expanded
            </button>
            <button
              type="button"
              onClick={() => onDefaultCollapsedChange(true)}
              aria-pressed={defaultCollapsed}
              className={`px-4 py-1.5 rounded-full text-[12.5px] font-bold transition-all cursor-pointer ${
                defaultCollapsed
                  ? 'bg-[#0B2342] text-white shadow-xs'
                  : 'text-[#3C5678] hover:text-[#0B2342]'
              }`}
            >
              Collapsed
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Account Profile */}
      <GlassCard className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 tp-enter-delay-1">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-12 h-12 rounded-full p-[2px] bg-white shadow-[0_6px_16px_rgba(11,35,66,0.12)] shrink-0 overflow-hidden">
            {!avatarFailed ? (
              <img
                src={learnerAvatar}
                alt={user.isGuest ? 'Guest learner avatar' : user.name}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-[#E8F2FF] text-[#0969E8] flex items-center justify-center">
                <User className="w-5 h-5" aria-hidden="true" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <h2 className="text-[15.5px] font-extrabold text-[#0B2342] truncate">
              {user.isGuest ? 'Guest Learner' : user.name}
            </h2>
            <p className="text-[12.5px] font-medium text-[#687B96] truncate">
              {user.isGuest
                ? 'Guest session · Progress clears on sign out'
                : `${user.email} · Saved locally on this browser`}
            </p>
          </div>
        </div>
        <SecondaryButton size="md" onClick={onLogout}>
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Sign Out</span>
        </SecondaryButton>
      </GlassCard>

      {/* Training Data & About */}
      <GlassCard className="divide-y divide-[#EAF1FB] tp-enter-delay-2">
        <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-[14.5px] font-bold text-[#0B2342]">Lesson Progress</h2>
            <p className="text-[12.5px] font-medium text-[#687B96] mt-0.5 tabular-nums">
              {progress.completed} of {progress.total} completed ({progress.percent}%)
            </p>
          </div>
          <button
            type="button"
            disabled={progress.completed === 0}
            onClick={onRequestReset}
            className="h-[38px] px-5 rounded-full border border-[#F2CECA] bg-white/90 hover:bg-[#FEF2F2] text-[#C42B1C] disabled:opacity-45 disabled:hover:bg-white/90 disabled:cursor-default text-[13px] font-semibold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-all whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reset Progress…</span>
          </button>
        </div>

        <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-[14.5px] font-bold text-[#0B2342]">About TallyPrime Lab</h2>
            <p className="text-[12.5px] font-medium text-[#687B96] mt-0.5 tabular-nums">
              {moduleCount} modules · {progress.total} guided lessons · {totalSteps} interactive
              steps
            </p>
          </div>
          <SecondaryButton size="md" onClick={onOpenAbout}>
            <Info className="w-4 h-4 text-[#0969E8]" aria-hidden="true" />
            <span>View Details</span>
          </SecondaryButton>
        </div>
      </GlassCard>
    </div>
  );
};
