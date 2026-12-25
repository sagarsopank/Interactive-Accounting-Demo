import React from 'react';
import type { BillRefMode, CostAllocationEntry, VoucherKind } from '../../types/assignments';
import { formatInr, parseInrAmount } from '../../utils/assignmentsEngine';

export interface TallyVoucherLine {
  id: string;
  side: 'Dr' | 'Cr';
  ledger: string;
  amount: string;
}

export type TallyBillMethod = BillRefMode | 'Advance' | 'On Account';

interface TallyAccountingVoucherScreenProps {
  voucherType: VoucherKind;
  voucherNo: string;
  dateValue: string;
  weekdayLabel?: string;
  lines: TallyVoucherLine[];
  narration: string;
  highlightTarget?: string;
  openListTarget?: string | null;
  acceptConfirmOpen?: boolean;
  isOverlayOpen?: boolean;
  narrationFocused?: boolean;
  billAllocation?: {
    enabled: boolean;
    confirmed?: boolean;
    partyLedger?: string;
    refType: TallyBillMethod;
    refNo: string;
    amount?: number;
    side?: 'Dr' | 'Cr';
    pendingNote?: string;
  };
  onDateClick?: () => void;
  onLedgerClick: (lineId: string) => void;
  onSideToggle?: (lineId: string) => void;
  onAmountChange: (lineId: string, value: string) => void;
  onAmountEnter?: (lineId: string) => void;
  onNarrationChange: (value: string) => void;
  onNarrationEnter?: () => void;
  onBillClick?: () => void;
  onConfirmAccept?: () => void;
  onCancelAccept?: () => void;
  getCurBalance?: (ledgerName: string) => string | undefined;
  costAllocationsByLineId?: Record<string, CostAllocationEntry[]>;
  onCostAllocationClick?: (lineId: string) => void;
}

function getWeekdayLabel(dateStr: string): string {
  const cleaned = dateStr.trim().replace(/-/g, ' ');
  const parsed = Date.parse(cleaned);
  if (Number.isNaN(parsed)) return '';
  return new Date(parsed).toLocaleDateString('en-IN', { weekday: 'long' });
}

export const TallyAccountingVoucherScreen: React.FC<TallyAccountingVoucherScreenProps> = ({
  voucherType,
  voucherNo,
  dateValue,
  weekdayLabel,
  lines,
  narration,
  highlightTarget,
  openListTarget,
  acceptConfirmOpen = false,
  isOverlayOpen = false,
  billAllocation,
  onDateClick,
  onLedgerClick,
  onSideToggle,
  onAmountChange,
  onAmountEnter,
  onNarrationChange,
  onNarrationEnter,
  onBillClick,
  onConfirmAccept,
  onCancelAccept,
  getCurBalance,
  costAllocationsByLineId,
  onCostAllocationClick,
}) => {
  const anyOverlayOpen = Boolean(isOverlayOpen || openListTarget || acceptConfirmOpen);
  const drTotal = lines
    .filter((l) => l.side === 'Dr')
    .reduce((sum, l) => {
      const n = parseInrAmount(l.amount);
      return sum + (Number.isFinite(n) ? n : 0);
    }, 0);
  const crTotal = lines
    .filter((l) => l.side === 'Cr')
    .reduce((sum, l) => {
      const n = parseInrAmount(l.amount);
      return sum + (Number.isFinite(n) ? n : 0);
    }, 0);
  const isBalanced = drTotal > 0 && Math.abs(drTotal - crTotal) < 0.01;
  const computedWeekday = weekdayLabel ?? getWeekdayLabel(dateValue);

  const isDateActive = highlightTarget === 'vchDate';
  const isBillActive = highlightTarget === 'billRef';
  const isNarrationActive = highlightTarget === 'vchNarration';

  return (
    <div className="relative flex-1 bg-[#f8faed] flex flex-col justify-between tally-stage-font text-[11px] text-[#111827] overflow-hidden min-h-0">
      <div className="flex-1 min-h-0 flex flex-col">
        {/* Authentic TallyPrime voucher badge + No. + F2 Date header */}
        <div className="px-2 py-1.5 flex items-start justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span
              data-walkthrough-target="vchTypeBadge"
              className={`bg-[#2c649c] text-white font-semibold px-3 py-[2px] text-[10.5px] min-w-[92px] text-center ${
                highlightTarget === 'vchTypeBadge' ? 'tally-target-active' : ''
              }`}
            >
              {voucherType}
            </span>
            <span className="text-[10.5px] font-semibold">
              No. <span className="ml-2 font-bold tabular-nums">{voucherNo}</span>
            </span>
          </div>

          <div className="text-right pr-1">
            <button
              id="tally-vch-date"
              type="button"
              data-walkthrough-target="vchDate"
              onClick={onDateClick}
              className={`min-w-[106px] text-right font-bold tabular-nums px-1.5 h-[19px] leading-[17px] border cursor-pointer ${
                isDateActive
                  ? 'bg-[#fdf2c6] border-transparent tally-target-active'
                  : 'bg-transparent border-transparent hover:bg-[#fdf2c6] hover:border-[#2c649c]'
              }`}
              title="Change Date (F2)"
            >
              {dateValue}
            </button>
            {computedWeekday && (
              <div className="text-[9.5px] text-[#334155] pr-1.5 leading-tight">{computedWeekday}</div>
            )}
          </div>
        </div>

        {/* Column headers matching real TallyPrime screenshots */}
        <div className="grid grid-cols-[1fr_118px_118px] border-t border-b border-[#b9b491] px-2.5 py-[3px] text-[10.5px] font-bold shrink-0">
          <span>Particulars</span>
          <span className="text-right pr-2">Debit</span>
          <span className="text-right pr-2">Credit</span>
        </div>

        {/* Authentic TallyPrime voucher rows (auto-spawned via Enter, no + Add Dr/Cr buttons) */}
        <div
          data-keep-clear="voucher-rows"
          className="flex-1 min-h-0 overflow-y-auto px-2.5 pt-2 pb-2 space-y-1"
        >
          {lines.map((line, idx) => {
            const ledgerTarget = `vchLedger-${line.id}`;
            const amountTarget = `vchAmount-${line.id}`;
            const isLedgerActive = highlightTarget === ledgerTarget;
            const isAmountActive = highlightTarget === amountTarget;
            const isListOpen = openListTarget === line.id;
            const curBal = line.ledger ? getCurBalance?.(line.ledger) : undefined;
            const matchesBillParty = Boolean(
              billAllocation?.enabled &&
                billAllocation.confirmed &&
                line.ledger &&
                billAllocation.partyLedger &&
                line.ledger.trim().toLowerCase() === billAllocation.partyLedger.trim().toLowerCase(),
            );
            const numericAmt = parseInrAmount(line.amount);
            const rowAmtDisplay =
              Number.isFinite(numericAmt) && numericAmt > 0 ? numericAmt : undefined;

            return (
              <div key={line.id}>
                <div
                  className={`grid grid-cols-[1fr_118px_118px] items-center py-[1px] ${
                    isLedgerActive || isListOpen ? 'bg-[#fdf2c6]/60' : ''
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <button
                      type="button"
                      onClick={onSideToggle ? () => onSideToggle(line.id) : undefined}
                      className={`w-[20px] text-left font-semibold shrink-0 ${
                        onSideToggle ? 'cursor-pointer hover:text-[#2c649c]' : 'cursor-default'
                      }`}
                      title={onSideToggle ? 'Click to switch Dr / Cr' : undefined}
                    >
                      {line.side}
                    </button>

                    <button
                      id={`vch-ledger-${line.id}`}
                      data-walkthrough-target={ledgerTarget}
                      type="button"
                      role="combobox"
                      aria-expanded={isListOpen}
                      aria-haspopup="listbox"
                      aria-label={`${line.side} Ledger row ${idx + 1}`}
                      onClick={() => onLedgerClick(line.id)}
                      onKeyDown={(e) => {
                        if (
                          !anyOverlayOpen &&
                          (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === 'ArrowUp')
                        ) {
                          e.preventDefault();
                          e.stopPropagation();
                          onLedgerClick(line.id);
                        }
                      }}
                      className={`w-[60%] min-w-[160px] max-w-[380px] h-[19px] px-1 text-left font-bold truncate border cursor-pointer outline-none ${
                        isLedgerActive
                          ? 'bg-[#fdf2c6] border-[#2c649c] tally-target-active'
                          : isListOpen
                            ? 'bg-[#fdf2c6] border-[#2c649c]'
                            : 'bg-transparent border-transparent hover:bg-[#fdf2c6]/60 focus:bg-[#fdf2c6] focus:border-[#2c649c]'
                      }`}
                    >
                      {line.ledger || ''}
                    </button>
                  </div>

                  {/* Debit Column */}
                  <div className="text-right pr-1">
                    {line.side === 'Dr' && (
                      <input
                        id={`vch-amount-${line.id}`}
                        data-walkthrough-target={amountTarget}
                        type="text"
                        inputMode="decimal"
                        value={line.amount}
                        onChange={(e) =>
                          onAmountChange(line.id, e.target.value.replace(/[^0-9.,]/g, ''))
                        }
                        onKeyDown={(e) => {
                          if (!anyOverlayOpen && e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            e.stopPropagation();
                            onAmountEnter?.(line.id);
                          }
                        }}
                        aria-label={`Debit amount for ${line.ledger || `row ${idx + 1}`}`}
                        className={`w-[104px] h-[19px] px-1 text-right font-bold tabular-nums border outline-none ${
                          isAmountActive
                            ? 'bg-[#fdf2c6] border-[#2c649c] tally-target-active'
                            : line.ledger && !line.amount
                              ? 'bg-[#fdf2c6]/70 border-[#2c649c]/70 focus:bg-[#fdf2c6] focus:border-[#2c649c]'
                              : 'bg-transparent border-transparent focus:bg-[#fdf2c6] focus:border-[#2c649c]'
                        }`}
                      />
                    )}
                  </div>

                  {/* Credit Column */}
                  <div className="text-right pr-1">
                    {line.side === 'Cr' && (
                      <input
                        id={`vch-amount-${line.id}`}
                        data-walkthrough-target={amountTarget}
                        type="text"
                        inputMode="decimal"
                        value={line.amount}
                        onChange={(e) =>
                          onAmountChange(line.id, e.target.value.replace(/[^0-9.,]/g, ''))
                        }
                        onKeyDown={(e) => {
                          if (!anyOverlayOpen && e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            e.stopPropagation();
                            onAmountEnter?.(line.id);
                          }
                        }}
                        aria-label={`Credit amount for ${line.ledger || `row ${idx + 1}`}`}
                        className={`w-[104px] h-[19px] px-1 text-right font-bold tabular-nums border outline-none ${
                          isAmountActive
                            ? 'bg-[#fdf2c6] border-[#2c649c] tally-target-active'
                            : line.ledger && !line.amount
                              ? 'bg-[#fdf2c6]/70 border-[#2c649c]/70 focus:bg-[#fdf2c6] focus:border-[#2c649c]'
                              : 'bg-transparent border-transparent focus:bg-[#fdf2c6] focus:border-[#2c649c]'
                        }`}
                      />
                    )}
                  </div>
                </div>

                {/* Authentic italic Current Balance subtitle under ledger */}
                {curBal && (
                  <div className="pl-[34px] text-[9.5px] italic text-[#334155] leading-tight">
                    Cur Bal:&nbsp;&nbsp;{curBal}
                  </div>
                )}

                {/* Authentic indented Bill-wise Details sub-line matching real TallyPrime screenshots */}
                {matchesBillParty && billAllocation && (
                  <div className="pl-[26px] mt-0.5">
                    <button
                      type="button"
                      data-walkthrough-target="billRef"
                      onClick={onBillClick}
                      className={`inline-flex items-center gap-6 px-1 py-[1px] text-[10px] cursor-pointer border ${
                        isBillActive
                          ? 'bg-[#fdf2c6] border-[#2c649c] tally-target-active'
                          : 'bg-transparent border-transparent hover:bg-[#fdf2c6]/70'
                      }`}
                    >
                      <span className="font-normal text-[#111827] min-w-[66px] text-left">
                        {billAllocation.refType}
                        {billAllocation.refNo ? `  ${billAllocation.refNo}` : ''}
                      </span>
                      {(billAllocation.amount ?? rowAmtDisplay) ? (
                        <span className="font-bold tabular-nums">
                          {formatInr(billAllocation.amount ?? rowAmtDisplay ?? 0)}{' '}
                          {billAllocation.side ?? line.side}
                        </span>
                      ) : null}
                      {billAllocation.pendingNote && (
                        <span className="text-[9.5px] text-[#334155] italic">
                          ({billAllocation.pendingNote})
                        </span>
                      )}
                    </button>
                  </div>
                )}

                {/* Authentic inline Cost Centre allocation summary matching image_346db11c.png */}
                {costAllocationsByLineId?.[line.id]?.length ? (() => {
                  const entries = costAllocationsByLineId[line.id];
                  const grouped = new Map<string, CostAllocationEntry[]>();
                  for (const e of entries) {
                    const list = grouped.get(e.category) ?? [];
                    list.push(e);
                    grouped.set(e.category, list);
                  }
                  const totalAlloc = entries.reduce((s, e) => s + e.amount, 0);
                  return (
                    <button
                      type="button"
                      onClick={() => onCostAllocationClick?.(line.id)}
                      className="block pl-[24px] mt-0.5 text-left text-[10px] leading-[14px] hover:bg-[#fdf2c6]/60 px-1 py-0.5 rounded-[2px] cursor-pointer"
                    >
                      <div className="flex items-center gap-12 text-[#111827]">
                        <span className="min-w-[110px] font-normal">On Account</span>
                        <span className="font-bold tabular-nums">
                          {formatInr(totalAlloc)} {line.side}
                        </span>
                      </div>
                      {Array.from(grouped.entries()).map(([cat, items]) => (
                        <div key={cat} className="mt-0.5">
                          <div className="font-bold text-[#111827]">{cat}</div>
                          {items.map((entry, entryIdx) => (
                            <div
                              key={`${entry.category}-${entry.costCentre}-${entryIdx}`}
                              className="pl-3 flex items-center gap-8 text-[#111827]"
                            >
                              <span className="font-bold min-w-[130px]">{entry.costCentre}</span>
                              <span className="font-bold tabular-nums">
                                {formatInr(entry.amount)} {line.side}
                              </span>
                            </div>
                          ))}
                        </div>
                      ))}
                    </button>
                  );
                })() : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Authentic Narration box (mandatory) + double-ruled Debit/Credit totals */}
      <div
        data-keep-clear="voucher-narration"
        className="relative shrink-0 px-2.5 pb-2 pt-1.5 flex items-end justify-between gap-4"
      >
        <div className="flex-1 min-w-0">
          <div className="text-[10px] text-[#111827] mb-0.5">Narration:</div>
          <textarea
            id="vch-narration"
            data-walkthrough-target="vchNarration"
            rows={2}
            value={narration}
            onChange={(e) => onNarrationChange(e.target.value)}
            onKeyDown={(e) => {
              if (!anyOverlayOpen && e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                e.stopPropagation();
                onNarrationEnter?.();
              }
            }}
            placeholder=""
            aria-label="Voucher Narration (required)"
            className={`w-full max-w-[490px] h-[48px] px-1.5 py-1 text-[10.5px] leading-snug resize-none border outline-none ${
              isNarrationActive
                ? 'bg-[#fdf2c6] border-[#2c649c] tally-target-active'
                : 'bg-transparent border-transparent hover:bg-[#fdf2c6]/60 focus:bg-[#fdf2c6] focus:border-[#2c649c]'
            }`}
          />
        </div>

        {/* Double-ruled totals matching real TallyPrime screenshot */}
        <div className="grid grid-cols-[118px_118px] border-t border-b-[3px] border-double border-[#475569] py-0.5 mb-2 font-bold tabular-nums text-[10.5px] shrink-0">
          <span className={`text-right pr-2 ${isBalanced ? 'text-[#111827]' : 'text-[#64748b]'}`}>
            {drTotal > 0 ? formatInr(drTotal) : ''}
          </span>
          <span className={`text-right pr-2 ${isBalanced ? 'text-[#111827]' : 'text-[#64748b]'}`}>
            {crTotal > 0 ? formatInr(crTotal) : ''}
          </span>
        </div>

        {/* Authentic bottom-right Accept ? Yes or No confirmation box (matching screenshot 6) */}
        {acceptConfirmOpen && (
          <div
            data-walkthrough-target="vchAcceptPopup"
            data-keep-clear="accept-popup"
            role="dialog"
            aria-label="Accept voucher confirmation"
            className="absolute bottom-1 right-1 z-30 w-[108px] h-[74px] bg-white border border-[#64748b] shadow-md flex flex-col items-center justify-between py-2.5 text-[10.5px] tally-target-active"
          >
            <span className="font-semibold text-[#111827]">Accept ?</span>
            <div className="flex items-center gap-1.5 text-[10.5px]">
              <button
                type="button"
                onClick={onConfirmAccept}
                className="font-bold text-[#1d5b91] hover:underline cursor-pointer"
              >
                <span className="underline">Y</span>es
              </button>
              <span className="text-[#475569]">or</span>
              <button
                type="button"
                onClick={onCancelAccept}
                className="font-bold text-[#1d5b91] hover:underline cursor-pointer"
              >
                <span className="underline">N</span>o
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
