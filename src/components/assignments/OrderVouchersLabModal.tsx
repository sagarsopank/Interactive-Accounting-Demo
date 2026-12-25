import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Maximize2,
  Minimize2,
  Package,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  TALLY_PRIMARY_GROUPS,
  type AssignmentProgressState,
  type OrderVoucherAssignment,
  type OrderVoucherKind,
  type VoucherKind,
} from '../../types/assignments';
import type { ScreenType } from '../../types/demo';
import { ORDER_VOUCHER_ASSIGNMENTS } from '../../data/orderVoucherData';
import { formatInr, parseInrAmount, validateCompanyFields } from '../../utils/assignmentsEngine';
import { STATE_LIST_OPTIONS } from '../../utils/tallyListHelpers';
import {
  buildSavedOrderVoucherRecord,
  computeOpeningBalanceTotals,
  computeOrderGodownStock,
  computeOrderTrackingSnapshot,
  getAutoVoucherNumberForTask,
  getOrderVoucherStats,
  normalizeText,
  validateOrderLedgerEntry,
  validateOrderVoucherEntry,
  validateVoucherTypeAlteration,
  type OrderVoucherDraft,
  type VoucherTypeAlterDraft,
} from '../../utils/orderVoucherEngine';
import {
  computeOrderWalkthroughGuide,
  getOrderFieldSequence,
  isAccountingOrderTx,
  isItemInvoiceOrderTx,
  validateOrderField,
  type OrderLabStage,
  type OrderWalkthroughInput,
} from '../../utils/orderVoucherWalkthrough';
import type { InvoiceDraftLine } from '../../utils/inventoryEngine';
import { TallyBottomBar, TallyRightBar, TallyTopBar } from '../tally/TallyChrome';
import { TallyGatewayScreen } from '../tally/TallyGatewayScreen';
import { TallyCompanyCreationScreen } from '../tally/TallyCompanyCreationScreen';
import { TallyListOfStatesPanel } from '../tally/TallyListOfStatesPanel';
import {
  TallyLedgerCreationScreen,
  TallyMasterCreationScreen,
} from '../tally/TallyMastersScreens';
import {
  TallyGodownCreationScreen,
  TallyStockGroupCreationScreen,
  TallyStockItemCreationScreen,
  TallyUnitCreationScreen,
} from '../tally/TallyInventoryScreens';
import { TallyItemInvoiceScreen } from '../tally/TallyItemInvoiceScreen';
import {
  TallyAccountingVoucherScreen,
  type TallyVoucherLine,
} from '../tally/TallyAccountingVoucherScreen';
import { TallyRightListPanel } from '../tally/TallyRightListPanel';
import {
  ORDER_VOUCHER_TYPE_LIST,
  TallyChangeVoucherTypePopup,
  TallyMasterAlterationScreen,
  TallyOrderEntryScreen,
  TallyPhysicalStockScreen,
  TallyStockJournalScreen,
  TallyVoucherTypeAlterScreen,
} from '../tally/TallyOrderVoucherScreens';
import type {
  OrderLookupRecord,
  TrackingLookupRecord,
} from '../tally/TallyPurchaseOrderDialogs';
import { WalkthroughOverlay } from '../WalkthroughOverlay';
import { OrderVouchersBriefingCard } from './OrderVouchersBriefingCard';

interface OrderVouchersLabModalProps {
  assignmentId: string;
  progress: AssignmentProgressState;
  onUpdateProgress: (updater: (prev: AssignmentProgressState) => AssignmentProgressState) => void;
  onClose: () => void;
}

function buildStageOrder(a: OrderVoucherAssignment): OrderLabStage[] {
  const s: OrderLabStage[] = [{ kind: 'company' }];
  a.stockGroups.forEach((_, index) => s.push({ kind: 'stock-group', index }));
  a.units.forEach((_, index) => s.push({ kind: 'unit', index }));
  a.godowns.forEach((_, index) => s.push({ kind: 'godown', index }));
  a.stockItems.forEach((_, index) => s.push({ kind: 'stock-item', index }));
  a.voucherTypes.forEach((_, index) => s.push({ kind: 'voucher-type', index }));
  a.ledgers.forEach((_, index) => s.push({ kind: 'ledger', index }));
  a.transactions.forEach((_, index) => s.push({ kind: 'voucher', index }));
  return s;
}

function findFirstPendingStage(
  a: OrderVoucherAssignment,
  p: AssignmentProgressState,
): OrderLabStage {
  if (!p.companySetupsDone[a.id]) return { kind: 'company' };
  const sgIdx = a.stockGroups.findIndex((g) => !p.stockGroupsDone?.[a.id]?.[g.id]);
  if (sgIdx >= 0) return { kind: 'stock-group', index: sgIdx };
  const uIdx = a.units.findIndex((u) => !p.unitsDone?.[a.id]?.[u.id]);
  if (uIdx >= 0) return { kind: 'unit', index: uIdx };
  const gdIdx = a.godowns.findIndex((g) => !p.godownsDone?.[a.id]?.[g.id]);
  if (gdIdx >= 0) return { kind: 'godown', index: gdIdx };
  const siIdx = a.stockItems.findIndex((i) => !p.stockItemsDone?.[a.id]?.[i.id]);
  if (siIdx >= 0) return { kind: 'stock-item', index: siIdx };
  const vtIdx = a.voucherTypes.findIndex((v) => !p.voucherTypesDone?.[a.id]?.[v.id]);
  if (vtIdx >= 0) return { kind: 'voucher-type', index: vtIdx };
  const ledIdx = a.ledgers.findIndex((l) => !p.ledgersDone[a.id]?.[l.id]);
  if (ledIdx >= 0) return { kind: 'ledger', index: ledIdx };
  const vchIdx = a.transactions.findIndex((t) => !p.orderVouchersDone?.[a.id]?.[t.id]);
  if (vchIdx >= 0) return { kind: 'voucher', index: vchIdx };
  return { kind: 'complete' };
}

function stagesEqual(a: OrderLabStage, b: OrderLabStage): boolean {
  if (a.kind !== b.kind) return false;
  if ('index' in a && 'index' in b) return a.index === b.index;
  return true;
}

function isMasterCreateStage(kind: OrderLabStage['kind']): boolean {
  return (
    kind === 'stock-group' ||
    kind === 'unit' ||
    kind === 'godown' ||
    kind === 'stock-item' ||
    kind === 'ledger'
  );
}

function emptyVoucherTypeDraft(name: string): VoucherTypeAlterDraft {
  return {
    abbreviation:
      name === 'Purchase Order'
        ? 'Purc Order'
        : name === 'Delivery Note'
          ? 'Dely Note'
          : name === 'Sales'
            ? 'Sale'
            : 'D/Note',
    methodOfNumbering: 'Automatic',
    useAdvanceConfig: 'No',
    startingNumber: '1',
    widthOfNumericalPart: '0',
    prefillWithZero: 'No',
    restartApplicableFrom: '01-Apr-2026',
    restartStartingNumber: '1',
    restartPeriodicity: 'Yearly',
    prefixApplicableFrom: '01-Apr-2026',
    prefix: '',
    suffix: '',
    useEffectiveDates: 'No',
    optionalAsDefault: 'No',
    useCommonNarration: 'Yes',
    narrationForEachEntry: 'No',
    printAfterSaving: 'No',
    defaultPrintTitle: '',
    declaration: '',
  };
}

function makeEmptyOrderDraft(txDate: string, initialType: OrderVoucherKind): OrderVoucherDraft {
  return {
    voucherType: initialType,
    date: txDate,
    referenceNo: '',
    partyLedger: '',
    accountingLedger: '',
    orderNo: '',
    trackingNo: '',
    originalInvoiceDate: '',
    items: [
      { itemName: '', godown: '', quantity: '', rate: '', amount: '' },
      { itemName: '', godown: '', quantity: '', rate: '', amount: '' },
    ],
    sourceItems: [{ itemName: '', godown: '', quantity: '', rate: '', amount: '' }],
    destinationItems: [{ itemName: '', godown: '', quantity: '', rate: '', amount: '' }],
    physicalItems: [
      { itemName: '', godown: '', quantity: '' },
      { itemName: '', godown: '', quantity: '' },
    ],
    bankAccount: '',
    amount: '',
    billRefType: 'Agst Ref',
    billRef: '',
    instrumentNo: '',
    instrumentBank: '',
    instrumentBranch: '',
    narration: '',
  };
}

function makeEmptyInvoiceLines(count: number): InvoiceDraftLine[] {
  return Array.from({ length: Math.max(1, count) }, (_, i) => ({
    id: `il-${i + 1}`,
    itemName: '',
    quantity: '',
    rate: '',
    unit: 'Nos',
    discountPct: '',
    godownAllocations: [],
  }));
}

function makeEmptyAcctLines(txType: OrderVoucherKind): TallyVoucherLine[] {
  return [
    { id: 'al-1', side: txType === 'Receipt' ? 'Cr' : 'Dr', ledger: '', amount: '' },
    { id: 'al-2', side: txType === 'Receipt' ? 'Dr' : 'Cr', ledger: '', amount: '' },
  ];
}

function shortcutForVoucherType(v: OrderVoucherKind): NonNullable<
  React.ComponentProps<typeof TallyRightBar>['activeVoucherKey']
> {
  switch (v) {
    case 'Payment':
      return 'F5';
    case 'Receipt':
      return 'F6';
    case 'Sales':
      return 'F8';
    case 'Purchase':
      return 'F9';
    case 'Debit Note':
      return 'Alt+F5';
    case 'Stock Journal':
      return 'Alt+F7';
    case 'Delivery Note':
      return 'Alt+F8';
    case 'Receipt Note':
      return 'Alt+F9';
    case 'Rejections Out':
      return 'Ctrl+F5';
    case 'Rejections In':
      return 'Ctrl+F6';
    case 'Physical Stock':
      return 'Ctrl+F7';
    case 'Sales Order':
      return 'Ctrl+F8';
    case 'Purchase Order':
      return 'Ctrl+F9';
  }
}

export const OrderVouchersLabModal: React.FC<OrderVouchersLabModalProps> = ({
  assignmentId,
  progress,
  onUpdateProgress,
  onClose,
}) => {
  const assignment = useMemo(
    () => ORDER_VOUCHER_ASSIGNMENTS.find((a) => a.id === assignmentId) ?? ORDER_VOUCHER_ASSIGNMENTS[0],
    [assignmentId],
  );

  const stageContainerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lastAutoOpenedFieldRef = useRef<string | null>(null);

  const stageList = useMemo(() => buildStageOrder(assignment), [assignment]);
  const [stage, setStage] = useState<OrderLabStage>(() =>
    findFirstPendingStage(assignment, progress),
  );
  const [showBriefing, setShowBriefing] = useState(true);
  const [showGateway, setShowGateway] = useState(false);
  const [showMasterMenu, setShowMasterMenu] = useState(false);
  const [showAlterMenu, setShowAlterMenu] = useState(false);
  const [showVtSecondary, setShowVtSecondary] = useState(false);
  const [showOtherVouchersPopup, setShowOtherVouchersPopup] = useState(false);
  const [f10HighlightType, setF10HighlightType] = useState<OrderVoucherKind>('Purchase Order');
  const [allocRowIndex, setAllocRowIndex] = useState<number | null>(null);
  const [poSubModal, setPoSubModal] = useState<
    'order-details' | 'party-details' | 'item-alloc' | null
  >(null);
  const [activeFieldKey, setActiveFieldKey] = useState<string | null>(null);
  const [showStockDrawer, setShowStockDrawer] = useState(false);
  const [hintVisible, setHintVisible] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [listSearch, setListSearch] = useState('');
  const [listHighlight, setListHighlight] = useState(0);

  // Forms matching existing shared TallyPrime screens
  const [companyForm, setCompanyForm] = useState<Record<string, string>>({
    companyName: '',
    mailingName: '',
    address: '',
    state: 'Not Applicable',
    country: assignment.company.country,
    pincode: assignment.company.pincode ?? '',
    mobile: assignment.company.mobile ?? '',
    email: '',
    fyFrom: assignment.company.fyStartDate,
    booksFrom: assignment.company.fyStartDate,
  });
  const [stateListOpen, setStateListOpen] = useState(false);

  const [sgForm, setSgForm] = useState({
    name: '',
    alias: '',
    under: 'Primary',
    addQuantities: 'No' as 'Yes' | 'No',
  });
  const [sgListOpen, setSgListOpen] = useState(false);

  const [unitForm, setUnitForm] = useState({
    unitType: 'Simple' as 'Simple' | 'Compound',
    symbol: '',
    formalName: '',
    uqc: '',
    decimalPlaces: '0',
    firstUnit: '',
    conversion: '1',
    secondUnit: '',
  });
  const [unitListKey, setUnitListKey] = useState<'firstUnit' | 'secondUnit' | null>(null);

  const [gdForm, setGdForm] = useState({ name: '', alias: '', under: 'Primary' });

  const [siForm, setSiForm] = useState({
    name: '',
    alias: '',
    underGroup: 'Primary',
    category: 'Not Applicable',
    unit: '',
  });
  const [siOpenList, setSiOpenList] = useState<'underGroup' | 'category' | 'unit' | null>(null);

  const [vtDraft, setVtDraft] = useState<VoucherTypeAlterDraft>(() =>
    emptyVoucherTypeDraft('Purchase Order'),
  );

  const [ledgerForm, setLedgerForm] = useState<Record<string, string>>({
    ledgerName: '',
    ledgerUnder: '',
    ledgerOpBal: '',
    ledgerOpBalType: 'Dr',
  });
  const [ledgerListOpen, setLedgerListOpen] = useState(false);

  // Voucher state across reused & dedicated screens
  const [vchType, setVchType] = useState<OrderVoucherKind>('Purchase Order');
  const [vchDate, setVchDate] = useState('01-Apr-2026');
  const [invRef, setInvRef] = useState('');
  const [invParty, setInvParty] = useState('');
  const [invAcctLedger, setInvAcctLedger] = useState('');
  const [invLines, setInvLines] = useState<InvoiceDraftLine[]>(() => makeEmptyInvoiceLines(1));
  const [acctLines, setAcctLines] = useState<TallyVoucherLine[]>(() => makeEmptyAcctLines('Receipt'));
  const [acctListLineId, setAcctListLineId] = useState<string | null>(null);
  const [vchNarration, setVchNarration] = useState('');
  const [ordDraft, setOrdDraft] = useState<OrderVoucherDraft>(() =>
    makeEmptyOrderDraft('01-Apr-2026', 'Purchase Order'),
  );
  const [chequeNo, setChequeNo] = useState('');

  // Stats, stock & tracking snapshots
  const stats = useMemo(() => getOrderVoucherStats(assignment, progress), [assignment, progress]);
  const savedMap = useMemo(
    () => progress.orderVouchersDone?.[assignment.id] ?? {},
    [progress.orderVouchersDone, assignment.id],
  );
  const godownStock = useMemo(
    () => computeOrderGodownStock(assignment, savedMap),
    [assignment, savedMap],
  );
  const trackingSnapshot = useMemo(
    () => computeOrderTrackingSnapshot(assignment, savedMap),
    [assignment, savedMap],
  );
  const savedOrders = useMemo<OrderLookupRecord[]>(() => {
    const out: OrderLookupRecord[] = [];
    const seen = new Set<string>();
    for (const tx of assignment.transactions) {
      if (tx.voucherType !== 'Purchase Order' && tx.voucherType !== 'Sales Order') continue;
      const saved = savedMap[tx.id];
      if (saved) {
        const ordNo = saved.voucherNo || getAutoVoucherNumberForTask(assignment, tx);
        seen.add(ordNo.toLowerCase());
        out.push({
          orderNo: ordNo,
          orderDate: saved.date || tx.date,
          voucherType: tx.voucherType,
          partyLedger: saved.partyLedger || tx.partyLedger || '',
          accountingLedger: saved.accountingLedger || tx.accountingLedger || '',
          referenceNo: saved.referenceNo || tx.referenceNo || ordNo,
          narration: tx.narration,
          items: (saved.items ?? tx.items ?? []).map((it) => ({
            itemName: it.itemName,
            godown: it.godown,
            quantity: it.quantity,
            rate: it.rate,
          })),
        });
      } else {
        const ordNo = getAutoVoucherNumberForTask(assignment, tx);
        if (!seen.has(ordNo.toLowerCase())) {
          seen.add(ordNo.toLowerCase());
          out.push({
            orderNo: ordNo,
            orderDate: tx.date,
            voucherType: tx.voucherType,
            partyLedger: tx.partyLedger || '',
            accountingLedger: tx.accountingLedger || '',
            referenceNo: tx.referenceNo || ordNo,
            narration: tx.narration,
            items: (tx.items ?? []).map((it) => ({
              itemName: it.itemName,
              godown: it.godown,
              quantity: it.quantity,
              rate: it.rate,
            })),
          });
        }
      }
    }
    return out;
  }, [assignment, savedMap]);

  const savedTrackingNumbers = useMemo<TrackingLookupRecord[]>(() => {
    const out: TrackingLookupRecord[] = [];
    const seen = new Set<string>();
    for (const tx of assignment.transactions) {
      if (tx.voucherType !== 'Receipt Note' && tx.voucherType !== 'Delivery Note') continue;
      const saved = savedMap[tx.id];
      const tn = saved?.trackingNo || tx.trackingNo || '';
      if (!tn) continue;
      const items = saved?.items ?? tx.items ?? [];
      for (const it of items) {
        const key = `${tn.toLowerCase()}::${it.itemName.toLowerCase()}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({
          trackingNo: tn,
          itemName: it.itemName,
          godown: it.godown,
          date: saved?.date || tx.date,
          balanceQty: it.quantity,
          rate: it.rate,
          unit: it.unit || 'Nos',
          orderNo: saved?.orderNo || tx.orderNo || '',
          partyLedger: saved?.partyLedger || tx.partyLedger || '',
          dueDate: saved?.date || tx.date,
        });
      }
    }
    return out;
  }, [assignment, savedMap]);

  const partyAddresses = useMemo<Record<string, string>>(() => ({}), []);

  const openingTotals = useMemo(() => computeOpeningBalanceTotals(assignment), [assignment]);

  const stockMapsForInvoice = useMemo(() => {
    const byItem: Record<string, number> = {};
    const byItemGodown: Record<string, Record<string, number>> = {};
    for (const row of godownStock) {
      byItem[row.itemName] = (byItem[row.itemName] ?? 0) + row.quantity;
      if (!byItemGodown[row.itemName]) byItemGodown[row.itemName] = {};
      byItemGodown[row.itemName][row.godown] = row.quantity;
    }
    return { byItem, byItemGodown };
  }, [godownStock]);

  // Live ledger balances & party turnover labels for authentic PO/SO header readouts
  const { orderLedgerBalances, orderPartyTurnovers } = useMemo(() => {
    const netByLedger = new Map<string, number>();
    const turnoverByParty = new Map<string, number>();

    for (const led of assignment.ledgers) {
      const amt = led.openingBalance ?? 0;
      const signed = led.openingBalanceType === 'Cr' ? -amt : amt;
      netByLedger.set(led.ledgerName, signed);
    }

    for (const tx of assignment.transactions) {
      const saved = savedMap[tx.id];
      if (!saved) continue;
      const total =
        saved.amount ??
        (saved.items ?? []).reduce((sum, it) => sum + it.quantity * it.rate, 0);
      if (total <= 0) continue;

      if (saved.voucherType === 'Purchase' && saved.partyLedger) {
        netByLedger.set(saved.partyLedger, (netByLedger.get(saved.partyLedger) ?? 0) - total);
        if (saved.accountingLedger) {
          netByLedger.set(
            saved.accountingLedger,
            (netByLedger.get(saved.accountingLedger) ?? 0) + total,
          );
        }
      } else if (saved.voucherType === 'Sales' && saved.partyLedger) {
        netByLedger.set(saved.partyLedger, (netByLedger.get(saved.partyLedger) ?? 0) + total);
        turnoverByParty.set(
          saved.partyLedger,
          (turnoverByParty.get(saved.partyLedger) ?? 0) + total,
        );
        if (saved.accountingLedger) {
          netByLedger.set(
            saved.accountingLedger,
            (netByLedger.get(saved.accountingLedger) ?? 0) - total,
          );
        }
      } else if (saved.voucherType === 'Debit Note' && saved.partyLedger) {
        netByLedger.set(saved.partyLedger, (netByLedger.get(saved.partyLedger) ?? 0) + total);
      } else if (saved.voucherType === 'Receipt' && saved.partyLedger) {
        netByLedger.set(saved.partyLedger, (netByLedger.get(saved.partyLedger) ?? 0) - total);
      } else if (saved.voucherType === 'Payment' && saved.partyLedger) {
        netByLedger.set(saved.partyLedger, (netByLedger.get(saved.partyLedger) ?? 0) + total);
      }
    }

    const fmt = (val: number) =>
      `${Math.abs(val).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} ${val < 0 ? 'Cr' : 'Dr'}`;

    const balances: Record<string, string> = {};
    for (const [name, net] of netByLedger.entries()) {
      balances[name] = fmt(net);
    }
    const turnovers: Record<string, string> = {};
    for (const [name, t] of turnoverByParty.entries()) {
      turnovers[name] = `${t.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} Dr`;
    }
    return { orderLedgerBalances: balances, orderPartyTurnovers: turnovers };
  }, [assignment, savedMap]);

  const stagePos = useMemo(
    () => stageList.findIndex((s) => stagesEqual(s, stage)),
    [stageList, stage],
  );

  const currentVoucher = stage.kind === 'voucher' ? assignment.transactions[stage.index] : undefined;
  const currentVt = stage.kind === 'voucher-type' ? assignment.voucherTypes[stage.index] : undefined;
  const currentLedger = stage.kind === 'ledger' ? assignment.ledgers[stage.index] : undefined;

  const autoVoucherNo = useMemo(() => {
    if (!currentVoucher) return '1';
    return getAutoVoucherNumberForTask(assignment, currentVoucher);
  }, [assignment, currentVoucher]);

  // Reset stage forms & show Gateway when entering a new stage
  useEffect(() => {
    setValidationError(null);
    setHintVisible(false);
    setStateListOpen(false);
    setSgListOpen(false);
    setUnitListKey(null);
    setSiOpenList(null);
    setLedgerListOpen(false);
    setAcctListLineId(null);
    setShowOtherVouchersPopup(false);
    setShowVtSecondary(false);
    setAllocRowIndex(null);
    setListSearch('');
    setListHighlight(0);
    lastAutoOpenedFieldRef.current = null;

    if (stage.kind === 'company') {
      setShowGateway(false);
      setShowMasterMenu(false);
      setShowAlterMenu(false);
      setCompanyForm({
        companyName: '',
        mailingName: '',
        address: '',
        state: 'Not Applicable',
        country: assignment.company.country,
        pincode: assignment.company.pincode ?? '',
        mobile: assignment.company.mobile ?? '',
        email: '',
        fyFrom: assignment.company.fyStartDate,
        booksFrom: assignment.company.fyStartDate,
      });
    } else if (stage.kind === 'stock-group') {
      setShowGateway(true);
      setShowMasterMenu(false);
      setShowAlterMenu(false);
      setSgForm({ name: '', alias: '', under: 'Primary', addQuantities: 'No' });
    } else if (stage.kind === 'unit') {
      setShowGateway(true);
      setShowMasterMenu(false);
      setShowAlterMenu(false);
      setUnitForm({
        unitType: 'Simple',
        symbol: '',
        formalName: '',
        uqc: '',
        decimalPlaces: '0',
        firstUnit: '',
        conversion: '1',
        secondUnit: '',
      });
    } else if (stage.kind === 'godown') {
      setShowGateway(true);
      setShowMasterMenu(false);
      setShowAlterMenu(false);
      setGdForm({ name: '', alias: '', under: 'Primary' });
    } else if (stage.kind === 'stock-item') {
      setShowGateway(true);
      setShowMasterMenu(false);
      setShowAlterMenu(false);
      setSiForm({ name: '', alias: '', underGroup: 'Primary', category: 'Not Applicable', unit: '' });
    } else if (stage.kind === 'voucher-type') {
      const vt = assignment.voucherTypes[stage.index];
      setShowGateway(true);
      setShowMasterMenu(false);
      setShowAlterMenu(false);
      setVtDraft(emptyVoucherTypeDraft(vt.name));
    } else if (stage.kind === 'ledger') {
      const led = assignment.ledgers[stage.index];
      setShowGateway(true);
      setShowMasterMenu(false);
      setShowAlterMenu(false);
      setLedgerForm({
        ledgerName: led.isAlterExisting ? led.ledgerName : '',
        ledgerUnder: led.isAlterExisting ? led.primaryGroup : '',
        ledgerOpBal: '',
        ledgerOpBalType: led.openingBalanceType ?? 'Dr',
      });
    } else if (stage.kind === 'voucher') {
      const tx = assignment.transactions[stage.index];
      setShowGateway(true);
      setShowMasterMenu(false);
      setShowAlterMenu(false);
      setVchType(tx.voucherType);
      setVchDate(tx.date);
      setInvRef(tx.supplierInvoiceNo ?? tx.referenceNo ?? '');
      setInvParty('');
      setInvAcctLedger('');
      setInvLines(makeEmptyInvoiceLines(tx.items?.length ?? 1));
      setAcctLines(makeEmptyAcctLines(tx.voucherType));
      setVchNarration('');
      setChequeNo('');
      setOrdDraft(makeEmptyOrderDraft(tx.date, tx.voucherType));
    }
  }, [stage, assignment]);

  // Filtered lists
  const filteredStates = useMemo(() => {
    const q = normalizeText(listSearch);
    return q ? STATE_LIST_OPTIONS.filter((s) => normalizeText(s).includes(q)) : STATE_LIST_OPTIONS;
  }, [listSearch]);

  const filteredPrimaryGroups = useMemo(() => {
    const q = normalizeText(listSearch);
    return q ? TALLY_PRIMARY_GROUPS.filter((g) => normalizeText(g).includes(q)) : TALLY_PRIMARY_GROUPS;
  }, [listSearch]);

  const ledgerNames = useMemo(() => assignment.ledgers.map((l) => l.ledgerName), [assignment]);
  const filteredLedgerNames = useMemo(() => {
    const q = normalizeText(listSearch);
    return q ? ledgerNames.filter((n) => normalizeText(n).includes(q)) : ledgerNames;
  }, [ledgerNames, listSearch]);

  const partyOptions = useMemo(
    () =>
      assignment.ledgers
        .filter(
          (l) =>
            l.primaryGroup === 'Sundry Creditors' ||
            l.primaryGroup === 'Sundry Debtors' ||
            l.primaryGroup === 'Cash-in-Hand',
        )
        .map((l) => l.ledgerName),
    [assignment],
  );
  const accountingLedgerOptions = useMemo(
    () =>
      assignment.ledgers
        .filter((l) => l.primaryGroup === 'Purchase Accounts' || l.primaryGroup === 'Sales Accounts')
        .map((l) => l.ledgerName),
    [assignment],
  );

  // Advance helpers
  const goNextStage = useCallback(() => {
    if (stagePos < 0 || stagePos + 1 >= stageList.length) {
      setStage({ kind: 'complete' });
      setShowBriefing(false);
      return;
    }
    setStage(stageList[stagePos + 1]);
    setShowBriefing(true);
  }, [stagePos, stageList]);

  const handleToggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    } else if (stageContainerRef.current?.requestFullscreen) {
      void stageContainerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleRestart = () => {
    onUpdateProgress((prev) => {
      const next = { ...prev };
      delete next.companySetupsDone[assignment.id];
      if (next.stockGroupsDone) delete next.stockGroupsDone[assignment.id];
      if (next.unitsDone) delete next.unitsDone[assignment.id];
      if (next.godownsDone) delete next.godownsDone[assignment.id];
      if (next.stockItemsDone) delete next.stockItemsDone[assignment.id];
      if (next.voucherTypesDone) delete next.voucherTypesDone[assignment.id];
      delete next.ledgersDone[assignment.id];
      if (next.orderVouchersDone) delete next.orderVouchersDone[assignment.id];
      return next;
    });
    setStage({ kind: 'company' });
    setShowBriefing(true);
  };

  // Screen chrome mapping
  const screenTypeForChrome: ScreenType = useMemo(() => {
    if (stage.kind === 'company') return 'company-creation';
    if (showGateway) return 'gateway';
    if (showMasterMenu) return 'master-creation';
    if (showAlterMenu) return 'master-alteration';
    if (stage.kind === 'stock-group') return 'stock-group-creation';
    if (stage.kind === 'unit') return 'unit-creation';
    if (stage.kind === 'godown') return 'godown-creation';
    if (stage.kind === 'stock-item') return 'stock-item-creation';
    if (stage.kind === 'voucher-type')
      return showVtSecondary ? 'voucher-type-numbering' : 'voucher-type-alteration';
    if (stage.kind === 'ledger') return 'ledger-creation';
    if (stage.kind === 'voucher') {
      if (vchType === 'Stock Journal') return 'stock-journal';
      if (vchType === 'Physical Stock') return 'physical-stock';
      if (isItemInvoiceOrderTx(vchType)) return 'voucher-journal';
      if (isAccountingOrderTx(vchType)) return 'voucher-payment';
      return 'order-voucher';
    }
    return 'gateway';
  }, [stage.kind, showGateway, showMasterMenu, showAlterMenu, showVtSecondary, vchType]);

  const subTitle = useMemo(() => {
    if (stage.kind === 'company') return 'Company Creation';
    if (showGateway) return 'Gateway of Tally';
    if (showMasterMenu) return 'List of Masters';
    if (showAlterMenu) return 'Master Alteration';
    if (stage.kind === 'stock-group') return 'Stock Group Creation';
    if (stage.kind === 'unit') return 'Unit Creation';
    if (stage.kind === 'godown') return 'Godown Creation';
    if (stage.kind === 'stock-item') return 'Stock Item Creation';
    if (stage.kind === 'voucher-type')
      return showVtSecondary ? 'Voucher Type Alteration (Secondary)' : 'Voucher Type Alteration';
    if (stage.kind === 'ledger')
      return currentLedger?.isAlterExisting ? 'Ledger Alteration' : 'Ledger Creation';
    if (stage.kind === 'voucher') {
      if (poSubModal === 'order-details' || poSubModal === 'party-details') {
        return 'Party Details';
      }
      if (poSubModal === 'item-alloc') {
        return 'Stock Item Allocations';
      }
      return vchType === 'Purchase Order' || vchType === 'Sales Order'
        ? 'Order Voucher Creation'
        : vchType === 'Stock Journal' ||
            vchType === 'Physical Stock' ||
            vchType === 'Receipt Note' ||
            vchType === 'Delivery Note' ||
            vchType === 'Rejections Out' ||
            vchType === 'Rejections In'
          ? 'Inventory Voucher Creation'
          : isAccountingOrderTx(vchType)
            ? 'Accounting Voucher Creation'
            : 'Voucher Creation';
    }
    return 'Gateway of Tally';
  }, [stage.kind, showGateway, showMasterMenu, showAlterMenu, showVtSecondary, currentLedger, vchType, poSubModal]);

  // Current ordered field sequence for explicit Enter-to-commit progression
  const fieldSequence = useMemo(
    () => getOrderFieldSequence(stage, assignment, acctLines),
    [stage, assignment, acctLines],
  );

  // Reset activeFieldKey to the first relevant field whenever stage or screen transitions
  useEffect(() => {
    lastAutoOpenedFieldRef.current = null;
    if (stage.kind === 'complete') {
      setActiveFieldKey(null);
      return;
    }
    const seq = getOrderFieldSequence(stage, assignment, acctLines);
    let first = seq[0] ?? 'accept';
    if (stage.kind === 'voucher') {
      const tx = assignment.transactions[stage.index];
      const matchesType = vchType === tx?.voucherType;
      if (
        (first === 'vchTypeBadge' || first === 'invTypeBadge' || first === 'ordTypeBadge') &&
        matchesType
      ) {
        first = seq[1] ?? first;
      }
    }
    setActiveFieldKey(first);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, assignment.id, showGateway, showMasterMenu, showAlterMenu]);

  // Clear auto-open guard when briefing closes so the first selector opens immediately
  useEffect(() => {
    if (!showBriefing) {
      lastAutoOpenedFieldRef.current = null;
    }
  }, [showBriefing]);

  // Base input object shared between walkthrough guide and Enter validation
  const walkthroughInput: OrderWalkthroughInput = useMemo(
    () => ({
      stage,
      showGateway,
      showMasterMenu,
      showAlterMenu,
      showVtSecondary,
      showOtherVouchersPopup,
      assignment,
      companyForm,
      sgForm,
      unitForm,
      gdForm,
      siForm,
      vtDraft,
      ledgerForm,
      vchType,
      vchDate,
      invParty,
      invAcctLedger,
      invLines,
      acctLines,
      ordDraft,
      activeFieldKey,
    }),
    [
      stage,
      showGateway,
      showMasterMenu,
      showAlterMenu,
      showVtSecondary,
      showOtherVouchersPopup,
      assignment,
      companyForm,
      sgForm,
      unitForm,
      gdForm,
      siForm,
      vtDraft,
      ledgerForm,
      vchType,
      vchDate,
      invParty,
      invAcctLedger,
      invLines,
      acctLines,
      ordDraft,
      activeFieldKey,
    ],
  );

  // Live Walkthrough Guide (exact same floating peach card + arrow)
  const guide = useMemo(() => {
    if (showBriefing || stage.kind === 'complete') return null;
    return computeOrderWalkthroughGuide(walkthroughInput);
  }, [showBriefing, stage.kind, walkthroughInput]);

  const focusWalkthroughTarget = useCallback((targetKey: string | undefined) => {
    if (!targetKey) return;
    window.requestAnimationFrame(() => {
      const container = stageRef.current;
      if (!container) return;
      const el = container.querySelector<HTMLElement>(
        `[data-walkthrough-target="${CSS.escape(targetKey)}"]`,
      );
      if (!el) return;
      el.focus({ preventScroll: true });
      if (el instanceof HTMLInputElement && (el.type === 'text' || el.type === 'number')) {
        const len = el.value.length;
        try {
          el.setSelectionRange(len, len);
        } catch {
          // ignore unsupported input types
        }
      }
    });
  }, []);

  const advanceFieldFrom = useCallback(
    (fromKey: string | null | undefined) => {
      if (!fromKey) return;
      const idx = fieldSequence.indexOf(fromKey);
      if (idx >= 0 && idx + 1 < fieldSequence.length) {
        const nextKey = fieldSequence[idx + 1];
        setActiveFieldKey(nextKey);
        setValidationError(null);
        return;
      }
      setActiveFieldKey('accept');
      setValidationError(null);
    },
    [fieldSequence],
  );

  // Main Accept handler (A: Accept / Ctrl+A)
  const handleAccept = useCallback(() => {
    setValidationError(null);

    if (stage.kind === 'company') {
      const outcome = validateCompanyFields(assignment.company, {
        name: companyForm.companyName ?? '',
        address: companyForm.address ?? '',
        email: companyForm.email ?? '',
        fyStartDate: companyForm.fyFrom ?? assignment.company.fyStartDate,
      });
      if (!outcome.ok) {
        setValidationError(outcome.errors[0] ?? 'Please check company details.');
        return;
      }
      onUpdateProgress((prev) => ({
        ...prev,
        companySetupsDone: { ...prev.companySetupsDone, [assignment.id]: true },
      }));
      goNextStage();
      return;
    }

    if (stage.kind === 'stock-group') {
      const expected = assignment.stockGroups[stage.index];
      if (normalizeText(sgForm.name) !== normalizeText(expected.name)) {
        setValidationError(`Stock Group name should be "${expected.name}".`);
        return;
      }
      onUpdateProgress((prev) => ({
        ...prev,
        stockGroupsDone: {
          ...prev.stockGroupsDone,
          [assignment.id]: { ...prev.stockGroupsDone?.[assignment.id], [expected.id]: true },
        },
      }));
      goNextStage();
      return;
    }

    if (stage.kind === 'unit') {
      const expected = assignment.units[stage.index];
      if (normalizeText(unitForm.symbol) !== normalizeText(expected.symbol)) {
        setValidationError(`Unit Symbol should be "${expected.symbol}".`);
        return;
      }
      onUpdateProgress((prev) => ({
        ...prev,
        unitsDone: {
          ...prev.unitsDone,
          [assignment.id]: { ...prev.unitsDone?.[assignment.id], [expected.id]: true },
        },
      }));
      goNextStage();
      return;
    }

    if (stage.kind === 'godown') {
      const expected = assignment.godowns[stage.index];
      if (normalizeText(gdForm.name) !== normalizeText(expected.name)) {
        setValidationError(`Godown name should be "${expected.name}".`);
        return;
      }
      onUpdateProgress((prev) => ({
        ...prev,
        godownsDone: {
          ...prev.godownsDone,
          [assignment.id]: { ...prev.godownsDone?.[assignment.id], [expected.id]: true },
        },
      }));
      goNextStage();
      return;
    }

    if (stage.kind === 'stock-item') {
      const expected = assignment.stockItems[stage.index];
      if (normalizeText(siForm.name) !== normalizeText(expected.name)) {
        setValidationError(`Stock Item name should be "${expected.name}".`);
        return;
      }
      if (normalizeText(siForm.underGroup) !== normalizeText(expected.underGroup)) {
        setValidationError(`Select "${expected.underGroup}" under Stock Group.`);
        return;
      }
      if (normalizeText(siForm.unit) !== normalizeText(expected.unit)) {
        setValidationError(`Select "${expected.unit}" as Units.`);
        return;
      }
      onUpdateProgress((prev) => ({
        ...prev,
        stockItemsDone: {
          ...prev.stockItemsDone,
          [assignment.id]: { ...prev.stockItemsDone?.[assignment.id], [expected.id]: true },
        },
      }));
      goNextStage();
      return;
    }

    if (stage.kind === 'voucher-type' && currentVt) {
      if (showVtSecondary) {
        setShowVtSecondary(false);
        return;
      }
      const res = validateVoucherTypeAlteration(currentVt, vtDraft);
      if (!res.valid) {
        setValidationError(res.message ?? 'Check voucher type settings.');
        return;
      }
      onUpdateProgress((prev) => ({
        ...prev,
        voucherTypesDone: {
          ...prev.voucherTypesDone,
          [assignment.id]: { ...prev.voucherTypesDone?.[assignment.id], [currentVt.id]: true },
        },
      }));
      goNextStage();
      return;
    }

    if (stage.kind === 'ledger' && currentLedger) {
      const res = validateOrderLedgerEntry(currentLedger, {
        name: ledgerForm.ledgerName ?? '',
        under: ledgerForm.ledgerUnder ?? '',
        maintainBillByBill: currentLedger.maintainBillByBill ? 'Yes' : 'No',
        openingBalance: ledgerForm.ledgerOpBal ?? '',
        openingBalanceType: (ledgerForm.ledgerOpBalType as 'Dr' | 'Cr' | '') ?? 'Dr',
      });
      if (!res.valid) {
        setValidationError(res.message ?? 'Please check ledger details.');
        return;
      }
      onUpdateProgress((prev) => ({
        ...prev,
        ledgersDone: {
          ...prev.ledgersDone,
          [assignment.id]: { ...prev.ledgersDone[assignment.id], [currentLedger.id]: true },
        },
      }));
      goNextStage();
      return;
    }

    if (stage.kind === 'voucher' && currentVoucher) {
      // Build unified OrderVoucherDraft from whichever Tally screen is active
      let effectiveDraft: OrderVoucherDraft = { ...ordDraft, voucherType: vchType };

      if (isItemInvoiceOrderTx(vchType)) {
        effectiveDraft = {
          ...ordDraft,
          voucherType: vchType,
          date: vchDate,
          referenceNo: invRef || autoVoucherNo,
          partyLedger: invParty,
          accountingLedger: invAcctLedger,
          narration: vchNarration,
          items: invLines
            .filter((l) => l.itemName)
            .map((l) => {
              const alloc = l.godownAllocations?.[0];
              const q = Number(l.quantity) || alloc?.quantity || 0;
              const r = parseInrAmount(l.rate) || alloc?.rate || 0;
              return {
                itemName: l.itemName,
                godown: alloc?.godown ?? currentVoucher.items?.[0]?.godown ?? 'Warehouse',
                quantity: String(q),
                rate: String(r),
                amount: String(q * r),
              };
            }),
        };
      } else if (isAccountingOrderTx(vchType)) {
        const l0 = acctLines[0];
        const l1 = acctLines[1];
        effectiveDraft = {
          ...ordDraft,
          voucherType: vchType,
          date: vchDate,
          partyLedger: l0?.ledger ?? '',
          bankAccount: l1?.ledger ?? '',
          amount: String(parseInrAmount(l0?.amount ?? '') || parseInrAmount(l1?.amount ?? '') || 0),
          billRefType: currentVoucher.billRefType ?? 'Agst Ref',
          billRef: currentVoucher.billRef ?? '',
          instrumentNo: chequeNo || currentVoucher.instrumentNo || '',
          narration: vchNarration,
        };
      }

      const res = validateOrderVoucherEntry(currentVoucher, effectiveDraft);
      if (!res.valid) {
        setValidationError(res.message ?? 'Check voucher details.');
        return;
      }
      const saved = buildSavedOrderVoucherRecord(assignment, currentVoucher, effectiveDraft);
      onUpdateProgress((prev) => ({
        ...prev,
        orderVouchersDone: {
          ...prev.orderVouchersDone,
          [assignment.id]: { ...prev.orderVouchersDone?.[assignment.id], [currentVoucher.id]: saved },
        },
      }));
      goNextStage();
    }
  }, [
    stage,
    companyForm,
    sgForm,
    unitForm,
    gdForm,
    siForm,
    vtDraft,
    ledgerForm,
    ordDraft,
    vchType,
    vchDate,
    invRef,
    invParty,
    invAcctLedger,
    invLines,
    acctLines,
    vchNarration,
    chequeNo,
    currentVt,
    currentLedger,
    currentVoucher,
    showVtSecondary,
    autoVoucherNo,
    assignment,
    onUpdateProgress,
    goNextStage,
  ]);

  // Auto-open right-side dropdown panels once whenever activeFieldKey transitions to a selector
  useEffect(() => {
    if (
      showBriefing ||
      showGateway ||
      showMasterMenu ||
      showAlterMenu ||
      showOtherVouchersPopup ||
      stage.kind === 'complete'
    ) {
      return;
    }
    if (!activeFieldKey) return;
    if (lastAutoOpenedFieldRef.current === activeFieldKey) return;

    if (stage.kind === 'company' && activeFieldKey === 'state') {
      lastAutoOpenedFieldRef.current = activeFieldKey;
      setStateListOpen(true);
      setListSearch('');
      setListHighlight(0);
      return;
    }
    if (stage.kind === 'stock-group' && activeFieldKey === 'sgUnder') {
      lastAutoOpenedFieldRef.current = activeFieldKey;
      setSgListOpen(true);
      setListSearch('');
      setListHighlight(0);
      return;
    }
    if (stage.kind === 'stock-item' && activeFieldKey === 'siUnder') {
      lastAutoOpenedFieldRef.current = activeFieldKey;
      setSiOpenList('underGroup');
      setListSearch('');
      setListHighlight(0);
      return;
    }
    if (stage.kind === 'stock-item' && activeFieldKey === 'siUnit') {
      lastAutoOpenedFieldRef.current = activeFieldKey;
      setSiOpenList('unit');
      setListSearch('');
      setListHighlight(0);
      return;
    }
    if (stage.kind === 'ledger' && activeFieldKey === 'ledgerUnder') {
      lastAutoOpenedFieldRef.current = activeFieldKey;
      setLedgerListOpen(true);
      setListSearch('');
      setListHighlight(0);
      return;
    }
    if (stage.kind === 'voucher' && activeFieldKey.startsWith('vchLedger-')) {
      const lineId = activeFieldKey.slice('vchLedger-'.length);
      lastAutoOpenedFieldRef.current = activeFieldKey;
      setAcctListLineId(lineId);
      setListSearch('');
      setListHighlight(0);
    }
  }, [
    showBriefing,
    showGateway,
    showMasterMenu,
    showAlterMenu,
    showOtherVouchersPopup,
    stage.kind,
    activeFieldKey,
  ]);

  // Unified right-side dropdown list metadata for ArrowUp/ArrowDown/Enter/type-to-filter & click selection
  const activeModalList = useMemo(() => {
    if (stateListOpen) {
      return {
        options: filteredStates,
        onSelect: (val: string) => {
          const nextForm = { ...companyForm, state: val };
          setCompanyForm(nextForm);
          setStateListOpen(false);
          setListSearch('');
          setListHighlight(0);
          const err = validateOrderField('state', { ...walkthroughInput, companyForm: nextForm });
          if (err) {
            setValidationError(err);
            lastAutoOpenedFieldRef.current = null;
          } else {
            advanceFieldFrom('state');
          }
        },
        onClose: () => setStateListOpen(false),
      };
    }
    if (sgListOpen) {
      const q = normalizeText(listSearch);
      const opts = ['Primary'];
      const filtered = q ? opts.filter((o) => normalizeText(o).includes(q)) : opts;
      return {
        options: filtered,
        onSelect: (val: string) => {
          const nextForm = { ...sgForm, under: val };
          setSgForm(nextForm);
          setSgListOpen(false);
          setListSearch('');
          setListHighlight(0);
          const err = validateOrderField('sgUnder', { ...walkthroughInput, sgForm: nextForm });
          if (err) {
            setValidationError(err);
            lastAutoOpenedFieldRef.current = null;
          } else {
            advanceFieldFrom('sgUnder');
          }
        },
        onClose: () => setSgListOpen(false),
      };
    }
    if (unitListKey) {
      const q = normalizeText(listSearch);
      const opts = assignment.units.map((u) => u.symbol);
      const filtered = q ? opts.filter((o) => normalizeText(o).includes(q)) : opts;
      const targetKey = unitListKey;
      return {
        options: filtered,
        onSelect: (val: string) => {
          setUnitForm((prev) => ({ ...prev, [targetKey]: val }));
          setUnitListKey(null);
          setListSearch('');
          setListHighlight(0);
          setValidationError(null);
          advanceFieldFrom(targetKey === 'firstUnit' ? 'unitFirst' : 'unitSecond');
        },
        onClose: () => setUnitListKey(null),
      };
    }
    if (siOpenList) {
      const q = normalizeText(listSearch);
      const opts =
        siOpenList === 'underGroup'
          ? ['Primary', ...assignment.stockGroups.map((g) => g.name)]
          : siOpenList === 'category'
            ? ['Not Applicable']
            : assignment.units.map((u) => u.symbol);
      const filtered = q ? opts.filter((o) => normalizeText(o).includes(q)) : opts;
      const fieldKey =
        siOpenList === 'underGroup'
          ? 'siUnder'
          : siOpenList === 'category'
            ? 'siCategory'
            : 'siUnit';
      const targetKey = siOpenList;
      return {
        options: filtered,
        onSelect: (val: string) => {
          const nextForm = { ...siForm, [targetKey]: val };
          setSiForm(nextForm);
          setSiOpenList(null);
          setListSearch('');
          setListHighlight(0);
          const err = validateOrderField(fieldKey, { ...walkthroughInput, siForm: nextForm });
          if (err) {
            setValidationError(err);
            lastAutoOpenedFieldRef.current = null;
          } else {
            advanceFieldFrom(fieldKey);
          }
        },
        onClose: () => setSiOpenList(null),
      };
    }
    if (ledgerListOpen) {
      return {
        options: filteredPrimaryGroups,
        onSelect: (val: string) => {
          const nextForm = { ...ledgerForm, ledgerUnder: val };
          setLedgerForm(nextForm);
          setLedgerListOpen(false);
          setListSearch('');
          setListHighlight(0);
          const err = validateOrderField('ledgerUnder', {
            ...walkthroughInput,
            ledgerForm: nextForm,
          });
          if (err) {
            setValidationError(err);
            lastAutoOpenedFieldRef.current = null;
          } else {
            advanceFieldFrom('ledgerUnder');
          }
        },
        onClose: () => setLedgerListOpen(false),
      };
    }
    if (acctListLineId) {
      const targetLineId = acctListLineId;
      const fieldKey = `vchLedger-${targetLineId}`;
      return {
        options: filteredLedgerNames,
        onSelect: (val: string) => {
          const nextLines = acctLines.map((l) =>
            l.id === targetLineId ? { ...l, ledger: val } : l,
          );
          setAcctLines(nextLines);
          setAcctListLineId(null);
          setListSearch('');
          setListHighlight(0);
          const err = validateOrderField(fieldKey, { ...walkthroughInput, acctLines: nextLines });
          if (err) {
            setValidationError(err);
            lastAutoOpenedFieldRef.current = null;
          } else {
            advanceFieldFrom(fieldKey);
          }
        },
        onClose: () => setAcctListLineId(null),
      };
    }
    return null;
  }, [
    stateListOpen,
    sgListOpen,
    unitListKey,
    siOpenList,
    ledgerListOpen,
    acctListLineId,
    filteredStates,
    filteredPrimaryGroups,
    filteredLedgerNames,
    listSearch,
    assignment,
    companyForm,
    sgForm,
    siForm,
    ledgerForm,
    acctLines,
    walkthroughInput,
    advanceFieldFrom,
  ]);

  // Auto-focus active field whenever screen, briefing, popup, list, or target changes
  useEffect(() => {
    if (showBriefing || stage.kind === 'complete') return;
    if (activeModalList || showOtherVouchersPopup) return;
    if (allocRowIndex !== null || poSubModal !== null) return;
    const activeEl = document.activeElement as HTMLElement | null;
    if (
      (vchType === 'Purchase Order' ||
        vchType === 'Sales Order' ||
        vchType === 'Rejections Out' ||
        vchType === 'Rejections In') &&
      activeFieldKey === 'accept' &&
      (activeEl?.dataset.walkthroughTarget?.startsWith('ordItem-') ||
        activeEl?.id?.startsWith('rej-rate-'))
    ) {
      return;
    }
    if (
      (vchType === 'Rejections Out' || vchType === 'Rejections In') &&
      activeEl?.id === 'rej-supplier-addr'
    ) {
      return;
    }
    focusWalkthroughTarget(
      activeFieldKey === 'ordOrderNo' ? 'ordOrderNo' : guide?.highlightTarget,
    );
  }, [
    showBriefing,
    stage.kind,
    showGateway,
    showMasterMenu,
    showAlterMenu,
    activeModalList,
    showOtherVouchersPopup,
    allocRowIndex,
    poSubModal,
    vchType,
    activeFieldKey,
    guide?.highlightTarget,
    focusWalkthroughTarget,
  ]);

  const handleVoucherShortcut = useCallback(
    (shortcut: string) => {
      if (shortcut === 'F10') {
        setF10HighlightType(vchType);
        setShowOtherVouchersPopup(true);
        return;
      }
      if (shortcut === 'F2' && currentVoucher) {
        setVchDate(currentVoucher.date);
        setOrdDraft((prev) => ({ ...prev, date: currentVoucher.date }));
        if (
          activeFieldKey === 'vchDate' ||
          activeFieldKey === 'invDate' ||
          activeFieldKey === 'ordDate'
        ) {
          advanceFieldFrom(activeFieldKey);
        }
        return;
      }
      const map: Record<string, OrderVoucherKind> = {
        F5: 'Payment',
        F6: 'Receipt',
        F8: 'Sales',
        F9: 'Purchase',
        'Alt+F5': 'Debit Note',
        'Alt+F7': 'Stock Journal',
        'Alt+F8': 'Delivery Note',
        'Alt+F9': 'Receipt Note',
        'Ctrl+F5': 'Rejections Out',
        'Ctrl+F6': 'Rejections In',
        'Ctrl+F7': 'Physical Stock',
        'Ctrl+F8': 'Sales Order',
        'Ctrl+F9': 'Purchase Order',
      };
      const next = map[shortcut];
      if (next) {
        setValidationError(null);
        setVchType(next);
        setOrdDraft((prev) => ({ ...prev, voucherType: next }));
        if (
          currentVoucher &&
          next === currentVoucher.voucherType &&
          (activeFieldKey === 'vchTypeBadge' ||
            activeFieldKey === 'invTypeBadge' ||
            activeFieldKey === 'ordTypeBadge')
        ) {
          advanceFieldFrom(activeFieldKey);
        }
      }
    },
    [vchType, currentVoucher, activeFieldKey, advanceFieldFrom],
  );

  // Full TallyPrime keyboard handling: Enter progression, dropdown nav, F10 popup nav, voucher shortcuts, Ctrl+A Accept, Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (stage.kind === 'complete') return;

      // Briefing screen: Enter starts the step immediately
      if (showBriefing) {
        if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          setShowBriefing(false);
        }
        return;
      }

      // F10: Other Vouchers popup keyboard navigation
      if (showOtherVouchersPopup) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          const idx = ORDER_VOUCHER_TYPE_LIST.indexOf(f10HighlightType);
          const nextIdx =
            idx < 0 ? 0 : Math.min(idx + 1, ORDER_VOUCHER_TYPE_LIST.length - 1);
          setF10HighlightType(ORDER_VOUCHER_TYPE_LIST[nextIdx]);
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          const idx = ORDER_VOUCHER_TYPE_LIST.indexOf(f10HighlightType);
          const nextIdx = idx < 0 ? 0 : Math.max(idx - 1, 0);
          setF10HighlightType(ORDER_VOUCHER_TYPE_LIST[nextIdx]);
          return;
        }
        if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          setValidationError(null);
          setVchType(f10HighlightType);
          setOrdDraft((prev) => ({ ...prev, voucherType: f10HighlightType }));
          setShowOtherVouchersPopup(false);
          if (
            currentVoucher &&
            f10HighlightType === currentVoucher.voucherType &&
            (activeFieldKey === 'vchTypeBadge' ||
              activeFieldKey === 'invTypeBadge' ||
              activeFieldKey === 'ordTypeBadge')
          ) {
            advanceFieldFrom(activeFieldKey);
          }
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          setShowOtherVouchersPopup(false);
          return;
        }
        return;
      }

      // Open right-side list panel: ArrowUp / ArrowDown / Enter / Escape / type-to-filter
      if (activeModalList) {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setListHighlight((prev) =>
            activeModalList.options.length > 0
              ? Math.min(prev + 1, activeModalList.options.length - 1)
              : 0,
          );
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setListHighlight((prev) => Math.max(prev - 1, 0));
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          const chosen = activeModalList.options[listHighlight] ?? activeModalList.options[0];
          if (chosen) activeModalList.onSelect(chosen);
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          activeModalList.onClose();
          return;
        }
        if (e.key === 'Backspace') {
          e.preventDefault();
          setListSearch((prev) => prev.slice(0, -1));
          setListHighlight(0);
          return;
        }
        if (e.key.length === 1) {
          e.preventDefault();
          setListSearch((prev) => prev + e.key);
          setListHighlight(0);
          return;
        }
        return;
      }

      // Ctrl+A / Cmd+A Accept from anywhere on active forms (including ledger Opening Balance)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
        if (!showGateway && !showMasterMenu && !showAlterMenu) {
          e.preventDefault();
          handleAccept();
        }
        return;
      }

      // Gateway of Tally hotkeys + Enter
      if (showGateway && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const key = e.key.toLowerCase();
        if ((key === 'c' || key === 'enter') && isMasterCreateStage(stage.kind)) {
          e.preventDefault();
          setShowGateway(false);
          setShowMasterMenu(true);
          return;
        }
        if ((key === 'a' || key === 'enter') && stage.kind === 'voucher-type') {
          e.preventDefault();
          setShowGateway(false);
          setShowAlterMenu(true);
          return;
        }
        if ((key === 'v' || key === 'enter') && stage.kind === 'voucher') {
          e.preventDefault();
          setShowGateway(false);
          return;
        }
      }

      // Master Creation / Alteration menu: Enter selects highlighted master
      if (showMasterMenu && !e.ctrlKey && !e.metaKey && !e.altKey && e.key === 'Enter') {
        e.preventDefault();
        setShowMasterMenu(false);
        return;
      }
      if (showAlterMenu && !e.ctrlKey && !e.metaKey && !e.altKey && e.key === 'Enter') {
        e.preventDefault();
        setShowAlterMenu(false);
        return;
      }

      // Escape closes secondary voucher-type popup
      if (e.key === 'Escape' && showVtSecondary) {
        e.preventDefault();
        setShowVtSecondary(false);
        return;
      }

      // Voucher shortcuts (F2, F5, F6, F8, F9, F10, Alt+F5/F7/F8/F9, Ctrl+F5/F6/F7/F8/F9)
      if (stage.kind === 'voucher' && !showGateway) {
        if (e.key === 'F10' && !e.ctrlKey && !e.altKey) {
          e.preventDefault();
          if (showOtherVouchersPopup) {
            setShowOtherVouchersPopup(false);
          } else {
            setF10HighlightType(vchType);
            setShowOtherVouchersPopup(true);
          }
          return;
        }
        if (e.key === 'F2' && !e.ctrlKey && !e.altKey) {
          e.preventDefault();
          handleVoucherShortcut('F2');
          return;
        }
        if (e.altKey && !e.ctrlKey && ['F5', 'F7', 'F8', 'F9'].includes(e.key)) {
          e.preventDefault();
          handleVoucherShortcut(`Alt+${e.key}`);
          return;
        }
        if (e.ctrlKey && !e.altKey && ['F5', 'F6', 'F7', 'F8', 'F9'].includes(e.key)) {
          e.preventDefault();
          handleVoucherShortcut(`Ctrl+${e.key}`);
          return;
        }
        if (!e.ctrlKey && !e.altKey && !e.metaKey && ['F5', 'F6', 'F8', 'F9'].includes(e.key)) {
          e.preventDefault();
          handleVoucherShortcut(e.key);
          return;
        }
      }

      // Enter key field-by-field validation & progression inside all TallyPrime forms
      if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const targetEl = e.target as HTMLElement | null;
        if (targetEl?.closest('[role="dialog"][aria-label^="Item Allocations"]')) {
          return;
        }

        // Cheque No. input on Accounting Voucher: Enter moves straight to Accept
        if (targetEl?.id === 'ord-cheque-no') {
          e.preventDefault();
          setActiveFieldKey('accept');
          focusWalkthroughTarget('accept');
          return;
        }

        // Order no. on Purchase Order / Sales Order: Enter advances directly to Purchase/Sales ledger
        if (targetEl?.id === 'ord-order-no' || targetEl?.dataset.walkthroughTarget === 'ordOrderNo') {
          e.preventDefault();
          if (vchType === 'Purchase Order' || vchType === 'Sales Order') {
            advanceFieldFrom('ordOrderNo');
          } else {
            setActiveFieldKey('ordAcct');
          }
          return;
        }

        // Narration textarea on Order vouchers: Enter advances straight to Accept (Shift+Enter adds newline)
        if (targetEl?.id === 'ord-narration' && !e.shiftKey) {
          e.preventDefault();
          setActiveFieldKey('accept');
          focusWalkthroughTarget('accept');
          return;
        }

        // Native form screens (Voucher Type Alter, Order/Note/Rejection, Stock Journal, Physical Stock):
        // move focus to the next input/select cleanly on Enter
        const isNativeFormScreen =
          stage.kind === 'voucher-type' ||
          (stage.kind === 'voucher' &&
            !isItemInvoiceOrderTx(vchType) &&
            !isAccountingOrderTx(vchType));
        if (
          isNativeFormScreen &&
          (targetEl instanceof HTMLInputElement || targetEl instanceof HTMLSelectElement)
        ) {
          const container = stageRef.current;
          if (container) {
            const focusables = Array.from(
              container.querySelectorAll<HTMLElement>(
                'input:not([disabled]):not([type="hidden"]), select:not([disabled])',
              ),
            ).filter((el) => el.offsetParent !== null);
            const curIdx = focusables.indexOf(targetEl);
            if (curIdx >= 0 && curIdx + 1 < focusables.length) {
              e.preventDefault();
              focusables[curIdx + 1].focus();
              return;
            }
            if (curIdx === focusables.length - 1) {
              e.preventDefault();
              if (showVtSecondary) {
                setShowVtSecondary(false);
              } else {
                setActiveFieldKey('accept');
                focusWalkthroughTarget('accept');
              }
              return;
            }
          }
        }

        const key =
          targetEl?.dataset.walkthroughTarget ?? activeFieldKey ?? guide?.highlightTarget;
        if (!key) return;

        e.preventDefault();

        if (key === 'accept') {
          handleAccept();
          return;
        }

        if (key === 'fyFrom' && stage.kind === 'company') {
          setCompanyForm((prev) => ({
            ...prev,
            fyFrom: assignment.company.fyStartDate,
            booksFrom: assignment.company.fyStartDate,
          }));
          advanceFieldFrom('fyFrom');
          return;
        }

        if (
          (key === 'vchDate' || key === 'invDate' || key === 'ordDate') &&
          stage.kind === 'voucher' &&
          currentVoucher
        ) {
          setVchDate(currentVoucher.date);
          setOrdDraft((prev) => ({ ...prev, date: currentVoucher.date }));
          advanceFieldFrom(key);
          return;
        }

        if (
          (key === 'vchTypeBadge' || key === 'invTypeBadge' || key === 'ordTypeBadge') &&
          stage.kind === 'voucher' &&
          currentVoucher
        ) {
          setVchType(currentVoucher.voucherType);
          setOrdDraft((prev) => ({ ...prev, voucherType: currentVoucher.voucherType }));
          advanceFieldFrom(key);
          return;
        }

        if (key === 'unitType' && stage.kind === 'unit') {
          const expectedUnit = assignment.units[stage.index];
          if (expectedUnit) {
            setUnitForm((prev) => ({ ...prev, unitType: expectedUnit.unitType }));
          }
          advanceFieldFrom('unitType');
          return;
        }

        // If the active field is a dropdown selector button whose list was closed via Esc, open it
        const selectorKeys = new Set([
          'state',
          'sgUnder',
          'siUnder',
          'siCategory',
          'siUnit',
          'ledgerUnder',
          'invParty',
          'invAcct',
          'ordParty',
          'ordAcct',
        ]);
        const isSelector =
          selectorKeys.has(key) ||
          key.startsWith('vchLedger-') ||
          key.startsWith('invItem-') ||
          key.startsWith('invGodownBtn-') ||
          key.startsWith('ordItem-') ||
          key.startsWith('sjSrcItem-') ||
          key.startsWith('sjDstItem-') ||
          key.startsWith('psItem-');
        if (isSelector) {
          const btnEl = stageRef.current?.querySelector<HTMLElement>(
            `[data-walkthrough-target="${CSS.escape(key)}"]`,
          );
          if (btnEl instanceof HTMLButtonElement) {
            btnEl.click();
          }
          return;
        }

        // Validate field value on Enter — stay focused with error in peach card if wrong
        const err = validateOrderField(key, walkthroughInput);
        if (err) {
          setValidationError(err);
          focusWalkthroughTarget(key);
          return;
        }

        advanceFieldFrom(key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    showBriefing,
    stage,
    assignment,
    currentVoucher,
    showGateway,
    showMasterMenu,
    showAlterMenu,
    showVtSecondary,
    showOtherVouchersPopup,
    f10HighlightType,
    activeModalList,
    listHighlight,
    vchType,
    activeFieldKey,
    guide?.highlightTarget,
    walkthroughInput,
    handleAccept,
    handleVoucherShortcut,
    advanceFieldFrom,
    focusWalkthroughTarget,
  ]);

  const popupStateKey = [
    showGateway ? 'gw' : '',
    showMasterMenu ? 'mm' : '',
    showAlterMenu ? 'am' : '',
    showVtSecondary ? 'sec' : '',
    showOtherVouchersPopup ? 'f10' : '',
    stateListOpen ? 'st' : '',
    sgListOpen ? 'sg' : '',
    unitListKey ?? '',
    siOpenList ?? '',
    ledgerListOpen ? 'lg' : '',
    acctListLineId ?? '',
    allocRowIndex !== null ? `alloc-${allocRowIndex}` : '',
  ].join('|');

  const headerProgressLabel = `${stats.completedSteps}/${stats.totalSteps} (${stats.percent}%)`;

  return (
    <div
      ref={stageContainerRef}
      className="fixed inset-0 z-50 bg-[#2b2b2b] flex flex-col overflow-hidden"
      role="dialog"
      aria-label={`Order Vouchers Lab: ${assignment.companyName}`}
    >
      {/* Compact Fluent Header — matches InventoryLabModal exactly */}
      <header className="min-h-[38px] shrink-0 bg-[#f3f3f3] border-b border-[#dcdcdc] px-2.5 py-1 flex items-center justify-between gap-3 text-[#1a1a1a] select-none">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            type="button"
            onClick={onClose}
            className="fluent-btn-secondary h-[26px] px-2.5 rounded-[4px] inline-flex items-center gap-1.5 text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back
          </button>

          <div className="h-4 w-px bg-[#d1d1d1] shrink-0 hidden sm:block" />

          {stage.kind === 'voucher' && currentVoucher ? (
            <h1 className="text-[12.5px] font-bold text-black leading-snug line-clamp-2">
              <span className="tabular-nums mr-1.5">{currentVoucher.order}.</span>
              <span className="mr-1.5 tabular-nums">[{currentVoucher.date}]</span>
              {currentVoucher.description}
            </h1>
          ) : (
            <h1 className="text-[12.5px] font-semibold truncate">
              {assignment.code} · {assignment.companyName}
            </h1>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="hidden md:flex items-center gap-2 pr-2 mr-0.5 border-r border-[#d1d1d1]">
            <div className="w-[72px] h-[4px] bg-[#dcdcdc] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0067c0] rounded-full transition-[width] duration-200"
                style={{ width: `${stats.percent}%` }}
              />
            </div>
            <span className="text-[11.5px] font-mono font-medium text-[#323232] tabular-nums whitespace-nowrap">
              {headerProgressLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowStockDrawer((v) => !v)}
            className={`h-[26px] px-2.5 rounded-[4px] inline-flex items-center gap-1.5 text-[12px] font-medium whitespace-nowrap cursor-pointer border transition-colors ${
              showStockDrawer
                ? 'bg-[#0067c0] text-white border-[#005a9e]'
                : 'fluent-btn-secondary'
            }`}
          >
            <Package className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Stock Summary</span>
          </button>

          <button
            type="button"
            onClick={goNextStage}
            disabled={stage.kind === 'complete'}
            title="Skip this step"
            className="fluent-btn-secondary h-[26px] px-2.5 rounded-[4px] inline-flex items-center gap-1 text-[12px] font-medium whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className="hidden sm:inline">Skip Step</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="fluent-btn-secondary h-[26px] px-2.5 rounded-[4px] inline-flex items-center gap-1.5 text-[12px] font-medium whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Restart</span>
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="w-[28px] h-[26px] rounded-[4px] inline-flex items-center justify-center hover:bg-black/[0.06] transition-colors cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Main Centered TallyPrime 16:9 Stage + Toggleable Stock Summary Drawer */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        <main className="flex-1 min-w-0 min-h-0 flex items-center justify-center p-2 overflow-hidden">
          <div
            ref={stageRef}
            style={{ width: 'min(100%, calc((100dvh - 54px) * 16 / 9), 1520px)' }}
            className="relative aspect-[16/9] min-w-0 bg-white shadow-2xl border border-black/40 flex flex-col overflow-hidden rounded-[2px]"
          >
            {stage.kind !== 'complete' && (
              <TallyTopBar
                screenType={screenTypeForChrome}
                subTitle={subTitle}
                companyHeaderLabel={`${assignment.company.name} (FY ${assignment.company.financialYear})`}
                highlightTarget={guide?.highlightTarget}
              />
            )}

            <div className="relative flex-1 min-h-0 flex overflow-hidden">
              {stage.kind === 'complete' ? (
                <div className="flex-1 bg-[#F2F2F7] overflow-y-auto p-6 sm:p-10 flex flex-col items-center justify-center">
                  <div className="w-full max-w-[680px] bg-white rounded-[20px] border border-[rgba(60,60,67,0.12)] p-6 sm:p-8 space-y-6 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 mx-auto inline-flex items-center justify-center">
                      <Award className="w-7 h-7" aria-hidden="true" />
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-emerald-700">
                        Assignment {assignment.code} Complete
                      </p>
                      <h2 className="text-[24px] sm:text-[28px] font-bold text-[#1C1C1E] tracking-[-0.02em]">
                        {assignment.companyName}
                      </h2>
                      <p className="text-sm text-[#6E6E73]">
                        All {stats.totalSteps} steps verified across Company, Inventory Masters,
                        Voucher Type Alteration, Balanced Ledgers (₹1,15,000), and{' '}
                        {assignment.transactions.length} Vouchers.
                      </p>
                    </div>

                    <div className="text-left border border-slate-200 rounded-xl overflow-hidden">
                      <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 text-xs font-bold text-[#0B2342]">
                        Closing Godown Stock Summary
                      </div>
                      <div className="divide-y divide-slate-100">
                        {godownStock.map((row) => (
                          <div
                            key={`${row.itemName}-${row.godown}`}
                            className="px-4 py-2.5 flex items-center justify-between text-xs"
                          >
                            <div>
                              <span className="font-semibold text-[#1C1C1E]">{row.itemName}</span>
                              <span className="text-[#6E6E73] ml-2">{row.godown}</span>
                            </div>
                            <span className="font-mono font-bold tabular-nums text-[#0B2342]">
                              {row.quantity} Nos
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setStage({ kind: 'voucher', index: 0 });
                          setShowBriefing(true);
                        }}
                        className="h-[40px] px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0B2342] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Review Vouchers</span>
                      </button>
                      <button
                        type="button"
                        onClick={onClose}
                        className="h-[40px] px-5 rounded-xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-bold cursor-pointer"
                      >
                        Back to Assignments
                      </button>
                    </div>
                  </div>
                </div>
              ) : stage.kind === 'company' ? (
                <div className="relative flex-1 flex overflow-hidden">
                  <TallyCompanyCreationScreen
                    formState={companyForm}
                    activeField={guide?.highlightTarget}
                    highlightTarget={guide?.highlightTarget}
                    isStateListOpen={stateListOpen}
                    onToggleStateList={() => {
                      setStateListOpen((v) => !v);
                      setListSearch('');
                      setListHighlight(0);
                    }}
                    onTargetClick={() => {
                      if (guide?.highlightTarget === 'fyFrom') {
                        setCompanyForm((prev) => ({
                          ...prev,
                          fyFrom: assignment.company.fyStartDate,
                          booksFrom: assignment.company.fyStartDate,
                        }));
                      }
                    }}
                    onFieldChange={(key, value) => {
                      setValidationError(null);
                      setCompanyForm((prev) => ({ ...prev, [key]: value }));
                    }}
                  />
                  {stateListOpen && (
                    <TallyListOfStatesPanel
                      options={filteredStates}
                      highlightedIndex={listHighlight}
                      selectedValue={companyForm.state || 'Not Applicable'}
                      searchQuery={listSearch}
                      onSearchChange={(q) => {
                        setListSearch(q);
                        setListHighlight(0);
                      }}
                      onHighlightIndexChange={setListHighlight}
                      onSelect={(val) => {
                        activeModalList?.onSelect(val);
                      }}
                      onClose={() => setStateListOpen(false)}
                    />
                  )}
                </div>
              ) : showGateway ? (
                <TallyGatewayScreen
                  companyName={assignment.company.name}
                  showCompanyDropdown={false}
                  highlightTarget={guide?.highlightTarget}
                  allowUnguidedClicks
                  onSelectGatewayCreate={() => {
                    setShowGateway(false);
                    setShowMasterMenu(true);
                  }}
                  onSelectGatewayAlter={() => {
                    setShowGateway(false);
                    setShowAlterMenu(true);
                  }}
                  onSelectGatewayVouchers={() => setShowGateway(false)}
                />
              ) : showMasterMenu ? (
                <TallyMasterCreationScreen
                  companyName={assignment.company.name}
                  financialYear={assignment.company.financialYear}
                  highlightTarget={guide?.highlightTarget}
                  allowUnguidedClicks
                  onSelectLedger={() => setShowMasterMenu(false)}
                  onSelectUnit={() => setShowMasterMenu(false)}
                  onSelectStockGroup={() => setShowMasterMenu(false)}
                  onSelectGodown={() => setShowMasterMenu(false)}
                  onSelectStockItem={() => setShowMasterMenu(false)}
                />
              ) : showAlterMenu ? (
                <TallyMasterAlterationScreen
                  companyName={assignment.company.name}
                  financialYear={assignment.company.financialYear}
                  highlightTarget={guide?.highlightTarget}
                  onSelectMaster={() => setShowAlterMenu(false)}
                />
              ) : stage.kind === 'stock-group' ? (
                <TallyStockGroupCreationScreen
                  companyName={assignment.company.name}
                  financialYear={assignment.company.financialYear}
                  formState={sgForm}
                  groupOptions={['Primary']}
                  highlightTarget={guide?.highlightTarget}
                  openList={sgListOpen}
                  searchQuery={listSearch}
                  highlightedIndex={listHighlight}
                  onFieldChange={(key, value) => {
                    setValidationError(null);
                    setSgForm((prev) => ({ ...prev, [key]: value }));
                  }}
                  onFieldFocus={(field) => {
                    setActiveFieldKey(field);
                    setValidationError(null);
                  }}
                  onOpenList={() => {
                    setSgListOpen(true);
                    setListSearch('');
                    setListHighlight(0);
                  }}
                  onCloseList={() => setSgListOpen(false)}
                  onSearchChange={(q) => {
                    setListSearch(q);
                    setListHighlight(0);
                  }}
                  onHighlightIndexChange={setListHighlight}
                  onSelectGroup={(val) => {
                    activeModalList?.onSelect(val);
                  }}
                />
              ) : stage.kind === 'unit' ? (
                <TallyUnitCreationScreen
                  companyName={assignment.company.name}
                  financialYear={assignment.company.financialYear}
                  formState={unitForm}
                  simpleUnitOptions={assignment.units.map((u) => u.symbol)}
                  highlightTarget={guide?.highlightTarget}
                  openListKey={unitListKey}
                  searchQuery={listSearch}
                  highlightedIndex={listHighlight}
                  onFieldChange={(key, value) => {
                    setValidationError(null);
                    setUnitForm((prev) => ({ ...prev, [key]: value }));
                  }}
                  onFieldFocus={(field) => {
                    const keyMap: Record<string, string> = {
                      symbol: 'unitSymbol',
                      formalName: 'unitFormal',
                      decimalPlaces: 'unitDecimals',
                      firstUnit: 'unitFirst',
                      secondUnit: 'unitSecond',
                    };
                    setActiveFieldKey(keyMap[field] ?? field);
                    setValidationError(null);
                  }}
                  onOpenList={(key) => {
                    setUnitListKey(key);
                    setListSearch('');
                    setListHighlight(0);
                  }}
                  onCloseList={() => setUnitListKey(null)}
                  onSearchChange={(q) => {
                    setListSearch(q);
                    setListHighlight(0);
                  }}
                  onHighlightIndexChange={setListHighlight}
                  onSelectUnitOption={(key, value) => {
                    setUnitForm((prev) => ({ ...prev, [key]: value }));
                    setUnitListKey(null);
                    setListSearch('');
                    setListHighlight(0);
                    setValidationError(null);
                    advanceFieldFrom(key === 'firstUnit' ? 'unitFirst' : 'unitSecond');
                  }}
                />
              ) : stage.kind === 'godown' ? (
                <TallyGodownCreationScreen
                  companyName={assignment.company.name}
                  financialYear={assignment.company.financialYear}
                  formState={gdForm}
                  highlightTarget={guide?.highlightTarget}
                  onFieldChange={(key, value) => {
                    setValidationError(null);
                    setGdForm((prev) => ({ ...prev, [key]: value }));
                  }}
                />
              ) : stage.kind === 'stock-item' ? (
                <TallyStockItemCreationScreen
                  companyName={assignment.company.name}
                  financialYear={assignment.company.financialYear}
                  hasCategories={false}
                  formState={siForm}
                  groupOptions={['Primary', ...assignment.stockGroups.map((g) => g.name)]}
                  categoryOptions={['Not Applicable']}
                  unitOptions={assignment.units.map((u) => u.symbol)}
                  highlightTarget={guide?.highlightTarget}
                  openListKey={siOpenList}
                  searchQuery={listSearch}
                  highlightedIndex={listHighlight}
                  onFieldChange={(key, value) => {
                    setValidationError(null);
                    setSiForm((prev) => ({ ...prev, [key]: value }));
                  }}
                  onFieldFocus={(field) => {
                    setActiveFieldKey(field);
                    setValidationError(null);
                  }}
                  onOpenList={(key) => {
                    setSiOpenList(key);
                    setListSearch('');
                    setListHighlight(0);
                  }}
                  onCloseList={() => setSiOpenList(null)}
                  onSearchChange={(q) => {
                    setListSearch(q);
                    setListHighlight(0);
                  }}
                  onHighlightIndexChange={setListHighlight}
                  onSelectListValue={(key, value) => {
                    const nextForm = { ...siForm, [key]: value };
                    setSiForm(nextForm);
                    setSiOpenList(null);
                    setListSearch('');
                    setListHighlight(0);
                    const fieldKey =
                      key === 'underGroup' ? 'siUnder' : key === 'category' ? 'siCategory' : 'siUnit';
                    const err = validateOrderField(fieldKey, {
                      ...walkthroughInput,
                      siForm: nextForm,
                    });
                    if (err) {
                      setValidationError(err);
                      lastAutoOpenedFieldRef.current = null;
                    } else {
                      advanceFieldFrom(fieldKey);
                    }
                  }}
                />
              ) : stage.kind === 'voucher-type' && currentVt ? (
                <TallyVoucherTypeAlterScreen
                  voucherTypeName={currentVt.name}
                  draft={vtDraft}
                  showSecondary={showVtSecondary}
                  highlightTarget={guide?.highlightTarget}
                  onToggleSecondary={setShowVtSecondary}
                  onChange={(patch) => {
                    setValidationError(null);
                    setVtDraft((prev) => ({ ...prev, ...patch }));
                  }}
                  onAccept={handleAccept}
                  error={validationError}
                />
              ) : stage.kind === 'ledger' ? (
                <div className="relative flex-1 flex overflow-hidden">
                  <TallyLedgerCreationScreen
                    mode="standard"
                    formState={ledgerForm}
                    activeField={guide?.highlightTarget}
                    highlightTarget={guide?.highlightTarget}
                    openListKey={ledgerListOpen ? 'ledgerUnder' : null}
                    parentPrimaryGroup={ledgerForm.ledgerUnder}
                    fyStartDate={assignment.company.fyStartDate}
                    companyState={assignment.company.state}
                    openingBalanceTotals={{ dr: openingTotals.drTotal, cr: openingTotals.crTotal }}
                    editableOpeningBalance
                    onFieldChange={(key, val) => {
                      setValidationError(null);
                      setLedgerForm((prev) => ({ ...prev, [key]: val }));
                    }}
                    onToggleList={() => {
                      setLedgerListOpen(true);
                      setListSearch('');
                      setListHighlight(0);
                    }}
                  />
                  {ledgerListOpen && (
                    <TallyRightListPanel
                      title="List of Groups"
                      options={filteredPrimaryGroups}
                      highlightedIndex={listHighlight}
                      selectedValue={ledgerForm.ledgerUnder ?? ''}
                      searchQuery={listSearch}
                      onSearchChange={(q) => {
                        setListSearch(q);
                        setListHighlight(0);
                      }}
                      onHighlightIndexChange={setListHighlight}
                      onSelect={(val) => {
                        activeModalList?.onSelect(val);
                      }}
                      onClose={() => setLedgerListOpen(false)}
                    />
                  )}
                </div>
              ) : stage.kind === 'voucher' && currentVoucher ? (
                isItemInvoiceOrderTx(vchType) ? (
                  <TallyItemInvoiceScreen
                    voucherType={vchType as VoucherKind}
                    voucherNo={autoVoucherNo}
                    invoiceRef={invRef}
                    date={vchDate}
                    partyLedger={invParty}
                    accountingLedger={invAcctLedger}
                    lines={invLines}
                    narration={vchNarration}
                    partyOptions={partyOptions}
                    accountingLedgerOptions={accountingLedgerOptions}
                    stockItems={assignment.stockItems}
                    hasGodowns
                    godownOptions={assignment.godowns.map((g) => g.name)}
                    stockBalances={stockMapsForInvoice.byItem}
                    godownBalances={stockMapsForInvoice.byItemGodown}
                    highlightTarget={guide?.highlightTarget}
                    autoOpenTarget={
                      !showBriefing && !showGateway && !showOtherVouchersPopup
                        ? activeFieldKey
                        : null
                    }
                    onAllocModalChange={setAllocRowIndex}
                    onFieldPicked={(fieldKey, pickedValue) => {
                      const nextInput: OrderWalkthroughInput = {
                        ...walkthroughInput,
                        invParty: fieldKey === 'invParty' && pickedValue ? pickedValue : invParty,
                        invAcctLedger:
                          fieldKey === 'invAcct' && pickedValue ? pickedValue : invAcctLedger,
                      };
                      const err = validateOrderField(fieldKey, nextInput);
                      if (err) {
                        setValidationError(err);
                      } else {
                        advanceFieldFrom(fieldKey);
                      }
                    }}
                    onAllocAccepted={(rowIdx) => {
                      advanceFieldFrom(`invItem-${rowIdx}`);
                    }}
                    onInvoiceRefChange={setInvRef}
                    onDateChange={(val) => {
                      setValidationError(null);
                      setVchDate(val);
                    }}
                    onPartyChange={(val) => {
                      setValidationError(null);
                      setInvParty(val);
                    }}
                    onAccountingLedgerChange={(val) => {
                      setValidationError(null);
                      setInvAcctLedger(val);
                    }}
                    onLinesChange={(next) => {
                      setValidationError(null);
                      setInvLines(next);
                    }}
                    onNarrationChange={setVchNarration}
                  />
                ) : isAccountingOrderTx(vchType) ? (
                  <div className="relative flex-1 flex flex-col overflow-hidden">
                    <div className="relative flex-1 flex overflow-hidden">
                      <TallyAccountingVoucherScreen
                        voucherType={vchType as VoucherKind}
                        voucherNo={autoVoucherNo}
                        dateValue={vchDate}
                        lines={acctLines}
                        narration={vchNarration}
                        highlightTarget={guide?.highlightTarget}
                        openListTarget={acctListLineId}
                        onDateClick={() => setVchDate(currentVoucher.date)}
                        onLedgerClick={(lineId) => {
                          setAcctListLineId(lineId);
                          setListSearch('');
                          setListHighlight(0);
                        }}
                        onSideToggle={(lineId) => {
                          setAcctLines((prev) =>
                            prev.map((l) =>
                              l.id === lineId ? { ...l, side: l.side === 'Dr' ? 'Cr' : 'Dr' } : l,
                            ),
                          );
                        }}
                        onAmountChange={(lineId, val) => {
                          setValidationError(null);
                          setAcctLines((prev) =>
                            prev.map((l) => (l.id === lineId ? { ...l, amount: val } : l)),
                          );
                        }}
                        onNarrationChange={setVchNarration}
                        onNarrationEnter={handleAccept}
                      />
                      {acctListLineId && (
                        <TallyRightListPanel
                          title="List of Ledger Accounts"
                          options={filteredLedgerNames}
                          highlightedIndex={listHighlight}
                          selectedValue={acctLines.find((l) => l.id === acctListLineId)?.ledger ?? ''}
                          searchQuery={listSearch}
                          onSearchChange={(q) => {
                            setListSearch(q);
                            setListHighlight(0);
                          }}
                          onHighlightIndexChange={setListHighlight}
                          onSelect={(val) => {
                            activeModalList?.onSelect(val);
                          }}
                          onClose={() => setAcctListLineId(null)}
                        />
                      )}
                    </div>
                    {/* Compact Bank/Cheque bar matching TallyPrime Bank Allocations */}
                    <div className="h-[26px] shrink-0 bg-[#eef5fb] border-t border-[#bfd6e8] px-3 flex items-center gap-3 text-[10.5px] tally-stage-font">
                      <span className="font-semibold text-[#1d5b91]">Bank Allocation</span>
                      <label htmlFor="ord-cheque-no" className="text-[#334155]">Cheque No.:</label>
                      <input
                        id="ord-cheque-no"
                        type="text"
                        value={chequeNo}
                        placeholder={currentVoucher.instrumentNo ? 'Enter Cheque No.' : ''}
                        onChange={(e) => {
                          setValidationError(null);
                          setChequeNo(e.target.value);
                        }}
                        className="w-[120px] h-[19px] px-1.5 bg-white border border-[#9fc4de] text-[10.5px] font-bold tabular-nums outline-none focus:bg-[#fdf2c6] focus:border-[#2c649c]"
                      />
                      {currentVoucher.billRef && (
                        <span className="text-[#475569]">
                          Bill Ref: <strong className="text-[#111827]">{currentVoucher.billRefType ?? 'Agst Ref'} · {currentVoucher.billRef}</strong>
                        </span>
                      )}
                    </div>
                  </div>
                ) : vchType === 'Stock Journal' ? (
                  <TallyStockJournalScreen
                    key={currentVoucher.id}
                    voucherNo={autoVoucherNo}
                    draft={ordDraft}
                    itemOptions={assignment.stockItems.map((i) => i.name)}
                    godownOptions={assignment.godowns.map((g) => g.name)}
                    stockBalances={stockMapsForInvoice.byItem}
                    godownBalances={stockMapsForInvoice.byItemGodown}
                    highlightTarget={guide?.highlightTarget}
                    autoOpenTarget={
                      !showBriefing && !showGateway && !showOtherVouchersPopup
                        ? activeFieldKey
                        : null
                    }
                    onFieldPicked={(fieldKey) => {
                      setValidationError(null);
                      advanceFieldFrom(fieldKey);
                    }}
                    onChange={(patch) => {
                      setValidationError(null);
                      setOrdDraft((prev) => ({ ...prev, ...patch }));
                    }}
                    onAccept={handleAccept}
                    error={validationError}
                  />
                ) : vchType === 'Physical Stock' ? (
                  <TallyPhysicalStockScreen
                    key={currentVoucher.id}
                    voucherNo={autoVoucherNo}
                    draft={ordDraft}
                    itemOptions={assignment.stockItems.map((i) => i.name)}
                    godownOptions={assignment.godowns.map((g) => g.name)}
                    bookStock={godownStock}
                    highlightTarget={guide?.highlightTarget}
                    autoOpenTarget={
                      !showBriefing && !showGateway && !showOtherVouchersPopup
                        ? activeFieldKey
                        : null
                    }
                    onFieldPicked={(fieldKey) => {
                      setValidationError(null);
                      advanceFieldFrom(fieldKey);
                    }}
                    onChange={(patch) => {
                      setValidationError(null);
                      setOrdDraft((prev) => ({ ...prev, ...patch }));
                    }}
                    onAccept={handleAccept}
                    error={validationError}
                  />
                ) : (
                  <TallyOrderEntryScreen
                    key={`${currentVoucher.id}-${vchType}`}
                    voucherType={vchType}
                    voucherNo={autoVoucherNo}
                    draft={ordDraft}
                    partyOptions={partyOptions}
                    accountingLedgerOptions={accountingLedgerOptions}
                    additionalLedgerOptions={ledgerNames.filter(
                      (n) => !partyOptions.includes(n) && !accountingLedgerOptions.includes(n),
                    )}
                    ledgerBalances={orderLedgerBalances}
                    partyTurnovers={orderPartyTurnovers}
                    itemOptions={assignment.stockItems.map((i) => i.name)}
                    godownOptions={assignment.godowns.map((g) => g.name)}
                    stockBalances={stockMapsForInvoice.byItem}
                    godownBalances={stockMapsForInvoice.byItemGodown}
                    orderSuggestions={[
                      ...trackingSnapshot.pendingPurchaseOrders,
                      ...trackingSnapshot.pendingSalesOrders,
                    ]}
                    savedOrders={savedOrders}
                    trackingSuggestions={[
                      ...trackingSnapshot.openReceiptNotes,
                      ...trackingSnapshot.openDeliveryNotes,
                    ]}
                    savedTrackingNumbers={savedTrackingNumbers}
                    partyAddresses={partyAddresses}
                    highlightTarget={
                      activeFieldKey === 'ordOrderNo' ? 'ordOrderNo' : guide?.highlightTarget
                    }
                    autoOpenTarget={
                      !showBriefing && !showGateway && !showOtherVouchersPopup && !poSubModal
                        ? activeFieldKey
                        : null
                    }
                    companyState={assignment.company.state}
                    companyCountry={assignment.company.country}
                    onSubModalChange={setPoSubModal}
                    onFieldPicked={(fieldKey, pickedValue) => {
                      const nextDraft =
                        fieldKey === 'ordParty' && pickedValue !== undefined
                          ? { ...ordDraft, partyLedger: pickedValue }
                          : fieldKey === 'ordAcct' && pickedValue !== undefined
                            ? { ...ordDraft, accountingLedger: pickedValue }
                            : ordDraft;
                      const err = validateOrderField(fieldKey, {
                        ...walkthroughInput,
                        ordDraft: nextDraft,
                      });
                      if (err) {
                        setValidationError(err);
                        return;
                      }
                      setValidationError(null);
                      // If Delivery Note / Receipt Note auto-filled ledger + items from an Order No., jump straight to Accept
                      if (
                        fieldKey === 'ordParty' &&
                        (vchType === 'Delivery Note' || vchType === 'Receipt Note') &&
                        ordDraft.orderNo &&
                        ordDraft.accountingLedger &&
                        ordDraft.items[0]?.itemName
                      ) {
                        setActiveFieldKey('accept');
                        return;
                      }
                      advanceFieldFrom(fieldKey);
                    }}
                    onChange={(patch) => {
                      setValidationError(null);
                      setOrdDraft((prev) => ({ ...prev, ...patch }));
                    }}
                    onAccept={handleAccept}
                    error={validationError}
                  />
                )
              ) : null}

              {/* Authentic F10: Other Vouchers Popup */}
              {showOtherVouchersPopup && stage.kind === 'voucher' && !showGateway && !showBriefing && (
                <TallyChangeVoucherTypePopup
                  currentType={vchType}
                  highlightedType={f10HighlightType}
                  onHighlightType={setF10HighlightType}
                  onSelect={(nextType) => {
                    setValidationError(null);
                    setVchType(nextType);
                    setOrdDraft((prev) => ({ ...prev, voucherType: nextType }));
                    if (
                      currentVoucher &&
                      nextType === currentVoucher.voucherType &&
                      (activeFieldKey === 'vchTypeBadge' ||
                        activeFieldKey === 'invTypeBadge' ||
                        activeFieldKey === 'ordTypeBadge')
                    ) {
                      advanceFieldFrom(activeFieldKey);
                    }
                  }}
                  onClose={() => setShowOtherVouchersPopup(false)}
                />
              )}

              {/* Authentic TallyPrime Right Function Bar (always matches InventoryLabModal) */}
              {stage.kind !== 'complete' && !showBriefing && (
                <TallyRightBar
                  screenType={screenTypeForChrome}
                  activeVoucherKey={
                    stage.kind === 'voucher' && !showGateway
                      ? shortcutForVoucherType(vchType)
                      : undefined
                  }
                  highlightTarget={guide?.highlightTarget}
                  onTriggerShortcut={handleVoucherShortcut}
                />
              )}

              {/* Same Light Briefing Card overlay used in InventoryLabModal */}
              {showBriefing && stage.kind !== 'complete' && (
                <>
                  {stage.kind === 'company' && (
                    <OrderVouchersBriefingCard
                      mode="company"
                      company={assignment.company}
                      code={assignment.code}
                      title={assignment.title}
                      scenario={assignment.scenario}
                      onContinue={() => setShowBriefing(false)}
                    />
                  )}
                  {stage.kind === 'stock-group' && (
                    <OrderVouchersBriefingCard
                      mode="stock-group"
                      stockGroup={assignment.stockGroups[stage.index]}
                      index={stage.index}
                      total={assignment.stockGroups.length}
                      code={assignment.code}
                      onContinue={() => setShowBriefing(false)}
                    />
                  )}
                  {stage.kind === 'unit' && (
                    <OrderVouchersBriefingCard
                      mode="unit"
                      unit={assignment.units[stage.index]}
                      index={stage.index}
                      total={assignment.units.length}
                      code={assignment.code}
                      onContinue={() => setShowBriefing(false)}
                    />
                  )}
                  {stage.kind === 'godown' && (
                    <OrderVouchersBriefingCard
                      mode="godown"
                      godown={assignment.godowns[stage.index]}
                      index={stage.index}
                      total={assignment.godowns.length}
                      code={assignment.code}
                      onContinue={() => setShowBriefing(false)}
                    />
                  )}
                  {stage.kind === 'stock-item' && (
                    <OrderVouchersBriefingCard
                      mode="stock-item"
                      stockItem={assignment.stockItems[stage.index]}
                      index={stage.index}
                      total={assignment.stockItems.length}
                      code={assignment.code}
                      onContinue={() => setShowBriefing(false)}
                    />
                  )}
                  {stage.kind === 'voucher-type' && (
                    <OrderVouchersBriefingCard
                      mode="voucher-type"
                      vt={assignment.voucherTypes[stage.index]}
                      index={stage.index}
                      total={assignment.voucherTypes.length}
                      code={assignment.code}
                      onContinue={() => setShowBriefing(false)}
                    />
                  )}
                  {stage.kind === 'ledger' && (
                    <OrderVouchersBriefingCard
                      mode="ledger"
                      ledger={assignment.ledgers[stage.index]}
                      index={stage.index}
                      total={assignment.ledgers.length}
                      code={assignment.code}
                      onContinue={() => setShowBriefing(false)}
                    />
                  )}
                  {stage.kind === 'voucher' && (
                    <OrderVouchersBriefingCard
                      mode="voucher"
                      tx={assignment.transactions[stage.index]}
                      totalTransactions={assignment.transactions.length}
                      code={assignment.code}
                      onContinue={() => setShowBriefing(false)}
                    />
                  )}
                </>
              )}
            </div>

            {/* Authentic TallyPrime Bottom Bar (Q: Quit | A: Accept | D: Delete | X: Cancel Vch) */}
            {stage.kind !== 'complete' && (
              <TallyBottomBar
                quitOnly={showGateway}
                showDelete={stage.kind === 'voucher' && !showGateway}
                showCancel={stage.kind === 'voucher' && !showGateway}
                highlightTarget={guide?.highlightTarget}
                onAccept={handleAccept}
                onQuit={() => {
                  if (showVtSecondary) {
                    setShowVtSecondary(false);
                  } else if (!showBriefing && isMasterCreateStage(stage.kind) && !showMasterMenu) {
                    setShowMasterMenu(true);
                  } else if (!showBriefing && stage.kind === 'voucher-type' && !showAlterMenu) {
                    setShowAlterMenu(true);
                  } else if (!showBriefing && !showGateway && stage.kind !== 'company') {
                    setShowGateway(true);
                  } else {
                    onClose();
                  }
                }}
              />
            )}

            {/* Live Floating Peach Instruction Card + Curved Blue Arrow */}
            {!showBriefing && stage.kind !== 'complete' && !poSubModal && guide && (
              <WalkthroughOverlay
                step={
                  activeFieldKey === 'ordOrderNo'
                    ? {
                        ...guide.step,
                        title: 'Order no.',
                        instruction: `Confirm Order no. (${ordDraft.orderNo || autoVoucherNo}) and press Enter to select ${vchType === 'Sales Order' ? 'Sales ledger' : 'Purchase ledger'}.`,
                        shortcut: 'Enter',
                      }
                    : guide.step
                }
                stepIndex={Math.max(0, stagePos)}
                totalSteps={stageList.length}
                stepLabel={guide.stepLabel}
                highlightTarget={
                  activeFieldKey === 'ordOrderNo' ? 'ordOrderNo' : guide.highlightTarget
                }
                stageRef={stageRef}
                validationError={validationError}
                popupStateKey={popupStateKey}
                hintVisible={hintVisible}
                onToggleHint={() => setHintVisible((v) => !v)}
                noteText={guide.noteText}
              />
            )}
          </div>
        </main>

        {/* Toggleable Live Stock Summary & Orders Drawer (matches InventoryLabModal) */}
        {showStockDrawer && (
          <aside className="w-[290px] shrink-0 bg-white border-l border-slate-200 flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-[#0B2342]">Live Stock &amp; Orders</h3>
                <p className="text-[11px] text-[#64748B]">Updated from saved vouchers</p>
              </div>
              <button
                type="button"
                onClick={() => setShowStockDrawer(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
              {assignment.stockItems.map((item) => {
                const rows = godownStock.filter((g) => g.itemName === item.name);
                const total = rows.reduce((sum, r) => sum + r.quantity, 0);
                return (
                  <div key={item.id} className="px-4 py-3 space-y-1">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-bold text-[#1C1C1E]">{item.name}</span>
                      <span className="font-mono font-bold tabular-nums text-[#0B2342]">
                        {total} {item.unit}
                      </span>
                    </div>
                    <div className="pt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[10.5px] font-mono tabular-nums text-[#334155]">
                      {assignment.godowns.map((gd) => {
                        const qty = rows.find((r) => r.godown === gd.name)?.quantity ?? 0;
                        return (
                          <span key={gd.id}>
                            {gd.name}: {qty}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              <div className="px-4 py-3 bg-slate-50">
                <div className="text-[11px] font-bold text-[#0B2342] mb-1.5">
                  Opening Balances (Balanced)
                </div>
                <div className="text-[11px] font-mono tabular-nums text-[#334155] flex justify-between">
                  <span>Dr: ₹{formatInr(openingTotals.drTotal)}</span>
                  <span>Cr: ₹{formatInr(openingTotals.crTotal)}</span>
                </div>
              </div>

              {(trackingSnapshot.pendingPurchaseOrders.length > 0 ||
                trackingSnapshot.pendingSalesOrders.length > 0 ||
                trackingSnapshot.billBalances.length > 0) && (
                <div className="px-4 py-3 space-y-2">
                  {(trackingSnapshot.pendingPurchaseOrders.length > 0 ||
                    trackingSnapshot.pendingSalesOrders.length > 0) && (
                    <div>
                      <div className="text-[11px] font-bold text-[#0B2342] mb-1">
                        Pending Orders
                      </div>
                      <div className="flex flex-wrap gap-1.5 text-[11px] font-mono text-[#334155]">
                        {[
                          ...trackingSnapshot.pendingPurchaseOrders,
                          ...trackingSnapshot.pendingSalesOrders,
                        ].map((ordNo) => (
                          <span key={ordNo}>{ordNo}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {trackingSnapshot.billBalances.length > 0 && (
                    <div>
                      <div className="text-[11px] font-bold text-[#0B2342] mb-1">
                        Bill Balances
                      </div>
                      <div className="space-y-0.5 text-[11px] text-[#334155]">
                        {trackingSnapshot.billBalances.map((bill) => (
                          <div key={bill.billRef} className="flex justify-between gap-2">
                            <span className="truncate">{bill.billRef} · {bill.party}</span>
                            <span className="font-mono tabular-nums shrink-0">
                              ₹{formatInr(bill.pending)} {bill.side}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="px-4 py-3 bg-slate-50">
                <div className="text-[11px] font-bold text-[#0B2342] mb-1.5">
                  Vouchers ({stats.vchDone}/{stats.vchTotal})
                </div>
                <div className="space-y-1">
                  {assignment.transactions.map((tx) => {
                    const done = Boolean(savedMap[tx.id]);
                    return (
                      <button
                        key={tx.id}
                        type="button"
                        onClick={() => {
                          setStage({ kind: 'voucher', index: tx.order - 1 });
                          setShowBriefing(true);
                        }}
                        className="w-full text-left flex items-center justify-between gap-2 text-[11px] py-0.5 hover:text-[#0969E8] cursor-pointer"
                      >
                        <span className="truncate">
                          {done ? '✓ ' : '· '}
                          {tx.order}. {tx.voucherType} ({tx.date.slice(0, 5)})
                        </span>
                        {tx.invoiceTotal !== undefined && (
                          <span className="font-mono tabular-nums text-[#64748B] shrink-0">
                            ₹{formatInr(tx.invoiceTotal)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
