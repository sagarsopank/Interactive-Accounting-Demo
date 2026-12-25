import React, { useState } from 'react';
import { formatInr } from '../../utils/assignmentsEngine';
import type { TallyBillMethod } from './TallyAccountingVoucherScreen';

const METHOD_OPTIONS: readonly TallyBillMethod[] = [
  'Advance',
  'Agst Ref',
  'New Ref',
  'On Account',
];

interface PendingBillItem {
  billRef: string;
  party: string;
  pending: number;
  side: 'Dr' | 'Cr';
}

interface TallyBillWiseModalProps {
  partyName: string;
  amount: number;
  side: 'Dr' | 'Cr';
  dateValue: string;
  billRefType: TallyBillMethod;
  billRef: string;
  pendingBills: PendingBillItem[];
  onChangeRefType: (mode: TallyBillMethod) => void;
  onChangeBillRef: (value: string) => void;
  onAccept: () => void;
  onClose: () => void;
}

/**
 * Authentic TallyPrime Bill-wise Details modal with royal-blue
 * "Method of Adj." dropdown (Advance, Agst Ref, New Ref, On Account).
 */
export const TallyBillWiseModal: React.FC<TallyBillWiseModalProps> = ({
  partyName,
  amount,
  side,
  dateValue,
  billRefType,
  billRef,
  pendingBills,
  onChangeRefType,
  onChangeBillRef,
  onAccept,
  onClose,
}) => {
  const [menuOpen, setMenuOpen] = useState(true);
  const [highlightedIdx, setHighlightedIdx] = useState(() =>
    Math.max(0, METHOD_OPTIONS.indexOf(billRefType)),
  );

  const needsName = billRefType === 'New Ref' || billRefType === 'Agst Ref' || billRefType === 'Advance';

  const handleSelectMethod = (mode: TallyBillMethod) => {
    onChangeRefType(mode);
    setMenuOpen(false);
    if (mode === 'On Account') {
      onChangeBillRef('');
    }
  };

  return (
    <div
      className="absolute inset-0 bg-[#64748b]/45 z-30 flex items-center justify-center tally-stage-font"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          if (menuOpen) setMenuOpen(false);
          else onClose();
          return;
        }
        if (menuOpen) {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            e.stopPropagation();
            setHighlightedIdx((i) => Math.min(METHOD_OPTIONS.length - 1, i + 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            e.stopPropagation();
            setHighlightedIdx((i) => Math.max(0, i - 1));
          } else if (e.key === 'Enter') {
            e.preventDefault();
            e.stopPropagation();
            const chosen = METHOD_OPTIONS[highlightedIdx] ?? billRefType;
            handleSelectMethod(chosen);
          }
        }
      }}
    >
      <div className="relative w-[420px] h-[360px] bg-white border border-[#64748b] shadow-xl flex flex-col text-[10.5px] text-[#111827]">
        {/* Header matching screenshot 3 */}
        <div className="px-3 pt-2.5 pb-1.5 text-center border-b border-[#cbd5e1] relative">
          <div className="text-[11px]">
            Bill-wise Details for : <span className="font-bold">{partyName}</span>
          </div>
          <div className="text-[10.5px]">
            Up to: <span className="font-bold tabular-nums">₹ {formatInr(amount)} {side}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Bill-wise Details"
            className="absolute right-2 top-1.5 text-[#64748b] hover:text-[#111827] text-sm leading-none cursor-pointer"
          >
            ×
          </button>
        </div>

        {/* Table Header */}
        <div className="grid grid-cols-[90px_1fr_84px_82px_26px] border-b border-[#cbd5e1] px-2.5 py-1 text-[10px] text-[#334155]">
          <span>Type of Ref</span>
          <span>Name</span>
          <span className="leading-tight">
            Due Date, or Credit Days
            <br />
            <span className="text-[9px]">(wef: {dateValue})</span>
          </span>
          <span className="text-right font-bold text-[#111827]">Amount</span>
          <span className="text-right">Dr/Cr</span>
        </div>

        {/* Active Row */}
        <div className="relative px-2.5 pt-2 flex-1 min-h-0">
          <div className="grid grid-cols-[90px_1fr_84px_82px_26px] items-center bg-[#fdf2c6] py-0.5 px-0.5">
            <button
              type="button"
              onClick={() => {
                setHighlightedIdx(Math.max(0, METHOD_OPTIONS.indexOf(billRefType)));
                setMenuOpen((o) => !o);
              }}
              className="text-left font-bold px-1 border border-[#2c649c] bg-[#fdf2c6] h-[19px] leading-[17px] cursor-pointer truncate"
            >
              {billRefType}
            </button>

            <div className="px-1">
              {needsName ? (
                <input
                  id="bill-ref-name"
                  type="text"
                  autoFocus={!menuOpen}
                  value={billRef}
                  onChange={(e) => onChangeBillRef(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      e.stopPropagation();
                      onAccept();
                    }
                  }}
                  placeholder="Bill No."
                  className="w-full h-[19px] px-1 bg-white border border-[#2c649c] font-bold tabular-nums outline-none"
                />
              ) : (
                <span className="text-[#64748b] italic text-[9.5px] px-1">—</span>
              )}
            </div>

            <span className="text-[9.5px] text-[#475569] px-1">—</span>
            <span className="text-right font-bold tabular-nums pr-0.5">{formatInr(amount)}</span>
            <span className="text-right font-bold">{side}</span>
          </div>

          {/* Authentic Method of Adj. dropdown popup matching screenshot 3 */}
          {menuOpen && (
            <div
              role="listbox"
              aria-label="Method of Adjustment"
              className="absolute left-[92px] top-[2px] w-[124px] bg-[#e6f2fa] border border-[#4f7ba5] shadow-md z-10"
            >
              <div className="bg-[#2c649c] text-white px-2 py-0.5 text-[10px] font-semibold">
                Method of Adj.
              </div>
              <div className="py-1">
                {METHOD_OPTIONS.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    role="option"
                    aria-selected={opt === billRefType}
                    onMouseEnter={() => setHighlightedIdx(idx)}
                    onClick={() => handleSelectMethod(opt)}
                    className={`w-full px-2 py-[2px] text-left text-[10.5px] cursor-pointer ${
                      idx === highlightedIdx
                        ? 'bg-[#ffc93c] text-[#111827] font-semibold'
                        : 'text-[#111827] hover:bg-[#cde3f5]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Pending bills selector when Agst Ref is chosen */}
          {!menuOpen && billRefType === 'Agst Ref' && pendingBills.length > 0 && (
            <div className="mt-4 border border-[#9fbcd6] bg-[#e6f2fa]">
              <div className="bg-[#2c649c] text-white px-2 py-0.5 text-[9.5px] font-semibold">
                Pending Bills
              </div>
              <div className="max-h-[115px] overflow-y-auto divide-y divide-[#cbd5e1]">
                {pendingBills.map((pb) => (
                  <button
                    key={pb.billRef}
                    type="button"
                    onClick={() => onChangeBillRef(pb.billRef)}
                    className="w-full px-2 py-1 flex items-center justify-between text-[10px] hover:bg-[#ffc93c] cursor-pointer"
                  >
                    <span className="font-semibold">
                      {pb.billRef} · {pb.party}
                    </span>
                    <span className="font-bold tabular-nums">
                      ₹{formatInr(pb.pending)} {pb.side}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom double-ruled total + subtle Accept trigger */}
        <div className="px-2.5 pb-2 pt-1 flex items-center justify-between border-t border-[#e2e8f0]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onAccept}
              className="px-2.5 py-0.5 text-[10px] bg-[#2c649c] text-white font-semibold hover:bg-[#235282] cursor-pointer"
            >
              Accept (Enter)
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-2 py-0.5 text-[10px] border border-[#9fbcd6] bg-[#eef6fc] hover:bg-[#dcebf7] cursor-pointer"
            >
              Esc
            </button>
          </div>

          <div className="border-t border-b-[3px] border-double border-[#475569] px-1.5 py-0.5 font-bold tabular-nums text-[10.5px]">
            {formatInr(amount)} {side}
          </div>
        </div>
      </div>
    </div>
  );
};
