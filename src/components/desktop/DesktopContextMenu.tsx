import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface ContextMenuItem {
  id: string;
  label: string;
  shortcut?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  danger?: boolean;
  bold?: boolean;
  separator?: boolean;
  onSelect?: () => void;
}

interface DesktopContextMenuProps {
  x: number;
  y: number;
  items: ContextMenuItem[];
  onClose: () => void;
}

export const DesktopContextMenu: React.FC<DesktopContextMenuProps> = ({
  x,
  y,
  items,
  onClose,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ left: x, top: y });

  useLayoutEffect(() => {
    const el = menuRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const maxLeft = Math.max(8, window.innerWidth - rect.width - 8);
    const maxTop = Math.max(8, window.innerHeight - rect.height - 8);
    setPos({
      left: Math.min(Math.max(8, x), maxLeft),
      top: Math.min(Math.max(8, y), maxTop),
    });
  }, [x, y, items.length]);

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    const handleBlurOrResize = () => onClose();

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleBlurOrResize);
    window.addEventListener('blur', handleBlurOrResize);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleBlurOrResize);
      window.removeEventListener('blur', handleBlurOrResize);
    };
  }, [onClose]);

  return (
    <div
      ref={menuRef}
      role="menu"
      style={{ left: pos.left, top: pos.top }}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed z-50 min-w-[216px] py-1 rounded-[6px] bg-[#fbfbfb] border border-[#d6d6d6] fluent-flyout text-[12.5px] text-[#1a1a1a] select-none"
    >
      {items.map((item) => {
        if (item.separator) {
          return <div key={item.id} className="my-1 border-t border-[#e5e5e5]" />;
        }
        return (
          <button
            key={item.id}
            type="button"
            role="menuitem"
            disabled={item.disabled}
            onClick={() => {
              if (item.disabled) return;
              item.onSelect?.();
              onClose();
            }}
            className={`w-[calc(100%-8px)] mx-1 px-2.5 py-1.5 rounded-[4px] flex items-center justify-between gap-4 text-left transition-colors ${
              item.disabled
                ? 'text-[#9e9e9e] cursor-default'
                : item.danger
                  ? 'text-[#c42b1c] hover:bg-[#fde7e9] cursor-pointer'
                  : 'text-[#1a1a1a] hover:bg-black/[0.05] cursor-pointer'
            } ${item.bold ? 'font-semibold' : 'font-normal'}`}
          >
            <span className="flex items-center gap-2 min-w-0">
              <span className="w-3.5 h-3.5 flex items-center justify-center shrink-0 text-[#5c5c5c]">
                {item.icon}
              </span>
              <span className="truncate">{item.label}</span>
            </span>
            {item.shortcut && (
              <span className="text-[11px] font-mono text-[#6e6e6e] shrink-0">
                {item.shortcut}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
