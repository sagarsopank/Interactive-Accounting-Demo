import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Layers,
  LogOut,
  Maximize2,
  Minimize2,
  RotateCcw,
  Search,
  User,
  X,
} from 'lucide-react';
import type { AuthUser } from '../../types/demo';

export type WorkspaceViewMode = 'table' | 'grid';

interface AppMenuBarProps {
  user: AuthUser;
  searchQuery: string;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  sidebarVisible: boolean;
  inspectorVisible: boolean;
  viewMode: WorkspaceViewMode;
  canResetProgress: boolean;
  isFullscreen: boolean;
  onSearchChange: (q: string) => void;
  onLaunchNext: () => void;
  onOpenSandbox: () => void;
  onRequestReset: () => void;
  onToggleSidebar: () => void;
  onToggleInspector: () => void;
  onViewModeChange: (mode: WorkspaceViewMode) => void;
  onOpenShortcuts: () => void;
  onOpenAbout: () => void;
  onToggleFullscreen: () => void;
  onLogout: () => void;
}

type OpenMenu = 'file' | 'view' | 'help' | 'account' | null;

export const AppMenuBar: React.FC<AppMenuBarProps> = ({
  user,
  searchQuery,
  searchInputRef,
  sidebarVisible,
  inspectorVisible,
  viewMode,
  canResetProgress,
  isFullscreen,
  onSearchChange,
  onLaunchNext,
  onOpenSandbox,
  onRequestReset,
  onToggleSidebar,
  onToggleInspector,
  onViewModeChange,
  onOpenShortcuts,
  onOpenAbout,
  onToggleFullscreen,
  onLogout,
}) => {
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!openMenu) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
      }
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu]);

  const menuItemCls =
    'w-[calc(100%-8px)] mx-1 px-2.5 py-1.5 rounded-[4px] flex items-center justify-between gap-4 text-left text-[12.5px] text-[#1a1a1a] hover:bg-black/[0.05] cursor-pointer disabled:text-[#9e9e9e] disabled:hover:bg-transparent disabled:cursor-default';

  const triggerMenu = (id: Exclude<OpenMenu, null>) => {
    setOpenMenu((prev) => (prev === id ? null : id));
  };

  return (
    <header
      ref={barRef}
      className="h-[38px] bg-[#f3f3f3] border-b border-[#e5e5e5] px-2.5 flex items-center justify-between gap-2 shrink-0 select-none z-30"
    >
      {/* Left: App Icon + Title + Native Desktop Menus */}
      <div className="flex items-center gap-1 min-w-0">
        <div className="flex items-center gap-2 pr-2.5 mr-1 border-r border-[#dcdcdc] shrink-0">
          <div className="w-[20px] h-[20px] rounded-[4px] bg-[#0067c0] flex items-center justify-center shrink-0">
            <Layers className="w-3 h-3 text-white" aria-hidden="true" />
          </div>
          <span className="text-[12.5px] font-semibold text-[#1a1a1a] whitespace-nowrap">
            TallyPrime Demo
          </span>
        </div>

        {/* File Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => triggerMenu('file')}
            onMouseEnter={() => openMenu && openMenu !== 'account' && setOpenMenu('file')}
            aria-expanded={openMenu === 'file'}
            className={`h-[26px] px-2 rounded-[4px] text-[12.5px] text-[#1a1a1a] cursor-pointer transition-colors ${
              openMenu === 'file' ? 'bg-black/[0.07]' : 'hover:bg-black/[0.045]'
            }`}
          >
            File
          </button>
          {openMenu === 'file' && (
            <div
              role="menu"
              className="absolute left-0 top-[30px] min-w-[228px] py-1 rounded-[6px] bg-[#fbfbfb] border border-[#d6d6d6] fluent-flyout z-50"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpenMenu(null);
                  onLaunchNext();
                }}
                className={menuItemCls}
              >
                <span className="pl-5">Launch Next Lesson</span>
                <span className="text-[11px] font-mono text-[#6e6e6e]">Enter</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpenMenu(null);
                  onOpenSandbox();
                }}
                className={menuItemCls}
              >
                <span className="pl-5">Open Free Practice Sandbox</span>
              </button>
              <button
                type="button"
                role="menuitem"
                disabled={!canResetProgress}
                onClick={() => {
                  setOpenMenu(null);
                  onRequestReset();
                }}
                className={menuItemCls}
              >
                <span className="flex items-center gap-2">
                  <RotateCcw className="w-3.5 h-3.5 text-[#5c5c5c]" aria-hidden="true" />
                  <span>Reset Progress…</span>
                </span>
              </button>
              <div className="my-1 border-t border-[#e5e5e5]" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpenMenu(null);
                  onLogout();
                }}
                className={menuItemCls}
              >
                <span className="flex items-center gap-2">
                  <LogOut className="w-3.5 h-3.5 text-[#5c5c5c]" aria-hidden="true" />
                  <span>Sign Out</span>
                </span>
              </button>
            </div>
          )}
        </div>

        {/* View Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => triggerMenu('view')}
            onMouseEnter={() => openMenu && openMenu !== 'account' && setOpenMenu('view')}
            aria-expanded={openMenu === 'view'}
            className={`h-[26px] px-2 rounded-[4px] text-[12.5px] text-[#1a1a1a] cursor-pointer transition-colors ${
              openMenu === 'view' ? 'bg-black/[0.07]' : 'hover:bg-black/[0.045]'
            }`}
          >
            View
          </button>
          {openMenu === 'view' && (
            <div
              role="menu"
              className="absolute left-0 top-[30px] min-w-[228px] py-1 rounded-[6px] bg-[#fbfbfb] border border-[#d6d6d6] fluent-flyout z-50"
            >
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={sidebarVisible}
                onClick={() => {
                  setOpenMenu(null);
                  onToggleSidebar();
                }}
                className={menuItemCls}
              >
                <span className="flex items-center gap-2">
                  <span className="w-3.5 flex items-center justify-center">
                    {sidebarVisible && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                  </span>
                  <span>Navigation Pane</span>
                </span>
                <span className="text-[11px] font-mono text-[#6e6e6e]">Ctrl+B</span>
              </button>
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={inspectorVisible}
                onClick={() => {
                  setOpenMenu(null);
                  onToggleInspector();
                }}
                className={menuItemCls}
              >
                <span className="flex items-center gap-2">
                  <span className="w-3.5 flex items-center justify-center">
                    {inspectorVisible && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                  </span>
                  <span>Details Pane</span>
                </span>
                <span className="text-[11px] font-mono text-[#6e6e6e]">Ctrl+I</span>
              </button>
              <div className="my-1 border-t border-[#e5e5e5]" />
              <button
                type="button"
                role="menuitemradio"
                aria-checked={viewMode === 'table'}
                onClick={() => {
                  setOpenMenu(null);
                  onViewModeChange('table');
                }}
                className={menuItemCls}
              >
                <span className="flex items-center gap-2">
                  <span className="w-3.5 flex items-center justify-center">
                    {viewMode === 'table' && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                  </span>
                  <span>Table View</span>
                </span>
              </button>
              <button
                type="button"
                role="menuitemradio"
                aria-checked={viewMode === 'grid'}
                onClick={() => {
                  setOpenMenu(null);
                  onViewModeChange('grid');
                }}
                className={menuItemCls}
              >
                <span className="flex items-center gap-2">
                  <span className="w-3.5 flex items-center justify-center">
                    {viewMode === 'grid' && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                  </span>
                  <span>Compact Grid View</span>
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Help Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => triggerMenu('help')}
            onMouseEnter={() => openMenu && openMenu !== 'account' && setOpenMenu('help')}
            aria-expanded={openMenu === 'help'}
            className={`h-[26px] px-2 rounded-[4px] text-[12.5px] text-[#1a1a1a] cursor-pointer transition-colors ${
              openMenu === 'help' ? 'bg-black/[0.07]' : 'hover:bg-black/[0.045]'
            }`}
          >
            Help
          </button>
          {openMenu === 'help' && (
            <div
              role="menu"
              className="absolute left-0 top-[30px] min-w-[220px] py-1 rounded-[6px] bg-[#fbfbfb] border border-[#d6d6d6] fluent-flyout z-50"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpenMenu(null);
                  onOpenShortcuts();
                }}
                className={menuItemCls}
              >
                <span>Keyboard Shortcuts</span>
                <span className="text-[11px] font-mono text-[#6e6e6e]">F1</span>
              </button>
              <div className="my-1 border-t border-[#e5e5e5]" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpenMenu(null);
                  onOpenAbout();
                }}
                className={menuItemCls}
              >
                <span>About</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Center: Compact Fluent Search Input (Ctrl+K) */}
      <div className="hidden sm:flex flex-1 max-w-[340px] relative mx-2">
        <Search
          className="w-3.5 h-3.5 text-[#6e6e6e] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          ref={searchInputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search lessons or shortcuts (Ctrl+K)"
          aria-label="Search lessons or shortcuts"
          className="fluent-input w-full h-[26px] pl-8 pr-7 rounded-[4px] text-[12px] text-[#1a1a1a] placeholder:text-[#6e6e6e] select-text"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-1 top-1/2 -translate-y-1/2 p-0.5 rounded-[3px] text-[#6e6e6e] hover:bg-black/[0.06] cursor-pointer"
          >
            <X className="w-3 h-3" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Right: Account Dropdown + Fullscreen Toggle */}
      <div className="flex items-center gap-1 shrink-0">
        <div className="relative">
          <button
            type="button"
            onClick={() => triggerMenu('account')}
            aria-expanded={openMenu === 'account'}
            className={`h-[26px] px-2 rounded-[4px] flex items-center gap-1.5 text-[12px] text-[#1a1a1a] whitespace-nowrap cursor-pointer transition-colors ${
              openMenu === 'account' ? 'bg-black/[0.07]' : 'hover:bg-black/[0.045]'
            }`}
          >
            <User className="w-3.5 h-3.5 text-[#5c5c5c] shrink-0" aria-hidden="true" />
            <span className="max-w-[150px] truncate">
              {user.isGuest ? 'Guest Learner' : user.email}
            </span>
            <ChevronDown className="w-3 h-3 text-[#6e6e6e] shrink-0" aria-hidden="true" />
          </button>
          {openMenu === 'account' && (
            <div
              role="menu"
              className="absolute right-0 top-[30px] min-w-[216px] py-1 rounded-[6px] bg-[#fbfbfb] border border-[#d6d6d6] fluent-flyout z-50"
            >
              <div className="px-3 py-1.5 border-b border-[#e5e5e5] mb-1">
                <div className="text-[12px] font-semibold text-[#1a1a1a] truncate">
                  {user.isGuest ? 'Guest Learner' : user.name}
                </div>
                <div className="text-[11px] text-[#5c5c5c] truncate">
                  {user.isGuest ? 'Session progress only' : user.email}
                </div>
              </div>
              <button
                type="button"
                role="menuitem"
                disabled={!canResetProgress}
                onClick={() => {
                  setOpenMenu(null);
                  onRequestReset();
                }}
                className={menuItemCls}
              >
                <span className="flex items-center gap-2">
                  <RotateCcw className="w-3.5 h-3.5 text-[#5c5c5c]" aria-hidden="true" />
                  <span>Reset Progress…</span>
                </span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpenMenu(null);
                  onLogout();
                }}
                className={menuItemCls}
              >
                <span className="flex items-center gap-2">
                  <LogOut className="w-3.5 h-3.5 text-[#5c5c5c]" aria-hidden="true" />
                  <span>Sign Out</span>
                </span>
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleFullscreen}
          title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          className="w-[28px] h-[26px] rounded-[4px] flex items-center justify-center text-[#323232] hover:bg-black/[0.05] cursor-pointer transition-colors"
        >
          {isFullscreen ? (
            <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
};
