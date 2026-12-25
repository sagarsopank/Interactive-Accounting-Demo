import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Search, Calculator, Copy, Check, Download, Printer } from 'lucide-react';
import type {
  BillAllocation,
  BillRefType,
  F12ConfigSet,
  F12ContextKey,
  PendingBill,
  SandboxCompanyInfo,
  SandboxLedger,
  SandboxVoucher,
} from '../../types/sandbox';
import {
  buildGoToItems,
  evaluateCalculatorExpression,
  formatTallyAmount,
  getF12RowsForContext,
  isSettingVisible,
  sumBillAllocations,
  type GoToItem,
} from '../../utils/tallySandboxStore';

const F12_TITLES: Record<F12ContextKey, string> = {
  company: 'Company Creation / Alteration Configuration',
  ledger: 'Ledger Configuration',
  voucher: 'Voucher Entry Configuration',
  general: 'Report & General Configuration',
};

interface TallyF12ConfigureModalProps {
  open: boolean;
  context: F12ContextKey;
  config: F12ConfigSet;
  onChange: (next: F12ConfigSet) => void;
  onClose: () => void;
  readOnlyHint?: string;
}

export const TallyF12ConfigureModal: React.FC<TallyF12ConfigureModalProps> = ({
  open,
  context,
  config,
  onChange,
  onClose,
  readOnlyHint,
}) => {
  const [draft, setDraft] = useState<F12ConfigSet>(config);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setDraft(config);
      setActiveIndex(0);
    }
  }, [open, config, context]);

  const ctxObj = draft[context] as unknown as Record<string, boolean>;
  const rows = useMemo(() => {
    const all = getF12RowsForContext(context);
    return all.filter((r) => isSettingVisible(r.tier, Boolean(ctxObj.showMore), Boolean(ctxObj.showAll)));
  }, [context, ctxObj.showMore, ctxObj.showAll]);

  const toggleKey = (key: string, nextVal?: boolean) => {
    const current = Boolean(ctxObj[key]);
    const val = nextVal !== undefined ? nextVal : !current;
    setDraft((prev) => ({
      ...prev,
      [context]: {
        ...prev[context],
        [key]: val,
      },
    }));
  };

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }
      if ((e.ctrlKey && e.key.toLowerCase() === 'a') || (e.altKey && e.key.toLowerCase() === 'a')) {
        e.preventDefault();
        e.stopPropagation();
        onChange(draft);
        onClose();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(rows.length - 1, i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
      } else if (e.key.toLowerCase() === 'y' && rows[activeIndex]) {
        e.preventDefault();
        toggleKey(rows[activeIndex].key, true);
      } else if (e.key.toLowerCase() === 'n' && rows[activeIndex]) {
        e.preventDefault();
        toggleKey(rows[activeIndex].key, false);
      } else if (e.key === ' ' && rows[activeIndex]) {
        e.preventDefault();
        toggleKey(rows[activeIndex].key);
      }
    };
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  });

  if (!open) return null;

  let lastSection = '';

  return (
    <div
      className="absolute inset-0 z-50 bg-slate-900/25 flex items-start justify-center pt-10 px-4 tally-stage-font"
      role="dialog"
      aria-modal="true"
      aria-label="F12 Configuration"
    >
      <div className="w-full max-w-[660px] bg-white border border-[#5f8fb3] shadow-[0_12px_32px_rgba(15,23,42,0.3)] flex flex-col max-h-[82%]">
        <div className="bg-[#2c5d82] text-white px-3 py-1.5 flex items-center justify-between text-[12px] font-bold">
          <span>Configuration — {F12_TITLES[context]}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close configuration"
            className="hover:bg-[#3f759d] p-0.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Progressive disclosure header matching real TallyPrime F12 */}
        <div className="bg-[#eef5fb] border-b border-[#c5dced] px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer font-semibold text-[#0f3451]">
              <span>Show more configurations:</span>
              <button
                type="button"
                onClick={() => toggleKey('showMore')}
                className={`px-2 py-0.5 border text-[10.5px] font-bold cursor-pointer ${
                  ctxObj.showMore
                    ? 'bg-[#fff3b0] border-[#d6b32d] text-[#0f172a]'
                    : 'bg-white border-[#9bc1dd] text-[#475569]'
                }`}
              >
                {ctxObj.showMore ? 'Yes' : 'No'}
              </button>
            </label>
            <label className="flex items-center gap-2 cursor-pointer font-semibold text-[#0f3451]">
              <span>Show all configurations:</span>
              <button
                type="button"
                onClick={() => toggleKey('showAll')}
                className={`px-2 py-0.5 border text-[10.5px] font-bold cursor-pointer ${
                  ctxObj.showAll
                    ? 'bg-[#fff3b0] border-[#d6b32d] text-[#0f172a]'
                    : 'bg-white border-[#9bc1dd] text-[#475569]'
                }`}
              >
                {ctxObj.showAll ? 'Yes' : 'No'}
              </button>
            </label>
          </div>
          <span className="text-[10px] text-[#335b7a]">Press Y / N or click to toggle</span>
        </div>

        {readOnlyHint && (
          <div className="bg-[#fff8e6] border-b border-[#f0d38c] px-4 py-1.5 text-[10.5px] text-[#6b4410]">
            {readOnlyHint}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-4 py-2 divide-y divide-slate-100 text-[11.5px]">
          {rows.map((row, idx) => {
            const showSection = row.section !== lastSection;
            lastSection = row.section;
            const value = Boolean(ctxObj[row.key]);
            const isSelected = idx === activeIndex;
            return (
              <React.Fragment key={row.key}>
                {showSection && (
                  <div className="pt-2.5 pb-1 text-[10.5px] font-bold uppercase tracking-wider text-[#1e5c8e] border-b border-[#d5e6f2]">
                    {row.section}
                  </div>
                )}
                <div
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => toggleKey(row.key)}
                  className={`flex items-center justify-between gap-3 py-1.5 px-2 cursor-pointer transition-colors ${
                    isSelected ? 'bg-[#fff8c5]' : 'hover:bg-[#f4f9fd]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className={`text-[#0f172a] font-medium ${row.indent ? 'pl-4' : ''}`}>
                      {row.label}
                    </div>
                    <div className={`text-[10px] text-[#475569] truncate ${row.indent ? 'pl-4' : ''}`}>
                      {row.helpText}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-[#64748b] mr-1">:</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleKey(row.key, !value);
                      }}
                      className={`w-[44px] py-0.5 border text-[11px] font-bold text-center cursor-pointer ${
                        value
                          ? 'bg-[#e0f2fe] border-[#2563EB] text-[#0c4a6e]'
                          : 'bg-white border-slate-300 text-slate-600'
                      }`}
                    >
                      {value ? 'Yes' : 'No'}
                    </button>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>

        <div className="bg-[#dfeef9] border-t border-[#9bc1dd] px-3 py-2 flex items-center justify-between text-[11px]">
          <span className="text-[10px] text-[#335b7a]">
            Shortcuts: <b>Y</b>=Yes, <b>N</b>=No, <b>Ctrl+A</b>=Accept, <b>Esc</b>=Cancel
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1 bg-white border border-[#9bc1dd] text-[#0f172a] hover:bg-slate-50 cursor-pointer"
            >
              Cancel (Esc)
            </button>
            <button
              type="button"
              onClick={() => {
                onChange(draft);
                onClose();
              }}
              className="px-3.5 py-1 bg-[#152b3d] border border-[#152b3d] text-white font-semibold hover:bg-[#1f3d54] cursor-pointer"
            >
              Accept (Ctrl+A)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface TallyBillWiseModalProps {
  open: boolean;
  ledgerName: string;
  targetAmount: number;
  side: 'Dr' | 'Cr';
  defaultDate: string;
  pendingBills: PendingBill[];
  initialAllocations?: BillAllocation[];
  indianFormat: boolean;
  onSave: (allocations: BillAllocation[]) => void;
  onClose: () => void;
}

const REF_TYPES: BillRefType[] = ['New Ref', 'Agst Ref', 'Advance', 'On Account'];

export const TallyBillWiseModal: React.FC<TallyBillWiseModalProps> = ({
  open,
  ledgerName,
  targetAmount,
  side,
  defaultDate,
  pendingBills,
  initialAllocations,
  indianFormat,
  onSave,
  onClose,
}) => {
  const [rows, setRows] = useState<BillAllocation[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (initialAllocations && initialAllocations.length > 0) {
      setRows(initialAllocations);
    } else {
      setRows([
        {
          id: `ba-${Date.now()}`,
          refType: pendingBills.length > 0 && side === 'Dr' ? 'Agst Ref' : 'New Ref',
          billName:
            pendingBills.length > 0 && side === 'Dr'
              ? pendingBills[0].billName
              : `BILL/${new Date().getFullYear().toString().slice(-2)}/${Math.floor(Math.random() * 90 + 10)}`,
          dueDate: pendingBills.length > 0 && side === 'Dr' ? pendingBills[0].dueDate : defaultDate,
          amount: targetAmount,
          side,
        },
      ]);
    }
  }, [open, initialAllocations, pendingBills, side, defaultDate, targetAmount]);

  if (!open) return null;

  const allocatedTotal = sumBillAllocations(rows);
  const diff = Number((targetAmount - allocatedTotal).toFixed(2));

  const updateRow = (id: string, patch: Partial<BillAllocation>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    setError('');
  };

  const addRow = () => {
    const remaining = Math.max(0, Number((targetAmount - sumBillAllocations(rows)).toFixed(2)));
    setRows((prev) => [
      ...prev,
      {
        id: `ba-${Date.now()}-${prev.length}`,
        refType: 'New Ref',
        billName: '',
        dueDate: defaultDate,
        amount: remaining,
        side,
      },
    ]);
  };

  const handleSave = () => {
    const invalidName = rows.find((r) => r.refType !== 'On Account' && !r.billName.trim());
    if (invalidName) {
      setError('Enter a bill name/reference for every non-On Account row.');
      return;
    }
    if (Math.abs(diff) > 0.01) {
      setError(`Allocated total (${formatTallyAmount(allocatedTotal, indianFormat)}) must equal ${formatTallyAmount(targetAmount, indianFormat)}.`);
      return;
    }
    onSave(rows);
  };

  return (
    <div
      className="absolute inset-0 z-50 bg-slate-900/30 flex items-center justify-center p-4 tally-stage-font"
      role="dialog"
      aria-modal="true"
      aria-label={`Bill-wise Details for ${ledgerName}`}
    >
      <div className="w-full max-w-[700px] bg-white border border-[#5f8fb3] shadow-[0_12px_32px_rgba(15,23,42,0.3)] flex flex-col">
        <div className="bg-[#2c5d82] text-white px-3 py-1.5 flex items-center justify-between text-[12px] font-bold">
          <span>Bill-wise Details for: {ledgerName}</span>
          <span className="tabular-nums text-[11px] font-semibold text-[#e6f3fc]">
            Up to: {formatTallyAmount(targetAmount, indianFormat)} {side}
          </span>
        </div>

        <div className="p-3 space-y-2">
          {pendingBills.length > 0 && (
            <div className="bg-[#f0f7fc] border border-[#c5dced] px-2.5 py-1.5 text-[10.5px] text-[#0f3451]">
              <b>Pending Bills:</b>{' '}
              {pendingBills
                .map((b) => `${b.billName} (${formatTallyAmount(b.pendingAmount, indianFormat)} ${b.side}, due ${b.dueDate})`)
                .join('  •  ')}
            </div>
          )}

          <div className="overflow-x-auto border border-[#b0cfe5]">
            <table className="w-full text-[11px] border-collapse">
              <thead>
                <tr className="bg-[#dfeef9] text-[#0f3451] border-b border-[#9bc1dd]">
                  <th className="text-left px-2 py-1.5 font-bold">Type of Ref</th>
                  <th className="text-left px-2 py-1.5 font-bold">Name</th>
                  <th className="text-left px-2 py-1.5 font-bold">Due Date / Credit</th>
                  <th className="text-right px-2 py-1.5 font-bold">Amount</th>
                  <th className="text-center px-1.5 py-1.5 font-bold w-12">Dr/Cr</th>
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-b border-slate-200 bg-white">
                    <td className="p-1">
                      <select
                        value={row.refType}
                        onChange={(e) => {
                          const nextType = e.target.value as BillRefType;
                          updateRow(row.id, {
                            refType: nextType,
                            billName:
                              nextType === 'Agst Ref' && pendingBills[0]
                                ? pendingBills[0].billName
                                : nextType === 'On Account'
                                  ? ''
                                  : row.billName,
                          });
                        }}
                        className="w-full border border-[#9bc1dd] px-1.5 py-1 bg-[#fffdf0] text-[#0f172a] outline-none focus:border-[#2563EB]"
                      >
                        {REF_TYPES.map((rt) => (
                          <option key={rt} value={rt}>
                            {rt}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-1">
                      {row.refType === 'Agst Ref' && pendingBills.length > 0 ? (
                        <select
                          value={row.billName}
                          onChange={(e) => {
                            const bill = pendingBills.find((b) => b.billName === e.target.value);
                            updateRow(row.id, {
                              billName: e.target.value,
                              dueDate: bill?.dueDate ?? row.dueDate,
                              amount: bill ? Math.min(bill.pendingAmount, targetAmount) : row.amount,
                            });
                          }}
                          className="w-full border border-[#9bc1dd] px-1.5 py-1 bg-white outline-none focus:border-[#2563EB]"
                        >
                          {pendingBills.map((pb) => (
                            <option key={pb.billName} value={pb.billName}>
                              {pb.billName} ({formatTallyAmount(pb.pendingAmount, indianFormat)} {pb.side})
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          disabled={row.refType === 'On Account'}
                          value={row.billName}
                          onChange={(e) => updateRow(row.id, { billName: e.target.value })}
                          placeholder={row.refType === 'On Account' ? 'N/A' : 'e.g. INV/26-27/02'}
                          className="w-full border border-[#9bc1dd] px-1.5 py-1 outline-none focus:border-[#2563EB] disabled:bg-slate-100"
                        />
                      )}
                    </td>
                    <td className="p-1">
                      <input
                        type="text"
                        value={row.dueDate}
                        onChange={(e) => updateRow(row.id, { dueDate: e.target.value })}
                        placeholder="e.g. 30 Days"
                        className="w-full border border-[#9bc1dd] px-1.5 py-1 outline-none focus:border-[#2563EB]"
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="number"
                        step="0.01"
                        value={row.amount || ''}
                        onChange={(e) => updateRow(row.id, { amount: Number(e.target.value) || 0 })}
                        className="w-full border border-[#9bc1dd] px-1.5 py-1 text-right tabular-nums outline-none focus:border-[#2563EB]"
                      />
                    </td>
                    <td className="p-1 text-center font-bold text-[#0f3451]">
                      {row.side}
                    </td>
                    <td className="p-1 text-center">
                      {rows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setRows((prev) => prev.filter((r) => r.id !== row.id))}
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                          title="Remove row"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-[11px]">
            <button
              type="button"
              onClick={addRow}
              className="px-2.5 py-1 bg-[#f0f7fc] border border-[#9bc1dd] text-[#0f3451] hover:bg-[#dfeef9] font-medium cursor-pointer"
            >
              + Add Bill Line
            </button>
            <div className="tabular-nums flex items-center gap-4">
              <span>
                Allocated: <b>{formatTallyAmount(allocatedTotal, indianFormat)}</b>
              </span>
              <span className={Math.abs(diff) > 0.01 ? 'text-red-700 font-bold' : 'text-emerald-700 font-bold'}>
                {Math.abs(diff) > 0.01
                  ? `Difference: ${formatTallyAmount(diff, indianFormat)}`
                  : 'Balanced'}
              </span>
            </div>
          </div>

          {error && (
            <div className="text-[11px] bg-red-50 border border-red-200 text-red-700 px-2.5 py-1.5">
              {error}
            </div>
          )}
        </div>

        <div className="bg-[#dfeef9] border-t border-[#9bc1dd] px-3 py-2 flex items-center justify-end gap-2 text-[11px]">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 bg-white border border-[#9bc1dd] text-[#0f172a] hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-3.5 py-1 bg-[#152b3d] text-white font-semibold hover:bg-[#1f3d54] cursor-pointer"
          >
            Accept Bill Allocation
          </button>
        </div>
      </div>
    </div>
  );
};

interface TallyGoToPaletteProps {
  open: boolean;
  ledgers: SandboxLedger[];
  initialQuery?: string;
  onSelect: (item: GoToItem) => void;
  onClose: () => void;
}

export const TallyGoToPalette: React.FC<TallyGoToPaletteProps> = ({
  open,
  ledgers,
  initialQuery = '',
  onSelect,
  onClose,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery(initialQuery);
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open, initialQuery]);

  const items = useMemo(() => {
    const all = buildGoToItems(ledgers);
    const q = query.trim().toLowerCase();
    if (!q) return all;
    const prefix = all.filter((i) => i.label.toLowerCase().startsWith(q));
    const contains = all.filter(
      (i) => !i.label.toLowerCase().startsWith(q) && (i.label.toLowerCase().includes(q) || i.category.toLowerCase().includes(q)),
    );
    return [...prefix, ...contains];
  }, [ledgers, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="absolute inset-0 z-50 bg-slate-900/20 flex items-start justify-center pt-14 px-4 tally-stage-font"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Go To"
        className="w-full max-w-[440px] bg-[#dfeef9] border border-[#5f8fb3] shadow-[0_14px_34px_rgba(15,23,42,0.3)] flex flex-col max-h-[75%]"
      >
        <div className="bg-[#2c5d82] text-white px-3 py-1.5 flex items-center justify-between text-[11.5px] font-bold">
          <span>Go To / Switch To (Alt+G)</span>
          <button type="button" onClick={onClose} className="cursor-pointer hover:bg-[#3f759d] p-0.5">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-2 bg-white border-b border-[#b0cfe5] flex items-center gap-2">
          <Search className="w-3.5 h-3.5 text-[#1d5b91] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((i) => Math.min(items.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && items[selectedIndex]) {
                e.preventDefault();
                onSelect(items[selectedIndex]);
                onClose();
              }
            }}
            placeholder="Type report, voucher, ledger, or F11..."
            className="w-full text-[12px] outline-none text-[#0f172a]"
          />
        </div>

        <div className="overflow-y-auto py-1 text-[11.5px]">
          {items.length === 0 ? (
            <div className="px-3 py-4 text-center text-[#475569]">No matching screens or ledgers.</div>
          ) : (
            items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={() => {
                  onSelect(item);
                  onClose();
                }}
                className={`w-full px-3 py-1.5 flex items-center justify-between text-left cursor-pointer ${
                  idx === selectedIndex ? 'bg-[#fff3b0] text-[#0f172a] font-semibold' : 'text-[#0f172a] hover:bg-[#e9f4fc]'
                }`}
              >
                <span className="truncate">{item.label}</span>
                <span className="ml-2 shrink-0 text-[10px] text-[#335b7a] tabular-nums">
                  {item.shortcut ? item.shortcut : item.category}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

interface TallyDatePeriodModalProps {
  open: boolean;
  mode: 'date' | 'period';
  currentDate: string;
  periodLabel: string;
  onSave: (nextDate: string, nextPeriod: string) => void;
  onClose: () => void;
}

export const TallyDatePeriodModal: React.FC<TallyDatePeriodModalProps> = ({
  open,
  mode,
  currentDate,
  periodLabel,
  onSave,
  onClose,
}) => {
  const [dateVal, setDateVal] = useState(currentDate);
  const [periodVal, setPeriodVal] = useState(periodLabel);

  useEffect(() => {
    if (open) {
      setDateVal(currentDate);
      setPeriodVal(periodLabel);
    }
  }, [open, currentDate, periodLabel]);

  if (!open) return null;

  return (
    <div className="absolute inset-0 z-50 bg-slate-900/25 flex items-center justify-center p-4 tally-stage-font">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(dateVal.trim() || currentDate, periodVal.trim() || periodLabel);
          onClose();
        }}
        className="w-full max-w-[360px] bg-white border border-[#5f8fb3] shadow-[0_10px_28px_rgba(15,23,42,0.28)]"
      >
        <div className="bg-[#2c5d82] text-white px-3 py-1.5 flex items-center justify-between text-[11.5px] font-bold">
          <span>{mode === 'date' ? 'Change Current Date (F2)' : 'Change Period (Alt+F2)'}</span>
          <button type="button" onClick={onClose} className="cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="p-3.5 space-y-2.5 text-[11.5px]">
          <label className="block">
            <span className="font-semibold text-[#0f3451]">Current Date</span>
            <input
              type="text"
              value={dateVal}
              onChange={(e) => setDateVal(e.target.value)}
              placeholder="e.g. 15-Apr-26"
              className="mt-1 w-full border border-[#9bc1dd] px-2 py-1 bg-[#fffdf0] outline-none focus:border-[#2563EB]"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-[#0f3451]">Current Period</span>
            <input
              type="text"
              value={periodVal}
              onChange={(e) => setPeriodVal(e.target.value)}
              placeholder="e.g. 1-Apr-26 to 31-Mar-27"
              className="mt-1 w-full border border-[#9bc1dd] px-2 py-1 outline-none focus:border-[#2563EB]"
            />
          </label>
        </div>
        <div className="bg-[#dfeef9] border-t border-[#9bc1dd] px-3 py-2 flex justify-end gap-2 text-[11px]">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 bg-white border border-[#9bc1dd] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-3.5 py-1 bg-[#152b3d] text-white font-semibold cursor-pointer"
          >
            Accept
          </button>
        </div>
      </form>
    </div>
  );
};

interface TallyCalculatorPanelProps {
  open: boolean;
  onClose: () => void;
}

export const TallyCalculatorPanel: React.FC<TallyCalculatorPanelProps> = ({ open, onClose }) => {
  const [expr, setExpr] = useState('');
  const [history, setHistory] = useState<Array<{ expr: string; result: string; error?: boolean }>>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expr.trim()) return;
    const res = evaluateCalculatorExpression(expr);
    if (res.ok) {
      setHistory((prev) => [...prev.slice(-5), { expr, result: String(res.value) }]);
      setExpr('');
    } else {
      setHistory((prev) => [...prev.slice(-5), { expr, result: res.error, error: true }]);
    }
  };

  return (
    <div className="shrink-0 bg-[#f6fbff] border-t-2 border-[#5f8fb3] px-3 py-1.5 tally-stage-font text-[11px]">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-1.5 font-bold text-[#0f3451]">
          <Calculator className="w-3.5 h-3.5" />
          <span>Calculator (Ctrl+N)</span>
          <span className="font-normal text-[#475569] ml-2">Supports +, -, *, /, %, parentheses</span>
        </div>
        <button type="button" onClick={onClose} className="text-[#475569] hover:text-[#0f172a] cursor-pointer">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      {history.length > 0 && (
        <div className="max-h-[72px] overflow-y-auto mb-1 space-y-0.5 border border-[#d1e3f0] bg-white px-2 py-1 tabular-nums">
          {history.map((h, i) => (
            <div key={i} className="flex items-center justify-between gap-4">
              <span className="text-[#334155]">{h.expr}</span>
              <span className={h.error ? 'text-red-600 font-semibold' : 'text-[#0f3451] font-bold'}>
                = {h.result}
              </span>
            </div>
          ))}
        </div>
      )}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          placeholder="Example: 50000*10% or (12500+4500)*1.18"
          aria-label="Calculator expression"
          className="flex-1 bg-[#fffdf0] border border-[#9bc1dd] px-2 py-1 text-[11.5px] outline-none focus:border-[#2563EB] tabular-nums"
        />
        <button
          type="submit"
          className="px-3 py-1 bg-[#152b3d] text-white font-semibold cursor-pointer"
        >
          Compute
        </button>
      </form>
    </div>
  );
};

export type UtilityModalKey =
  | 'backup'
  | 'restore'
  | 'split'
  | 'sync'
  | 'import'
  | 'export'
  | 'share'
  | 'print'
  | 'help'
  | 'about'
  | 'reset'
  | null;

interface TallyUtilityModalProps {
  modalKey: UtilityModalKey;
  company?: SandboxCompanyInfo;
  ledgers?: SandboxLedger[];
  vouchers?: SandboxVoucher[];
  activeScreenTitle?: string;
  onConfirmReset?: () => void;
  onClose: () => void;
}

const SHORTCUT_GUIDE = [
  ['Alt + K', 'Open Company menu (Create/Alter, Features, Configure)'],
  ['Alt + G', 'Open Go To / Switch To anywhere in TallyPrime'],
  ['Alt + F', 'Focus SmartFind search bar'],
  ['F11', 'Company Features (Accounting, Inventory, GST, TDS, Payroll)'],
  ['F12', 'Configure active screen fields dynamically'],
  ['F2 / Alt+F2', 'Change Current Date / Financial Period'],
  ['F4 – F9', 'Switch Voucher types (Contra, Payment, Receipt, Journal, Sales, Purchase)'],
  ['Ctrl + N', 'Open / hide built-in Calculator bar'],
  ['Ctrl + A', 'Accept and save current screen immediately'],
  ['Esc', 'Close popup / return to Gateway of Tally'],
];

export const TallyUtilityModal: React.FC<TallyUtilityModalProps> = ({
  modalKey,
  company,
  ledgers = [],
  vouchers = [],
  activeScreenTitle = 'Gateway of Tally',
  onConfirmReset,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!modalKey) return null;

  const exportPayload = JSON.stringify(
    {
      company: company?.name ?? 'Tavish Electronics',
      period: company?.periodLabel ?? '1-Apr-26 to 31-Mar-27',
      ledgerCount: ledgers.length,
      voucherCount: vouchers.length,
      ledgers,
      vouchers,
    },
    null,
    2,
  );

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportPayload);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in some sandboxed contexts.
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([exportPayload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(company?.name ?? 'tally-sandbox').toLowerCase().replace(/\s+/g, '-')}-snapshot.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const TITLES: Record<Exclude<UtilityModalKey, null>, string> = {
    backup: 'Data Backup (Local Snapshot)',
    restore: 'Restore Company Data',
    split: 'Split Company Data',
    sync: 'Data Exchange & Online Services',
    import: 'Import Masters / Transactions',
    export: 'Export Company Snapshot (JSON)',
    share: 'Share Report (E-mail / WhatsApp)',
    print: `Print Preview — ${activeScreenTitle}`,
    help: 'TallyPrime Keyboard Shortcuts & Guide',
    about: 'About TallyPrime Interactive Workspace',
    reset: 'Reset Free Practice Sandbox?',
  };

  return (
    <div
      className="absolute inset-0 z-50 bg-slate-900/25 flex items-center justify-center p-4 tally-stage-font"
      role="dialog"
      aria-modal="true"
      aria-label={TITLES[modalKey]}
    >
      <div className="w-full max-w-[540px] bg-white border border-[#5f8fb3] shadow-[0_12px_32px_rgba(15,23,42,0.3)] flex flex-col max-h-[82%]">
        <div className="bg-[#2c5d82] text-white px-3 py-1.5 flex items-center justify-between text-[12px] font-bold">
          <span>{TITLES[modalKey]}</span>
          <button type="button" onClick={onClose} className="cursor-pointer hover:bg-[#3f759d] p-0.5">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto text-[11.5px] text-[#1e293b] space-y-3">
          {modalKey === 'help' && (
            <table className="w-full border border-[#c5dced] text-[11px]">
              <thead>
                <tr className="bg-[#dfeef9] text-[#0f3451]">
                  <th className="text-left px-2.5 py-1.5 w-[130px] border-b border-[#b0cfe5]">Shortcut</th>
                  <th className="text-left px-2.5 py-1.5 border-b border-[#b0cfe5]">Action</th>
                </tr>
              </thead>
              <tbody>
                {SHORTCUT_GUIDE.map(([key, desc]) => (
                  <tr key={key} className="border-b border-slate-100">
                    <td className="px-2.5 py-1 font-bold text-[#1d5b91] tabular-nums">{key}</td>
                    <td className="px-2.5 py-1">{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {(modalKey === 'export' || modalKey === 'backup') && (
            <>
              <p>
                Download or copy your current Sandbox snapshot ({ledgers.length} ledgers, {vouchers.length} vouchers).
                Changes are automatically persisted in your browser profile.
              </p>
              <pre className="bg-[#f8fafc] border border-[#cbd5e1] p-2.5 text-[10px] max-h-[190px] overflow-auto tabular-nums">
                {exportPayload}
              </pre>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="px-3 py-1 bg-[#152b3d] text-white font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download JSON
                </button>
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="px-3 py-1 bg-white border border-[#9bc1dd] text-[#0f3451] font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy JSON'}
                </button>
              </div>
            </>
          )}

          {modalKey === 'print' && (
            <div className="space-y-2.5">
              <div className="border border-[#cbd5e1] p-3 bg-[#fdfefe] space-y-1">
                <div className="text-[13px] font-bold text-center text-[#0f172a]">
                  {company?.name ?? 'Tavish Electronics'}
                </div>
                <div className="text-[10.5px] text-center text-[#475569]">
                  {company?.address ?? 'Andheri East, Mumbai'} · Period: {company?.periodLabel ?? '1-Apr-26 to 31-Mar-27'}
                </div>
                <div className="border-t border-slate-300 mt-2 pt-2 flex justify-between text-[11px]">
                  <span>Report: <b>{activeScreenTitle}</b></span>
                  <span>Masters: <b>{ledgers.length}</b> · Vouchers: <b>{vouchers.length}</b></span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-1 bg-[#152b3d] text-white font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Open Browser Print Dialog
              </button>
            </div>
          )}

          {modalKey === 'reset' && (
            <p>
              This will restore <b>Tavish Electronics</b> to its initial practice state (default F11/F12 options, 9 seeded
              ledgers, and 1 sample Journal voucher with pending bill <code>APX/26-27/01</code>). Your practical
              assignment progress will not be affected.
            </p>
          )}

          {modalKey === 'about' && (
            <p>
              <b>{company?.name ?? 'Tavish Electronics'}</b> ({company?.periodLabel ?? '1-Apr-26 to 31-Mar-27'}) is active
              in this Free Practice Sandbox. Switch screens freely using the Gateway, top menu keys (Alt+K/Y/Z/O/E/M/P),
              Go To (Alt+G), F11 Features, and F12 Configure.
            </p>
          )}

          {modalKey === 'restore' && (
            <p>
              Use <b>Reset Sandbox Company Data</b> under K: Company to revert to the clean sample dataset, or continue
              working—your profile automatically restores your latest saved state whenever you reopen the Sandbox.
            </p>
          )}

          {modalKey === 'split' && (
            <p>
              Financial year splitting creates a separate company volume per fiscal year (e.g., 1-Apr-26 to 31-Mar-27).
              You can practice changing the active period immediately using <b>Alt+F2</b>.
            </p>
          )}

          {modalKey === 'sync' && (
            <p>
              Offline educational mode active. e-Invoice, e-Way Bill, GST IMS reconciliation, and Tally.NET
              synchronisation menus are available to inspect workflow layout without connecting to live government servers.
            </p>
          )}

          {modalKey === 'import' && (
            <p>
              Create ledgers and vouchers interactively inside the Sandbox using <b>Create → Ledger</b> and{' '}
              <b>Vouchers (F4–F9)</b>. XML/Excel bulk import is previewed here in training mode.
            </p>
          )}

          {modalKey === 'share' && (
            <p>
              To share reports from the Free Practice Sandbox, use <b>E: Export → JSON Preview</b> or <b>P: Print</b>{' '}
              to generate a clean copy for review or assignment submission.
            </p>
          )}
        </div>

        <div className="bg-[#dfeef9] border-t border-[#9bc1dd] px-3 py-2 flex justify-end gap-2 text-[11px]">
          {modalKey === 'reset' && onConfirmReset && (
            <button
              type="button"
              onClick={() => {
                onConfirmReset();
                onClose();
              }}
              className="px-3 py-1 bg-red-700 text-white font-semibold hover:bg-red-800 cursor-pointer"
            >
              Confirm Reset
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1 bg-[#152b3d] text-white font-semibold hover:bg-[#1f3d54] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
