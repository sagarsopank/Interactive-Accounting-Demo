import React, { useState } from 'react';
import { formatInrAmount, isBalancedJournal } from '../../utils/tallyListHelpers';

/* ============================================================================
 * 1. Accounting Voucher Creation — Journal / Payment (matches image_363e9618.png)
 * ============================================================================ */

interface TallyVoucherScreenProps {
  voucherType: 'Journal' | 'Payment';
  voucherNo?: string;
  formState: Record<string, string>;
  activeField?: string;
  highlightTarget?: string;
  openListKey?: string | null;
  onFieldChange: (key: string, value: string) => void;
  onToggleList?: (listKey: string) => void;
  showThirdRow?: boolean;
}

export const TallyVoucherScreen: React.FC<TallyVoucherScreenProps> = ({
  voucherType,
  voucherNo = '1',
  formState,
  activeField,
  highlightTarget,
  openListKey,
  onFieldChange,
  onToggleList,
  showThirdRow = false,
}) => {
  const inputCls = (field: string) =>
    `px-1 h-[20px] text-[11px] font-bold text-[#111827] outline-none border ${
      highlightTarget === field
        ? 'bg-[#ffc93c] border-transparent tally-target-active'
        : activeField === field || openListKey === field
          ? 'bg-[#ffc93c]/70 border-[#2c649c]'
          : 'bg-transparent border-transparent focus:bg-[#ffc93c]/70 focus:border-[#2c649c]'
    }`;

  const ledgerBtn = (id: string, field: string, label: string, value: string) => (
    <button
      id={id}
      data-walkthrough-target={field}
      type="button"
      role="combobox"
      aria-expanded={openListKey === field}
      aria-haspopup="listbox"
      aria-label={label}
      onClick={() => onToggleList?.(field)}
      className={`w-[58%] text-left cursor-pointer truncate ${
        openListKey === field
          ? 'px-1 h-[20px] text-[11px] font-bold text-[#111827] bg-white border border-[#2c649c] outline-none'
          : inputCls(field)
      }`}
    >
      {value || <span className="font-normal text-[#64748b]">_</span>}
    </button>
  );

  const drTotal = formatInrAmount(formState.vchDrAmount || '') || '0.00';
  const crSumNum =
    (Number((formState.vchCrAmount1 || '0').replace(/,/g, '')) || 0) +
    (showThirdRow ? Number((formState.vchCrAmount2 || '0').replace(/,/g, '')) || 0 : 0);
  const crTotal = crSumNum > 0 ? formatInrAmount(String(crSumNum)) : '0.00';
  const isBalanced = showThirdRow
    ? isBalancedJournal(
        formState.vchDrAmount || '',
        formState.vchCrAmount1 || '',
        formState.vchCrAmount2 || '',
      )
    : drTotal === crTotal && drTotal !== '0.00';

  return (
    <div className="relative flex-1 bg-[#f8faed] flex flex-col justify-between tally-stage-font text-[11px] text-[#111827] overflow-hidden">
      {/* Top voucher strip */}
      <div>
        <div className="px-2 py-1.5 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="bg-[#2c649c] text-white font-semibold px-3 py-[2px] text-[10.5px] min-w-[92px] text-center">
              {voucherType}
            </span>
            <span className="text-[10.5px] font-semibold">
              No. <span className="ml-2 font-bold tabular-nums">{voucherNo}</span>
            </span>
          </div>
          <div className="text-right pr-2">
            <div className="font-bold tabular-nums px-1.5 bg-[#fdf2c6]/70 border border-[#2c649c]/40">1-Apr-26</div>
            <div className="text-[9.5px] text-[#334155] pr-1 mt-0.5">Wednesday</div>
          </div>
        </div>

        {/* Column headers */}
        <div className="grid grid-cols-[1fr_110px_110px] border-t border-b border-[#b9b491] px-2.5 py-[3px] text-[10.5px] font-bold">
          <span>Particulars</span>
          <span className="text-right pr-2">Debit</span>
          <span className="text-right pr-2">Credit</span>
        </div>

        {/* Voucher entry rows */}
        <div data-keep-clear="voucher-rows" className="px-2.5 pt-2 space-y-1.5">
          {/* Dr Row */}
          <div className="grid grid-cols-[1fr_110px_110px] items-center">
            <div className="flex items-center gap-2">
              <span className="w-[20px] font-semibold">Dr</span>
              {ledgerBtn('vch-dr-ledger', 'vchDrLedger', 'Debit Ledger', formState.vchDrLedger || '')}
            </div>
            <div className="text-right pr-1">
              <input
                id="vch-dr-amount"
                data-walkthrough-target="vchDrAmount"
                type="text"
                inputMode="decimal"
                value={formState.vchDrAmount || ''}
                onChange={(e) =>
                  onFieldChange('vchDrAmount', e.target.value.replace(/[^0-9.,]/g, ''))
                }
                placeholder="0.00"
                className={`w-[96px] text-right tabular-nums ${inputCls('vchDrAmount')}`}
              />
            </div>
            <div />
          </div>

          {/* Cr Row 1 */}
          <div className="grid grid-cols-[1fr_110px_110px] items-center">
            <div className="flex items-center gap-2 pl-4">
              <span className="w-[20px] font-semibold">Cr</span>
              {ledgerBtn(
                'vch-cr-ledger-1',
                'vchCrLedger1',
                'Credit Ledger',
                formState.vchCrLedger1 || '',
              )}
            </div>
            <div />
            <div className="text-right pr-1">
              <input
                id="vch-cr-amount-1"
                data-walkthrough-target="vchCrAmount1"
                type="text"
                inputMode="decimal"
                value={formState.vchCrAmount1 || ''}
                onChange={(e) =>
                  onFieldChange('vchCrAmount1', e.target.value.replace(/[^0-9.,]/g, ''))
                }
                placeholder="0.00"
                className={`w-[96px] text-right tabular-nums ${inputCls('vchCrAmount1')}`}
              />
            </div>
          </div>

          {/* Optional Cr Row 2 (for Journal TDS split entry) */}
          {showThirdRow && (
            <div className="grid grid-cols-[1fr_110px_110px] items-center">
              <div className="flex items-center gap-2 pl-4">
                <span className="w-[20px] font-semibold">Cr</span>
                {ledgerBtn(
                  'vch-cr-ledger-2',
                  'vchCrLedger2',
                  'TDS Credit Ledger',
                  formState.vchCrLedger2 || '',
                )}
              </div>
              <div />
              <div className="text-right pr-1">
                <input
                  id="vch-cr-amount-2"
                  data-walkthrough-target="vchCrAmount2"
                  type="text"
                  inputMode="decimal"
                  value={formState.vchCrAmount2 || ''}
                  onChange={(e) =>
                    onFieldChange('vchCrAmount2', e.target.value.replace(/[^0-9.,]/g, ''))
                  }
                  placeholder="0.00"
                  className={`w-[96px] text-right tabular-nums ${inputCls('vchCrAmount2')}`}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Narration + Totals */}
      <div data-keep-clear="voucher-narration" className="px-2.5 pb-2 pt-3 space-y-2 border-t border-[#e5e1c3]">
        <div className="flex items-start gap-2">
          <div className="flex-1">
            <div className="text-[10px] text-[#334155] mb-0.5">Narration:</div>
            <input
              id="vch-narration"
              type="text"
              value={formState.vchNarration || ''}
              onChange={(e) => onFieldChange('vchNarration', e.target.value)}
              placeholder={
                voucherType === 'Journal'
                  ? 'Being professional fees booked and TDS @10% deducted u/s 194J.'
                  : 'Being payment made via HDFC Bank.'
              }
              className="w-full max-w-[460px] h-[20px] px-1 text-[10px] bg-transparent border border-transparent focus:border-[#2c649c] focus:bg-white outline-none"
            />
          </div>

          <div className="grid grid-cols-[110px_110px] border-t border-b-[3px] border-double border-[#475569] py-0.5 font-bold tabular-nums text-[10.5px]">
            <span className={`text-right pr-2 ${isBalanced ? 'text-[#111827]' : 'text-[#64748b]'}`}>
              {drTotal}
            </span>
            <span className={`text-right pr-2 ${isBalanced ? 'text-[#111827]' : 'text-[#64748b]'}`}>
              {crTotal}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. Stacked Gateway Reports Menus (matches images f6e7f2c9, 0f2e3d58, 8a7e1f7f)
 * ============================================================================ */

interface TallyReportsMenuScreenProps {
  level: 'display-more-reports' | 'statutory-reports' | 'tds-reports';
  companyName?: string;
  highlightTarget?: string;
  onSelectTarget?: () => void;
}

export const TallyReportsMenuScreen: React.FC<TallyReportsMenuScreenProps> = ({
  level,
  companyName = 'Tavish Electronics',
  highlightTarget,
  onSelectTarget,
}) => {
  const row = (prefix: string, hotkey: string, suffix: string, target?: string) => {
    const isTarget = Boolean(target && highlightTarget === target);
    return (
      <button
        key={prefix + hotkey + suffix}
        type="button"
        data-walkthrough-target={target}
        onClick={isTarget ? onSelectTarget : undefined}
        className={`w-full text-left px-6 py-[2px] text-[11px] leading-[1.35] transition-colors ${
          isTarget
            ? 'bg-[#ffc93c] text-[#111827] font-semibold tally-target-active cursor-pointer'
            : 'text-[#111827] hover:bg-[#cde3f5] cursor-default'
        }`}
      >
        {prefix}
        <span className={isTarget ? 'text-[#111827] font-bold' : 'text-[#1d5b91] font-semibold'}>
          {hotkey}
        </span>
        {suffix}
      </button>
    );
  };

  return (
    <div className="relative flex-1 flex bg-white overflow-hidden tally-stage-font select-none">
      {/* Left pane identical to Gateway of Tally */}
      <div className="w-[49.8%] border-r border-[#bfd6e8] px-3 pt-4 flex flex-col">
        <div className="flex items-start justify-between text-[10.5px] pb-3">
          <div>
            <div className="text-[#1d5b91] font-semibold text-[9.5px] tracking-wide">
              CURRENT PERIOD
            </div>
            <div className="font-bold text-[#111827] mt-0.5 tabular-nums">
              1-Apr-26 to 31-Mar-27
            </div>
          </div>
          <div className="text-right">
            <div className="text-[#1d5b91] font-semibold text-[9.5px] tracking-wide">
              CURRENT DATE
            </div>
            <div className="font-bold text-[#111827] mt-0.5 tabular-nums">
              Wednesday, 1-Apr-2026
            </div>
          </div>
        </div>

        <div className="border-t border-b border-[#7fb2d4] py-1 flex items-center justify-between text-[9.5px] font-semibold text-[#1d5b91] tracking-wide">
          <span>NAME OF COMPANY</span>
          <span>DATE OF LAST ENTRY</span>
        </div>

        <div className="pt-2 flex items-center justify-between text-[11px] text-[#111827] font-bold">
          <span className="truncate">{companyName.trim() || 'Tavish Electronics'}</span>
          <span className="text-[10.5px] font-semibold">(Schedule Backup)</span>
          <span className="tabular-nums">1-Apr-26</span>
        </div>
      </div>

      {/* Right pane with breadcrumb stacked TallyPrime menu */}
      <div className="w-[50.2%] flex items-center justify-center bg-white">
        <div className="flex flex-col items-start">
          {/* Italic breadcrumb directly above menu header matching screenshots */}
          <div className="pl-3 pb-1 text-[10px] italic text-[#475569] leading-tight">
            <div>Gateway of Tally</div>
            {(level === 'statutory-reports' || level === 'tds-reports') && (
              <div>Display More Reports</div>
            )}
            {level === 'tds-reports' && <div>Statutory Reports</div>}
          </div>

          <div className="w-[215px] bg-[#dfeef9] border border-[#9fc4de] shadow-sm">
            <div className="bg-[#2c649c] text-white px-3 py-1 text-[11px] font-medium">
              {level === 'display-more-reports'
                ? 'Display More Reports'
                : level === 'statutory-reports'
                  ? 'Statutory Reports'
                  : 'TDS Reports'}
            </div>

            {level === 'display-more-reports' && (
              <div className="py-2 space-y-2">
                <div>
                  <div className="px-6 text-[9px] font-semibold text-[#3f75a5] tracking-wider mb-0.5">
                    ACCOUNTING
                  </div>
                  {row('', 'T', 'rial Balance')}
                  {row('', 'D', 'ay Book')}
                  {row('', 'C', 'ash Flow')}
                  {row('', 'F', 'unds Flow')}
                  <div className="h-1" />
                  {row('', 'A', 'ccount Books')}
                  {row('', 'S', 'tatements of Accounts')}
                </div>
                <div>
                  <div className="px-6 text-[9px] font-semibold text-[#3f75a5] tracking-wider mb-0.5">
                    INVENTORY
                  </div>
                  {row('', 'I', 'nventory Books')}
                  {row('Stat', 'E', 'ments of Inventory')}
                </div>
                <div>
                  <div className="px-6 text-[9px] font-semibold text-[#3f75a5] tracking-wider mb-0.5">
                    STATUTORY
                  </div>
                  {row('Statut', 'O', 'ry Reports', 'menuStatutoryReports')}
                </div>
                <div>
                  <div className="px-6 text-[9px] font-semibold text-[#3f75a5] tracking-wider mb-0.5">
                    EXCEPTION
                  </div>
                  {row('E', 'X', 'ception Reports')}
                  {row('Analysis & ', 'V', 'erification')}
                  <div className="pt-1">{row('', 'Q', 'uit')}</div>
                </div>
              </div>
            )}

            {level === 'statutory-reports' && (
              <div className="py-2.5 space-y-1">
                {row('', 'G', 'ST Reports')}
                {row('', 'T', 'DS Reports', 'menuTdsReports')}
                {row('', 'M', 'SME Reports')}
                <div className="pt-2">{row('', 'Q', 'uit')}</div>
              </div>
            )}

            {level === 'tds-reports' && (
              <div className="py-2.5 space-y-1">
                {row('', 'C', 'hallan Reconciliation')}
                <div className="h-1" />
                {row('Form 14', '0', '')}
                {row('Form 14', '4', '')}
                <div className="h-1" />
                {row('', 'R', 'eturn Transaction Book')}
                <div className="h-1" />
                {row('', 'T', 'DS Outstandings', 'menuTdsOutstandings')}
                {row('', 'L', 'edgers Without PAN')}
                <div className="pt-1">{row('', 'O', 'ld TDS Forms')}</div>
                <div className="pt-2">{row('', 'Q', 'uit')}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. TDS Outstandings Report (matches image_673283fb.png)
 * ============================================================================ */

interface TallyTdsOutstandingsScreenProps {
  highlightTarget?: string;
  partyWise?: boolean;
  onTogglePartyWise?: () => void;
}

export const TallyTdsOutstandingsScreen: React.FC<TallyTdsOutstandingsScreenProps> = ({
  highlightTarget,
  partyWise: controlledPartyWise,
  onTogglePartyWise,
}) => {
  const [internalPartyWise, setInternalPartyWise] = useState(false);
  const partyWise = controlledPartyWise ?? internalPartyWise;
  const handleToggle = onTogglePartyWise ?? (() => setInternalPartyWise((p) => !p));

  return (
    <div className="relative flex-1 bg-white flex flex-col justify-between tally-stage-font text-[10.5px] text-[#111827] select-none overflow-hidden">
      <div>
        {/* Report sub-header */}
        <div className="flex items-center justify-between px-2.5 py-1.5 border-b border-[#cbd5e1]">
          <div className="flex items-center gap-6">
            <span>
              Details of <span className="ml-4">: </span>
              <span className="font-bold">
                {partyWise ? 'Party-wise Pending' : 'Nature of Payment'}
              </span>
            </span>
            <button
              type="button"
              onClick={handleToggle}
              className="text-[10px] font-semibold text-[#1d5b91] hover:underline cursor-pointer"
            >
              {partyWise ? 'Show Nature of Payment' : 'Toggle F5: Party-wise'}
            </button>
          </div>
          <span className="font-bold tabular-nums">For 1-Apr-26</span>
        </div>

        {/* Table Header */}
        <div className="grid grid-cols-[1fr_130px_130px_130px] border-b border-[#94a3b8] px-2.5 py-1 font-bold text-[10.5px]">
          <span>{partyWise ? 'Party Name (Section 194J)' : 'Nature of Payment'}</span>
          <span className="text-right">Company</span>
          <span className="text-right">Non Company</span>
          <span className="text-right">Total Pending</span>
        </div>

        {/* Verified TDS row */}
        <div className="divide-y divide-[#f1f5f9]">
          <div
            data-walkthrough-target="tdsReportRow"
            className={`grid grid-cols-[1fr_130px_130px_130px] px-2.5 py-1.5 text-[11px] ${
              highlightTarget === 'tdsReportRow'
                ? 'bg-[#ffc93c] font-semibold tally-target-active-inset'
                : 'bg-[#fff9db]/60'
            }`}
          >
            <span className="font-semibold">
              {partyWise ? 'Apex Consultants (AABFA1234K)' : 'Professional Fees — Sec. 194J (10%)'}
            </span>
            <span className="text-right tabular-nums">—</span>
            <span className="text-right tabular-nums">5,000.00</span>
            <span className="text-right font-bold tabular-nums">5,000.00</span>
          </div>

          <div
            data-keep-clear="tds-report-note"
            className="px-2.5 py-2 text-[10px] text-[#475569] bg-[#f8fafc] border-t border-[#e2e8f0]"
          >
            Verified entry: Professional Fees ₹50,000.00 · Net paid to Apex Consultants ₹45,000.00 · TDS deducted ₹5,000.00 (due for government challan payment).
          </div>
        </div>
      </div>

      {/* Bottom Grand Total bar matching image_673283fb.png */}
      <div className="grid grid-cols-[1fr_130px_130px_130px] border-t border-[#64748b] px-2.5 py-1.5 font-bold text-[11px] bg-white">
        <span>Grand Total</span>
        <span className="text-right tabular-nums">—</span>
        <span className="text-right tabular-nums">5,000.00</span>
        <span className="text-right tabular-nums">5,000.00</span>
      </div>
    </div>
  );
};
