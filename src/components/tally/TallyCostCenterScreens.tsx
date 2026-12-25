import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { CostAllocationEntry } from '../../types/assignments';
import { formatInr, normalizeLabel, parseInrAmount } from '../../utils/assignmentsEngine';
import {
  applyListSearchChange,
  filterListOptions,
  isPrintableSearchKey,
  moveHighlightIndex,
  resolveHighlightedOption,
} from '../../utils/tallyListHelpers';
import { TallyDimmedGatewayBackdrop } from './TallyGatewayScreen';
import { TallyRightListPanel } from './TallyRightListPanel';

/* ============================================================================
 * 1. Cost Category Creation (matches image_d600de4c.png)
 * ============================================================================ */

interface TallyCostCategoryCreationScreenProps {
  companyName?: string;
  financialYear?: string;
  formState: {
    name: string;
    alias: string;
    allocateRevenue: 'Yes' | 'No';
    allocateNonRevenue: 'Yes' | 'No';
  };
  activeField?: 'ccCatName' | 'ccCatRev' | 'ccCatNonRev' | 'accept';
  highlightTarget?: string;
  onFieldChange: (key: 'name' | 'alias' | 'allocateRevenue' | 'allocateNonRevenue', value: string) => void;
  onFieldFocus?: (field: 'ccCatName' | 'ccCatRev' | 'ccCatNonRev') => void;
}

export const TallyCostCategoryCreationScreen: React.FC<TallyCostCategoryCreationScreenProps> = ({
  companyName,
  financialYear,
  formState,
  activeField,
  highlightTarget,
  onFieldChange,
  onFieldFocus,
}) => {
  const inputCls = (field: string) =>
    `px-1 h-[19px] text-[11px] font-bold text-[#111827] outline-none border ${
      highlightTarget === field
        ? 'bg-[#fdf2c6] border-[#2c649c] tally-target-active'
        : activeField === field
          ? 'bg-[#fdf2c6] border-[#2c649c]'
          : 'bg-transparent border-transparent focus:bg-[#fdf2c6] focus:border-[#2c649c]'
    }`;

  return (
    <div className="relative flex-1 overflow-hidden tally-stage-font flex">
      <TallyDimmedGatewayBackdrop companyName={companyName} financialYear={financialYear} />

      <div
        data-keep-clear="cost-category-panel"
        className="relative z-10 w-[29%] min-w-[268px] self-start bg-white border-r border-b border-[#64748b]/50 shadow-sm text-[10.5px] text-[#111827] px-2.5 pt-2 pb-4"
      >
        <div className="space-y-0.5 pb-6">
          <div className="flex items-center">
            <label htmlFor="cc-cat-name" className="w-[24%] text-[10.5px]">
              Name
            </label>
            <span className="mr-1">:</span>
            <input
              id="cc-cat-name"
              data-walkthrough-target="ccCatName"
              type="text"
              value={formState.name}
              onFocus={() => onFieldFocus?.('ccCatName')}
              onChange={(e) => onFieldChange('name', e.target.value)}
              className={`flex-1 min-w-0 ${inputCls('ccCatName')}`}
            />
          </div>
          <div className="flex items-center italic text-[#334155]">
            <label htmlFor="cc-cat-alias" className="w-[24%] text-[10.5px]">
              (alias)
            </label>
            <span className="mr-1">:</span>
            <input
              id="cc-cat-alias"
              type="text"
              value={formState.alias}
              onChange={(e) => onFieldChange('alias', e.target.value)}
              className="flex-1 min-w-0 italic font-normal px-1 h-[19px] text-[10.5px] outline-none border border-transparent focus:bg-[#fdf2c6] focus:border-[#2c649c]"
            />
          </div>
        </div>

        <div className="space-y-1.5 pt-1">
          <div className="flex items-center">
            <label htmlFor="cc-cat-rev" className="w-[60%] text-[10.5px]">
              Allocate Revenue Items
            </label>
            <span className="mr-1">:</span>
            <button
              id="cc-cat-rev"
              data-walkthrough-target="ccCatRev"
              type="button"
              onFocus={() => onFieldFocus?.('ccCatRev')}
              onClick={() =>
                onFieldChange('allocateRevenue', formState.allocateRevenue === 'Yes' ? 'No' : 'Yes')
              }
              className={`w-[36px] text-left cursor-pointer ${inputCls('ccCatRev')}`}
            >
              {formState.allocateRevenue}
            </button>
          </div>
          <div className="flex items-center">
            <label htmlFor="cc-cat-nonrev" className="w-[60%] text-[10.5px]">
              Allocate Non-revenue items
            </label>
            <span className="mr-1">:</span>
            <button
              id="cc-cat-nonrev"
              data-walkthrough-target="ccCatNonRev"
              type="button"
              onFocus={() => onFieldFocus?.('ccCatNonRev')}
              onClick={() =>
                onFieldChange(
                  'allocateNonRevenue',
                  formState.allocateNonRevenue === 'Yes' ? 'No' : 'Yes',
                )
              }
              className={`w-[36px] text-left cursor-pointer ${inputCls('ccCatNonRev')}`}
            >
              {formState.allocateNonRevenue}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. Cost Centre Creation (matches image_9dd4f176.png & image_47cae5f8.png)
 * ============================================================================ */

interface TallyCostCentreCreationScreenProps {
  companyName?: string;
  financialYear?: string;
  formState: {
    category: string;
    name: string;
    alias: string;
    under: string;
  };
  activeField?: 'ccCtrCategory' | 'ccCtrName' | 'accept';
  highlightTarget?: string;
  openListKey?: string | null;
  onFieldChange: (key: 'category' | 'name' | 'alias' | 'under', value: string) => void;
  onToggleCategoryList: () => void;
}

export const TallyCostCentreCreationScreen: React.FC<TallyCostCentreCreationScreenProps> = ({
  companyName,
  financialYear,
  formState,
  activeField,
  highlightTarget,
  openListKey,
  onFieldChange,
  onToggleCategoryList,
}) => {
  const inputCls = (field: string) =>
    `px-1 h-[19px] text-[11px] font-bold text-[#111827] outline-none border ${
      highlightTarget === field
        ? 'bg-[#fdf2c6] border-[#2c649c] tally-target-active'
        : activeField === field || openListKey === field
          ? 'bg-[#fdf2c6] border-[#2c649c]'
          : 'bg-transparent border-transparent focus:bg-[#fdf2c6] focus:border-[#2c649c]'
    }`;

  return (
    <div className="relative flex-1 overflow-hidden tally-stage-font flex">
      <TallyDimmedGatewayBackdrop companyName={companyName} financialYear={financialYear} />

      <div
        data-keep-clear="cost-centre-panel"
        className="relative z-10 w-[29%] min-w-[268px] self-start bg-white border-r border-b border-[#64748b]/50 shadow-sm text-[10.5px] text-[#111827] px-2.5 pt-2 pb-4"
      >
        <div className="flex items-center pb-2.5">
          <label htmlFor="cc-ctr-cat" className="w-[24%] text-[10.5px]">
            Category
          </label>
          <span className="mr-1">:</span>
          <button
            id="cc-ctr-cat"
            data-walkthrough-target="ccCtrCategory"
            type="button"
            role="combobox"
            aria-expanded={openListKey === 'ccCtrCategory'}
            aria-haspopup="listbox"
            onClick={onToggleCategoryList}
            className={`flex-1 min-w-0 text-left truncate cursor-pointer ${inputCls('ccCtrCategory')}`}
          >
            {formState.category || 'Primary Cost Category'}
          </button>
        </div>

        <div className="space-y-0.5 pb-6">
          <div className="flex items-center">
            <label htmlFor="cc-ctr-name" className="w-[24%] text-[10.5px]">
              Name
            </label>
            <span className="mr-1">:</span>
            <input
              id="cc-ctr-name"
              data-walkthrough-target="ccCtrName"
              type="text"
              value={formState.name}
              onChange={(e) => onFieldChange('name', e.target.value)}
              className={`flex-1 min-w-0 ${inputCls('ccCtrName')}`}
            />
          </div>
          <div className="flex items-center italic text-[#334155]">
            <label htmlFor="cc-ctr-alias" className="w-[24%] text-[10.5px]">
              (alias)
            </label>
            <span className="mr-1">:</span>
            <input
              id="cc-ctr-alias"
              type="text"
              value={formState.alias}
              onChange={(e) => onFieldChange('alias', e.target.value)}
              className="flex-1 min-w-0 italic font-normal px-1 h-[19px] text-[10.5px] outline-none border border-transparent focus:bg-[#fdf2c6] focus:border-[#2c649c]"
            />
          </div>
        </div>

        <div className="flex items-center pt-1">
          <span className="w-[24%] text-[10.5px]">Under</span>
          <span className="mr-1">:</span>
          <span className="font-bold text-[10.5px] px-1">♦ {formState.under || 'Primary'}</span>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. Cost Centre Allocations Modal (matches image_f419ef5b, 6d67c1c9, 3e00b71d)
 * ============================================================================ */

interface AllocationRowDraft {
  id: string;
  category: string;
  costCentre: string;
  amount: string;
}

interface TallyCostAllocationsModalProps {
  ledgerName: string;
  amount: number;
  side: 'Dr' | 'Cr';
  availableCategories: readonly string[];
  centresByCategory: Record<string, readonly string[]>;
  initialEntries?: CostAllocationEntry[];
  expectedEntries?: CostAllocationEntry[];
  onAccept: (entries: CostAllocationEntry[]) => void;
  onClose: () => void;
}

export const TallyCostAllocationsModal: React.FC<TallyCostAllocationsModalProps> = ({
  ledgerName,
  amount,
  side,
  availableCategories,
  centresByCategory,
  initialEntries,
  expectedEntries,
  onAccept,
  onClose,
}) => {
  const rowSeqRef = useRef(2);
  const [rows, setRows] = useState<AllocationRowDraft[]>(() => {
    if (initialEntries && initialEntries.length > 0) {
      return initialEntries.map((e, i) => ({
        id: `alloc-${i + 1}`,
        category: e.category,
        costCentre: e.costCentre,
        amount: String(e.amount),
      }));
    }
    return [{ id: 'alloc-1', category: '', costCentre: '', amount: '' }];
  });

  // Focus state: 'category' | 'centre' | 'amount'
  const [activeRowIdx, setActiveRowIdx] = useState(0);
  const [activeCol, setActiveCol] = useState<'category' | 'centre' | 'amount'>('category');
  const [listSearchQuery, setListSearchQuery] = useState('');
  const [listHighlightIdx, setListHighlightIdx] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const amountInputRef = useRef<HTMLInputElement>(null);

  const sortedCategories = useMemo(() => {
    const uniq = Array.from(new Set(availableCategories));
    return uniq.sort((a, b) => a.localeCompare(b));
  }, [availableCategories]);

  const currentRow = rows[activeRowIdx] ?? rows[0];
  const currentCategoryCentres = useMemo(() => {
    if (!currentRow?.category) return [];
    const exact = centresByCategory[currentRow.category] ?? [];
    return [...exact].sort((a, b) => a.localeCompare(b));
  }, [centresByCategory, currentRow?.category]);

  const activeListOptions = activeCol === 'category' ? sortedCategories : currentCategoryCentres;
  const filteredOptions = useMemo(
    () => filterListOptions(activeListOptions, listSearchQuery, 'smart'),
    [activeListOptions, listSearchQuery],
  );

  const allocatedSum = useMemo(
    () =>
      rows.reduce((sum, r) => {
        const n = parseInrAmount(r.amount);
        return sum + (Number.isFinite(n) && n > 0 ? n : 0);
      }, 0),
    [rows],
  );

  const remainingAmount = Math.max(0, Number((amount - allocatedSum).toFixed(2)));

  // Focus amount input when entering the amount column
  useEffect(() => {
    if (activeCol === 'amount') {
      window.requestAnimationFrame(() => {
        amountInputRef.current?.focus();
        amountInputRef.current?.select();
      });
    }
  }, [activeCol, activeRowIdx]);

  const handleSelectCategory = (cat: string) => {
    setErrorMsg(null);
    setRows((prev) =>
      prev.map((r, idx) =>
        idx === activeRowIdx
          ? {
              ...r,
              category: cat,
              costCentre: normalizeLabel(r.category) === normalizeLabel(cat) ? r.costCentre : '',
            }
          : r,
      ),
    );
    setListSearchQuery('');
    setListHighlightIdx(0);
    setActiveCol('centre');
  };

  const handleSelectCentre = (centre: string) => {
    setErrorMsg(null);
    const otherSum = rows.reduce((sum, r, idx) => {
      if (idx === activeRowIdx) return sum;
      const n = parseInrAmount(r.amount);
      return sum + (Number.isFinite(n) && n > 0 ? n : 0);
    }, 0);
    const suggested = Math.max(0, Number((amount - otherSum).toFixed(2)));
    setRows((prev) =>
      prev.map((r, idx) =>
        idx === activeRowIdx
          ? {
              ...r,
              costCentre: centre,
              amount: r.amount.trim() ? r.amount : suggested > 0 ? String(suggested) : '',
            }
          : r,
      ),
    );
    setListSearchQuery('');
    setListHighlightIdx(0);
    setActiveCol('amount');
  };

  const commitAndCheck = (candidateRows: AllocationRowDraft[]) => {
    const cleaned: CostAllocationEntry[] = candidateRows
      .filter(
        (r) =>
          r.category.trim() &&
          r.costCentre.trim() &&
          Number.isFinite(parseInrAmount(r.amount)) &&
          parseInrAmount(r.amount) > 0,
      )
      .map((r) => ({
        category: r.category.trim(),
        costCentre: r.costCentre.trim(),
        amount: parseInrAmount(r.amount),
      }));

    const sum = cleaned.reduce((s, e) => s + e.amount, 0);
    if (Math.abs(sum - amount) >= 0.01) {
      setErrorMsg(
        `Total allocated (₹${formatInr(sum)}) must equal ₹${formatInr(amount)}.`,
      );
      return false;
    }

    if (expectedEntries && expectedEntries.length > 0) {
      if (cleaned.length !== expectedEntries.length) {
        setErrorMsg(
          `Expected ${expectedEntries.length} cost centre row${expectedEntries.length === 1 ? '' : 's'} totaling ₹${formatInr(amount)}.`,
        );
        return false;
      }
      const used = new Array<boolean>(cleaned.length).fill(false);
      for (const exp of expectedEntries) {
        const matchIdx = cleaned.findIndex(
          (a, i) =>
            !used[i] &&
            normalizeLabel(a.category) === normalizeLabel(exp.category) &&
            normalizeLabel(a.costCentre) === normalizeLabel(exp.costCentre) &&
            Math.abs(a.amount - exp.amount) < 0.01,
        );
        if (matchIdx === -1) {
          setErrorMsg(
            `Expected ${exp.category} → ${exp.costCentre}: ₹${formatInr(exp.amount)}.`,
          );
          return false;
        }
        used[matchIdx] = true;
      }
    }

    onAccept(cleaned);
    return true;
  };

  const handleAmountEnter = () => {
    const currentAmt = parseInrAmount(currentRow.amount);
    if (!Number.isFinite(currentAmt) || currentAmt <= 0) {
      setErrorMsg('Enter an amount greater than 0.');
      return;
    }
    setErrorMsg(null);

    const nextSum = rows.reduce((sum, r) => {
      const n = parseInrAmount(r.amount);
      return sum + (Number.isFinite(n) && n > 0 ? n : 0);
    }, 0);

    if (nextSum + 0.01 < amount) {
      // More to allocate — spawn another row keeping the same Cost Category for speed!
      const nextIdx = activeRowIdx + 1;
      if (nextIdx < rows.length) {
        setActiveRowIdx(nextIdx);
        setActiveCol(rows[nextIdx].category ? 'centre' : 'category');
      } else {
        const newRow: AllocationRowDraft = {
          id: `alloc-${rowSeqRef.current++}`,
          category: currentRow.category,
          costCentre: '',
          amount: '',
        };
        setRows((prev) => [...prev, newRow]);
        setActiveRowIdx(nextIdx);
        setActiveCol('centre');
      }
      setListSearchQuery('');
      setListHighlightIdx(0);
      return;
    }

    commitAndCheck(rows);
  };

  // Capture-phase keyboard control so modal + right-docked lists always win
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (activeCol === 'amount') {
          setActiveCol('centre');
        } else if (activeCol === 'centre') {
          setActiveCol('category');
        } else {
          onClose();
        }
        return;
      }

      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'a' || e.code === 'KeyA')) {
        e.preventDefault();
        e.stopPropagation();
        commitAndCheck(rows);
        return;
      }

      if (activeCol === 'category' || activeCol === 'centre') {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          e.stopPropagation();
          setListHighlightIdx((i) => moveHighlightIndex(i, 1, filteredOptions.length));
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          e.stopPropagation();
          setListHighlightIdx((i) => moveHighlightIndex(i, -1, filteredOptions.length));
          return;
        }
        if (e.key === 'Backspace') {
          e.preventDefault();
          e.stopPropagation();
          const next = applyListSearchChange(
            activeListOptions,
            listSearchQuery.slice(0, -1),
            'smart',
          );
          setListSearchQuery(next.query);
          setListHighlightIdx(next.highlightedIndex);
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          const chosen = resolveHighlightedOption(filteredOptions, listHighlightIdx);
          if (!chosen) return;
          if (activeCol === 'category') handleSelectCategory(chosen);
          else handleSelectCentre(chosen);
          return;
        }
        if (isPrintableSearchKey(e) && !(e.key === ' ' && !listSearchQuery)) {
          e.preventDefault();
          e.stopPropagation();
          const next = applyListSearchChange(
            activeListOptions,
            listSearchQuery + e.key,
            'smart',
          );
          setListSearchQuery(next.query);
          setListHighlightIdx(next.highlightedIndex);
          return;
        }
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  });

  // Group hint showing expected rows inside modal footer if error happens
  const hintLabel = useMemo(() => {
    if (!expectedEntries || expectedEntries.length === 0) return '';
    return expectedEntries
      .map((e) => `${e.category} → ${e.costCentre} (₹${formatInr(e.amount).replace(/\.00$/, '')})`)
      .join(' · ');
  }, [expectedEntries]);

  return (
    <div
      data-keep-clear="cost-allocations-modal"
      role="dialog"
      aria-label={`Cost Allocations for ${ledgerName}`}
      className="absolute inset-0 bg-[#64748b]/45 z-30 flex items-center justify-center tally-stage-font"
    >
      {/* Centered vertical white modal matching image_f419ef5b.png */}
      <div className="relative w-[290px] sm:w-[310px] h-[88%] max-h-[500px] bg-white border border-[#64748b] shadow-xl flex flex-col text-[10.5px] text-[#111827]">
        {/* Header */}
        <div className="px-3 pt-2.5 pb-1.5 text-center border-b border-[#94a3b8]">
          <div className="text-[11px]">
            Cost Allocations for : <span className="font-bold">{ledgerName}</span>
          </div>
          <div className="text-[10.5px]">
            Up to: <span className="font-bold tabular-nums">₹ {formatInr(amount)} {side}</span>
          </div>
        </div>

        {/* Column Headers */}
        <div className="px-2.5 pt-1.5 pb-1 border-b border-[#cbd5e1] text-[10px]">
          <div className="font-bold text-[#111827]">Cost Category</div>
          <div className="flex items-center justify-between pl-8 font-bold text-[#111827]">
            <span>Name of Cost Centre</span>
            <span>Amount</span>
          </div>
        </div>

        {/* Allocation Rows */}
        <div className="flex-1 min-h-0 overflow-y-auto px-2.5 py-2 space-y-2">
          {rows.map((row, idx) => {
            const isRowActive = idx === activeRowIdx;
            const prevCat = idx > 0 ? rows[idx - 1].category : '';
            const showCategoryHeader = idx === 0 || row.category !== prevCat;
            return (
              <div key={row.id} className="space-y-0.5">
                {showCategoryHeader && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveRowIdx(idx);
                      setActiveCol('category');
                      setListSearchQuery('');
                      setListHighlightIdx(0);
                    }}
                    className={`w-full text-left px-1 h-[18px] text-[10.5px] font-bold border cursor-pointer truncate ${
                      isRowActive && activeCol === 'category'
                        ? 'bg-[#fdf2c6] border-[#2c649c]'
                        : 'bg-transparent border-transparent hover:bg-[#fdf2c6]/60'
                    }`}
                  >
                    {row.category || 'Primary Cost Category'}
                  </button>
                )}

                <div className="flex items-center justify-between pl-7 gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveRowIdx(idx);
                      setActiveCol(row.category ? 'centre' : 'category');
                      setListSearchQuery('');
                      setListHighlightIdx(0);
                    }}
                    className={`flex-1 min-w-0 text-left px-1 h-[18px] text-[10.5px] border cursor-pointer truncate ${
                      isRowActive && activeCol === 'centre'
                        ? 'bg-[#fdf2c6] border-[#2c649c] font-semibold'
                        : 'bg-transparent border-transparent hover:bg-[#fdf2c6]/60'
                    }`}
                  >
                    {row.costCentre || (row.category ? 'Select Cost Centre' : 'Primary')}
                  </button>

                  {isRowActive && activeCol === 'amount' ? (
                    <input
                      ref={amountInputRef}
                      type="text"
                      inputMode="decimal"
                      value={row.amount}
                      onChange={(e) => {
                        setErrorMsg(null);
                        const cleaned = e.target.value.replace(/[^0-9.,]/g, '');
                        setRows((prev) =>
                          prev.map((r, rIdx) => (rIdx === idx ? { ...r, amount: cleaned } : r)),
                        );
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          e.stopPropagation();
                          handleAmountEnter();
                        }
                      }}
                      className="w-[82px] h-[18px] px-1 text-right font-bold tabular-nums bg-[#fdf2c6] border border-[#2c649c] outline-none"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveRowIdx(idx);
                        setActiveCol('amount');
                      }}
                      className="w-[82px] h-[18px] px-1 text-right font-bold tabular-nums hover:bg-[#fdf2c6]/60 cursor-pointer"
                    >
                      {row.amount && Number.isFinite(parseInrAmount(row.amount))
                        ? formatInr(parseInrAmount(row.amount))
                        : remainingAmount > 0 && idx === rows.length - 1
                          ? formatInr(remainingAmount)
                          : ''}
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {errorMsg && (
            <div className="mt-2 px-2 py-1.5 bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-[10px] leading-snug rounded-[2px]">
              <div className="font-semibold">{errorMsg}</div>
              {hintLabel && <div className="mt-0.5 text-[9.5px] text-[#7f1d1d]">{hintLabel}</div>}
            </div>
          )}
        </div>

        {/* Bottom total & actions */}
        <div className="px-2.5 py-2 border-t border-[#cbd5e1] flex items-center justify-between gap-2 text-[10px]">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => commitAndCheck(rows)}
              className="px-2 py-0.5 bg-[#2c649c] text-white font-semibold hover:bg-[#235282] cursor-pointer"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-2 py-0.5 border border-[#9fbcd6] bg-[#eef6fc] hover:bg-[#dcebf7] cursor-pointer"
            >
              Esc
            </button>
          </div>
          <div className="border-t border-b-[3px] border-double border-[#475569] px-1.5 py-0.5 font-bold tabular-nums">
            {formatInr(allocatedSum || amount)}
          </div>
        </div>
      </div>

      {/* Right-docked List of Categories / List of Cost Centres */}
      {(activeCol === 'category' || activeCol === 'centre') && (
        <TallyRightListPanel
          title={activeCol === 'category' ? 'List of Categories' : 'List of Cost Centres'}
          options={filteredOptions}
          highlightedIndex={listHighlightIdx}
          selectedValue={activeCol === 'category' ? currentRow.category : currentRow.costCentre}
          searchQuery={listSearchQuery}
          utilityLinks={['Create']}
          diamondValues={[]}
          keepClearId="cost-alloc-list"
          onSearchChange={(q) => {
            const next = applyListSearchChange(activeListOptions, q, 'smart');
            setListSearchQuery(next.query);
            setListHighlightIdx(next.highlightedIndex);
          }}
          onHighlightIndexChange={setListHighlightIdx}
          onSelect={(val) =>
            activeCol === 'category' ? handleSelectCategory(val) : handleSelectCentre(val)
          }
          onClose={() => {
            if (activeCol === 'centre') setActiveCol('category');
            else onClose();
          }}
        />
      )}
    </div>
  );
};
