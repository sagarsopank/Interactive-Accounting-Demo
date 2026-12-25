import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Maximize2,
  Minimize2,
  RotateCcw,
} from 'lucide-react';
import {
  TALLY_PRIMARY_GROUPS,
  type AssignmentKind,
  type AssignmentProgressState,
  type BillRefMode,
  type CostAllocationEntry,
  type CostCenterAssignment,
  type GroupAssignment,
  type LedgerAssignment,
  type SavedCostAllocation,
  type SavedVoucherRecord,
  type VoucherCaseAssignment,
  type VoucherKind,
} from '../../types/assignments';
import type { DemoStep, ScreenType } from '../../types/demo';
import { SESSION_FIVE_ASSIGNMENTS } from '../../data/sessionFiveAssignmentData';
import { SESSION_SIX_ASSIGNMENTS } from '../../data/sessionSixAssignmentData';
import { SESSION_SEVEN_EXAMPLES } from '../../data/sessionSevenExamplesData';
import { COST_CENTER_ASSIGNMENTS } from '../../data/costCenterAssignmentData';
import {
  formatInr,
  getAllPendingBillsForCase,
  getCostCenterAssignmentStats,
  getGroupAssignmentStats,
  getLedgerAssignmentStats,
  getVoucherCaseStats,
  normalizeDateToken,
  normalizeLabel,
  parseInrAmount,
  validateCostCategoryEntry,
  validateCostCentreEntry,
  validateGroupEntry,
  validateLedgerEntry,
  validateVoucherEntry,
} from '../../utils/assignmentsEngine';
import {
  buildTransactionLedgerPlan,
  buildVoucherCompanyParticulars,
  buildVoucherHintText,
  extractStateFromAddress,
  getCostCenterGatewayTarget,
  getFirstUnfinishedCostCategoryIndex,
  getFirstUnfinishedCostCenterLedgerIndex,
  getFirstUnfinishedCostCenterVoucherIndex,
  getFirstUnfinishedCostCentreIndex,
  getFirstUnfinishedGroupIndex,
  getFirstUnfinishedLedgerIndex,
  getFirstUnfinishedTxLedgerStepIndex,
  getFirstUnfinishedVoucherIndex,
  getInitialAssignmentPhase,
  getInitialCostCenterPhase,
  getInitialVoucherCasePhase,
  getLedgerOptionsForCase,
  getLedgerOptionsForCostCenterAssignment,
  getParentPrimaryGroupMap,
  getSubGroupOptionsForLedgerAssignment,
  getVoucherGatewayTarget,
  getVoucherLedgerCreationStats,
  isVoucherTypeAccepted,
  voucherKindToShortcut,
  voucherShortcutToKind,
  type AssignmentPhase,
} from '../../utils/assignmentWalkthrough';
import {
  applyListSearchChange,
  filterByPrefix,
  filterListOptions,
  getInitialHighlightIndex,
  isPrintableSearchKey,
  moveHighlightIndex,
  resolveHighlightedOption,
  resolveTopKeyboardLayer,
  STATE_LIST_OPTIONS,
} from '../../utils/tallyListHelpers';
import { TallyBottomBar, TallyRightBar, TallyTopBar } from '../tally/TallyChrome';
import { TallyCompanyCreationScreen } from '../tally/TallyCompanyCreationScreen';
import {
  TallySelectCompanyScreen,
  type SelectCompanyOption,
} from '../tally/TallySelectCompanyScreen';
import { TallyGatewayScreen } from '../tally/TallyGatewayScreen';
import {
  TallyGroupCreationScreen,
  TallyLedgerCreationScreen,
  TallyMasterCreationScreen,
} from '../tally/TallyMastersScreens';
import {
  TallyCostAllocationsModal,
  TallyCostCategoryCreationScreen,
  TallyCostCentreCreationScreen,
} from '../tally/TallyCostCenterScreens';
import {
  TallyAccountingVoucherScreen,
  type TallyBillMethod,
  type TallyVoucherLine,
} from '../tally/TallyAccountingVoucherScreen';
import { TallyBillWiseModal } from '../tally/TallyBillWiseModal';
import { TallyListOfStatesPanel } from '../tally/TallyListOfStatesPanel';
import { TallyRightListPanel } from '../tally/TallyRightListPanel';
import { WalkthroughOverlay } from '../WalkthroughOverlay';
import { TallyStepBriefingCard } from './TallyStepBriefingCard';

type BriefingKind =
  | 'none'
  | 'company'
  | 'tx-ledger'
  | 'tx-voucher'
  | 'cc-ledger'
  | 'cc-category'
  | 'cc-centre'
  | 'cc-voucher';

interface AssignmentLabModalProps {
  kind: AssignmentKind;
  assignmentId: string;
  progress: AssignmentProgressState;
  onUpdateProgress: (updater: (prev: AssignmentProgressState) => AssignmentProgressState) => void;
  onSelectAssignment?: (kind: AssignmentKind, nextId: string) => void;
  onClose: () => void;
}

const OTHER_VOUCHER_OPTIONS: Array<{
  kind: VoucherKind;
  shortcut: string;
  category: string;
}> = [
  { kind: 'Contra', shortcut: 'F4', category: 'Accounting Vouchers' },
  { kind: 'Payment', shortcut: 'F5', category: 'Accounting Vouchers' },
  { kind: 'Receipt', shortcut: 'F6', category: 'Accounting Vouchers' },
  { kind: 'Journal', shortcut: 'F7', category: 'Accounting Vouchers' },
  { kind: 'Sales', shortcut: 'F8', category: 'Accounting Vouchers' },
  { kind: 'Purchase', shortcut: 'F9', category: 'Accounting Vouchers' },
  { kind: 'Debit Note', shortcut: 'Alt+F5', category: 'Accounting Vouchers' },
  { kind: 'Credit Note', shortcut: 'Alt+F6', category: 'Accounting Vouchers' },
];

const PRIMARY_GROUP_LIST_OPTIONS: readonly string[] = [
  'Primary',
  ...TALLY_PRIMARY_GROUPS,
];

function makeInitialVoucherLines(defaultDr = true): TallyVoucherLine[] {
  return [{ id: 'l1', side: defaultDr ? 'Dr' : 'Cr', ledger: '', amount: '' }];
}

function getNextAssignment(
  kind: AssignmentKind,
  currentId: string,
): { id: string; title: string } | null {
  if (kind === 'groups') {
    const idx = SESSION_FIVE_ASSIGNMENTS.findIndex((a) => a.id === currentId);
    const next = SESSION_FIVE_ASSIGNMENTS[idx + 1];
    return next ? { id: next.id, title: next.title } : null;
  }
  if (kind === 'ledgers') {
    const idx = SESSION_SIX_ASSIGNMENTS.findIndex((a) => a.id === currentId);
    const next = SESSION_SIX_ASSIGNMENTS[idx + 1];
    return next ? { id: next.id, title: next.title } : null;
  }
  if (kind === 'cost-centers') {
    const idx = COST_CENTER_ASSIGNMENTS.findIndex((c) => c.id === currentId);
    const next = COST_CENTER_ASSIGNMENTS[idx + 1];
    return next ? { id: next.id, title: next.title } : null;
  }
  const idx = SESSION_SEVEN_EXAMPLES.findIndex((c) => c.id === currentId);
  const next = SESSION_SEVEN_EXAMPLES[idx + 1];
  return next ? { id: next.id, title: `${next.companyName} — ${next.title}` } : null;
}

export const AssignmentLabModal: React.FC<AssignmentLabModalProps> = ({
  kind,
  assignmentId,
  progress,
  onUpdateProgress,
  onSelectAssignment,
  onClose,
}) => {
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const lineSeqRef = useRef(3);

  const groupAssignment: GroupAssignment | null = useMemo(
    () =>
      kind === 'groups'
        ? SESSION_FIVE_ASSIGNMENTS.find((a) => a.id === assignmentId) ?? null
        : null,
    [kind, assignmentId],
  );
  const ledgerAssignment: LedgerAssignment | null = useMemo(
    () =>
      kind === 'ledgers'
        ? SESSION_SIX_ASSIGNMENTS.find((a) => a.id === assignmentId) ?? null
        : null,
    [kind, assignmentId],
  );
  const voucherCase: VoucherCaseAssignment | null = useMemo(
    () =>
      kind === 'vouchers'
        ? SESSION_SEVEN_EXAMPLES.find((c) => c.id === assignmentId) ?? null
        : null,
    [kind, assignmentId],
  );
  const costCenterAssignment: CostCenterAssignment | null = useMemo(
    () =>
      kind === 'cost-centers'
        ? COST_CENTER_ASSIGNMENTS.find((c) => c.id === assignmentId) ?? null
        : null,
    [kind, assignmentId],
  );

  const voucherCompany = useMemo(
    () => (voucherCase ? buildVoucherCompanyParticulars(voucherCase) : null),
    [voucherCase],
  );
  const txLedgerPlan = useMemo(
    () => (voucherCase ? buildTransactionLedgerPlan(voucherCase) : []),
    [voucherCase],
  );
  const voucherLedgerStats = useMemo(
    () =>
      voucherCase
        ? getVoucherLedgerCreationStats(voucherCase, progress)
        : { companyDone: true, total: 0, completed: 0, allDone: true, firstUnfinishedIndex: 0 },
    [voucherCase, progress],
  );
  const voucherGatewayTarget: 'create' | 'vouchers' = useMemo(
    () => (voucherCase ? getVoucherGatewayTarget(voucherCase, progress) : 'vouchers'),
    [voucherCase, progress],
  );
  const ccGatewayTarget = useMemo(
    () =>
      costCenterAssignment
        ? getCostCenterGatewayTarget(costCenterAssignment, progress)
        : 'vouchers',
    [costCenterAssignment, progress],
  );

  const activeCompany =
    groupAssignment?.company ??
    ledgerAssignment?.company ??
    voucherCompany ??
    costCenterAssignment?.company ??
    null;
  const companySetupKey =
    groupAssignment?.id ??
    ledgerAssignment?.companyId ??
    voucherCase?.id ??
    costCenterAssignment?.id ??
    '';
  const isCompanyDone = companySetupKey
    ? Boolean(progress.companySetupsDone[companySetupKey])
    : true;
  const defaultCompanyState = useMemo(
    () => (activeCompany ? extractStateFromAddress(activeCompany.address) : 'Maharashtra'),
    [activeCompany],
  );

  const [phase, setPhase] = useState<AssignmentPhase>(() =>
    kind === 'vouchers' && voucherCase
      ? getInitialVoucherCasePhase(voucherCase, progress)
      : kind === 'cost-centers' && costCenterAssignment
        ? getInitialCostCenterPhase(costCenterAssignment, progress)
        : getInitialAssignmentPhase(kind, isCompanyDone),
  );
  const [briefingKind, setBriefingKind] = useState<BriefingKind>(() =>
    (kind === 'vouchers' &&
      voucherCase &&
      getInitialVoucherCasePhase(voucherCase, progress) === 'company-create') ||
    (kind === 'cost-centers' &&
      costCenterAssignment &&
      getInitialCostCenterPhase(costCenterAssignment, progress) === 'company-create')
      ? 'company'
      : 'none',
  );
  const [itemIndex, setItemIndex] = useState<number>(0);
  const [txLedgerStepIdx, setTxLedgerStepIdx] = useState<number>(() =>
    kind === 'vouchers' && voucherCase
      ? getFirstUnfinishedTxLedgerStepIndex(voucherCase, progress)
      : 0,
  );
  const [subLedgerIdx, setSubLedgerIdx] = useState<number>(0);
  const [companySubField, setCompanySubField] = useState<
    'companyName' | 'address' | 'state' | 'email' | 'fyFrom' | 'accept'
  >('companyName');
  const [masterSubStep, setMasterSubStep] = useState<'name' | 'under' | 'accept'>('name');
  const [completedModalOpen, setCompletedModalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [hintVisible, setHintVisible] = useState(false);
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const lastAutoOpenedRef = useRef<string | null>(null);

  // Company form state (shared shape with TallyCompanyCreationScreen)
  const [companyForm, setCompanyForm] = useState<Record<string, string>>({
    companyName: '',
    mailingName: '',
    address: '',
    state: 'Not Applicable',
    country: 'India',
    pincode: '',
    mobile: '',
    email: '',
    fyFrom: '1-Apr-26',
    booksFrom: '1-Apr-26',
  });

  // Group / Ledger form state
  const [masterForm, setMasterForm] = useState<Record<string, string>>({
    groupName: '',
    groupAlias: '',
    groupUnder: 'Capital Account',
    ledgerName: '',
    ledgerUnder: 'Capital Account',
    ledgerPan: '',
  });

  // Voucher form state
  const [voucherType, setVoucherType] = useState<VoucherKind>('Payment');
  const [voucherDate, setVoucherDate] = useState<string>('1-Apr-26');
  const [voucherLines, setVoucherLines] = useState<TallyVoucherLine[]>(() =>
    makeInitialVoucherLines(true),
  );
  const [narration, setNarration] = useState<string>('');
  const [billRefType, setBillRefType] = useState<TallyBillMethod>('New Ref');
  const [billRef, setBillRef] = useState<string>('');
  const [billConfirmed, setBillConfirmed] = useState(false);
  const [acceptConfirmOpen, setAcceptConfirmOpen] = useState(false);
  const [pendingBillLineId, setPendingBillLineId] = useState<string | null>(null);

  // Popups & right-docked lists
  const [stateListOpen, setStateListOpen] = useState(false);
  const [stateSearchQuery, setStateSearchQuery] = useState('');
  const [stateHighlightedIndex, setStateHighlightedIndex] = useState(0);

  const [rightListTarget, setRightListTarget] = useState<string | null>(null);
  const [rightListSearchQuery, setRightListSearchQuery] = useState('');
  const [rightListHighlightedIndex, setRightListHighlightedIndex] = useState(0);

  const [f10Open, setF10Open] = useState(false);
  const [f2ModalOpen, setF2ModalOpen] = useState(false);
  const [f2DraftDate, setF2DraftDate] = useState('');
  const [billModalOpen, setBillModalOpen] = useState(false);

  // Cost Center form & allocation state
  const [ccCategoryForm, setCcCategoryForm] = useState<{
    name: string;
    alias: string;
    allocateRevenue: 'Yes' | 'No';
    allocateNonRevenue: 'Yes' | 'No';
  }>({ name: '', alias: '', allocateRevenue: 'Yes', allocateNonRevenue: 'No' });
  const [ccCategorySubStep, setCcCategorySubStep] = useState<
    'ccCatName' | 'ccCatRev' | 'ccCatNonRev' | 'accept'
  >('ccCatName');
  const [ccCentreForm, setCcCentreForm] = useState<{
    category: string;
    name: string;
    alias: string;
    under: string;
  }>({ category: '', name: '', alias: '', under: 'Primary' });
  const [ccCentreSubStep, setCcCentreSubStep] = useState<
    'ccCtrCategory' | 'ccCtrName' | 'accept'
  >('ccCtrCategory');
  const [costAllocModalOpen, setCostAllocModalOpen] = useState(false);
  const [pendingCostAllocLineId, setPendingCostAllocLineId] = useState<string | null>(null);
  const [costAllocationsByLineId, setCostAllocationsByLineId] = useState<
    Record<string, CostAllocationEntry[]>
  >({});

  const [selectCompanySearchQuery, setSelectCompanySearchQuery] = useState('');
  const [selectCompanyHighlightedIndex, setSelectCompanyHighlightedIndex] = useState(0);

  const closeAllPopups = useCallback(() => {
    setStateListOpen(false);
    setStateSearchQuery('');
    setRightListTarget(null);
    setRightListSearchQuery('');
    setF10Open(false);
    setF2ModalOpen(false);
    setBillModalOpen(false);
    setCostAllocModalOpen(false);
    setAcceptConfirmOpen(false);
    setPendingBillLineId(null);
    setPendingCostAllocLineId(null);
  }, []);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setSavedToast(message);
    toastTimerRef.current = window.setTimeout(() => {
      setSavedToast(null);
      toastTimerRef.current = null;
    }, 1800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Initialize assignment state whenever kind/assignmentId switches
  useEffect(() => {
    closeAllPopups();
    setCompletedModalOpen(false);
    setValidationError(null);
    setHintVisible(false);
    setSavedToast(null);
    setCompanySubField('companyName');
    setMasterSubStep('name');

    if (kind === 'groups' && groupAssignment) {
      const stats = getGroupAssignmentStats(groupAssignment, progress);
      setPhase(getInitialAssignmentPhase('groups', stats.companyDone));
      setBriefingKind('none');
      setItemIndex(getFirstUnfinishedGroupIndex(groupAssignment, progress));
      setCompanyForm({
        companyName: '',
        mailingName: '',
        address: '',
        state: 'Not Applicable',
        country: 'India',
        pincode: '',
        mobile: '',
        email: '',
        fyFrom: groupAssignment.company.fyStartDate,
        booksFrom: groupAssignment.company.fyStartDate,
      });
      setMasterForm({
        groupName: '',
        groupAlias: '',
        groupUnder: 'Capital Account',
        ledgerName: '',
        ledgerUnder: 'Capital Account',
        ledgerPan: '',
      });
    } else if (kind === 'ledgers' && ledgerAssignment) {
      setPhase('select-company');
      setBriefingKind('none');
      setItemIndex(getFirstUnfinishedLedgerIndex(ledgerAssignment, progress));
      setSelectCompanySearchQuery('');
      const idx = SESSION_SIX_ASSIGNMENTS.findIndex((a) => a.id === ledgerAssignment.id);
      setSelectCompanyHighlightedIndex(idx >= 0 ? idx : 0);
      setMasterForm({
        groupName: '',
        groupAlias: '',
        groupUnder: 'Capital Account',
        ledgerName: '',
        ledgerUnder: ledgerAssignment.groups[0]?.subGroupName ?? 'Capital Account',
        ledgerPan: '',
      });
    } else if (kind === 'vouchers' && voucherCase) {
      const co = buildVoucherCompanyParticulars(voucherCase);
      const initPhase = getInitialVoucherCasePhase(voucherCase, progress);
      const nextTxLedgerIdx = getFirstUnfinishedTxLedgerStepIndex(voucherCase, progress);
      const nextIdx = getFirstUnfinishedVoucherIndex(voucherCase, progress);
      setPhase(initPhase);
      setBriefingKind(initPhase === 'company-create' ? 'company' : 'none');
      setTxLedgerStepIdx(nextTxLedgerIdx);
      setSubLedgerIdx(0);
      setItemIndex(nextIdx);
      setCompanyForm({
        companyName: '',
        mailingName: '',
        address: '',
        state: 'Not Applicable',
        country: 'India',
        pincode: '',
        mobile: '',
        email: '',
        fyFrom: co.fyStartDate,
        booksFrom: co.fyStartDate,
      });
      setMasterForm({
        groupName: '',
        groupAlias: '',
        groupUnder: 'Capital Account',
        ledgerName: '',
        ledgerUnder: 'Capital Account',
        ledgerPan: '',
      });
      setVoucherType('Payment');
      setVoucherDate(voucherCase.hasDates ? '01 Oct 2010' : '1-Apr-26');
      setVoucherLines(makeInitialVoucherLines(true));
      setNarration('');
      setBillRefType('New Ref');
      setBillRef('');
      setBillConfirmed(false);
      setAcceptConfirmOpen(false);
      setPendingBillLineId(null);
    } else if (kind === 'cost-centers' && costCenterAssignment) {
      const initPhase = getInitialCostCenterPhase(costCenterAssignment, progress);
      setPhase(initPhase);
      setBriefingKind(initPhase === 'company-create' ? 'company' : 'none');
      setItemIndex(0);
      setCompanyForm({
        companyName: '',
        mailingName: '',
        address: '',
        state: 'Not Applicable',
        country: 'India',
        pincode: '',
        mobile: '',
        email: '',
        fyFrom: costCenterAssignment.company.fyStartDate,
        booksFrom: costCenterAssignment.company.fyStartDate,
      });
      setMasterForm({
        groupName: '',
        groupAlias: '',
        groupUnder: 'Capital Account',
        ledgerName: '',
        ledgerUnder: 'Capital Account',
        ledgerPan: '',
      });
      setCcCategoryForm({ name: '', alias: '', allocateRevenue: 'Yes', allocateNonRevenue: 'No' });
      setCcCategorySubStep('ccCatName');
      setCcCentreForm({
        category: costCenterAssignment.costCategories[0]?.name ?? '',
        name: '',
        alias: '',
        under: 'Primary',
      });
      setCcCentreSubStep('ccCtrCategory');
      setVoucherType('Receipt');
      setVoucherDate(costCenterAssignment.transactions[0]?.date ?? costCenterAssignment.company.fyStartDate);
      setVoucherLines(makeInitialVoucherLines(false));
      setNarration('');
      setCostAllocationsByLineId({});
      setCostAllocModalOpen(false);
      setPendingCostAllocLineId(null);
      setAcceptConfirmOpen(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, assignmentId]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Current active item
  const currentTxLedgerItem =
    kind === 'vouchers' ? txLedgerPlan[txLedgerStepIdx] ?? null : null;
  const currentGroupTask = groupAssignment?.subGroups[itemIndex] ?? null;
  const currentLedgerTask =
    kind === 'ledgers'
      ? ledgerAssignment?.ledgers[itemIndex] ?? null
      : kind === 'vouchers'
        ? currentTxLedgerItem?.newLedgers[subLedgerIdx] ?? null
        : kind === 'cost-centers'
          ? costCenterAssignment?.ledgers[itemIndex] ?? null
          : null;
  const currentCostCategoryTask =
    kind === 'cost-centers' ? costCenterAssignment?.costCategories[itemIndex] ?? null : null;
  const currentCostCentreTask =
    kind === 'cost-centers' ? costCenterAssignment?.costCentres[itemIndex] ?? null : null;
  const currentVoucherTask =
    kind === 'cost-centers'
      ? costCenterAssignment?.transactions[itemIndex] ?? null
      : voucherCase?.transactions[itemIndex] ?? null;
  const currentCcVoucherTask =
    kind === 'cost-centers' ? costCenterAssignment?.transactions[itemIndex] ?? null : null;

  const openVoucherLedgerStep = useCallback(() => {
    if (kind === 'vouchers' && voucherCase) {
      const nextIdx = getFirstUnfinishedTxLedgerStepIndex(voucherCase, progress);
      setTxLedgerStepIdx(nextIdx);
      setSubLedgerIdx(0);
      setMasterForm((p) => ({ ...p, ledgerName: '', ledgerPan: '' }));
      setMasterSubStep('name');
      setPhase('ledger-create');
      setBriefingKind('tx-ledger');
      return;
    }
    if (kind === 'cost-centers' && costCenterAssignment) {
      const nextIdx = getFirstUnfinishedCostCenterLedgerIndex(costCenterAssignment, progress);
      setItemIndex(nextIdx);
      setMasterForm((p) => ({ ...p, ledgerName: '', ledgerUnder: 'Capital Account', ledgerPan: '' }));
      setMasterSubStep('name');
      setPhase('ledger-create');
      setBriefingKind('cc-ledger');
      return;
    }
    setPhase('ledger-create');
    setMasterSubStep('name');
  }, [costCenterAssignment, kind, progress, voucherCase]);

  const openCostCategoryStep = useCallback(() => {
    if (!costCenterAssignment) return;
    const nextIdx = getFirstUnfinishedCostCategoryIndex(costCenterAssignment, progress);
    setItemIndex(nextIdx);
    setCcCategoryForm({ name: '', alias: '', allocateRevenue: 'Yes', allocateNonRevenue: 'No' });
    setCcCategorySubStep('ccCatName');
    setPhase('cost-category-create');
    setBriefingKind('cc-category');
  }, [costCenterAssignment, progress]);

  const openCostCentreStep = useCallback(() => {
    if (!costCenterAssignment) return;
    const nextIdx = getFirstUnfinishedCostCentreIndex(costCenterAssignment, progress);
    setItemIndex(nextIdx);
    setCcCentreForm({
      category: '',
      name: '',
      alias: '',
      under: 'Primary',
    });
    setCcCentreSubStep('ccCtrCategory');
    setPhase('cost-centre-create');
    setBriefingKind('cc-centre');
  }, [costCenterAssignment, progress]);

  const openVoucherEntryStep = useCallback(() => {
    setPhase('voucher-entry');
    if (kind === 'vouchers' && voucherCase) {
      setBriefingKind('tx-voucher');
    } else if (kind === 'cost-centers' && costCenterAssignment) {
      const nextIdx = getFirstUnfinishedCostCenterVoucherIndex(costCenterAssignment, progress);
      const nextTx = costCenterAssignment.transactions[nextIdx];
      setItemIndex(nextIdx);
      setCostAllocationsByLineId({});
      setNarration('');
      if (nextTx) {
        setVoucherType(nextTx.voucherType);
        setVoucherDate(nextTx.date ?? costCenterAssignment.company.fyStartDate);
        setVoucherLines(makeInitialVoucherLines(nextTx.voucherType !== 'Receipt'));
      }
      setBriefingKind('cc-voucher');
    }
  }, [costCenterAssignment, kind, progress, voucherCase]);

  const handleContinueBriefing = useCallback(() => {
    if (
      briefingKind === 'company' ||
      briefingKind === 'tx-voucher' ||
      briefingKind === 'cc-ledger' ||
      briefingKind === 'cc-category' ||
      briefingKind === 'cc-centre' ||
      briefingKind === 'cc-voucher'
    ) {
      setBriefingKind('none');
      return;
    }
    if (briefingKind === 'tx-ledger' && voucherCase) {
      const doneMap = progress.ledgersDone[voucherCase.id] ?? {};
      const pendingIdx = currentTxLedgerItem
        ? currentTxLedgerItem.newLedgers.findIndex((l) => !doneMap[l.id])
        : -1;
      if (pendingIdx !== -1) {
        setSubLedgerIdx(pendingIdx);
        setMasterForm((p) => ({ ...p, ledgerName: '', ledgerPan: '' }));
        setMasterSubStep('name');
        setValidationError(null);
        setBriefingKind('none');
        return;
      }
      if (txLedgerStepIdx + 1 < txLedgerPlan.length) {
        setTxLedgerStepIdx((i) => i + 1);
        setSubLedgerIdx(0);
        return;
      }
      const nextUnfinished = txLedgerPlan.findIndex((item) =>
        item.newLedgers.some((l) => !doneMap[l.id]),
      );
      if (nextUnfinished !== -1) {
        setTxLedgerStepIdx(nextUnfinished);
        setSubLedgerIdx(0);
        return;
      }
      showToast(`All ${voucherLedgerStats.total} ledgers ready! Press V for Vouchers.`);
      setBriefingKind('none');
      setPhase('gateway');
    }
  }, [
    briefingKind,
    currentTxLedgerItem,
    progress.ledgersDone,
    showToast,
    txLedgerPlan,
    txLedgerStepIdx,
    voucherCase,
    voucherLedgerStats.total,
  ]);

  // Derived option lists
  const subGroupOptions = useMemo(
    () => (ledgerAssignment ? getSubGroupOptionsForLedgerAssignment(ledgerAssignment) : []),
    [ledgerAssignment],
  );
  const parentPrimaryMap = useMemo(
    () => (ledgerAssignment ? getParentPrimaryGroupMap(ledgerAssignment) : {}),
    [ledgerAssignment],
  );
  const caseLedgerOptions = useMemo(() => {
    if (kind === 'cost-centers' && costCenterAssignment) {
      return getLedgerOptionsForCostCenterAssignment(costCenterAssignment);
    }
    return voucherCase ? getLedgerOptionsForCase(voucherCase) : [];
  }, [costCenterAssignment, kind, voucherCase]);
  const ccCategoryOptions = useMemo(() => {
    if (!costCenterAssignment) return ['Primary Cost Category'];
    const names = costCenterAssignment.costCategories.map((c) => c.name);
    return Array.from(new Set(['Primary Cost Category', ...names])).sort((a, b) =>
      a.localeCompare(b),
    );
  }, [costCenterAssignment]);
  const ccCentresByCategory = useMemo(() => {
    const map: Record<string, string[]> = {};
    if (!costCenterAssignment) return map;
    for (const ctr of costCenterAssignment.costCentres) {
      if (!map[ctr.category]) map[ctr.category] = [];
      map[ctr.category].push(ctr.name);
    }
    return map;
  }, [costCenterAssignment]);
  const pendingBills = useMemo(() => {
    if (!voucherCase) return [];
    return getAllPendingBillsForCase(voucherCase, progress.vouchersDone[voucherCase.id] ?? {});
  }, [voucherCase, progress.vouchersDone]);

  const activeListOptions: readonly string[] = useMemo(() => {
    if (phase === 'group-create' && rightListTarget === 'groupUnder') {
      return PRIMARY_GROUP_LIST_OPTIONS;
    }
    if (phase === 'ledger-create' && rightListTarget === 'ledgerUnder') {
      return kind === 'vouchers' || kind === 'cost-centers' ? TALLY_PRIMARY_GROUPS : subGroupOptions;
    }
    if (phase === 'cost-centre-create' && rightListTarget === 'ccCtrCategory') {
      return ccCategoryOptions;
    }
    if (phase === 'voucher-entry' && rightListTarget) {
      return caseLedgerOptions;
    }
    return [];
  }, [caseLedgerOptions, ccCategoryOptions, kind, phase, rightListTarget, subGroupOptions]);

  const rightListSearchMode =
    phase === 'voucher-entry' ||
    phase === 'cost-centre-create' ||
    ((kind === 'vouchers' || kind === 'cost-centers') && phase === 'ledger-create')
      ? 'smart'
      : 'prefix';
  const filteredStates = useMemo(
    () => filterByPrefix(STATE_LIST_OPTIONS, stateSearchQuery),
    [stateSearchQuery],
  );
  const filteredRightList = useMemo(
    () => filterListOptions(activeListOptions, rightListSearchQuery, rightListSearchMode),
    [activeListOptions, rightListSearchMode, rightListSearchQuery],
  );

  const selectCompanyOptions: SelectCompanyOption[] = useMemo(
    () =>
      SESSION_SIX_ASSIGNMENTS.map((a, idx) => ({
        id: a.id,
        number: String(10001 + idx),
        name: a.company.name,
        period: `1-Apr-${a.company.financialYear.slice(2, 4)} to 31-Mar-${a.company.financialYear.slice(5, 7)}`,
        subGroupCount: a.groups.length,
      })),
    [],
  );

  const filteredSelectCompanies = useMemo(() => {
    const q = selectCompanySearchQuery.trim().toLowerCase();
    if (!q) return selectCompanyOptions;
    return selectCompanyOptions.filter((co) => co.name.toLowerCase().includes(q));
  }, [selectCompanyOptions, selectCompanySearchQuery]);

  const handleChooseSelectCompany = useCallback(
    (co: SelectCompanyOption) => {
      if (!ledgerAssignment) return;
      if (co.id !== ledgerAssignment.id) {
        setValidationError(`Select "${ledgerAssignment.company.name}" for this ledger assignment.`);
        return;
      }
      setValidationError(null);
      setSelectCompanySearchQuery('');
      showToast(`Opened company: ${co.name} (${co.subGroupCount} sub-groups ready)`);
      setPhase('gateway');
    },
    [ledgerAssignment, showToast],
  );

  // Auto-focus active field when step/phase changes
  useEffect(() => {
    if (
      completedModalOpen ||
      briefingKind !== 'none' ||
      f2ModalOpen ||
      billModalOpen ||
      costAllocModalOpen ||
      f10Open ||
      stateListOpen ||
      rightListTarget ||
      acceptConfirmOpen
    ) {
      return;
    }
    let idToFocus: string | null = null;
    if (phase === 'company-create') {
      if (companySubField === 'companyName') idToFocus = 'tally-company-name';
      else if (companySubField === 'address') idToFocus = 'tally-address';
      else if (companySubField === 'state') idToFocus = 'tally-state';
      else if (companySubField === 'email') idToFocus = 'tally-email';
      else if (companySubField === 'fyFrom') idToFocus = 'tally-fy-from';
    } else if (phase === 'group-create') {
      if (masterSubStep === 'name') idToFocus = 'group-name';
      else if (masterSubStep === 'under') idToFocus = 'group-under';
    } else if (phase === 'ledger-create') {
      if (masterSubStep === 'name') idToFocus = 'ledger-name';
      else if (masterSubStep === 'under') idToFocus = 'ledger-under';
    } else if (phase === 'cost-category-create') {
      if (ccCategorySubStep === 'ccCatName') idToFocus = 'cc-cat-name';
      else if (ccCategorySubStep === 'ccCatRev') idToFocus = 'cc-cat-rev';
      else if (ccCategorySubStep === 'ccCatNonRev') idToFocus = 'cc-cat-nonrev';
    } else if (phase === 'cost-centre-create') {
      if (ccCentreSubStep === 'ccCtrCategory') idToFocus = 'cc-ctr-cat';
      else if (ccCentreSubStep === 'ccCtrName') idToFocus = 'cc-ctr-name';
    } else if (
      phase === 'voucher-entry' &&
      currentVoucherTask &&
      isVoucherTypeAccepted(currentVoucherTask, voucherType) &&
      (!currentVoucherTask.date ||
        normalizeDateToken(voucherDate) === normalizeDateToken(currentVoucherTask.date))
    ) {
      const firstEmpty = voucherLines.find((l) => !l.ledger.trim());
      if (firstEmpty) idToFocus = `vch-ledger-${firstEmpty.id}`;
    }
    if (idToFocus) {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(idToFocus!);
        el?.focus();
      });
    }
  }, [
    acceptConfirmOpen,
    billModalOpen,
    briefingKind,
    ccCategorySubStep,
    ccCentreSubStep,
    companySubField,
    completedModalOpen,
    costAllocModalOpen,
    currentVoucherTask,
    f10Open,
    f2ModalOpen,
    itemIndex,
    masterSubStep,
    phase,
    rightListTarget,
    stateListOpen,
    subLedgerIdx,
    txLedgerStepIdx,
    voucherDate,
    voucherLines,
    voucherType,
  ]);

  // Reset hint & auto-open guard when item, briefing, or phase changes
  useEffect(() => {
    setHintVisible(false);
    setValidationError(null);
    lastAutoOpenedRef.current = null;
  }, [phase, itemIndex, briefingKind, txLedgerStepIdx, subLedgerIdx]);

  // Auto-open right-side dropdown panels once per field transition so learners never have to click to open
  useEffect(() => {
    if (
      completedModalOpen ||
      briefingKind !== 'none' ||
      f2ModalOpen ||
      billModalOpen ||
      costAllocModalOpen ||
      f10Open ||
      acceptConfirmOpen ||
      stateListOpen ||
      rightListTarget
    ) {
      return;
    }

    const baseKey = `${phase}|${itemIndex}|${subLedgerIdx}|${txLedgerStepIdx}`;
    let openKey: string | null = null;
    let action: (() => void) | null = null;

    if (phase === 'company-create' && companySubField === 'state') {
      openKey = `${baseKey}|state`;
      action = () => openStateList('');
    } else if (phase === 'group-create' && masterSubStep === 'under') {
      openKey = `${baseKey}|groupUnder`;
      action = () => openRightList('groupUnder', '');
    } else if (phase === 'ledger-create' && masterSubStep === 'under') {
      openKey = `${baseKey}|ledgerUnder`;
      action = () => openRightList('ledgerUnder', '');
    } else if (phase === 'cost-centre-create' && ccCentreSubStep === 'ccCtrCategory') {
      openKey = `${baseKey}|ccCtrCategory`;
      action = () => openRightList('ccCtrCategory', '');
    } else if (
      phase === 'voucher-entry' &&
      currentVoucherTask &&
      isVoucherTypeAccepted(currentVoucherTask, voucherType) &&
      (!currentVoucherTask.date ||
        normalizeDateToken(voucherDate) === normalizeDateToken(currentVoucherTask.date))
    ) {
      const firstEmpty = voucherLines.find((l) => !l.ledger.trim());
      if (firstEmpty) {
        openKey = `${baseKey}|vchLedger-${firstEmpty.id}`;
        action = () => openRightList(firstEmpty.id, '');
      }
    }

    if (openKey && action && lastAutoOpenedRef.current !== openKey) {
      lastAutoOpenedRef.current = openKey;
      action();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    acceptConfirmOpen,
    billModalOpen,
    briefingKind,
    ccCentreSubStep,
    companySubField,
    completedModalOpen,
    costAllocModalOpen,
    currentVoucherTask,
    f10Open,
    f2ModalOpen,
    itemIndex,
    masterSubStep,
    phase,
    rightListTarget,
    stateListOpen,
    subLedgerIdx,
    txLedgerStepIdx,
    voucherDate,
    voucherLines,
    voucherType,
  ]);

  // Compute current voucher guided focus target & instruction dynamically (short, specific prompts)
  const voucherGuidance = useMemo(() => {
    if (phase !== 'voucher-entry' || !currentVoucherTask) return null;
    const tx = currentVoucherTask;
    const typeOk = isVoucherTypeAccepted(tx, voucherType);
    if (!typeOk) {
      return {
        target: 'vchTypeBadge',
        shortcut: tx.shortcut,
        title: tx.voucherType,
        instruction: `Press ${tx.shortcut} for ${tx.voucherType}.`,
      };
    }

    if (tx.date && normalizeDateToken(voucherDate) !== normalizeDateToken(tx.date)) {
      return {
        target: 'vchDate',
        shortcut: 'F2',
        title: 'Voucher Date',
        instruction: `Press F2 → ${tx.date}.`,
      };
    }

    if (acceptConfirmOpen) {
      return {
        target: 'vchAcceptPopup',
        shortcut: 'Enter / Y',
        title: 'Accept?',
        instruction: 'Press Enter, Y, or click Yes.',
      };
    }

    // Guide the active incomplete row with the exact next unentered ledger on that side
    const firstNoLedger = voucherLines.find((l) => !l.ledger.trim());
    if (firstNoLedger) {
      const expectedList = firstNoLedger.side === 'Dr' ? tx.debitLines : tx.creditLines;
      const usedCount = new Map<string, number>();
      for (const l of voucherLines) {
        if (l.side === firstNoLedger.side && l.ledger.trim()) {
          const k = normalizeLabel(l.ledger);
          usedCount.set(k, (usedCount.get(k) ?? 0) + 1);
        }
      }
      const nextExpected = expectedList.find((item) => {
        const k = normalizeLabel(item.ledger);
        const remaining = usedCount.get(k) ?? 0;
        if (remaining > 0) {
          usedCount.set(k, remaining - 1);
          return false;
        }
        return true;
      });
      return {
        target: `vchLedger-${firstNoLedger.id}`,
        shortcut: 'Enter',
        title: `Select ${firstNoLedger.side} Ledger`,
        instruction: nextExpected
          ? `Select ${nextExpected.ledger} ledger.`
          : `Select ${firstNoLedger.side === 'Dr' ? 'Debit' : 'Credit'} ledger.`,
      };
    }

    const firstNoAmt = voucherLines.find(
      (l) => !Number.isFinite(parseInrAmount(l.amount)) || parseInrAmount(l.amount) <= 0,
    );
    if (firstNoAmt) {
      const expectedList = firstNoAmt.side === 'Dr' ? tx.debitLines : tx.creditLines;
      const matched = expectedList.find(
        (item) => normalizeLabel(item.ledger) === normalizeLabel(firstNoAmt.ledger),
      );
      return {
        target: `vchAmount-${firstNoAmt.id}`,
        shortcut: 'Enter',
        title: 'Enter Amount',
        instruction: matched
          ? `Type ${formatInr(matched.amount).replace(/\.00$/, '')} and press Enter.`
          : 'Enter amount and press Enter.',
      };
    }

    // Check Bill-wise details
    if (tx.billRef && tx.billRefType) {
      const refNoClean = normalizeLabel(billRef).replace(/^bill\s*(no\.?)?\s*:?\s*/i, '');
      const billMatches =
        billConfirmed &&
        billRefType === tx.billRefType &&
        refNoClean === normalizeLabel(tx.billRef);
      if (!billMatches) {
        return {
          target: 'billRef',
          shortcut: 'Enter',
          title: 'Bill-wise Details',
          instruction: `${tx.billRefType} · Bill ${tx.billRef}.`,
        };
      }
    }

    const drSum = voucherLines
      .filter((l) => l.side === 'Dr')
      .reduce((s, l) => s + (Number.isFinite(parseInrAmount(l.amount)) ? parseInrAmount(l.amount) : 0), 0);
    const crSum = voucherLines
      .filter((l) => l.side === 'Cr')
      .reduce((s, l) => s + (Number.isFinite(parseInrAmount(l.amount)) ? parseInrAmount(l.amount) : 0), 0);

    if (Math.abs(drSum - crSum) >= 0.01) {
      const last = voucherLines[voucherLines.length - 1];
      return {
        target: last ? `vchAmount-${last.id}` : 'vchTypeBadge',
        shortcut: 'Enter',
        title: 'Next Line',
        instruction: `Press Enter for next ${drSum > crSum ? 'Cr' : 'Dr'} line (₹${formatInr(Math.abs(drSum - crSum)).replace(/\.00$/, '')} left).`,
      };
    }

    if (!narration.trim()) {
      const sample = tx.description.replace(/\.$/, '').trim();
      return {
        target: 'vchNarration',
        shortcut: 'Enter',
        title: 'Narration',
        instruction: `e.g. "Being ${sample.charAt(0).toLowerCase()}${sample.slice(1)}." Any wording accepted.`,
      };
    }

    return {
      target: 'accept',
      shortcut: 'Ctrl+A',
      title: 'Save Voucher',
      instruction: 'Press Ctrl+A or Enter in Narration.',
    };
  }, [acceptConfirmOpen, billConfirmed, billRef, billRefType, currentVoucherTask, narration, phase, voucherDate, voucherLines, voucherType]);

  // Open/select helpers
  const openStateList = useCallback((initialQuery = '') => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    setRightListTarget(null);
    setStateSearchQuery(initialQuery);
    const list = filterByPrefix(STATE_LIST_OPTIONS, initialQuery);
    setStateHighlightedIndex(
      initialQuery
        ? list.length > 0
          ? 0
          : -1
        : getInitialHighlightIndex(list, companyForm.state || 'Not Applicable'),
    );
    setStateListOpen(true);
  }, [companyForm.state]);

  const openRightList = useCallback(
    (target: string, initialQuery = '') => {
      (document.activeElement as HTMLElement | null)?.blur?.();
      setStateListOpen(false);
      setF10Open(false);
      const source =
        phase === 'group-create'
          ? PRIMARY_GROUP_LIST_OPTIONS
          : phase === 'ledger-create'
            ? kind === 'vouchers' || kind === 'cost-centers'
              ? TALLY_PRIMARY_GROUPS
              : subGroupOptions
            : phase === 'cost-centre-create'
              ? ccCategoryOptions
              : caseLedgerOptions;
      const mode =
        phase === 'voucher-entry' ||
        phase === 'cost-centre-create' ||
        ((kind === 'vouchers' || kind === 'cost-centers') && phase === 'ledger-create')
          ? 'smart'
          : 'prefix';
      const currentVal =
        phase === 'group-create'
          ? masterForm.groupUnder || 'Capital Account'
          : phase === 'ledger-create'
            ? masterForm.ledgerUnder || ''
            : phase === 'cost-centre-create'
              ? ccCentreForm.category || ''
              : voucherLines.find((l) => l.id === target)?.ledger || '';
      setRightListSearchQuery(initialQuery);
      const list = filterListOptions(source, initialQuery, mode);
      setRightListHighlightedIndex(
        initialQuery
          ? list.length > 0
            ? 0
            : -1
          : getInitialHighlightIndex(list, currentVal),
      );
      setRightListTarget(target);
    },
    [
      caseLedgerOptions,
      ccCategoryOptions,
      ccCentreForm.category,
      kind,
      masterForm.groupUnder,
      masterForm.ledgerUnder,
      phase,
      subGroupOptions,
      voucherLines,
    ],
  );

  const handleSelectRightListOption = useCallback(
    (val: string) => {
      if (!rightListTarget) return;
      if (phase === 'group-create') {
        setMasterForm((p) => ({ ...p, groupUnder: val }));
        setRightListTarget(null);
        setRightListSearchQuery('');
        if (currentGroupTask && normalizeLabel(val) === normalizeLabel(currentGroupTask.primaryGroup)) {
          setValidationError(null);
          setMasterSubStep('accept');
        } else if (currentGroupTask) {
          setValidationError(`Select Under Group as "${currentGroupTask.primaryGroup}".`);
          lastAutoOpenedRef.current = null;
        }
        return;
      }
      if (phase === 'ledger-create') {
        setMasterForm((p) => ({ ...p, ledgerUnder: val }));
        setRightListTarget(null);
        setRightListSearchQuery('');
        if (currentLedgerTask && normalizeLabel(val) === normalizeLabel(currentLedgerTask.subGroupName)) {
          setValidationError(null);
          setMasterSubStep('accept');
        } else if (currentLedgerTask) {
          setValidationError(`Select Under Group as "${currentLedgerTask.subGroupName}".`);
          lastAutoOpenedRef.current = null;
        }
        return;
      }
      if (phase === 'cost-centre-create') {
        setCcCentreForm((p) => ({ ...p, category: val }));
        setRightListTarget(null);
        setRightListSearchQuery('');
        if (currentCostCentreTask && normalizeLabel(val) === normalizeLabel(currentCostCentreTask.category)) {
          setValidationError(null);
          setCcCentreSubStep('ccCtrName');
          window.requestAnimationFrame(() => {
            document.getElementById('cc-ctr-name')?.focus();
          });
        } else if (currentCostCentreTask) {
          setValidationError(`Select Category as "${currentCostCentreTask.category}".`);
          lastAutoOpenedRef.current = null;
        }
        return;
      }
      if (phase === 'voucher-entry') {
        const lineId = rightListTarget;
        const nextLines = voucherLines.map((l) => (l.id === lineId ? { ...l, ledger: val } : l));
        // Auto-suggest remaining balance on balancing row just like real TallyPrime
        const targetLine = nextLines.find((l) => l.id === lineId);
        if (targetLine && !targetLine.amount.trim() && nextLines.length > 1) {
          const drOther = nextLines
            .filter((l) => l.id !== lineId && l.side === 'Dr')
            .reduce((s, l) => s + (Number.isFinite(parseInrAmount(l.amount)) ? parseInrAmount(l.amount) : 0), 0);
          const crOther = nextLines
            .filter((l) => l.id !== lineId && l.side === 'Cr')
            .reduce((s, l) => s + (Number.isFinite(parseInrAmount(l.amount)) ? parseInrAmount(l.amount) : 0), 0);
          const diff =
            targetLine.side === 'Dr' ? Math.max(0, crOther - drOther) : Math.max(0, drOther - crOther);
          if (diff > 0.009) {
            targetLine.amount = String(Number(diff.toFixed(2)));
          }
        }
        setVoucherLines(nextLines);
        setRightListTarget(null);
        setRightListSearchQuery('');
        setValidationError(null);
        setAcceptConfirmOpen(false);
        // Focus & select matching amount input so Enter accepts or typing overrides
        window.requestAnimationFrame(() => {
          const input = document.getElementById(`vch-amount-${lineId}`) as HTMLInputElement | null;
          input?.focus();
          input?.select();
        });
      }
    },
    [currentCostCentreTask, currentGroupTask, currentLedgerTask, phase, rightListTarget, voucherLines],
  );

  // Switch voucher type via right-bar / hotkeys / F10 popup
  const handleSelectVoucherKind = useCallback((nextKind: VoucherKind) => {
    setVoucherType(nextKind);
    setF10Open(false);
    setAcceptConfirmOpen(false);
    setValidationError(null);
    // Match authentic TallyPrime default starting side (Receipt starts Cr)
    if (voucherLines.every((l) => !l.ledger.trim() && !l.amount.trim())) {
      const startDr = nextKind !== 'Receipt';
      setVoucherLines(makeInitialVoucherLines(startDr));
    }
  }, [voucherLines]);

  const handleOpenF2 = useCallback(() => {
    setF2DraftDate(voucherDate);
    setF2ModalOpen(true);
  }, [voucherDate]);

  const handleSaveF2 = useCallback(() => {
    const trimmed = f2DraftDate.trim();
    if (!trimmed) return;
    setVoucherDate(trimmed);
    setF2ModalOpen(false);
    setValidationError(null);
  }, [f2DraftDate]);

  const advanceAfterVoucherLine = useCallback(
    (lineId: string, skipBillCheck = false) => {
      const currentLine = voucherLines.find((l) => l.id === lineId);
      if (!currentLine) return;
      const amt = parseInrAmount(currentLine.amount);
      if (!Number.isFinite(amt) || amt <= 0) {
        setValidationError('Enter an amount greater than 0.');
        window.requestAnimationFrame(() => {
          const input = document.getElementById(`vch-amount-${lineId}`) as HTMLInputElement | null;
          input?.focus();
        });
        return;
      }
      if (currentVoucherTask && currentLine.ledger.trim()) {
        const expectedPool =
          currentLine.side === 'Dr' ? currentVoucherTask.debitLines : currentVoucherTask.creditLines;
        const matchedExpected = expectedPool.find(
          (ex) => normalizeLabel(ex.ledger) === normalizeLabel(currentLine.ledger),
        );
        if (matchedExpected && Math.abs(amt - matchedExpected.amount) >= 0.01) {
          setValidationError(
            `Enter amount ₹${formatInr(matchedExpected.amount)} for "${currentLine.ledger}".`,
          );
          window.requestAnimationFrame(() => {
            const input = document.getElementById(`vch-amount-${lineId}`) as HTMLInputElement | null;
            input?.focus();
          });
          return;
        }
      }
      setValidationError(null);

      // Open authentic Bill-wise Details modal when pressing Enter on party ledger amount
      const party = currentVoucherTask?.billPartyLedger;
      if (
        !skipBillCheck &&
        currentVoucherTask?.billRef &&
        party &&
        normalizeLabel(currentLine.ledger) === normalizeLabel(party) &&
        !billConfirmed
      ) {
        setPendingBillLineId(lineId);
        setBillRefType(currentVoucherTask.billRefType ?? 'New Ref');
        setBillModalOpen(true);
        return;
      }

      // Open authentic Cost Centre Allocations modal for Cost Center vouchers
      if (
        !skipBillCheck &&
        kind === 'cost-centers' &&
        currentCcVoucherTask?.allocationLedger &&
        currentCcVoucherTask.costAllocations?.length &&
        normalizeLabel(currentLine.ledger) === normalizeLabel(currentCcVoucherTask.allocationLedger) &&
        !(costAllocationsByLineId[lineId]?.length)
      ) {
        (document.activeElement as HTMLElement | null)?.blur?.();
        setPendingCostAllocLineId(lineId);
        setCostAllocModalOpen(true);
        return;
      }

      const drSum = voucherLines
        .filter((l) => l.side === 'Dr')
        .reduce((s, l) => s + (Number.isFinite(parseInrAmount(l.amount)) ? parseInrAmount(l.amount) : 0), 0);
      const crSum = voucherLines
        .filter((l) => l.side === 'Cr')
        .reduce((s, l) => s + (Number.isFinite(parseInrAmount(l.amount)) ? parseInrAmount(l.amount) : 0), 0);

      if (Math.abs(drSum - crSum) >= 0.01) {
        (document.activeElement as HTMLElement | null)?.blur?.();
        const nextSide: 'Dr' | 'Cr' = drSum > crSum ? 'Cr' : 'Dr';
        const existingEmpty = voucherLines.find((l) => l.id !== lineId && !l.ledger.trim());
        const nextLineId = existingEmpty ? existingEmpty.id : `l${lineSeqRef.current++}`;
        if (!existingEmpty) {
          setVoucherLines((prev) => [
            ...prev,
            { id: nextLineId, side: nextSide, ledger: '', amount: '' },
          ]);
        }
        setRightListTarget(nextLineId);
        setRightListSearchQuery('');
        setRightListHighlightedIndex(0);
      } else {
        // Balanced! Move straight into mandatory Narration textarea like real TallyPrime
        setRightListTarget(null);
        setRightListSearchQuery('');
        window.requestAnimationFrame(() => {
          document.getElementById('vch-narration')?.focus();
        });
      }
    },
    [billConfirmed, costAllocationsByLineId, currentCcVoucherTask, currentVoucherTask, kind, voucherLines],
  );

  const handleToggleLineSide = useCallback((lineId: string) => {
    setVoucherLines((prev) =>
      prev.map((l) => (l.id === lineId ? { ...l, side: l.side === 'Dr' ? 'Cr' : 'Dr' } : l)),
    );
  }, []);

  // Primary Accept / Validate gate (Ctrl+A / A: Accept)
  const handleAccept = useCallback(() => {
    if (completedModalOpen) return;

    if (phase === 'company-create' && activeCompany) {
      const nameOk =
        normalizeLabel(companyForm.companyName || '') === normalizeLabel(activeCompany.name);
      const fyInput = companyForm.fyFrom || '';
      const fyOk =
        normalizeDateToken(fyInput) === normalizeDateToken(activeCompany.fyStartDate) ||
        fyInput.includes(activeCompany.financialYear.slice(0, 4));

      if (!nameOk) {
        setCompanySubField('companyName');
        setValidationError(`Enter Company Name exactly as "${activeCompany.name}".`);
        return;
      }
      if (!fyOk) {
        setCompanySubField('fyFrom');
        setValidationError(
          `Set Financial Year Beginning From "${activeCompany.fyStartDate}" (FY ${activeCompany.financialYear}).`,
        );
        return;
      }
      if (companySetupKey) {
        onUpdateProgress((prev) => ({
          ...prev,
          companySetupsDone: { ...prev.companySetupsDone, [companySetupKey]: true },
        }));
      }
      setValidationError(null);
      showToast(`Company created: ${activeCompany.name}`);
      setPhase('gateway');
      return;
    }

    if (phase === 'group-create' && groupAssignment && currentGroupTask) {
      const res = validateGroupEntry(
        currentGroupTask,
        masterForm.groupName || '',
        masterForm.groupUnder || '',
      );
      if (!res.ok) {
        setValidationError(res.errors[0]);
        return;
      }
      onUpdateProgress((prev) => ({
        ...prev,
        groupsDone: {
          ...prev.groupsDone,
          [groupAssignment.id]: {
            ...(prev.groupsDone[groupAssignment.id] ?? {}),
            [currentGroupTask.id]: true,
          },
        },
      }));
      setValidationError(null);
      const isLast = itemIndex + 1 >= groupAssignment.subGroups.length;
      if (isLast) {
        showToast(`All ${groupAssignment.subGroups.length} groups created!`);
        setCompletedModalOpen(true);
      } else {
        showToast(`Saved: ${currentGroupTask.subGroupName} → Next group`);
        setMasterForm((p) => ({
          ...p,
          groupName: '',
          groupAlias: '',
          groupUnder: 'Capital Account',
        }));
        setMasterSubStep('name');
        setItemIndex((i) => i + 1);
      }
      return;
    }

    if (phase === 'ledger-create' && currentLedgerTask) {
      const ownerId =
        ledgerAssignment?.id ?? voucherCase?.id ?? costCenterAssignment?.id ?? '';
      if (!ownerId) return;
      const res = validateLedgerEntry(
        currentLedgerTask,
        masterForm.ledgerName || '',
        masterForm.ledgerUnder || '',
      );
      if (!res.ok) {
        setValidationError(res.errors[0]);
        return;
      }
      onUpdateProgress((prev) => ({
        ...prev,
        ledgersDone: {
          ...prev.ledgersDone,
          [ownerId]: {
            ...(prev.ledgersDone[ownerId] ?? {}),
            [currentLedgerTask.id]: true,
          },
        },
      }));
      setValidationError(null);
      if (kind === 'cost-centers' && costCenterAssignment) {
        const isLast = itemIndex + 1 >= costCenterAssignment.ledgers.length;
        setMasterForm((p) => ({ ...p, ledgerName: '', ledgerPan: '' }));
        setMasterSubStep('name');
        if (isLast) {
          showToast(
            `All ${costCenterAssignment.ledgers.length} ledgers created! Now create Cost Categories.`,
          );
          setBriefingKind('none');
          setPhase('master-list');
        } else {
          showToast(`Saved: ${currentLedgerTask.ledgerName} → Next ledger`);
          setItemIndex((i) => i + 1);
          setBriefingKind('cc-ledger');
        }
        return;
      }
      if (kind === 'vouchers' && voucherCase) {
        const nextDoneMap = {
          ...(progress.ledgersDone[voucherCase.id] ?? {}),
          [currentLedgerTask.id]: true,
        };
        setMasterForm((p) => ({ ...p, ledgerName: '', ledgerPan: '' }));
        setMasterSubStep('name');

        const nextPendingInTx = currentTxLedgerItem
          ? currentTxLedgerItem.newLedgers.findIndex((l) => !nextDoneMap[l.id])
          : -1;
        if (nextPendingInTx !== -1) {
          showToast(`Saved: ${currentLedgerTask.ledgerName} → Next ledger`);
          setSubLedgerIdx(nextPendingInTx);
          return;
        }
        if (txLedgerStepIdx + 1 < txLedgerPlan.length) {
          showToast(`Saved: ${currentLedgerTask.ledgerName} → Next transaction`);
          setTxLedgerStepIdx((i) => i + 1);
          setSubLedgerIdx(0);
          setBriefingKind('tx-ledger');
          return;
        }
        const remainingTxIdx = txLedgerPlan.findIndex((item) =>
          item.newLedgers.some((l) => !nextDoneMap[l.id]),
        );
        if (remainingTxIdx !== -1) {
          showToast(`Saved: ${currentLedgerTask.ledgerName} → Remaining ledger`);
          setTxLedgerStepIdx(remainingTxIdx);
          setSubLedgerIdx(0);
          setBriefingKind('tx-ledger');
          return;
        }
        showToast(`All ${voucherLedgerStats.total} ledgers created! Press V for Vouchers.`);
        setBriefingKind('none');
        setPhase('gateway');
        return;
      }
      if (ledgerAssignment) {
        const isLast = itemIndex + 1 >= ledgerAssignment.ledgers.length;
        if (isLast) {
          showToast(`All ${ledgerAssignment.ledgers.length} ledgers created!`);
          setCompletedModalOpen(true);
        } else {
          showToast(`Saved: ${currentLedgerTask.ledgerName} → Next ledger`);
          setMasterForm((p) => ({
            ...p,
            ledgerName: '',
            ledgerPan: '',
          }));
          setMasterSubStep('name');
          setItemIndex((i) => i + 1);
        }
      }
      return;
    }

    if (
      phase === 'cost-category-create' &&
      costCenterAssignment &&
      currentCostCategoryTask
    ) {
      const res = validateCostCategoryEntry(
        currentCostCategoryTask,
        ccCategoryForm.name,
        ccCategoryForm.allocateRevenue === 'Yes',
        ccCategoryForm.allocateNonRevenue === 'Yes',
      );
      if (!res.ok) {
        setValidationError(res.errors[0]);
        return;
      }
      onUpdateProgress((prev) => ({
        ...prev,
        costCategoriesDone: {
          ...(prev.costCategoriesDone ?? {}),
          [costCenterAssignment.id]: {
            ...((prev.costCategoriesDone ?? {})[costCenterAssignment.id] ?? {}),
            [currentCostCategoryTask.id]: true,
          },
        },
      }));
      setValidationError(null);
      setCcCategoryForm({ name: '', alias: '', allocateRevenue: 'Yes', allocateNonRevenue: 'No' });
      setCcCategorySubStep('ccCatName');
      const isLast = itemIndex + 1 >= costCenterAssignment.costCategories.length;
      if (isLast) {
        showToast(
          `All ${costCenterAssignment.costCategories.length} cost categories created! Now create Cost Centres.`,
        );
        setBriefingKind('none');
        setPhase('master-list');
      } else {
        showToast(`Saved: ${currentCostCategoryTask.name} → Next category`);
        setItemIndex((i) => i + 1);
        setBriefingKind('cc-category');
      }
      return;
    }

    if (
      phase === 'cost-centre-create' &&
      costCenterAssignment &&
      currentCostCentreTask
    ) {
      const res = validateCostCentreEntry(
        currentCostCentreTask,
        ccCentreForm.category,
        ccCentreForm.name,
        ccCentreForm.under,
      );
      if (!res.ok) {
        setValidationError(res.errors[0]);
        return;
      }
      onUpdateProgress((prev) => ({
        ...prev,
        costCentresDone: {
          ...(prev.costCentresDone ?? {}),
          [costCenterAssignment.id]: {
            ...((prev.costCentresDone ?? {})[costCenterAssignment.id] ?? {}),
            [currentCostCentreTask.id]: true,
          },
        },
      }));
      setValidationError(null);
      setCcCentreForm({ category: '', name: '', alias: '', under: 'Primary' });
      setCcCentreSubStep('ccCtrCategory');
      const isLast = itemIndex + 1 >= costCenterAssignment.costCentres.length;
      if (isLast) {
        showToast(
          `All ${costCenterAssignment.costCentres.length} cost centres created! Press V for Vouchers.`,
        );
        setBriefingKind('none');
        setPhase('gateway');
      } else {
        showToast(`Saved: ${currentCostCentreTask.name} → Next cost centre`);
        setItemIndex((i) => i + 1);
        setBriefingKind('cc-centre');
      }
      return;
    }

    const activeVchOwner = voucherCase ?? costCenterAssignment;
    if (phase === 'voucher-entry' && activeVchOwner && currentVoucherTask) {
      const normalizedRefType: BillRefMode =
        billRefType === 'Agst Ref' ? 'Agst Ref' : 'New Ref';
      const draft = {
        voucherType,
        date: voucherDate,
        billRefType: normalizedRefType,
        billRef,
        debitLines: voucherLines
          .filter((l) => l.side === 'Dr')
          .map((l) => ({ id: l.id, ledger: l.ledger, amount: l.amount })),
        creditLines: voucherLines
          .filter((l) => l.side === 'Cr')
          .map((l) => ({ id: l.id, ledger: l.ledger, amount: l.amount })),
        narration,
      };
      const res = validateVoucherEntry(currentVoucherTask, draft);
      if (!res.ok) {
        setAcceptConfirmOpen(false);
        setValidationError(res.errors[0]);
        return;
      }
      if (
        kind === 'cost-centers' &&
        currentCcVoucherTask?.allocationLedger &&
        currentCcVoucherTask.costAllocations?.length
      ) {
        const allocEntries = Object.values(costAllocationsByLineId).flat();
        if (allocEntries.length === 0) {
          const targetLine = voucherLines.find(
            (l) =>
              normalizeLabel(l.ledger) ===
              normalizeLabel(currentCcVoucherTask.allocationLedger ?? ''),
          );
          if (targetLine) {
            setPendingCostAllocLineId(targetLine.id);
            setCostAllocModalOpen(true);
            return;
          }
        }
      }
      if (!narration.trim()) {
        setAcceptConfirmOpen(false);
        setValidationError(
          'Narration is mandatory — type a brief narration before accepting.',
        );
        window.requestAnimationFrame(() => {
          document.getElementById('vch-narration')?.focus();
        });
        return;
      }

      // First trigger opens authentic bottom-right "Accept ? Yes or No" popup
      if (!acceptConfirmOpen) {
        (document.activeElement as HTMLElement | null)?.blur?.();
        setValidationError(null);
        setAcceptConfirmOpen(true);
        return;
      }

      const savedAllocs: SavedCostAllocation[] = [];
      for (const [lineId, entries] of Object.entries(costAllocationsByLineId)) {
        const matchedLine = voucherLines.find((l) => l.id === lineId);
        if (matchedLine && entries.length > 0) {
          savedAllocs.push({
            ledger: matchedLine.ledger.trim(),
            side: matchedLine.side,
            entries,
          });
        }
      }

      const savedRecord: SavedVoucherRecord = {
        taskId: currentVoucherTask.id,
        voucherType,
        date: voucherDate,
        billRef: currentVoucherTask.billRef ? billRef.trim() : undefined,
        billRefType: currentVoucherTask.billRefType ? normalizedRefType : undefined,
        debitLines: draft.debitLines
          .filter((l) => l.ledger.trim())
          .map((l) => ({ ledger: l.ledger.trim(), amount: parseInrAmount(l.amount) || 0 })),
        creditLines: draft.creditLines
          .filter((l) => l.ledger.trim())
          .map((l) => ({ ledger: l.ledger.trim(), amount: parseInrAmount(l.amount) || 0 })),
        costAllocations: savedAllocs.length > 0 ? savedAllocs : undefined,
        narration: narration.trim(),
        savedAt: new Date().toISOString(),
      };
      onUpdateProgress((prev) => ({
        ...prev,
        vouchersDone: {
          ...prev.vouchersDone,
          [activeVchOwner.id]: {
            ...(prev.vouchersDone[activeVchOwner.id] ?? {}),
            [currentVoucherTask.id]: savedRecord,
          },
        },
      }));
      setAcceptConfirmOpen(false);
      setValidationError(null);
      const isLast = itemIndex + 1 >= activeVchOwner.transactions.length;
      if (isLast) {
        showToast(`All ${activeVchOwner.transactions.length} vouchers recorded!`);
        setCompletedModalOpen(true);
      } else {
        const nextTx = activeVchOwner.transactions[itemIndex + 1];
        showToast(`Saved Voucher No. ${currentVoucherTask.order} → Next entry`);
        setVoucherLines(makeInitialVoucherLines(nextTx.voucherType !== 'Receipt'));
        setNarration('');
        setBillRef('');
        setBillRefType(nextTx.billRefType ?? 'New Ref');
        setBillConfirmed(false);
        setPendingBillLineId(null);
        setCostAllocationsByLineId({});
        setPendingCostAllocLineId(null);
        if (kind === 'cost-centers') {
          setVoucherType(nextTx.voucherType);
          setVoucherDate(nextTx.date ?? voucherDate);
          setItemIndex((i) => i + 1);
          setBriefingKind('cc-voucher');
        } else {
          setItemIndex((i) => i + 1);
          setBriefingKind('tx-voucher');
        }
      }
    }
  }, [
    acceptConfirmOpen,
    activeCompany,
    billRef,
    billRefType,
    ccCategoryForm,
    ccCentreForm,
    companyForm,
    companySetupKey,
    completedModalOpen,
    costAllocationsByLineId,
    costCenterAssignment,
    currentCcVoucherTask,
    currentCostCategoryTask,
    currentCostCentreTask,
    currentGroupTask,
    currentLedgerTask,
    currentTxLedgerItem,
    currentVoucherTask,
    groupAssignment,
    itemIndex,
    kind,
    ledgerAssignment,
    masterForm,
    narration,
    onUpdateProgress,
    phase,
    progress.ledgersDone,
    showToast,
    txLedgerPlan,
    txLedgerStepIdx,
    voucherCase,
    voucherDate,
    voucherLedgerStats.total,
    voucherLines,
    voucherType,
  ]);

  // Skip Step button handler (advances to next step without falsely marking skipped item done)
  const handleSkipStep = useCallback(() => {
    if (completedModalOpen) return;
    setValidationError(null);
    setHintVisible(false);
    setStateListOpen(false);
    setRightListTarget(null);
    setAcceptConfirmOpen(false);
    setBillModalOpen(false);
    setCostAllocModalOpen(false);
    setF2ModalOpen(false);
    setF10Open(false);
    lastAutoOpenedRef.current = null;

    if (phase === 'company-create') {
      setPhase('gateway');
      return;
    }
    if (phase === 'gateway') {
      setPhase('master-list');
      return;
    }
    if (phase === 'master-list') {
      if (kind === 'groups') setPhase('group-create');
      else if (kind === 'ledgers') setPhase('ledger-create');
      else if (kind === 'cost-centers' && costCenterAssignment) {
        const doneLed = progress.ledgersDone[costCenterAssignment.id] ?? {};
        const doneCat = progress.costCategoriesDone?.[costCenterAssignment.id] ?? {};
        const doneCtr = progress.costCentresDone?.[costCenterAssignment.id] ?? {};
        if (costCenterAssignment.ledgers.some((l) => !doneLed[l.id])) setPhase('ledger-create');
        else if (costCenterAssignment.costCategories.some((c) => !doneCat[c.id])) setPhase('cost-category-create');
        else if (costCenterAssignment.costCentres.some((c) => !doneCtr[c.id])) setPhase('cost-centre-create');
        else setPhase('voucher-entry');
      } else {
        setPhase('ledger-create');
      }
      return;
    }
    if (phase === 'group-create' && groupAssignment) {
      setMasterForm((p) => ({ ...p, groupName: '', groupAlias: '', groupUnder: 'Capital Account' }));
      setMasterSubStep('name');
      if (itemIndex + 1 < groupAssignment.subGroups.length) setItemIndex((i) => i + 1);
      else setCompletedModalOpen(true);
      return;
    }
    if (phase === 'ledger-create') {
      setMasterForm((p) => ({ ...p, ledgerName: '', ledgerPan: '' }));
      setMasterSubStep('name');
      if (kind === 'cost-centers' && costCenterAssignment) {
        if (itemIndex + 1 < costCenterAssignment.ledgers.length) {
          setItemIndex((i) => i + 1);
          setBriefingKind('cc-ledger');
        } else {
          setItemIndex(0);
          setBriefingKind('none');
          setPhase('cost-category-create');
        }
        return;
      }
      if (kind === 'vouchers' && voucherCase) {
        if (currentTxLedgerItem && subLedgerIdx + 1 < currentTxLedgerItem.newLedgers.length) {
          setSubLedgerIdx((i) => i + 1);
          return;
        }
        if (txLedgerStepIdx + 1 < txLedgerPlan.length) {
          setTxLedgerStepIdx((i) => i + 1);
          setSubLedgerIdx(0);
          setBriefingKind('tx-ledger');
          return;
        }
        setItemIndex(0);
        setBriefingKind('none');
        setPhase('gateway');
        return;
      }
      if (ledgerAssignment) {
        if (itemIndex + 1 < ledgerAssignment.ledgers.length) setItemIndex((i) => i + 1);
        else setCompletedModalOpen(true);
      }
      return;
    }
    if (phase === 'cost-category-create' && costCenterAssignment) {
      setCcCategoryForm({ name: '', alias: '', allocateRevenue: 'Yes', allocateNonRevenue: 'No' });
      setCcCategorySubStep('ccCatName');
      if (itemIndex + 1 < costCenterAssignment.costCategories.length) {
        setItemIndex((i) => i + 1);
        setBriefingKind('cc-category');
      } else {
        setItemIndex(0);
        setBriefingKind('none');
        setPhase('cost-centre-create');
      }
      return;
    }
    if (phase === 'cost-centre-create' && costCenterAssignment) {
      setCcCentreForm({ category: '', name: '', alias: '', under: 'Primary' });
      setCcCentreSubStep('ccCtrCategory');
      if (itemIndex + 1 < costCenterAssignment.costCentres.length) {
        setItemIndex((i) => i + 1);
        setBriefingKind('cc-centre');
      } else {
        setItemIndex(0);
        setBriefingKind('none');
        setPhase('gateway');
      }
      return;
    }
    const activeVchOwner = voucherCase ?? costCenterAssignment;
    if (phase === 'voucher-entry' && activeVchOwner) {
      if (itemIndex + 1 < activeVchOwner.transactions.length) {
        const nextTx = activeVchOwner.transactions[itemIndex + 1];
        setVoucherLines(makeInitialVoucherLines(nextTx.voucherType !== 'Receipt'));
        setNarration('');
        setBillRef('');
        setBillRefType(nextTx.billRefType ?? 'New Ref');
        setBillConfirmed(false);
        setPendingBillLineId(null);
        setCostAllocationsByLineId({});
        setPendingCostAllocLineId(null);
        if (kind === 'cost-centers') {
          setVoucherType(nextTx.voucherType);
          setVoucherDate(nextTx.date ?? voucherDate);
          setItemIndex((i) => i + 1);
          setBriefingKind('cc-voucher');
        } else {
          setItemIndex((i) => i + 1);
          setBriefingKind('tx-voucher');
        }
      } else {
        setCompletedModalOpen(true);
      }
    }
  }, [
    completedModalOpen,
    costCenterAssignment,
    currentTxLedgerItem,
    groupAssignment,
    itemIndex,
    kind,
    ledgerAssignment,
    phase,
    progress.costCategoriesDone,
    progress.costCentresDone,
    progress.ledgersDone,
    subLedgerIdx,
    txLedgerPlan.length,
    txLedgerStepIdx,
    voucherCase,
    voucherDate,
  ]);

  const handleRestart = useCallback(() => {
    closeAllPopups();
    setCompletedModalOpen(false);
    setValidationError(null);
    setHintVisible(false);
    setItemIndex(0);
    setCompanySubField('companyName');
    setMasterSubStep('name');
    if (kind === 'groups' && groupAssignment) {
      setPhase('company-create');
      setCompanyForm({
        companyName: '',
        mailingName: '',
        address: '',
        state: 'Not Applicable',
        country: 'India',
        pincode: '',
        mobile: '',
        email: '',
        fyFrom: groupAssignment.company.fyStartDate,
        booksFrom: groupAssignment.company.fyStartDate,
      });
      setMasterForm((p) => ({ ...p, groupName: '', groupAlias: '', groupUnder: 'Capital Account' }));
    } else if (kind === 'ledgers' && ledgerAssignment) {
      setPhase('select-company');
      setSelectCompanySearchQuery('');
      const idx = SESSION_SIX_ASSIGNMENTS.findIndex((a) => a.id === ledgerAssignment.id);
      setSelectCompanyHighlightedIndex(idx >= 0 ? idx : 0);
      setMasterForm((p) => ({
        ...p,
        ledgerName: '',
        ledgerUnder: ledgerAssignment.groups[0]?.subGroupName ?? 'Capital Account',
        ledgerPan: '',
      }));
    } else if (kind === 'vouchers' && voucherCase) {
      const co = buildVoucherCompanyParticulars(voucherCase);
      onUpdateProgress((prev) => {
        const nextCompany = { ...prev.companySetupsDone };
        delete nextCompany[voucherCase.id];
        const nextLedgers = { ...prev.ledgersDone };
        delete nextLedgers[voucherCase.id];
        const nextVouchers = { ...prev.vouchersDone };
        delete nextVouchers[voucherCase.id];
        return {
          ...prev,
          companySetupsDone: nextCompany,
          ledgersDone: nextLedgers,
          vouchersDone: nextVouchers,
        };
      });
      setPhase('company-create');
      setBriefingKind('company');
      setTxLedgerStepIdx(0);
      setSubLedgerIdx(0);
      setItemIndex(0);
      setCompanyForm({
        companyName: '',
        mailingName: '',
        address: '',
        state: 'Not Applicable',
        country: 'India',
        pincode: '',
        mobile: '',
        email: '',
        fyFrom: co.fyStartDate,
        booksFrom: co.fyStartDate,
      });
      setMasterForm((p) => ({ ...p, ledgerName: '', ledgerUnder: 'Capital Account', ledgerPan: '' }));
      setVoucherType('Payment');
      setVoucherDate(voucherCase.hasDates ? '01 Oct 2010' : '1-Apr-26');
      setVoucherLines(makeInitialVoucherLines(true));
      setNarration('');
      setBillRef('');
      setBillConfirmed(false);
      setAcceptConfirmOpen(false);
      setPendingBillLineId(null);
    } else if (kind === 'cost-centers' && costCenterAssignment) {
      onUpdateProgress((prev) => {
        const nextCompany = { ...prev.companySetupsDone };
        delete nextCompany[costCenterAssignment.id];
        const nextLedgers = { ...prev.ledgersDone };
        delete nextLedgers[costCenterAssignment.id];
        const nextCats = { ...(prev.costCategoriesDone ?? {}) };
        delete nextCats[costCenterAssignment.id];
        const nextCtrs = { ...(prev.costCentresDone ?? {}) };
        delete nextCtrs[costCenterAssignment.id];
        const nextVouchers = { ...prev.vouchersDone };
        delete nextVouchers[costCenterAssignment.id];
        return {
          ...prev,
          companySetupsDone: nextCompany,
          ledgersDone: nextLedgers,
          costCategoriesDone: nextCats,
          costCentresDone: nextCtrs,
          vouchersDone: nextVouchers,
        };
      });
      setPhase('company-create');
      setBriefingKind('company');
      setItemIndex(0);
      setCompanyForm({
        companyName: '',
        mailingName: '',
        address: '',
        state: 'Not Applicable',
        country: 'India',
        pincode: '',
        mobile: '',
        email: '',
        fyFrom: costCenterAssignment.company.fyStartDate,
        booksFrom: costCenterAssignment.company.fyStartDate,
      });
      setMasterForm((p) => ({
        ...p,
        ledgerName: '',
        ledgerUnder: 'Capital Account',
        ledgerPan: '',
      }));
      setCcCategoryForm({ name: '', alias: '', allocateRevenue: 'Yes', allocateNonRevenue: 'No' });
      setCcCategorySubStep('ccCatName');
      setCcCentreForm({ category: '', name: '', alias: '', under: 'Primary' });
      setCcCentreSubStep('ccCtrCategory');
      setCostAllocationsByLineId({});
      setPendingCostAllocLineId(null);
      setVoucherType('Receipt');
      setVoucherDate(costCenterAssignment.company.fyStartDate);
      setVoucherLines(makeInitialVoucherLines(false));
      setNarration('');
      setBillRef('');
      setBillConfirmed(false);
      setAcceptConfirmOpen(false);
      setPendingBillLineId(null);
    }
  }, [closeAllPopups, costCenterAssignment, groupAssignment, kind, ledgerAssignment, onUpdateProgress, voucherCase]);

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await stageContainerRef.current?.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      // Ignore fullscreen restrictions inside iframe.
    }
  };

  // Capture-phase TallyPrime keyboard controller: topmost open layer always wins before any background field
  useEffect(() => {
    const restoreRightListTriggerFocus = (target: string | null) => {
      if (!target) return;
      const focusId =
        target === 'groupUnder'
          ? 'group-under'
          : target === 'ledgerUnder'
            ? 'ledger-under'
            : target === 'ccCtrCategory'
              ? 'cc-ctr-cat'
              : `vch-ledger-${target}`;
      window.requestAnimationFrame(() => {
        document.getElementById(focusId)?.focus();
      });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (costAllocModalOpen) return;
      const layer = resolveTopKeyboardLayer({
        completed: completedModalOpen,
        briefingOpen: briefingKind !== 'none',
        acceptConfirmOpen: phase === 'voucher-entry' && acceptConfirmOpen,
        modalOpen: f10Open || f2ModalOpen || billModalOpen || costAllocModalOpen,
        stateListOpen,
        rightListOpen: Boolean(rightListTarget),
      });

      if (layer === 'completed') return;

      if (layer === 'briefing') {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          handleContinueBriefing();
        }
        return;
      }

      // Layer 1a: Bottom-right "Accept ? Yes or No" popup owns Y/N/Enter/Esc
      if (layer === 'accept-confirm') {
        if (
          e.key === 'Enter' ||
          e.key.toLowerCase() === 'y' ||
          ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'a' || e.code === 'KeyA'))
        ) {
          e.preventDefault();
          e.stopPropagation();
          handleAccept();
          return;
        }
        if (e.key === 'Escape' || e.key.toLowerCase() === 'n') {
          e.preventDefault();
          e.stopPropagation();
          setAcceptConfirmOpen(false);
          window.requestAnimationFrame(() => {
            document.getElementById('vch-narration')?.focus();
          });
          return;
        }
        return;
      }

      // Layer 1b: Modals own Escape (and keep their internal inputs/buttons interactive)
      if (layer === 'modal') {
        if (e.key === 'Escape' && !billModalOpen) {
          e.preventDefault();
          e.stopPropagation();
          setF10Open(false);
          setF2ModalOpen(false);
        }
        return;
      }

      // Layer 2a: List of States owns all navigation, typing, Backspace, Enter, and Escape
      if (layer === 'state-list') {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          setStateListOpen(false);
          setStateSearchQuery('');
          window.requestAnimationFrame(() => {
            document.getElementById('tally-state')?.focus();
          });
          return;
        }
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          e.stopPropagation();
          setStateHighlightedIndex((i) => moveHighlightIndex(i, 1, filteredStates.length));
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          e.stopPropagation();
          setStateHighlightedIndex((i) => moveHighlightIndex(i, -1, filteredStates.length));
          return;
        }
        if (e.key === 'Backspace') {
          e.preventDefault();
          e.stopPropagation();
          const next = applyListSearchChange(
            STATE_LIST_OPTIONS,
            stateSearchQuery.slice(0, -1),
            'prefix',
          );
          setStateSearchQuery(next.query);
          setStateHighlightedIndex(next.highlightedIndex);
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          const chosen = resolveHighlightedOption(filteredStates, stateHighlightedIndex);
          if (chosen) {
            setCompanyForm((p) => ({ ...p, state: chosen }));
            setStateListOpen(false);
            setStateSearchQuery('');
            setCompanySubField('email');
          }
          return;
        }
        if (isPrintableSearchKey(e) && !(e.key === ' ' && !stateSearchQuery)) {
          e.preventDefault();
          e.stopPropagation();
          const next = applyListSearchChange(
            STATE_LIST_OPTIONS,
            stateSearchQuery + e.key,
            'prefix',
          );
          setStateSearchQuery(next.query);
          setStateHighlightedIndex(next.highlightedIndex);
          return;
        }
        return;
      }

      // Layer 2b: Right-docked List of Ledger Accounts / List of Groups owns all keys
      if (layer === 'right-list') {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          const prevTarget = rightListTarget;
          setRightListTarget(null);
          setRightListSearchQuery('');
          restoreRightListTriggerFocus(prevTarget);
          return;
        }
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          e.stopPropagation();
          setRightListHighlightedIndex((i) => moveHighlightIndex(i, 1, filteredRightList.length));
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          e.stopPropagation();
          setRightListHighlightedIndex((i) => moveHighlightIndex(i, -1, filteredRightList.length));
          return;
        }
        if (e.key === 'Backspace') {
          e.preventDefault();
          e.stopPropagation();
          const next = applyListSearchChange(
            activeListOptions,
            rightListSearchQuery.slice(0, -1),
            rightListSearchMode,
          );
          setRightListSearchQuery(next.query);
          setRightListHighlightedIndex(next.highlightedIndex);
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          const chosen = resolveHighlightedOption(filteredRightList, rightListHighlightedIndex);
          if (chosen) handleSelectRightListOption(chosen);
          return;
        }
        if (isPrintableSearchKey(e) && !(e.key === ' ' && !rightListSearchQuery)) {
          e.preventDefault();
          e.stopPropagation();
          const next = applyListSearchChange(
            activeListOptions,
            rightListSearchQuery + e.key,
            rightListSearchMode,
          );
          setRightListSearchQuery(next.query);
          setRightListHighlightedIndex(next.highlightedIndex);
          return;
        }
        return;
      }

      // Layer 3: Global Ctrl+A accept (works inside inputs and across keyboard layouts)
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'a' || e.code === 'KeyA')) {
        if (
          phase === 'company-create' ||
          phase === 'group-create' ||
          phase === 'ledger-create' ||
          phase === 'cost-category-create' ||
          phase === 'cost-centre-create' ||
          phase === 'voucher-entry'
        ) {
          e.preventDefault();
          e.stopPropagation();
          handleAccept();
          return;
        }
      }

      // Phase-specific shortcuts
      if (phase === 'select-company') {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectCompanyHighlightedIndex((i) =>
            moveHighlightIndex(i, 1, filteredSelectCompanies.length),
          );
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectCompanyHighlightedIndex((i) =>
            moveHighlightIndex(i, -1, filteredSelectCompanies.length),
          );
          return;
        }
        if (e.key === 'Backspace') {
          e.preventDefault();
          const nextQ = selectCompanySearchQuery.slice(0, -1);
          const list = selectCompanyOptions.filter((co) =>
            co.name.toLowerCase().includes(nextQ.trim().toLowerCase()),
          );
          setSelectCompanySearchQuery(nextQ);
          setSelectCompanyHighlightedIndex(list.length > 0 ? 0 : -1);
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          const chosen =
            filteredSelectCompanies[selectCompanyHighlightedIndex] ??
            filteredSelectCompanies[0];
          if (chosen) handleChooseSelectCompany(chosen);
          return;
        }
        if (isPrintableSearchKey(e) && !(e.key === ' ' && !selectCompanySearchQuery)) {
          e.preventDefault();
          const nextQ = selectCompanySearchQuery + e.key;
          const list = selectCompanyOptions.filter((co) =>
            co.name.toLowerCase().includes(nextQ.trim().toLowerCase()),
          );
          setSelectCompanySearchQuery(nextQ);
          setSelectCompanyHighlightedIndex(list.length > 0 ? 0 : -1);
          return;
        }
        return;
      }

      if (phase === 'gateway') {
        if (kind === 'vouchers') {
          if (voucherGatewayTarget === 'create') {
            if (e.key.toLowerCase() === 'c' || e.key === 'Enter') {
              e.preventDefault();
              setPhase('master-list');
            }
          } else if (e.key.toLowerCase() === 'v' || e.key === 'Enter') {
            e.preventDefault();
            openVoucherEntryStep();
          }
        } else if (kind === 'cost-centers') {
          if (ccGatewayTarget === 'vouchers') {
            if (e.key.toLowerCase() === 'v' || e.key === 'Enter') {
              e.preventDefault();
              openVoucherEntryStep();
            }
          } else if (e.key.toLowerCase() === 'c' || e.key === 'Enter') {
            e.preventDefault();
            setPhase('master-list');
          }
        } else if (e.key.toLowerCase() === 'c' || e.key === 'Enter') {
          e.preventDefault();
          setPhase('master-list');
        }
        return;
      }

      if (phase === 'master-list') {
        if (kind === 'cost-centers') {
          if (
            e.key === 'Enter' ||
            (ccGatewayTarget === 'create-ledger' && e.key.toLowerCase() === 'l') ||
            ((ccGatewayTarget === 'create-category' || ccGatewayTarget === 'create-centre') &&
              e.key.toLowerCase() === 'c')
          ) {
            e.preventDefault();
            if (ccGatewayTarget === 'create-ledger') {
              openVoucherLedgerStep();
            } else if (ccGatewayTarget === 'create-category') {
              openCostCategoryStep();
            } else if (ccGatewayTarget === 'create-centre') {
              openCostCentreStep();
            }
          } else if (e.key === 'Escape') {
            e.preventDefault();
            setPhase('gateway');
          }
          return;
        }
        if (
          e.key === 'Enter' ||
          (kind === 'groups' && e.key.toLowerCase() === 'g') ||
          ((kind === 'ledgers' || kind === 'vouchers') && e.key.toLowerCase() === 'l')
        ) {
          e.preventDefault();
          if (kind === 'groups') {
            setPhase('group-create');
            setMasterSubStep('name');
          } else {
            openVoucherLedgerStep();
          }
        } else if (e.key === 'Escape') {
          e.preventDefault();
          setPhase('gateway');
        }
        return;
      }

      if (phase === 'company-create' && e.key === 'Enter') {
        e.preventDefault();
        if (companySubField === 'companyName') {
          if (
            activeCompany &&
            normalizeLabel(companyForm.companyName || '') !== normalizeLabel(activeCompany.name)
          ) {
            setValidationError(`Enter Company Name exactly as "${activeCompany.name}".`);
            return;
          }
          setValidationError(null);
          setCompanySubField('address');
        } else if (companySubField === 'address') {
          setValidationError(null);
          setCompanySubField('state');
          openStateList('');
        } else if (companySubField === 'state') {
          if ((companyForm.state || 'Not Applicable') === 'Not Applicable') {
            openStateList('');
          } else {
            setCompanySubField('email');
          }
        } else if (companySubField === 'email') {
          setValidationError(null);
          setCompanySubField('fyFrom');
        } else if (companySubField === 'fyFrom') {
          setCompanySubField('accept');
        } else {
          handleAccept();
        }
        return;
      }

      if (phase === 'group-create' && e.key === 'Enter') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (masterSubStep === 'name') {
          e.preventDefault();
          if (currentGroupTask && normalizeLabel(masterForm.groupName || '') !== normalizeLabel(currentGroupTask.subGroupName)) {
            setValidationError(`Group Name should be "${currentGroupTask.subGroupName}".`);
            return;
          }
          setValidationError(null);
          setMasterSubStep('under');
          openRightList('groupUnder', '');
        } else if (masterSubStep === 'under' && tag !== 'INPUT') {
          e.preventDefault();
          openRightList('groupUnder', '');
        } else if (masterSubStep === 'accept') {
          e.preventDefault();
          handleAccept();
        }
        return;
      }

      if (phase === 'ledger-create' && e.key === 'Enter') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (masterSubStep === 'name') {
          e.preventDefault();
          if (currentLedgerTask && normalizeLabel(masterForm.ledgerName || '') !== normalizeLabel(currentLedgerTask.ledgerName)) {
            setValidationError(`Ledger Name should be "${currentLedgerTask.ledgerName}".`);
            return;
          }
          setValidationError(null);
          setMasterSubStep('under');
          openRightList('ledgerUnder', '');
        } else if (masterSubStep === 'under' && tag !== 'INPUT') {
          e.preventDefault();
          openRightList('ledgerUnder', '');
        } else if (masterSubStep === 'accept') {
          e.preventDefault();
          handleAccept();
        }
        return;
      }

      if (phase === 'cost-category-create') {
        if (ccCategorySubStep === 'ccCatRev' && (e.key.toLowerCase() === 'y' || e.key.toLowerCase() === 'n')) {
          e.preventDefault();
          setCcCategoryForm((p) => ({
            ...p,
            allocateRevenue: e.key.toLowerCase() === 'y' ? 'Yes' : 'No',
          }));
          setValidationError(null);
          setCcCategorySubStep('ccCatNonRev');
          return;
        }
        if (ccCategorySubStep === 'ccCatNonRev' && (e.key.toLowerCase() === 'y' || e.key.toLowerCase() === 'n')) {
          e.preventDefault();
          setCcCategoryForm((p) => ({
            ...p,
            allocateNonRevenue: e.key.toLowerCase() === 'y' ? 'Yes' : 'No',
          }));
          setValidationError(null);
          setCcCategorySubStep('accept');
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          if (ccCategorySubStep === 'ccCatName') {
            if (
              currentCostCategoryTask &&
              normalizeLabel(ccCategoryForm.name) !== normalizeLabel(currentCostCategoryTask.name)
            ) {
              setValidationError(`Cost Category Name should be "${currentCostCategoryTask.name}".`);
              return;
            }
            setValidationError(null);
            setCcCategorySubStep('ccCatRev');
          } else if (ccCategorySubStep === 'ccCatRev') {
            setValidationError(null);
            setCcCategorySubStep('ccCatNonRev');
          } else if (ccCategorySubStep === 'ccCatNonRev') {
            setValidationError(null);
            setCcCategorySubStep('accept');
          } else {
            handleAccept();
          }
        }
        return;
      }

      if (phase === 'cost-centre-create' && e.key === 'Enter') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (ccCentreSubStep === 'ccCtrCategory' && tag !== 'INPUT') {
          e.preventDefault();
          openRightList('ccCtrCategory', '');
        } else if (ccCentreSubStep === 'ccCtrName') {
          e.preventDefault();
          if (
            currentCostCentreTask &&
            normalizeLabel(ccCentreForm.name) !== normalizeLabel(currentCostCentreTask.name)
          ) {
            setValidationError(`Cost Centre Name should be "${currentCostCentreTask.name}".`);
            return;
          }
          setValidationError(null);
          setCcCentreSubStep('accept');
        } else if (ccCentreSubStep === 'accept') {
          e.preventDefault();
          handleAccept();
        }
        return;
      }

      if (phase === 'voucher-entry') {
        if (e.key === 'F2') {
          e.preventDefault();
          handleOpenF2();
          return;
        }
        if (e.key === 'F10') {
          e.preventDefault();
          setF10Open((o) => !o);
          return;
        }
        if (e.altKey && e.key === 'F5') {
          e.preventDefault();
          handleSelectVoucherKind('Debit Note');
          return;
        }
        if (e.altKey && e.key === 'F6') {
          e.preventDefault();
          handleSelectVoucherKind('Credit Note');
          return;
        }
        const mappedKind = voucherShortcutToKind(e.key);
        if (mappedKind && !e.altKey && !e.ctrlKey) {
          e.preventDefault();
          handleSelectVoucherKind(mappedKind);
          return;
        }

        // Open List of Ledger Accounts immediately via Enter, arrows, or type-to-search!
        const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
        const isTypingField = activeTag === 'INPUT' || activeTag === 'TEXTAREA';
        if (!isTypingField) {
          const emptyRow = voucherLines.find((l) => !l.ledger.trim());
          if (emptyRow) {
            if (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              openRightList(emptyRow.id, '');
              return;
            }
            if (isPrintableSearchKey(e) && e.key !== ' ') {
              e.preventDefault();
              e.stopPropagation();
              (document.activeElement as HTMLElement | null)?.blur?.();
              const next = applyListSearchChange(caseLedgerOptions, e.key, 'smart');
              setStateListOpen(false);
              setF10Open(false);
              setRightListSearchQuery(next.query);
              setRightListHighlightedIndex(next.highlightedIndex);
              setRightListTarget(emptyRow.id);
              return;
            }
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [
    acceptConfirmOpen,
    activeCompany,
    activeListOptions,
    billModalOpen,
    briefingKind,
    caseLedgerOptions,
    ccCategoryForm.name,
    ccCategorySubStep,
    ccCentreForm.name,
    ccCentreSubStep,
    ccGatewayTarget,
    companyForm.companyName,
    companyForm.state,
    companySubField,
    completedModalOpen,
    costAllocModalOpen,
    currentCostCategoryTask,
    currentCostCentreTask,
    currentGroupTask,
    currentLedgerTask,
    f10Open,
    f2ModalOpen,
    filteredRightList,
    filteredSelectCompanies,
    filteredStates,
    handleAccept,
    handleChooseSelectCompany,
    handleContinueBriefing,
    handleOpenF2,
    handleSelectRightListOption,
    handleSelectVoucherKind,
    kind,
    masterForm.groupName,
    masterForm.ledgerName,
    masterSubStep,
    openCostCategoryStep,
    openCostCentreStep,
    openRightList,
    openStateList,
    openVoucherEntryStep,
    openVoucherLedgerStep,
    phase,
    rightListHighlightedIndex,
    rightListSearchMode,
    rightListSearchQuery,
    rightListTarget,
    selectCompanyHighlightedIndex,
    selectCompanyOptions,
    selectCompanySearchQuery,
    stateHighlightedIndex,
    stateListOpen,
    stateSearchQuery,
    voucherGatewayTarget,
    voucherLines,
  ]);

  // Title, Progress & Screen Meta
  const headerTitle =
    groupAssignment
      ? `${groupAssignment.code} · ${groupAssignment.title}`
      : ledgerAssignment
        ? `${ledgerAssignment.code} · ${ledgerAssignment.title}`
        : voucherCase
          ? `${voucherCase.code} · ${voucherCase.companyName} — ${voucherCase.title}`
          : costCenterAssignment
            ? `${costCenterAssignment.code} · ${costCenterAssignment.title}`
            : '';

  const stats = useMemo(() => {
    if (groupAssignment) {
      const s = getGroupAssignmentStats(groupAssignment, progress);
      return { done: s.completed, total: s.total, label: `Group ${Math.min(itemIndex + 1, s.total)} of ${s.total}`, percent: s.percent };
    }
    if (ledgerAssignment) {
      const s = getLedgerAssignmentStats(ledgerAssignment, progress);
      return { done: s.completed, total: s.total, label: `Ledger ${Math.min(itemIndex + 1, s.total)} of ${s.total}`, percent: s.percent };
    }
    if (costCenterAssignment) {
      const s = getCostCenterAssignmentStats(costCenterAssignment, progress);
      if (phase === 'company-create') {
        return {
          done: s.completedSteps,
          total: s.totalSteps,
          label: 'Step 1/4 · Company Setup',
          percent: s.percent,
        };
      }
      if (
        phase === 'ledger-create' ||
        (phase === 'gateway' && ccGatewayTarget === 'create-ledger') ||
        (phase === 'master-list' && ccGatewayTarget === 'create-ledger')
      ) {
        return {
          done: s.completedSteps,
          total: s.totalSteps,
          label: `Step 2/4 · Ledger ${Math.min(itemIndex + 1, Math.max(1, s.ledgersTotal))} of ${s.ledgersTotal}`,
          percent: s.percent,
        };
      }
      if (
        phase === 'cost-category-create' ||
        (phase === 'gateway' && ccGatewayTarget === 'create-category') ||
        (phase === 'master-list' && ccGatewayTarget === 'create-category')
      ) {
        return {
          done: s.completedSteps,
          total: s.totalSteps,
          label: `Step 3/4 · Category ${Math.min(itemIndex + 1, Math.max(1, s.categoriesTotal))} of ${s.categoriesTotal}`,
          percent: s.percent,
        };
      }
      if (
        phase === 'cost-centre-create' ||
        (phase === 'gateway' && ccGatewayTarget === 'create-centre') ||
        (phase === 'master-list' && ccGatewayTarget === 'create-centre')
      ) {
        return {
          done: s.completedSteps,
          total: s.totalSteps,
          label: `Step 3/4 · Centre ${Math.min(itemIndex + 1, Math.max(1, s.centresTotal))} of ${s.centresTotal}`,
          percent: s.percent,
        };
      }
      return {
        done: s.completedSteps,
        total: s.totalSteps,
        label: `Step 4/4 · Entry ${Math.min(itemIndex + 1, Math.max(1, s.vouchersTotal))} of ${s.vouchersTotal}`,
        percent: s.percent,
      };
    }
    if (voucherCase) {
      const s = getVoucherCaseStats(voucherCase, progress);
      const totalSteps = 1 + voucherLedgerStats.total + s.total;
      const doneSteps =
        (voucherLedgerStats.companyDone ? 1 : 0) + voucherLedgerStats.completed + s.completed;
      const percent = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;
      if (phase === 'company-create') {
        return {
          done: doneSteps,
          total: totalSteps,
          label: 'Step 1/3 · Company Setup',
          percent,
        };
      }
      if (
        briefingKind === 'tx-ledger' ||
        phase === 'master-list' ||
        phase === 'ledger-create' ||
        (phase === 'gateway' && voucherGatewayTarget === 'create')
      ) {
        return {
          done: doneSteps,
          total: totalSteps,
          label: `Step 2/3 · Tx ${Math.min(txLedgerStepIdx + 1, txLedgerPlan.length)} of ${txLedgerPlan.length}`,
          percent,
        };
      }
      return {
        done: doneSteps,
        total: totalSteps,
        label: `Step 3/3 · Entry ${Math.min(itemIndex + 1, s.total)} of ${s.total}`,
        percent,
      };
    }
    return { done: 0, total: 1, label: '', percent: 0 };
  }, [
    briefingKind,
    ccGatewayTarget,
    costCenterAssignment,
    groupAssignment,
    itemIndex,
    ledgerAssignment,
    phase,
    progress,
    txLedgerPlan.length,
    txLedgerStepIdx,
    voucherCase,
    voucherGatewayTarget,
    voucherLedgerStats,
  ]);

  const activeCompanyName =
    activeCompany?.name ?? voucherCase?.companyName ?? '';
  const activeFyRange = activeCompany ? `1-Apr-${activeCompany.financialYear.slice(2, 4)} to 31-Mar-${activeCompany.financialYear.slice(5, 7)}` : '1-Apr-26 to 31-Mar-27';

  const screenType: ScreenType =
    phase === 'company-create'
      ? 'company-creation'
      : phase === 'select-company' || phase === 'gateway'
        ? 'gateway'
        : phase === 'master-list'
          ? 'master-creation'
          : phase === 'group-create'
            ? 'group-creation'
            : phase === 'ledger-create'
              ? 'ledger-creation'
              : phase === 'cost-category-create'
                ? 'cost-category-creation'
                : phase === 'cost-centre-create'
                  ? 'cost-centre-creation'
                  : 'voucher-journal';

  const subBarTitle =
    phase === 'company-create'
      ? 'Company Creation'
      : phase === 'select-company'
        ? 'Select Company'
        : phase === 'gateway'
          ? 'Gateway of Tally'
          : phase === 'master-list'
            ? 'List of Masters'
            : phase === 'group-create'
              ? 'Group Creation'
              : phase === 'ledger-create'
                ? 'Ledger Creation'
                : phase === 'cost-category-create'
                  ? 'Cost Category Creation'
                  : phase === 'cost-centre-create'
                    ? 'Cost Centre Creation'
                    : 'Accounting Voucher Creation';

  // Floating WalkthroughOverlay step descriptor (ONE item at a time!)
  const { overlayStep, highlightTarget, overlayNote } = useMemo((): {
    overlayStep: DemoStep;
    highlightTarget: string | undefined;
    overlayNote?: string;
  } => {
    const baseHotspot = { top: 0, left: 0, width: 0, height: 0 };

    if (phase === 'company-create' && activeCompany) {
      const fieldMeta: Record<typeof companySubField, { title: string; instr: string; key: string; hint?: string }> = {
        companyName: {
          title: 'Enter Company Name',
          instr: `Type "${activeCompany.name}" and press Enter.`,
          key: 'Enter',
        },
        address: {
          title: 'Mailing Address (Optional)',
          instr: 'Press Enter to continue, or click Show Hint to enter the sample address.',
          key: 'Enter',
          hint: activeCompany.address,
        },
        state: {
          title: 'Select State',
          instr: `Choose "${defaultCompanyState}" from List of States.`,
          key: 'Enter',
        },
        email: {
          title: 'E-mail (Optional)',
          instr: 'Press Enter to continue, or click Show Hint to enter the sample e-mail.',
          key: 'Enter',
          hint: activeCompany.email,
        },
        fyFrom: {
          title: 'Financial Year From',
          instr: `Confirm "${activeCompany.fyStartDate}" (FY ${activeCompany.financialYear}) and press Enter.`,
          key: 'Enter',
        },
        accept: {
          title: 'Accept Company',
          instr: `Press Ctrl+A or click A: Accept to create ${activeCompany.name}.`,
          key: 'Ctrl+A',
        },
      };
      const fm = fieldMeta[companySubField];
      return {
        highlightTarget: companySubField,
        overlayStep: {
          id: 'co-step',
          screenType: 'company-creation',
          screenshotUrl: null,
          title: fm.title,
          instruction: fm.instr,
          shortcut: fm.key,
          hintText: fm.hint,
          hotspot: baseHotspot,
          tooltipPosition: 'right',
        },
      };
    }

    if (phase === 'select-company' && ledgerAssignment) {
      return {
        highlightTarget: 'selectCompanyTarget',
        overlayStep: {
          id: 'sel-co-step',
          screenType: 'gateway',
          screenshotUrl: null,
          title: 'Select Company',
          instruction: `Select "${ledgerAssignment.company.name}" and press Enter. Company and sub-groups are already created in 5.3.`,
          shortcut: 'Enter',
          hotspot: baseHotspot,
          tooltipPosition: 'right',
        },
      };
    }

    if (phase === 'gateway') {
      const isVchStep =
        (kind === 'vouchers' && voucherGatewayTarget === 'vouchers') ||
        (kind === 'cost-centers' && ccGatewayTarget === 'vouchers');
      const isVchLedgerStep = kind === 'vouchers' && voucherGatewayTarget === 'create';
      const isCcMasterStep = kind === 'cost-centers' && ccGatewayTarget !== 'vouchers';
      const ccStepLabel =
        ccGatewayTarget === 'create-ledger'
          ? 'create Ledgers'
          : ccGatewayTarget === 'create-category'
            ? 'create Cost Categories'
            : 'create Cost Centres';
      return {
        highlightTarget: isVchStep ? 'gwVouchers' : 'gwCreate',
        overlayStep: {
          id: 'gw-step',
          screenType: 'gateway',
          screenshotUrl: null,
          title: isVchStep ? 'Open Vouchers' : 'Open Master Creation',
          instruction: isVchStep
            ? kind === 'cost-centers'
              ? 'All masters are ready. Click Vouchers or press V to start recording entries with cost centres.'
              : 'All ledgers are ready. Click Vouchers or press V to start recording entries.'
            : isVchLedgerStep
              ? `Create ${voucherLedgerStats.total - voucherLedgerStats.completed} remaining ledger${voucherLedgerStats.total - voucherLedgerStats.completed === 1 ? '' : 's'} — click Create or press C.`
              : isCcMasterStep
                ? `Click Create or press C to ${ccStepLabel}.`
                : 'Click Create or press C on Gateway of Tally.',
          shortcut: isVchStep ? 'V' : 'C',
          hotspot: baseHotspot,
          tooltipPosition: 'left',
        },
      };
    }

    if (phase === 'master-list') {
      if (kind === 'cost-centers') {
        const target =
          ccGatewayTarget === 'create-ledger'
            ? 'masterLedger'
            : ccGatewayTarget === 'create-category'
              ? 'masterCostCategory'
              : 'masterCostCentre';
        const title =
          ccGatewayTarget === 'create-ledger'
            ? 'Select Ledger'
            : ccGatewayTarget === 'create-category'
              ? 'Select Cost Category'
              : 'Select Cost Centre';
        const instruction =
          ccGatewayTarget === 'create-ledger'
            ? 'Click Ledger or press Enter to create ledgers one by one. (Cash is already pre-created.)'
            : ccGatewayTarget === 'create-category'
              ? 'Click Cost Category or press Enter to create Cost Categories one by one.'
              : 'Click Cost Centre or press Enter to create Cost Centres under each category.';
        return {
          highlightTarget: target,
          overlayStep: {
            id: 'ml-step',
            screenType: 'master-creation',
            screenshotUrl: null,
            title,
            instruction,
            shortcut: 'Enter',
            hotspot: baseHotspot,
            tooltipPosition: 'right',
          },
        };
      }
      const isGroup = kind === 'groups';
      return {
        highlightTarget: isGroup ? 'masterGroup' : 'masterLedger',
        overlayStep: {
          id: 'ml-step',
          screenType: 'master-creation',
          screenshotUrl: null,
          title: isGroup ? 'Select Group' : 'Select Ledger',
          instruction: isGroup
            ? 'Click Group or press Enter to create Accounting Sub-Groups one by one.'
            : kind === 'vouchers'
              ? 'Click Ledger or press Enter to create ledgers one by one. (Cash is already pre-created.)'
              : 'Click Ledger or press Enter to create ledgers one by one.',
          shortcut: 'Enter',
          hotspot: baseHotspot,
          tooltipPosition: 'right',
        },
      };
    }

    if (phase === 'group-create' && groupAssignment && currentGroupTask) {
      if (masterSubStep === 'name') {
        return {
          highlightTarget: 'groupName',
          overlayStep: {
            id: currentGroupTask.id,
            screenType: 'group-creation',
            screenshotUrl: null,
            title: currentGroupTask.subGroupName,
            instruction: `Type the exact sub-group name "${currentGroupTask.subGroupName}" and press Enter.`,
            shortcut: 'Enter',
            hintText: `Primary Group: ${currentGroupTask.primaryGroup}`,
            hotspot: baseHotspot,
            tooltipPosition: 'right',
          },
        };
      }
      if (masterSubStep === 'under') {
        return {
          highlightTarget: 'groupUnder',
          overlayStep: {
            id: currentGroupTask.id,
            screenType: 'group-creation',
            screenshotUrl: null,
            title: 'Select Primary Group',
            instruction: `Choose the right Primary Group for "${currentGroupTask.subGroupName}" from List of Groups.`,
            shortcut: 'Enter',
            hintText: `Select "${currentGroupTask.primaryGroup}" under Under.`,
            hotspot: baseHotspot,
            tooltipPosition: 'bottom',
          },
        };
      }
      return {
        highlightTarget: 'accept',
        overlayStep: {
          id: currentGroupTask.id,
          screenType: 'group-creation',
          screenshotUrl: null,
          title: 'Save & Next Group',
          instruction: `Press Ctrl+A or click A: Accept to save "${currentGroupTask.subGroupName}".`,
          shortcut: 'Ctrl+A',
          hotspot: baseHotspot,
          tooltipPosition: 'top',
        },
      };
    }

    if (phase === 'cost-category-create' && costCenterAssignment && currentCostCategoryTask) {
      if (ccCategorySubStep === 'ccCatName') {
        return {
          highlightTarget: 'ccCatName',
          overlayStep: {
            id: currentCostCategoryTask.id,
            screenType: 'cost-category-creation',
            screenshotUrl: null,
            title: currentCostCategoryTask.name,
            instruction: `Type Cost Category Name "${currentCostCategoryTask.name}" and press Enter.`,
            shortcut: 'Enter',
            hintText: `Category: ${currentCostCategoryTask.name}`,
            hotspot: baseHotspot,
            tooltipPosition: 'right',
          },
        };
      }
      if (ccCategorySubStep === 'ccCatRev') {
        return {
          highlightTarget: 'ccCatRev',
          overlayStep: {
            id: currentCostCategoryTask.id,
            screenType: 'cost-category-creation',
            screenshotUrl: null,
            title: 'Allocate Revenue Items',
            instruction: `Set Allocate Revenue Items to "${currentCostCategoryTask.allocateRevenue ? 'Yes' : 'No'}" and press Enter.`,
            shortcut: 'Enter',
            hotspot: baseHotspot,
            tooltipPosition: 'right',
          },
        };
      }
      if (ccCategorySubStep === 'ccCatNonRev') {
        return {
          highlightTarget: 'ccCatNonRev',
          overlayStep: {
            id: currentCostCategoryTask.id,
            screenType: 'cost-category-creation',
            screenshotUrl: null,
            title: 'Allocate Non-revenue items',
            instruction: `Set Allocate Non-revenue items to "${currentCostCategoryTask.allocateNonRevenue ? 'Yes' : 'No'}" and press Enter.`,
            shortcut: 'Enter',
            hotspot: baseHotspot,
            tooltipPosition: 'right',
          },
        };
      }
      return {
        highlightTarget: 'accept',
        overlayStep: {
          id: currentCostCategoryTask.id,
          screenType: 'cost-category-creation',
          screenshotUrl: null,
          title: 'Accept Cost Category',
          instruction: `Press Ctrl+A or click A: Accept to save "${currentCostCategoryTask.name}".`,
          shortcut: 'Ctrl+A',
          hotspot: baseHotspot,
          tooltipPosition: 'top',
        },
      };
    }

    if (phase === 'cost-centre-create' && costCenterAssignment && currentCostCentreTask) {
      if (ccCentreSubStep === 'ccCtrCategory') {
        return {
          highlightTarget: 'ccCtrCategory',
          overlayStep: {
            id: currentCostCentreTask.id,
            screenType: 'cost-centre-creation',
            screenshotUrl: null,
            title: 'Select Category',
            instruction: `Select Cost Category "${currentCostCentreTask.category}" from List of Categories.`,
            shortcut: 'Enter',
            hintText: `Category: ${currentCostCentreTask.category}`,
            hotspot: baseHotspot,
            tooltipPosition: 'bottom',
          },
        };
      }
      if (ccCentreSubStep === 'ccCtrName') {
        return {
          highlightTarget: 'ccCtrName',
          overlayStep: {
            id: currentCostCentreTask.id,
            screenType: 'cost-centre-creation',
            screenshotUrl: null,
            title: currentCostCentreTask.name,
            instruction: `Type Cost Centre Name "${currentCostCentreTask.name}" and press Enter.`,
            shortcut: 'Enter',
            hintText: `Under: ${currentCostCentreTask.under}`,
            hotspot: baseHotspot,
            tooltipPosition: 'right',
          },
        };
      }
      return {
        highlightTarget: 'accept',
        overlayStep: {
          id: currentCostCentreTask.id,
          screenType: 'cost-centre-creation',
          screenshotUrl: null,
          title: 'Accept Cost Centre',
          instruction: `Press Ctrl+A or click A: Accept to save "${currentCostCentreTask.name}".`,
          shortcut: 'Ctrl+A',
          hotspot: baseHotspot,
          tooltipPosition: 'top',
        },
      };
    }

    if (
      phase === 'ledger-create' &&
      (ledgerAssignment || voucherCase || costCenterAssignment) &&
      currentLedgerTask
    ) {
      const isVchLedger = kind === 'vouchers' || kind === 'cost-centers';
      if (masterSubStep === 'name') {
        return {
          highlightTarget: 'ledgerName',
          overlayStep: {
            id: currentLedgerTask.id,
            screenType: 'ledger-creation',
            screenshotUrl: null,
            title: currentLedgerTask.ledgerName,
            instruction: `Type "${currentLedgerTask.ledgerName}" and press Enter.`,
            shortcut: 'Enter',
            hintText: isVchLedger
              ? `Under: ${currentLedgerTask.primaryGroup}\nNote: Cash is pre-created by default in TallyPrime.`
              : `Sub-Group: ${currentLedgerTask.subGroupName} (${currentLedgerTask.primaryGroup})`,
            hotspot: baseHotspot,
            tooltipPosition: 'bottom',
          },
        };
      }
      if (masterSubStep === 'under') {
        return {
          highlightTarget: 'ledgerUnder',
          overlayStep: {
            id: currentLedgerTask.id,
            screenType: 'ledger-creation',
            screenshotUrl: null,
            title: isVchLedger ? 'Select Under Group' : 'Select Sub-Group',
            instruction: isVchLedger
              ? `Select "${currentLedgerTask.primaryGroup}" from List of Groups.`
              : `Choose the sub-group for "${currentLedgerTask.ledgerName}" from List of Groups.`,
            shortcut: 'Enter',
            hintText: isVchLedger
              ? `Under group for "${currentLedgerTask.ledgerName}": ${currentLedgerTask.primaryGroup}.`
              : `Select "${currentLedgerTask.subGroupName}" (${currentLedgerTask.primaryGroup}).`,
            hotspot: baseHotspot,
            tooltipPosition: 'bottom',
          },
        };
      }
      return {
        highlightTarget: 'accept',
        overlayStep: {
          id: currentLedgerTask.id,
          screenType: 'ledger-creation',
          screenshotUrl: null,
          title: 'Save & Next Ledger',
          instruction: `Press Ctrl+A or click A: Accept to save "${currentLedgerTask.ledgerName}".`,
          shortcut: 'Ctrl+A',
          hotspot: baseHotspot,
          tooltipPosition: 'top',
        },
      };
    }

    if (phase === 'voucher-entry' && currentVoucherTask && voucherGuidance) {
      const baseHint = buildVoucherHintText(currentVoucherTask);
      const hintWithNote = currentVoucherTask.note
        ? `${baseHint}\nNote: ${currentVoucherTask.note}`
        : baseHint;
      return {
        highlightTarget: voucherGuidance.target,
        overlayStep: {
          id: currentVoucherTask.id,
          screenType: 'voucher-journal',
          screenshotUrl: null,
          title: voucherGuidance.title,
          instruction: voucherGuidance.instruction,
          shortcut: voucherGuidance.shortcut,
          hintText: hintWithNote,
          hotspot: baseHotspot,
          tooltipPosition: 'bottom',
        },
      };
    }

    return {
      highlightTarget: undefined,
      overlayStep: {
        id: 'fallback',
        screenType,
        screenshotUrl: null,
        title: 'Continue',
        instruction: 'Complete the active TallyPrime step.',
        shortcut: 'Enter',
        hotspot: baseHotspot,
        tooltipPosition: 'right',
      },
    };
  }, [
    activeCompany,
    ccCategorySubStep,
    ccCentreSubStep,
    ccGatewayTarget,
    companySubField,
    costCenterAssignment,
    currentCostCategoryTask,
    currentCostCentreTask,
    currentGroupTask,
    currentLedgerTask,
    currentVoucherTask,
    defaultCompanyState,
    groupAssignment,
    kind,
    ledgerAssignment,
    masterSubStep,
    phase,
    screenType,
    voucherCase,
    voucherGatewayTarget,
    voucherGuidance,
    voucherLedgerStats.completed,
    voucherLedgerStats.total,
  ]);

  const showBottomBar =
    phase === 'select-company' ||
    phase === 'company-create' ||
    phase === 'group-create' ||
    phase === 'ledger-create' ||
    phase === 'cost-category-create' ||
    phase === 'cost-centre-create' ||
    phase === 'voucher-entry';

  const nextAssignment = getNextAssignment(kind, assignmentId);
  const popupStateKey = `${stateListOpen ? 's1' : 's0'}-${rightListTarget ?? 'r0'}-${f10Open ? 'f1' : 'f0'}-${f2ModalOpen ? 'd1' : 'd0'}-${billModalOpen ? 'b1' : 'b0'}-${costAllocModalOpen ? 'c1' : 'c0'}-${acceptConfirmOpen ? 'a1' : 'a0'}`;

  const activeBillSummary = useMemo(() => {
    if (!currentVoucherTask?.billRef) return undefined;
    const party = currentVoucherTask.billPartyLedger;
    const match = pendingBills.find(
      (b) => b.billRef.toLowerCase() === currentVoucherTask.billRef?.toLowerCase(),
    );
    const partyAmount = voucherLines
      .find((l) => party && normalizeLabel(l.ledger) === normalizeLabel(party))
      ?.amount;
    const parsedAmt = partyAmount ? parseInrAmount(partyAmount) : NaN;
    return {
      enabled: true,
      confirmed: billConfirmed,
      partyLedger: party,
      refType: billRefType,
      refNo: billRef,
      amount: Number.isFinite(parsedAmt) ? parsedAmt : undefined,
      side: voucherLines.find((l) => party && normalizeLabel(l.ledger) === normalizeLabel(party))?.side,
      pendingNote:
        billRefType === 'Agst Ref' && match ? `Pending: ₹${formatInr(match.pending)}` : undefined,
    };
  }, [billConfirmed, billRef, billRefType, currentVoucherTask, pendingBills, voucherLines]);

  const renderScreen = () => {
    if (phase === 'company-create') {
      return (
        <TallyCompanyCreationScreen
          formState={companyForm}
          activeField={companySubField}
          highlightTarget={highlightTarget}
          isStateListOpen={stateListOpen}
          onToggleStateList={() =>
            stateListOpen ? setStateListOpen(false) : openStateList('')
          }
          onFieldChange={(k, v) => {
            setValidationError(null);
            setCompanyForm((prev) => ({
              ...prev,
              [k]: v,
              ...(k === 'fyFrom' ? { booksFrom: v } : {}),
            }));
          }}
          onTargetClick={() => {
            if (companySubField === 'fyFrom') setCompanySubField('accept');
          }}
        />
      );
    }
    if (phase === 'select-company' && ledgerAssignment) {
      return (
        <TallySelectCompanyScreen
          companies={filteredSelectCompanies}
          expectedCompanyId={ledgerAssignment.id}
          highlightedIndex={selectCompanyHighlightedIndex}
          searchQuery={selectCompanySearchQuery}
          highlightTarget={highlightTarget}
          onHighlightIndexChange={setSelectCompanyHighlightedIndex}
          onSelectCompany={handleChooseSelectCompany}
        />
      );
    }
    if (phase === 'gateway') {
      return (
        <TallyGatewayScreen
          companyName={activeCompanyName}
          showCompanyDropdown={false}
          highlightTarget={highlightTarget}
          onSelectGatewayCreate={
            highlightTarget === 'gwCreate' ? () => setPhase('master-list') : undefined
          }
          onSelectGatewayVouchers={
            highlightTarget === 'gwVouchers' ? openVoucherEntryStep : undefined
          }
        />
      );
    }
    if (phase === 'master-list') {
      return (
        <TallyMasterCreationScreen
          companyName={activeCompanyName}
          financialYear={activeFyRange}
          highlightTarget={highlightTarget}
          onSelectGroup={
            highlightTarget === 'masterGroup'
              ? () => {
                  setPhase('group-create');
                  setMasterSubStep('name');
                }
              : undefined
          }
          onSelectLedger={
            highlightTarget === 'masterLedger' ? openVoucherLedgerStep : undefined
          }
          onSelectCostCategory={
            highlightTarget === 'masterCostCategory' ? openCostCategoryStep : undefined
          }
          onSelectCostCentre={
            highlightTarget === 'masterCostCentre' ? openCostCentreStep : undefined
          }
        />
      );
    }
    if (phase === 'group-create') {
      return (
        <TallyGroupCreationScreen
          companyName={activeCompanyName}
          financialYear={activeFyRange}
          formState={masterForm}
          activeField={masterSubStep === 'name' ? 'groupName' : masterSubStep === 'under' ? 'groupUnder' : undefined}
          highlightTarget={highlightTarget}
          openListKey={rightListTarget}
          onFieldChange={(k, v) => {
            setValidationError(null);
            setMasterForm((p) => ({ ...p, [k]: v }));
          }}
          onToggleList={(key) =>
            rightListTarget === key ? setRightListTarget(null) : openRightList(key, '')
          }
        />
      );
    }
    if (phase === 'ledger-create') {
      const selectedSub = masterForm.ledgerUnder || '';
      const parentGroup = kind === 'ledgers' ? parentPrimaryMap[selectedSub] : undefined;
      return (
        <TallyLedgerCreationScreen
          mode="standard"
          parentPrimaryGroup={parentGroup}
          fyStartDate={activeCompany?.fyStartDate ?? '1-Apr-26'}
          companyState={defaultCompanyState}
          formState={masterForm}
          activeField={masterSubStep === 'name' ? 'ledgerName' : masterSubStep === 'under' ? 'ledgerUnder' : undefined}
          highlightTarget={highlightTarget}
          openListKey={rightListTarget}
          onFieldChange={(k, v) => {
            setValidationError(null);
            setMasterForm((p) => ({ ...p, [k]: v }));
          }}
          onToggleList={(key) =>
            rightListTarget === key ? setRightListTarget(null) : openRightList(key, '')
          }
        />
      );
    }
    if (phase === 'cost-category-create') {
      return (
        <TallyCostCategoryCreationScreen
          companyName={activeCompanyName}
          financialYear={activeFyRange}
          formState={ccCategoryForm}
          activeField={ccCategorySubStep}
          highlightTarget={highlightTarget}
          onFieldFocus={(f) => setCcCategorySubStep(f)}
          onFieldChange={(k, v) => {
            setValidationError(null);
            setCcCategoryForm((p) => ({
              ...p,
              [k]: v,
            }));
          }}
        />
      );
    }
    if (phase === 'cost-centre-create') {
      return (
        <TallyCostCentreCreationScreen
          companyName={activeCompanyName}
          financialYear={activeFyRange}
          formState={ccCentreForm}
          activeField={ccCentreSubStep}
          highlightTarget={highlightTarget}
          openListKey={rightListTarget}
          onFieldChange={(k, v) => {
            setValidationError(null);
            setCcCentreForm((p) => ({ ...p, [k]: v }));
          }}
          onToggleCategoryList={() =>
            rightListTarget === 'ccCtrCategory'
              ? setRightListTarget(null)
              : openRightList('ccCtrCategory', '')
          }
        />
      );
    }
    return (
      <TallyAccountingVoucherScreen
        voucherType={voucherType}
        voucherNo={String(currentVoucherTask?.order ?? itemIndex + 1)}
        dateValue={voucherDate}
        lines={voucherLines}
        narration={narration}
        highlightTarget={highlightTarget}
        openListTarget={rightListTarget}
        acceptConfirmOpen={acceptConfirmOpen}
        isOverlayOpen={Boolean(
          rightListTarget || acceptConfirmOpen || f10Open || f2ModalOpen || billModalOpen || costAllocModalOpen,
        )}
        billAllocation={activeBillSummary}
        costAllocationsByLineId={costAllocationsByLineId}
        onCostAllocationClick={(lineId) => {
          setPendingCostAllocLineId(lineId);
          setCostAllocModalOpen(true);
        }}
        onDateClick={handleOpenF2}
        onLedgerClick={(lineId) =>
          rightListTarget === lineId ? setRightListTarget(null) : openRightList(lineId, '')
        }
        onSideToggle={handleToggleLineSide}
        onAmountChange={(lineId, val) => {
          setValidationError(null);
          setAcceptConfirmOpen(false);
          setVoucherLines((prev) =>
            prev.map((l) => (l.id === lineId ? { ...l, amount: val } : l)),
          );
        }}
        onAmountEnter={(lineId) => advanceAfterVoucherLine(lineId)}
        onNarrationChange={(val) => {
          setValidationError(null);
          setAcceptConfirmOpen(false);
          setNarration(val);
        }}
        onNarrationEnter={handleAccept}
        onBillClick={() => setBillModalOpen(true)}
        onConfirmAccept={handleAccept}
        onCancelAccept={() => {
          setAcceptConfirmOpen(false);
          window.requestAnimationFrame(() => {
            document.getElementById('vch-narration')?.focus();
          });
        }}
        getCurBalance={(name) => {
          const pb = pendingBills.find(
            (b) => normalizeLabel(b.party) === normalizeLabel(name),
          );
          if (!pb) return undefined;
          return `${formatInr(pb.pending)} ${pb.side}`;
        }}
      />
    );
  };

  if (!groupAssignment && !ledgerAssignment && !voucherCase && !costCenterAssignment) {
    return null;
  }

  return (
    <div
      ref={stageContainerRef}
      className="fixed inset-0 z-50 bg-[#1f262e] flex flex-col overflow-hidden"
    >
      {/* Slim Windows 11 Fluent 2 Player Bar — shows bold black Transaction No. & text during Voucher Entry */}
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

          {phase === 'voucher-entry' && currentVoucherTask ? (
            <h1 className="text-[12.5px] font-bold text-black leading-snug line-clamp-2">
              <span className="tabular-nums mr-1.5">
                {currentVoucherTask.order}.
              </span>
              {currentVoucherTask.date ? (
                <span className="mr-1.5 tabular-nums">[{currentVoucherTask.date}]</span>
              ) : null}
              {currentVoucherTask.description}
            </h1>
          ) : (
            <h1 className="text-[12.5px] font-semibold truncate">{headerTitle}</h1>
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
              {stats.label}
            </span>
          </div>

          <button
            type="button"
            onClick={handleSkipStep}
            disabled={completedModalOpen}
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

      {/* Main Centered TallyPrime 16:9 Stage (zero clipping!) */}
      <main className="flex-1 min-h-0 flex items-center justify-center p-2 overflow-hidden">
        <div
          ref={stageRef}
          style={{ width: 'min(100%, calc((100dvh - 54px) * 16 / 9), 1520px)' }}
          className="relative aspect-[16/9] min-w-0 bg-white shadow-2xl border border-black/40 flex flex-col overflow-hidden rounded-[2px]"
        >
          <TallyTopBar
            screenType={screenType}
            subTitle={subBarTitle}
            companyHeaderLabel={phase === 'gateway' || phase === 'select-company' ? '' : activeCompanyName}
            highlightTarget={highlightTarget}
            onCloseSubHeader={
              phase === 'group-create' ||
              phase === 'ledger-create' ||
              phase === 'cost-category-create' ||
              phase === 'cost-centre-create'
                ? () => setPhase('master-list')
                : phase === 'voucher-entry' || phase === 'master-list'
                  ? () => setPhase('gateway')
                  : onClose
            }
          />

          <div className="flex-1 flex min-h-0">
            <div className="relative flex-1 flex flex-col min-w-0 min-h-0">
              {renderScreen()}

              {showBottomBar && (
                <TallyBottomBar
                  quitOnly={phase === 'select-company'}
                  showDelete={
                    phase === 'group-create' ||
                    phase === 'ledger-create' ||
                    phase === 'cost-category-create' ||
                    phase === 'cost-centre-create' ||
                    phase === 'voucher-entry'
                  }
                  showCancel={phase === 'voucher-entry'}
                  highlightTarget={highlightTarget}
                  onAccept={handleAccept}
                  onQuit={() => {
                    if (
                      phase === 'group-create' ||
                      phase === 'ledger-create' ||
                      phase === 'cost-category-create' ||
                      phase === 'cost-centre-create'
                    ) {
                      setPhase('master-list');
                    } else if (phase === 'voucher-entry') {
                      setPhase('gateway');
                    } else {
                      onClose();
                    }
                  }}
                />
              )}

              {/* Right-docked List of States (Company Setup) */}
              {phase === 'company-create' && stateListOpen && (
                <TallyListOfStatesPanel
                  options={filteredStates}
                  highlightedIndex={stateHighlightedIndex}
                  selectedValue={companyForm.state || 'Not Applicable'}
                  searchQuery={stateSearchQuery}
                  onSearchChange={(q) => {
                    setStateSearchQuery(q);
                    const list = filterByPrefix(STATE_LIST_OPTIONS, q);
                    setStateHighlightedIndex(list.length > 0 ? 0 : -1);
                  }}
                  onHighlightIndexChange={setStateHighlightedIndex}
                  onSelect={(val) => {
                    setCompanyForm((p) => ({ ...p, state: val }));
                    setStateListOpen(false);
                    setStateSearchQuery('');
                    setCompanySubField('email');
                  }}
                  onClose={() => {
                    setStateListOpen(false);
                    setStateSearchQuery('');
                  }}
                />
              )}

              {/* Right-docked authentic TallyPrime List of Groups / Ledger Accounts */}
              {rightListTarget && (
                <TallyRightListPanel
                  title={
                    phase === 'voucher-entry'
                      ? 'List of Ledger Accounts'
                      : phase === 'cost-centre-create'
                        ? 'List of Categories'
                        : 'List of Groups'
                  }
                  options={filteredRightList}
                  highlightedIndex={rightListHighlightedIndex}
                  selectedValue={
                    phase === 'group-create'
                      ? masterForm.groupUnder || ''
                      : phase === 'ledger-create'
                        ? masterForm.ledgerUnder || ''
                        : phase === 'cost-centre-create'
                          ? ccCentreForm.category || ''
                          : voucherLines.find((l) => l.id === rightListTarget)?.ledger || ''
                  }
                  searchQuery={rightListSearchQuery}
                  diamondValues={
                    phase === 'group-create'
                      ? ['Primary']
                      : phase === 'cost-centre-create'
                        ? ['Primary Cost Category']
                        : []
                  }
                  utilityLinks={
                    phase === 'voucher-entry' ? ['Create', 'Show More'] : ['Create']
                  }
                  onSearchChange={(q) => {
                    const next = applyListSearchChange(
                      activeListOptions,
                      q,
                      rightListSearchMode,
                    );
                    setRightListSearchQuery(next.query);
                    setRightListHighlightedIndex(next.highlightedIndex);
                  }}
                  onHighlightIndexChange={setRightListHighlightedIndex}
                  onSelect={handleSelectRightListOption}
                  onClose={() => {
                    const prevTarget = rightListTarget;
                    setRightListTarget(null);
                    setRightListSearchQuery('');
                    const focusId =
                      prevTarget === 'groupUnder'
                        ? 'group-under'
                        : prevTarget === 'ledgerUnder'
                          ? 'ledger-under'
                          : prevTarget === 'ccCtrCategory'
                            ? 'cc-ctr-cat'
                            : prevTarget
                              ? `vch-ledger-${prevTarget}`
                              : null;
                    if (focusId) {
                      window.requestAnimationFrame(() => {
                        document.getElementById(focusId)?.focus();
                      });
                    }
                  }}
                />
              )}

              {/* Authentic F10: List of Voucher Types popup */}
              {phase === 'voucher-entry' && f10Open && (
                <div className="absolute inset-0 bg-[#64748b]/40 z-30 flex items-start justify-center pt-10 tally-stage-font">
                  <div className="w-[290px] bg-[#e6f2fa] border border-[#4f7ba5] shadow-xl">
                    <div className="bg-[#2c649c] text-white px-2.5 py-1 text-[11px] font-semibold flex items-center justify-between">
                      <span>List of Voucher Types</span>
                      <button
                        type="button"
                        onClick={() => setF10Open(false)}
                        className="text-white/85 hover:text-white cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                    <div className="py-1">
                      <div className="px-3 py-0.5 text-[9.5px] font-bold text-[#111827]">
                        Accounting Vouchers
                      </div>
                      {OTHER_VOUCHER_OPTIONS.map((opt) => (
                        <button
                          key={opt.kind}
                          type="button"
                          onClick={() => handleSelectVoucherKind(opt.kind)}
                          className={`w-full px-3 py-1 text-left text-[10.5px] flex items-center justify-between cursor-pointer ${
                            voucherType === opt.kind
                              ? 'bg-[#ffc93c] text-[#111827] font-semibold'
                              : 'text-[#111827] hover:bg-[#cde3f5]'
                          }`}
                        >
                          <span>{opt.kind}</span>
                          <span className="font-mono text-[9.5px] text-[#1d5b91]">
                            {opt.shortcut}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Authentic F2: Voucher Date dialog */}
              {phase === 'voucher-entry' && f2ModalOpen && (
                <div className="absolute inset-0 bg-[#64748b]/40 z-30 flex items-center justify-center tally-stage-font">
                  <div className="w-[290px] bg-white border border-[#4f7ba5] shadow-xl">
                    <div className="bg-[#2c649c] text-white px-2.5 py-1 text-[11px] font-semibold">
                      Voucher Date (F2)
                    </div>
                    <div className="p-3 space-y-2.5 text-[11px]">
                      <div className="flex items-center gap-2">
                        <label htmlFor="f2-date-input" className="w-[82px] text-[#111827]">
                          Date
                        </label>
                        <span className="mr-1">:</span>
                        <input
                          id="f2-date-input"
                          type="text"
                          autoFocus
                          value={f2DraftDate}
                          onChange={(e) => setF2DraftDate(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveF2();
                          }}
                          placeholder="e.g. 05 Oct 2010"
                          className="flex-1 h-[22px] px-1.5 bg-[#fdf2c6] border border-[#2c649c] font-bold tabular-nums outline-none"
                        />
                      </div>
                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setF2ModalOpen(false)}
                          className="px-3 py-1 text-[10.5px] border border-[#9fbcd6] bg-[#eef6fc] hover:bg-[#dcebf7] cursor-pointer"
                        >
                          Esc: Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveF2}
                          className="px-3 py-1 text-[10.5px] bg-[#2c649c] text-white font-semibold hover:bg-[#235282] cursor-pointer"
                        >
                          Enter: Set
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Authentic Bill-wise Details modal with Method of Adj. dropdown */}
              {phase === 'voucher-entry' && billModalOpen && (
                <TallyBillWiseModal
                  partyName={currentVoucherTask?.billPartyLedger ?? 'Party'}
                  amount={
                    activeBillSummary?.amount ??
                    currentVoucherTask?.debitLines.reduce((s, d) => s + d.amount, 0) ??
                    0
                  }
                  side={activeBillSummary?.side ?? 'Dr'}
                  dateValue={voucherDate}
                  billRefType={billRefType}
                  billRef={billRef}
                  pendingBills={pendingBills}
                  onChangeRefType={(mode) => setBillRefType(mode)}
                  onChangeBillRef={(val) => setBillRef(val)}
                  onAccept={() => {
                    setBillConfirmed(true);
                    setBillModalOpen(false);
                    const resumeLine = pendingBillLineId;
                    setPendingBillLineId(null);
                    if (resumeLine) {
                      window.requestAnimationFrame(() => {
                        advanceAfterVoucherLine(resumeLine, true);
                      });
                    }
                  }}
                  onClose={() => {
                    setBillModalOpen(false);
                    setPendingBillLineId(null);
                  }}
                />
              )}

              {/* Authentic Cost Centre Allocations modal (Module 5) */}
              {phase === 'voucher-entry' &&
                costAllocModalOpen &&
                pendingCostAllocLineId &&
                currentCcVoucherTask && (() => {
                  const targetLine = voucherLines.find((l) => l.id === pendingCostAllocLineId);
                  const lineAmt =
                    targetLine && targetLine.amount
                      ? parseInrAmount(targetLine.amount) || 0
                      : currentCcVoucherTask.debitLines.reduce((s, d) => s + d.amount, 0);
                  return (
                    <TallyCostAllocationsModal
                      ledgerName={
                        targetLine?.ledger || currentCcVoucherTask.allocationLedger || 'Ledger'
                      }
                      amount={lineAmt}
                      side={targetLine?.side ?? 'Dr'}
                      availableCategories={
                        costCenterAssignment?.costCategories.map((c) => c.name) ?? []
                      }
                      centresByCategory={ccCentresByCategory}
                      initialEntries={costAllocationsByLineId[pendingCostAllocLineId]}
                      expectedEntries={currentCcVoucherTask.costAllocations}
                      onAccept={(entries) => {
                        const resumeLine = pendingCostAllocLineId;
                        setCostAllocationsByLineId((prev) => ({
                          ...prev,
                          [resumeLine]: entries,
                        }));
                        setCostAllocModalOpen(false);
                        setPendingCostAllocLineId(null);
                        setValidationError(null);
                        window.requestAnimationFrame(() => {
                          advanceAfterVoucherLine(resumeLine, true);
                        });
                      }}
                      onClose={() => {
                        setCostAllocModalOpen(false);
                        setPendingCostAllocLineId(null);
                      }}
                    />
                  );
                })()}
            </div>

            <TallyRightBar
              screenType={screenType}
              hideButtons={phase === 'select-company'}
              activeVoucherKey={
                phase === 'voucher-entry' ? voucherKindToShortcut(voucherType) : undefined
              }
              onTriggerShortcut={(sc) => {
                if (phase === 'voucher-entry') {
                  if (sc === 'F2') {
                    handleOpenF2();
                    return;
                  }
                  if (sc === 'F10') {
                    setF10Open((o) => !o);
                    return;
                  }
                  const mapped = voucherShortcutToKind(sc);
                  if (mapped) handleSelectVoucherKind(mapped);
                }
              }}
            />
          </div>

          {/* Authentic floating peach callout card + blue pointer arrow */}
          {!completedModalOpen && briefingKind === 'none' && (
            <WalkthroughOverlay
              step={overlayStep}
              stepIndex={itemIndex}
              totalSteps={stats.total}
              stepLabel={
                phase === 'company-create'
                  ? 'Company Setup'
                  : phase === 'select-company'
                    ? 'Select Company'
                    : phase === 'gateway'
                      ? 'Gateway of Tally'
                      : phase === 'master-list'
                        ? 'Master Creation'
                        : stats.label
              }
              highlightTarget={highlightTarget}
              stageRef={stageRef}
              validationError={validationError}
              popupStateKey={popupStateKey}
              hintVisible={hintVisible}
              onToggleHint={() => setHintVisible((v) => !v)}
              noteText={overlayNote}
            />
          )}

          {/* Full-stage Apple/iOS step briefing view */}
          {!completedModalOpen && briefingKind === 'company' && voucherCase && voucherCompany && (
            <TallyStepBriefingCard
              mode="company"
              company={voucherCompany}
              stateLabel={defaultCompanyState}
              caseCode={voucherCase.code}
              caseTitle={voucherCase.title}
              onContinue={handleContinueBriefing}
            />
          )}
          {!completedModalOpen && briefingKind === 'company' && costCenterAssignment && (
            <TallyStepBriefingCard
              mode="company"
              company={costCenterAssignment.company}
              stateLabel={defaultCompanyState}
              caseCode={costCenterAssignment.code}
              caseTitle={costCenterAssignment.title}
              stepLabel="Step 1 of 4"
              onContinue={handleContinueBriefing}
            />
          )}
          {!completedModalOpen &&
            briefingKind === 'tx-ledger' &&
            voucherCase &&
            currentTxLedgerItem && (
              <TallyStepBriefingCard
                mode="tx-ledger"
                planItem={currentTxLedgerItem}
                totalTransactions={txLedgerPlan.length}
                doneMap={progress.ledgersDone[voucherCase.id] ?? {}}
                onContinue={handleContinueBriefing}
              />
            )}
          {!completedModalOpen &&
            briefingKind === 'tx-voucher' &&
            voucherCase &&
            currentVoucherTask && (
              <TallyStepBriefingCard
                mode="tx-voucher"
                tx={currentVoucherTask}
                totalTransactions={voucherCase.transactions.length}
                onContinue={handleContinueBriefing}
              />
            )}
          {!completedModalOpen &&
            briefingKind === 'cc-ledger' &&
            costCenterAssignment &&
            currentLedgerTask && (
              <TallyStepBriefingCard
                mode="cc-ledger"
                ledger={currentLedgerTask}
                index={itemIndex}
                total={costCenterAssignment.ledgers.length}
                assignmentCode={costCenterAssignment.code}
                onContinue={handleContinueBriefing}
              />
            )}
          {!completedModalOpen &&
            briefingKind === 'cc-category' &&
            costCenterAssignment &&
            currentCostCategoryTask && (
              <TallyStepBriefingCard
                mode="cc-category"
                category={currentCostCategoryTask}
                index={itemIndex}
                total={costCenterAssignment.costCategories.length}
                assignmentCode={costCenterAssignment.code}
                onContinue={handleContinueBriefing}
              />
            )}
          {!completedModalOpen &&
            briefingKind === 'cc-centre' &&
            costCenterAssignment &&
            currentCostCentreTask && (
              <TallyStepBriefingCard
                mode="cc-centre"
                centre={currentCostCentreTask}
                index={itemIndex}
                total={costCenterAssignment.costCentres.length}
                assignmentCode={costCenterAssignment.code}
                onContinue={handleContinueBriefing}
              />
            )}
          {!completedModalOpen &&
            briefingKind === 'cc-voucher' &&
            costCenterAssignment &&
            currentCcVoucherTask && (
              <TallyStepBriefingCard
                mode="cc-voucher"
                tx={currentCcVoucherTask}
                totalTransactions={costCenterAssignment.transactions.length}
                assignmentCode={costCenterAssignment.code}
                onContinue={handleContinueBriefing}
              />
            )}

          {/* Subtle non-blocking save confirmation toast */}
          {savedToast && (
            <div
              role="status"
              aria-live="polite"
              className="pointer-events-none absolute bottom-5 left-5 z-[45] px-3.5 py-2 rounded-[10px] bg-[#1C1C1E] text-white text-[12.5px] font-medium shadow-lg flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-[#30D158] shrink-0" aria-hidden="true" />
              <span>{savedToast}</span>
            </div>
          )}

          {/* Clean completion modal */}
          {completedModalOpen && (
            <div className="absolute inset-0 bg-[#152b3d]/55 backdrop-blur-[1px] z-50 flex items-center justify-center p-4">
              <div className="w-full max-w-[400px] bg-white rounded-xl shadow-2xl border border-slate-200 p-6 text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                  <Award className="w-6 h-6 text-emerald-600" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg font-extrabold text-[#0B2342]">
                    Assignment Complete!
                  </h2>
                  <p className="text-sm text-[#475569]">
                    {groupAssignment
                      ? `You created ${groupAssignment.company.name} and all ${groupAssignment.subGroups.length} Accounting Sub-Groups.`
                      : ledgerAssignment
                        ? `You created all ${ledgerAssignment.ledgers.length} ledgers for ${ledgerAssignment.company.name}.`
                        : costCenterAssignment
                          ? `You created ${costCenterAssignment.company.name}, all masters, cost categories, cost centres, and recorded all ${costCenterAssignment.transactions.length} vouchers.`
                          : `You recorded all ${voucherCase?.transactions.length ?? 0} voucher entries for ${voucherCase?.companyName}.`}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 justify-center pt-1">
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="h-[36px] px-4 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0B2342] cursor-pointer"
                  >
                    Practice Again
                  </button>
                  {nextAssignment && onSelectAssignment ? (
                    <button
                      type="button"
                      onClick={() => onSelectAssignment(kind, nextAssignment.id)}
                      className="h-[36px] px-4 rounded-lg bg-[#0969E8] hover:bg-[#0756C2] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Next Assignment</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onClose}
                      className="h-[36px] px-4 rounded-lg bg-[#0969E8] hover:bg-[#0756C2] text-white text-xs font-bold cursor-pointer"
                    >
                      Done
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
