import React from 'react';
import { Bell, Search, X, Minus, Square, ChevronLeft, Calculator } from 'lucide-react';
import type { ScreenType } from '../../types/demo';
import type { TallyTopMenuId } from '../../types/sandbox';

interface TallyTopBarProps {
  screenType: ScreenType;
  subTitle: string;
  companyHeaderLabel?: string;
  highlightTarget?: string;
  onCompanyMenuClick?: () => void;
  onFunctionKeyClick?: (key: string) => void;
  activeTopMenu?: TallyTopMenuId | null;
  onTopMenuClick?: (menuId: TallyTopMenuId) => void;
  onGoToClick?: () => void;
  smartFindQuery?: string;
  onSmartFindChange?: (query: string) => void;
  onSmartFindSubmit?: () => void;
  onCloseSubHeader?: () => void;
  smartFindInputRef?: React.RefObject<HTMLInputElement | null>;
}

const MENU_ITEMS: Array<{ hotkey: string; label: string; key: TallyTopMenuId }> = [
  { hotkey: 'K', label: ': Company', key: 'company' },
  { hotkey: 'Y', label: ': Data', key: 'data' },
  { hotkey: 'Z', label: ': Exchange', key: 'exchange' },
];

const RIGHT_MENU_ITEMS: Array<{ hotkey: string; label: string; key: TallyTopMenuId }> = [
  { hotkey: 'O', label: ': Import', key: 'import' },
  { hotkey: 'E', label: ': Export', key: 'export' },
  { hotkey: 'M', label: ': Share', key: 'share' },
  { hotkey: 'P', label: ': Print', key: 'print' },
  { hotkey: 'F1', label: ': Help', key: 'help' },
];

export const TallyTopBar: React.FC<TallyTopBarProps> = ({
  screenType,
  subTitle,
  companyHeaderLabel,
  highlightTarget,
  onCompanyMenuClick,
  activeTopMenu,
  onTopMenuClick,
  onGoToClick,
  smartFindQuery,
  onSmartFindChange,
  onSmartFindSubmit,
  onCloseSubHeader,
  smartFindInputRef,
}) => {
  const isCompanyMenuOpen = screenType === 'company-menu' || activeTopMenu === 'company';

  const handleMenuPress = (menuId: TallyTopMenuId) => {
    if (menuId === 'company' && onCompanyMenuClick) {
      onCompanyMenuClick();
      return;
    }
    onTopMenuClick?.(menuId);
  };

  return (
    <div data-keep-clear="tally-topbar" className="shrink-0 select-none tally-stage-font">
      {/* Row 1: Main deep slate-blue TallyPrime header */}
      <div className="bg-[#152b3d] text-white px-2.5 pt-1 pb-0.5 flex flex-col justify-between h-[52px]">
        {/* Micro window bar with logo + centered Alt+F search box */}
        <div className="flex items-center justify-between gap-2 h-[22px]">
          <div className="flex items-baseline gap-1.5 shrink-0">
            <span className="text-[16px] font-bold italic tracking-tight leading-none text-white">
              Tally
            </span>
            <span className="text-[9px] font-semibold tracking-wider text-amber-300 uppercase">
              EDU
            </span>
          </div>

          {onSmartFindChange ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSmartFindSubmit?.();
              }}
              className="flex items-center gap-1.5 bg-white text-[#1d4e89] px-2 h-[19px] w-[34%] min-w-[210px] border border-[#7bb2dc] text-[10px] font-medium focus-within:ring-1 focus-within:ring-[#2563EB]"
            >
              <Search className="w-3 h-3 shrink-0 text-[#2b6ca3]" aria-hidden="true" />
              <input
                ref={smartFindInputRef}
                type="text"
                value={smartFindQuery ?? ''}
                onChange={(e) => onSmartFindChange(e.target.value)}
                placeholder="Find details entered in masters and transactions. (Alt+F)"
                aria-label="Find details in masters and transactions"
                className="w-full bg-transparent text-[#0f3451] placeholder:text-[#2b6ca3]/80 outline-none text-[10px]"
              />
            </form>
          ) : (
            <button
              type="button"
              onClick={onGoToClick}
              className="flex items-center gap-1.5 bg-white text-[#1d4e89] px-2 h-[19px] w-[30%] min-w-[200px] border border-[#7bb2dc] text-[10px] font-medium truncate hover:bg-[#f0f7fc] cursor-pointer"
              title="Go To / Find (Alt+G)"
            >
              <Search className="w-3 h-3 shrink-0 text-[#2b6ca3]" aria-hidden="true" />
              <span className="truncate">Find details entered in masters and transactions. (Alt+F)</span>
            </button>
          )}

          <div className="flex items-center gap-2.5 text-slate-300 shrink-0">
            <Bell className="w-3 h-3 text-slate-300" aria-hidden="true" />
            <Minus className="w-3 h-3 opacity-75" aria-hidden="true" />
            <Square className="w-2.5 h-2.5 opacity-75" aria-hidden="true" />
            <X className="w-3 h-3 opacity-75" aria-hidden="true" />
          </div>
        </div>

        {/* Menu link row */}
        <div className="flex items-center justify-between gap-2 h-[26px] text-[11px]">
          <div className="flex items-center gap-0.5">
            <span className="text-[15px] font-bold tracking-tight leading-none mr-5 text-white -mt-1.5">
              Prime
            </span>
            {MENU_ITEMS.map((item) => {
              const isCompany = item.key === 'company';
              const active = isCompany ? isCompanyMenuOpen : activeTopMenu === item.key;
              const isHighlighted = isCompany && highlightTarget === 'kCompany';
              const isInteractive = isCompany
                ? Boolean(onCompanyMenuClick || onTopMenuClick)
                : Boolean(onTopMenuClick);
              return (
                <button
                  key={item.key}
                  type="button"
                  data-walkthrough-target={isCompany ? 'kCompany' : undefined}
                  data-tally-menu={item.key}
                  aria-expanded={active}
                  onClick={() => handleMenuPress(item.key)}
                  className={`px-2.5 h-[24px] flex items-center text-[11px] whitespace-nowrap transition-colors ${
                    isInteractive ? 'cursor-pointer' : 'cursor-default'
                  } ${
                    active
                      ? 'bg-[#08131d] text-white font-semibold'
                      : 'text-slate-100 hover:bg-[#1f3d54]'
                  } ${isHighlighted ? 'tally-target-active' : ''}`}
                >
                  <span className="tally-hotkey font-semibold">{item.hotkey}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            data-tally-goto="true"
            onClick={onGoToClick}
            className="bg-[#eaf4fb] text-[#0f3451] border border-[#9fc4de] px-5 h-[22px] text-[11px] font-medium flex items-center whitespace-nowrap hover:bg-white transition-colors cursor-pointer"
          >
            <span className="tally-hotkey font-semibold text-[#1e5c8e]">G</span>
            <span>: Go To</span>
          </button>

          <div className="flex items-center gap-1">
            {RIGHT_MENU_ITEMS.map((item) => {
              const active = activeTopMenu === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  data-tally-menu={item.key}
                  aria-expanded={active}
                  onClick={() => onTopMenuClick?.(item.key)}
                  className={`px-2 h-[24px] flex items-center text-[11px] whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#08131d] text-white font-semibold'
                      : 'text-slate-100 hover:bg-[#1f3d54]'
                  }`}
                >
                  <span className="tally-hotkey font-semibold">{item.hotkey}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 2: Light blue sub-header bar */}
      <div className="bg-[#8cc0e2] text-[#0b2538] h-[22px] px-2 flex items-center justify-between text-[11px] font-bold border-b border-[#6ba6cc]">
        <span className="truncate">{subTitle}</span>
        {companyHeaderLabel ? (
          <span className="truncate text-center flex-1 font-bold">{companyHeaderLabel}</span>
        ) : (
          <span className="flex-1" />
        )}
        {onCloseSubHeader ? (
          <button
            type="button"
            onClick={onCloseSubHeader}
            title="Close (Esc)"
            className="p-0.5 hover:bg-[#77afd4] cursor-pointer"
          >
            <X className="w-3.5 h-3.5 text-[#0b2538] shrink-0" aria-hidden="true" />
          </button>
        ) : (
          <X className="w-3.5 h-3.5 text-[#0b2538] shrink-0" aria-hidden="true" />
        )}
      </div>
    </div>
  );
};

interface TallyRightBarProps {
  screenType: ScreenType;
  onTriggerShortcut?: (shortcut: string) => void;
  onConfigureClick?: () => void;
  allowAllRightButtons?: boolean;
  activeVoucherKey?:
    | 'F4'
    | 'F5'
    | 'F6'
    | 'F7'
    | 'F8'
    | 'F9'
    | 'Alt+F5'
    | 'Alt+F6'
    | 'Alt+F7'
    | 'Alt+F8'
    | 'Alt+F9'
    | 'Ctrl+F5'
    | 'Ctrl+F6'
    | 'Ctrl+F7'
    | 'Ctrl+F8'
    | 'Ctrl+F9';
  highlightTarget?: string;
  onToggleCalculator?: () => void;
  calculatorOpen?: boolean;
  showConfigure?: boolean;
  hideButtons?: boolean;
}

export const TallyRightBar: React.FC<TallyRightBarProps> = ({
  screenType,
  onTriggerShortcut,
  onConfigureClick,
  allowAllRightButtons = false,
  activeVoucherKey,
  highlightTarget,
  onToggleCalculator,
  calculatorOpen = false,
  showConfigure,
  hideButtons = false,
}) => {
  if (hideButtons) {
    return (
      <aside className="w-[10.5%] min-w-[110px] bg-[#dfeef9] border-l border-[#9bc1dd] shrink-0 select-none" />
    );
  }
  const isGateway =
    screenType === 'gateway' ||
    screenType === 'company-menu' ||
    screenType === 'display-more-reports' ||
    screenType === 'statutory-reports' ||
    screenType === 'tds-reports';
  const isMasterList = screenType === 'master-creation';
  const isGroup = screenType === 'group-creation';
  const isCostCategory = screenType === 'cost-category-creation';
  const isCostCentre = screenType === 'cost-centre-creation';
  const isTdsNop = screenType === 'tds-nature-creation';
  const isLedger = screenType === 'ledger-creation';
  const isVoucher =
    screenType === 'voucher-journal' ||
    screenType === 'voucher-payment' ||
    screenType === 'order-voucher' ||
    screenType === 'stock-journal' ||
    screenType === 'physical-stock' ||
    Boolean(activeVoucherKey);
  const isOutstandings = screenType === 'tds-outstandings';
  const isCompanyCreate = screenType === 'company-creation';
  const isStatutory =
    screenType === 'f11-features' ||
    screenType === 'gst-details' ||
    screenType === 'tds-details' ||
    screenType === 'person-responsible';

  const renderKeyButton = (
    keyLabel: string,
    text: string,
    enabled: boolean,
    onClick?: () => void,
    isActiveVoucher = false,
    target?: string,
  ) => {
    const isHighlighted = Boolean(target && highlightTarget === target);
    return (
      <button
        key={keyLabel + text}
        type="button"
        data-walkthrough-target={target}
        disabled={!enabled}
        onClick={enabled ? onClick : undefined}
        className={`w-full h-[21px] px-1.5 flex items-center justify-between text-[9.5px] border transition-colors ${
          isHighlighted
            ? 'bg-[#fdf2c6] border-[#2c649c] text-[#111827] font-semibold tally-target-active cursor-pointer'
            : isActiveVoucher
              ? 'bg-[#f4f8fc] border-[#d3e2ee] text-[#94a3b8] cursor-default'
              : enabled
                ? 'bg-white border-[#b0cfe5] text-[#111827] hover:bg-[#f0f7fc] cursor-pointer'
                : 'bg-[#f4f8fc] border-[#d3e2ee] text-[#94a3b8] cursor-default'
        }`}
      >
        <span className="truncate">
          <span
            className={
              (enabled && !isActiveVoucher) || isHighlighted
                ? 'tally-hotkey font-semibold text-[#1d5b91]'
                : 'tally-hotkey font-semibold'
            }
          >
            {keyLabel}
          </span>
          {text ? `: ${text}` : ''}
        </span>
        <ChevronLeft
          className={`w-2.5 h-2.5 shrink-0 ${
            (enabled && !isActiveVoucher) || isHighlighted ? 'text-[#2c649c]' : 'text-[#b5c7d6]'
          }`}
          aria-hidden="true"
        />
      </button>
    );
  };

  const shouldShowConfigure =
    showConfigure ?? (allowAllRightButtons || (!isGateway && !isMasterList));

  return (
    <aside className="w-[12.2%] min-w-[134px] bg-[#dfeef9] border-l border-[#9bc1dd] flex flex-col justify-between p-1 select-none tally-stage-font shrink-0">
      <div className="space-y-1">
        {!isMasterList && (
          <>
            {renderKeyButton(
              'F2',
              isGateway || isVoucher ? 'Date' : 'Period',
              allowAllRightButtons || (!isTdsNop && !isCostCategory && !isCostCentre),
              () => onTriggerShortcut?.('F2'),
            )}
            {renderKeyButton(
              'F3',
              'Company',
              allowAllRightButtons ||
                isGateway ||
                isStatutory ||
                isTdsNop ||
                isVoucher ||
                isGroup ||
                isCostCategory ||
                isCostCentre ||
                isLedger ||
                isCompanyCreate,
              () => onTriggerShortcut?.('F3'),
            )}
          </>
        )}

        {(isVoucher || allowAllRightButtons) && !isOutstandings && (
          <>
            <div className="h-1" />
            {renderKeyButton('F4', 'Contra', activeVoucherKey !== 'F4', () => onTriggerShortcut?.('F4'), activeVoucherKey === 'F4', 'vchKey-F4')}
            {renderKeyButton(
              'F5',
              'Payment',
              activeVoucherKey ? activeVoucherKey !== 'F5' : screenType !== 'voucher-payment',
              () => onTriggerShortcut?.('F5'),
              activeVoucherKey ? activeVoucherKey === 'F5' : screenType === 'voucher-payment',
              'vchKey-F5',
            )}
            {renderKeyButton('F6', 'Receipt', activeVoucherKey !== 'F6', () => onTriggerShortcut?.('F6'), activeVoucherKey === 'F6', 'vchKey-F6')}
            {renderKeyButton(
              'F7',
              'Journal',
              activeVoucherKey ? activeVoucherKey !== 'F7' : screenType !== 'voucher-journal',
              () => onTriggerShortcut?.('F7'),
              activeVoucherKey ? activeVoucherKey === 'F7' : screenType === 'voucher-journal',
              'vchKey-F7',
            )}
            {renderKeyButton('F8', 'Sales', activeVoucherKey !== 'F8', () => onTriggerShortcut?.('F8'), activeVoucherKey === 'F8', 'vchKey-F8')}
            {renderKeyButton('F9', 'Purchase', activeVoucherKey !== 'F9', () => onTriggerShortcut?.('F9'), activeVoucherKey === 'F9', 'vchKey-F9')}
            {renderKeyButton(
              'F10',
              'Other Vouchers',
              true,
              () => onTriggerShortcut?.('F10'),
              Boolean(
                activeVoucherKey &&
                  !['F4', 'F5', 'F6', 'F7', 'F8', 'F9'].includes(activeVoucherKey),
              ),
              'vchKey-F10',
            )}
            <div className="h-1" />
            {renderKeyButton('F', 'Autofill', false)}
            {renderKeyButton('H', 'Change Mode', true, () => onTriggerShortcut?.('Ctrl+H'))}
            {renderKeyButton('I', 'More Details', true, () => onTriggerShortcut?.('Ctrl+I'))}
            {renderKeyButton('O', 'Related Reports', false)}
            <div className="h-1" />
            {renderKeyButton('L', 'Optional', true)}
            {renderKeyButton('T', 'Post-Dated', true)}
            <div className="h-2.5" />
            {renderKeyButton('U', 'Unused Vch No.', true)}
          </>
        )}

        {isOutstandings && !allowAllRightButtons && (
          <>
            {renderKeyButton('F4', '', false)}
            <div className="h-1.5" />
            {renderKeyButton('F5', 'Party-wise', true, () => onTriggerShortcut?.('F5'))}
            {['F6', 'F7', 'F8', 'F9', 'F10'].map((fk) => renderKeyButton(fk, '', false))}
            <div className="h-1.5" />
            {renderKeyButton('B', 'Basis of Values', true, () => onTriggerShortcut?.('Ctrl+B'))}
            {renderKeyButton('H', 'Change View', true, () => onTriggerShortcut?.('Ctrl+H'))}
            {renderKeyButton('L', 'Save View', true, () => onTriggerShortcut?.('Ctrl+L'))}
          </>
        )}

        {!allowAllRightButtons &&
          !isVoucher &&
          (isTdsNop || isLedger || isGroup || isCostCategory || isCostCentre) && (
          <>
            <div className="h-1.5" />
            {['F4', 'F5', 'F6', 'F7', 'F8', 'F9'].map((fk) => renderKeyButton(fk, '', false))}
            {renderKeyButton('F10', 'Other Masters', true, () => onTriggerShortcut?.('F10'))}
            <div className="h-1.5" />
            {renderKeyButton('I', 'More Details', true, () => onTriggerShortcut?.('Ctrl+I'))}
            {isTdsNop && renderKeyButton('H', 'Helper', true, () => onTriggerShortcut?.('Ctrl+H'))}
            {(isGroup || isLedger) && (
              <>
                <div className="h-1.5" />
                {renderKeyButton('B', 'Get HSN/SAC Info', false)}
              </>
            )}
            {isLedger && renderKeyButton('L', 'Fetch GSTIN/UIN', false)}
          </>
        )}

        {!allowAllRightButtons && !isVoucher && (isCompanyCreate || isStatutory) && (
          <>
            <div className="h-2" />
            {['F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10'].map((fk) =>
              renderKeyButton(fk, '', false),
            )}
            <div className="h-2" />
            {isCompanyCreate && renderKeyButton('R', 'Group Company', true, () => onTriggerShortcut?.('Ctrl+R'))}
            {isStatutory && renderKeyButton('I', 'More Details', true, () => onTriggerShortcut?.('Ctrl+I'))}
          </>
        )}
      </div>

      <div className="pt-1 space-y-1">
        {onToggleCalculator && (
          <button
            type="button"
            onClick={onToggleCalculator}
            className={`w-full h-[22px] px-1.5 flex items-center justify-between text-[10px] border cursor-pointer transition-colors ${
              calculatorOpen
                ? 'bg-[#152b3d] border-[#152b3d] text-white'
                : 'bg-white border-[#b0cfe5] text-[#111827] hover:bg-[#f0f7fc]'
            }`}
          >
            <span className="truncate flex items-center gap-1">
              <Calculator className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>Ctrl+N Calc</span>
            </span>
          </button>
        )}
        {shouldShowConfigure && (
          <button
            type="button"
            data-tally-f12="true"
            onClick={onConfigureClick}
            className="w-full h-[22px] px-1.5 flex items-center justify-between text-[10px] bg-white border border-[#b0cfe5] text-[#111827] hover:bg-[#f0f7fc] cursor-pointer"
          >
            <span className="truncate">
              <span className="tally-hotkey font-semibold text-[#1d5b91]">F12</span>: Configure
            </span>
          </button>
        )}
      </div>
    </aside>
  );
};

interface TallyBottomBarProps {
  showDelete?: boolean;
  showCancel?: boolean;
  reportMode?: boolean;
  quitOnly?: boolean;
  highlightTarget?: string;
  onAccept?: () => void;
  onQuit?: () => void;
  onDelete?: () => void;
  onCancel?: () => void;
}

export const TallyBottomBar: React.FC<TallyBottomBarProps> = ({
  showDelete = false,
  showCancel = false,
  reportMode = false,
  quitOnly = false,
  highlightTarget,
  onAccept,
  onQuit,
  onDelete,
  onCancel,
}) => {
  if (quitOnly) {
    return (
      <div className="h-[24px] shrink-0 bg-[#9ec3dd] border-t border-[#7eaac9] flex items-stretch gap-1 px-0.5 py-[2px] text-[10.5px] select-none tally-stage-font">
        <button
          type="button"
          onClick={onQuit}
          className="h-full w-[9.5%] min-w-[82px] border border-[#b5cde0] px-1.5 flex items-center justify-between bg-[#eef5fb] hover:bg-white text-[#111827] cursor-pointer shrink-0"
        >
          <span>
            <span className="tally-hotkey font-semibold text-[#1d5b91]">Q</span>: Quit
          </span>
          <span className="text-[8px] text-[#94a3b8]">^</span>
        </button>
        <div className="flex-1 grid grid-cols-9 gap-1 min-w-0">
          {Array.from({ length: 9 }).map((_, idx) => (
            <div
              key={idx}
              className="h-full bg-white border border-[#c4d5e3] flex items-center justify-end pr-1"
            >
              <span className="w-[6px] h-full border-l border-[#e2ebf3]" aria-hidden="true" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="h-[26px] shrink-0 bg-[#eef5fb] border-t border-[#9bc1dd] flex items-center text-[10.5px] select-none tally-stage-font">
      <button
        type="button"
        onClick={onQuit}
        className="h-full w-[18%] min-w-[100px] border-r border-[#bfd6e8] px-2 flex items-center justify-between bg-white hover:bg-[#f0f7fc] text-[#111827] cursor-pointer"
      >
        <span>
          <span className="tally-hotkey font-semibold text-[#1d5b91]">Q</span>: Quit
        </span>
      </button>

      {reportMode ? (
        <>
          <div className="h-full w-[15%] min-w-[104px] border-r border-[#bfd6e8] px-2 flex items-center bg-white text-[#111827]">
            <span>
              <span className="tally-hotkey font-semibold text-[#1d5b91]">Space</span>: Select
            </span>
          </div>
          <div className="flex-1 bg-[#eef5fb] h-full" />
          <div className="h-full w-[15%] min-w-[104px] border-l border-[#bfd6e8] px-2 flex items-center bg-white text-[#111827]">
            <span>
              <span className="tally-hotkey font-semibold text-[#1d5b91]">R</span>: Remove Line
            </span>
          </div>
          <div className="h-full w-[15%] min-w-[104px] border-l border-[#bfd6e8] px-2 flex items-center bg-[#f8fafc] text-[#94a3b8]">
            <span>
              <span className="tally-hotkey">U</span>: Restore Line
            </span>
          </div>
        </>
      ) : showDelete || showCancel ? (
        <div className="flex-1 grid grid-cols-9 gap-1 pl-1 pr-0.5 py-[2px] h-full bg-[#9ec3dd] min-w-0">
          {[0, 1].map((slot) => (
            <div
              key={slot}
              className="h-full bg-white border border-[#c4d5e3] flex items-center justify-end pr-1"
            >
              <span className="text-[8px] text-[#94a3b8]">^</span>
            </div>
          ))}
          <button
            type="button"
            data-walkthrough-target="accept"
            onClick={onAccept}
            className={`h-full border border-[#b5cde0] px-1.5 flex items-center justify-between bg-white hover:bg-[#e0f2fe] text-[#111827] font-medium cursor-pointer ${
              highlightTarget === 'accept' ? 'tally-target-active-inset' : ''
            }`}
          >
            <span className="truncate">
              <span className="tally-hotkey font-semibold text-[#1d5b91]">A</span>: Accept
            </span>
            <span className="text-[8px] text-[#94a3b8]">^</span>
          </button>
          {[3, 4].map((slot) => (
            <div
              key={slot}
              className="h-full bg-white border border-[#c4d5e3] flex items-center justify-end pr-1"
            >
              <span className="text-[8px] text-[#94a3b8]">^</span>
            </div>
          ))}
          <button
            type="button"
            onClick={onDelete}
            disabled={!onDelete}
            className={`h-full border border-[#c4d5e3] px-1.5 flex items-center justify-between ${
              onDelete
                ? 'bg-white hover:bg-[#fee2e2] text-[#111827] cursor-pointer'
                : 'bg-[#f8fafc] text-[#94a3b8] cursor-default'
            }`}
          >
            <span className="truncate">
              <span className={onDelete ? 'tally-hotkey font-semibold text-[#b91c1c]' : 'tally-hotkey'}>D</span>: Delete
            </span>
            <span className="text-[8px] text-[#b8c6d2]">^</span>
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={!onCancel}
            className={`h-full border border-[#b5cde0] px-1.5 flex items-center justify-between ${
              onCancel
                ? 'bg-white hover:bg-[#f0f7fc] text-[#111827] cursor-pointer'
                : 'bg-white text-[#111827] cursor-default'
            }`}
          >
            <span className="truncate">
              <span className="tally-hotkey font-semibold text-[#1d5b91]">X</span>: Cancel Vch
            </span>
            <span className="text-[8px] text-[#94a3b8]">^</span>
          </button>
          {[7, 8].map((slot) => (
            <div
              key={slot}
              className="h-full bg-white border border-[#c4d5e3] flex items-center justify-end pr-1"
            >
              <span className="text-[8px] text-[#94a3b8]">^</span>
            </div>
          ))}
        </div>
      ) : (
        <>
          <button
            type="button"
            data-walkthrough-target="accept"
            onClick={onAccept}
            className={`h-full w-[12%] min-w-[92px] border-r border-[#bfd6e8] px-2 flex items-center justify-between bg-white hover:bg-[#e0f2fe] text-[#111827] font-medium cursor-pointer ${
              highlightTarget === 'accept' ? 'tally-target-active-inset' : ''
            }`}
          >
            <span>
              <span className="tally-hotkey font-semibold text-[#1d5b91]">A</span>: Accept
            </span>
          </button>
          <div className="flex-1 bg-[#eef5fb] h-full" />
        </>
      )}
    </div>
  );
};

