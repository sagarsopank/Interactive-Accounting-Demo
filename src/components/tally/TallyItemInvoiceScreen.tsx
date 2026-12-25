import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, Warehouse, X } from 'lucide-react';
import {
  VOUCHER_TYPE_META,
  type ItemGodownAllocation,
  type StockItemTaskItem,
  type VoucherKind,
} from '../../types/assignments';
import { formatInr, parseInrAmount } from '../../utils/assignmentsEngine';
import {
  formatQty,
  parseQty,
  type InvoiceDraftLine,
} from '../../utils/inventoryEngine';
import { TallyRightListPanel } from './TallyRightListPanel';

/* ============================================================================
 * 1. Stock Item Allocations Modal (matches real TallyPrime popup screenshot)
 * ============================================================================ */

interface ItemAllocationsModalProps {
  itemName: string;
  unit: string;
  decimalPlaces: number;
  defaultRate: string;
  godownOptions: readonly string[];
  godownBalances?: Record<string, number>;
  initialAllocations: ItemGodownAllocation[];
  highlightTarget?: string;
  onSave: (allocations: ItemGodownAllocation[], totalQty: number, avgRate: number) => void;
  onClose: () => void;
}

const ItemAllocationsModal: React.FC<ItemAllocationsModalProps> = ({
  itemName,
  unit,
  decimalPlaces,
  defaultRate,
  godownOptions,
  godownBalances = {},
  initialAllocations,
  highlightTarget,
  onSave,
  onClose,
}) => {
  const [rows, setRows] = useState<
    Array<{ id: string; godown: string; quantity: string; rate: string }>
  >(() => {
    if (initialAllocations.length > 0) {
      return initialAllocations.map((a, i) => ({
        id: `ga-${i}`,
        godown: a.godown,
        quantity: String(a.quantity),
        rate: String(a.rate),
      }));
    }
    return [
      {
        id: 'ga-0',
        godown: godownOptions[0] ?? 'Shop',
        quantity: '',
        rate: defaultRate,
      },
    ];
  });

  const totals = useMemo(() => {
    let qty = 0;
    let amt = 0;
    for (const r of rows) {
      const q = parseQty(r.quantity);
      const rt = parseInrAmount(r.rate);
      if (Number.isFinite(q) && q > 0) {
        qty += q;
        if (Number.isFinite(rt) && rt >= 0) amt += q * rt;
      }
    }
    return { qty: Number(qty.toFixed(3)), amt: Number(amt.toFixed(2)) };
  }, [rows]);

  const handleSave = () => {
    const cleaned: ItemGodownAllocation[] = [];
    for (const r of rows) {
      const q = parseQty(r.quantity);
      const rt = parseInrAmount(r.rate);
      if (!r.godown.trim() || !Number.isFinite(q) || q <= 0) continue;
      const safeRate = Number.isFinite(rt) && rt >= 0 ? rt : 0;
      cleaned.push({
        godown: r.godown.trim(),
        quantity: q,
        rate: safeRate,
        amount: Number((q * safeRate).toFixed(2)),
      });
    }
    const avgRate =
      totals.qty > 0 ? Number((totals.amt / totals.qty).toFixed(2)) : parseInrAmount(defaultRate) || 0;
    onSave(cleaned, totals.qty, avgRate);
  };

  return (
    <div
      className="absolute inset-0 z-50 bg-slate-900/25 flex items-center justify-center p-4 tally-stage-font"
      role="dialog"
      aria-label={`Item Allocations for ${itemName}`}
    >
      <div className="w-full max-w-[460px] bg-white border border-[#4f7ba5] shadow-2xl flex flex-col">
        <div className="px-3 py-1.5 bg-[#f1f5f9] border-b border-[#cbd5e1] flex items-center justify-between text-[11px] font-bold text-[#111827]">
          <span>Item Allocations for : {itemName}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Item Allocations"
            className="text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Columns matching real TallyPrime Item Allocations screenshot */}
        <div className="grid grid-cols-[34%_20%_18%_10%_18%] px-2.5 py-1 border-b border-[#cbd5e1] text-[10px] font-semibold text-[#334155] bg-[#f8fafc]">
          <span>Godown</span>
          <span className="text-right pr-1">Quantity</span>
          <span className="text-right pr-1">Rate</span>
          <span className="text-center">per</span>
          <span className="text-right">Amount</span>
        </div>

        <div className="p-2.5 space-y-1.5 min-h-[150px] max-h-[260px] overflow-y-auto">
          {rows.map((row, idx) => {
            const q = parseQty(row.quantity);
            const rt = parseInrAmount(row.rate);
            const lineAmt = Number.isFinite(q) && Number.isFinite(rt) ? q * rt : 0;
            const gdBal = godownBalances[row.godown];
            return (
              <div key={row.id} className="space-y-0.5">
                <div className="grid grid-cols-[34%_20%_18%_10%_18%] gap-1 items-center text-[10.5px]">
                  <select
                    data-walkthrough-target={`gaGodown-${idx}`}
                    value={row.godown}
                    onChange={(e) => {
                      const v = e.target.value;
                      setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, godown: v } : r)));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const next = e.currentTarget
                          .closest('[role="dialog"]')
                          ?.querySelector<HTMLInputElement>(`[data-walkthrough-target="gaQty-${idx}"]`);
                        next?.focus();
                      }
                    }}
                    className={`h-[22px] px-1 border bg-[#fdf2c6]/60 focus:bg-[#fdf2c6] focus:border-[#2c649c] outline-none font-semibold text-[#111827] cursor-pointer ${
                      highlightTarget === `gaGodown-${idx}`
                        ? 'bg-[#fdf2c6] border-[#2c649c] tally-target-active'
                        : 'border-[#cbd5e1]'
                    }`}
                  >
                    {godownOptions.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                  <input
                    data-walkthrough-target={`gaQty-${idx}`}
                    type="text"
                    inputMode="decimal"
                    value={row.quantity}
                    placeholder="0"
                    autoFocus={idx === rows.length - 1}
                    onChange={(e) => {
                      const v = e.target.value;
                      setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, quantity: v } : r)));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const next = e.currentTarget
                          .closest('[role="dialog"]')
                          ?.querySelector<HTMLInputElement>(`[data-walkthrough-target="gaRate-${idx}"]`);
                        next?.focus();
                      }
                    }}
                    className={`h-[22px] px-1 text-right tabular-nums font-bold border focus:bg-[#fdf2c6] focus:border-[#2c649c] outline-none ${
                      highlightTarget === `gaQty-${idx}`
                        ? 'bg-[#fdf2c6] border-[#2c649c] tally-target-active'
                        : 'border-[#cbd5e1]'
                    }`}
                  />
                  <input
                    data-walkthrough-target={`gaRate-${idx}`}
                    type="text"
                    inputMode="decimal"
                    value={row.rate}
                    placeholder="0.00"
                    onChange={(e) => {
                      const v = e.target.value;
                      setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, rate: v } : r)));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (idx < rows.length - 1) {
                          const next = e.currentTarget
                            .closest('[role="dialog"]')
                            ?.querySelector<HTMLSelectElement>(
                              `[data-walkthrough-target="gaGodown-${idx + 1}"]`,
                            );
                          next?.focus();
                        } else {
                          handleSave();
                        }
                      }
                    }}
                    className={`h-[22px] px-1 text-right tabular-nums border focus:bg-[#fdf2c6] focus:border-[#2c649c] outline-none ${
                      highlightTarget === `gaRate-${idx}`
                        ? 'bg-[#fdf2c6] border-[#2c649c] tally-target-active'
                        : 'border-[#cbd5e1]'
                    }`}
                  />
                  <span className="text-center text-[#475569]">{unit}</span>
                  <div className="flex items-center justify-end gap-1">
                    <span className="tabular-nums font-semibold text-[#111827]">
                      {formatInr(lineAmt)}
                    </span>
                    {rows.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setRows((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Remove godown row"
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
                {gdBal !== undefined && (
                  <div className="text-[9.5px] text-[#64748b] pl-1 tabular-nums">
                    Current in {row.godown}: {formatQty(gdBal, decimalPlaces)} {unit}
                  </div>
                )}
              </div>
            );
          })}

          <button
            type="button"
            data-walkthrough-target="gaAddRow"
            onClick={() => {
              const unused =
                godownOptions.find((g) => !rows.some((r) => r.godown === g)) ??
                godownOptions[0] ??
                'Shop';
              setRows((prev) => [
                ...prev,
                { id: `ga-${Date.now()}`, godown: unused, quantity: '', rate: defaultRate },
              ]);
            }}
            className={`mt-1.5 inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold text-[#2c649c] hover:bg-[#e6f2fa] rounded cursor-pointer ${
              highlightTarget === 'gaAddRow' ? 'tally-target-active bg-[#e6f2fa]' : ''
            }`}
          >
            <Plus className="w-3 h-3" aria-hidden="true" />
            <span>Add Godown</span>
          </button>
        </div>

        {/* Totals Footer */}
        <div className="grid grid-cols-[34%_20%_18%_10%_18%] px-2.5 py-1.5 border-t border-[#94a3b8] bg-[#f8fafc] text-[10.5px] font-bold text-[#111827] tabular-nums">
          <span>Total</span>
          <span className="text-right pr-1">
            {formatQty(totals.qty, decimalPlaces)} {unit}
          </span>
          <span />
          <span />
          <span className="text-right">{formatInr(totals.amt)}</span>
        </div>

        <div className="px-3 py-2 border-t border-[#cbd5e1] flex items-center justify-end gap-2 bg-[#f1f5f9]">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 text-[10.5px] font-semibold text-[#334155] border border-[#cbd5e1] bg-white hover:bg-slate-50 rounded cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            data-walkthrough-target="gaAccept"
            onClick={handleSave}
            className={`px-3.5 py-1 text-[10.5px] font-bold text-white bg-[#2c649c] hover:bg-[#1e4a76] rounded cursor-pointer ${
              highlightTarget === 'gaAccept' ? 'tally-target-active' : ''
            }`}
          >
            Accept Allocation
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. Item Invoice Voucher Screen (Purchase, Sales, Debit Note, Credit Note)
 * ============================================================================ */

function getWeekdayLabel(dateStr: string): string {
  const s = dateStr.trim();
  if (!s) return '';
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  // Match DD/MM/YYYY or DD-MM-YYYY
  const dmy = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = Number(dmy[2]) - 1;
    let year = Number(dmy[3]);
    if (year < 100) year += 2000;
    const dt = new Date(year, month, day);
    if (!Number.isNaN(dt.getTime())) return weekdays[dt.getDay()];
  }
  // Match D-MMM-YY or D-MMM-YYYY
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

function getInvoiceCanvasTint(voucherType: VoucherKind): string {
  if (voucherType === 'Purchase') return '#fdf4f8'; // pale blush matching TallyPrime Purchase
  if (voucherType === 'Sales') return '#f5fce9'; // pale sage-cream matching TallyPrime Sales
  if (voucherType === 'Debit Note') return '#fdf8ec';
  if (voucherType === 'Credit Note') return '#f2f8fd';
  return '#ffffff';
}

export interface TallyItemInvoiceScreenProps {
  voucherType: VoucherKind;
  voucherNo: string;
  invoiceRef: string;
  date: string;
  partyLedger: string;
  accountingLedger: string;
  partyBalanceLabel?: string;
  accountingBalanceLabel?: string;
  lines: InvoiceDraftLine[];
  narration: string;
  partyOptions: readonly string[];
  accountingLedgerOptions: readonly string[];
  stockItems: readonly StockItemTaskItem[];
  hasGodowns: boolean;
  godownOptions: readonly string[];
  stockBalances: Record<string, number>;
  godownBalances: Record<string, Record<string, number>>;
  highlightTarget?: string;
  autoOpenTarget?: string | null;
  onAllocModalChange?: (rowIndex: number | null) => void;
  onFieldPicked?: (fieldKey: string, pickedValue?: string) => void;
  onAllocAccepted?: (rowIndex: number) => void;
  onInvoiceRefChange: (val: string) => void;
  onDateChange: (val: string) => void;
  onPartyChange: (val: string) => void;
  onAccountingLedgerChange: (val: string) => void;
  onLinesChange: (nextLines: InvoiceDraftLine[]) => void;
  onNarrationChange: (val: string) => void;
}

export const TallyItemInvoiceScreen: React.FC<TallyItemInvoiceScreenProps> = ({
  voucherType,
  voucherNo,
  invoiceRef,
  date,
  partyLedger,
  accountingLedger,
  partyBalanceLabel,
  accountingBalanceLabel,
  lines,
  narration,
  partyOptions,
  accountingLedgerOptions,
  stockItems,
  hasGodowns,
  godownOptions,
  stockBalances,
  godownBalances,
  highlightTarget,
  autoOpenTarget,
  onAllocModalChange,
  onFieldPicked,
  onAllocAccepted,
  onInvoiceRefChange,
  onDateChange,
  onPartyChange,
  onAccountingLedgerChange,
  onLinesChange,
  onNarrationChange,
}) => {
  const [openList, setOpenList] = useState<
    | { kind: 'party' }
    | { kind: 'accounting' }
    | { kind: 'item'; rowIndex: number }
    | null
  >(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [allocRowIndex, setAllocRowIndex] = useState<number | null>(null);
  const [provideGstDetails, setProvideGstDetails] = useState(false);
  const [narrationFocused, setNarrationFocused] = useState(false);
  const lastAutoOpenedRef = React.useRef<string | null>(null);

  const updateAllocRow = (next: number | null) => {
    setAllocRowIndex(next);
    onAllocModalChange?.(next);
  };

  const meta = VOUCHER_TYPE_META[voucherType];
  const isPurchaseSide = voucherType === 'Purchase' || voucherType === 'Debit Note';
  const showRefRow = voucherType !== 'Sales';
  const refLabel =
    voucherType === 'Purchase'
      ? 'Supplier Invoice No.'
      : 'Original Invoice No.';
  const acctLabel = isPurchaseSide ? 'Purchase ledger' : 'Sales ledger';
  const canvasTint = getInvoiceCanvasTint(voucherType);
  const weekdayLabel = getWeekdayLabel(date);

  const stockMap = useMemo(() => {
    const m = new Map<string, StockItemTaskItem>();
    for (const s of stockItems) m.set(s.name, s);
    return m;
  }, [stockItems]);

  const activeListMeta = useMemo(() => {
    if (!openList) return null;
    const rawOptions =
      openList.kind === 'party'
        ? partyOptions
        : openList.kind === 'accounting'
          ? accountingLedgerOptions
          : ['End of List', ...stockItems.map((s) => s.name)];

    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? rawOptions.filter((opt) => opt.toLowerCase().includes(q))
      : rawOptions;

    const rightLabels: Record<string, string> = {};
    if (openList.kind === 'item') {
      for (const s of stockItems) {
        const bal = stockBalances[s.name] ?? 0;
        const dec = s.decimalPlaces ?? 0;
        rightLabels[s.name] = `${formatQty(bal, dec)} ${s.unit}`;
      }
    }

    return {
      title:
        openList.kind === 'item'
          ? 'List of Stock Items'
          : 'List of Ledger Accounts',
      options: filtered,
      rightLabels: openList.kind === 'item' ? rightLabels : undefined,
      selected:
        openList.kind === 'party'
          ? partyLedger
          : openList.kind === 'accounting'
            ? accountingLedger
            : lines[openList.rowIndex]?.itemName ?? '',
    };
  }, [
    openList,
    partyOptions,
    accountingLedgerOptions,
    stockItems,
    stockBalances,
    searchQuery,
    partyLedger,
    accountingLedger,
    lines,
  ]);

  const handleSelectListOption = (value: string) => {
    if (!openList) return;
    if (openList.kind === 'party') {
      onPartyChange(value);
      setOpenList(null);
      setSearchQuery('');
      onFieldPicked?.('invParty', value);
      return;
    }
    if (openList.kind === 'accounting') {
      onAccountingLedgerChange(value);
      setOpenList(null);
      setSearchQuery('');
      onFieldPicked?.('invAcct', value);
      return;
    }
    if (value === 'End of List') {
      setOpenList(null);
      setSearchQuery('');
      return;
    }
    const itemMeta = stockMap.get(value);
    const idx = openList.rowIndex;
    const updated = lines.map((line, i) =>
      i === idx
        ? {
            ...line,
            itemName: value,
            unit: itemMeta?.unit ?? line.unit,
          }
        : line,
    );
    onLinesChange(updated);
    setOpenList(null);
    setSearchQuery('');
    if (hasGodowns) {
      updateAllocRow(idx);
    } else {
      onFieldPicked?.(`invItem-${idx}`, value);
    }
  };

  // Auto-open the matching side list once whenever active field moves to a selector
  useEffect(() => {
    if (!autoOpenTarget) {
      lastAutoOpenedRef.current = null;
      return;
    }
    if (lastAutoOpenedRef.current === autoOpenTarget) return;
    if (autoOpenTarget === 'invParty') {
      lastAutoOpenedRef.current = autoOpenTarget;
      setOpenList({ kind: 'party' });
      setSearchQuery('');
      setHighlightedIndex(0);
      return;
    }
    if (autoOpenTarget === 'invAcct') {
      lastAutoOpenedRef.current = autoOpenTarget;
      setOpenList({ kind: 'accounting' });
      setSearchQuery('');
      setHighlightedIndex(0);
      return;
    }
    const itemMatch = autoOpenTarget.match(/^invItem-(\d+)$/);
    if (itemMatch) {
      const idx = Number(itemMatch[1]);
      lastAutoOpenedRef.current = autoOpenTarget;
      if (idx >= lines.length) {
        const extra: InvoiceDraftLine[] = [];
        for (let k = lines.length; k <= idx; k++) {
          extra.push({
            id: `inv-line-${Date.now()}-${k}`,
            itemName: '',
            quantity: '',
            rate: '',
            unit: stockItems[0]?.unit ?? 'Qty',
            godownAllocations: [],
          });
        }
        onLinesChange([...lines, ...extra]);
      }
      setOpenList({ kind: 'item', rowIndex: idx });
      setSearchQuery('');
      setHighlightedIndex(0);
    }
  }, [autoOpenTarget, lines, onLinesChange, stockItems]);

  useEffect(() => {
    if (!openList || !activeListMeta) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        setHighlightedIndex((prev) =>
          activeListMeta.options.length > 0 ? Math.min(prev + 1, activeListMeta.options.length - 1) : 0,
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        setHighlightedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        const chosen = activeListMeta.options[highlightedIndex] ?? activeListMeta.options[0];
        if (chosen) handleSelectListOption(chosen);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setOpenList(null);
        setSearchQuery('');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        setSearchQuery((prev) => prev.slice(0, -1));
        setHighlightedIndex(0);
      } else if (e.key.length === 1) {
        e.preventDefault();
        setSearchQuery((prev) => prev + e.key);
        setHighlightedIndex(0);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  });

  const totals = useMemo(() => {
    let totalQty = 0;
    let totalAmt = 0;
    const unitsSeen = new Set<string>();
    let dec = 0;
    for (const line of lines) {
      const q = parseQty(line.quantity);
      const r = parseInrAmount(line.rate);
      if (Number.isFinite(q) && q > 0) {
        totalQty += q;
        if (line.unit) unitsSeen.add(line.unit);
        const metaItem = stockMap.get(line.itemName);
        if (metaItem?.decimalPlaces && metaItem.decimalPlaces > dec) {
          dec = metaItem.decimalPlaces;
        }
      }
      if (Number.isFinite(q) && Number.isFinite(r) && q > 0 && r >= 0) {
        totalAmt += q * r;
      }
    }
    // Authentic TallyPrime rule: never sum quantities across mixed units (e.g. Ltrs + NOS)
    const singleUnit = unitsSeen.size === 1 ? Array.from(unitsSeen)[0] : '';
    return {
      qty: singleUnit ? Number(totalQty.toFixed(3)) : 0,
      amt: Number(totalAmt.toFixed(2)),
      unit: singleUnit,
      dec,
    };
  }, [lines, stockMap]);

  const addItemRow = () => {
    onLinesChange([
      ...lines,
      {
        id: `inv-line-${Date.now()}-${lines.length}`,
        itemName: '',
        quantity: '',
        rate: '',
        unit: stockItems[0]?.unit ?? 'Qty',
        godownAllocations: [],
      },
    ]);
  };

  const allocLine = allocRowIndex !== null ? lines[allocRowIndex] : null;
  const allocItemMeta = allocLine ? stockMap.get(allocLine.itemName) : undefined;

  const filledItemCount = lines.filter((l) => l.itemName.trim().length > 0).length;

  return (
    <div
      style={{ backgroundColor: canvasTint }}
      className="relative flex-1 overflow-hidden tally-stage-font flex flex-col select-none text-[#111827]"
    >
      {/* Authentic TallyPrime top header row (Voucher Type Badge + No. + Date/Weekday) */}
      <div className="shrink-0 px-3 pt-1.5 pb-1.5 text-[11px] leading-[1.35]">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0 flex-1">
            {/* Row 1: Blue Voucher Badge + No. X */}
            <div className="flex items-center gap-2.5">
              <span
                data-walkthrough-target="invTypeBadge"
                className={`inline-block min-w-[96px] h-[20px] leading-[20px] px-2 text-center text-[11px] font-bold text-white ${
                  highlightTarget === 'invTypeBadge' ? 'tally-target-active' : ''
                }`}
                style={{ backgroundColor: meta.badgeBg || '#3a6fa6' }}
              >
                {voucherType}
              </span>
              <span className="text-[#111827] text-[11px]">No.</span>
              <span className="font-bold tabular-nums text-[11px]">{voucherNo}</span>
            </div>

            {/* Row 2 (Purchase / Debit Note / Credit Note only — matches screenshots): Supplier Invoice No. + Date */}
            {showRefRow && (
              <div className="flex items-center gap-8 pt-0.5 text-[11px]">
                <div className="flex items-center min-w-[205px]">
                  <label htmlFor="inv-ref" className="w-[116px] shrink-0 text-[#111827]">
                    {refLabel}:
                  </label>
                  <input
                    id="inv-ref"
                    type="text"
                    value={invoiceRef}
                    onChange={(e) => onInvoiceRefChange(e.target.value)}
                    placeholder="—"
                    className="w-[90px] h-[18px] px-1 font-semibold bg-transparent border-0 focus:bg-[#fde8a0] focus:shadow-[inset_0_0_0_1px_#3b82f6] outline-none placeholder:text-[#9ca3af]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#111827] w-[52px]">Date</span>
                  <span>:</span>
                  <span className="font-normal tabular-nums">{date}</span>
                </div>
              </div>
            )}
          </div>

          {/* Right side: Bold Date over Weekday (matches both screenshots) */}
          <div className="text-right shrink-0 leading-[1.3]">
            <input
              id="inv-date"
              data-walkthrough-target="invDate"
              type="text"
              aria-label="Voucher Date"
              value={date}
              onChange={(e) => onDateChange(e.target.value)}
              className={`w-[104px] h-[19px] px-1 text-right text-[11.5px] font-bold tabular-nums outline-none bg-transparent border-0 focus:bg-[#fde8a0] focus:shadow-[inset_0_0_0_1px_#3b82f6] ${
                highlightTarget === 'invDate'
                  ? 'bg-[#fde8a0] shadow-[inset_0_0_0_1px_#3b82f6] tally-target-active'
                  : ''
              }`}
            />
            {weekdayLabel && (
              <div className="text-[10.5px] text-[#111827] pr-1">{weekdayLabel}</div>
            )}
          </div>
        </div>

        {/* Party A/c name + italic Current balance + Purchase/Sales ledger + italic Current balance */}
        <div className="mt-1 space-y-[1px] text-[11px] max-w-[540px]">
          <div className="flex items-center h-[19px]">
            <label htmlFor="inv-party" className="w-[108px] shrink-0 text-[#111827]">
              Party A/c name
            </label>
            <span className="w-[14px] shrink-0 text-center">:</span>
            <button
              id="inv-party"
              data-walkthrough-target="invParty"
              type="button"
              onClick={() => {
                setOpenList({ kind: 'party' });
                setSearchQuery('');
                setHighlightedIndex(0);
              }}
              className={`flex-1 min-w-0 h-[19px] px-1 text-left font-bold truncate cursor-pointer outline-none ${
                highlightTarget === 'invParty' || openList?.kind === 'party'
                  ? 'bg-[#fde8a0] shadow-[inset_0_0_0_1px_#3b82f6] tally-target-active'
                  : 'bg-transparent hover:bg-[#fde8a0]/60'
              }`}
            >
              {partyLedger || <span className="font-normal text-[#6b7280]">Select party...</span>}
            </button>
          </div>
          <div className="flex items-center h-[15px] text-[10px] italic text-[#374151]">
            <span className="w-[108px] shrink-0">Current balance</span>
            <span className="w-[14px] shrink-0 text-center not-italic">:</span>
            <span className="px-1 tabular-nums">{partyBalanceLabel ?? (partyLedger ? '—' : '')}</span>
          </div>

          <div className="flex items-center h-[19px] pt-[1px]">
            <label htmlFor="inv-acct" className="w-[108px] shrink-0 text-[#111827]">
              {acctLabel}
            </label>
            <span className="w-[14px] shrink-0 text-center">:</span>
            <button
              id="inv-acct"
              data-walkthrough-target="invAcct"
              type="button"
              onClick={() => {
                setOpenList({ kind: 'accounting' });
                setSearchQuery('');
                setHighlightedIndex(0);
              }}
              className={`flex-1 min-w-0 h-[19px] px-1 text-left font-bold truncate cursor-pointer outline-none ${
                highlightTarget === 'invAcct' || openList?.kind === 'accounting'
                  ? 'bg-[#fde8a0] shadow-[inset_0_0_0_1px_#3b82f6] tally-target-active'
                  : 'bg-transparent hover:bg-[#fde8a0]/60'
              }`}
            >
              {accountingLedger || (
                <span className="font-normal text-[#6b7280]">Select {acctLabel.toLowerCase()}...</span>
              )}
            </button>
          </div>
          <div className="flex items-center h-[15px] text-[10px] italic text-[#374151]">
            <span className="w-[108px] shrink-0">Current balance</span>
            <span className="w-[14px] shrink-0 text-center not-italic">:</span>
            <span className="px-1 tabular-nums">
              {accountingBalanceLabel ?? (accountingLedger ? '—' : '')}
            </span>
          </div>
        </div>
      </div>

      {/* Authentic Hairline-Ruled Column Header Strip (hides Qty/Rate/per/Amount before first item like TallyPrime EDU) */}
      <div className="shrink-0 grid grid-cols-[minmax(0,1fr)_12%_11%_6%_15%] items-center px-3 h-[21px] border-t border-b border-[#b9c4cc] text-[11px] font-bold text-[#111827]">
        <span>Name of Item</span>
        {filledItemCount > 0 ? (
          <>
            <span className="text-right pr-2">Quantity</span>
            <span className="text-right pr-2">Rate</span>
            <span className="text-left pl-0.5">per</span>
            <span className="text-right">Amount</span>
          </>
        ) : (
          <span className="col-span-4" />
        )}
      </div>

      {/* Borderless Scrollable Item Entry Canvas with full-width active row band */}
      <div className="flex-1 min-h-0 overflow-y-auto pt-2.5 pb-2">
        <div className="space-y-0.5">
          {lines.map((line, idx) => {
            const itemMeta = stockMap.get(line.itemName);
            const q = parseQty(line.quantity);
            const r = parseInrAmount(line.rate);
            const amt = Number.isFinite(q) && Number.isFinite(r) && q > 0 && r >= 0 ? q * r : 0;
            const dec = itemMeta?.decimalPlaces ?? 0;
            const isItemActive =
              highlightTarget === `invItem-${idx}` ||
              (openList?.kind === 'item' && openList.rowIndex === idx);
            const isQtyActive = highlightTarget === `invQty-${idx}`;
            const isRateActive = highlightTarget === `invRate-${idx}`;
            const isRowActive = isItemActive || isQtyActive || isRateActive;
            const rowBandClass = isRowActive
              ? voucherType === 'Sales' || voucherType === 'Credit Note'
                ? 'bg-[#fcefdc]'
                : 'bg-[#fdf5cc]'
              : '';

            return (
              <div key={line.id} className={`group px-3 ${rowBandClass}`}>
                <div className="grid grid-cols-[minmax(0,1fr)_12%_11%_6%_15%] items-center min-h-[21px] text-[11.5px]">
                  <div className="flex items-center gap-1.5 min-w-0 pr-2">
                    <button
                      type="button"
                      data-walkthrough-target={`invItem-${idx}`}
                      onClick={() => {
                        setOpenList({ kind: 'item', rowIndex: idx });
                        setSearchQuery('');
                        setHighlightedIndex(0);
                      }}
                      className={`h-[19px] px-1 text-left font-bold truncate cursor-pointer outline-none ${
                        isItemActive
                          ? 'w-[54%] min-w-[160px] bg-[#fce8a2] border border-[#43a1d5] tally-target-active'
                          : 'bg-transparent hover:bg-[#fce8a2]/70 max-w-full'
                      }`}
                    >
                      {line.itemName || (isItemActive ? '\u00A0' : '')}
                    </button>
                    {hasGodowns && line.itemName && (
                      <button
                        type="button"
                        data-walkthrough-target={`invGodownBtn-${idx}`}
                        onClick={() => updateAllocRow(idx)}
                        title="Allocate Godowns"
                        className={`h-[17px] px-1.5 text-[9.5px] font-semibold bg-[#e6f2fa] hover:bg-[#cde3f5] border border-[#9fbcd6] text-[#1e3a8a] inline-flex items-center gap-1 shrink-0 cursor-pointer ${
                          highlightTarget === `invGodownBtn-${idx}` ? 'tally-target-active' : ''
                        }`}
                      >
                        <Warehouse className="w-2.5 h-2.5" aria-hidden="true" />
                        <span>Godown</span>
                      </button>
                    )}
                    {lines.length > 1 && line.itemName && (
                      <button
                        type="button"
                        onClick={() => onLinesChange(lines.filter((_, i) => i !== idx))}
                        aria-label={`Remove item row ${idx + 1}`}
                        className="opacity-0 group-hover:opacity-100 focus:opacity-100 text-[#9ca3af] hover:text-rose-600 transition-opacity cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {filledItemCount > 0 ? (
                    <>
                      {/* Quantity */}
                      <div className="flex items-center justify-end pr-2">
                        {line.itemName || isQtyActive ? (
                          <div className="flex items-center justify-end w-full">
                            <input
                              type="text"
                              data-walkthrough-target={`invQty-${idx}`}
                              inputMode="decimal"
                              aria-label={`Quantity for row ${idx + 1}`}
                              value={line.quantity}
                              placeholder={isQtyActive ? (dec > 0 ? '0.000' : '') : ''}
                              onChange={(e) => {
                                const v = e.target.value;
                                onLinesChange(
                                  lines.map((l, i) => (i === idx ? { ...l, quantity: v } : l)),
                                );
                              }}
                              className={`w-[58px] h-[19px] px-1 text-right font-bold tabular-nums outline-none placeholder:text-[#9ca3af] placeholder:font-normal ${
                                isQtyActive
                                  ? 'bg-[#fce8a2] border border-[#43a1d5] tally-target-active'
                                  : 'bg-transparent border-0 focus:bg-[#fce8a2] focus:border focus:border-[#43a1d5]'
                              }`}
                            />
                            {line.quantity && line.unit && (
                              <span className="ml-1 font-bold text-[#111827] text-[11px] shrink-0">
                                {line.unit}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span />
                        )}
                      </div>

                      {/* Rate */}
                      <div className="flex items-center justify-end pr-2">
                        {line.itemName || isRateActive ? (
                          <input
                            type="text"
                            data-walkthrough-target={`invRate-${idx}`}
                            inputMode="decimal"
                            aria-label={`Rate for row ${idx + 1}`}
                            value={line.rate}
                            placeholder={isRateActive ? '0.00' : ''}
                            onChange={(e) => {
                              const v = e.target.value;
                              onLinesChange(
                                lines.map((l, i) => (i === idx ? { ...l, rate: v } : l)),
                              );
                            }}
                            className={`w-full h-[19px] px-1 text-right font-bold tabular-nums outline-none placeholder:text-[#9ca3af] placeholder:font-normal ${
                              isRateActive
                                ? 'bg-[#fce8a2] border border-[#43a1d5] tally-target-active'
                                : 'bg-transparent border-0 focus:bg-[#fce8a2] focus:border focus:border-[#43a1d5]'
                            }`}
                          />
                        ) : (
                          <span />
                        )}
                      </div>

                      {/* per Unit */}
                      <span className="text-left pl-0.5 text-[11px] font-bold text-[#111827] truncate">
                        {line.quantity || line.rate ? line.unit || '' : ''}
                      </span>

                      {/* Amount */}
                      <span className="text-right tabular-nums font-bold text-[#111827]">
                        {amt > 0 ? formatInr(amt) : ''}
                      </span>
                    </>
                  ) : (
                    <span className="col-span-4" />
                  )}
                </div>

                {/* Show godown allocation split only when actually allocated (no noisy stock sub-rows!) */}
                {line.godownAllocations && line.godownAllocations.length > 0 && (
                  <div className="pl-1 pb-0.5 text-[9.5px] italic text-[#1e3a8a] tabular-nums">
                    {line.godownAllocations
                      .map((g) => `${g.godown}: ${g.quantity} ${line.unit}`)
                      .join(' · ')}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Authentic TallyPrime inline subtotal rule directly under the Amount column */}
        {totals.amt > 0 && (
          <div className="px-3 grid grid-cols-[minmax(0,1fr)_12%_11%_6%_15%] items-center mt-1 text-[11.5px] font-bold tabular-nums">
            <span />
            <span />
            <span />
            <span />
            <span className="text-right border-t border-[#b9c4cc] pt-0.5">
              {formatInr(totals.amt)}
            </span>
          </div>
        )}

        {/* Quiet Add Item helper button tucked unobtrusively */}
        <div className="px-3 mt-1 flex justify-end">
          <button
            type="button"
            data-walkthrough-target="invAddRow"
            onClick={addItemRow}
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium text-[#2c649c] opacity-0 hover:opacity-100 focus:opacity-100 hover:bg-[#fce8a2]/70 rounded cursor-pointer transition-opacity ${
              highlightTarget === 'invAddRow' ? 'opacity-100 bg-[#fce8a2] tally-target-active' : ''
            }`}
          >
            <Plus className="w-3 h-3" aria-hidden="true" />
            <span>Add Item</span>
          </button>
        </div>
      </div>

      {/* Bottom Footer — Exact geometry of all 5 real TallyPrime EDU screenshots */}
      <div className="shrink-0 px-3 pb-2.5 pt-1 space-y-1.5">
        {/* Authentic GST/e-Way Bill details toggle row (visible once items exist, matches screenshots 4 & 5) */}
        {filledItemCount > 0 && totals.amt > 0 && (
          <div className="flex items-center text-[11px] text-[#111827]">
            <span className="w-[196px]">Provide GST/e-Way Bill details</span>
            <span className="mr-2">:</span>
            <button
              type="button"
              onClick={() => setProvideGstDetails((v) => !v)}
              className="font-bold px-1 hover:bg-[#fce8a2]/70 cursor-pointer"
            >
              {provideGstDetails ? 'Yes' : 'No'}
            </button>
          </div>
        )}

        <div className="grid grid-cols-[minmax(0,1fr)_12%_11%_6%_15%] items-end">
          {/* Left: Plain "Narration:" label — golden box appears ONLY when focused/active! */}
          <div className="pr-6 space-y-0.5 min-w-0">
            <label htmlFor="inv-narration" className="block text-[11px] text-[#111827]">
              Narration:
            </label>
            <textarea
              id="inv-narration"
              data-walkthrough-target="invNarration"
              rows={2}
              value={narration}
              onFocus={() => setNarrationFocused(true)}
              onBlur={() => setNarrationFocused(false)}
              onChange={(e) => onNarrationChange(e.target.value)}
              className={`w-full h-[34px] px-1.5 py-0.5 text-[11px] text-[#111827] resize-none outline-none leading-[1.3] transition-colors ${
                highlightTarget === 'invNarration' || narrationFocused || narration.length > 0
                  ? 'bg-[#fce8a2] border border-[#43a1d5] tally-target-active'
                  : 'bg-transparent border border-transparent hover:border-[#b9c4cc]/60'
              }`}
            />
          </div>

          {/* Right: Hairline top rule + double hairline bottom rule directly under Qty through Amount */}
          <div className="col-span-4 pb-[16px]">
            <div className="grid grid-cols-[27.27%_25%_13.64%_34.09%] items-center border-t border-[#b9c4cc] border-b-[3px] border-b-[#9aa7b0] border-double h-[21px] text-[11.5px] tabular-nums">
              <span className="text-right pr-2 text-[#111827] font-normal whitespace-nowrap">
                {totals.qty > 0 && totals.unit
                  ? `${formatQty(totals.qty, totals.dec)} ${totals.unit}`
                  : ''}
              </span>
              <span />
              <span />
              <span className="text-right font-bold italic text-[#111827] whitespace-nowrap">
                {totals.amt > 0 ? formatInr(totals.amt) : ''}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right-side TallyPrime List Panel — authentic two-column Stock Items list with italic balances */}
      {openList && activeListMeta && (
        <TallyRightListPanel
          title={activeListMeta.title}
          options={activeListMeta.options}
          optionRightLabels={activeListMeta.rightLabels}
          highlightedIndex={highlightedIndex}
          selectedValue={activeListMeta.selected}
          searchQuery={searchQuery}
          utilityLinks={['Create']}
          minimalChrome={openList.kind === 'item'}
          onSearchChange={setSearchQuery}
          onHighlightIndexChange={setHighlightedIndex}
          onSelect={handleSelectListOption}
          onClose={() => {
            setOpenList(null);
            setSearchQuery('');
          }}
        />
      )}

      {/* Godown Allocations Modal (Ganesh Book Depot) */}
      {allocRowIndex !== null && allocLine && allocLine.itemName && (
        <ItemAllocationsModal
          itemName={allocLine.itemName}
          unit={allocLine.unit || allocItemMeta?.unit || 'Qty'}
          decimalPlaces={allocItemMeta?.decimalPlaces ?? 0}
          defaultRate={allocLine.rate}
          godownOptions={godownOptions}
          godownBalances={godownBalances[allocLine.itemName] ?? {}}
          initialAllocations={allocLine.godownAllocations ?? []}
          highlightTarget={highlightTarget}
          onSave={(allocs, totalQty, avgRate) => {
            onLinesChange(
              lines.map((l, i) =>
                i === allocRowIndex
                  ? {
                      ...l,
                      godownAllocations: allocs,
                      quantity: totalQty > 0 ? String(totalQty) : l.quantity,
                      rate: avgRate > 0 ? String(avgRate) : l.rate,
                    }
                  : l,
              ),
            );
            updateAllocRow(null);
            onAllocAccepted?.(allocRowIndex);
          }}
          onClose={() => updateAllocRow(null)}
        />
      )}
    </div>
  );
};
