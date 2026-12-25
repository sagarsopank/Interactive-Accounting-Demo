import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Globe,
  Menu,
  PanelLeftOpen,
} from 'lucide-react';
import { COURSE_METADATA } from '../../data/topicsData';
import type { FontScaleKey } from '../../utils/viewerState';

interface CourseHeaderProps {
  sessionNumber: string;
  subItemTitle: string;
  fontScale: FontScaleKey;
  selectedLanguage: string;
  isDesktopSidebarOpen: boolean;
  onOpenDesktopSidebar: () => void;
  onToggleMobileSidebar: () => void;
  onStepFontScale: (delta: -1 | 1) => void;
  onResetFontScale: () => void;
  onSelectLanguage: (code: string) => void;
}

export function CourseHeader({
  sessionNumber,
  subItemTitle,
  fontScale,
  selectedLanguage,
  isDesktopSidebarOpen,
  onOpenDesktopSidebar,
  onToggleMobileSidebar,
  onStepFontScale,
  onResetFontScale,
  onSelectLanguage,
}: CourseHeaderProps) {
  const [langOpen, setLangOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!langOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [langOpen]);

  const activeLangObj =
    COURSE_METADATA.availableLanguages.find((l) => l.code === selectedLanguage) ??
    COURSE_METADATA.availableLanguages[0];

  const cleanTitle = subItemTitle.replace(/\s*\([^)]+\)\s*$/, '').trim();

  return (
    <header className="no-print h-14 shrink-0 bg-white text-[#0A2242] border-b border-slate-200/90 px-3 sm:px-6 flex items-center justify-between gap-3">
      {/* Left: Drawer Toggle / Reopen + Breadcrumb */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          className="lg:hidden w-9 h-9 rounded-lg border border-slate-200 bg-[#F8FAFC] hover:bg-slate-100 flex items-center justify-center text-[#0A2242] shrink-0 cursor-pointer"
          aria-label="Open course menu"
        >
          <Menu className="w-4 h-4" />
        </button>

        {!isDesktopSidebarOpen && (
          <button
            type="button"
            onClick={onOpenDesktopSidebar}
            className="hidden lg:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-slate-200 bg-[#F8FAFC] hover:bg-slate-100 text-xs font-semibold text-[#0A2242] shrink-0 cursor-pointer"
          >
            <PanelLeftOpen className="w-3.5 h-3.5" />
            <span>Course</span>
          </button>
        )}

        <div className="flex items-center gap-2 min-w-0 text-xs sm:text-sm">
          <span className="font-display font-bold text-[#0A2242] whitespace-nowrap">
            {sessionNumber}
          </span>
          <span className="text-slate-300 font-medium">/</span>
          <span className="text-slate-600 truncate font-medium">{cleanTitle}</span>
        </div>
      </div>

      {/* Right: A-/A/A+ Text Scale + Language Dropdown */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <div
          className="inline-flex items-center bg-[#F8FAFC] border border-slate-200 rounded-lg p-0.5"
          role="group"
          aria-label="Reading text size"
        >
          <button
            type="button"
            onClick={() => onStepFontScale(-1)}
            disabled={fontScale === 'sm'}
            className={`px-2 py-1 rounded-md text-xs font-bold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              fontScale === 'sm' ? 'bg-[#0A2242] text-white' : 'text-[#0A2242] hover:bg-slate-200/60'
            }`}
            title="Decrease text size"
          >
            A-
          </button>
          <button
            type="button"
            onClick={onResetFontScale}
            className={`px-2.5 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
              fontScale === 'md' ? 'bg-[#0A2242] text-white' : 'text-[#0A2242] hover:bg-slate-200/60'
            }`}
            title="Default text size"
          >
            A
          </button>
          <button
            type="button"
            onClick={() => onStepFontScale(1)}
            disabled={fontScale === 'xl'}
            className={`px-2 py-1 rounded-md text-xs font-bold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              fontScale === 'lg' || fontScale === 'xl'
                ? 'bg-[#0A2242] text-white'
                : 'text-[#0A2242] hover:bg-slate-200/60'
            }`}
            title="Increase text size"
          >
            A+
          </button>
        </div>

        <span className="h-5 w-px bg-slate-200 hidden sm:block" aria-hidden="true" />

        {/* Language Dropdown */}
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setLangOpen((o) => !o)}
            className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-medium text-[#0A2242] transition cursor-pointer"
            aria-expanded={langOpen}
            aria-haspopup="menu"
          >
            <Globe className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <span>{activeLangObj.nativeLabel}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          </button>

          {langOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-1.5 w-44 rounded-lg bg-white border border-slate-200 shadow-lg py-1 z-30"
            >
              {COURSE_METADATA.availableLanguages.map((lang) => {
                const isActive = lang.code === selectedLanguage;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onSelectLanguage(lang.code);
                      setLangOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition cursor-pointer ${
                      isActive
                        ? 'bg-[#EBF3FF] text-[#0057FF] font-semibold'
                        : 'text-[#0A2242] hover:bg-slate-50'
                    }`}
                  >
                    <span>
                      {lang.code === 'mr' ? 'Marathi (मराठी)' : lang.label}
                    </span>
                    {isActive && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
