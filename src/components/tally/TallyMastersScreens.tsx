import React from 'react';
import { TallyYesNoPopup } from './TallyYesNoPopup';
import { TallyDimmedGatewayBackdrop } from './TallyGatewayScreen';
import type { YesNoFieldKey } from './TallyStatutoryScreens';

/* ============================================================================
 * 1. Master Creation / List of Masters (matches real TallyPrime screenshot)
 * ============================================================================ */

interface TallyMasterCreationScreenProps {
  companyName?: string;
  financialYear?: string;
  highlightTarget?: string;
  onSelectGroup?: () => void;
  onSelectLedger?: () => void;
  onSelectCostCategory?: () => void;
  onSelectCostCentre?: () => void;
  onSelectStockGroup?: () => void;
  onSelectStockCategory?: () => void;
  onSelectStockItem?: () => void;
  onSelectUnit?: () => void;
  onSelectGodown?: () => void;
  onSelectTdsNop?: () => void;
  allowUnguidedClicks?: boolean;
}

export const TallyMasterCreationScreen: React.FC<TallyMasterCreationScreenProps> = ({
  companyName,
  financialYear,
  highlightTarget,
  onSelectGroup,
  onSelectLedger,
  onSelectCostCategory,
  onSelectCostCentre,
  onSelectStockGroup,
  onSelectStockCategory,
  onSelectStockItem,
  onSelectUnit,
  onSelectGodown,
  onSelectTdsNop,
  allowUnguidedClicks = false,
}) => {
  const rowBtn = (label: string, target?: string, onClick?: () => void) => {
    const isActive = Boolean(target && highlightTarget === target);
    const canClick = Boolean(onClick && (isActive || allowUnguidedClicks));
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
              : 'text-[#111827] hover:bg-[#cde3f5] cursor-default'
        }`}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="relative flex-1 flex justify-center tally-stage-font select-none overflow-hidden">
      <TallyDimmedGatewayBackdrop companyName={companyName} financialYear={financialYear} />

      {/* Centered Master Creation header + full-height List of Masters overlay */}
      <div className="relative z-10 mt-1.5 flex flex-col items-center h-full">
        <div className="w-[196px] bg-white border border-[#7f94a8] px-3 py-1 text-center shadow-sm">
          <div className="text-[11px] font-bold text-[#111827] mb-0.5">Master Creation</div>
          <div className="h-[17px] bg-[#fdf2c6] border border-[#2c649c] text-left px-1 text-[10px] font-bold leading-[15px] text-[#111827]">
            _
          </div>
        </div>

        <div
          data-keep-clear="master-list"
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
              {rowBtn('Group', 'masterGroup', onSelectGroup)}
              {rowBtn('Ledger', 'masterLedger', onSelectLedger)}
              {rowBtn('Cost Category', 'masterCostCategory', onSelectCostCategory)}
              {rowBtn('Cost Centre', 'masterCostCentre', onSelectCostCentre)}
              {rowBtn('Currency')}
              {rowBtn('Rates of Exchange')}
              {rowBtn('Voucher Type')}
            </div>

            <div>
              <div className="px-3 text-[9.5px] font-bold text-[#111827]">Inventory Masters</div>
              {rowBtn('Stock Group', 'masterStockGroup', onSelectStockGroup)}
              {rowBtn('Stock Category', 'masterStockCategory', onSelectStockCategory)}
              {rowBtn('Stock Item', 'masterStockItem', onSelectStockItem)}
              {rowBtn('Unit', 'masterUnit', onSelectUnit)}
              {rowBtn('Godown', 'masterGodown', onSelectGodown)}
              {rowBtn('Price levels')}
              {rowBtn('Price List (Stock Group)')}
              {rowBtn('Price List (Stock Category)')}
            </div>

            <div>
              <div className="px-3 text-[9.5px] font-bold text-[#111827]">Statutory Masters</div>
              {rowBtn('GST Registration')}
              {rowBtn('GST Classification')}
              {rowBtn('TDS Nature of Payments', 'masterTdsNop', onSelectTdsNop)}
            </div>

            <div className="pb-1.5">
              <div className="px-3 text-[9.5px] font-bold text-[#111827]">Statutory Details</div>
              {rowBtn('Company GST Details')}
              {rowBtn('TDS Details')}
              {rowBtn('PAN/CIN Details')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 1b. Group Creation (matches real TallyPrime Group Creation screenshots)
 * ============================================================================ */

interface TallyGroupCreationScreenProps {
  companyName?: string;
  financialYear?: string;
  formState: Record<string, string>;
  activeField?: string;
  highlightTarget?: string;
  openListKey?: string | null;
  onFieldChange: (key: string, value: string) => void;
  onToggleList?: (listKey: string) => void;
}

export const TallyGroupCreationScreen: React.FC<TallyGroupCreationScreenProps> = ({
  companyName,
  financialYear,
  formState,
  activeField,
  highlightTarget,
  openListKey,
  onFieldChange,
  onToggleList,
}) => {
  const inputCls = (field: string) =>
    `px-1 h-[19px] text-[11px] font-bold text-[#111827] outline-none border ${
      highlightTarget === field
        ? 'bg-[#fdf2c6] border-transparent tally-target-active'
        : activeField === field || openListKey === field
          ? 'bg-[#fdf2c6] border-[#2c649c]'
          : 'bg-transparent border-transparent focus:bg-[#fdf2c6] focus:border-[#2c649c]'
    }`;

  return (
    <div className="relative flex-1 overflow-hidden tally-stage-font flex">
      <TallyDimmedGatewayBackdrop companyName={companyName} financialYear={financialYear} />

      {/* Left-anchored white Group Creation panel (~49.2% width matching real TallyPrime screenshot) */}
      <div
        data-keep-clear="group-form-panel"
        className="relative z-10 w-[49.2%] min-w-[390px] self-start min-h-[55%] bg-white border-r border-b border-[#64748b]/50 shadow-sm text-[11px] text-[#111827] flex flex-col"
      >
        {/* Top section: Name & (alias) */}
        <div className="px-2.5 pt-2 pb-6 border-b border-[#cbd5e1] space-y-0.5">
          <div className="flex items-center">
            <label htmlFor="group-name" className="w-[14%] min-w-[68px] text-[10.5px]">
              Name
            </label>
            <span className="mr-1">:</span>
            <input
              id="group-name"
              data-walkthrough-target="groupName"
              type="text"
              value={formState.groupName || ''}
              onChange={(e) => onFieldChange('groupName', e.target.value)}
              className={`w-[52%] ${inputCls('groupName')}`}
            />
          </div>
          <div className="flex items-center italic text-[#334155]">
            <label htmlFor="group-alias" className="w-[14%] min-w-[68px] text-[10.5px]">
              (alias)
            </label>
            <span className="mr-1">:</span>
            <input
              id="group-alias"
              type="text"
              value={formState.groupAlias || ''}
              onChange={(e) => onFieldChange('groupAlias', e.target.value)}
              className={`w-[52%] italic font-normal ${inputCls('groupAlias')}`}
            />
          </div>
        </div>

        {/* Middle section: Under */}
        <div className="px-2.5 py-2.5 border-b border-[#cbd5e1]">
          <div className="flex items-center">
            <label htmlFor="group-under" className="w-[14%] min-w-[68px] text-[10.5px]">
              Under
            </label>
            <span className="mr-1">:</span>
            <button
              id="group-under"
              data-walkthrough-target="groupUnder"
              type="button"
              role="combobox"
              aria-expanded={openListKey === 'groupUnder'}
              aria-haspopup="listbox"
              aria-label="Under Primary Group"
              onClick={() => onToggleList?.('groupUnder')}
              className={`w-[52%] text-left cursor-pointer truncate ${
                openListKey === 'groupUnder'
                  ? 'px-1 h-[19px] text-[11px] font-bold text-[#111827] bg-[#fdf2c6] border border-[#2c649c] outline-none'
                  : inputCls('groupUnder')
              }`}
            >
              {formState.groupUnder || 'Capital Account'}
            </button>
          </div>
        </div>

        {/* Authentic TallyPrime Group options */}
        <div className="px-2.5 py-3 space-y-1 text-[10.5px]">
          <div className="flex items-center">
            <span className="w-[46%]">Group behaves like a sub-ledger</span>
            <span className="mr-1">:</span>
            <span className="font-bold">No</span>
          </div>
          <div className="flex items-center">
            <span className="w-[46%]">Nett Debit/Credit Balances for Reporting</span>
            <span className="mr-1">:</span>
            <span className="font-bold">No</span>
          </div>
          <div className="flex items-start">
            <div className="w-[46%] leading-tight">
              <div>Used for calculation (for example: taxes, discounts)</div>
              <div className="italic text-[#334155]">(for sales invoice entries)</div>
            </div>
            <span className="mr-1">:</span>
            <span className="font-bold">No</span>
          </div>
          <div className="flex items-center">
            <span className="w-[46%]">Method to allocate when used in purchase invoice</span>
            <span className="mr-1">:</span>
            <span className="font-bold">♦ Not Applicable</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. TDS Nature of Payment Creation (matches image_4924b42b.png)
 * ============================================================================ */

interface TallyTdsNatureCreationScreenProps {
  formState: Record<string, string>;
  activeField?: string;
  highlightTarget?: string;
  onFieldChange: (key: string, value: string) => void;
}

export const TallyTdsNatureCreationScreen: React.FC<TallyTdsNatureCreationScreenProps> = ({
  formState,
  activeField,
  highlightTarget,
  onFieldChange,
}) => {
  const fieldCls = (field: string) =>
    `px-1 h-[19px] text-[11px] font-bold text-[#111827] outline-none border ${
      highlightTarget === field
        ? 'bg-[#fdf2c6] border-transparent tally-target-active'
        : activeField === field
          ? 'bg-[#fdf2c6] border-[#2c649c]'
          : 'bg-transparent border-transparent focus:bg-[#fdf2c6] focus:border-[#2c649c]'
    }`;

  return (
    <div className="relative flex-1 bg-[#94a3b8]/70 overflow-hidden tally-stage-font flex">
      {/* Top-left white panel matching image_4924b42b.png */}
      <div
        data-keep-clear="tds-nop-panel"
        className="w-[34.5%] min-w-[330px] self-start bg-white border-r border-b border-[#64748b]/40 shadow-sm px-2.5 py-2 text-[10.5px] text-[#111827]"
      >
        {/* Name row */}
        <div className="flex items-center pb-2 mb-2 border-b border-[#cbd5e1]">
          <label htmlFor="tds-nop-name" className="w-[46%] font-semibold">
            Name
          </label>
          <span className="mr-1">:</span>
          <input
            id="tds-nop-name"
            data-walkthrough-target="nopName"
            type="text"
            value={formState.nopName || ''}
            onChange={(e) => onFieldChange('nopName', e.target.value)}
            placeholder="_"
            className={`flex-1 min-w-0 ${fieldCls('nopName')}`}
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center">
            <label htmlFor="tds-nop-section" className="w-[62%]">
              Section
            </label>
            <span className="mr-1">:</span>
            <input
              id="tds-nop-section"
              data-walkthrough-target="nopSection"
              type="text"
              value={formState.nopSection || ''}
              onChange={(e) => onFieldChange('nopSection', e.target.value.toUpperCase())}
              className={`w-[32%] ${fieldCls('nopSection')}`}
            />
          </div>

          <div className="flex items-center">
            <label htmlFor="tds-nop-paycode" className="w-[62%]">
              Payment code
            </label>
            <span className="mr-1">:</span>
            <input
              id="tds-nop-paycode"
              type="text"
              value={formState.nopPaymentCode || ''}
              onChange={(e) => onFieldChange('nopPaymentCode', e.target.value.toUpperCase())}
              className={`w-[32%] ${fieldCls('nopPaymentCode')}`}
            />
          </div>

          <div className="flex items-center">
            <label htmlFor="tds-nop-remcode" className="w-[62%]">
              Remittance code
            </label>
            <span className="mr-1">:</span>
            <input
              id="tds-nop-remcode"
              type="text"
              value={formState.nopRemittanceCode || ''}
              onChange={(e) => onFieldChange('nopRemittanceCode', e.target.value.toUpperCase())}
              className={`w-[32%] ${fieldCls('nopRemittanceCode')}`}
            />
          </div>

          <div className="pt-1 font-bold">Rate for individuals/HUF</div>
          <div className="flex items-center pl-3">
            <label htmlFor="tds-nop-rate-ind" className="w-[59%]">
              With PAN
            </label>
            <span className="mr-1">:</span>
            <input
              id="tds-nop-rate-ind"
              data-walkthrough-target="nopRateIndividual"
              type="text"
              value={formState.nopRateIndividual || ''}
              onChange={(e) => {
                const v = e.target.value.replace(/[^0-9.]/g, '');
                onFieldChange('nopRateIndividual', v);
                if (!formState.nopRateOthers || formState.nopRateOthers === formState.nopRateIndividual) {
                  onFieldChange('nopRateOthers', v);
                }
              }}
              placeholder="0"
              className={`w-[20%] text-right tabular-nums ${fieldCls('nopRateIndividual')}`}
            />
            <span className="font-bold ml-1">%</span>
          </div>

          <div className="pt-1 font-bold">Rate for other deductee types</div>
          <div className="flex items-center pl-3">
            <label htmlFor="tds-nop-rate-oth" className="w-[59%]">
              With PAN
            </label>
            <span className="mr-1">:</span>
            <input
              id="tds-nop-rate-oth"
              type="text"
              value={formState.nopRateOthers || ''}
              onChange={(e) =>
                onFieldChange('nopRateOthers', e.target.value.replace(/[^0-9.]/g, ''))
              }
              placeholder="0"
              className={`w-[20%] text-right tabular-nums ${fieldCls('nopRateOthers')}`}
            />
            <span className="font-bold ml-1">%</span>
          </div>

          <div className="flex items-center pt-1">
            <span className="w-[62%]">Is zero rated</span>
            <span className="mr-1">:</span>
            <span className="font-bold px-1">No</span>
          </div>

          <div className="flex items-center pb-2">
            <label htmlFor="tds-nop-threshold" className="w-[62%]">
              Threshold/exemption limit
            </label>
            <span className="mr-1">:</span>
            <input
              id="tds-nop-threshold"
              data-walkthrough-target="nopThreshold"
              type="text"
              value={formState.nopThreshold || ''}
              onChange={(e) =>
                onFieldChange('nopThreshold', e.target.value.replace(/[^0-9.]/g, ''))
              }
              className={`w-[32%] text-right tabular-nums ${fieldCls('nopThreshold')}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. Ledger Creation (matches image_642f99c4.png & image_68255ff1.png)
 * ============================================================================ */

interface TallyLedgerCreationScreenProps {
  formState: Record<string, string>;
  activeField?: string;
  highlightTarget?: string;
  openListKey?: string | null;
  openYesNoField?: YesNoFieldKey | null;
  yesNoHighlight?: 'Yes' | 'No';
  onFieldChange: (key: string, value: string) => void;
  onToggleList?: (listKey: string) => void;
  onOpenYesNo?: (field: YesNoFieldKey) => void;
  onYesNoHighlightChange?: (value: 'Yes' | 'No') => void;
  onYesNoSelect?: (field: YesNoFieldKey, value: 'Yes' | 'No') => void;
  variant?: 'expense' | 'party' | 'payable';
  mode?: 'tds' | 'standard';
  parentPrimaryGroup?: string;
  fyStartDate?: string;
  companyState?: string;
  showOpeningBalanceBox?: boolean;
  openingBalanceTotals?: { dr: number; cr: number };
  editableOpeningBalance?: boolean;
}

export const TallyLedgerCreationScreen: React.FC<TallyLedgerCreationScreenProps> = ({
  formState,
  activeField,
  highlightTarget,
  openListKey,
  openYesNoField,
  yesNoHighlight = 'No',
  onFieldChange,
  onToggleList,
  onOpenYesNo,
  onYesNoHighlightChange,
  onYesNoSelect,
  variant = 'party',
  mode = 'tds',
  parentPrimaryGroup,
  fyStartDate = '1-Apr-26',
  companyState = 'Maharashtra',
  showOpeningBalanceBox = true,
  openingBalanceTotals,
  editableOpeningBalance = false,
}) => {
  const inputCls = (field: string) =>
    `px-1 h-[19px] text-[10.5px] font-bold text-[#111827] outline-none border ${
      highlightTarget === field
        ? 'bg-[#fdf2c6] border-transparent tally-target-active'
        : activeField === field || openListKey === field
          ? 'bg-[#fdf2c6] border-[#2c649c]'
          : 'bg-transparent border-transparent focus:bg-[#fdf2c6] focus:border-[#2c649c]'
    }`;

  const comboBtn = (
    id: string,
    field: string,
    label: string,
    value: string,
    widthCls = 'w-[46%]',
  ) => (
    <button
      id={id}
      data-walkthrough-target={field}
      type="button"
      role="combobox"
      aria-expanded={openListKey === field}
      aria-haspopup="listbox"
      aria-label={label}
      onClick={() => onToggleList?.(field)}
      className={`${widthCls} text-left cursor-pointer truncate ${
        openListKey === field
          ? 'px-1 h-[19px] text-[10.5px] font-bold text-[#111827] bg-white border border-[#2c649c] outline-none'
          : inputCls(field)
      }`}
    >
      {value || <span className="font-normal text-[#64748b]">Select</span>}
    </button>
  );

  const showExpenseStatutory =
    variant === 'expense' || formState.ledgerUnder === 'Indirect Expenses';
  const showPayableStatutory =
    variant === 'payable' || formState.ledgerUnder === 'Duties & Taxes';
  const showPartyStatutory =
    !showExpenseStatutory && !showPayableStatutory;

  const isDeductibleYes = (formState.ledgerIsTdsDeductible || 'No') === 'Yes';

  return (
    <div className="relative flex-1 bg-white flex flex-col justify-between overflow-hidden tally-stage-font text-[10.5px] text-[#111827]">
      {/* Top header row with Name / (alias) and Total Opening Balance */}
      <div className="flex justify-between items-start border-b border-[#cbd5e1] px-2.5 pt-1.5 pb-2">
        <div className="w-[55%] space-y-0.5">
          <div className="flex items-center">
            <label htmlFor="ledger-name" className="w-[14%] font-semibold">
              Name
            </label>
            <span className="mr-1">:</span>
            <input
              id="ledger-name"
              data-walkthrough-target="ledgerName"
              type="text"
              value={formState.ledgerName || ''}
              onChange={(e) => onFieldChange('ledgerName', e.target.value)}
              placeholder="_"
              className={`w-[58%] ${inputCls('ledgerName')}`}
            />
          </div>
          <div className="flex items-center italic text-[#334155]">
            <span className="w-[14%]">(alias)</span>
            <span className="mr-1">:</span>
          </div>
        </div>

        {/* Authentic Total Opening Balance box */}
        {showOpeningBalanceBox && (
          <div className="border-l border-[#cbd5e1] pl-3 pr-2 min-w-[215px] text-right">
            <div className="font-bold text-[10px] border-b border-[#cbd5e1] pb-0.5 mb-1">
              Total Opening Balance
            </div>
            <div className="font-bold tabular-nums text-[10px]">
              {openingBalanceTotals
                ? `${openingBalanceTotals.dr.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Dr`
                : mode === 'standard'
                  ? '0.00 Dr'
                  : '60,00,000.00 Dr'}
            </div>
            <div className="font-bold tabular-nums text-[10px]">
              {openingBalanceTotals
                ? `${openingBalanceTotals.cr.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Cr`
                : mode === 'standard'
                  ? '0.00 Cr'
                  : '60,00,000.00 Cr'}
            </div>
          </div>
        )}
      </div>

      {/* Main two-column Ledger body */}
      <div className="flex-1 grid grid-cols-[1fr_1fr] divide-x divide-[#cbd5e1] min-h-0">
        {/* Left column: Under + Bill-by-bill / Statutory Details */}
        <div className="px-2.5 py-2 space-y-3">
          <div>
            <div className="flex items-center">
              <label htmlFor="ledger-under" className="w-[34%]">
                Under
              </label>
              <span className="mr-1">:</span>
              {comboBtn(
                'ledger-under',
                'ledgerUnder',
                'Under Group',
                formState.ledgerUnder || 'Capital Account',
                'w-[54%]',
              )}
            </div>
            {parentPrimaryGroup && (
              <div className="flex items-center mt-0.5">
                <span className="w-[34%]" />
                <span className="mr-1 opacity-0">:</span>
                <span className="px-1 text-[9.5px] italic text-[#334155]">
                  ({parentPrimaryGroup})
                </span>
              </div>
            )}
          </div>

          {mode === 'standard' ? (
            <div data-keep-clear="ledger-statutory" className="pt-1 space-y-1 text-[10.5px]">
              <div className="flex items-center">
                <span className="w-[50%]">Maintain balances bill-by-bill</span>
                <span className="mr-1">:</span>
                <span className="font-bold">
                  {parentPrimaryGroup === 'Sundry Debtors' || parentPrimaryGroup === 'Sundry Creditors'
                    ? 'Yes'
                    : 'No'}
                </span>
              </div>
              {(parentPrimaryGroup === 'Sundry Debtors' || parentPrimaryGroup === 'Sundry Creditors') && (
                <>
                  <div className="flex items-center pl-2">
                    <span className="w-[48%]">Default credit period</span>
                    <span className="mr-1">:</span>
                  </div>
                  <div className="flex items-center pl-2">
                    <span className="w-[48%]">Check for credit days during voucher entry</span>
                    <span className="mr-1">:</span>
                    <span className="font-bold">No</span>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div data-keep-clear="ledger-statutory" className="pt-2 space-y-1">
              <div className="font-bold underline mb-1">Statutory Details</div>

              {showExpenseStatutory && (
              <>
                <div className="flex items-center">
                  <label htmlFor="ledger-tds-applicable" className="w-[34%]">
                    Is TDS Applicable
                  </label>
                  <span className="mr-1">:</span>
                  {comboBtn(
                    'ledger-tds-applicable',
                    'ledgerIsTdsApplicable',
                    'Is TDS Applicable',
                    formState.ledgerIsTdsApplicable || 'Undefined',
                    'w-[36%]',
                  )}
                </div>
                <div className="flex items-center pl-2">
                  <label htmlFor="ledger-nop-select" className="w-[32.5%]">
                    Nature of Payment
                  </label>
                  <span className="mr-1">:</span>
                  {comboBtn(
                    'ledger-nop-select',
                    'ledgerNatureOfPayment',
                    'Nature of Payment',
                    formState.ledgerNatureOfPayment || 'Not Applicable',
                    'w-[42%]',
                  )}
                </div>
              </>
            )}

            {showPayableStatutory && (
              <>
                <div className="flex items-center">
                  <label htmlFor="ledger-duty-type" className="w-[34%]">
                    Type of duty/tax
                  </label>
                  <span className="mr-1">:</span>
                  {comboBtn(
                    'ledger-duty-type',
                    'ledgerDutyType',
                    'Type of duty/tax',
                    formState.ledgerDutyType || 'Others',
                    'w-[32%]',
                  )}
                </div>
                <div className="flex items-center">
                  <label htmlFor="ledger-nop-select" className="w-[34%]">
                    Nature of Payment
                  </label>
                  <span className="mr-1">:</span>
                  {comboBtn(
                    'ledger-nop-select',
                    'ledgerNatureOfPayment',
                    'Nature of Payment',
                    formState.ledgerNatureOfPayment || 'Not Applicable',
                    'w-[42%]',
                  )}
                </div>
              </>
            )}

            {showPartyStatutory && (
              <>
                <div className="flex items-center">
                  <span className="w-[34%]">Is TDS Deductible</span>
                  <span className="mr-1">:</span>
                  <div className="relative">
                    <button
                      id="ledger-tds-deductible"
                      data-walkthrough-target="ledgerIsTdsDeductible"
                      type="button"
                      aria-haspopup="listbox"
                      aria-expanded={openYesNoField === 'ledgerIsTdsDeductible'}
                      onClick={() => onOpenYesNo?.('ledgerIsTdsDeductible')}
                      className={`cursor-pointer ${inputCls('ledgerIsTdsDeductible')}`}
                    >
                      {formState.ledgerIsTdsDeductible || 'No'}
                    </button>
                    {openYesNoField === 'ledgerIsTdsDeductible' && (
                      <TallyYesNoPopup
                        label="Is TDS Deductible"
                        highlightedValue={yesNoHighlight}
                        onHighlightChange={(v) => onYesNoHighlightChange?.(v)}
                        onSelect={(v) => onYesNoSelect?.('ledgerIsTdsDeductible', v)}
                      />
                    )}
                  </div>
                </div>

                {isDeductibleYes && (
                  <>
                    <div className="flex items-center pl-2">
                      <span className="w-[32.5%]">Treat as TDS Expenses</span>
                      <span className="mr-1">:</span>
                      <span className="font-bold px-1">No</span>
                    </div>
                    <div className="flex items-center pl-2">
                      <label htmlFor="ledger-deductee-type" className="w-[32.5%]">
                        Deductee type
                      </label>
                      <span className="mr-1">:</span>
                      {comboBtn(
                        'ledger-deductee-type',
                        'ledgerDeducteeType',
                        'Deductee type',
                        formState.ledgerDeducteeType || '♦ Unknown',
                        'w-[44%]',
                      )}
                    </div>
                    <div className="flex items-center pl-2">
                      <span className="w-[32.5%]">Deduct TDS in Same Voucher</span>
                      <span className="mr-1">:</span>
                      <span className="font-bold px-1">No</span>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
          )}
        </div>

        {/* Right column: Mailing Details, Banking, Tax Registration Details */}
        <div className="px-3 py-2 space-y-3">
          <div>
            <div className="font-bold underline mb-1">Mailing Details</div>
            <div className="flex items-center">
              <span className="w-[34%]">Name</span>
              <span className="mr-1">:</span>
              <span className="font-bold">{formState.ledgerName || ''}</span>
            </div>
            <div className="flex items-center">
              <span className="w-[34%]">Address</span>
              <span className="mr-1">:</span>
            </div>
            <div className="h-5" />
            <div className="flex items-center">
              <span className="w-[34%]">State</span>
              <span className="mr-1">:</span>
              <span className="font-bold">{companyState}</span>
            </div>
            <div className="flex items-center">
              <span className="w-[34%]">Country</span>
              <span className="mr-1">:</span>
              <span className="font-bold">India</span>
            </div>
            <div className="flex items-center">
              <span className="w-[34%]">Pincode</span>
              <span className="mr-1">:</span>
            </div>
          </div>

          <div>
            <div className="font-bold underline mb-1">Banking Details</div>
            <div className="flex items-center">
              <span className="w-[34%]">Provide bank details</span>
              <span className="mr-1">:</span>
              <span className="font-bold">No</span>
            </div>
          </div>

          <div>
            <div className="font-bold underline mb-1">Tax Registration Details</div>
            <div className="flex items-center">
              <label htmlFor="ledger-pan" className="w-[34%]">
                PAN/IT No.
              </label>
              <span className="mr-1">:</span>
              <input
                id="ledger-pan"
                data-walkthrough-target="ledgerPan"
                type="text"
                value={formState.ledgerPan || ''}
                onChange={(e) => onFieldChange('ledgerPan', e.target.value.toUpperCase())}
                placeholder={mode === 'tds' && showPartyStatutory ? 'AABFA1234K' : ''}
                className={`w-[36%] font-mono ${inputCls('ledgerPan')}`}
              />
            </div>
            {mode === 'tds' && (
              <div className="text-[9.5px] italic text-[#475569]">
                (PAN is mandatory for e-TDS, should be of 10 Characters)
              </div>
            )}
            <div className="flex items-center mt-1">
              <span className="w-[34%]">Registration type</span>
              <span className="mr-1">:</span>
              <span className="font-bold">Regular</span>
            </div>
            <div className="flex items-center">
              <span className="w-[34%]">GSTIN/UIN</span>
              <span className="mr-1">:</span>
            </div>
            {mode === 'standard' && (
              <div className="flex items-center">
                <span className="w-[34%]">Set/Alter additional GST details</span>
                <span className="mr-1">:</span>
                <span className="font-bold">No</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Opening Balance footer */}
      <div className="h-[26px] shrink-0 border-t border-[#cbd5e1] px-4 flex items-center justify-center gap-2 text-[10.5px]">
        <span className="font-bold">Opening Balance</span>
        <span className="text-[#475569]">( on {fyStartDate} ) :</span>
        {editableOpeningBalance && (
          <>
            <input
              id="ledger-opbal"
              data-walkthrough-target="ledgerOpBal"
              type="text"
              value={formState.ledgerOpBal || ''}
              placeholder="0.00"
              onChange={(e) => onFieldChange('ledgerOpBal', e.target.value)}
              className={`w-[100px] text-right tabular-nums ${inputCls('ledgerOpBal')}`}
            />
            <select
              id="ledger-opbal-type"
              data-walkthrough-target="ledgerOpBalType"
              aria-label="Opening balance type"
              value={formState.ledgerOpBalType || 'Dr'}
              onChange={(e) => onFieldChange('ledgerOpBalType', e.target.value)}
              onKeyDown={(e) => {
                if (e.key.toLowerCase() === 'd') {
                  e.preventDefault();
                  onFieldChange('ledgerOpBalType', 'Dr');
                } else if (e.key.toLowerCase() === 'c') {
                  e.preventDefault();
                  onFieldChange('ledgerOpBalType', 'Cr');
                }
              }}
              className={`w-[46px] cursor-pointer ${inputCls('ledgerOpBalType')}`}
            >
              <option value="Dr">Dr</option>
              <option value="Cr">Cr</option>
            </select>
          </>
        )}
      </div>
    </div>
  );
};
