import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { OrderVoucherKind } from '../../types/assignments';
import type {
  GodownStockBalance,
  OrderVoucherDraft,
  VoucherTypeAlterDraft,
} from '../../utils/orderVoucherEngine';
import { formatInr, parseInrAmount } from '../../utils/assignmentsEngine';
import { TallyDimmedGatewayBackdrop } from './TallyGatewayScreen';
import { TallyRightListPanel } from './TallyRightListPanel';
import {
  DEFAULT_PO_ORDER_DETAILS,
  TallyNoteOrderDetailsDialog,
  TallyPoItemAllocationsDialog,
  TallyPoOrderReceiptDialog,
  TallyPoPartyDetailsDialog,
  TallyRejectionItemAllocationsDialog,
  type NoteOrderDetailsDraft,
  type OrderLookupRecord,
  type TrackingLookupRecord,
} from './TallyPurchaseOrderDialogs';

function safeParseAmt(raw: string): number {
  const n = parseInrAmount(raw);
  return Number.isFinite(n) ? n : 0;
}

function fieldCls(active: boolean): string {
  return `px-1 h-[19px] text-[10.5px] font-bold text-[#111827] outline-none border ${
    active
      ? 'bg-[#fdf2c6] border-[#2c649c] tally-target-active'
      : 'bg-transparent border-transparent hover:border-[#cbd5e1] focus:bg-[#fdf2c6] focus:border-[#2c649c]'
  }`;
}

interface TallyPickerConfig {
  id: string;
  title: string;
  options: readonly string[];
  optionRightLabels?: Record<string, string>;
  utilityLinks?: readonly string[];
  selectedValue: string;
  onSelect: (value: string) => void;
}

function useTallyListPicker() {
  const [activePicker, setActivePicker] = useState<TallyPickerConfig | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const openPicker = (cfg: TallyPickerConfig) => {
    setActivePicker(cfg);
    setSearchQuery('');
    const idx = cfg.selectedValue ? cfg.options.indexOf(cfg.selectedValue) : 0;
    setHighlightedIndex(idx >= 0 ? idx : 0);
  };

  const closePicker = () => {
    setActivePicker(null);
    setSearchQuery('');
    setHighlightedIndex(0);
  };

  const filteredOptions = useMemo(() => {
    if (!activePicker) return [];
    const q = searchQuery.trim().toLowerCase();
    return q
      ? activePicker.options.filter((opt) => opt.toLowerCase().includes(q))
      : activePicker.options;
  }, [activePicker, searchQuery]);

  // Capture-phase keyboard navigation matching real TallyPrime & TallyItemInvoiceScreen
  useEffect(() => {
    if (!activePicker) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        setHighlightedIndex((prev) =>
          filteredOptions.length > 0 ? Math.min(prev + 1, filteredOptions.length - 1) : 0,
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        setHighlightedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        const chosen = filteredOptions[highlightedIndex] ?? filteredOptions[0];
        if (chosen !== undefined) {
          const cb = activePicker.onSelect;
          closePicker();
          cb(chosen);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closePicker();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        e.stopPropagation();
        setSearchQuery((prev) => prev.slice(0, -1));
        setHighlightedIndex(0);
      } else if (e.key.length === 1) {
        e.preventDefault();
        e.stopPropagation();
        setSearchQuery((prev) => prev + e.key);
        setHighlightedIndex(0);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  });

  const renderPanel = () => {
    if (!activePicker) return null;
    return (
      <TallyRightListPanel
        title={activePicker.title}
        options={filteredOptions}
        optionRightLabels={activePicker.optionRightLabels}
        utilityLinks={activePicker.utilityLinks}
        highlightedIndex={highlightedIndex}
        selectedValue={activePicker.selectedValue}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          setHighlightedIndex(0);
        }}
        onHighlightIndexChange={setHighlightedIndex}
        onSelect={(val) => {
          const cb = activePicker.onSelect;
          closePicker();
          cb(val);
        }}
        onClose={closePicker}
      />
    );
  };

  return {
    activePickerId: activePicker?.id ?? null,
    openPicker,
    closePicker,
    renderPanel,
  };
}

interface TallyComboFieldProps {
  id?: string;
  target?: string;
  value: string;
  placeholder?: string;
  ariaLabel?: string;
  active: boolean;
  isOpen: boolean;
  className?: string;
  bold?: boolean;
  onOpen: () => void;
}

const TallyComboField: React.FC<TallyComboFieldProps> = ({
  id,
  target,
  value,
  placeholder = '',
  ariaLabel,
  active,
  isOpen,
  className = '',
  bold = true,
  onOpen,
}) => (
  <button
    id={id}
    data-walkthrough-target={target}
    type="button"
    role="combobox"
    aria-expanded={isOpen}
    aria-haspopup="listbox"
    aria-label={ariaLabel}
    onClick={onOpen}
    className={`text-left truncate cursor-pointer px-1 h-[19px] leading-[17px] text-[10.5px] outline-none border ${
      bold ? 'font-bold text-[#111827]' : 'font-medium text-[#111827]'
    } ${
      isOpen
        ? 'bg-[#fdf2c6] border-[#2c649c]'
        : active
          ? 'bg-[#fdf2c6] border-[#2c649c] tally-target-active'
          : 'bg-transparent border-transparent hover:border-[#cbd5e1] focus:bg-[#fdf2c6] focus:border-[#2c649c]'
    } ${className}`}
  >
    {value ? (
      value
    ) : placeholder ? (
      <span className="font-normal text-[#94a3b8]">{placeholder}</span>
    ) : (
      <span className="inline-block w-2 border-b border-[#111827]/70 h-[12px]" />
    )}
  </button>
);

/* ============================================================================
 * 1. Change Voucher Type Popup (F10: Other Vouchers) — authentic TallyPrime
 * ============================================================================ */
interface ChangeVoucherTypePopupProps {
  currentType: string;
  highlightedType?: OrderVoucherKind;
  onHighlightType?: (type: OrderVoucherKind) => void;
  onSelect: (type: OrderVoucherKind) => void;
  onClose: () => void;
}

const VOUCHER_TYPE_GROUPS: Array<{
  heading: string;
  items: Array<{ name: OrderVoucherKind; shortcut: string }>;
}> = [
  {
    heading: 'Accounting Vouchers',
    items: [
      { name: 'Debit Note', shortcut: 'Alt+F5' },
      { name: 'Payment', shortcut: 'F5' },
      { name: 'Purchase', shortcut: 'F9' },
      { name: 'Receipt', shortcut: 'F6' },
      { name: 'Sales', shortcut: 'F8' },
    ],
  },
  {
    heading: 'Inventory Vouchers',
    items: [
      { name: 'Delivery Note', shortcut: 'Alt+F8' },
      { name: 'Physical Stock', shortcut: 'Ctrl+F7' },
      { name: 'Receipt Note', shortcut: 'Alt+F9' },
      { name: 'Rejections In', shortcut: 'Ctrl+F6' },
      { name: 'Rejections Out', shortcut: 'Ctrl+F5' },
      { name: 'Stock Journal', shortcut: 'Alt+F7' },
    ],
  },
  {
    heading: 'Order Vouchers',
    items: [
      { name: 'Purchase Order', shortcut: 'Ctrl+F9' },
      { name: 'Sales Order', shortcut: 'Ctrl+F8' },
    ],
  },
];

export const ORDER_VOUCHER_TYPE_LIST: OrderVoucherKind[] = VOUCHER_TYPE_GROUPS.flatMap((g) =>
  g.items.map((item) => item.name),
);

export const TallyChangeVoucherTypePopup: React.FC<ChangeVoucherTypePopupProps> = ({
  currentType,
  highlightedType,
  onHighlightType,
  onSelect,
  onClose,
}) => {
  const activeType = highlightedType ?? currentType;
  return (
    <div
      className="absolute inset-0 z-40 bg-[#64748b]/40 flex items-start justify-center pt-1 tally-stage-font select-none"
      onClick={onClose}
    >
      <div
        className="w-[248px] bg-[#e6f2fa] border border-[#4f7ba5] shadow-xl text-[10.5px] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-white border-b border-[#7fb2d4] px-3 py-1 text-center">
          <div className="font-bold text-[#111827] text-[11px]">Change Voucher Type</div>
          <div className="mt-0.5 h-[17px] px-1 border border-[#2c649c] bg-[#fdf2c6] text-left font-bold leading-[15px] text-[#111827]">
            {activeType}
          </div>
        </div>
        <div className="bg-[#2c649c] text-white px-2.5 py-[3px] font-semibold text-[11px]">
          List of Voucher Types
        </div>
        <div className="max-h-[340px] overflow-y-auto py-1 space-y-1">
          {VOUCHER_TYPE_GROUPS.map((group) => (
            <div key={group.heading}>
              <div className="px-2.5 text-[9.5px] font-bold text-[#111827]">
                {group.heading}
              </div>
              {group.items.map((item) => {
                const active = item.name === activeType;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onMouseEnter={() => onHighlightType?.(item.name)}
                    onClick={() => {
                      onSelect(item.name);
                      onClose();
                    }}
                    className={`w-full px-3.5 py-[1.5px] flex items-center justify-between text-left cursor-pointer ${
                      active
                        ? 'bg-[#ffc93c] text-[#111827] font-semibold'
                        : 'text-[#111827] hover:bg-[#cde3f5]'
                    }`}
                  >
                    <span>{item.name}</span>
                    <span className="italic text-[9.5px] text-[#334155]">
                      {item.shortcut}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <div className="border-t border-[#9fc4de] bg-white px-2.5 py-0.5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="text-[10px] font-semibold text-[#1d5b91] hover:underline cursor-pointer"
          >
            Esc: Close
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. Master Alteration Screen — matches TallyMasterCreationScreen identically
 * ============================================================================ */
interface MasterAlterationScreenProps {
  companyName?: string;
  financialYear?: string;
  highlightTarget?: string;
  onSelectMaster: (master: 'Voucher Type' | 'Ledger') => void;
}

export const TallyMasterAlterationScreen: React.FC<MasterAlterationScreenProps> = ({
  companyName,
  financialYear,
  highlightTarget,
  onSelectMaster,
}) => {
  const rowBtn = (label: string, target?: string, onClick?: () => void) => {
    const isActive = Boolean(target && highlightTarget === target);
    const canClick = Boolean(onClick);
    return (
      <button
        key={label}
        type="button"
        data-walkthrough-target={target}
        onClick={canClick ? onClick : undefined}
        className={`w-full text-left px-3 py-[1.5px] text-[10.5px] leading-[15px] ${
          isActive
            ? 'bg-[#ffc93c] text-[#111827] font-semibold tally-target-active cursor-pointer'
            : canClick
              ? 'text-[#111827] hover:bg-[#cde3f5] cursor-pointer'
              : 'text-[#64748b] cursor-default'
        }`}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="relative flex-1 flex justify-center tally-stage-font select-none overflow-hidden">
      <TallyDimmedGatewayBackdrop companyName={companyName} financialYear={financialYear} />

      <div className="relative z-10 mt-1.5 flex flex-col items-center h-full">
        <div className="w-[196px] bg-white border border-[#7f94a8] px-3 py-1 text-center shadow-sm">
          <div className="text-[11px] font-bold text-[#111827] mb-0.5">Master Alteration</div>
          <div className="h-[17px] bg-[#fdf2c6] border border-[#2c649c] text-left px-1 text-[10px] font-bold leading-[15px] text-[#111827]">
            Voucher Type
          </div>
        </div>

        <div
          role="menu"
          aria-label="List of Masters"
          className="w-[248px] flex-1 min-h-0 bg-[#e6f2fa] border border-[#4f7ba5] shadow-xl flex flex-col overflow-hidden"
        >
          <div className="bg-[#2c649c] text-white px-2.5 py-[3px] text-[11px] font-semibold shrink-0">
            List of Masters
          </div>

          <div className="px-2.5 py-1 flex flex-col items-end text-[9.5px] leading-tight border-b border-[#9fbcd6] bg-[#e6f2fa] shrink-0">
            <span className="font-medium text-[#111827]">Change Company</span>
            <span className="font-medium text-[#111827]">Show More</span>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto py-1 space-y-1 text-[10.5px]">
            <div>
              <div className="px-3 text-[9.5px] font-bold text-[#111827]">Accounting Masters</div>
              {rowBtn('Group')}
              {rowBtn('Ledger', 'alterLedger', () => onSelectMaster('Ledger'))}
              {rowBtn('Cost Category')}
              {rowBtn('Cost Centre')}
              {rowBtn('Currency')}
              {rowBtn('Rates of Exchange')}
              {rowBtn('Voucher Type', 'alterVoucherType', () => onSelectMaster('Voucher Type'))}
            </div>
            <div>
              <div className="px-3 text-[9.5px] font-bold text-[#111827]">Inventory Masters</div>
              {['Stock Group', 'Stock Category', 'Stock Item', 'Unit', 'Godown'].map((m) =>
                rowBtn(m),
              )}
            </div>
            <div>
              <div className="px-3 text-[9.5px] font-bold text-[#111827]">Statutory Masters</div>
              {['GST Registration', 'GST Classification'].map((m) => rowBtn(m))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. Voucher Type Alteration + Secondary Numbering — authentic TallyPrime
 * ============================================================================ */
interface VoucherTypeAlterScreenProps {
  voucherTypeName: string;
  draft: VoucherTypeAlterDraft;
  showSecondary: boolean;
  highlightTarget?: string;
  onToggleSecondary: (open: boolean) => void;
  onChange: (patch: Partial<VoucherTypeAlterDraft>) => void;
  onAccept: () => void;
  error?: string | null;
}

export const TallyVoucherTypeAlterScreen: React.FC<VoucherTypeAlterScreenProps> = ({
  voucherTypeName,
  draft,
  showSecondary,
  highlightTarget,
  onToggleSecondary,
  onChange,
  error,
}) => {
  const isSales = voucherTypeName === 'Sales';
  const showEachNarration = voucherTypeName === 'Sales' || voucherTypeName === 'Debit Note';

  if (showSecondary) {
    return (
      <div className="relative flex-1 bg-white flex flex-col justify-between p-3 tally-stage-font text-[10.5px] text-[#111827] overflow-auto">
        <div>
          <div className="border-b border-[#cbd5e1] pb-1.5 mb-3 flex items-center justify-between">
            <span className="font-bold text-[11px]">
              Voucher Type Alteration (Secondary) : {voucherTypeName}
            </span>
            <button
              type="button"
              onClick={() => onToggleSecondary(false)}
              className="text-[10px] font-semibold text-[#1d5b91] hover:underline cursor-pointer"
            >
              Esc: Back to Main
            </button>
          </div>

          <div className="max-w-[380px] space-y-1 mb-4">
            <div className="flex items-center">
              <label htmlFor="vt-start" className="w-[58%]">Starting Number</label>
              <span className="mr-1">:</span>
              <input
                id="vt-start"
                type="text"
                value={draft.startingNumber}
                onChange={(e) => onChange({ startingNumber: e.target.value })}
                className={`w-[80px] tabular-nums ${fieldCls(false)}`}
              />
            </div>

            <div className="flex items-center">
              <label htmlFor="vt-width" className="w-[58%]">Width of Numerical Part</label>
              <span className="mr-1">:</span>
              <input
                id="vt-width"
                data-walkthrough-target="vtWidth"
                type="text"
                value={draft.widthOfNumericalPart}
                onChange={(e) => onChange({ widthOfNumericalPart: e.target.value })}
                className={`w-[80px] tabular-nums ${fieldCls(highlightTarget === 'vtWidth')}`}
              />
            </div>

            <div className="flex items-center">
              <label htmlFor="vt-zero" className="w-[58%]">Prefill with zero</label>
              <span className="mr-1">:</span>
              <select
                id="vt-zero"
                data-walkthrough-target="vtPrefill"
                value={draft.prefillWithZero}
                onChange={(e) => onChange({ prefillWithZero: e.target.value })}
                className={`w-[80px] cursor-pointer ${fieldCls(highlightTarget === 'vtPrefill')}`}
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </div>
          </div>

          {/* 3-Column Table: Restart Numbering | Prefix Details | Suffix Details */}
          <div className="border border-[#7fb2d4] grid grid-cols-3 divide-x divide-[#7fb2d4] min-h-[200px]">
            <div>
              <div className="bg-[#dfeef9] border-b border-[#7fb2d4] py-0.5 text-center font-bold">
                Restart Numbering
              </div>
              <div className="grid grid-cols-[1fr_42px_68px] text-[9.5px] font-semibold bg-[#f4f8fc] border-b border-[#bfd6e8] px-1.5 py-0.5">
                <span>Applicable From</span>
                <span className="text-center">Start</span>
                <span className="text-center">Period</span>
              </div>
              <div className="grid grid-cols-[1fr_42px_68px] gap-1 px-1.5 py-1 items-center">
                <input
                  type="text"
                  value={draft.restartApplicableFrom}
                  onChange={(e) => onChange({ restartApplicableFrom: e.target.value })}
                  className={`w-full tabular-nums ${fieldCls(false)}`}
                />
                <input
                  type="text"
                  value={draft.restartStartingNumber}
                  onChange={(e) => onChange({ restartStartingNumber: e.target.value })}
                  className={`w-full text-center tabular-nums ${fieldCls(false)}`}
                />
                <select
                  value={draft.restartPeriodicity}
                  onChange={(e) => onChange({ restartPeriodicity: e.target.value })}
                  className={`w-full cursor-pointer ${fieldCls(false)}`}
                >
                  <option value="Yearly">Yearly</option>
                  <option value="Monthly">Monthly</option>
                  <option value="Daily">Daily</option>
                  <option value="Never">Never</option>
                </select>
              </div>
            </div>

            <div>
              <div className="bg-[#dfeef9] border-b border-[#7fb2d4] py-0.5 text-center font-bold">
                Prefix Details
              </div>
              <div className="grid grid-cols-[1fr_1fr] text-[9.5px] font-semibold bg-[#f4f8fc] border-b border-[#bfd6e8] px-1.5 py-0.5">
                <span>Applicable From</span>
                <span>Particulars</span>
              </div>
              <div className="grid grid-cols-[1fr_1fr] gap-1 px-1.5 py-1 items-center">
                <input
                  type="text"
                  value={draft.prefixApplicableFrom}
                  onChange={(e) => onChange({ prefixApplicableFrom: e.target.value })}
                  className={`w-full tabular-nums ${fieldCls(false)}`}
                />
                <input
                  id="vt-prefix"
                  data-walkthrough-target="vtPrefix"
                  type="text"
                  value={draft.prefix}
                  placeholder="Prefix..."
                  onChange={(e) => onChange({ prefix: e.target.value })}
                  className={`w-full ${fieldCls(highlightTarget === 'vtPrefix')}`}
                />
              </div>
            </div>

            <div>
              <div className="bg-[#dfeef9] border-b border-[#7fb2d4] py-0.5 text-center font-bold">
                Suffix Details
              </div>
              <div className="grid grid-cols-[1fr_1fr] text-[9.5px] font-semibold bg-[#f4f8fc] border-b border-[#bfd6e8] px-1.5 py-0.5">
                <span>Applicable From</span>
                <span>Particulars</span>
              </div>
              <div className="px-1.5 py-1">
                <input
                  type="text"
                  value={draft.suffix}
                  placeholder="End of List"
                  onChange={(e) => onChange({ suffix: e.target.value })}
                  className={`w-full font-normal ${fieldCls(false)}`}
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-2 px-2 py-1 bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-[10.5px]">
              {error}
            </div>
          )}
        </div>

        <div className="text-[10px] text-[#475569] border-t border-[#cbd5e1] pt-1.5">
          Preview:{' '}
          <span className="font-bold text-[#1d5b91] tabular-nums">
            {draft.prefix}
            {draft.prefillWithZero === 'Yes'
              ? String(draft.startingNumber || '1').padStart(Number(draft.widthOfNumericalPart) || 1, '0')
              : draft.startingNumber || '1'}
            {draft.suffix}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex-1 bg-white flex flex-col justify-between p-3 tally-stage-font text-[10.5px] text-[#111827] overflow-auto">
      <div>
        {/* Name / alias strip matching TallyPrime */}
        <div className="border-b border-[#cbd5e1] pb-2 mb-2.5 space-y-0.5 max-w-[420px]">
          <div className="flex items-center">
            <span className="w-[26%] font-semibold">Name</span>
            <span className="mr-1">:</span>
            <span className="font-bold">{voucherTypeName}</span>
          </div>
          <div className="flex items-center italic text-[#475569]">
            <span className="w-[26%]">(alias)</span>
            <span className="mr-1">:</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 divide-x divide-[#cbd5e1]">
          {/* General */}
          <div className="space-y-1">
            <div className="font-bold underline mb-1.5">General</div>
            <div className="flex items-center">
              <span className="w-[54%]">Select type of voucher</span>
              <span className="mr-1">:</span>
              <span className="font-bold truncate">{voucherTypeName}</span>
            </div>
            <div className="flex items-center">
              <label htmlFor="vt-abbr" className="w-[54%]">Abbreviation</label>
              <span className="mr-1">:</span>
              <input
                id="vt-abbr"
                type="text"
                value={draft.abbreviation}
                onChange={(e) => onChange({ abbreviation: e.target.value })}
                className={`flex-1 min-w-0 ${fieldCls(false)}`}
              />
            </div>
            <div className="flex items-center">
              <label htmlFor="vt-method" className="w-[54%]">Method of numbering</label>
              <span className="mr-1">:</span>
              <select
                id="vt-method"
                value={draft.methodOfNumbering}
                onChange={(e) => onChange({ methodOfNumbering: e.target.value })}
                className={`flex-1 min-w-0 cursor-pointer ${fieldCls(false)}`}
              >
                <option value="Automatic">Automatic</option>
                <option value="Manual">Manual</option>
              </select>
            </div>
            <div className="flex items-center">
              <label htmlFor="vt-adv" className="w-[54%]">Use advanced config</label>
              <span className="mr-1">:</span>
              <select
                id="vt-adv"
                data-walkthrough-target="vtAdvConfig"
                value={draft.useAdvanceConfig}
                onChange={(e) => {
                  const val = e.target.value;
                  onChange({ useAdvanceConfig: val });
                  if (val === 'Yes') onToggleSecondary(true);
                }}
                className={`w-[58px] cursor-pointer ${fieldCls(highlightTarget === 'vtAdvConfig')}`}
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </div>
            {draft.useAdvanceConfig === 'Yes' && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onToggleSecondary(true)}
                  className="text-[10px] font-semibold text-[#1d5b91] hover:underline cursor-pointer"
                >
                  Open Numbering Details ({draft.prefix || 'Set prefix'}, width {draft.widthOfNumericalPart}) →
                </button>
              </div>
            )}
            <div className="flex items-center pt-1">
              <span className="w-[54%]">Use effective dates</span>
              <span className="mr-1">:</span>
              <select
                value={draft.useEffectiveDates}
                onChange={(e) => onChange({ useEffectiveDates: e.target.value })}
                className={`w-[58px] cursor-pointer ${fieldCls(false)}`}
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </div>
            <div className="flex items-center">
              <span className="w-[54%]">Make optional default</span>
              <span className="mr-1">:</span>
              <select
                value={draft.optionalAsDefault}
                onChange={(e) => onChange({ optionalAsDefault: e.target.value })}
                className={`w-[58px] cursor-pointer ${fieldCls(false)}`}
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </div>
            <div className="flex items-center">
              <span className="w-[54%]">Use common narration</span>
              <span className="mr-1">:</span>
              <select
                value={draft.useCommonNarration}
                onChange={(e) => onChange({ useCommonNarration: e.target.value })}
                className={`w-[58px] cursor-pointer ${fieldCls(false)}`}
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>
            {showEachNarration && (
              <div className="flex items-center">
                <span className="w-[54%]">Narrations each entry</span>
                <span className="mr-1">:</span>
                <select
                  value={draft.narrationForEachEntry}
                  onChange={(e) => onChange({ narrationForEachEntry: e.target.value })}
                  className={`w-[58px] cursor-pointer ${fieldCls(false)}`}
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>
            )}
          </div>

          {/* Printing */}
          <div className="pl-3 space-y-1">
            <div className="font-bold underline mb-1.5">Printing</div>
            <div className="flex items-center">
              <span className="w-[58%]">Print voucher after saving</span>
              <span className="mr-1">:</span>
              <select
                value={draft.printAfterSaving}
                onChange={(e) => onChange({ printAfterSaving: e.target.value })}
                className={`w-[58px] cursor-pointer ${fieldCls(false)}`}
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </div>
            {isSales && (
              <>
                <div className="flex items-center pt-1">
                  <label htmlFor="vt-print-title" className="w-[58%]">Default title to print</label>
                  <span className="mr-1">:</span>
                  <input
                    id="vt-print-title"
                    data-walkthrough-target="vtPrintTitle"
                    type="text"
                    value={draft.defaultPrintTitle}
                    onChange={(e) => onChange({ defaultPrintTitle: e.target.value })}
                    className={`flex-1 min-w-0 ${fieldCls(highlightTarget === 'vtPrintTitle')}`}
                  />
                </div>
                <div className="pt-1.5">
                  <label htmlFor="vt-decl" className="block mb-0.5">Set/alter declaration :</label>
                  <textarea
                    id="vt-decl"
                    data-walkthrough-target="vtDeclaration"
                    rows={3}
                    value={draft.declaration}
                    onChange={(e) => onChange({ declaration: e.target.value })}
                    className={`w-full p-1 text-[10.5px] font-bold border outline-none ${
                      highlightTarget === 'vtDeclaration'
                        ? 'bg-[#fdf2c6] border-transparent tally-target-active'
                        : 'bg-transparent border-[#cbd5e1] focus:bg-[#fdf2c6] focus:border-[#2c649c]'
                    }`}
                  />
                </div>
              </>
            )}
          </div>

          {/* Name of Class */}
          <div className="pl-3 space-y-1">
            <div className="font-bold underline mb-1.5">Name of Class</div>
            <div className="text-[#64748b] italic">Not configured</div>
          </div>
        </div>

        {error && (
          <div className="mt-3 px-2 py-1 bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-[10.5px]">
            {error}
          </div>
        )}
      </div>

      <div className="border-t border-[#cbd5e1] pt-1.5 text-[10px] text-[#475569]">
        Press <span className="font-bold">Ctrl+A</span> or click <span className="font-bold">A: Accept</span> below to save.
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. Order / Note / Rejection / Debit Note Screen — authentic TallyPrime
 *    Purchase Order & Sales Order match the Order Voucher Creation screenshots
 * ============================================================================ */
function formatOrderMoney(value: number): string {
  return value.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function getOrderWeekdayLabel(dateStr: string): string {
  const s = dateStr.trim();
  if (!s) return '';
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dmy = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = Number(dmy[2]) - 1;
    let year = Number(dmy[3]);
    if (year < 100) year += 2000;
    const dt = new Date(year, month, day);
    if (!Number.isNaN(dt.getTime())) return weekdays[dt.getDay()];
  }
  const dMon = s.match(/^(\d{1,2})[/-]([A-Za-z]{3,})[/-](\d{2,4})$/);
  if (dMon) {
    const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    const day = Number(dMon[1]);
    const month = months.indexOf(dMon[2].slice(0, 3).toLowerCase());
    let year = Number(dMon[3]);
    if (year < 100) year += 2000;
    if (month >= 0) {
      const dt = new Date(year, month, day);
      if (!Number.isNaN(dt.getTime())) return weekdays[dt.getDay()];
    }
  }
  return '';
}

interface ExtraLedgerCharge {
  id: string;
  ledger: string;
  amount: string;
}

interface OrderEntryScreenProps {
  voucherType: OrderVoucherKind;
  voucherNo: string;
  draft: OrderVoucherDraft;
  partyOptions: string[];
  accountingLedgerOptions: string[];
  additionalLedgerOptions?: string[];
  ledgerBalances?: Record<string, string>;
  partyTurnovers?: Record<string, string>;
  itemOptions: string[];
  godownOptions: string[];
  stockBalances?: Record<string, number>;
  godownBalances?: Record<string, Record<string, number>>;
  orderSuggestions: string[];
  savedOrders?: OrderLookupRecord[];
  trackingSuggestions: string[];
  savedTrackingNumbers?: TrackingLookupRecord[];
  partyAddresses?: Record<string, string>;
  highlightTarget?: string;
  autoOpenTarget?: string | null;
  companyState?: string;
  companyCountry?: string;
  onSubModalChange?: (subModal: 'order-details' | 'party-details' | 'item-alloc' | null) => void;
  onFieldPicked?: (fieldKey: string, value?: string) => void;
  onChange: (patch: Partial<OrderVoucherDraft>) => void;
  onAccept: () => void;
  error?: string | null;
}

export const TallyOrderEntryScreen: React.FC<OrderEntryScreenProps> = ({
  voucherType,
  voucherNo,
  draft,
  partyOptions,
  accountingLedgerOptions,
  additionalLedgerOptions = [],
  ledgerBalances = {},
  partyTurnovers = {},
  itemOptions,
  godownOptions,
  stockBalances = {},
  godownBalances = {},
  orderSuggestions,
  savedOrders = [],
  trackingSuggestions,
  savedTrackingNumbers = [],
  partyAddresses = {},
  highlightTarget,
  autoOpenTarget,
  companyState = 'Maharashtra',
  companyCountry = 'India',
  onSubModalChange,
  onFieldPicked,
  onChange,
  error,
}) => {
  const isOrder = voucherType === 'Purchase Order' || voucherType === 'Sales Order';
  const isNote = voucherType === 'Delivery Note' || voucherType === 'Receipt Note';
  const isSalesOrder = voucherType === 'Sales Order';
  const isRejectionsIn = voucherType === 'Rejections In';
  const isRejection = voucherType === 'Rejections Out' || voucherType === 'Rejections In';
  const isSalesSide =
    voucherType === 'Sales Order' || voucherType === 'Delivery Note' || voucherType === 'Sales';
  const showRefField =
    voucherType === 'Receipt Note' ||
    voucherType === 'Delivery Note' ||
    voucherType === 'Debit Note';
  const refLabel = voucherType === 'Debit Note' ? 'Original Invoice No' : 'Reference No';

  const [discounts, setDiscounts] = useState<Record<number, string>>({});
  const [extraCharges, setExtraCharges] = useState<ExtraLedgerCharge[]>([
    { id: 'ec-1', ledger: '', amount: '' },
  ]);
  const [poSubModal, setPoSubModal] = useState<'order-details' | 'party-details' | null>(null);
  const [poAllocRowIndex, setPoAllocRowIndex] = useState<number | null>(null);
  const [pendingNextItemFocus, setPendingNextItemFocus] = useState<number | null>(null);
  const [endOfListRow, setEndOfListRow] = useState<number | null>(null);
  const [noteDispatchDocNo, setNoteDispatchDocNo] = useState('');
  const [rejActiveRow, setRejActiveRow] = useState<number | null>(null);
  const [rejAddrFocused, setRejAddrFocused] = useState(false);

  const availableOrdersForNote = useMemo(() => {
    if (!isNote) return [];
    const targetOrderType =
      voucherType === 'Delivery Note' ? 'Sales Order' : 'Purchase Order';
    const ofType = savedOrders.filter((o) => o.voucherType === targetOrderType);
    const partyMatch = draft.partyLedger
      ? ofType.filter(
          (o) => o.partyLedger.trim().toLowerCase() === draft.partyLedger.trim().toLowerCase(),
        )
      : ofType;
    return partyMatch.length > 0 ? partyMatch : ofType;
  }, [isNote, voucherType, savedOrders, draft.partyLedger]);

  const applyOrderAutoFill = (order: OrderLookupRecord | null, customOrderNo = '') => {
    if (!order) {
      onChange({
        orderNo: customOrderNo,
        referenceNo: customOrderNo,
      });
      return;
    }
    const nextTracking = draft.trackingNo || voucherNo;
    const filledItems = order.items.map((it) => {
      const disc = Number(it.discPct ?? 0) || 0;
      const amt = it.quantity * it.rate * (1 - disc / 100);
      return {
        itemName: it.itemName,
        godown: it.godown,
        quantity: String(it.quantity),
        rate: String(it.rate),
        discPct: it.discPct ?? '',
        amount: amt > 0 ? String(Number(amt.toFixed(2))) : '',
        dueDate: it.dueDate || order.orderDate,
        orderNo: order.orderNo,
        trackingNo: nextTracking,
      };
    });
    if (filledItems.length < 6) {
      filledItems.push({
        itemName: '',
        godown: '',
        quantity: '',
        rate: '',
        discPct: '',
        amount: '',
        dueDate: '',
        orderNo: '',
        trackingNo: '',
      });
    }
    const nextDiscounts: Record<number, string> = {};
    filledItems.forEach((it, idx) => {
      if (it.discPct) nextDiscounts[idx] = it.discPct;
    });
    setDiscounts(nextDiscounts);

    onChange({
      orderNo: order.orderNo,
      referenceNo: order.referenceNo || order.orderNo,
      trackingNo: nextTracking,
      originalInvoiceDate: order.orderDate,
      accountingLedger: order.accountingLedger || draft.accountingLedger,
      items: filledItems,
      orderDetails: {
        ...(draft.orderDetails ?? DEFAULT_PO_ORDER_DETAILS),
        otherReferences:
          draft.orderDetails?.otherReferences || order.referenceNo || order.orderNo,
      },
      narration: draft.narration || order.narration || '',
    });
  };

  const picker = useTallyListPicker();
  const lastAutoOpenedRef = useRef<string | null>(null);

  // Inform outer Lab Modal so title bar reflects "Party Details" / "Stock Item Allocations"
  useEffect(() => {
    const activeSub = poAllocRowIndex !== null ? 'item-alloc' : poSubModal;
    onSubModalChange?.(activeSub);
  }, [poSubModal, poAllocRowIndex, onSubModalChange]);

  // Reset sub-modal state on unmount
  useEffect(() => {
    return () => onSubModalChange?.(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // After Item Allocations closes, focus the next blank Name of Item row (Screenshot 8)
  useEffect(() => {
    if (pendingNextItemFocus === null || poAllocRowIndex !== null || poSubModal !== null) return;
    const targetIdx = pendingNextItemFocus;
    setPendingNextItemFocus(null);
    requestAnimationFrame(() => {
      const btn = document.querySelector<HTMLElement>(
        `[data-walkthrough-target="ordItem-${targetIdx}"]`,
      );
      btn?.focus();
    });
  }, [pendingNextItemFocus, poAllocRowIndex, poSubModal]);

  const stockRightLabels = useMemo(() => {
    const map: Record<string, string> = {};
    for (const item of itemOptions) {
      const qty = stockBalances[item] ?? 0;
      map[item] = `${qty} Nos`;
    }
    return map;
  }, [itemOptions, stockBalances]);

  const godownRightLabelsForItem = (itemName: string): Record<string, string> => {
    const map: Record<string, string> = {};
    for (const gd of godownOptions) {
      const qty = godownBalances[itemName]?.[gd] ?? 0;
      map[gd] = `${qty} Nos`;
    }
    return map;
  };

  const itemTotalQty = draft.items.reduce(
    (sum, row) => sum + (row.itemName ? Number(row.quantity) || 0 : 0),
    0,
  );
  const itemSubtotal = draft.items.reduce((sum, row, idx) => {
    const qty = Number(row.quantity) || 0;
    const rate = safeParseAmt(row.rate);
    const discPct = isOrder || isRejection ? Number(discounts[idx] ?? row.discPct ?? 0) || 0 : 0;
    const gross = qty * rate;
    return sum + gross - (gross * discPct) / 100;
  }, 0);
  const extraChargesTotal = extraCharges.reduce(
    (sum, row) => sum + (row.ledger.trim() ? safeParseAmt(row.amount) : 0),
    0,
  );
  const totalAmount = itemSubtotal + extraChargesTotal;

  const updateItemRow = (index: number, patch: Partial<OrderVoucherDraft['items'][number]>) => {
    const next = draft.items.map((row, idx) => {
      if (idx !== index) return row;
      const merged = { ...row, ...patch };
      const qty = Number(merged.quantity) || 0;
      const rate = safeParseAmt(merged.rate);
      const discPct = isOrder || isRejection ? Number(discounts[index] ?? merged.discPct ?? 0) || 0 : 0;
      const net = qty * rate * (1 - discPct / 100);
      merged.amount = net > 0 ? String(Number(net.toFixed(2))) : '';
      return merged;
    });
    onChange({ items: next });
  };

  const updateItemAndMaybeAdd = (index: number, chosenItem: string) => {
    const isEnd = chosenItem === 'End of List';
    const nextVal = isEnd ? '' : chosenItem;
    const nextRows = draft.items.map((row, idx) => {
      if (idx !== index) return row;
      const merged = {
        ...row,
        itemName: nextVal,
        godown: nextVal ? row.godown || godownOptions[0] || '' : '',
      };
      const qty = Number(merged.quantity) || 0;
      const rate = safeParseAmt(merged.rate);
      const discPct = isOrder ? Number(discounts[index] ?? 0) || 0 : 0;
      const net = qty * rate * (1 - discPct / 100);
      merged.amount = net > 0 ? String(Number(net.toFixed(2))) : '';
      return merged;
    });
    if (nextVal && index === nextRows.length - 1 && nextRows.length < 6) {
      nextRows.push({ itemName: '', godown: '', quantity: '', rate: '', amount: '' });
    }
    onChange({ items: nextRows });
    if (index === 0 && nextVal) {
      onFieldPicked?.('ordItem-0', nextVal);
    }
  };

  const updateExtraCharge = (id: string, patch: Partial<ExtraLedgerCharge>) => {
    setExtraCharges((prev) => {
      const next = prev.map((row) => (row.id === id ? { ...row, ...patch } : row));
      const last = next[next.length - 1];
      if (last && last.ledger.trim() && next.length < 5) {
        next.push({ id: `ec-${Date.now()}`, ledger: '', amount: '' });
      }
      return next;
    });
  };

  const openPartyList = () => {
    picker.openPicker({
      id: 'ordParty',
      title: 'List of Ledger Accounts',
      options: partyOptions,
      optionRightLabels: ledgerBalances,
      utilityLinks: ['Create'],
      selectedValue: draft.partyLedger,
      onSelect: (val) => {
        if (isOrder || isNote) {
          onChange({
            partyLedger: val,
            partyDetails: {
              supplierName: val,
              mailingName: val,
              address: draft.partyDetails?.address ?? '',
              state: draft.partyDetails?.state || companyState,
              country: draft.partyDetails?.country || companyCountry,
              gstRegType: draft.partyDetails?.gstRegType || 'Regular',
              gstin: draft.partyDetails?.gstin ?? '',
              placeOfSupply: draft.partyDetails?.placeOfSupply || companyState,
            },
          });
          setPoSubModal('order-details');
          return;
        }
        if (isRejection) {
          onChange({
            partyLedger: val,
            partyDetails: {
              supplierName: val,
              mailingName: val,
              address: partyAddresses[val] ?? draft.partyDetails?.address ?? '',
              state: draft.partyDetails?.state || companyState,
              country: draft.partyDetails?.country || companyCountry,
              gstRegType: draft.partyDetails?.gstRegType || 'Regular',
              gstin: draft.partyDetails?.gstin ?? '',
              placeOfSupply: draft.partyDetails?.placeOfSupply || companyState,
            },
          });
          setRejAddrFocused(true);
          requestAnimationFrame(() => {
            document.getElementById('rej-supplier-addr')?.focus();
          });
          return;
        }
        onChange({ partyLedger: val });
        onFieldPicked?.('ordParty', val);
      },
    });
  };

  const openAcctList = () => {
    picker.openPicker({
      id: 'ordAcct',
      title: 'List of Ledger Accounts',
      options: accountingLedgerOptions,
      optionRightLabels: ledgerBalances,
      utilityLinks: isOrder ? ['Create', 'Show More'] : ['Create'],
      selectedValue: draft.accountingLedger,
      onSelect: (val) => {
        onChange({ accountingLedger: val });
        onFieldPicked?.('ordAcct', val);
      },
    });
  };

  const openItemList = (index: number) => {
    picker.openPicker({
      id: `ordItem-${index}`,
      title: 'List of Stock Items',
      options: ['End of List', ...itemOptions],
      optionRightLabels: stockRightLabels,
      utilityLinks: ['Create'],
      selectedValue: draft.items[index]?.itemName ?? '',
      onSelect: (val) => {
        if (val === 'End of List') {
          if (isOrder || isRejection) {
            const hasAny = draft.items.some((r, i) => i !== index && r.itemName);
            updateItemAndMaybeAdd(index, 'End of List');
            if (hasAny) {
              setEndOfListRow(index);
              requestAnimationFrame(() => {
                document.getElementById('ord-narration')?.focus();
              });
            }
            return;
          }
          updateItemAndMaybeAdd(index, val);
          return;
        }
        if (isOrder || isRejection) {
          setEndOfListRow(null);
          const nextRows = draft.items.map((row, idx) =>
            idx === index ? { ...row, itemName: val } : row,
          );
          onChange({ items: nextRows });
          setPoAllocRowIndex(index);
          return;
        }
        updateItemAndMaybeAdd(index, val);
      },
    });
  };

  const openGodownList = (index: number) => {
    if ((isOrder || isRejection) && draft.items[index]?.itemName) {
      setPoAllocRowIndex(index);
      return;
    }
    const itemName = draft.items[index]?.itemName ?? '';
    picker.openPicker({
      id: `ordGodown-${index}`,
      title: 'List of Godowns',
      options: godownOptions,
      optionRightLabels: godownRightLabelsForItem(itemName),
      utilityLinks: ['Create'],
      selectedValue: draft.items[index]?.godown ?? '',
      onSelect: (val) => {
        updateItemRow(index, { godown: val });
      },
    });
  };

  // Auto-open authentic right-side TallyPrime list when active target moves onto a picker field
  useEffect(() => {
    if (poSubModal !== null || poAllocRowIndex !== null) return;
    if (!autoOpenTarget) {
      lastAutoOpenedRef.current = null;
      return;
    }
    if (lastAutoOpenedRef.current === autoOpenTarget) return;
    if (autoOpenTarget === 'ordParty') {
      lastAutoOpenedRef.current = autoOpenTarget;
      openPartyList();
    } else if (autoOpenTarget === 'ordAcct' && !isRejection) {
      lastAutoOpenedRef.current = autoOpenTarget;
      openAcctList();
    } else if (autoOpenTarget === 'ordItem-0') {
      lastAutoOpenedRef.current = autoOpenTarget;
      openItemList(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpenTarget, poSubModal, poAllocRowIndex]);

  // Authentic Order Voucher Creation layout for Purchase Order & Sales Order
  if (isOrder) {
    const weekday = getOrderWeekdayLabel(draft.date);
    const partyBalance = draft.partyLedger ? ledgerBalances[draft.partyLedger] : undefined;
    const partyTurnover = draft.partyLedger ? partyTurnovers[draft.partyLedger] : undefined;
    const ledgerBalance = draft.accountingLedger ? ledgerBalances[draft.accountingLedger] : undefined;
    const chargeLedgerOptions = Array.from(
      new Set([...additionalLedgerOptions, ...accountingLedgerOptions]),
    );
    const gridColsClass = 'grid-cols-[minmax(0,1fr)_82px_96px_46px_54px_118px]';

    return (
      <div className="relative flex-1 bg-white flex flex-col justify-between tally-stage-font text-[11px] text-[#111827] overflow-hidden min-h-0">
        <div className="flex-1 min-h-0 flex flex-col">
          {/* Top badge + Voucher No. + stacked Date / Weekday */}
          <div className="px-2.5 pt-2 pb-1.5 flex items-start justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <span
                data-walkthrough-target="ordTypeBadge"
                className={`bg-[#2c649c] text-white font-semibold px-3 py-[2px] text-[11px] min-w-[108px] text-center leading-tight ${
                  highlightTarget === 'ordTypeBadge' ? 'tally-target-active' : ''
                }`}
              >
                {voucherType}
              </span>
              <span className="text-[11px] text-[#111827]">
                No. <span className="ml-1.5 font-bold tabular-nums">{voucherNo}</span>
              </span>
            </div>

            <div className="flex flex-col items-end leading-tight">
              <input
                id="ord-vch-date"
                data-walkthrough-target="ordDate"
                type="text"
                value={draft.date}
                aria-label="Voucher Date"
                onChange={(e) => onChange({ date: e.target.value })}
                className={`w-[104px] text-right font-bold tabular-nums ${fieldCls(
                  highlightTarget === 'ordDate',
                )}`}
              />
              {weekday && (
                <span className="text-[10.5px] text-[#111827] pr-1 mt-[1px]">{weekday}</span>
              )}
            </div>
          </div>

          {/* Party / Ledger Header (Left) + Order no. (Right) — zero browser dropdowns */}
          <div className="px-2.5 pb-2.5 grid grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] gap-x-6 items-start shrink-0">
            <div className="space-y-[1px]">
              {/* Party A/c name */}
              <div className="flex items-center">
                <label
                  htmlFor="ord-party"
                  className="w-[108px] shrink-0 text-[11px] text-[#111827]"
                >
                  Party A/c name
                </label>
                <span className="mr-1.5 text-[#111827]">:</span>
                <TallyComboField
                  id="ord-party"
                  target="ordParty"
                  ariaLabel="Party A/c name"
                  value={draft.partyLedger}
                  active={highlightTarget === 'ordParty'}
                  isOpen={picker.activePickerId === 'ordParty'}
                  onOpen={openPartyList}
                  className="w-[240px] max-w-full"
                />
              </div>

              {/* Italic Current balance for Party */}
              <div className="flex items-center text-[10px] italic text-[#475569] min-h-[15px]">
                <span className="w-[108px] shrink-0">Current balance</span>
                <span className="mr-1.5">:</span>
                <span className="tabular-nums font-normal text-[#334155]">
                  {partyBalance ?? ''}
                </span>
              </div>

              {/* Italic Turnover line matching TallyPrime Sales Order */}
              {isSalesOrder && (
                <div className="flex items-center text-[10px] italic text-[#475569] min-h-[15px]">
                  <span className="w-[108px] shrink-0">Turnover</span>
                  <span className="mr-1.5">:</span>
                  <span className="tabular-nums font-normal text-[#334155]">
                    {partyTurnover ?? ''}
                  </span>
                </div>
              )}

              {/* Purchase ledger / Sales ledger */}
              <div className="flex items-center pt-[1px]">
                <label
                  htmlFor="ord-acct-ledger"
                  className="w-[108px] shrink-0 text-[11px] text-[#111827]"
                >
                  {isSalesSide ? 'Sales ledger' : 'Purchase ledger'}
                </label>
                <span className="mr-1.5 text-[#111827]">:</span>
                <TallyComboField
                  id="ord-acct-ledger"
                  target="ordAcct"
                  ariaLabel={isSalesSide ? 'Sales ledger' : 'Purchase ledger'}
                  value={draft.accountingLedger}
                  active={highlightTarget === 'ordAcct'}
                  isOpen={picker.activePickerId === 'ordAcct'}
                  onOpen={openAcctList}
                  className="w-[240px] max-w-full"
                />
              </div>

              {/* Italic Current balance for Purchase/Sales ledger */}
              <div className="flex items-center text-[10px] italic text-[#475569] min-h-[15px]">
                <span className="w-[108px] shrink-0">Current balance</span>
                <span className="mr-1.5">:</span>
                <span className="tabular-nums font-normal text-[#334155]">
                  {ledgerBalance ?? ''}
                </span>
              </div>
            </div>

            {/* Right-aligned Price Level (SO) + Order no. */}
            <div className={`${isSalesOrder ? 'pt-[2px]' : 'pt-[16px]'} space-y-[2px] pl-4`}>
              {isSalesOrder && (
                <div className="flex items-center">
                  <span className="w-[74px] shrink-0 text-[11px] text-[#111827]">
                    Price Level
                  </span>
                  <span className="mr-2 text-[#111827]">:</span>
                  <span className="text-[10.5px] font-bold text-[#111827]">♦ Not Applicable</span>
                </div>
              )}
              <div className="flex items-center">
                <label
                  htmlFor="ord-order-no"
                  className="w-[74px] shrink-0 text-[11px] text-[#111827]"
                >
                  Order no.
                </label>
                <span className="mr-2 text-[#111827]">:</span>
                <input
                  id="ord-order-no"
                  data-walkthrough-target="ordOrderNo"
                  type="text"
                  value={draft.orderNo}
                  placeholder={voucherNo}
                  onChange={(e) => onChange({ orderNo: e.target.value })}
                  className={`w-[120px] font-bold tabular-nums ${fieldCls(
                    highlightTarget === 'ordOrderNo',
                  )}`}
                />
              </div>
            </div>
          </div>

          {/* Item Table matching exact TallyPrime Order Voucher Creation grid */}
          <div className="flex-1 min-h-0 flex flex-col border-t border-[#b0bec5]">
            <div
              className={`grid ${gridColsClass} gap-1 items-center px-2.5 py-[4px] border-b border-[#b0bec5] text-[10.5px] font-bold text-[#111827] shrink-0`}
            >
              <span>Name of Item</span>
              <span className="text-right pr-1">Quantity</span>
              <span className="text-right pr-1">Rate</span>
              <span className="text-left pl-1">per</span>
              <span className="text-right pr-1">Disc %</span>
              <span className="text-right">Amount</span>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto px-2.5 py-2 flex flex-col">
              {/* Stock Item Rows */}
              <div className="space-y-1.5">
                {draft.items.map((row, index) => {
                  const qty = Number(row.quantity) || 0;
                  const rate = safeParseAmt(row.rate);
                  const discPct = Number(discounts[index] ?? 0) || 0;
                  const rowTotal = qty * rate * (1 - discPct / 100);
                  const hasItem = Boolean(row.itemName);
                  const showEndOfList = !hasItem && endOfListRow === index;

                  return (
                    <div key={index} className="space-y-0.5">
                      <div className={`grid ${gridColsClass} gap-1 items-center`}>
                        <TallyComboField
                          target={`ordItem-${index}`}
                          ariaLabel={`Item row ${index + 1}`}
                          value={showEndOfList ? '♦ End of List' : row.itemName}
                          active={highlightTarget === `ordItem-${index}`}
                          isOpen={picker.activePickerId === `ordItem-${index}`}
                          onOpen={() => openItemList(index)}
                          className="w-full max-w-[360px]"
                        />

                        <div className="flex items-center justify-end gap-0.5">
                          <input
                            type="text"
                            aria-label={`Quantity row ${index + 1}`}
                            placeholder={hasItem ? '0' : ''}
                            value={row.quantity}
                            onChange={(e) => updateItemRow(index, { quantity: e.target.value })}
                            className={`w-[50px] text-right font-bold tabular-nums ${fieldCls(false)}`}
                          />
                          <span className="text-[10px] text-[#334155] whitespace-nowrap">
                            {hasItem || row.quantity ? 'Nos.' : ''}
                          </span>
                        </div>

                        <input
                          type="text"
                          aria-label={`Rate row ${index + 1}`}
                          placeholder={hasItem ? '0.00' : ''}
                          value={row.rate}
                          onChange={(e) => updateItemRow(index, { rate: e.target.value })}
                          className={`w-full text-right font-bold tabular-nums ${fieldCls(false)}`}
                        />

                        <span className="text-[10.5px] font-bold text-[#111827] pl-1">
                          {hasItem || row.rate ? 'Nos.' : ''}
                        </span>

                        <input
                          type="text"
                          aria-label={`Discount percent row ${index + 1}`}
                          value={discounts[index] ?? ''}
                          onChange={(e) =>
                            setDiscounts((prev) => ({ ...prev, [index]: e.target.value }))
                          }
                          className={`w-full text-right tabular-nums font-normal ${fieldCls(false)}`}
                        />

                        <span className="text-right font-bold tabular-nums pr-0.5">
                          {rowTotal > 0 ? formatOrderMoney(rowTotal) : ''}
                        </span>
                      </div>

                      {/* Subtle TallyPrime Item Allocation sub-line (no browser dropdown) */}
                      {hasItem && (
                        <div className="pl-3 flex items-center gap-4 text-[9.5px] italic text-[#475569]">
                          <span className="inline-flex items-center gap-1">
                            <span>Godown:</span>
                            <TallyComboField
                              ariaLabel={`Godown row ${index + 1}`}
                              value={row.godown}
                              placeholder="Select"
                              bold
                              active={false}
                              isOpen={picker.activePickerId === `ordGodown-${index}`}
                              onOpen={() => openGodownList(index)}
                              className="min-w-[68px] h-[16px] leading-[14px] text-[9.5px] not-italic"
                            />
                          </span>
                          <label className="inline-flex items-center gap-1">
                            <span>Due on:</span>
                            <input
                              type="text"
                              aria-label={`Due date row ${index + 1}`}
                              placeholder="Optional"
                              value={row.dueDate ?? ''}
                              onChange={(e) => updateItemRow(index, { dueDate: e.target.value })}
                              className="w-[74px] h-[16px] px-1 text-[9.5px] not-italic font-medium text-[#111827] bg-transparent border border-transparent hover:border-[#cbd5e1] focus:bg-[#fdf2c6] focus:border-[#2c649c] outline-none tabular-nums"
                            />
                          </label>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Item Subtotal Hairline */}
              {itemSubtotal > 0 && (
                <div className={`grid ${gridColsClass} gap-1 items-center mt-2`}>
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <div className="border-t border-[#94a3b8] pt-0.5 text-right font-bold tabular-nums pr-0.5">
                    {formatOrderMoney(itemSubtotal)}
                  </div>
                </div>
              )}

              {/* Optional Additional Ledgers (uses authentic right-side List of Ledger Accounts) */}
              <div className="mt-2.5 space-y-0.5">
                {extraCharges.map((charge) => {
                  const hasCharge = Boolean(charge.ledger.trim());
                  return (
                    <div key={charge.id} className={`grid ${gridColsClass} gap-1 items-center`}>
                      <TallyComboField
                        ariaLabel="Additional ledger"
                        value={charge.ledger}
                        bold={hasCharge}
                        active={false}
                        isOpen={picker.activePickerId === `extra-${charge.id}`}
                        onOpen={() =>
                          picker.openPicker({
                            id: `extra-${charge.id}`,
                            title: 'List of Ledger Accounts',
                            options: ['End of List', ...chargeLedgerOptions],
                            utilityLinks: ['Create'],
                            selectedValue: charge.ledger,
                            onSelect: (val) => {
                              updateExtraCharge(charge.id, {
                                ledger: val === 'End of List' ? '' : val,
                              });
                            },
                          })
                        }
                        className="w-full max-w-[300px]"
                      />
                      <span />
                      <span />
                      <span />
                      <span />
                      {hasCharge ? (
                        <input
                          type="text"
                          aria-label="Additional ledger amount"
                          placeholder="0.00"
                          value={charge.amount}
                          onChange={(e) => updateExtraCharge(charge.id, { amount: e.target.value })}
                          className={`w-full text-right font-bold tabular-nums ${fieldCls(false)}`}
                        />
                      ) : (
                        <span />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {error && (
            <div className="mx-2.5 mb-1.5 px-2 py-1 bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-[10.5px]">
              {error}
            </div>
          )}
        </div>

        {/* Bottom Narration (warm yellow box) + Total Qty & Double-Underlined Grand Total */}
        <div className="px-2.5 pt-1 pb-2 flex items-end justify-between gap-6 shrink-0">
          <div className="w-[49%] min-w-[260px]">
            <label htmlFor="ord-narration" className="block text-[10.5px] text-[#111827] mb-1">
              Narration:
            </label>
            <textarea
              id="ord-narration"
              rows={2}
              value={draft.narration}
              onChange={(e) => onChange({ narration: e.target.value })}
              className="w-full h-[46px] px-1.5 py-1 text-[10.5px] font-medium text-[#111827] bg-[#fdf2c6] border border-[#7aa7c7] focus:border-[#2c649c] outline-none resize-none leading-snug"
            />
          </div>

          <div className="w-[360px] max-w-[46%] mb-3 border-t border-[#94a3b8] border-b-[3px] border-double border-b-[#64748b] py-[3px] px-1 flex items-center justify-between text-[11px] tabular-nums">
            <span className="font-normal text-[#111827]">
              {itemTotalQty > 0 ? `${itemTotalQty} Nos.` : ''}
            </span>
            <span className="font-bold italic text-[#111827]">
              {formatOrderMoney(totalAmount)}
            </span>
          </div>
        </div>

        {picker.renderPanel()}

        {/* Authentic Order Sub-Dialogs (Purchase Order: Receipt/Supplier; Sales Order: Dispatch/Buyer) */}
        {poSubModal === 'order-details' && (
          <TallyPoOrderReceiptDialog
            mode={isSalesOrder ? 'sale' : 'purchase'}
            value={draft.orderDetails ?? DEFAULT_PO_ORDER_DETAILS}
            onChange={(next) => onChange({ orderDetails: next })}
            onAccept={(finalVal) => {
              onChange({ orderDetails: finalVal });
              setPoSubModal('party-details');
            }}
            onCancel={() => {
              setPoSubModal(null);
            }}
          />
        )}

        {poSubModal === 'party-details' && (
          <TallyPoPartyDetailsDialog
            mode={isSalesOrder ? 'sale' : 'purchase'}
            value={
              draft.partyDetails ?? {
                supplierName: draft.partyLedger,
                mailingName: draft.partyLedger,
                address: '',
                state: companyState,
                country: companyCountry,
                gstRegType: 'Regular',
                gstin: '',
                placeOfSupply: companyState,
              }
            }
            partyOptions={partyOptions}
            onChange={(next) => onChange({ partyDetails: next })}
            onAccept={(finalVal) => {
              const supplier = finalVal.supplierName || draft.partyLedger;
              onChange({
                partyLedger: supplier,
                orderNo: draft.orderNo || voucherNo,
                partyDetails: finalVal,
              });
              setPoSubModal(null);
              onFieldPicked?.('ordParty', supplier);
            }}
            onBack={() => {
              setPoSubModal('order-details');
            }}
          />
        )}

        {poAllocRowIndex !== null && draft.items[poAllocRowIndex]?.itemName && (
          <TallyPoItemAllocationsDialog
            itemName={draft.items[poAllocRowIndex].itemName}
            voucherDate={draft.date}
            initial={{
              godown: draft.items[poAllocRowIndex].godown,
              dueDate: draft.items[poAllocRowIndex].dueDate || draft.date,
              quantity: draft.items[poAllocRowIndex].quantity,
              rate: draft.items[poAllocRowIndex].rate,
              discPct: discounts[poAllocRowIndex] ?? draft.items[poAllocRowIndex].discPct ?? '',
              amount: draft.items[poAllocRowIndex].amount,
            }}
            godownOptions={godownOptions}
            godownBalances={godownBalances[draft.items[poAllocRowIndex].itemName] ?? {}}
            onAccept={(res) => {
              const idx = poAllocRowIndex;
              setDiscounts((prev) => ({ ...prev, [idx]: res.discPct }));
              const nextRows = draft.items.map((r, i) =>
                i === idx
                  ? {
                      ...r,
                      godown: res.godown,
                      dueDate: res.dueDate,
                      quantity: res.quantity,
                      rate: res.rate,
                      discPct: res.discPct,
                      amount: res.amount,
                    }
                  : r,
              );
              const nextBlankIdx = idx + 1;
              if (idx === nextRows.length - 1 && nextRows.length < 6) {
                nextRows.push({ itemName: '', godown: '', quantity: '', rate: '', amount: '' });
              }
              const pickedItem = draft.items[idx].itemName;
              onChange({ items: nextRows });
              setPoAllocRowIndex(null);
              if (idx === 0) {
                onFieldPicked?.('ordItem-0', pickedItem);
              }
              setPendingNextItemFocus(nextBlankIdx);
            }}
            onCancel={() => {
              setPoAllocRowIndex(null);
            }}
          />
        )}
      </div>
    );
  }

  // Authentic Receipt Note (Inventory Voucher Creation) layout matching user reference screenshot
  if (voucherType === 'Receipt Note') {
    const weekday = getOrderWeekdayLabel(draft.date);
    const partyBalance = draft.partyLedger ? ledgerBalances[draft.partyLedger] : undefined;
    const ledgerBalance = draft.accountingLedger ? ledgerBalances[draft.accountingLedger] : undefined;
    const gridColsClass = 'grid-cols-[minmax(0,1fr)_82px_96px_46px_54px_118px]';

    return (
      <div className="relative flex-1 bg-[#fdfdf5] flex flex-col justify-between tally-stage-font text-[11px] text-[#111827] overflow-hidden min-h-0">
        <div className="flex-1 min-h-0 flex flex-col">
          {/* Top badge + Voucher No. + stacked Date / Weekday */}
          <div className="px-2.5 pt-2 pb-1 flex items-start justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <span
                data-walkthrough-target="ordTypeBadge"
                className={`bg-[#2c649c] text-white font-semibold px-3 py-[2px] text-[11px] min-w-[108px] text-center leading-tight ${
                  highlightTarget === 'ordTypeBadge' ? 'tally-target-active' : ''
                }`}
              >
                Receipt Note
              </span>
              <span className="text-[11px] text-[#111827]">
                No. <span className="ml-1.5 font-bold tabular-nums">{voucherNo}</span>
              </span>
            </div>

            <div className="flex flex-col items-end leading-tight">
              <input
                id="ord-vch-date"
                data-walkthrough-target="ordDate"
                type="text"
                value={draft.date}
                aria-label="Voucher Date"
                onChange={(e) => onChange({ date: e.target.value })}
                className={`w-[104px] text-right font-bold tabular-nums ${fieldCls(
                  highlightTarget === 'ordDate',
                )}`}
              />
              {weekday && (
                <span className="text-[10.5px] text-[#111827] pr-1 mt-[1px]">{weekday}</span>
              )}
            </div>
          </div>

          {/* Compact stacked header matching exact Receipt Note screenshot */}
          <div className="px-2.5 pb-2 space-y-[1px] shrink-0">
            {/* Reference No + Date row */}
            <div className="flex items-center">
              <label htmlFor="ord-ref-no" className="w-[104px] shrink-0 text-[11px] text-[#111827]">
                Reference No
              </label>
              <span className="mr-1.5 text-[#111827]">:</span>
              <input
                id="ord-ref-no"
                data-walkthrough-target="ordRef"
                type="text"
                value={draft.referenceNo}
                onChange={(e) => onChange({ referenceNo: e.target.value })}
                className={`w-[112px] font-bold tabular-nums ${fieldCls(
                  highlightTarget === 'ordRef',
                )}`}
              />
              <label
                htmlFor="ord-ref-date"
                className="w-[62px] ml-4 shrink-0 text-[11px] text-[#111827]"
              >
                Date
              </label>
              <span className="mr-1.5 text-[#111827]">:</span>
              <input
                id="ord-ref-date"
                type="text"
                value={draft.originalInvoiceDate || draft.date}
                onChange={(e) => onChange({ originalInvoiceDate: e.target.value })}
                className={`w-[96px] font-bold tabular-nums ${fieldCls(false)}`}
              />
            </div>

            {/* Party A/c name */}
            <div className="flex items-center">
              <label htmlFor="ord-party" className="w-[104px] shrink-0 text-[11px] text-[#111827]">
                Party A/c name
              </label>
              <span className="mr-1.5 text-[#111827]">:</span>
              <TallyComboField
                id="ord-party"
                target="ordParty"
                ariaLabel="Party A/c name"
                value={draft.partyLedger}
                active={highlightTarget === 'ordParty'}
                isOpen={picker.activePickerId === 'ordParty'}
                onOpen={openPartyList}
                className="w-[240px] max-w-full"
              />
              {draft.orderNo && (
                <button
                  type="button"
                  onClick={() => setPoSubModal('order-details')}
                  className="ml-4 text-[10px] italic text-[#1d5b91] hover:underline cursor-pointer"
                >
                  Order: <span className="font-semibold not-italic">{draft.orderNo}</span>
                </button>
              )}
            </div>

            {/* Italic Current balance for Party */}
            <div className="flex items-center text-[10px] italic text-[#475569] min-h-[15px]">
              <span className="w-[104px] shrink-0">Current balance</span>
              <span className="mr-1.5">:</span>
              <span className="tabular-nums font-normal text-[#334155]">
                {partyBalance ?? ''}
              </span>
            </div>

            {/* Purchase ledger */}
            <div className="flex items-center pt-[1px]">
              <label
                htmlFor="ord-acct-ledger"
                className="w-[104px] shrink-0 text-[11px] text-[#111827]"
              >
                Purchase ledger
              </label>
              <span className="mr-1.5 text-[#111827]">:</span>
              <TallyComboField
                id="ord-acct-ledger"
                target="ordAcct"
                ariaLabel="Purchase ledger"
                value={draft.accountingLedger}
                active={highlightTarget === 'ordAcct'}
                isOpen={picker.activePickerId === 'ordAcct'}
                onOpen={openAcctList}
                className="w-[240px] max-w-full"
              />
            </div>

            {/* Italic Current balance for Purchase ledger */}
            <div className="flex items-center text-[10px] italic text-[#475569] min-h-[15px]">
              <span className="w-[104px] shrink-0">Current balance</span>
              <span className="mr-1.5">:</span>
              <span className="tabular-nums font-normal text-[#334155]">
                {ledgerBalance ?? ''}
              </span>
            </div>
          </div>

          {/* Hairline Item Table matching exact Receipt Note screenshot */}
          <div className="flex-1 min-h-0 flex flex-col border-t border-[#94a3b8]">
            <div
              className={`grid ${gridColsClass} gap-1 items-center px-2.5 py-[4px] border-b border-[#94a3b8] text-[10.5px] font-bold text-[#111827] shrink-0`}
            >
              <span>Name of Item</span>
              <span className="text-right pr-1">Quantity</span>
              <span className="text-right pr-1">Rate</span>
              <span className="text-left pl-1">per</span>
              <span className="text-right pr-1">Disc %</span>
              <span className="text-right">Amount</span>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto px-2.5 py-2 space-y-1">
              {draft.items.map((row, index) => {
                const qty = Number(row.quantity) || 0;
                const rate = safeParseAmt(row.rate);
                const discPct = Number(discounts[index] ?? row.discPct ?? 0) || 0;
                const rowAmt = qty * rate * (1 - discPct / 100);
                const hasItem = Boolean(row.itemName);

                return (
                  <div
                    key={index}
                    className={`rounded-[1px] py-0.5 ${
                      hasItem && index === 0 ? 'bg-[#fdf2c6]/60' : ''
                    }`}
                  >
                    <div className={`grid ${gridColsClass} gap-1 items-center`}>
                      <TallyComboField
                        target={`ordItem-${index}`}
                        ariaLabel={`Item row ${index + 1}`}
                        value={row.itemName}
                        active={highlightTarget === `ordItem-${index}`}
                        isOpen={picker.activePickerId === `ordItem-${index}`}
                        onOpen={() => openItemList(index)}
                        className="w-full max-w-[360px]"
                      />

                      <div className="flex items-center justify-end gap-0.5">
                        <input
                          type="text"
                          aria-label={`Quantity row ${index + 1}`}
                          placeholder={hasItem ? '0' : ''}
                          value={row.quantity}
                          onChange={(e) => updateItemRow(index, { quantity: e.target.value })}
                          className={`w-[50px] text-right font-bold tabular-nums ${fieldCls(false)}`}
                        />
                        <span className="text-[10px] text-[#111827] whitespace-nowrap">
                          {hasItem || row.quantity ? 'Nos' : ''}
                        </span>
                      </div>

                      <input
                        type="text"
                        aria-label={`Rate row ${index + 1}`}
                        placeholder={hasItem ? '0.00' : ''}
                        value={row.rate}
                        onChange={(e) => updateItemRow(index, { rate: e.target.value })}
                        className={`w-full text-right font-bold tabular-nums ${fieldCls(false)}`}
                      />

                      <span className="text-[10.5px] font-bold text-[#111827] pl-1">
                        {hasItem || row.rate ? 'Nos' : ''}
                      </span>

                      <input
                        type="text"
                        aria-label={`Discount percent row ${index + 1}`}
                        value={discounts[index] ?? row.discPct ?? ''}
                        onChange={(e) =>
                          setDiscounts((prev) => ({ ...prev, [index]: e.target.value }))
                        }
                        className={`w-full text-right tabular-nums font-normal ${fieldCls(false)}`}
                      />

                      <span
                        className={`text-right font-bold tabular-nums pr-0.5 px-1 ${
                          hasItem && index === 0
                            ? 'bg-[#ffc93c]/70 border border-[#2c649c]/80'
                            : ''
                        }`}
                      >
                        {rowAmt > 0 ? formatOrderMoney(rowAmt) : ''}
                      </span>
                    </div>

                    {hasItem && (
                      <div className="pl-2 flex items-center gap-3 text-[9.5px] italic text-[#475569]">
                        <button
                          type="button"
                          onClick={() => openGodownList(index)}
                          className="hover:underline cursor-pointer"
                        >
                          Godown: <span className="font-semibold not-italic">{row.godown || 'Select'}</span>
                        </button>
                        {(row.orderNo || draft.orderNo) && (
                          <span>Order: {row.orderNo || draft.orderNo}</span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="mx-2.5 mb-1.5 px-2 py-1 bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-[10.5px]">
              {error}
            </div>
          )}
        </div>

        {/* Bottom Narration + Double-Underlined Total Qty & Amount */}
        <div className="px-2.5 py-2 flex items-center justify-between gap-6 shrink-0">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <label htmlFor="ord-narration" className="text-[10.5px] text-[#111827] shrink-0">
              Narration:
            </label>
            <input
              id="ord-narration"
              type="text"
              value={draft.narration}
              onChange={(e) => onChange({ narration: e.target.value })}
              className={`flex-1 min-w-0 font-normal ${fieldCls(false)}`}
            />
          </div>

          <div className="w-[340px] max-w-[44%] border-t border-[#94a3b8] border-b-[3px] border-double border-b-[#64748b] py-[3px] px-1 flex items-center justify-between text-[11px] tabular-nums">
            <span className="font-normal text-[#111827]">
              {itemTotalQty > 0 ? `${itemTotalQty} Nos` : ''}
            </span>
            <span className="font-bold italic text-[#111827]">
              {formatOrderMoney(totalAmount)}
            </span>
          </div>
        </div>

        {picker.renderPanel()}

        {/* Order Details (with List of Orders) → Party Details sub-dialogs */}
        {poSubModal === 'order-details' && (
          <TallyNoteOrderDetailsDialog
            mode="receipt"
            availableOrders={availableOrdersForNote}
            selectedOrderNo={draft.orderNo}
            selectedOrderDate={draft.originalInvoiceDate || draft.date}
            value={{
              ...(draft.orderDetails ?? DEFAULT_PO_ORDER_DETAILS),
              dispatchDocNo: noteDispatchDocNo,
            }}
            onSelectOrder={(order, customNo) => applyOrderAutoFill(order, customNo ?? '')}
            onChange={(next: NoteOrderDetailsDraft) => {
              if (next.dispatchDocNo !== undefined) setNoteDispatchDocNo(next.dispatchDocNo);
              const { dispatchDocNo: _ignored, ...rest } = next;
              onChange({ orderDetails: rest });
            }}
            onAccept={(ordNo, ordDate, finalDetails) => {
              if (finalDetails.dispatchDocNo !== undefined) {
                setNoteDispatchDocNo(finalDetails.dispatchDocNo);
              }
              const { dispatchDocNo: _ignored, ...rest } = finalDetails;
              onChange({
                orderNo: ordNo,
                originalInvoiceDate: ordDate,
                orderDetails: rest,
              });
              setPoSubModal('party-details');
            }}
            onCancel={() => setPoSubModal(null)}
          />
        )}

        {poSubModal === 'party-details' && (
          <TallyPoPartyDetailsDialog
            mode="purchase"
            value={
              draft.partyDetails ?? {
                supplierName: draft.partyLedger,
                mailingName: draft.partyLedger,
                address: '',
                state: companyState,
                country: companyCountry,
                gstRegType: 'Regular',
                gstin: '',
                placeOfSupply: companyState,
              }
            }
            partyOptions={partyOptions}
            onChange={(next) => onChange({ partyDetails: next })}
            onAccept={(finalVal) => {
              const party = finalVal.supplierName || draft.partyLedger;
              onChange({
                partyLedger: party,
                partyDetails: finalVal,
              });
              setPoSubModal(null);
              onFieldPicked?.('ordParty', party);
            }}
            onBack={() => setPoSubModal('order-details')}
          />
        )}
      </div>
    );
  }

  // Authentic TallyPrime Rejections Out & Rejections In layout
  if (isRejection) {
    const weekday = getOrderWeekdayLabel(draft.date);
    const gridColsClass = 'grid-cols-[minmax(0,1fr)_82px_96px_46px_54px_118px]';
    const partyTitle = draft.partyDetails?.supplierName || draft.partyLedger;
    const partyAddr =
      draft.partyDetails?.address || (draft.partyLedger ? partyAddresses[draft.partyLedger] ?? '' : '');
    const visibleItemRows = draft.items.filter((row, idx) => {
      if (row.itemName) return true;
      const prev = draft.items[idx - 1];
      return idx === 0 || Boolean(prev?.itemName);
    });

    const fallbackTrackingList: TrackingLookupRecord[] =
      savedTrackingNumbers.length > 0
        ? savedTrackingNumbers
        : trackingSuggestions.map((tn) => ({
            trackingNo: tn,
            itemName: poAllocRowIndex !== null ? draft.items[poAllocRowIndex]?.itemName ?? '' : '',
            godown: godownOptions[0] ?? '',
            date: draft.date,
            balanceQty: 0,
            rate: 0,
          }));

    return (
      <div
        className={`relative flex-1 flex flex-col justify-between tally-stage-font text-[11px] text-[#111827] overflow-hidden min-h-0 ${
          isRejectionsIn ? 'bg-[#faf5fa]' : 'bg-[#f8faed]'
        }`}
      >
        <div className="flex-1 min-h-0 flex flex-col">
          {/* Top badge + Voucher No. + stacked Date / Weekday */}
          <div className="px-2 pt-1.5 pb-1.5 flex items-start justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <span
                data-walkthrough-target="ordTypeBadge"
                className={`bg-[#2c649c] text-white font-semibold px-3 py-[2px] text-[11px] min-w-[106px] text-center leading-tight ${
                  highlightTarget === 'ordTypeBadge' ? 'tally-target-active' : ''
                }`}
              >
                {voucherType}
              </span>
              <span className="text-[11px] text-[#111827]">
                No. <span className="ml-2 font-bold tabular-nums">{voucherNo}</span>
              </span>
            </div>

            <div className="flex flex-col items-end leading-tight">
              <input
                id="ord-vch-date"
                data-walkthrough-target="ordDate"
                type="text"
                value={draft.date}
                aria-label="Voucher Date"
                onChange={(e) => onChange({ date: e.target.value })}
                className={`w-[104px] text-right font-bold tabular-nums ${fieldCls(
                  highlightTarget === 'ordDate',
                )}`}
              />
              {weekday && (
                <span className="text-[10.5px] text-[#111827] pr-1 mt-[1px]">{weekday}</span>
              )}
            </div>
          </div>

          {/* Split Header: Ledger Account | Supplier's / Customer's Name and Address */}
          <div className="border-t border-b border-[#b8c4c9] grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] min-h-[78px] shrink-0">
            {/* Left: Ledger Account */}
            <div className="border-r border-[#b8c4c9] flex flex-col min-w-0">
              <div className="border-b border-[#cbd5e1] text-center font-bold text-[10.5px] py-[2px] leading-tight">
                Ledger Account
              </div>
              <div className="px-1.5 py-1 flex-1">
                <TallyComboField
                  id="ord-party"
                  target="ordParty"
                  ariaLabel="Ledger Account"
                  value={draft.partyLedger}
                  bold
                  active={highlightTarget === 'ordParty' && !rejAddrFocused}
                  isOpen={picker.activePickerId === 'ordParty'}
                  onOpen={() => {
                    setRejAddrFocused(false);
                    openPartyList();
                  }}
                  className="w-full"
                />
              </div>
            </div>

            {/* Right: Supplier's Name and Address (Rejections Out) / Customer's Name and Address (Rejections In) */}
            <div className="flex flex-col min-w-0">
              <div className="border-b border-[#cbd5e1] text-center font-bold text-[10.5px] py-[2px] leading-tight">
                {isRejectionsIn
                  ? "Customer's Name and Address"
                  : "Supplier's Name and Address"}
              </div>
              <div className="px-2 py-1 flex-1 flex flex-col gap-[1px]">
                {partyTitle && (
                  <div className="font-bold text-[11px] leading-[15px] text-[#111827] truncate">
                    {partyTitle}
                  </div>
                )}
                {partyTitle && (
                  <textarea
                    id="rej-supplier-addr"
                    rows={2}
                    value={partyAddr}
                    aria-label={isRejectionsIn ? 'Customer Address' : 'Supplier Address'}
                    onFocus={() => setRejAddrFocused(true)}
                    onBlur={() => setRejAddrFocused(false)}
                    onChange={(e) =>
                      onChange({
                        partyDetails: {
                          supplierName: partyTitle,
                          mailingName: draft.partyDetails?.mailingName || partyTitle,
                          address: e.target.value,
                          state: draft.partyDetails?.state || companyState,
                          country: draft.partyDetails?.country || companyCountry,
                          gstRegType: draft.partyDetails?.gstRegType || 'Regular',
                          gstin: draft.partyDetails?.gstin ?? '',
                          placeOfSupply: draft.partyDetails?.placeOfSupply || companyState,
                        },
                      })
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        e.stopPropagation();
                        setRejAddrFocused(false);
                        onFieldPicked?.('ordParty', draft.partyLedger);
                        requestAnimationFrame(() => {
                          openItemList(0);
                        });
                      }
                    }}
                    className={`w-full resize-none px-1 py-[1px] text-[10.5px] leading-[14px] text-[#111827] outline-none border ${
                      rejAddrFocused
                        ? 'bg-[#fdf2c6] border-[#2c649c]'
                        : 'bg-transparent border-transparent hover:border-[#cbd5e1]'
                    }`}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Item Table matching Screenshots 2 & 5 */}
          <div className="flex-1 min-h-0 flex flex-col">
            <div
              className={`grid ${gridColsClass} border-b border-[#c5cfd4] px-2 py-[3px] text-[10.5px] text-[#111827] shrink-0`}
            >
              <span className="font-bold">Name of Item</span>
              <span className="text-right font-bold pr-1">Quantity</span>
              <span className="text-right font-bold pr-1">Rate</span>
              <span className="pl-1 font-normal">per</span>
              <span className="text-right pr-1 font-normal">Disc %</span>
              <span className="text-right font-bold">Amount</span>
            </div>

            <div className="flex-1 overflow-y-auto py-1">
              {visibleItemRows.map((row, idx) => {
                const qty = Number(row.quantity) || 0;
                const rate = safeParseAmt(row.rate);
                const discVal = discounts[idx] ?? row.discPct ?? '';
                const discNum = Number(discVal) || 0;
                const netAmt = qty * rate * (1 - discNum / 100);
                const hasMeta = Boolean(row.itemName && (row.trackingNo || row.orderNo || row.dueDate || row.godown));
                const isRowActive = rejActiveRow === idx;

                return (
                  <div key={idx} className="mb-[2px]">
                    {/* Line 1: Bold Name of Item | Quantity | Rate | per | Disc % | Amount */}
                    <div
                      className={`grid ${gridColsClass} items-center px-2 min-h-[21px] ${
                        !row.itemName && idx === 0 && highlightTarget === 'ordItem-0'
                          ? 'bg-[#fdf2c6]'
                          : ''
                      }`}
                    >
                      <TallyComboField
                        target={idx === 0 ? 'ordItem-0' : undefined}
                        ariaLabel={`Item row ${idx + 1}`}
                        value={row.itemName}
                        bold
                        active={idx === 0 && highlightTarget === 'ordItem-0'}
                        isOpen={picker.activePickerId === `ordItem-${idx}`}
                        onOpen={() => openItemList(idx)}
                        className="w-full"
                      />
                      <span className="text-right tabular-nums pr-1 text-[10.5px]">
                        {row.itemName && qty > 0 ? `${qty} Nos` : ''}
                      </span>
                      <span className="text-right tabular-nums font-bold pr-1 text-[10.5px]">
                        {row.itemName && rate > 0 ? formatOrderMoney(rate) : ''}
                      </span>
                      <span className="pl-1 font-bold text-[10.5px]">
                        {row.itemName && rate > 0 ? 'Nos' : ''}
                      </span>
                      <span className="text-right tabular-nums pr-1 text-[10px]">
                        {row.itemName && discNum > 0 ? `${discNum}%` : ''}
                      </span>
                      <span className="text-right tabular-nums text-[10.5px]">
                        {row.itemName && netAmt > 0 ? formatOrderMoney(netAmt) : ''}
                      </span>
                    </div>

                    {/* Line 2 (italic meta line): Tracking No. : 1   Order No.: Po1   Due on ... (Screenshot 5) */}
                    {hasMeta && (
                      <div className="px-2 pl-[46px] flex items-center gap-6 text-[10px] italic text-[#1f2937] leading-[15px]">
                        {row.trackingNo && (
                          <span>
                            Tracking No. : <span className="not-italic ml-1">{row.trackingNo}</span>
                          </span>
                        )}
                        {row.orderNo && (
                          <span>
                            Order No.: <span className="not-italic ml-1">{row.orderNo}</span>
                          </span>
                        )}
                        {row.dueDate && (
                          <span>
                            Due on <span className="not-italic ml-1">{row.dueDate}</span>
                          </span>
                        )}
                      </div>
                    )}

                    {/* Line 3 (warm-yellow allocation sub-row): Location | Qty | Rate input | per | Amount (Screenshot 5) */}
                    {row.itemName && (row.godown || qty > 0) && (
                      <div
                        className={`grid ${gridColsClass} items-center px-2 py-[2px] min-h-[22px] ${
                          isRowActive ? 'bg-[#fbe8c4]' : 'bg-[#fbe8c4]/75'
                        }`}
                        onClick={() => setRejActiveRow(idx)}
                      >
                        <button
                          type="button"
                          onClick={() => openGodownList(idx)}
                          className="text-right pr-3 text-[10px] leading-[13px] text-[#111827] hover:underline cursor-pointer truncate"
                          title="Edit Item Allocations"
                        >
                          {row.godown}
                        </button>
                        <input
                          type="text"
                          aria-label={`Quantity row ${idx + 1}`}
                          value={row.quantity}
                          onFocus={() => setRejActiveRow(idx)}
                          onChange={(e) => updateItemRow(idx, { quantity: e.target.value })}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              e.stopPropagation();
                              document.getElementById(`rej-rate-${idx}`)?.focus();
                            }
                          }}
                          className="w-full text-right tabular-nums px-1 h-[18px] bg-transparent border border-transparent focus:bg-[#fdf2c6] focus:border-[#2c649c] outline-none text-[10.5px]"
                        />
                        <input
                          id={`rej-rate-${idx}`}
                          type="text"
                          aria-label={`Rate row ${idx + 1}`}
                          value={row.rate}
                          onFocus={() => setRejActiveRow(idx)}
                          onChange={(e) => updateItemRow(idx, { rate: e.target.value })}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              e.stopPropagation();
                              setRejActiveRow(null);
                              openItemList(idx + 1);
                            }
                          }}
                          className="w-full text-right tabular-nums px-1 h-[18px] bg-white/80 border border-[#2c649c]/70 focus:bg-[#fdf2c6] focus:border-[#2c649c] outline-none text-[10.5px]"
                        />
                        <span className="pl-1 text-[10.5px]">Nos</span>
                        <span className="text-right pr-1 text-[10px] tabular-nums">
                          {discNum > 0 ? `${discNum}%` : ''}
                        </span>
                        <span className="text-right tabular-nums text-[10.5px]">
                          {netAmt > 0 ? formatOrderMoney(netAmt) : ''}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}

              {endOfListRow !== null && (
                <div className="px-2 py-0.5 text-[10.5px] italic text-[#334155]">
                  ♦ End of List
                </div>
              )}
            </div>
          </div>

          {error && (
            <div className="mx-2 mb-1 px-2 py-1 bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-[10px]">
              {error}
            </div>
          )}
        </div>

        {/* Footer: Narration (left) + Hairline Total Row (right) matching Screenshot 5 */}
        <div className="px-2 pt-1 pb-2 flex items-end justify-between gap-6 shrink-0">
          <div className="flex-1 flex flex-col gap-0.5">
            <label htmlFor="ord-narration" className="text-[10.5px] text-[#111827]">
              Narration:
            </label>
            <input
              id="ord-narration"
              type="text"
              value={draft.narration}
              onChange={(e) => onChange({ narration: e.target.value })}
              className={`w-full max-w-[440px] font-normal ${fieldCls(false)}`}
            />
          </div>
          <div className="w-[310px] border-t border-[#94a3b8] border-b border-[#b8c4c9] py-[2px] px-1 flex items-center justify-between text-[11px] tabular-nums shrink-0">
            <span className="font-normal">
              {itemTotalQty > 0 ? `${itemTotalQty} Nos` : ''}
            </span>
            <span className="font-bold">
              {totalAmount > 0 ? formatOrderMoney(totalAmount) : ''}
            </span>
          </div>
        </div>

        {picker.renderPanel()}

        {/* Stock Item Allocations Dialog with List of Tracking Numbers & List of Orders (Screenshots 3 & 4) */}
        {poAllocRowIndex !== null && draft.items[poAllocRowIndex] && (
          <TallyRejectionItemAllocationsDialog
            itemName={draft.items[poAllocRowIndex].itemName}
            partyLedger={draft.partyLedger}
            voucherDate={draft.date}
            initial={{
              trackingNo: draft.items[poAllocRowIndex].trackingNo || draft.trackingNo || '',
              orderNo: draft.items[poAllocRowIndex].orderNo || draft.orderNo || '',
              godown: draft.items[poAllocRowIndex].godown || '',
              dueDate: draft.items[poAllocRowIndex].dueDate || '',
              quantity: draft.items[poAllocRowIndex].quantity || '',
              rate: draft.items[poAllocRowIndex].rate || '',
              discPct: discounts[poAllocRowIndex] ?? draft.items[poAllocRowIndex].discPct ?? '',
              amount: draft.items[poAllocRowIndex].amount || '',
            }}
            godownOptions={godownOptions}
            godownBalances={godownBalances[draft.items[poAllocRowIndex].itemName] ?? {}}
            trackingRecords={fallbackTrackingList}
            orderRecords={savedOrders}
            orderTypeFilter={isRejectionsIn ? 'Sales Order' : 'Purchase Order'}
            unitLabel="Nos"
            onAccept={(result) => {
              const rowIdx = poAllocRowIndex;
              setDiscounts((prev) => ({ ...prev, [rowIdx]: result.discPct }));
              const nextRows = draft.items.map((row, idx) =>
                idx === rowIdx
                  ? {
                      ...row,
                      godown: result.godown,
                      quantity: result.quantity,
                      rate: result.rate,
                      discPct: result.discPct,
                      amount: result.amount,
                      dueDate: result.dueDate,
                      trackingNo: result.trackingNo,
                      orderNo: result.orderNo,
                    }
                  : row,
              );
              if (rowIdx === nextRows.length - 1 && nextRows.length < 6) {
                nextRows.push({
                  itemName: '',
                  godown: '',
                  quantity: '',
                  rate: '',
                  discPct: '',
                  amount: '',
                  dueDate: '',
                  trackingNo: '',
                  orderNo: '',
                });
              }
              onChange({
                trackingNo: result.trackingNo || draft.trackingNo,
                orderNo: result.orderNo || draft.orderNo,
                items: nextRows,
              });
              setPoAllocRowIndex(null);
              setRejActiveRow(rowIdx);
              if (rowIdx === 0) {
                onFieldPicked?.('ordItem-0', draft.items[rowIdx].itemName);
              }
              requestAnimationFrame(() => {
                document.getElementById(`rej-rate-${rowIdx}`)?.focus();
              });
            }}
            onCancel={() => {
              const rowIdx = poAllocRowIndex;
              setPoAllocRowIndex(null);
              setPendingNextItemFocus(rowIdx);
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="relative flex-1 bg-[#f8faed] flex flex-col justify-between tally-stage-font text-[10.5px] text-[#111827] overflow-hidden min-h-0">
      <div className="flex-1 min-h-0 flex flex-col">
        {/* Top strip matching TallyAccountingVoucherScreen */}
        <div className="px-2 py-1.5 flex items-start justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span
              data-walkthrough-target="ordTypeBadge"
              className={`bg-[#2c649c] text-white font-semibold px-3 py-[2px] text-[10.5px] min-w-[100px] text-center ${
                highlightTarget === 'ordTypeBadge' ? 'tally-target-active' : ''
              }`}
            >
              {voucherType}
            </span>
            <span className="font-semibold">
              No. <span className="ml-1.5 font-bold tabular-nums">{voucherNo}</span>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <label htmlFor="ord-vch-date" className="text-[10px] text-[#475569]">Date:</label>
            <input
              id="ord-vch-date"
              data-walkthrough-target="ordDate"
              type="text"
              value={draft.date}
              onChange={(e) => onChange({ date: e.target.value })}
              className={`w-[92px] text-right tabular-nums ${fieldCls(highlightTarget === 'ordDate')}`}
            />
          </div>
        </div>

        {/* Header Fields — zero browser dropdowns */}
        <div className="px-2 pb-2 grid grid-cols-2 gap-x-8 gap-y-0.5 shrink-0">
          {showRefField && (
            <div className="flex items-center">
              <label htmlFor="ord-ref-no" className="w-[38%]">{refLabel}</label>
              <span className="mr-1">:</span>
              <input
                id="ord-ref-no"
                data-walkthrough-target="ordRef"
                type="text"
                value={draft.referenceNo}
                onChange={(e) => onChange({ referenceNo: e.target.value })}
                className={`flex-1 min-w-0 ${fieldCls(highlightTarget === 'ordRef')}`}
              />
            </div>
          )}

          <div className="flex items-center">
            <label htmlFor="ord-party" className="w-[38%]">
              {isRejection ? 'Ledger Account' : 'Party A/c name'}
            </label>
            <span className="mr-1">:</span>
            <TallyComboField
              id="ord-party"
              target="ordParty"
              ariaLabel={isRejection ? 'Ledger Account' : 'Party A/c name'}
              value={draft.partyLedger}
              active={highlightTarget === 'ordParty'}
              isOpen={picker.activePickerId === 'ordParty'}
              onOpen={openPartyList}
              className="flex-1 min-w-0"
            />
          </div>

          {!isRejection && (
            <div className="flex items-center">
              <label htmlFor="ord-acct-ledger" className="w-[38%]">
                {isSalesSide ? 'Sales ledger' : 'Purchase ledger'}
              </label>
              <span className="mr-1">:</span>
              <TallyComboField
                id="ord-acct-ledger"
                target="ordAcct"
                ariaLabel={isSalesSide ? 'Sales ledger' : 'Purchase ledger'}
                value={draft.accountingLedger}
                active={highlightTarget === 'ordAcct'}
                isOpen={picker.activePickerId === 'ordAcct'}
                onOpen={openAcctList}
                className="flex-1 min-w-0"
              />
            </div>
          )}

          <div className="flex items-center">
            <label htmlFor="ord-tracking-no" className="w-[38%]">Tracking No</label>
            <span className="mr-1">:</span>
            <TallyComboField
              id="ord-tracking-no"
              ariaLabel="Tracking No"
              value={draft.trackingNo}
              placeholder="Not Applicable"
              bold={Boolean(draft.trackingNo)}
              active={false}
              isOpen={picker.activePickerId === 'ordTracking'}
              onOpen={() =>
                picker.openPicker({
                  id: 'ordTracking',
                  title: 'List of Tracking Numbers',
                  options: ['Not Applicable', ...trackingSuggestions],
                  selectedValue: draft.trackingNo || 'Not Applicable',
                  onSelect: (val) =>
                    onChange({ trackingNo: val === 'Not Applicable' ? '' : val }),
                })
              }
              className="flex-1 min-w-0"
            />
          </div>

          {(orderSuggestions.length > 0 || isNote) && (
            <div className="flex items-center">
              <span className="w-[38%]">Order No Ref</span>
              <span className="mr-1">:</span>
              <TallyComboField
                ariaLabel="Order No Ref"
                value={draft.orderNo}
                placeholder="Not Applicable"
                bold={Boolean(draft.orderNo)}
                active={false}
                isOpen={picker.activePickerId === 'ordRefOrder'}
                onOpen={() => {
                  if (isNote) {
                    setPoSubModal('order-details');
                    return;
                  }
                  picker.openPicker({
                    id: 'ordRefOrder',
                    title: 'List of Orders',
                    options: ['Not Applicable', ...orderSuggestions],
                    selectedValue: draft.orderNo || 'Not Applicable',
                    onSelect: (val) =>
                      onChange({ orderNo: val === 'Not Applicable' ? '' : val }),
                  });
                }}
                className="flex-1 min-w-0"
              />
            </div>
          )}
        </div>

        {/* Item Table matching TallyPrime — zero browser dropdowns */}
        <div className="flex-1 min-h-0 flex flex-col border-t border-[#7fb2d4]">
          <div className="grid grid-cols-[1.6fr_1fr_0.75fr_0.85fr_0.45fr_0.95fr] border-b border-[#bfd6e8] font-bold px-2 py-1 text-[10px]">
            <span>Name of Item</span>
            <span>Godown</span>
            <span className="text-right">Quantity</span>
            <span className="text-right">Rate</span>
            <span className="text-center">per</span>
            <span className="text-right">Amount</span>
          </div>

          <div className="flex-1 overflow-y-auto px-2 py-1 space-y-1">
            {draft.items.map((row, index) => {
              const rowTotal = (Number(row.quantity) || 0) * safeParseAmt(row.rate);
              return (
                <div
                  key={index}
                  className="grid grid-cols-[1.6fr_1fr_0.75fr_0.85fr_0.45fr_0.95fr] gap-1 items-center"
                >
                  <TallyComboField
                    target={index === 0 ? 'ordItem-0' : undefined}
                    ariaLabel={`Item row ${index + 1}`}
                    value={row.itemName}
                    active={index === 0 && highlightTarget === 'ordItem-0'}
                    isOpen={picker.activePickerId === `ordItem-${index}`}
                    onOpen={() => openItemList(index)}
                    className="w-full"
                  />
                  <TallyComboField
                    ariaLabel={`Godown row ${index + 1}`}
                    value={row.godown}
                    placeholder="Select"
                    active={false}
                    isOpen={picker.activePickerId === `ordGodown-${index}`}
                    onOpen={() => openGodownList(index)}
                    className="w-full"
                  />
                  <input
                    type="text"
                    placeholder="0"
                    value={row.quantity}
                    onChange={(e) => updateItemRow(index, { quantity: e.target.value })}
                    className={`w-full text-right tabular-nums ${fieldCls(false)}`}
                  />
                  <input
                    type="text"
                    placeholder="0.00"
                    value={row.rate}
                    onChange={(e) => updateItemRow(index, { rate: e.target.value })}
                    className={`w-full text-right tabular-nums ${fieldCls(false)}`}
                  />
                  <span className="text-center text-[#475569]">Nos</span>
                  <span className="text-right font-bold tabular-nums pr-1">
                    {rowTotal > 0 ? formatInr(rowTotal) : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="mx-2 mb-1 px-2 py-1 bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-[10px]">
            {error}
          </div>
        )}
      </div>

      {/* Narration + Total footer */}
      <div className="border-t border-[#bfd6e8] px-2 py-1.5 flex items-end justify-between gap-4 shrink-0">
        <div className="flex-1 flex items-center gap-1.5">
          <label htmlFor="ord-narration" className="text-[10px] shrink-0">Narration:</label>
          <input
            id="ord-narration"
            type="text"
            value={draft.narration}
            onChange={(e) => onChange({ narration: e.target.value })}
            className={`flex-1 min-w-0 font-normal ${fieldCls(false)}`}
          />
        </div>
        <div className="border-t border-b border-[#64748b] px-2 py-0.5 font-bold tabular-nums min-w-[140px] text-right">
          {formatInr(totalAmount)}
        </div>
      </div>

      {picker.renderPanel()}

      {/* Delivery Note & Receipt Note Sub-Dialogs: Order Details (with List of Orders) → Party Details */}
      {isNote && poSubModal === 'order-details' && (
        <TallyNoteOrderDetailsDialog
          mode={voucherType === 'Delivery Note' ? 'delivery' : 'receipt'}
          availableOrders={availableOrdersForNote}
          selectedOrderNo={draft.orderNo}
          selectedOrderDate={draft.originalInvoiceDate || draft.date}
          value={{
            ...(draft.orderDetails ?? DEFAULT_PO_ORDER_DETAILS),
            dispatchDocNo: noteDispatchDocNo,
          }}
          onSelectOrder={(order, customNo) => applyOrderAutoFill(order, customNo ?? '')}
          onChange={(next: NoteOrderDetailsDraft) => {
            if (next.dispatchDocNo !== undefined) setNoteDispatchDocNo(next.dispatchDocNo);
            const { dispatchDocNo: _ignored, ...rest } = next;
            onChange({ orderDetails: rest });
          }}
          onAccept={(ordNo, ordDate, finalDetails) => {
            if (finalDetails.dispatchDocNo !== undefined) {
              setNoteDispatchDocNo(finalDetails.dispatchDocNo);
            }
            const { dispatchDocNo: _ignored, ...rest } = finalDetails;
            onChange({
              orderNo: ordNo,
              originalInvoiceDate: ordDate,
              orderDetails: rest,
            });
            setPoSubModal('party-details');
          }}
          onCancel={() => {
            setPoSubModal(null);
          }}
        />
      )}

      {isNote && poSubModal === 'party-details' && (
        <TallyPoPartyDetailsDialog
          mode={voucherType === 'Delivery Note' ? 'sale' : 'purchase'}
          value={
            draft.partyDetails ?? {
              supplierName: draft.partyLedger,
              mailingName: draft.partyLedger,
              address: '',
              state: companyState,
              country: companyCountry,
              gstRegType: 'Regular',
              gstin: '',
              placeOfSupply: companyState,
            }
          }
          partyOptions={partyOptions}
          onChange={(next) => onChange({ partyDetails: next })}
          onAccept={(finalVal) => {
            const party = finalVal.supplierName || draft.partyLedger;
            onChange({
              partyLedger: party,
              partyDetails: finalVal,
            });
            setPoSubModal(null);
            onFieldPicked?.('ordParty', party);
          }}
          onBack={() => {
            setPoSubModal('order-details');
          }}
        />
      )}
    </div>
  );
};

/* ============================================================================
 * 5. Stock Journal (Transfer of Materials) — authentic TallyPrime #f8faed
 * ============================================================================ */
interface StockJournalScreenProps {
  voucherNo: string;
  draft: OrderVoucherDraft;
  itemOptions: string[];
  godownOptions: string[];
  stockBalances?: Record<string, number>;
  godownBalances?: Record<string, Record<string, number>>;
  highlightTarget?: string;
  autoOpenTarget?: string | null;
  onFieldPicked?: (fieldKey: string, value?: string) => void;
  onChange: (patch: Partial<OrderVoucherDraft>) => void;
  onAccept: () => void;
  error?: string | null;
}

export const TallyStockJournalScreen: React.FC<StockJournalScreenProps> = ({
  voucherNo,
  draft,
  itemOptions,
  godownOptions,
  stockBalances = {},
  godownBalances = {},
  highlightTarget,
  autoOpenTarget,
  onFieldPicked,
  onChange,
  error,
}) => {
  const picker = useTallyListPicker();
  const lastAutoOpenedRef = useRef<string | null>(null);
  const [focusedCell, setFocusedCell] = useState<{
    side: 'sourceItems' | 'destinationItems';
    index: number;
    field: 'item' | 'godown' | 'qty' | 'rate' | 'amount';
  } | null>(null);

  const qtyRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const rateRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const amtRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const weekday = getOrderWeekdayLabel(draft.date);

  const stockRightLabels = useMemo(() => {
    const map: Record<string, string> = {};
    for (const item of itemOptions) {
      map[item] = `${stockBalances[item] ?? 0} Nos`;
    }
    return map;
  }, [itemOptions, stockBalances]);

  const updateSide = (
    side: 'sourceItems' | 'destinationItems',
    index: number,
    patch: Partial<OrderVoucherDraft['sourceItems'][number]>,
  ) => {
    const next = draft[side].map((row, idx) => {
      if (idx !== index) return row;
      const merged = { ...row, ...patch };
      const qty = Number(merged.quantity) || 0;
      const rate = safeParseAmt(merged.rate);
      merged.amount = qty * rate > 0 ? String(Number((qty * rate).toFixed(2))) : '';
      return merged;
    });
    onChange({ [side]: next });
  };

  const godownRightLabelsFor = (itemName: string): Record<string, string> => {
    const map: Record<string, string> = {};
    for (const gd of godownOptions) {
      map[gd] = `${godownBalances[itemName]?.[gd] ?? 0} Nos`;
    }
    return map;
  };

  const openSideGodown = (
    side: 'sourceItems' | 'destinationItems',
    index: number,
    itemOverride?: string,
  ) => {
    const itemName = itemOverride ?? draft[side][index]?.itemName ?? '';
    setFocusedCell({ side, index, field: 'godown' });
    picker.openPicker({
      id: `${side}-gd-${index}`,
      title: 'List of Locations',
      options: godownOptions,
      optionRightLabels: godownRightLabelsFor(itemName),
      utilityLinks: ['Create'],
      selectedValue: draft[side][index]?.godown ?? '',
      onSelect: (val) => {
        updateSide(side, index, {
          ...(itemOverride ? { itemName: itemOverride } : {}),
          godown: val,
        });
        setFocusedCell({ side, index, field: 'qty' });
        requestAnimationFrame(() => {
          qtyRefs.current[`${side}-${index}`]?.focus();
        });
      },
    });
  };

  const openSideItem = (side: 'sourceItems' | 'destinationItems', index: number) => {
    const fieldKey = side === 'sourceItems' ? `sjSrcItem-${index}` : `sjDstItem-${index}`;
    setFocusedCell({ side, index, field: 'item' });
    picker.openPicker({
      id: fieldKey,
      title: 'List of Stock Items',
      options: ['End of List', ...itemOptions],
      optionRightLabels: stockRightLabels,
      utilityLinks: ['Create'],
      selectedValue: draft[side][index]?.itemName ?? '',
      onSelect: (val) => {
        if (val === 'End of List') {
          updateSide(side, index, { itemName: '', godown: '', quantity: '', rate: '', amount: '' });
          if (side === 'sourceItems') {
            // Jump to Destination (Production) item row 0 (Screenshot 4)
            onFieldPicked?.('sjSrcItem-0', '');
            requestAnimationFrame(() => openSideItem('destinationItems', 0));
          } else {
            // Jump to Narration
            setFocusedCell(null);
            requestAnimationFrame(() => document.getElementById('sj-narration')?.focus());
          }
          return;
        }
        updateSide(side, index, {
          itemName: val,
          godown: draft[side][index]?.godown || '',
        });
        // Exact TallyPrime flow (Screenshot 1 -> 2): immediately open List of Locations
        requestAnimationFrame(() => openSideGodown(side, index, val));
      },
    });
  };

  useEffect(() => {
    if (!autoOpenTarget) {
      lastAutoOpenedRef.current = null;
      return;
    }
    if (lastAutoOpenedRef.current === autoOpenTarget) return;
    if (autoOpenTarget === 'sjSrcItem-0') {
      lastAutoOpenedRef.current = autoOpenTarget;
      openSideItem('sourceItems', 0);
    } else if (autoOpenTarget === 'sjDstItem-0') {
      lastAutoOpenedRef.current = autoOpenTarget;
      openSideItem('destinationItems', 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpenTarget]);

  const handleRowKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    side: 'sourceItems' | 'destinationItems',
    index: number,
    field: 'qty' | 'rate' | 'amount',
  ) => {
    if (e.key !== 'Enter' || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    e.stopPropagation();
    const key = `${side}-${index}`;
    if (field === 'qty') {
      setFocusedCell({ side, index, field: 'rate' });
      rateRefs.current[key]?.focus();
    } else if (field === 'rate') {
      setFocusedCell({ side, index, field: 'amount' });
      amtRefs.current[key]?.focus();
    } else if (field === 'amount') {
      const itemName = draft[side][index]?.itemName ?? '';
      if (side === 'sourceItems') {
        if (index === 0 && itemName) {
          onFieldPicked?.('sjSrcItem-0', itemName);
        } else {
          openSideItem('destinationItems', 0);
        }
      } else {
        if (index === 0 && itemName) {
          onFieldPicked?.('sjDstItem-0', itemName);
        }
        setFocusedCell(null);
      }
    }
  };

  const srcQty = draft.sourceItems.reduce((s, r) => s + (r.itemName ? Number(r.quantity) || 0 : 0), 0);
  const dstQty = draft.destinationItems.reduce(
    (s, r) => s + (r.itemName ? Number(r.quantity) || 0 : 0),
    0,
  );
  const srcTotal = draft.sourceItems.reduce(
    (s, r) => s + (Number(r.quantity) || 0) * safeParseAmt(r.rate),
    0,
  );
  const dstTotal = draft.destinationItems.reduce(
    (s, r) => s + (Number(r.quantity) || 0) * safeParseAmt(r.rate),
    0,
  );

  const renderColumn = (side: 'sourceItems' | 'destinationItems', title: string) => {
    const totalQty = side === 'sourceItems' ? srcQty : dstQty;
    const totalAmt = side === 'sourceItems' ? srcTotal : dstTotal;
    return (
      <div className="flex flex-col min-h-0">
        {/* Side title header: Source (Consumption) / Destination (Production) */}
        <div className="text-center font-bold border-b border-[#b0bec5] py-[2px] text-[10.5px] text-[#111827] shrink-0">
          {title}
        </div>

        {/* Authentic two-line sub-header matching Screenshots 1-5 */}
        <div className="grid grid-cols-[minmax(0,1fr)_212px] border-b border-[#b0bec5] px-2 py-[3px] text-[10px] font-bold text-[#111827] leading-tight shrink-0">
          <div className="flex items-start pt-0.5">Name of Item</div>
          <div className="flex flex-col">
            <div className="text-left pl-1">Location</div>
            <div className="grid grid-cols-[66px_74px_72px] text-right mt-[1px]">
              <span className="pr-1">Quantity</span>
              <span className="pr-1">Rate</span>
              <span>Amount</span>
            </div>
          </div>
        </div>

        {/* Rows (2-line authentic TallyPrime Stock Journal layout) */}
        <div className="flex-1 min-h-0 overflow-y-auto px-2 py-2 space-y-1.5">
          {draft[side].map((row, index) => {
            const key = `${side}-${index}`;
            const qtyNum = Number(row.quantity) || 0;
            const rateNum = safeParseAmt(row.rate);
            const amt = qtyNum * rateNum;
            const hasItem = Boolean(row.itemName);
            const target =
              index === 0 ? (side === 'sourceItems' ? 'sjSrcItem-0' : 'sjDstItem-0') : undefined;
            const itemPickerId = `${side === 'sourceItems' ? 'sjSrcItem' : 'sjDstItem'}-${index}`;
            const gdPickerId = `${side}-gd-${index}`;
            const isRowItemActive =
              focusedCell?.side === side &&
              focusedCell.index === index &&
              (focusedCell.field === 'item' || focusedCell.field === 'godown');
            const isRowNumbersActive =
              focusedCell?.side === side &&
              focusedCell.index === index &&
              (focusedCell.field === 'qty' ||
                focusedCell.field === 'rate' ||
                focusedCell.field === 'amount');

            return (
              <div key={index} className="space-y-[1px]">
                {/* Line 1: Name of Item (left) + Location (right) */}
                <div
                  className={`grid grid-cols-[minmax(0,1fr)_212px] gap-1 items-center rounded-[1px] ${
                    isRowItemActive ? 'bg-[#fdf2c6]/60' : ''
                  }`}
                >
                  <TallyComboField
                    target={target}
                    ariaLabel={`${title} item ${index + 1}`}
                    value={row.itemName}
                    active={Boolean(target && highlightTarget === target)}
                    isOpen={picker.activePickerId === itemPickerId}
                    onOpen={() => openSideItem(side, index)}
                    className="w-full"
                  />
                  <TallyComboField
                    ariaLabel={`${title} location ${index + 1}`}
                    value={row.godown}
                    bold={false}
                    active={
                      focusedCell?.side === side &&
                      focusedCell.index === index &&
                      focusedCell.field === 'godown'
                    }
                    isOpen={picker.activePickerId === gdPickerId}
                    onOpen={() => openSideGodown(side, index)}
                    className="w-full"
                  />
                </div>

                {/* Line 2: Quantity Nos | italic Rate/Nos | Amount */}
                {(hasItem || row.quantity || row.rate) && (
                  <div
                    className={`grid grid-cols-[minmax(0,1fr)_212px] gap-1 items-center py-[1px] ${
                      isRowNumbersActive ? 'bg-[#fdf2c6]' : ''
                    }`}
                  >
                    <span />
                    <div className="grid grid-cols-[66px_74px_72px] items-center text-[10.5px]">
                      <div className="flex items-center justify-end gap-0.5 pr-1">
                        <input
                          ref={(el) => {
                            qtyRefs.current[key] = el;
                          }}
                          type="text"
                          aria-label={`${title} quantity ${index + 1}`}
                          value={row.quantity}
                          onFocus={() => setFocusedCell({ side, index, field: 'qty' })}
                          onKeyDown={(e) => handleRowKeyDown(e, side, index, 'qty')}
                          onChange={(e) => updateSide(side, index, { quantity: e.target.value })}
                          className={`w-[38px] text-right tabular-nums ${fieldCls(
                            focusedCell?.side === side &&
                              focusedCell.index === index &&
                              focusedCell.field === 'qty',
                          )}`}
                        />
                        <span className="text-[9.5px] font-medium text-[#111827]">Nos</span>
                      </div>

                      <div className="flex items-center justify-end pr-1">
                        <input
                          ref={(el) => {
                            rateRefs.current[key] = el;
                          }}
                          type="text"
                          aria-label={`${title} rate ${index + 1}`}
                          value={row.rate}
                          onFocus={() => setFocusedCell({ side, index, field: 'rate' })}
                          onKeyDown={(e) => handleRowKeyDown(e, side, index, 'rate')}
                          onChange={(e) => updateSide(side, index, { rate: e.target.value })}
                          className={`w-[50px] text-right italic font-normal tabular-nums ${fieldCls(
                            focusedCell?.side === side &&
                              focusedCell.index === index &&
                              focusedCell.field === 'rate',
                          )}`}
                        />
                        <span className="text-[9px] italic text-[#334155]">/Nos</span>
                      </div>

                      <input
                        ref={(el) => {
                          amtRefs.current[key] = el;
                        }}
                        type="text"
                        readOnly
                        aria-label={`${title} amount ${index + 1}`}
                        value={amt > 0 ? formatOrderMoney(amt) : ''}
                        onFocus={() => setFocusedCell({ side, index, field: 'amount' })}
                        onKeyDown={(e) => handleRowKeyDown(e, side, index, 'amount')}
                        className={`w-full text-right font-bold tabular-nums cursor-default ${fieldCls(
                          focusedCell?.side === side &&
                            focusedCell.index === index &&
                            focusedCell.field === 'amount',
                        )}`}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom total row for each side matching Screenshots 3 & 5 */}
        <div className="border-t border-[#94a3b8] px-2 py-[3px] flex items-center justify-end gap-4 text-[10.5px] tabular-nums shrink-0">
          <span className="font-normal text-[#111827] min-w-[54px] text-right">
            {totalQty > 0 ? `${totalQty} Nos` : ''}
          </span>
          <span className="font-bold text-[#111827] min-w-[78px] text-right">
            {formatOrderMoney(totalAmt)}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="relative flex-1 bg-[#fffff8] flex flex-col justify-between tally-stage-font text-[10.5px] text-[#111827] overflow-hidden min-h-0">
      <div className="flex-1 min-h-0 flex flex-col">
        {/* Top strip: blue badge + No. (left), stacked Date & Weekday (right) */}
        <div className="px-2.5 pt-2 pb-1 flex items-start justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <span
              data-walkthrough-target="ordTypeBadge"
              className={`bg-[#2c649c] text-white font-semibold px-3 py-[2px] text-[11px] min-w-[108px] text-center leading-tight ${
                highlightTarget === 'ordTypeBadge' ? 'tally-target-active' : ''
              }`}
            >
              Stock Journal
            </span>
            <span className="text-[11px] text-[#111827]">
              No. <span className="ml-1.5 font-bold tabular-nums">{voucherNo}</span>
            </span>
          </div>
          <div className="flex flex-col items-end leading-tight">
            <input
              id="sj-date"
              data-walkthrough-target="ordDate"
              type="text"
              value={draft.date}
              aria-label="Voucher Date"
              onChange={(e) => onChange({ date: e.target.value })}
              className={`w-[104px] text-right font-bold tabular-nums ${fieldCls(
                highlightTarget === 'ordDate',
              )}`}
            />
            {weekday && (
              <span className="text-[10.5px] text-[#111827] pr-1 mt-[1px]">{weekday}</span>
            )}
          </div>
        </div>

        {/* Centered underlined Transfer of Materials heading */}
        <div className="text-center font-medium underline text-[11px] text-[#111827] pb-2 shrink-0">
          Transfer of Materials
        </div>

        {/* Split Source | Destination Grid with authentic double center border */}
        <div className="flex-1 min-h-0 grid grid-cols-2 border-t border-b border-[#b0bec5]">
          <div className="border-r-[3px] border-double border-r-[#b0bec5] flex flex-col min-h-0">
            {renderColumn('sourceItems', 'Source (Consumption)')}
          </div>
          <div className="flex flex-col min-h-0">
            {renderColumn('destinationItems', 'Destination (Production)')}
          </div>
        </div>

        {error && (
          <div className="mx-2.5 my-1 px-2 py-1 bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-[10px]">
            {error}
          </div>
        )}
      </div>

      {/* Bottom Narration strip */}
      <div className="px-2.5 py-1.5 flex items-center gap-2 shrink-0">
        <label htmlFor="sj-narration" className="text-[10.5px] text-[#111827] shrink-0">
          Narration:
        </label>
        <input
          id="sj-narration"
          type="text"
          value={draft.narration}
          onChange={(e) => onChange({ narration: e.target.value })}
          className={`flex-1 min-w-0 font-normal ${fieldCls(false)}`}
        />
      </div>

      {picker.renderPanel()}
    </div>
  );
};

/* ============================================================================
 * 6. Physical Stock Verification — authentic TallyPrime #f8faed
 * ============================================================================ */
interface PhysicalStockScreenProps {
  voucherNo: string;
  draft: OrderVoucherDraft;
  itemOptions: string[];
  godownOptions: string[];
  bookStock: GodownStockBalance[];
  highlightTarget?: string;
  autoOpenTarget?: string | null;
  onFieldPicked?: (fieldKey: string, value?: string) => void;
  onChange: (patch: Partial<OrderVoucherDraft>) => void;
  onAccept: () => void;
  error?: string | null;
}

export const TallyPhysicalStockScreen: React.FC<PhysicalStockScreenProps> = ({
  voucherNo,
  draft,
  itemOptions,
  godownOptions,
  bookStock,
  highlightTarget,
  autoOpenTarget,
  onFieldPicked,
  onChange,
  error,
}) => {
  const picker = useTallyListPicker();
  const lastAutoOpenedRef = useRef<string | null>(null);

  const getBookQty = (itemName: string, godown: string): number =>
    bookStock.find((b) => b.itemName === itemName && b.godown === godown)?.quantity ?? 0;

  const stockRightLabels = useMemo(() => {
    const map: Record<string, string> = {};
    for (const item of itemOptions) {
      const total = bookStock
        .filter((b) => b.itemName === item)
        .reduce((s, b) => s + b.quantity, 0);
      map[item] = `${total} Nos`;
    }
    return map;
  }, [itemOptions, bookStock]);

  const updateRow = (index: number, patch: Partial<OrderVoucherDraft['physicalItems'][number]>) => {
    const next = draft.physicalItems.map((row, idx) =>
      idx === index ? { ...row, ...patch } : row,
    );
    onChange({ physicalItems: next });
  };

  const openItemList = (index: number) => {
    picker.openPicker({
      id: `psItem-${index}`,
      title: 'List of Stock Items',
      options: ['End of List', ...itemOptions],
      optionRightLabels: stockRightLabels,
      selectedValue: draft.physicalItems[index]?.itemName ?? '',
      onSelect: (val) => {
        const clean = val === 'End of List' ? '' : val;
        updateRow(index, {
          itemName: clean,
          godown: clean ? draft.physicalItems[index]?.godown || godownOptions[0] || '' : '',
        });
        if (clean && index === 0) onFieldPicked?.('psItem-0', clean);
      },
    });
  };

  useEffect(() => {
    if (!autoOpenTarget) {
      lastAutoOpenedRef.current = null;
      return;
    }
    if (lastAutoOpenedRef.current === autoOpenTarget) return;
    if (autoOpenTarget === 'psItem-0') {
      lastAutoOpenedRef.current = autoOpenTarget;
      openItemList(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpenTarget]);

  return (
    <div className="relative flex-1 bg-[#f8faed] flex flex-col justify-between tally-stage-font text-[10.5px] text-[#111827] overflow-hidden min-h-0">
      <div className="flex-1 min-h-0 flex flex-col">
        <div className="px-2 py-1.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span
              data-walkthrough-target="ordTypeBadge"
              className={`bg-[#2c649c] text-white font-semibold px-3 py-[2px] text-[10.5px] min-w-[100px] text-center ${
                highlightTarget === 'ordTypeBadge' ? 'tally-target-active' : ''
              }`}
            >
              Physical Stock
            </span>
            <span className="font-semibold">
              No. <span className="ml-1.5 font-bold tabular-nums">{voucherNo}</span>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <label htmlFor="ps-date" className="text-[10px] text-[#475569]">Date:</label>
            <input
              id="ps-date"
              data-walkthrough-target="ordDate"
              type="text"
              value={draft.date}
              onChange={(e) => onChange({ date: e.target.value })}
              className={`w-[92px] text-right tabular-nums ${fieldCls(highlightTarget === 'ordDate')}`}
            />
          </div>
        </div>

        <div className="flex-1 min-h-0 flex flex-col border-t border-[#7fb2d4]">
          <div className="grid grid-cols-[1.5fr_1fr_0.8fr_0.9fr_0.8fr] border-b border-[#bfd6e8] font-bold px-2 py-1 text-[10px]">
            <span>Name of Item</span>
            <span>Godown</span>
            <span className="text-right">Book Stock</span>
            <span className="text-right">Physical Qty</span>
            <span className="text-right">Variance</span>
          </div>
          <div className="flex-1 overflow-y-auto px-2 py-1 space-y-1">
            {draft.physicalItems.map((row, index) => {
              const bookQty = row.itemName && row.godown ? getBookQty(row.itemName, row.godown) : 0;
              const physQty = row.quantity.trim() ? Number(row.quantity) : null;
              const variance = physQty !== null && Number.isFinite(physQty) ? physQty - bookQty : null;
              const gdRight: Record<string, string> = {};
              for (const gd of godownOptions) {
                gdRight[gd] = `${getBookQty(row.itemName, gd)} Nos`;
              }
              return (
                <div
                  key={index}
                  className="grid grid-cols-[1.5fr_1fr_0.8fr_0.9fr_0.8fr] gap-1 items-center"
                >
                  <TallyComboField
                    target={index === 0 ? 'psItem-0' : undefined}
                    ariaLabel={`Physical item ${index + 1}`}
                    value={row.itemName}
                    active={index === 0 && highlightTarget === 'psItem-0'}
                    isOpen={picker.activePickerId === `psItem-${index}`}
                    onOpen={() => openItemList(index)}
                    className="w-full"
                  />
                  <TallyComboField
                    ariaLabel={`Physical godown ${index + 1}`}
                    value={row.godown}
                    placeholder="Select"
                    active={false}
                    isOpen={picker.activePickerId === `psGd-${index}`}
                    onOpen={() =>
                      picker.openPicker({
                        id: `psGd-${index}`,
                        title: 'List of Godowns',
                        options: godownOptions,
                        optionRightLabels: gdRight,
                        selectedValue: row.godown,
                        onSelect: (val) => updateRow(index, { godown: val }),
                      })
                    }
                    className="w-full"
                  />
                  <span className="text-right tabular-nums text-[#475569]">
                    {row.itemName && row.godown ? `${bookQty} Nos` : '—'}
                  </span>
                  <input
                    type="text"
                    value={row.quantity}
                    placeholder="0"
                    onChange={(e) => updateRow(index, { quantity: e.target.value })}
                    className={`w-full text-right tabular-nums ${fieldCls(false)}`}
                  />
                  <span
                    className={`text-right font-bold tabular-nums pr-1 ${
                      variance === null
                        ? 'text-[#64748b]'
                        : variance < 0
                          ? 'text-[#be123c]'
                          : 'text-[#047857]'
                    }`}
                  >
                    {variance === null ? '—' : `${variance > 0 ? '+' : ''}${variance} Nos`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="mx-2 mb-1 px-2 py-1 bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-[10px]">
            {error}
          </div>
        )}
      </div>

      <div className="border-t border-[#bfd6e8] px-2 py-1.5 flex items-center gap-1.5 shrink-0">
        <label htmlFor="ps-narration" className="text-[10px] shrink-0">Narration:</label>
        <input
          id="ps-narration"
          type="text"
          value={draft.narration}
          onChange={(e) => onChange({ narration: e.target.value })}
          className={`flex-1 min-w-0 font-normal ${fieldCls(false)}`}
        />
      </div>

      {picker.renderPanel()}
    </div>
  );
};
