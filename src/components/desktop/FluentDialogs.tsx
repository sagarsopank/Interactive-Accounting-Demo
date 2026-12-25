import React, { useEffect, useMemo, useState } from 'react';
import { Keyboard, Layers, Search, X } from 'lucide-react';
import type { AuthUser } from '../../types/demo';

export interface ShortcutEntry {
  scope: 'Workspace' | 'TallyPrime';
  keys: string;
  action: string;
}

export const KEYBOARD_SHORTCUTS: ShortcutEntry[] = [
  { scope: 'Workspace', keys: 'Ctrl + K', action: 'Focus quick lesson search' },
  { scope: 'Workspace', keys: 'Ctrl + B', action: 'Toggle navigation pane' },
  { scope: 'Workspace', keys: 'Ctrl + I', action: 'Toggle details pane' },
  { scope: 'Workspace', keys: 'Up / Down', action: 'Move selection in lesson grid' },
  { scope: 'Workspace', keys: 'Enter', action: 'Launch selected lesson' },
  { scope: 'Workspace', keys: 'F1', action: 'Open Keyboard Shortcuts dialog' },
  { scope: 'Workspace', keys: 'Esc', action: 'Close menus, dialogs, or search' },
  { scope: 'TallyPrime', keys: 'Alt + K', action: 'Open Company menu' },
  { scope: 'TallyPrime', keys: 'F11', action: 'Open Company Features' },
  { scope: 'TallyPrime', keys: 'F5 / F7', action: 'Switch Payment / Journal voucher or Party-wise view' },
  { scope: 'TallyPrime', keys: 'Enter', action: 'Confirm field value or open dropdown list' },
  { scope: 'TallyPrime', keys: 'Y / N', action: 'Open and pick Yes or No options' },
  { scope: 'TallyPrime', keys: 'Up / Down', action: 'Navigate dropdown lists and menus' },
  { scope: 'TallyPrime', keys: 'Ctrl + A', action: 'Accept and save current screen' },
  { scope: 'TallyPrime', keys: 'Esc', action: 'Dismiss active dropdown popup' },
];

export const ShortcutsPanel: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return KEYBOARD_SHORTCUTS;
    return KEYBOARD_SHORTCUTS.filter(
      (item) =>
        item.keys.toLowerCase().includes(q) ||
        item.action.toLowerCase().includes(q) ||
        item.scope.toLowerCase().includes(q),
    );
  }, [query]);

  const workspaceRows = filtered.filter((s) => s.scope === 'Workspace');
  const tallyRows = filtered.filter((s) => s.scope === 'TallyPrime');

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className={`flex items-center justify-between gap-3 shrink-0 ${compact ? 'pb-3' : 'px-4 py-2.5 border-b border-[#e5e5e5]'}`}>
        {!compact && (
          <div className="min-w-0">
            <h1 className="text-[15px] font-semibold text-[#1a1a1a] leading-tight">
              Keyboard Shortcuts
            </h1>
            <p className="text-[12px] text-[#5c5c5c]">
              Desktop workspace and TallyPrime simulation keybindings
            </p>
          </div>
        )}
        <div className="relative w-full max-w-[260px]">
          <Search className="w-3.5 h-3.5 text-[#6e6e6e] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter shortcuts..."
            className="fluent-input w-full h-[30px] pl-8 pr-7 rounded-[4px] text-[12.5px] text-[#1a1a1a] placeholder:text-[#6e6e6e] select-text"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear shortcut filter"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 rounded-[3px] text-[#6e6e6e] hover:bg-black/[0.06] cursor-pointer"
            >
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className={`flex-1 min-h-0 overflow-y-auto fluent-scroll ${compact ? 'pr-1' : 'p-4'}`}>
        {filtered.length === 0 ? (
          <p className="text-[12.5px] text-[#5c5c5c] py-8 text-center">
            No shortcuts match &ldquo;{query}&rdquo;.
          </p>
        ) : (
          <div className={`grid gap-4 items-start ${compact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
            {[
              { title: 'Workspace Navigation', rows: workspaceRows },
              { title: 'TallyPrime Simulation', rows: tallyRows },
            ].map((section) =>
              section.rows.length > 0 ? (
                <section
                  key={section.title}
                  className="border border-[#e5e5e5] rounded-[6px] overflow-hidden bg-white"
                >
                  <div className="px-3 py-2 bg-[#f8f8f8] border-b border-[#e5e5e5] text-[12px] font-semibold text-[#1a1a1a]">
                    {section.title}
                  </div>
                  <table className="w-full text-[12.5px] border-collapse">
                    <tbody>
                      {section.rows.map((row) => (
                        <tr
                          key={`${row.scope}-${row.keys}`}
                          className="border-b border-[#f0f0f0] last:border-b-0 hover:bg-black/[0.02]"
                        >
                          <td className="px-3 py-2 w-[124px] whitespace-nowrap">
                            <kbd className="fluent-kbd">{row.keys}</kbd>
                          </td>
                          <td className="px-3 py-2 text-[#323232]">{row.action}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              ) : null,
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const DialogBackdrop: React.FC<{
  title: string;
  onClose: () => void;
  maxWidthClass?: string;
  children: React.ReactNode;
}> = ({ title, onClose, maxWidthClass = 'max-w-[440px]', children }) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`w-full ${maxWidthClass} bg-white rounded-[8px] border border-[#d1d1d1] overflow-hidden fluent-dialog flex flex-col max-h-[85dvh]`}
      >
        {children}
      </div>
    </div>
  );
};

export const ShortcutsDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <DialogBackdrop title="Keyboard Shortcuts" onClose={onClose} maxWidthClass="max-w-[540px]">
    <div className="px-5 pt-4 pb-2 flex items-center justify-between border-b border-[#e5e5e5] shrink-0">
      <div className="flex items-center gap-2">
        <Keyboard className="w-4 h-4 text-[#0067c0]" aria-hidden="true" />
        <h2 className="text-[15px] font-semibold text-[#1a1a1a]">Keyboard Shortcuts</h2>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close dialog"
        className="p-1 rounded-[4px] text-[#5c5c5c] hover:bg-black/[0.06] cursor-pointer"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
    <div className="p-4 flex-1 min-h-0 flex flex-col overflow-hidden">
      <ShortcutsPanel compact />
    </div>
    <div className="px-5 py-3 bg-[#f3f3f3] border-t border-[#e5e5e5] flex justify-end shrink-0">
      <button
        type="button"
        onClick={onClose}
        className="fluent-btn-secondary h-[30px] px-4 rounded-[4px] text-[12.5px] font-medium cursor-pointer"
      >
        Close
      </button>
    </div>
  </DialogBackdrop>
);

export const AboutDialog: React.FC<{
  moduleCount: number;
  topicCount: number;
  stepCount: number;
  user: AuthUser;
  onClose: () => void;
}> = ({ moduleCount, topicCount, stepCount, user, onClose }) => (
  <DialogBackdrop title="About TallyPrime Training Studio" onClose={onClose} maxWidthClass="max-w-[400px]">
    <div className="px-5 py-4">
      <div className="flex items-start gap-3 mb-4">
        <div className="w-9 h-9 rounded-[6px] bg-[#0067c0] flex items-center justify-center shrink-0">
          <Layers className="w-5 h-5 text-white" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-[15px] font-semibold text-[#1a1a1a] leading-snug">
            TallyPrime Interactive Instant Demo
          </h2>
          <p className="text-[12px] text-[#5c5c5c] mt-0.5">
            Desktop Accounting Simulation Workspace
          </p>
        </div>
      </div>

      <dl className="border-t border-b border-[#e5e5e5] py-3 space-y-2 text-[12.5px]">
        <div className="flex justify-between">
          <dt className="text-[#5c5c5c]">Curriculum scope</dt>
          <dd className="font-medium text-[#1a1a1a] tabular-nums">
            {moduleCount} modules · {topicCount} lessons
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#5c5c5c]">Guided steps</dt>
          <dd className="font-medium text-[#1a1a1a] tabular-nums">{stepCount} interactive steps</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#5c5c5c]">Active profile</dt>
          <dd className="font-medium text-[#1a1a1a] truncate max-w-[200px]">
            {user.isGuest ? 'Guest (session only)' : user.email}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#5c5c5c]">Storage mode</dt>
          <dd className="font-medium text-[#1a1a1a]">
            {user.isGuest ? 'In-memory' : 'Local profile storage'}
          </dd>
        </div>
      </dl>
    </div>
    <div className="px-5 py-3 bg-[#f3f3f3] border-t border-[#e5e5e5] flex justify-end">
      <button
        type="button"
        onClick={onClose}
        className="fluent-btn-primary h-[30px] px-5 rounded-[4px] text-[12.5px] font-medium cursor-pointer"
      >
        OK
      </button>
    </div>
  </DialogBackdrop>
);

export const ResetConfirmDialog: React.FC<{
  completedCount: number;
  userEmail: string;
  isGuest: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}> = ({ completedCount, userEmail, isGuest, onCancel, onConfirm }) => (
  <DialogBackdrop title="Reset training progress" onClose={onCancel} maxWidthClass="max-w-[410px]">
    <div className="px-5 py-4">
      <h2 className="text-[15.5px] font-semibold text-[#1a1a1a] mb-2">
        Reset lesson progress?
      </h2>
      <p className="text-[12.5px] text-[#5c5c5c] leading-relaxed">
        This will clear completion status for{' '}
        <span className="font-semibold text-[#1a1a1a] tabular-nums">
          {completedCount} {completedCount === 1 ? 'lesson' : 'lessons'}
        </span>{' '}
        {isGuest ? 'for your current guest session.' : `saved for ${userEmail}.`} You can replay any lesson afterward.
      </p>
    </div>
    <div className="px-5 py-3 bg-[#f3f3f3] border-t border-[#e5e5e5] flex items-center justify-end gap-2">
      <button
        type="button"
        onClick={onCancel}
        className="fluent-btn-secondary h-[30px] px-4 rounded-[4px] text-[12.5px] font-medium cursor-pointer"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={onConfirm}
        className="h-[30px] px-4 rounded-[4px] bg-[#c42b1c] hover:bg-[#a92417] text-white text-[12.5px] font-medium transition-colors cursor-pointer"
      >
        Reset Progress
      </button>
    </div>
  </DialogBackdrop>
);
