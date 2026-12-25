import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  Globe,
  GraduationCap,
  LogOut,
  Maximize2,
  Menu,
  Minimize2,
  Presentation,
  RotateCcw,
  User,
} from 'lucide-react';
import { COURSE_METADATA } from '../../data/topicsData';
import type { AuthUser } from '../../types/demo';
import type { QuizHeaderMode } from '../modules/MacQuizShell';
import type { TextScaleOption } from './SettingsView';
import learnerAvatar from '../../assets/images/learner_avatar_photo_1797737539852.jpg';

interface WorkspaceHeaderProps {
  breadcrumbParent: string;
  breadcrumbCurrent: string;
  user: AuthUser;
  textScale: TextScaleOption;
  canResetProgress: boolean;
  isFullscreen: boolean;
  showQuizModeSwitch?: boolean;
  quizMode?: QuizHeaderMode;
  onSelectQuizMode?: (mode: QuizHeaderMode) => void;
  showLanguageSwitch?: boolean;
  selectedLanguage?: string;
  showSlideShow?: boolean;
  onSelectLanguage?: (code: string) => void;
  onStartSlideshow?: () => void;
  onToggleSidebar: () => void;
  onTextScaleChange: (scale: TextScaleOption) => void;
  onRequestReset: () => void;
  onToggleFullscreen: () => void;
  onOpenSettings: () => void;
  onLogout: () => void;
}

export const WorkspaceHeader: React.FC<WorkspaceHeaderProps> = ({
  breadcrumbParent,
  breadcrumbCurrent,
  user,
  textScale,
  canResetProgress,
  isFullscreen,
  showQuizModeSwitch = false,
  quizMode = 'practice',
  onSelectQuizMode,
  showLanguageSwitch = false,
  selectedLanguage = 'en',
  showSlideShow = false,
  onSelectLanguage,
  onStartSlideshow,
  onToggleSidebar,
  onTextScaleChange,
  onRequestReset,
  onToggleFullscreen,
  onOpenSettings,
  onLogout,
}) => {
  const [accountOpen, setAccountOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!accountOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAccountOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [accountOpen]);

  return (
    <header className="h-[54px] tp-glass-header px-3 sm:px-4 flex items-center justify-between gap-2 shrink-0 z-20 select-none overflow-x-auto fluent-scroll">
      {/* Left: Compact Sidebar Toggle + Breadcrumb */}
      <div className="flex items-center gap-2 min-w-0 shrink-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          title="Toggle sidebar (Ctrl+B)"
          aria-label="Toggle navigation sidebar"
          className="w-[30px] h-[30px] rounded-[9px] bg-white/85 hover:bg-white border border-white/95 shadow-[0_3px_10px_rgba(11,35,66,0.06)] flex items-center justify-center text-[#0B2342] cursor-pointer transition-all duration-150 active:scale-[0.96] shrink-0"
        >
          <Menu className="w-[15px] h-[15px]" strokeWidth={2.2} aria-hidden="true" />
        </button>

        <div className="flex items-center gap-1.5 min-w-0 text-[13px]">
          <span className="font-display font-extrabold text-[#0B2342] whitespace-nowrap">
            {breadcrumbParent}
          </span>
          <span className="h-3.5 w-px bg-[#CBD8EC] shrink-0" aria-hidden="true" />
          <span className="text-[12px] font-medium text-[#687B96] truncate max-w-[110px] sm:max-w-[155px] lg:max-w-[210px]">
            {breadcrumbCurrent}
          </span>
        </div>
      </div>

      {/* Right: Quiz Mode Toggle + Language Switch + Slide Show + A-/A/A+ + Profile + Fullscreen */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Practice Mode / Test Mode Toggle (beside Language switch for all quizzes) */}
        {showQuizModeSwitch && onSelectQuizMode && (
          <div
            className="inline-flex items-center p-0.5 rounded-full bg-white/85 border border-white/95 shadow-[0_3px_10px_rgba(11,35,66,0.06)] shrink-0"
            role="tablist"
            aria-label="Quiz mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={quizMode === 'practice'}
              onClick={() => onSelectQuizMode('practice')}
              className={`inline-flex items-center gap-1 h-[25px] px-2 rounded-full text-[10.5px] font-bold transition-all duration-150 cursor-pointer whitespace-nowrap ${
                quizMode === 'practice'
                  ? 'bg-[#0969E8] text-white shadow-xs'
                  : 'text-[#102A4C] hover:bg-[#EDF4FE]'
              }`}
            >
              <BookOpen className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>Practice Mode</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={quizMode === 'test'}
              onClick={() => onSelectQuizMode('test')}
              className={`inline-flex items-center gap-1 h-[25px] px-2 rounded-full text-[10.5px] font-bold transition-all duration-150 cursor-pointer whitespace-nowrap ${
                quizMode === 'test'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-[#102A4C] hover:bg-[#FEF3C7]/70'
              }`}
            >
              <ClipboardCheck className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>Test Mode</span>
            </button>
          </div>
        )}

        {/* Language Toggle (in header for Study Notes & Quizzes) */}
        {showLanguageSwitch && onSelectLanguage && (
          <div
            className="inline-flex items-center p-0.5 rounded-full bg-white/85 border border-white/95 shadow-[0_3px_10px_rgba(11,35,66,0.06)] shrink-0"
            role="group"
            aria-label="Lesson language"
          >
            <Globe
              className="w-3 h-3 text-[#687B96] ml-1.5 mr-0.5 shrink-0 hidden md:block"
              aria-hidden="true"
            />
            {COURSE_METADATA.availableLanguages.map((lang) => {
              const isActive = lang.code === selectedLanguage;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onSelectLanguage(lang.code)}
                  className={`h-[25px] px-2 rounded-full text-[10.5px] font-bold transition-all duration-150 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#0B2342] text-white shadow-xs'
                      : 'text-[#102A4C] hover:bg-[#EDF4FE]'
                  }`}
                >
                  {lang.code === 'en' ? 'EN' : lang.nativeLabel}
                </button>
              );
            })}
          </div>
        )}

        {/* Slide Show button (in header for Study Notes decks) */}
        {showSlideShow && onStartSlideshow && (
          <button
            type="button"
            onClick={onStartSlideshow}
            title="Start Slide Show (F)"
            className="inline-flex items-center gap-1 h-[30px] px-2.5 rounded-full bg-[#0969E8] hover:bg-[#0758c4] text-white text-[11px] font-bold shadow-[0_3px_10px_rgba(9,105,232,0.24)] transition-all duration-150 active:scale-[0.97] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Presentation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Slide Show</span>
          </button>
        )}

        {/* Compact Segmented Text Size Control */}
        <div
          role="group"
          aria-label="Text size"
          className="hidden sm:inline-flex items-center p-0.5 rounded-full bg-white/85 border border-white/95 shadow-[0_3px_10px_rgba(11,35,66,0.06)] shrink-0"
        >
          {(
            [
              { id: 'sm', label: 'A-', title: 'Smaller text' },
              { id: 'md', label: 'A', title: 'Default text size' },
              { id: 'lg', label: 'A+', title: 'Larger text' },
            ] as const
          ).map((item) => {
            const active = textScale === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={item.title}
                aria-label={item.title}
                aria-pressed={active}
                onClick={() => onTextScaleChange(item.id)}
                className={`h-[25px] min-w-[27px] px-1.5 rounded-full text-[10.5px] font-bold transition-all duration-150 cursor-pointer ${
                  active
                    ? 'bg-[#0B2342] text-white shadow-xs'
                    : 'text-[#102A4C] hover:bg-[#EDF4FE]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Account Menu + Compact Avatar */}
        <div className="relative flex items-center gap-1 shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setAccountOpen((prev) => !prev)}
            aria-expanded={accountOpen}
            className="h-[30px] px-2 rounded-full bg-white/85 hover:bg-white border border-white/95 shadow-[0_3px_10px_rgba(11,35,66,0.06)] flex items-center gap-1.5 text-[11px] font-semibold text-[#0B2342] cursor-pointer transition-all duration-150 whitespace-nowrap"
          >
            <GraduationCap
              className="w-3.5 h-3.5 text-[#0B2342] shrink-0"
              strokeWidth={2.1}
              aria-hidden="true"
            />
            <span className="max-w-[90px] truncate hidden lg:inline">
              {user.isGuest ? 'Guest' : user.name}
            </span>
            <ChevronDown className="w-3 h-3 text-[#687B96] shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setAccountOpen((prev) => !prev)}
            aria-label="Open profile menu"
            className="w-[30px] h-[30px] rounded-full p-[1.5px] bg-white shadow-[0_3px_10px_rgba(11,35,66,0.12)] cursor-pointer shrink-0 overflow-hidden"
          >
            {!avatarFailed ? (
              <img
                src={learnerAvatar}
                alt={user.isGuest ? 'Guest learner avatar' : user.name}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <span className="w-full h-full rounded-full bg-[#E5F0FF] text-[#0969E8] flex items-center justify-center">
                <User className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            )}
          </button>

          {accountOpen && (
            <div
              role="menu"
              className="fluent-flyout absolute right-0 top-[38px] min-w-[220px] p-1.5 rounded-[16px] bg-white/95 backdrop-blur-xl border border-white shadow-[0_18px_38px_rgba(11,35,66,0.14)] z-50"
            >
              <div className="px-3 py-2 border-b border-[#EAF1FB] mb-1">
                <div className="text-[13px] font-bold text-[#0B2342] truncate">
                  {user.isGuest ? 'Guest Learner' : user.name}
                </div>
                <div className="text-[11px] text-[#687B96] truncate">
                  {user.isGuest ? 'Session progress only' : user.email}
                </div>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setAccountOpen(false);
                  onOpenSettings();
                }}
                className="w-full px-3 py-2 rounded-[10px] text-left text-[12.5px] font-medium text-[#102A4C] hover:bg-[#EFF5FF] cursor-pointer transition-colors"
              >
                Workspace Settings
              </button>
              <button
                type="button"
                role="menuitem"
                disabled={!canResetProgress}
                onClick={() => {
                  setAccountOpen(false);
                  onRequestReset();
                }}
                className="w-full px-3 py-2 rounded-[10px] flex items-center gap-2 text-left text-[12.5px] font-medium text-[#102A4C] hover:bg-[#EFF5FF] disabled:text-[#98A8B8] disabled:hover:bg-transparent disabled:cursor-default cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Progress…</span>
              </button>
              <div className="my-1 border-t border-[#EAF1FB]" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setAccountOpen(false);
                  onLogout();
                }}
                className="w-full px-3 py-2 rounded-[10px] flex items-center gap-2 text-left text-[12.5px] font-semibold text-[#C42B1C] hover:bg-[#FEF2F2] cursor-pointer transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleFullscreen}
          title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          className="hidden sm:flex w-[30px] h-[30px] rounded-full bg-white/85 hover:bg-white border border-white/95 shadow-[0_3px_10px_rgba(11,35,66,0.06)] items-center justify-center text-[#354C63] hover:text-[#0B2342] cursor-pointer transition-all duration-150 shrink-0"
        >
          {isFullscreen ? (
            <Minimize2 className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
};
