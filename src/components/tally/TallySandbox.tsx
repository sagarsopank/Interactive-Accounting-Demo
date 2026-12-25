import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  Settings,
  Search,
  Calculator,
  Plus,
  Trash2,
  FileSpreadsheet,
  CheckCircle2,
} from 'lucide-react';
import type { AuthUser } from '../../types/demo';
import type {
  BillAllocation,
  F11Features,
  F12ConfigSet,
  F12ContextKey,
  SandboxLedger,
  SandboxView,
  SandboxVoucher,
  SandboxVoucherLine,
  SandboxVoucherType,
  TallySandboxState,
  TallyTopMenuId,
} from '../../types/sandbox';
import {
  BILL_WISE_GROUPS,
  F11_FEATURE_ROWS,
  computeLedgerBalances,
  computePendingBills,
  formatTallyAmount,
  isSettingVisible,
  loadSandboxState,
  nextVoucherNumber,
  resetSandboxState,
  saveSandboxState,
  sumBillAllocations,
  type GoToItem,
  type TopMenuEntry,
} from '../../utils/tallySandboxStore';
import { TallyBottomBar, TallyRightBar, TallyTopBar } from './TallyChrome';
import { TallyTopMenus } from './TallyTopMenus';
import {
  TallyBillWiseModal,
  TallyCalculatorPanel,
  TallyDatePeriodModal,
  TallyF12ConfigureModal,
  TallyGoToPalette,
  TallyUtilityModal,
  type UtilityModalKey,
} from './TallySandboxOverlays';

interface TallySandboxProps {
  user: AuthUser;
  onBack: () => void;
}

const LEDGER_GROUPS = [
  'Bank Accounts',
  'Capital Account',
  'Cash-in-Hand',
  'Current Assets',
  'Current Liabilities',
  'Direct Expenses',
  'Direct Incomes',
  'Duties & Taxes',
  'Fixed Assets',
  'Indirect Expenses',
  'Indirect Incomes',
  'Purchase Accounts',
  'Sales Accounts',
  'Sundry Creditors',
  'Sundry Debtors',
];

const VOUCHER_TYPE_TO_KEY: Record<SandboxVoucherType, 'F4' | 'F5' | 'F6' | 'F7' | 'F8' | 'F9'> = {
  Contra: 'F4',
  Payment: 'F5',
  Receipt: 'F6',
  Journal: 'F7',
  Sales: 'F8',
  Purchase: 'F9',
};

const KEY_TO_VOUCHER_TYPE: Record<string, SandboxVoucherType> = {
  F4: 'Contra',
  F5: 'Payment',
  F6: 'Receipt',
  F7: 'Journal',
  F8: 'Sales',
  F9: 'Purchase',
};

const VIEW_TITLES: Record<SandboxView, string> = {
  gateway: 'Gateway of Tally',
  'company-alter': 'Company Alteration',
  'f11-features': 'Company Features (F11)',
  'master-list': 'List of Masters',
  'ledger-create': 'Ledger Creation',
  'chart-of-accounts': 'Chart of Accounts',
  'voucher-entry': 'Accounting Voucher Creation',
  'day-book': 'Day Book',
  'balance-sheet': 'Balance Sheet',
  'profit-loss': 'Profit & Loss A/c',
  'trial-balance': 'Trial Balance',
  'bills-outstanding': 'Bills Outstandings (Receivable / Payable)',
  'stock-summary': 'Stock Summary',
  'ratio-analysis': 'Ratio Analysis',
  banking: 'Banking Utilities',
  'display-more-reports': 'Display More Reports',
  'tds-outstandings': 'TDS Outstandings',
};

function f12ContextForView(view: SandboxView): F12ContextKey {
  if (view === 'company-alter' || view === 'f11-features') return 'company';
  if (view === 'ledger-create' || view === 'chart-of-accounts') return 'ledger';
  if (view === 'voucher-entry' || view === 'day-book') return 'voucher';
  return 'general';
}

export const TallySandbox: React.FC<TallySandboxProps> = ({ user, onBack }) => {
  const [state, setState] = useState<TallySandboxState>(() =>
    loadSandboxState(typeof window !== 'undefined' ? window.localStorage : null, user.email, Boolean(user.isGuest)),
  );
  const [view, setView] = useState<SandboxView>('gateway');
  const [activeVoucherType, setActiveVoucherType] = useState<SandboxVoucherType>('Journal');
  const [activeTopMenu, setActiveTopMenu] = useState<TallyTopMenuId | null>(null);
  const [f12Open, setF12Open] = useState(false);
  const [goToOpen, setGoToOpen] = useState(false);
  const [smartFindQuery, setSmartFindQuery] = useState('');
  const [dateModalMode, setDateModalMode] = useState<'date' | 'period' | null>(null);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [utilityModal, setUtilityModal] = useState<UtilityModalKey>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');

  // Ledger Create Draft
  const [ledgerDraft, setLedgerDraft] = useState({
    name: '',
    alias: '',
    group: 'Sundry Creditors',
    maintainBillByBill: true,
    defaultCreditPeriod: '30 Days',
    openingBalance: '',
    openingSide: 'Cr' as 'Dr' | 'Cr',
    state: 'Maharashtra',
    pan: '',
    bankDetails: 'No',
    creditLimit: '',
    tdsApplicable: false,
    tdsNature: 'Professional Fees',
  });

  // Voucher Entry Draft
  const [voucherNo, setVoucherNo] = useState(() => nextVoucherNumber(state.vouchers, 'Journal'));
  const [voucherDate, setVoucherDate] = useState(state.company.currentDate);
  const [voucherNarration, setVoucherNarration] = useState('');
  const [voucherLines, setVoucherLines] = useState<SandboxVoucherLine[]>([
    { ledgerName: 'Professional Fees', side: 'Dr', amount: 0 },
    { ledgerName: 'Apex Consultants', side: 'Cr', amount: 0 },
  ]);
  const [voucherError, setVoucherError] = useState('');
  const [billModalLineIndex, setBillModalLineIndex] = useState<number | null>(null);
  const [companyDraft, setCompanyDraft] = useState(state.company);

  const stageRef = useRef<HTMLDivElement>(null);
  const smartFindRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      saveSandboxState(window.localStorage, user.email, Boolean(user.isGuest), state);
    }
  }, [state, user.email, user.isGuest]);

  useEffect(() => {
    setVoucherNo(nextVoucherNumber(state.vouchers, activeVoucherType));
  }, [activeVoucherType, state.vouchers]);

  useEffect(() => {
    if (view === 'company-alter') {
      setCompanyDraft(state.company);
    }
  }, [view, state.company]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const ledgerBalances = useMemo(
    () => computeLedgerBalances(state.ledgers, state.vouchers),
    [state.ledgers, state.vouchers],
  );

  const pendingBills = useMemo(
    () => computePendingBills(state.vouchers),
    [state.vouchers],
  );

  const indianFormat = state.f12.general.formatNumbersIndian;

  const findLedgerByName = useCallback(
    (name: string) => state.ledgers.find((l) => l.name.toLowerCase() === name.toLowerCase()),
    [state.ledgers],
  );

  const isLineBillWiseEligible = useCallback(
    (line: SandboxVoucherLine) => {
      if (!state.f11.enableBillWiseEntry || !state.f12.voucher.showBillWiseDetails) return false;
      const ledger = findLedgerByName(line.ledgerName);
      return Boolean(ledger && ledger.maintainBillByBill);
    },
    [state.f11.enableBillWiseEntry, state.f12.voucher.showBillWiseDetails, findLedgerByName],
  );

  const openVoucherType = useCallback((type: SandboxVoucherType) => {
    setActiveVoucherType(type);
    setVoucherDate(state.company.currentDate);
    setVoucherError('');
    setView('voucher-entry');
    if (type === 'Payment') {
      setVoucherLines([
        { ledgerName: 'Apex Consultants', side: 'Dr', amount: 0 },
        { ledgerName: 'HDFC Bank', side: 'Cr', amount: 0 },
      ]);
    } else if (type === 'Receipt') {
      setVoucherLines([
        { ledgerName: 'HDFC Bank', side: 'Dr', amount: 0 },
        { ledgerName: 'Metro Traders', side: 'Cr', amount: 0 },
      ]);
    } else if (type === 'Sales') {
      setVoucherLines([
        { ledgerName: 'Metro Traders', side: 'Dr', amount: 0 },
        { ledgerName: 'Sales Account', side: 'Cr', amount: 0 },
      ]);
    } else if (type === 'Purchase') {
      setVoucherLines([
        { ledgerName: 'Purchase Account', side: 'Dr', amount: 0 },
        { ledgerName: 'Apex Consultants', side: 'Cr', amount: 0 },
      ]);
    } else if (type === 'Contra') {
      setVoucherLines([
        { ledgerName: 'Cash', side: 'Dr', amount: 0 },
        { ledgerName: 'HDFC Bank', side: 'Cr', amount: 0 },
      ]);
    } else {
      setVoucherLines([
        { ledgerName: 'Professional Fees', side: 'Dr', amount: 0 },
        { ledgerName: 'Apex Consultants', side: 'Cr', amount: 0 },
      ]);
    }
  }, [state.company.currentDate]);

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && stageRef.current) {
        await stageRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if fullscreen blocked inside iframe
    }
  };

  const handleSaveLedger = useCallback(() => {
    const trimmed = ledgerDraft.name.trim();
    if (!trimmed) {
      showToast('Enter a ledger name before accepting.');
      return;
    }
    if (state.ledgers.some((l) => l.name.toLowerCase() === trimmed.toLowerCase())) {
      showToast(`Ledger "${trimmed}" already exists.`);
      return;
    }
    const newLedger: SandboxLedger = {
      id: `ldg-${Date.now()}`,
      name: trimmed,
      alias: ledgerDraft.alias.trim() || undefined,
      group: ledgerDraft.group,
      maintainBillByBill: BILL_WISE_GROUPS.has(ledgerDraft.group) ? ledgerDraft.maintainBillByBill : false,
      defaultCreditPeriod: ledgerDraft.defaultCreditPeriod.trim() || undefined,
      openingBalance: Number(ledgerDraft.openingBalance) || 0,
      openingSide: ledgerDraft.openingSide,
      state: ledgerDraft.state,
      pan: ledgerDraft.pan.trim() || undefined,
      tdsApplicable: ledgerDraft.tdsApplicable,
      tdsNature: ledgerDraft.tdsApplicable ? ledgerDraft.tdsNature : undefined,
    };
    setState((prev) => ({
      ...prev,
      ledgers: [...prev.ledgers, newLedger],
    }));
    showToast(`Ledger "${trimmed}" saved.`);
    setLedgerDraft((prev) => ({
      ...prev,
      name: '',
      alias: '',
      openingBalance: '',
      pan: '',
    }));
  }, [ledgerDraft, state.ledgers, showToast]);

  const handleSaveVoucher = useCallback(() => {
    const validLines = voucherLines.filter((l) => l.ledgerName && l.amount > 0);
    if (validLines.length < 2) {
      setVoucherError('Add at least two ledger lines with amounts greater than zero.');
      return;
    }
    const drTotal = validLines.filter((l) => l.side === 'Dr').reduce((s, l) => s + l.amount, 0);
    const crTotal = validLines.filter((l) => l.side === 'Cr').reduce((s, l) => s + l.amount, 0);
    if (Math.abs(drTotal - crTotal) > 0.01) {
      setVoucherError(
        `Voucher is unbalanced: Dr ${formatTallyAmount(drTotal, indianFormat)} ≠ Cr ${formatTallyAmount(crTotal, indianFormat)}.`,
      );
      return;
    }

    // If a bill-wise eligible party line has no allocations yet, prompt Bill-wise modal immediately!
    const missingAllocIdx = voucherLines.findIndex(
      (l) =>
        l.amount > 0 &&
        isLineBillWiseEligible(l) &&
        (!l.billAllocations || Math.abs(sumBillAllocations(l.billAllocations) - l.amount) > 0.01),
    );
    if (missingAllocIdx !== -1) {
      setBillModalLineIndex(missingAllocIdx);
      return;
    }

    const newVoucher: SandboxVoucher = {
      id: `vch-${Date.now()}`,
      voucherType: activeVoucherType,
      voucherNo,
      date: voucherDate || state.company.currentDate,
      narration: voucherNarration.trim(),
      lines: validLines,
    };

    setState((prev) => ({
      ...prev,
      vouchers: [...prev.vouchers, newVoucher],
    }));
    setVoucherNarration('');
    setVoucherError('');
    setVoucherLines((prev) => prev.map((l) => ({ ...l, amount: 0, billAllocations: undefined })));
    showToast(`${activeVoucherType} #${newVoucher.voucherNo} saved.`);
  }, [
    voucherLines,
    indianFormat,
    isLineBillWiseEligible,
    activeVoucherType,
    voucherNo,
    voucherDate,
    state.company.currentDate,
    voucherNarration,
    showToast,
  ]);

  const handleSaveCompany = useCallback(() => {
    setState((prev) => ({
      ...prev,
      company: { ...prev.company, ...companyDraft },
    }));
    showToast('Company details updated.');
  }, [companyDraft, showToast]);

  const handleAccept = useCallback(() => {
    if (view === 'f11-features') {
      showToast('Company Features (F11) saved.');
      setView('gateway');
    } else if (view === 'company-alter') {
      handleSaveCompany();
      setView('gateway');
    } else if (view === 'ledger-create') {
      handleSaveLedger();
    } else if (view === 'voucher-entry') {
      handleSaveVoucher();
    } else {
      showToast('Saved.');
    }
  }, [view, handleSaveCompany, handleSaveLedger, handleSaveVoucher, showToast]);

  const handleQuit = useCallback(() => {
    if (activeTopMenu) {
      setActiveTopMenu(null);
      return;
    }
    if (view === 'gateway') {
      onBack();
      return;
    }
    setView('gateway');
  }, [activeTopMenu, view, onBack]);

  const handleTopMenuSelect = useCallback(
    (entry: TopMenuEntry) => {
      if (entry.actionType === 'view' && entry.view) {
        setView(entry.view);
      } else if (entry.actionType === 'f12') {
        setF12Open(true);
      } else if (entry.actionType === 'modal' && entry.modalKey) {
        setUtilityModal(entry.modalKey);
      } else if (entry.actionType === 'quit') {
        onBack();
      }
    },
    [onBack],
  );

  const handleGoToSelect = useCallback(
    (item: GoToItem) => {
      if (item.voucherType) {
        openVoucherType(item.voucherType);
      } else {
        setView(item.view);
      }
    },
    [openVoucherType],
  );

  const handleRightShortcut = useCallback(
    (shortcut: string) => {
      if (shortcut === 'F2') {
        setDateModalMode(view === 'gateway' ? 'date' : 'period');
      } else if (shortcut === 'F3') {
        setView('company-alter');
      } else if (shortcut === 'F11') {
        setView('f11-features');
      } else if (shortcut === 'F10') {
        setGoToOpen(true);
      } else if (shortcut in KEY_TO_VOUCHER_TYPE) {
        openVoucherType(KEY_TO_VOUCHER_TYPE[shortcut]);
      } else if (shortcut === 'Ctrl+H') {
        setState((prev) => ({
          ...prev,
          f12: {
            ...prev.f12,
            voucher: {
              ...prev.f12.voucher,
              useSingleEntryMode: !prev.f12.voucher.useSingleEntryMode,
            },
          },
        }));
        showToast('Toggled Voucher Mode (Single / Double Entry).');
      } else if (shortcut === 'Ctrl+I') {
        setF12Open(true);
      }
    },
    [view, openVoucherType, showToast],
  );

  // Global keyboard shortcuts inside Sandbox
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Do not intercept when overlay modal is open
      if (f12Open || goToOpen || billModalLineIndex !== null || dateModalMode || utilityModal) {
        return;
      }

      if (e.altKey) {
        const k = e.key.toLowerCase();
        if (k === 'k') { e.preventDefault(); setActiveTopMenu((m) => (m === 'company' ? null : 'company')); return; }
        if (k === 'y') { e.preventDefault(); setActiveTopMenu((m) => (m === 'data' ? null : 'data')); return; }
        if (k === 'z') { e.preventDefault(); setActiveTopMenu((m) => (m === 'exchange' ? null : 'exchange')); return; }
        if (k === 'o') { e.preventDefault(); setActiveTopMenu((m) => (m === 'import' ? null : 'import')); return; }
        if (k === 'e') { e.preventDefault(); setActiveTopMenu((m) => (m === 'export' ? null : 'export')); return; }
        if (k === 'm') { e.preventDefault(); setActiveTopMenu((m) => (m === 'share' ? null : 'share')); return; }
        if (k === 'p') { e.preventDefault(); setActiveTopMenu((m) => (m === 'print' ? null : 'print')); return; }
        if (k === 'g') { e.preventDefault(); setGoToOpen(true); return; }
        if (k === 'f') { e.preventDefault(); smartFindRef.current?.focus(); return; }
        if (e.key === 'F2') { e.preventDefault(); setDateModalMode('period'); return; }
      }

      if (e.ctrlKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setCalculatorOpen((o) => !o);
        return;
      }
      if (e.ctrlKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        handleAccept();
        return;
      }
      if (e.key === 'F1') {
        e.preventDefault();
        setActiveTopMenu((m) => (m === 'help' ? null : 'help'));
      } else if (e.key === 'F2') {
        e.preventDefault();
        setDateModalMode('date');
      } else if (e.key === 'F3') {
        e.preventDefault();
        setView('company-alter');
      } else if (e.key === 'F11') {
        e.preventDefault();
        setView('f11-features');
      } else if (e.key === 'F12') {
        e.preventDefault();
        setF12Open(true);
      } else if (e.key in KEY_TO_VOUCHER_TYPE) {
        e.preventDefault();
        openVoucherType(KEY_TO_VOUCHER_TYPE[e.key]);
      } else if (e.key === 'Escape') {
        if (activeTopMenu) {
          e.preventDefault();
          setActiveTopMenu(null);
        } else if (view !== 'gateway') {
          e.preventDefault();
          setView('gateway');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    f12Open,
    goToOpen,
    billModalLineIndex,
    dateModalMode,
    utilityModal,
    activeTopMenu,
    view,
    handleAccept,
    openVoucherType,
  ]);

  const toggleF11 = (key: keyof F11Features) => {
    setState((prev) => ({
      ...prev,
      f11: {
        ...prev.f11,
        [key]: !prev.f11[key],
      },
    }));
  };

  const handleResetSandbox = () => {
    const fresh = resetSandboxState(window.localStorage, user.email, Boolean(user.isGuest));
    setState(fresh);
    setView('gateway');
    showToast('Sandbox reset to default sample company.');
  };

  // Financial aggregates for Balance Sheet / P&L / Ratios
  const summaryStats = useMemo(() => {
    const sumSide = (groups: string[], side: 'Dr' | 'Cr') =>
      ledgerBalances
        .filter((l) => groups.includes(l.group))
        .reduce((acc, l) => acc + (l.closingSide === side ? l.closingBalance : -l.closingBalance), 0);

    const sales = Math.max(0, sumSide(['Sales Accounts', 'Direct Incomes', 'Indirect Incomes'], 'Cr'));
    const purchases = Math.max(0, sumSide(['Purchase Accounts', 'Direct Expenses'], 'Dr'));
    const indirectExp = Math.max(0, sumSide(['Indirect Expenses'], 'Dr'));
    const netProfit = sales - purchases - indirectExp;

    const currentAssets = ledgerBalances
      .filter((l) => ['Cash-in-Hand', 'Bank Accounts', 'Sundry Debtors', 'Current Assets'].includes(l.group))
      .reduce((acc, l) => acc + (l.closingSide === 'Dr' ? l.closingBalance : -l.closingBalance), 0);
    const currentLiabilities = ledgerBalances
      .filter((l) => ['Sundry Creditors', 'Duties & Taxes', 'Current Liabilities'].includes(l.group))
      .reduce((acc, l) => acc + (l.closingSide === 'Cr' ? l.closingBalance : -l.closingBalance), 0);
    const capital = ledgerBalances
      .filter((l) => l.group === 'Capital Account')
      .reduce((acc, l) => acc + (l.closingSide === 'Cr' ? l.closingBalance : -l.closingBalance), 0);

    return { sales, purchases, indirectExp, netProfit, currentAssets, currentLiabilities, capital };
  }, [ledgerBalances]);

  const drTotal = voucherLines.filter((l) => l.side === 'Dr').reduce((s, l) => s + (l.amount || 0), 0);
  const crTotal = voucherLines.filter((l) => l.side === 'Cr').reduce((s, l) => s + (l.amount || 0), 0);

  const billModalLine = billModalLineIndex !== null ? voucherLines[billModalLineIndex] : null;
  const billModalPending = billModalLine
    ? pendingBills.filter((b) => b.ledgerName.toLowerCase() === billModalLine.ledgerName.toLowerCase())
    : [];

  return (
    <div ref={stageRef} className="h-dvh w-screen flex flex-col bg-[#f3f3f3] overflow-hidden select-none">
      {/* Slim 38px Fluent 2 outer command bar matching DemoPlayer */}
      <header className="h-[38px] shrink-0 bg-[#f3f3f3] border-b border-[#e5e5e5] px-2.5 flex items-center justify-between gap-2 text-[12px]">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="h-[26px] px-2 flex items-center gap-1.5 rounded-[4px] bg-white border border-[#d6d6d6] text-[#1a1a1a] hover:bg-[#ebebeb] cursor-pointer shrink-0 font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Library</span>
          </button>
          <span className="h-4 w-px bg-[#d4d4d4] shrink-0" />
          <div className="truncate font-semibold text-[#1a1a1a]">
            Free Practice Sandbox — {state.company.name}
          </div>
          {!user.isGuest && (
            <span className="text-[11px] text-[#5c5c5c] hidden md:inline shrink-0">
              Auto-saved locally
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setView('f11-features')}
            className="h-[26px] px-2 flex items-center gap-1 rounded-[4px] bg-white border border-[#d6d6d6] hover:bg-[#ebebeb] text-[#1a1a1a] cursor-pointer"
          >
            <SlidersHorizontal className="w-3 h-3" />
            <span>F11 Features</span>
          </button>
          <button
            type="button"
            onClick={() => setF12Open(true)}
            className="h-[26px] px-2 flex items-center gap-1 rounded-[4px] bg-white border border-[#d6d6d6] hover:bg-[#ebebeb] text-[#1a1a1a] cursor-pointer"
          >
            <Settings className="w-3 h-3" />
            <span>F12 Configure</span>
          </button>
          <button
            type="button"
            onClick={() => setGoToOpen(true)}
            className="h-[26px] px-2 flex items-center gap-1 rounded-[4px] bg-white border border-[#d6d6d6] hover:bg-[#ebebeb] text-[#1a1a1a] cursor-pointer"
          >
            <Search className="w-3 h-3" />
            <span>Go To</span>
          </button>
          <button
            type="button"
            onClick={() => setCalculatorOpen((o) => !o)}
            className="h-[26px] px-2 flex items-center gap-1 rounded-[4px] bg-white border border-[#d6d6d6] hover:bg-[#ebebeb] text-[#1a1a1a] cursor-pointer hidden sm:flex"
          >
            <Calculator className="w-3 h-3" />
            <span>Calc</span>
          </button>
          <button
            type="button"
            onClick={handleToggleFullscreen}
            title="Toggle Fullscreen"
            className="h-[26px] w-[26px] flex items-center justify-center rounded-[4px] bg-white border border-[#d6d6d6] hover:bg-[#ebebeb] text-[#1a1a1a] cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      {/* Main TallyPrime interactive viewport */}
      <div className="flex-1 min-h-0 flex flex-col relative bg-white overflow-hidden">
        <TallyTopBar
          screenType={view === 'f11-features' ? 'f11-features' : view === 'ledger-create' ? 'ledger-creation' : 'gateway'}
          subTitle={VIEW_TITLES[view]}
          companyHeaderLabel={state.company.name}
          activeTopMenu={activeTopMenu}
          onTopMenuClick={(id) => setActiveTopMenu((prev) => (prev === id ? null : id))}
          onGoToClick={() => setGoToOpen(true)}
          smartFindQuery={smartFindQuery}
          onSmartFindChange={setSmartFindQuery}
          onSmartFindSubmit={() => setGoToOpen(true)}
          smartFindInputRef={smartFindRef}
          onCloseSubHeader={() => setView('gateway')}
        />

        <TallyTopMenus
          activeMenu={activeTopMenu}
          onSelect={handleTopMenuSelect}
          onClose={() => setActiveTopMenu(null)}
        />

        <div className="flex-1 min-h-0 flex overflow-hidden">
          {/* Active Workspace Body */}
          <main className="flex-1 min-w-0 min-h-0 overflow-y-auto bg-white tally-stage-font relative">
            {/* Toast */}
            {toast && (
              <div className="fixed bottom-9 right-40 z-50 bg-[#152b3d] text-white px-3 py-1.5 text-[11.5px] shadow-lg flex items-center gap-1.5 border border-[#6ca3cf]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>{toast}</span>
              </div>
            )}

            {/* GATEWAY OF TALLY */}
            {view === 'gateway' && (
              <div className="h-full flex bg-white text-[12px]">
                {/* Left pane: Current Period / Current Date / List of Selected Companies */}
                <div className="w-[54%] border-r border-[#c5dced] p-4 flex flex-col gap-5 bg-[#fafdff]">
                  <div className="flex items-start justify-between border-b border-[#b0cfe5] pb-3">
                    <div>
                      <div className="text-[10px] font-bold tracking-wider text-[#2e6189] uppercase">
                        Current Period
                      </div>
                      <button
                        type="button"
                        onClick={() => setDateModalMode('period')}
                        className="mt-0.5 text-[12.5px] font-bold text-[#0f172a] hover:text-[#1d5b91] hover:underline cursor-pointer tabular-nums"
                      >
                        {state.company.periodLabel}
                      </button>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-bold tracking-wider text-[#2e6189] uppercase">
                        Current Date
                      </div>
                      <button
                        type="button"
                        onClick={() => setDateModalMode('date')}
                        className="mt-0.5 text-[12.5px] font-bold text-[#0f172a] hover:text-[#1d5b91] hover:underline cursor-pointer tabular-nums"
                      >
                        {state.company.currentDate}
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[10.5px] font-bold text-[#2e6189] border-b border-[#b0cfe5] pb-1">
                      <span>NAME OF COMPANY</span>
                      <span>DATE OF LAST ENTRY</span>
                    </div>
                    <div className="flex items-center justify-between py-2 px-1 bg-[#eef5fb] border-b border-[#d4e5f3] font-bold text-[#0f172a]">
                      <span>{state.company.name}</span>
                      <span className="tabular-nums text-[11px] font-semibold">
                        {state.vouchers[state.vouchers.length - 1]?.date ?? state.company.currentDate}
                      </span>
                    </div>
                  </div>

                  {/* Quick Summary / Enabled Features Snapshot */}
                  <div className="border border-[#c5dced] bg-white p-3 space-y-2">
                    <div className="flex items-center justify-between border-b border-[#dfeef9] pb-1.5">
                      <span className="text-[11px] font-bold text-[#0f3451]">Active Company Status</span>
                      <button
                        type="button"
                        onClick={() => setView('f11-features')}
                        className="text-[10.5px] font-semibold text-[#1d5b91] hover:underline cursor-pointer"
                      >
                        Modify F11 Features →
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
                      <div className="flex justify-between">
                        <span className="text-[#475569]">Bill-wise Entry</span>
                        <span className="font-bold text-[#0f3451]">{state.f11.enableBillWiseEntry ? 'Yes' : 'No'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#475569]">GST Enabled</span>
                        <span className="font-bold text-[#0f3451]">{state.f11.enableGst ? 'Yes' : 'No'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#475569]">TDS Enabled</span>
                        <span className="font-bold text-[#0f3451]">{state.f11.enableTds ? 'Yes' : 'No'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#475569]">Cost Centres</span>
                        <span className="font-bold text-[#0f3451]">{state.f11.enableCostCentres ? 'Yes' : 'No'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#475569]">Saved Ledgers</span>
                        <span className="font-bold tabular-nums text-[#0f3451]">{state.ledgers.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#475569]">Pending Bills</span>
                        <span className="font-bold tabular-nums text-[#0f3451]">{pendingBills.length}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right pane: Authentic Gateway of Tally menu box */}
                <div className="w-[46%] flex items-center justify-center p-4 bg-[#f4f8fc]">
                  <div className="w-full max-w-[260px] bg-[#dfeef9] border border-[#6ca3cf] shadow-[0_6px_16px_rgba(15,23,42,0.12)]">
                    <div className="bg-[#2c5d82] text-white text-center py-1.5 font-bold text-[12px]">
                      Gateway of Tally
                    </div>
                    <div className="py-2 text-[12px]">
                      <div className="px-4 py-0.5 text-[10px] font-bold tracking-wider text-[#2e6189]">
                        MASTERS
                      </div>
                      {[
                        { label: 'Create', hotkey: 'C', action: () => setView('master-list') },
                        { label: 'Alter', hotkey: 'A', action: () => setView('company-alter') },
                        { label: 'Chart of Accounts', hotkey: 'H', action: () => setView('chart-of-accounts') },
                      ].map((item, idx) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={item.action}
                          className={`w-full px-6 py-[4px] text-left cursor-pointer transition-colors ${
                            idx === 0
                              ? 'bg-[#fff3b0] font-semibold text-[#0f172a] hover:bg-[#ffeb85]'
                              : 'text-[#0f172a] hover:bg-[#ffeb85]'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}

                      <div className="px-4 pt-2 pb-0.5 text-[10px] font-bold tracking-wider text-[#2e6189]">
                        TRANSACTIONS
                      </div>
                      {[
                        { label: 'Vouchers', action: () => openVoucherType('Journal') },
                        { label: 'Day Book', action: () => setView('day-book') },
                      ].map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={item.action}
                          className="w-full px-6 py-[4px] text-left text-[#0f172a] hover:bg-[#ffeb85] cursor-pointer"
                        >
                          {item.label}
                        </button>
                      ))}

                      <div className="px-4 pt-2 pb-0.5 text-[10px] font-bold tracking-wider text-[#2e6189]">
                        UTILITIES
                      </div>
                      <button
                        type="button"
                        onClick={() => setView('banking')}
                        className="w-full px-6 py-[4px] text-left text-[#0f172a] hover:bg-[#ffeb85] cursor-pointer"
                      >
                        Banking
                      </button>

                      <div className="px-4 pt-2 pb-0.5 text-[10px] font-bold tracking-wider text-[#2e6189]">
                        REPORTS
                      </div>
                      {[
                        { label: 'Balance Sheet', action: () => setView('balance-sheet') },
                        { label: 'Profit & Loss A/c', action: () => setView('profit-loss') },
                        { label: 'Stock Summary', action: () => setView('stock-summary') },
                        { label: 'Ratio Analysis', action: () => setView('ratio-analysis') },
                      ].map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={item.action}
                          className="w-full px-6 py-[4px] text-left text-[#0f172a] hover:bg-[#ffeb85] cursor-pointer"
                        >
                          {item.label}
                        </button>
                      ))}

                      <div className="mt-2 pt-1 border-t border-[#bdd5e7]">
                        {[
                          { label: 'Display More Reports', action: () => setView('display-more-reports') },
                          { label: 'Bills Receivable / Payable', action: () => setView('bills-outstanding') },
                          { label: 'Quit', action: onBack },
                        ].map((item) => (
                          <button
                            key={item.label}
                            type="button"
                            onClick={item.action}
                            className="w-full px-6 py-[4px] text-left text-[#0f172a] hover:bg-[#ffeb85] cursor-pointer"
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* F11 COMPANY FEATURES */}
            {view === 'f11-features' && (
              <div className="p-4 text-[11.5px] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#9bc1dd] pb-2">
                  <div>
                    <div className="text-[13px] font-bold text-[#0f3451]">Company: {state.company.name}</div>
                    <div className="text-[10.5px] text-[#475569]">
                      Toggle Accounting, Inventory, Taxation, Online Access, and Payroll features. Press Ctrl+A to save.
                    </div>
                  </div>
                  <div className="flex items-center gap-5 bg-[#eef5fb] border border-[#b0cfe5] px-3 py-1.5">
                    <label className="flex items-center gap-2 font-semibold text-[#0f3451]">
                      Show more features:
                      <button
                        type="button"
                        onClick={() => toggleF11('showMoreFeatures')}
                        className={`px-2 py-0.5 border font-bold cursor-pointer ${
                          state.f11.showMoreFeatures ? 'bg-[#fff3b0] border-[#d6b32d]' : 'bg-white border-slate-300'
                        }`}
                      >
                        {state.f11.showMoreFeatures ? 'Yes' : 'No'}
                      </button>
                    </label>
                    <label className="flex items-center gap-2 font-semibold text-[#0f3451]">
                      Show all features:
                      <button
                        type="button"
                        onClick={() => toggleF11('showAllFeatures')}
                        className={`px-2 py-0.5 border font-bold cursor-pointer ${
                          state.f11.showAllFeatures ? 'bg-[#fff3b0] border-[#d6b32d]' : 'bg-white border-slate-300'
                        }`}
                      >
                        {state.f11.showAllFeatures ? 'Yes' : 'No'}
                      </button>
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {(['Accounting', 'Inventory', 'Taxation', 'Online Access', 'Payroll', 'Others'] as const).map(
                    (section) => {
                      const secRows = F11_FEATURE_ROWS.filter(
                        (r) =>
                          r.section === section &&
                          isSettingVisible(r.tier, state.f11.showMoreFeatures, state.f11.showAllFeatures),
                      );
                      if (secRows.length === 0) return null;
                      return (
                        <div key={section} className="border border-[#c5dced] bg-[#fafdff]">
                          <div className="bg-[#dfeef9] border-b border-[#b0cfe5] px-3 py-1 font-bold text-[#0f3451]">
                            {section}
                          </div>
                          <div className="divide-y divide-slate-100">
                            {secRows.map((row) => {
                              const parentEnabled = row.dependsOn ? Boolean(state.f11[row.dependsOn]) : true;
                              const val = Boolean(state.f11[row.key]);
                              return (
                                <div
                                  key={row.key}
                                  className={`px-3 py-1.5 flex items-center justify-between gap-2 ${
                                    !parentEnabled ? 'opacity-50' : 'hover:bg-[#fff8c5]'
                                  }`}
                                >
                                  <div className={row.indent ? 'pl-4' : ''}>
                                    <div className="font-medium text-[#0f172a]">{row.label}</div>
                                    <div className="text-[10px] text-[#475569]">{row.helpText}</div>
                                  </div>
                                  <button
                                    type="button"
                                    disabled={!parentEnabled}
                                    onClick={() => toggleF11(row.key)}
                                    className={`w-[44px] py-0.5 border font-bold shrink-0 cursor-pointer disabled:cursor-not-allowed ${
                                      val && parentEnabled
                                        ? 'bg-[#e0f2fe] border-[#2563EB] text-[#0c4a6e]'
                                        : 'bg-white border-slate-300 text-slate-600'
                                    }`}
                                  >
                                    {val && parentEnabled ? 'Yes' : 'No'}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    },
                  )}
                </div>
              </div>
            )}

            {/* COMPANY ALTERATION */}
            {view === 'company-alter' && (
              <div className="p-5 max-w-[780px] text-[12px] space-y-4">
                <div className="flex items-center justify-between border-b border-[#9bc1dd] pb-2">
                  <span className="font-bold text-[13px] text-[#0f3451]">Company Details (obeys F12 Company Config)</span>
                  <button
                    type="button"
                    onClick={() => setF12Open(true)}
                    className="text-[11px] font-semibold text-[#1d5b91] hover:underline cursor-pointer"
                  >
                    F12: Configure Fields
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-[#334155] font-semibold">Company Name</span>
                    <input
                      value={companyDraft.name}
                      onChange={(e) => setCompanyDraft({ ...companyDraft, name: e.target.value })}
                      className="mt-1 w-full border border-[#9bc1dd] bg-[#fffdf0] px-2 py-1 outline-none focus:border-[#2563EB]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[#334155] font-semibold">Mailing Name</span>
                    <input
                      value={companyDraft.mailingName}
                      onChange={(e) => setCompanyDraft({ ...companyDraft, mailingName: e.target.value })}
                      className="mt-1 w-full border border-[#9bc1dd] px-2 py-1 outline-none focus:border-[#2563EB]"
                    />
                  </label>
                  <label className="block md:col-span-2">
                    <span className="text-[#334155] font-semibold">Address</span>
                    <input
                      value={companyDraft.address}
                      onChange={(e) => setCompanyDraft({ ...companyDraft, address: e.target.value })}
                      className="mt-1 w-full border border-[#9bc1dd] px-2 py-1 outline-none focus:border-[#2563EB]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[#334155] font-semibold">State</span>
                    <input
                      value={companyDraft.state}
                      onChange={(e) => setCompanyDraft({ ...companyDraft, state: e.target.value })}
                      className="mt-1 w-full border border-[#9bc1dd] px-2 py-1 outline-none focus:border-[#2563EB]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[#334155] font-semibold">Country</span>
                    <input
                      value={companyDraft.country}
                      onChange={(e) => setCompanyDraft({ ...companyDraft, country: e.target.value })}
                      className="mt-1 w-full border border-[#9bc1dd] px-2 py-1 outline-none focus:border-[#2563EB]"
                    />
                  </label>
                  {state.f12.company.provideContactDetails && (
                    <>
                      <label className="block">
                        <span className="text-[#334155] font-semibold">Mobile</span>
                        <input
                          value={companyDraft.mobile}
                          onChange={(e) => setCompanyDraft({ ...companyDraft, mobile: e.target.value })}
                          className="mt-1 w-full border border-[#9bc1dd] px-2 py-1 outline-none focus:border-[#2563EB]"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[#334155] font-semibold">E-mail</span>
                        <input
                          value={companyDraft.email}
                          onChange={(e) => setCompanyDraft({ ...companyDraft, email: e.target.value })}
                          className="mt-1 w-full border border-[#9bc1dd] px-2 py-1 outline-none focus:border-[#2563EB]"
                        />
                      </label>
                    </>
                  )}
                  <label className="block">
                    <span className="text-[#334155] font-semibold">GSTIN / UIN</span>
                    <input
                      value={companyDraft.gstin}
                      onChange={(e) => setCompanyDraft({ ...companyDraft, gstin: e.target.value })}
                      className="mt-1 w-full border border-[#9bc1dd] px-2 py-1 outline-none focus:border-[#2563EB] uppercase"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[#334155] font-semibold">TAN Number</span>
                    <input
                      value={companyDraft.tanNumber}
                      onChange={(e) => setCompanyDraft({ ...companyDraft, tanNumber: e.target.value })}
                      className="mt-1 w-full border border-[#9bc1dd] px-2 py-1 outline-none focus:border-[#2563EB] uppercase"
                    />
                  </label>
                  {state.f12.company.useTallyVault && (
                    <div className="md:col-span-2 bg-[#eef5fb] border border-[#b0cfe5] p-2.5 text-[11px]">
                      <b>TallyVault Encryption</b> (enabled via F12): Configure vault password before exporting company volumes.
                    </div>
                  )}
                  {state.f12.company.useUserAccessControl && (
                    <div className="md:col-span-2 bg-[#eef5fb] border border-[#b0cfe5] p-2.5 text-[11px]">
                      <b>Security Control</b> (enabled via F12): Role-based admin access is active in this company view.
                    </div>
                  )}
                  {state.f12.company.provideAdditionalBaseCurrency && (
                    <div className="md:col-span-2 bg-[#eef5fb] border border-[#b0cfe5] p-2.5 text-[11px]">
                      <b>Base Currency Details</b> (enabled via F12): Symbol ₹ · Formal Name INR · Decimal Places 2 · Paise.
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleSaveCompany}
                    className="px-4 py-1.5 bg-[#152b3d] text-white font-semibold cursor-pointer"
                  >
                    Save Company Details (Ctrl+A)
                  </button>
                </div>
              </div>
            )}

            {/* LIST OF MASTERS */}
            {view === 'master-list' && (
              <div className="h-full flex items-start justify-center p-6 bg-[#f4f8fc]">
                <div className="w-full max-w-[300px] bg-[#dfeef9] border border-[#6ca3cf] shadow-md text-[12px]">
                  <div className="bg-[#2c5d82] text-white px-3 py-1.5 font-bold text-center">List of Masters</div>
                  <div className="py-2">
                    <div className="px-3 py-0.5 text-[10px] font-bold text-[#2e6189] uppercase">Accounting Masters</div>
                    <button
                      type="button"
                      onClick={() => setView('ledger-create')}
                      className="w-full px-5 py-1 text-left bg-[#fff3b0] font-semibold hover:bg-[#ffeb85] cursor-pointer"
                    >
                      Ledger
                    </button>
                    <button
                      type="button"
                      onClick={() => setView('chart-of-accounts')}
                      className="w-full px-5 py-1 text-left hover:bg-[#ffeb85] cursor-pointer"
                    >
                      Group / Chart of Accounts
                    </button>
                    <div className="px-3 pt-2 pb-0.5 text-[10px] font-bold text-[#2e6189] uppercase">Statutory & Company</div>
                    <button
                      type="button"
                      onClick={() => setView('f11-features')}
                      className="w-full px-5 py-1 text-left hover:bg-[#ffeb85] cursor-pointer"
                    >
                      F11: Company Features
                    </button>
                    <button
                      type="button"
                      onClick={() => setView('company-alter')}
                      className="w-full px-5 py-1 text-left hover:bg-[#ffeb85] cursor-pointer"
                    >
                      Alter Company Details
                    </button>
                    <button
                      type="button"
                      onClick={() => setView('tds-outstandings')}
                      className="w-full px-5 py-1 text-left hover:bg-[#ffeb85] cursor-pointer"
                    >
                      TDS Outstandings
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* LEDGER CREATION */}
            {view === 'ledger-create' && (
              <div className="p-4 text-[11.5px] space-y-4">
                <div className="flex items-center justify-between border-b border-[#9bc1dd] pb-2">
                  <div>
                    <div className="font-bold text-[13px] text-[#0f3451]">Ledger Creation</div>
                    <div className="text-[10.5px] text-[#475569]">
                      Fields adjust live from F11 Features (Bill-wise, GST, TDS) and F12 Ledger Configuration.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setF12Open(true)}
                    className="px-2.5 py-1 bg-[#dfeef9] border border-[#9bc1dd] text-[#0f3451] font-semibold cursor-pointer"
                  >
                    F12: Configure Ledger
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2.5 border border-[#c5dced] p-3 bg-[#fafdff]">
                    <label className="block">
                      <span className="font-semibold text-[#0f3451]">Name</span>
                      <input
                        value={ledgerDraft.name}
                        onChange={(e) => setLedgerDraft({ ...ledgerDraft, name: e.target.value })}
                        placeholder="e.g. Zenith Suppliers"
                        className="mt-1 w-full border border-[#9bc1dd] bg-[#fffdf0] px-2 py-1 outline-none focus:border-[#2563EB]"
                      />
                    </label>
                    {state.f12.ledger.provideAliases && (
                      <label className="block">
                        <span className="font-semibold text-[#475569]">(alias)</span>
                        <input
                          value={ledgerDraft.alias}
                          onChange={(e) => setLedgerDraft({ ...ledgerDraft, alias: e.target.value })}
                          className="mt-1 w-full border border-[#9bc1dd] bg-white px-2 py-1 outline-none focus:border-[#2563EB]"
                        />
                      </label>
                    )}
                    <label className="block">
                      <span className="font-semibold text-[#0f3451]">Under (Group)</span>
                      <select
                        value={ledgerDraft.group}
                        onChange={(e) => {
                          const g = e.target.value;
                          setLedgerDraft({
                            ...ledgerDraft,
                            group: g,
                            maintainBillByBill: BILL_WISE_GROUPS.has(g),
                            openingSide: ['Sundry Creditors', 'Capital Account', 'Duties & Taxes', 'Sales Accounts', 'Direct Incomes', 'Indirect Incomes'].includes(g)
                              ? 'Cr'
                              : 'Dr',
                          });
                        }}
                        className="mt-1 w-full border border-[#9bc1dd] bg-white px-2 py-1 outline-none focus:border-[#2563EB]"
                      >
                        {LEDGER_GROUPS.map((g) => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </label>

                    {state.f11.enableBillWiseEntry && BILL_WISE_GROUPS.has(ledgerDraft.group) && (
                      <div className="bg-[#eef5fb] border border-[#9bc1dd] p-2.5 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#0f3451]">Maintain balances bill-by-bill</span>
                          <button
                            type="button"
                            onClick={() =>
                              setLedgerDraft((d) => ({ ...d, maintainBillByBill: !d.maintainBillByBill }))
                            }
                            className={`w-[46px] py-0.5 border font-bold cursor-pointer ${
                              ledgerDraft.maintainBillByBill
                                ? 'bg-[#e0f2fe] border-[#2563EB] text-[#0c4a6e]'
                                : 'bg-white border-slate-300'
                            }`}
                          >
                            {ledgerDraft.maintainBillByBill ? 'Yes' : 'No'}
                          </button>
                        </div>
                        {state.f12.ledger.useDefaultBillCreditPeriod && ledgerDraft.maintainBillByBill && (
                          <label className="block">
                            <span className="text-[10.5px] font-semibold text-[#335b7a]">Default credit period</span>
                            <input
                              value={ledgerDraft.defaultCreditPeriod}
                              onChange={(e) => setLedgerDraft({ ...ledgerDraft, defaultCreditPeriod: e.target.value })}
                              placeholder="e.g. 30 Days"
                              className="mt-0.5 w-full border border-[#9bc1dd] bg-white px-2 py-1 outline-none"
                            />
                          </label>
                        )}
                      </div>
                    )}

                    {state.f11.enableTds && (
                      <div className="flex items-center justify-between border-t border-[#d5e6f2] pt-2">
                        <span className="font-semibold text-[#0f3451]">Is TDS Applicable / Deductible</span>
                        <button
                          type="button"
                          onClick={() => setLedgerDraft((d) => ({ ...d, tdsApplicable: !d.tdsApplicable }))}
                          className={`w-[46px] py-0.5 border font-bold cursor-pointer ${
                            ledgerDraft.tdsApplicable
                              ? 'bg-[#e0f2fe] border-[#2563EB] text-[#0c4a6e]'
                              : 'bg-white border-slate-300'
                          }`}
                        >
                          {ledgerDraft.tdsApplicable ? 'Yes' : 'No'}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5 border border-[#c5dced] p-3 bg-[#fafdff]">
                    {state.f12.ledger.provideMailingDetails && (
                      <label className="block">
                        <span className="font-semibold text-[#0f3451]">State</span>
                        <input
                          value={ledgerDraft.state}
                          onChange={(e) => setLedgerDraft({ ...ledgerDraft, state: e.target.value })}
                          className="mt-1 w-full border border-[#9bc1dd] bg-white px-2 py-1 outline-none"
                        />
                      </label>
                    )}
                    {state.f12.ledger.providePanItDetails && (
                      <label className="block">
                        <span className="font-semibold text-[#0f3451]">PAN / IT No.</span>
                        <input
                          value={ledgerDraft.pan}
                          onChange={(e) => setLedgerDraft({ ...ledgerDraft, pan: e.target.value })}
                          placeholder="ABCDE1234F"
                          className="mt-1 w-full border border-[#9bc1dd] bg-white px-2 py-1 uppercase outline-none"
                        />
                      </label>
                    )}
                    {state.f12.ledger.provideCreditLimits && (
                      <label className="block">
                        <span className="font-semibold text-[#0f3451]">Specify Credit Limit</span>
                        <input
                          value={ledgerDraft.creditLimit}
                          onChange={(e) => setLedgerDraft({ ...ledgerDraft, creditLimit: e.target.value })}
                          placeholder="e.g. 200000"
                          className="mt-1 w-full border border-[#9bc1dd] bg-white px-2 py-1 tabular-nums outline-none"
                        />
                      </label>
                    )}
                    {state.f12.ledger.provideBankDetails && (
                      <div className="flex items-center justify-between pt-1">
                        <span className="font-semibold text-[#0f3451]">Provide bank details</span>
                        <button
                          type="button"
                          onClick={() =>
                            setLedgerDraft((d) => ({ ...d, bankDetails: d.bankDetails === 'Yes' ? 'No' : 'Yes' }))
                          }
                          className="w-[46px] py-0.5 border border-[#9bc1dd] bg-white font-bold cursor-pointer"
                        >
                          {ledgerDraft.bankDetails}
                        </button>
                      </div>
                    )}
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#d5e6f2]">
                      <label className="col-span-2 block">
                        <span className="font-semibold text-[#0f3451]">Opening Balance</span>
                        <input
                          type="number"
                          value={ledgerDraft.openingBalance}
                          onChange={(e) => setLedgerDraft({ ...ledgerDraft, openingBalance: e.target.value })}
                          placeholder="0.00"
                          className="mt-1 w-full border border-[#9bc1dd] bg-white px-2 py-1 text-right tabular-nums outline-none"
                        />
                      </label>
                      <label className="block">
                        <span className="font-semibold text-[#0f3451]">Dr/Cr</span>
                        <select
                          value={ledgerDraft.openingSide}
                          onChange={(e) => setLedgerDraft({ ...ledgerDraft, openingSide: e.target.value as 'Dr' | 'Cr' })}
                          className="mt-1 w-full border border-[#9bc1dd] bg-white px-2 py-1 outline-none"
                        >
                          <option value="Dr">Dr</option>
                          <option value="Cr">Cr</option>
                        </select>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setView('chart-of-accounts')}
                    className="px-3 py-1.5 bg-white border border-[#9bc1dd] text-[#0f3451] cursor-pointer"
                  >
                    View Chart of Accounts
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveLedger}
                    className="px-4 py-1.5 bg-[#152b3d] text-white font-semibold cursor-pointer"
                  >
                    Accept Ledger (Ctrl+A)
                  </button>
                </div>
              </div>
            )}

            {/* CHART OF ACCOUNTS */}
            {view === 'chart-of-accounts' && (
              <div className="p-4 text-[11.5px] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <input
                    type="text"
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    placeholder="Filter ledgers by name or group..."
                    className="border border-[#9bc1dd] px-2.5 py-1 w-[260px] outline-none focus:border-[#2563EB]"
                  />
                  <button
                    type="button"
                    onClick={() => setView('ledger-create')}
                    className="px-3 py-1 bg-[#152b3d] text-white font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Create Ledger
                  </button>
                </div>
                <table className="w-full border border-[#b0cfe5] border-collapse">
                  <thead>
                    <tr className="bg-[#dfeef9] text-[#0f3451]">
                      <th className="text-left px-2.5 py-1.5 border-b border-[#9bc1dd]">Ledger Name</th>
                      <th className="text-left px-2.5 py-1.5 border-b border-[#9bc1dd]">Under Group</th>
                      <th className="text-center px-2.5 py-1.5 border-b border-[#9bc1dd]">Bill-wise</th>
                      <th className="text-right px-2.5 py-1.5 border-b border-[#9bc1dd]">Closing Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ledgerBalances
                      .filter(
                        (l) =>
                          l.name.toLowerCase().includes(searchFilter.trim().toLowerCase()) ||
                          l.group.toLowerCase().includes(searchFilter.trim().toLowerCase()),
                      )
                      .map((l) => (
                        <tr key={l.id} className="border-b border-slate-100 hover:bg-[#fff8c5]">
                          <td className="px-2.5 py-1.5 font-semibold text-[#0f172a]">{l.name}</td>
                          <td className="px-2.5 py-1.5 text-[#334155]">{l.group}</td>
                          <td className="px-2.5 py-1.5 text-center font-semibold text-[#1d5b91]">
                            {l.maintainBillByBill ? 'Yes' : '—'}
                          </td>
                          <td className="px-2.5 py-1.5 text-right tabular-nums font-semibold">
                            {formatTallyAmount(l.closingBalance, indianFormat)} {l.closingSide}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* VOUCHER ENTRY (F4–F9 + Bill-wise Details) */}
            {view === 'voucher-entry' && (
              <div className="p-4 text-[11.5px] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#dfeef9] border border-[#9bc1dd] px-3 py-1.5">
                  <div className="flex items-center gap-3">
                    <span className="bg-[#152b3d] text-white px-2.5 py-0.5 font-bold">
                      {activeVoucherType}
                    </span>
                    <span className="font-semibold text-[#0f3451]">No. {voucherNo}</span>
                    <span className="text-[#475569]">
                      ({VOUCHER_TYPE_TO_KEY[activeVoucherType]} · {state.f12.voucher.useSingleEntryMode ? 'Single Entry' : 'Double Entry'})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {!state.f12.voucher.skipDateField && (
                      <label className="flex items-center gap-1.5 font-semibold text-[#0f3451]">
                        Date:
                        <input
                          value={voucherDate}
                          onChange={(e) => setVoucherDate(e.target.value)}
                          className="w-[90px] bg-white border border-[#9bc1dd] px-1.5 py-0.5 tabular-nums outline-none"
                        />
                      </label>
                    )}
                    <button
                      type="button"
                      onClick={() => setF12Open(true)}
                      className="px-2 py-0.5 bg-white border border-[#9bc1dd] text-[#0f3451] font-semibold cursor-pointer"
                    >
                      F12: Configure
                    </button>
                  </div>
                </div>

                <table className="w-full border border-[#b0cfe5] border-collapse">
                  <thead>
                    <tr className="bg-[#eef5fb] text-[#0f3451] border-b border-[#9bc1dd]">
                      <th className="w-16 px-2 py-1.5 text-left">{state.f12.voucher.useCrDrInsteadOfToBy ? 'Dr/Cr' : 'To/By'}</th>
                      <th className="px-2 py-1.5 text-left">Particulars (Ledger)</th>
                      <th className="w-40 px-2 py-1.5 text-left">Bill-wise Details</th>
                      <th className="w-32 px-2 py-1.5 text-right">Debit</th>
                      <th className="w-32 px-2 py-1.5 text-right">Credit</th>
                      <th className="w-9" />
                    </tr>
                  </thead>
                  <tbody>
                    {voucherLines.map((line, idx) => {
                      const eligible = isLineBillWiseEligible(line);
                      const allocCount = line.billAllocations?.length ?? 0;
                      const allocSum = line.billAllocations ? sumBillAllocations(line.billAllocations) : 0;
                      return (
                        <tr key={idx} className="border-b border-slate-200 bg-white">
                          <td className="p-1.5">
                            <select
                              value={line.side}
                              onChange={(e) =>
                                setVoucherLines((prev) =>
                                  prev.map((l, i) => (i === idx ? { ...l, side: e.target.value as 'Dr' | 'Cr' } : l)),
                                )
                              }
                              className="w-full border border-[#9bc1dd] px-1 py-1 bg-[#fffdf0] font-bold text-[#0f3451]"
                            >
                              <option value="Dr">{state.f12.voucher.useCrDrInsteadOfToBy ? 'Dr' : 'By'}</option>
                              <option value="Cr">{state.f12.voucher.useCrDrInsteadOfToBy ? 'Cr' : 'To'}</option>
                            </select>
                          </td>
                          <td className="p-1.5">
                            <select
                              value={line.ledgerName}
                              onChange={(e) =>
                                setVoucherLines((prev) =>
                                  prev.map((l, i) =>
                                    i === idx ? { ...l, ledgerName: e.target.value, billAllocations: undefined } : l,
                                  ),
                                )
                              }
                              className="w-full border border-[#9bc1dd] px-1.5 py-1 bg-white outline-none focus:border-[#2563EB]"
                            >
                              {state.ledgers.map((l) => (
                                <option key={l.id} value={l.name}>
                                  {l.name} ({l.group})
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="p-1.5">
                            {eligible ? (
                              <button
                                type="button"
                                onClick={() => setBillModalLineIndex(idx)}
                                className={`w-full px-2 py-1 border text-[10.5px] font-semibold cursor-pointer ${
                                  allocCount > 0 && Math.abs(allocSum - line.amount) <= 0.01
                                    ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                                    : 'bg-[#fff3b0] border-[#d6b32d] text-[#0f172a]'
                                }`}
                              >
                                {allocCount > 0
                                  ? `${allocCount} Ref (${formatTallyAmount(allocSum, indianFormat)})`
                                  : 'Allocate Bills...'}
                              </button>
                            ) : (
                              <span className="text-[10.5px] text-slate-400 px-1">Not applicable</span>
                            )}
                          </td>
                          <td className="p-1.5">
                            {line.side === 'Dr' ? (
                              <input
                                type="number"
                                step="0.01"
                                value={line.amount || ''}
                                onChange={(e) =>
                                  setVoucherLines((prev) =>
                                    prev.map((l, i) => (i === idx ? { ...l, amount: Number(e.target.value) || 0 } : l)),
                                  )
                                }
                                placeholder="0.00"
                                className="w-full border border-[#9bc1dd] px-1.5 py-1 text-right tabular-nums outline-none focus:border-[#2563EB]"
                              />
                            ) : (
                              <div className="text-right text-slate-300 pr-2">—</div>
                            )}
                          </td>
                          <td className="p-1.5">
                            {line.side === 'Cr' ? (
                              <input
                                type="number"
                                step="0.01"
                                value={line.amount || ''}
                                onChange={(e) =>
                                  setVoucherLines((prev) =>
                                    prev.map((l, i) => (i === idx ? { ...l, amount: Number(e.target.value) || 0 } : l)),
                                  )
                                }
                                placeholder="0.00"
                                className="w-full border border-[#9bc1dd] px-1.5 py-1 text-right tabular-nums outline-none focus:border-[#2563EB]"
                              />
                            ) : (
                              <div className="text-right text-slate-300 pr-2">—</div>
                            )}
                          </td>
                          <td className="p-1.5 text-center">
                            {voucherLines.length > 2 && (
                              <button
                                type="button"
                                onClick={() => setVoucherLines((prev) => prev.filter((_, i) => i !== idx))}
                                className="text-slate-400 hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="bg-[#eef5fb] font-bold text-[#0f3451] tabular-nums border-t border-[#9bc1dd]">
                      <td colSpan={3} className="px-2 py-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setVoucherLines((prev) => [
                              ...prev,
                              { ledgerName: state.ledgers[0]?.name ?? 'Cash', side: drTotal > crTotal ? 'Cr' : 'Dr', amount: Math.abs(Number((drTotal - crTotal).toFixed(2))) },
                            ])
                          }
                          className="text-[11px] text-[#1d5b91] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" /> Add Line
                        </button>
                      </td>
                      <td className="px-2 py-1.5 text-right">{formatTallyAmount(drTotal, indianFormat)}</td>
                      <td className="px-2 py-1.5 text-right">{formatTallyAmount(crTotal, indianFormat)}</td>
                      <td />
                    </tr>
                  </tfoot>
                </table>

                {state.f12.voucher.showNarration && (
                  <label className="block">
                    <span className="font-semibold text-[#0f3451]">Narration:</span>
                    <input
                      value={voucherNarration}
                      onChange={(e) => setVoucherNarration(e.target.value)}
                      placeholder="Being transaction recorded..."
                      className="mt-1 w-full border border-[#9bc1dd] px-2 py-1.5 outline-none focus:border-[#2563EB]"
                    />
                  </label>
                )}

                {voucherError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-1.5 text-[11px]">
                    {voucherError}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setView('day-book')}
                    className="px-3 py-1.5 bg-white border border-[#9bc1dd] text-[#0f3451] cursor-pointer"
                  >
                    View Day Book
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveVoucher}
                    className="px-4 py-1.5 bg-[#152b3d] text-white font-semibold cursor-pointer"
                  >
                    Accept Voucher (Ctrl+A)
                  </button>
                </div>
              </div>
            )}

            {/* DAY BOOK */}
            {view === 'day-book' && (
              <div className="p-4 text-[11.5px] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0f3451]">
                    Day Book ({state.vouchers.length} vouchers recorded)
                  </span>
                  <button
                    type="button"
                    onClick={() => openVoucherType('Journal')}
                    className="px-3 py-1 bg-[#152b3d] text-white font-semibold cursor-pointer"
                  >
                    + New Voucher
                  </button>
                </div>
                <div className="space-y-2">
                  {state.vouchers.map((v) => {
                    const total = v.lines.filter((l) => l.side === 'Dr').reduce((s, l) => s + l.amount, 0);
                    return (
                      <div key={v.id} className="border border-[#c5dced] bg-[#fafdff] p-2.5">
                        <div className="flex items-center justify-between border-b border-[#dfeef9] pb-1 mb-1.5">
                          <div className="flex items-center gap-3">
                            <span className="font-bold text-[#1d5b91]">{v.voucherType} #{v.voucherNo}</span>
                            <span className="tabular-nums text-[#475569]">{v.date}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-bold tabular-nums">{formatTallyAmount(total, indianFormat)}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setState((prev) => ({
                                  ...prev,
                                  vouchers: prev.vouchers.filter((item) => item.id !== v.id),
                                }))
                              }
                              className="text-slate-400 hover:text-red-600 cursor-pointer"
                              title="Delete voucher"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <div className="space-y-0.5 text-[11px]">
                          {v.lines.map((l, idx) => (
                            <div key={idx} className="flex items-center justify-between">
                              <span>
                                <b className="inline-block w-6 text-[#1d5b91]">{l.side}</b>
                                {l.ledgerName}
                                {l.billAllocations && l.billAllocations.length > 0 && (
                                  <span className="ml-2 text-[10px] text-[#475569]">
                                    [{l.billAllocations.map((b) => `${b.refType}: ${b.billName || 'On Account'}`).join(', ')}]
                                  </span>
                                )}
                              </span>
                              <span className="tabular-nums">{formatTallyAmount(l.amount, indianFormat)}</span>
                            </div>
                          ))}
                        </div>
                        {v.narration && (
                          <div className="mt-1 pt-1 border-t border-slate-100 text-[10.5px] italic text-[#475569]">
                            {v.narration}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* BILLS OUTSTANDING */}
            {view === 'bills-outstanding' && (
              <div className="p-4 text-[11.5px] space-y-4">
                <div className="flex items-center justify-between border-b border-[#9bc1dd] pb-2">
                  <div>
                    <div className="font-bold text-[13px] text-[#0f3451]">Bills Outstandings (Live Bill-wise Tracker)</div>
                    <div className="text-[10.5px] text-[#475569]">
                      Automatically updated from New Ref, Advance, and Agst Ref allocations across vouchers.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openVoucherType('Payment')}
                    className="px-3 py-1 bg-[#152b3d] text-white font-semibold cursor-pointer"
                  >
                    Record Settlement (F5)
                  </button>
                </div>

                <table className="w-full border border-[#b0cfe5] border-collapse">
                  <thead>
                    <tr className="bg-[#dfeef9] text-[#0f3451]">
                      <th className="text-left px-2.5 py-1.5 border-b border-[#9bc1dd]">Ref / Bill No.</th>
                      <th className="text-left px-2.5 py-1.5 border-b border-[#9bc1dd]">Party Name</th>
                      <th className="text-left px-2.5 py-1.5 border-b border-[#9bc1dd]">Type</th>
                      <th className="text-left px-2.5 py-1.5 border-b border-[#9bc1dd]">Due Date</th>
                      <th className="text-right px-2.5 py-1.5 border-b border-[#9bc1dd]">Pending Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingBills.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-3 py-6 text-center text-[#475569]">
                          No pending bills. Record a voucher with a Bill-wise party ledger (e.g. Apex Consultants or Metro Traders).
                        </td>
                      </tr>
                    ) : (
                      pendingBills.map((b) => (
                        <tr key={`${b.ledgerName}-${b.billName}`} className="border-b border-slate-100 hover:bg-[#fff8c5]">
                          <td className="px-2.5 py-1.5 font-bold text-[#0f3451]">{b.billName}</td>
                          <td className="px-2.5 py-1.5">{b.ledgerName}</td>
                          <td className="px-2.5 py-1.5">{b.side === 'Cr' ? 'Payable' : 'Receivable'}</td>
                          <td className="px-2.5 py-1.5 tabular-nums">{b.dueDate}</td>
                          <td className="px-2.5 py-1.5 text-right tabular-nums font-bold">
                            {formatTallyAmount(b.pendingAmount, indianFormat)} {b.side}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* TRIAL BALANCE */}
            {view === 'trial-balance' && (
              <div className="p-4 text-[11.5px] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0f3451]">Trial Balance ({state.company.periodLabel})</span>
                  <button
                    type="button"
                    onClick={() => setF12Open(true)}
                    className="text-[11px] font-semibold text-[#1d5b91] hover:underline cursor-pointer"
                  >
                    F12: Toggle Columns
                  </button>
                </div>
                <table className="w-full border border-[#b0cfe5] border-collapse tabular-nums">
                  <thead>
                    <tr className="bg-[#dfeef9] text-[#0f3451]">
                      <th className="text-left px-2.5 py-1.5 border-b border-[#9bc1dd]">Particulars</th>
                      {state.f12.general.showOpeningBalance && (
                        <th className="text-right px-2.5 py-1.5 border-b border-[#9bc1dd]">Opening</th>
                      )}
                      {state.f12.general.showTransactions && (
                        <>
                          <th className="text-right px-2.5 py-1.5 border-b border-[#9bc1dd]">Debit Tx</th>
                          <th className="text-right px-2.5 py-1.5 border-b border-[#9bc1dd]">Credit Tx</th>
                        </>
                      )}
                      {state.f12.general.showClosingBalance && (
                        <th className="text-right px-2.5 py-1.5 border-b border-[#9bc1dd]">Closing</th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {ledgerBalances.map((l) => (
                      <tr key={l.id} className="border-b border-slate-100 hover:bg-[#fff8c5]">
                        <td className="px-2.5 py-1.5 font-medium">{l.name}</td>
                        {state.f12.general.showOpeningBalance && (
                          <td className="px-2.5 py-1.5 text-right">
                            {formatTallyAmount(l.openingBalance, indianFormat)} {l.openingSide}
                          </td>
                        )}
                        {state.f12.general.showTransactions && (
                          <>
                            <td className="px-2.5 py-1.5 text-right">{formatTallyAmount(l.debitTotal, indianFormat)}</td>
                            <td className="px-2.5 py-1.5 text-right">{formatTallyAmount(l.creditTotal, indianFormat)}</td>
                          </>
                        )}
                        {state.f12.general.showClosingBalance && (
                          <td className="px-2.5 py-1.5 text-right font-bold">
                            {formatTallyAmount(l.closingBalance, indianFormat)} {l.closingSide}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* BALANCE SHEET */}
            {view === 'balance-sheet' && (
              <div className="p-4 text-[12px] grid grid-cols-1 md:grid-cols-2 gap-4 tabular-nums">
                <div className="border border-[#9bc1dd]">
                  <div className="bg-[#dfeef9] px-3 py-1.5 font-bold text-[#0f3451] flex justify-between">
                    <span>Liabilities</span>
                    <span>{state.company.periodLabel}</span>
                  </div>
                  <div className="divide-y divide-slate-100 p-2 space-y-1">
                    <div className="flex justify-between py-1"><span>Capital Account</span><b>{formatTallyAmount(summaryStats.capital, indianFormat)}</b></div>
                    <div className="flex justify-between py-1"><span>Current Liabilities (Creditors & Duties)</span><b>{formatTallyAmount(summaryStats.currentLiabilities, indianFormat)}</b></div>
                    <div className="flex justify-between py-1"><span>Profit & Loss A/c</span><b>{formatTallyAmount(summaryStats.netProfit, indianFormat)}</b></div>
                  </div>
                </div>
                <div className="border border-[#9bc1dd]">
                  <div className="bg-[#dfeef9] px-3 py-1.5 font-bold text-[#0f3451] flex justify-between">
                    <span>Assets</span>
                    <span>{state.company.periodLabel}</span>
                  </div>
                  <div className="divide-y divide-slate-100 p-2 space-y-1">
                    <div className="flex justify-between py-1"><span>Current Assets (Cash, Bank, Debtors)</span><b>{formatTallyAmount(summaryStats.currentAssets, indianFormat)}</b></div>
                    <div className="flex justify-between py-1"><span>Pending Receivables</span><b>{formatTallyAmount(pendingBills.filter((b) => b.side === 'Dr').reduce((s, b) => s + b.pendingAmount, 0), indianFormat)}</b></div>
                  </div>
                </div>
              </div>
            )}

            {/* PROFIT & LOSS */}
            {view === 'profit-loss' && (
              <div className="p-4 text-[12px] grid grid-cols-1 md:grid-cols-2 gap-4 tabular-nums">
                <div className="border border-[#9bc1dd]">
                  <div className="bg-[#dfeef9] px-3 py-1.5 font-bold text-[#0f3451]">Expenses</div>
                  <div className="p-2 space-y-1.5">
                    <div className="flex justify-between"><span>Purchases & Direct Expenses</span><b>{formatTallyAmount(summaryStats.purchases, indianFormat)}</b></div>
                    <div className="flex justify-between"><span>Indirect Expenses</span><b>{formatTallyAmount(summaryStats.indirectExp, indianFormat)}</b></div>
                  </div>
                </div>
                <div className="border border-[#9bc1dd]">
                  <div className="bg-[#dfeef9] px-3 py-1.5 font-bold text-[#0f3451]">Income</div>
                  <div className="p-2 space-y-1.5">
                    <div className="flex justify-between"><span>Sales & Incomes</span><b>{formatTallyAmount(summaryStats.sales, indianFormat)}</b></div>
                    <div className="flex justify-between border-t border-slate-200 pt-1.5 font-bold">
                      <span>Net Profit / (Loss)</span>
                      <span className={summaryStats.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'}>
                        {formatTallyAmount(summaryStats.netProfit, indianFormat)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TDS OUTSTANDINGS / DISPLAY MORE / BANKING / STOCK / RATIO */}
            {(view === 'tds-outstandings' ||
              view === 'display-more-reports' ||
              view === 'banking' ||
              view === 'stock-summary' ||
              view === 'ratio-analysis') && (
              <div className="p-4 text-[12px] space-y-3">
                <div className="font-bold text-[13px] text-[#0f3451] border-b border-[#9bc1dd] pb-1.5 flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-[#1d5b91]" />
                  <span>{VIEW_TITLES[view]}</span>
                </div>
                {view === 'tds-outstandings' && (
                  <div className="border border-[#c5dced] bg-[#fafdff] p-3 space-y-2 tabular-nums">
                    <div className="flex justify-between">
                      <span>TDS Payable Balance (Duties & Taxes)</span>
                      <b>
                        {formatTallyAmount(
                          ledgerBalances.find((l) => l.name === 'TDS Payable')?.closingBalance ?? 0,
                          indianFormat,
                        )}{' '}
                        Cr
                      </b>
                    </div>
                    <div className="text-[11px] text-[#475569]">
                      Company TAN: <b>{state.company.tanNumber}</b> · Section 194J (Professional Fees) active.
                    </div>
                  </div>
                )}
                {view === 'display-more-reports' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                    {[
                      { label: 'Trial Balance', v: 'trial-balance' as SandboxView },
                      { label: 'Day Book', v: 'day-book' as SandboxView },
                      { label: 'Bills Receivable / Payable', v: 'bills-outstanding' as SandboxView },
                      { label: 'TDS Outstandings', v: 'tds-outstandings' as SandboxView },
                      { label: 'Balance Sheet', v: 'balance-sheet' as SandboxView },
                      { label: 'Profit & Loss A/c', v: 'profit-loss' as SandboxView },
                    ].map((r) => (
                      <button
                        key={r.label}
                        type="button"
                        onClick={() => setView(r.v)}
                        className="p-3 bg-[#eef5fb] border border-[#9bc1dd] text-left font-semibold text-[#0f3451] hover:bg-[#fff3b0] cursor-pointer"
                      >
                        {r.label} →
                      </button>
                    ))}
                  </div>
                )}
                {view === 'banking' && (
                  <div className="border border-[#c5dced] p-3 bg-[#fafdff] space-y-1.5">
                    <div className="font-semibold text-[#0f3451]">Cheque Printing, Bank Reconciliation & e-Payments</div>
                    <div className="text-[11px] text-[#475569]">
                      Active Bank Ledger: <b>HDFC Bank</b> — Closing Balance{' '}
                      <b className="tabular-nums">
                        {formatTallyAmount(ledgerBalances.find((l) => l.name === 'HDFC Bank')?.closingBalance ?? 0, indianFormat)}{' '}
                        Dr
                      </b>
                    </div>
                  </div>
                )}
                {view === 'stock-summary' && (
                  <div className="border border-[#c5dced] p-3 bg-[#fafdff] text-[11.5px]">
                    Maintain Inventory is currently <b>{state.f11.maintainInventory ? 'Yes' : 'No'}</b> in F11 Features.
                    Toggle Inventory options (Batches, Expiry, Price Levels, Godowns) inside <b>F11 Features</b>.
                  </div>
                )}
                {view === 'ratio-analysis' && (
                  <div className="border border-[#c5dced] p-3 bg-[#fafdff] grid grid-cols-2 gap-3 tabular-nums">
                    <div>
                      <div className="text-[#475569] text-[11px]">Working Capital</div>
                      <div className="font-bold text-[14px]">
                        {formatTallyAmount(summaryStats.currentAssets - summaryStats.currentLiabilities, indianFormat)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#475569] text-[11px]">Current Ratio</div>
                      <div className="font-bold text-[14px]">
                        {summaryStats.currentLiabilities > 0
                          ? (summaryStats.currentAssets / summaryStats.currentLiabilities).toFixed(2)
                          : '—'}{' '}
                        : 1
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </main>

          <TallyRightBar
            screenType={view === 'f11-features' ? 'f11-features' : view === 'ledger-create' ? 'ledger-creation' : view === 'voucher-entry' ? 'voucher-journal' : 'gateway'}
            allowAllRightButtons
            activeVoucherKey={view === 'voucher-entry' ? VOUCHER_TYPE_TO_KEY[activeVoucherType] : undefined}
            onTriggerShortcut={handleRightShortcut}
            onConfigureClick={() => setF12Open(true)}
            onToggleCalculator={() => setCalculatorOpen((o) => !o)}
            calculatorOpen={calculatorOpen}
          />
        </div>

        <TallyCalculatorPanel open={calculatorOpen} onClose={() => setCalculatorOpen(false)} />

        <TallyBottomBar
          onQuit={handleQuit}
          onAccept={handleAccept}
          showDelete={view === 'day-book'}
          showCancel={view === 'voucher-entry'}
        />

        {/* Interactive Overlays */}
        <TallyF12ConfigureModal
          open={f12Open}
          context={f12ContextForView(view)}
          config={state.f12}
          onChange={(next: F12ConfigSet) => {
            setState((prev) => ({ ...prev, f12: next }));
            showToast('F12 Configuration updated.');
          }}
          onClose={() => setF12Open(false)}
        />

        <TallyBillWiseModal
          open={billModalLineIndex !== null}
          ledgerName={billModalLine?.ledgerName ?? ''}
          targetAmount={billModalLine?.amount ?? 0}
          side={billModalLine?.side ?? 'Cr'}
          defaultDate={voucherDate || state.company.currentDate}
          pendingBills={billModalPending}
          initialAllocations={billModalLine?.billAllocations}
          indianFormat={indianFormat}
          onSave={(allocations: BillAllocation[]) => {
            if (billModalLineIndex !== null) {
              setVoucherLines((prev) =>
                prev.map((l, i) => (i === billModalLineIndex ? { ...l, billAllocations: allocations } : l)),
              );
            }
            setBillModalLineIndex(null);
            showToast('Bill-wise allocation attached.');
          }}
          onClose={() => setBillModalLineIndex(null)}
        />

        <TallyGoToPalette
          open={goToOpen}
          ledgers={state.ledgers}
          initialQuery={smartFindQuery}
          onSelect={(item) => {
            setSmartFindQuery('');
            handleGoToSelect(item);
          }}
          onClose={() => setGoToOpen(false)}
        />

        <TallyDatePeriodModal
          open={dateModalMode !== null}
          mode={dateModalMode ?? 'date'}
          currentDate={state.company.currentDate}
          periodLabel={state.company.periodLabel}
          onSave={(nextDate, nextPeriod) => {
            setState((prev) => ({
              ...prev,
              company: { ...prev.company, currentDate: nextDate, periodLabel: nextPeriod },
            }));
            setVoucherDate(nextDate);
            showToast(`Updated Date: ${nextDate}`);
          }}
          onClose={() => setDateModalMode(null)}
        />

        <TallyUtilityModal
          modalKey={utilityModal}
          company={state.company}
          ledgers={state.ledgers}
          vouchers={state.vouchers}
          activeScreenTitle={VIEW_TITLES[view]}
          onConfirmReset={handleResetSandbox}
          onClose={() => setUtilityModal(null)}
        />
      </div>
    </div>
  );
};
