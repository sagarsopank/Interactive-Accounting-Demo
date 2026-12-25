import React, { useEffect, useRef } from 'react';
import type { TallyTopMenuId } from '../../types/sandbox';
import { TOP_MENU_DEFINITIONS, type TopMenuEntry } from '../../utils/tallySandboxStore';

interface TallyTopMenusProps {
  activeMenu: TallyTopMenuId | null;
  onSelect: (entry: TopMenuEntry) => void;
  onClose: () => void;
}

const MENU_ANCHOR_CLASS: Record<TallyTopMenuId, string> = {
  company: 'left-[72px]',
  data: 'left-[154px]',
  exchange: 'left-[212px]',
  import: 'right-[254px]',
  export: 'right-[188px]',
  share: 'right-[126px]',
  print: 'right-[66px]',
  help: 'right-[8px]',
};

const MENU_TITLES: Record<TallyTopMenuId, string> = {
  company: 'Company',
  data: 'Data',
  exchange: 'Exchange',
  import: 'Import',
  export: 'Export',
  share: 'Share',
  print: 'Print',
  help: 'Help',
};

export const TallyTopMenus: React.FC<TallyTopMenusProps> = ({
  activeMenu,
  onSelect,
  onClose,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!activeMenu) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-tally-menu]')) return;
      if (menuRef.current && !menuRef.current.contains(target)) {
        onClose();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [activeMenu, onClose]);

  if (!activeMenu) return null;

  const entries = TOP_MENU_DEFINITIONS[activeMenu];
  let lastSection: string | undefined;

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label={`${MENU_TITLES[activeMenu]} menu`}
      className={`absolute top-[52px] ${MENU_ANCHOR_CLASS[activeMenu]} z-40 w-[238px] bg-[#dfeef9] border border-[#5f8fb3] shadow-[0_6px_18px_rgba(15,23,42,0.28)] tally-stage-font select-none text-[11px]`}
    >
      <div className="bg-[#2c5d82] text-white px-2.5 py-1 text-[10px] font-bold tracking-wide flex items-center justify-between">
        <span>{MENU_TITLES[activeMenu]}</span>
        <span className="text-[9px] font-normal text-[#d4e9f7]">Esc to close</span>
      </div>
      <div className="py-1">
        {entries.map((entry, idx) => {
          const showSection = entry.section && entry.section !== lastSection;
          lastSection = entry.section;
          return (
            <React.Fragment key={entry.id}>
              {showSection && (
                <div className="mt-1 pt-1 pb-0.5 px-2.5 text-[9.5px] font-bold tracking-wider text-[#2e6189] border-t border-[#bdd5e7] uppercase">
                  {entry.section}
                </div>
              )}
              <button
                type="button"
                role="menuitem"
                disabled={entry.disabled}
                onClick={() => {
                  onSelect(entry);
                  onClose();
                }}
                className={`w-full px-3 py-[5px] flex items-center justify-between text-left transition-colors ${
                  entry.disabled
                    ? 'text-[#7c94a8] cursor-default'
                    : idx === 0
                      ? 'bg-[#fff3b0] text-[#0f172a] font-medium hover:bg-[#ffeb85] cursor-pointer'
                      : 'text-[#0f172a] hover:bg-[#ffeb85] cursor-pointer'
                }`}
              >
                <span className="truncate">{entry.label}</span>
                {entry.shortcut && (
                  <span className="ml-3 shrink-0 text-[10px] text-[#1d5b91] font-semibold tabular-nums">
                    {entry.shortcut}
                  </span>
                )}
              </button>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
