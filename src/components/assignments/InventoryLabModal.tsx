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
  type InventoryAssignment,
  type SavedVoucherRecord,
  type VoucherKind,
} from '../../types/assignments';
import { INVENTORY_ASSIGNMENTS } from '../../data/inventoryAssignmentData';
import {
  formatInr,
  parseInrAmount,
  validateCompanyFields,
  validateLedgerEntry,
  validateVoucherEntry,
} from '../../utils/assignmentsEngine';
import { extractStateFromAddress } from '../../utils/assignmentWalkthrough';
import {
  computeRunningStockBalances,
  formatQty,
  getInventoryAccountingLedgerOptions,
  getInventoryAssignmentStats,
  getInventoryLedgerOptions,
  getInventoryPartyOptions,
  validateGodownEntry,
  validateItemInvoiceEntry,
  validateStockCategoryEntry,
  validateStockGroupEntry,
  validateStockItemEntry,
  validateUnitEntry,
  type InvoiceDraftLine,
} from '../../utils/inventoryEngine';
import {
  computeInventoryWalkthroughGuide,
  getInventoryFieldSequence,
  validateInventoryField,
  type InventoryLabStage,
  type InventoryWalkthroughInput,
} from '../../utils/inventoryWalkthrough';
import { TallyBottomBar, TallyRightBar, TallyTopBar } from '../tally/TallyChrome';
import { TallyGatewayScreen } from '../tally/TallyGatewayScreen';
import { TallyCompanyCreationScreen } from '../tally/TallyCompanyCreationScreen';
import {
  TallyLedgerCreationScreen,
  TallyMasterCreationScreen,
} from '../tally/TallyMastersScreens';
import {
  TallyGodownCreationScreen,
  TallyStockCategoryCreationScreen,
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
import { WalkthroughOverlay } from '../WalkthroughOverlay';
import { InventoryStepBriefingCard } from './InventoryStepBriefingCard';

interface InventoryLabModalProps {
  assignmentId: string;
  progress: AssignmentProgressState;
  onUpdateProgress: (updater: (prev: AssignmentProgressState) => AssignmentProgressState) => void;
  onSelectAssignment?: (nextId: string) => void;
  onClose: () => void;
}

function buildStageOrder(a: InventoryAssignment): InventoryLabStage[] {
  const steps: InventoryLabStage[] = [{ kind: 'company' }];
  a.ledgers.forEach((_, index) => steps.push({ kind: 'ledger', index }));
  a.units.forEach((_, index) => steps.push({ kind: 'unit', index }));
  a.stockGroups.forEach((_, index) => steps.push({ kind: 'stock-group', index }));
  a.stockCategories.forEach((_, index) => steps.push({ kind: 'stock-category', index }));
  a.godowns.forEach((_, index) => steps.push({ kind: 'godown', index }));
  a.stockItems.forEach((_, index) => steps.push({ kind: 'stock-item', index }));
  a.transactions.forEach((_, index) => steps.push({ kind: 'voucher', index }));
  return steps;
}

function findFirstPendingStage(
  a: InventoryAssignment,
  progress: AssignmentProgressState,
): InventoryLabStage {
  if (!progress.companySetupsDone[a.id]) return { kind: 'company' };
  const ledMap = progress.ledgersDone[a.id] ?? {};
  const ledIdx = a.ledgers.findIndex((l) => !ledMap[l.id]);
  if (ledIdx >= 0) return { kind: 'ledger', index: ledIdx };

  const unitMap = progress.unitsDone?.[a.id] ?? {};
  const unitIdx = a.units.findIndex((u) => !unitMap[u.id]);
  if (unitIdx >= 0) return { kind: 'unit', index: unitIdx };

  const sgMap = progress.stockGroupsDone?.[a.id] ?? {};
  const sgIdx = a.stockGroups.findIndex((g) => !sgMap[g.id]);
  if (sgIdx >= 0) return { kind: 'stock-group', index: sgIdx };

  const scMap = progress.stockCategoriesDone?.[a.id] ?? {};
  const scIdx = a.stockCategories.findIndex((c) => !scMap[c.id]);
  if (scIdx >= 0) return { kind: 'stock-category', index: scIdx };

  const gdMap = progress.godownsDone?.[a.id] ?? {};
  const gdIdx = a.godowns.findIndex((g) => !gdMap[g.id]);
  if (gdIdx >= 0) return { kind: 'godown', index: gdIdx };

  const itemMap = progress.stockItemsDone?.[a.id] ?? {};
  const itemIdx = a.stockItems.findIndex((i) => !itemMap[i.id]);
  if (itemIdx >= 0) return { kind: 'stock-item', index: itemIdx };

  const vchMap = progress.vouchersDone[a.id] ?? {};
  const vchIdx = a.transactions.findIndex((tx) => !vchMap[tx.id]);
  if (vchIdx >= 0) return { kind: 'voucher', index: vchIdx };

  return { kind: 'complete' };
}

function stagesEqual(a: InventoryLabStage, b: InventoryLabStage): boolean {
  if (a.kind !== b.kind) return false;
  if ('index' in a && 'index' in b) return a.index === b.index;
  return true;
}

function isMasterStage(kind: InventoryLabStage['kind']): boolean {
  return (
    kind === 'ledger' ||
    kind === 'unit' ||
    kind === 'stock-group' ||
    kind === 'stock-category' ||
    kind === 'godown' ||
    kind === 'stock-item'
  );
}

export const InventoryLabModal: React.FC<InventoryLabModalProps> = ({
  assignmentId,
  progress,
  onUpdateProgress,
  onSelectAssignment,
  onClose,
}) => {
  const assignment = useMemo(
    () => INVENTORY_ASSIGNMENTS.find((a) => a.id === assignmentId) ?? INVENTORY_ASSIGNMENTS[0],
    [assignmentId],
  );

  const stageContainerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const prevStageKindRef = useRef<InventoryLabStage['kind'] | null>(null);
  const lastAutoOpenedFieldRef = useRef<string | null>(null);

  const stageList = useMemo(() => buildStageOrder(assignment), [assignment]);
  const [stage, setStage] = useState<InventoryLabStage>(() =>
    findFirstPendingStage(assignment, progress),
  );
  const [showBriefing, setShowBriefing] = useState(true);
  const [showGateway, setShowGateway] = useState(false);
  const [showMasterMenu, setShowMasterMenu] = useState(false);
  const [showStockDrawer, setShowStockDrawer] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [hintVisible, setHintVisible] = useState(false);
  const [allocRowIndex, setAllocRowIndex] = useState<number | null>(null);
  const [activeFieldKey, setActiveFieldKey] = useState<string | null>(null);

  // Company form
  const [companyForm, setCompanyForm] = useState<Record<string, string>>({});

  // Ledger form
  const [ledgerForm, setLedgerForm] = useState<Record<string, string>>({});
  const [ledgerListOpen, setLedgerListOpen] = useState(false);
  const [listSearch, setListSearch] = useState('');
  const [listHighlight, setListHighlight] = useState(0);

  // Unit form
  const [unitForm, setUnitForm] = useState({
    unitType: 'Simple' as 'Simple' | 'Compound',
    symbol: '',
    formalName: '',
    uqc: '',
    decimalPlaces: '0',
    firstUnit: '',
    conversion: '',
    secondUnit: '',
  });
  const [unitOpenList, setUnitOpenList] = useState<'firstUnit' | 'secondUnit' | null>(null);

  // Stock Group form
  const [sgForm, setSgForm] = useState({
    name: '',
    alias: '',
    under: 'Primary',
    addQuantities: 'No' as 'Yes' | 'No',
  });
  const [sgListOpen, setSgListOpen] = useState(false);

  // Stock Category form
  const [scForm, setScForm] = useState({ name: '', alias: '', under: 'Primary' });
  const [scListOpen, setScListOpen] = useState(false);

  // Godown form
  const [gdForm, setGdForm] = useState({ name: '', alias: '', under: 'Primary' });

  // Stock Item form
  const [siForm, setSiForm] = useState({
    name: '',
    alias: '',
    underGroup: 'Primary',
    category: 'Not Applicable',
    unit: '',
  });
  const [siOpenList, setSiOpenList] = useState<'underGroup' | 'category' | 'unit' | null>(null);

  // Voucher form (shared voucherType/date/narration)
  const [vchType, setVchType] = useState<VoucherKind>('Receipt');
  const [vchDate, setVchDate] = useState('');
  const [vchNarration, setVchNarration] = useState('');
  // Accounting voucher lines
  const [acctLines, setAcctLines] = useState<TallyVoucherLine[]>([
    { id: 'al-1', side: 'Dr', ledger: '', amount: '' },
    { id: 'al-2', side: 'Cr', ledger: '', amount: '' },
  ]);
  const [acctListLineId, setAcctListLineId] = useState<string | null>(null);
  // Item Invoice fields
  const [invRef, setInvRef] = useState('');
  const [invParty, setInvParty] = useState('');
  const [invAcctLedger, setInvAcctLedger] = useState('');
  const [invLines, setInvLines] = useState<InvoiceDraftLine[]>([
    { id: 'il-1', itemName: '', quantity: '', rate: '', unit: '' },
  ]);

  const savedVouchersMap = progress.vouchersDone[assignment.id] ?? {};
  const stockSummary = useMemo(
    () => computeRunningStockBalances(assignment, savedVouchersMap),
    [assignment, savedVouchersMap],
  );
  // Live running Dr/Cr balances from saved vouchers for authentic "Current balance" rows
  const ledgerBalanceLabels = useMemo(() => {
    const net: Record<string, number> = {};
    for (const rec of Object.values(savedVouchersMap)) {
      for (const dl of rec.debitLines) {
        net[dl.ledger] = (net[dl.ledger] ?? 0) + (Number(dl.amount) || 0);
      }
      for (const cl of rec.creditLines) {
        net[cl.ledger] = (net[cl.ledger] ?? 0) - (Number(cl.amount) || 0);
      }
    }
    const labels: Record<string, string> = {};
    for (const [name, val] of Object.entries(net)) {
      if (Math.abs(val) >= 0.01) {
        labels[name] = `${formatInr(Math.abs(val))} ${val > 0 ? 'Dr' : 'Cr'}`;
      }
    }
    return labels;
  }, [savedVouchersMap]);
  const stats = useMemo(
    () => getInventoryAssignmentStats(assignment, progress),
    [assignment, progress],
  );

  // Sync fullscreen state
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = () => {
    const el = stageContainerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  // Reset stage when switching assignmentId
  useEffect(() => {
    const first = findFirstPendingStage(assignment, progress);
    prevStageKindRef.current = null;
    setStage(first);
    setShowBriefing(first.kind !== 'complete');
    setShowGateway(false);
    setShowMasterMenu(false);
    setValidationError(null);
    setHintVisible(false);
    setAllocRowIndex(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignment.id]);

  // Reset form fields and Gateway/Master navigation whenever active stage changes
  useEffect(() => {
    const prevKind = prevStageKindRef.current;
    prevStageKindRef.current = stage.kind;

    setValidationError(null);
    setHintVisible(false);
    setLedgerListOpen(false);
    setUnitOpenList(null);
    setSgListOpen(false);
    setScListOpen(false);
    setSiOpenList(null);
    setAcctListLineId(null);
    setAllocRowIndex(null);
    setListSearch('');
    setListHighlight(0);
    lastAutoOpenedFieldRef.current = null;

    if (stage.kind === 'company') {
      setShowGateway(false);
      setShowMasterMenu(false);
      setCompanyForm({
        companyName: '',
        mailingName: '',
        address: '',
        state: extractStateFromAddress(assignment.company.address),
        country: 'India',
        email: '',
        fyFrom: '',
        booksFrom: '',
      });
      return;
    }

    if (isMasterStage(stage.kind)) {
      // Show Gateway of Tally when first entering Masters from Company (or directly on open)
      const enteredMasters = prevKind === null || prevKind === 'company' || prevKind === 'voucher';
      setShowGateway(enteredMasters);
      setShowMasterMenu(true);

      if (stage.kind === 'ledger') {
        setLedgerForm({ ledgerName: '', ledgerUnder: '' });
      } else if (stage.kind === 'unit') {
        setUnitForm({
          unitType: 'Simple',
          symbol: '',
          formalName: '',
          uqc: '',
          decimalPlaces: '0',
          firstUnit: '',
          conversion: '',
          secondUnit: '',
        });
      } else if (stage.kind === 'stock-group') {
        setSgForm({ name: '', alias: '', under: 'Primary', addQuantities: 'No' });
      } else if (stage.kind === 'stock-category') {
        setScForm({ name: '', alias: '', under: 'Primary' });
      } else if (stage.kind === 'godown') {
        setGdForm({ name: '', alias: '', under: 'Primary' });
      } else if (stage.kind === 'stock-item') {
        setSiForm({
          name: '',
          alias: '',
          underGroup: 'Primary',
          category: 'Not Applicable',
          unit: '',
        });
      }
      return;
    }

    if (stage.kind === 'voucher') {
      // Show Gateway of Tally when first entering Vouchers
      const enteredVouchers = prevKind !== 'voucher';
      setShowGateway(enteredVouchers);
      setShowMasterMenu(false);

      const tx = assignment.transactions[stage.index];
      const existing = savedVouchersMap[tx.id];
      setVchType(existing?.voucherType ?? tx.voucherType);
      setVchDate(existing?.date ?? tx.date);
      setVchNarration(existing?.narration ?? '');
      if (tx.entryMode === 'item-invoice') {
        setInvRef(existing?.invoiceRef ?? tx.invoiceRef ?? '');
        setInvParty(existing?.partyLedger ?? '');
        setInvAcctLedger(existing?.accountingLedger ?? '');
        if (existing?.itemLines?.length) {
          setInvLines(
            existing.itemLines.map((l, i) => ({
              id: `il-${i}`,
              itemName: l.itemName,
              quantity: String(l.quantity),
              rate: String(l.rate),
              unit: l.unit,
              godownAllocations: l.godownAllocations,
            })),
          );
        } else {
          setInvLines([
            {
              id: 'il-1',
              itemName: '',
              quantity: '',
              rate: '',
              unit: assignment.units[0]?.symbol ?? 'Qty',
              godownAllocations: [],
            },
          ]);
        }
      } else if (existing) {
        setAcctLines([
          ...existing.debitLines.map((l, i) => ({
            id: `dl-${i}`,
            side: 'Dr' as const,
            ledger: l.ledger,
            amount: String(l.amount),
          })),
          ...existing.creditLines.map((l, i) => ({
            id: `cl-${i}`,
            side: 'Cr' as const,
            ledger: l.ledger,
            amount: String(l.amount),
          })),
        ]);
      } else {
        setAcctLines([
          { id: 'al-1', side: 'Dr', ledger: '', amount: '' },
          { id: 'al-2', side: 'Cr', ledger: '', amount: '' },
        ]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, assignment.id]);

  const stagePos = useMemo(
    () => stageList.findIndex((s) => stagesEqual(s, stage)),
    [stageList, stage],
  );

  const goNextStage = useCallback(() => {
    if (stagePos < 0) return;
    if (stagePos + 1 < stageList.length) {
      setStage(stageList[stagePos + 1]);
      setShowBriefing(true);
    } else {
      setStage({ kind: 'complete' });
      setShowBriefing(false);
    }
  }, [stagePos, stageList]);

  const handleRestart = () => {
    onUpdateProgress((prev) => {
      const nextCompany = { ...prev.companySetupsDone };
      delete nextCompany[assignment.id];
      const nextLed = { ...prev.ledgersDone };
      delete nextLed[assignment.id];
      const nextUnits = { ...(prev.unitsDone ?? {}) };
      delete nextUnits[assignment.id];
      const nextSg = { ...(prev.stockGroupsDone ?? {}) };
      delete nextSg[assignment.id];
      const nextSc = { ...(prev.stockCategoriesDone ?? {}) };
      delete nextSc[assignment.id];
      const nextGd = { ...(prev.godownsDone ?? {}) };
      delete nextGd[assignment.id];
      const nextSi = { ...(prev.stockItemsDone ?? {}) };
      delete nextSi[assignment.id];
      const nextVch = { ...prev.vouchersDone };
      delete nextVch[assignment.id];
      return {
        ...prev,
        companySetupsDone: nextCompany,
        ledgersDone: nextLed,
        unitsDone: nextUnits,
        stockGroupsDone: nextSg,
        stockCategoriesDone: nextSc,
        godownsDone: nextGd,
        stockItemsDone: nextSi,
        vouchersDone: nextVch,
      };
    });
    prevStageKindRef.current = null;
    setStage({ kind: 'company' });
    setShowBriefing(true);
    setShowGateway(false);
    setShowMasterMenu(false);
    setValidationError(null);
  };

  const handleAccept = useCallback(() => {
    setValidationError(null);

    if (showGateway) {
      if (stage.kind === 'voucher') {
        setShowGateway(false);
      } else if (isMasterStage(stage.kind)) {
        setShowGateway(false);
        setShowMasterMenu(true);
      }
      return;
    }

    if (showMasterMenu) {
      setShowMasterMenu(false);
      return;
    }

    if (stage.kind === 'company') {
      const res = validateCompanyFields(assignment.company, {
        name: companyForm.companyName ?? '',
        address: companyForm.address ?? '',
        email: companyForm.email ?? '',
        fyStartDate: companyForm.fyFrom ?? '',
      });
      if (!res.ok) {
        setValidationError(res.errors[0] ?? 'Check the highlighted field before accepting.');
        return;
      }
      onUpdateProgress((prev) => ({
        ...prev,
        companySetupsDone: { ...prev.companySetupsDone, [assignment.id]: true },
      }));
      goNextStage();
      return;
    }

    if (stage.kind === 'ledger') {
      const expected = assignment.ledgers[stage.index];
      const res = validateLedgerEntry(
        expected,
        ledgerForm.ledgerName ?? '',
        ledgerForm.ledgerUnder ?? '',
      );
      if (!res.ok) {
        setValidationError(res.errors[0] ?? 'Check ledger details.');
        return;
      }
      onUpdateProgress((prev) => ({
        ...prev,
        ledgersDone: {
          ...prev.ledgersDone,
          [assignment.id]: { ...(prev.ledgersDone[assignment.id] ?? {}), [expected.id]: true },
        },
      }));
      goNextStage();
      return;
    }

    if (stage.kind === 'unit') {
      const expected = assignment.units[stage.index];
      const res = validateUnitEntry(expected, unitForm);
      if (!res.ok) {
        setValidationError(res.errors[0] ?? 'Check unit details.');
        return;
      }
      onUpdateProgress((prev) => ({
        ...prev,
        unitsDone: {
          ...(prev.unitsDone ?? {}),
          [assignment.id]: { ...(prev.unitsDone?.[assignment.id] ?? {}), [expected.id]: true },
        },
      }));
      goNextStage();
      return;
    }

    if (stage.kind === 'stock-group') {
      const expected = assignment.stockGroups[stage.index];
      const res = validateStockGroupEntry(expected, sgForm);
      if (!res.ok) {
        setValidationError(res.errors[0] ?? 'Check stock group details.');
        return;
      }
      onUpdateProgress((prev) => ({
        ...prev,
        stockGroupsDone: {
          ...(prev.stockGroupsDone ?? {}),
          [assignment.id]: { ...(prev.stockGroupsDone?.[assignment.id] ?? {}), [expected.id]: true },
        },
      }));
      goNextStage();
      return;
    }

    if (stage.kind === 'stock-category') {
      const expected = assignment.stockCategories[stage.index];
      const res = validateStockCategoryEntry(expected, scForm);
      if (!res.ok) {
        setValidationError(res.errors[0] ?? 'Check stock category details.');
        return;
      }
      onUpdateProgress((prev) => ({
        ...prev,
        stockCategoriesDone: {
          ...(prev.stockCategoriesDone ?? {}),
          [assignment.id]: {
            ...(prev.stockCategoriesDone?.[assignment.id] ?? {}),
            [expected.id]: true,
          },
        },
      }));
      goNextStage();
      return;
    }

    if (stage.kind === 'godown') {
      const expected = assignment.godowns[stage.index];
      const res = validateGodownEntry(expected, gdForm);
      if (!res.ok) {
        setValidationError(res.errors[0] ?? 'Check godown details.');
        return;
      }
      onUpdateProgress((prev) => ({
        ...prev,
        godownsDone: {
          ...(prev.godownsDone ?? {}),
          [assignment.id]: { ...(prev.godownsDone?.[assignment.id] ?? {}), [expected.id]: true },
        },
      }));
      goNextStage();
      return;
    }

    if (stage.kind === 'stock-item') {
      const expected = assignment.stockItems[stage.index];
      const res = validateStockItemEntry(expected, siForm, assignment.hasStockCategories);
      if (!res.ok) {
        setValidationError(res.errors[0] ?? 'Check stock item details.');
        return;
      }
      onUpdateProgress((prev) => ({
        ...prev,
        stockItemsDone: {
          ...(prev.stockItemsDone ?? {}),
          [assignment.id]: { ...(prev.stockItemsDone?.[assignment.id] ?? {}), [expected.id]: true },
        },
      }));
      goNextStage();
      return;
    }

    if (stage.kind === 'voucher') {
      const tx = assignment.transactions[stage.index];
      if (tx.entryMode === 'item-invoice') {
        const { outcome, normalizedLines, total } = validateItemInvoiceEntry(
          tx,
          {
            voucherType: vchType,
            date: vchDate,
            partyLedger: invParty,
            accountingLedger: invAcctLedger,
            invoiceRef: invRef,
            lines: invLines,
            narration: vchNarration,
          },
          assignment.hasGodowns,
        );
        if (!outcome.ok) {
          setValidationError(outcome.errors[0] ?? 'Check item invoice details.');
          return;
        }
        const isPurchaseSide = tx.voucherType === 'Purchase' || tx.voucherType === 'Debit Note';
        const record: SavedVoucherRecord = {
          taskId: tx.id,
          voucherType: tx.voucherType,
          date: tx.date,
          debitLines: isPurchaseSide
            ? [{ ledger: tx.accountingLedger ?? 'Purchase', amount: total }]
            : [{ ledger: tx.partyLedger ?? 'Cash', amount: total }],
          creditLines: isPurchaseSide
            ? [{ ledger: tx.partyLedger ?? 'Cash', amount: total }]
            : [{ ledger: tx.accountingLedger ?? 'Sales', amount: total }],
          partyLedger: invParty,
          accountingLedger: invAcctLedger,
          invoiceRef: invRef,
          itemLines: normalizedLines,
          narration: vchNarration,
          savedAt: new Date().toISOString(),
        };
        onUpdateProgress((prev) => ({
          ...prev,
          vouchersDone: {
            ...prev.vouchersDone,
            [assignment.id]: { ...(prev.vouchersDone[assignment.id] ?? {}), [tx.id]: record },
          },
        }));
        goNextStage();
        return;
      }

      const dr = acctLines.filter((l) => l.side === 'Dr');
      const cr = acctLines.filter((l) => l.side === 'Cr');
      const res = validateVoucherEntry(
        {
          id: tx.id,
          order: tx.order,
          refLabel: tx.refLabel,
          date: tx.date,
          description: tx.description,
          voucherType: tx.voucherType,
          shortcut: tx.shortcut,
          debitLines: tx.debitLines ?? [],
          creditLines: tx.creditLines ?? [],
        },
        {
          voucherType: vchType,
          date: vchDate,
          billRefType: 'New Ref',
          billRef: '',
          debitLines: dr.map((l) => ({ id: l.id, ledger: l.ledger, amount: l.amount })),
          creditLines: cr.map((l) => ({ id: l.id, ledger: l.ledger, amount: l.amount })),
          narration: vchNarration,
        },
      );
      if (!res.ok) {
        setValidationError(res.errors[0] ?? 'Check voucher entry details.');
        return;
      }
      const record: SavedVoucherRecord = {
        taskId: tx.id,
        voucherType: vchType,
        date: vchDate,
        debitLines: dr.map((l) => ({
          ledger: l.ledger,
          amount: parseInrAmount(l.amount) || 0,
        })),
        creditLines: cr.map((l) => ({
          ledger: l.ledger,
          amount: parseInrAmount(l.amount) || 0,
        })),
        narration: vchNarration,
        savedAt: new Date().toISOString(),
      };
      onUpdateProgress((prev) => ({
        ...prev,
        vouchersDone: {
          ...prev.vouchersDone,
          [assignment.id]: { ...(prev.vouchersDone[assignment.id] ?? {}), [tx.id]: record },
        },
      }));
      goNextStage();
    }
  }, [
    showGateway,
    showMasterMenu,
    stage,
    assignment,
    companyForm,
    ledgerForm,
    unitForm,
    sgForm,
    scForm,
    gdForm,
    siForm,
    vchType,
    vchDate,
    vchNarration,
    invRef,
    invParty,
    invAcctLedger,
    invLines,
    acctLines,
    onUpdateProgress,
    goNextStage,
  ]);

  // Current ordered field sequence for explicit Enter-to-commit progression
  const fieldSequence = useMemo(
    () => getInventoryFieldSequence(stage, assignment, acctLines),
    [stage, assignment, acctLines],
  );

  // Reset activeFieldKey to the first relevant field whenever stage or screen transitions
  useEffect(() => {
    lastAutoOpenedFieldRef.current = null;
    if (stage.kind === 'complete') {
      setActiveFieldKey(null);
      return;
    }
    const seq = getInventoryFieldSequence(stage, assignment, acctLines);
    let first = seq[0] ?? 'accept';
    if (stage.kind === 'voucher') {
      const tx = assignment.transactions[stage.index];
      const matchesType = vchType === tx?.voucherType;
      if ((first === 'vchTypeBadge' || first === 'invTypeBadge') && matchesType) {
        first = seq[1] ?? first;
      }
    }
    setActiveFieldKey(first);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, assignment.id, showGateway, showMasterMenu]);

  // Also clear auto-open guard when briefing closes so the first selector opens immediately
  useEffect(() => {
    if (!showBriefing) {
      lastAutoOpenedFieldRef.current = null;
    }
  }, [showBriefing]);

  // Base input object shared between walkthrough guide and Enter validation
  const walkthroughInput: InventoryWalkthroughInput = useMemo(
    () => ({
      stage,
      showGateway,
      showMasterMenu,
      assignment,
      companyForm,
      ledgerForm,
      unitForm,
      sgForm,
      scForm,
      gdForm,
      siForm,
      vchType,
      vchDate,
      invParty,
      invAcctLedger,
      invLines,
      acctLines,
      allocRowIndex,
      activeFieldKey,
    }),
    [
      stage,
      showGateway,
      showMasterMenu,
      assignment,
      companyForm,
      ledgerForm,
      unitForm,
      sgForm,
      scForm,
      gdForm,
      siForm,
      vchType,
      vchDate,
      invParty,
      invAcctLedger,
      invLines,
      acctLines,
      allocRowIndex,
      activeFieldKey,
    ],
  );

  // Live declarative walkthrough guide (same peach card + curved blue arrow as Modules 2–5)
  const guide = useMemo(
    () => computeInventoryWalkthroughGuide(walkthroughInput),
    [walkthroughInput],
  );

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

  // Advance cursor to the next field in the sequence (and auto-append voucher line if needed)
  const advanceFieldFrom = useCallback(
    (fromKey: string | null | undefined) => {
      if (!fromKey) return;
      const idx = fieldSequence.indexOf(fromKey);
      if (idx >= 0 && idx + 1 < fieldSequence.length) {
        const nextKey = fieldSequence[idx + 1];
        setActiveFieldKey(nextKey);
        setValidationError(null);
        // Ensure target accounting voucher line exists if advancing to a blank row
        if (stage.kind === 'voucher' && nextKey.startsWith('vchLedger-')) {
          const lineId = nextKey.slice('vchLedger-'.length);
          setAcctLines((prev) => {
            if (prev.some((l) => l.id === lineId)) return prev;
            const tx = assignment.transactions[stage.index];
            const debitCount = tx?.debitLines?.length ?? 0;
            const side: 'Dr' | 'Cr' = prev.length < debitCount ? 'Dr' : 'Cr';
            return [...prev, { id: lineId, side, ledger: '', amount: '' }];
          });
        }
        return;
      }
      setActiveFieldKey('accept');
      setValidationError(null);
    },
    [fieldSequence, stage, assignment.transactions],
  );

  // Auto-open right-side dropdown panels once whenever activeFieldKey transitions to a selector
  useEffect(() => {
    if (showBriefing || showGateway || showMasterMenu || stage.kind === 'complete') return;
    if (!activeFieldKey) return;
    if (lastAutoOpenedFieldRef.current === activeFieldKey) return;

    if (stage.kind === 'ledger' && activeFieldKey === 'ledgerUnder') {
      lastAutoOpenedFieldRef.current = activeFieldKey;
      setLedgerListOpen(true);
      setListSearch('');
      setListHighlight(0);
      return;
    }
    if (stage.kind === 'unit' && activeFieldKey === 'unitFirst') {
      lastAutoOpenedFieldRef.current = activeFieldKey;
      setUnitOpenList('firstUnit');
      setListSearch('');
      setListHighlight(0);
      return;
    }
    if (stage.kind === 'unit' && activeFieldKey === 'unitSecond') {
      lastAutoOpenedFieldRef.current = activeFieldKey;
      setUnitOpenList('secondUnit');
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
    if (stage.kind === 'stock-category' && activeFieldKey === 'scUnder') {
      lastAutoOpenedFieldRef.current = activeFieldKey;
      setScListOpen(true);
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
    if (stage.kind === 'stock-item' && activeFieldKey === 'siCategory') {
      lastAutoOpenedFieldRef.current = activeFieldKey;
      setSiOpenList('category');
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
    if (stage.kind === 'voucher' && activeFieldKey.startsWith('vchLedger-')) {
      const lineId = activeFieldKey.slice('vchLedger-'.length);
      lastAutoOpenedFieldRef.current = activeFieldKey;
      setAcctListLineId(lineId);
      setListSearch('');
      setListHighlight(0);
    }
  }, [showBriefing, showGateway, showMasterMenu, stage.kind, activeFieldKey]);

  // Helper: active right-side list metadata managed by InventoryLabModal
  const activeModalList = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    const filterOpts = (opts: readonly string[]) =>
      q ? opts.filter((o) => o.toLowerCase().includes(q)) : opts;

    if (ledgerListOpen) {
      return {
        options: filterOpts(TALLY_PRIMARY_GROUPS),
        onSelect: (val: string) => {
          setLedgerForm((prev) => ({ ...prev, ledgerUnder: val }));
          setLedgerListOpen(false);
          setListSearch('');
          const err = validateInventoryField('ledgerUnder', {
            ...walkthroughInput,
            ledgerForm: { ...ledgerForm, ledgerUnder: val },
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
    if (unitOpenList) {
      const opts = assignment.units.filter((u) => u.unitType === 'Simple').map((u) => u.symbol);
      const keyName = unitOpenList === 'firstUnit' ? 'unitFirst' : 'unitSecond';
      return {
        options: filterOpts(opts),
        onSelect: (val: string) => {
          const nextForm = { ...unitForm, [unitOpenList]: val };
          setUnitForm(nextForm);
          setUnitOpenList(null);
          setListSearch('');
          const err = validateInventoryField(keyName, {
            ...walkthroughInput,
            unitForm: nextForm,
          });
          if (err) {
            setValidationError(err);
            lastAutoOpenedFieldRef.current = null;
          } else {
            advanceFieldFrom(keyName);
          }
        },
        onClose: () => setUnitOpenList(null),
      };
    }
    if (sgListOpen) {
      const opts = ['Primary', ...assignment.stockGroups.map((g) => g.name)];
      return {
        options: filterOpts(opts),
        onSelect: (val: string) => {
          const nextForm = { ...sgForm, under: val };
          setSgForm(nextForm);
          setSgListOpen(false);
          setListSearch('');
          const err = validateInventoryField('sgUnder', {
            ...walkthroughInput,
            sgForm: nextForm,
          });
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
    if (scListOpen) {
      const opts = ['Not Applicable', 'Primary', ...assignment.stockCategories.map((c) => c.name)];
      return {
        options: filterOpts(opts),
        onSelect: (val: string) => {
          const nextForm = { ...scForm, under: val };
          setScForm(nextForm);
          setScListOpen(false);
          setListSearch('');
          const err = validateInventoryField('scUnder', {
            ...walkthroughInput,
            scForm: nextForm,
          });
          if (err) {
            setValidationError(err);
            lastAutoOpenedFieldRef.current = null;
          } else {
            advanceFieldFrom('scUnder');
          }
        },
        onClose: () => setScListOpen(false),
      };
    }
    if (siOpenList) {
      const opts =
        siOpenList === 'underGroup'
          ? ['Primary', ...assignment.stockGroups.map((g) => g.name)]
          : siOpenList === 'category'
            ? ['Not Applicable', 'Primary', ...assignment.stockCategories.map((c) => c.name)]
            : ['Not Applicable', ...assignment.units.map((u) => u.symbol)];
      const keyName =
        siOpenList === 'underGroup'
          ? 'siUnder'
          : siOpenList === 'category'
            ? 'siCategory'
            : 'siUnit';
      return {
        options: filterOpts(opts),
        onSelect: (val: string) => {
          const nextForm = { ...siForm, [siOpenList]: val };
          setSiForm(nextForm);
          setSiOpenList(null);
          setListSearch('');
          const err = validateInventoryField(keyName, {
            ...walkthroughInput,
            siForm: nextForm,
          });
          if (err) {
            setValidationError(err);
            lastAutoOpenedFieldRef.current = null;
          } else {
            advanceFieldFrom(keyName);
          }
        },
        onClose: () => setSiOpenList(null),
      };
    }
    if (acctListLineId) {
      const opts = getInventoryLedgerOptions(assignment);
      const targetLineId = acctListLineId;
      const keyName = `vchLedger-${targetLineId}`;
      return {
        options: filterOpts(opts),
        onSelect: (val: string) => {
          const nextLines = acctLines.map((l) =>
            l.id === targetLineId ? { ...l, ledger: val } : l,
          );
          setAcctLines(nextLines);
          setAcctListLineId(null);
          setListSearch('');
          const err = validateInventoryField(keyName, {
            ...walkthroughInput,
            acctLines: nextLines,
          });
          if (err) {
            setValidationError(err);
            lastAutoOpenedFieldRef.current = null;
          } else {
            advanceFieldFrom(keyName);
          }
        },
        onClose: () => setAcctListLineId(null),
      };
    }
    return null;
  }, [
    ledgerListOpen,
    unitOpenList,
    sgListOpen,
    scListOpen,
    siOpenList,
    acctListLineId,
    listSearch,
    assignment,
    walkthroughInput,
    ledgerForm,
    unitForm,
    sgForm,
    scForm,
    siForm,
    acctLines,
    advanceFieldFrom,
  ]);

  // Auto-focus active field whenever screen, briefing, list, or activeFieldKey changes
  useEffect(() => {
    if (showBriefing || stage.kind === 'complete') return;
    if (activeModalList) return;
    if (allocRowIndex !== null) return;
    focusWalkthroughTarget(guide?.highlightTarget);
  }, [
    showBriefing,
    stage.kind,
    showGateway,
    showMasterMenu,
    activeModalList,
    allocRowIndex,
    guide?.highlightTarget,
    focusWalkthroughTarget,
  ]);

  // Global keyboard shortcuts (Enter validation & progression, List navigation, Ctrl+A Accept, C/V Gateway, F4–F9)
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

      // Gateway of Tally hotkeys + Enter
      if (showGateway && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const key = e.key.toLowerCase();
        if ((key === 'c' || key === 'enter') && isMasterStage(stage.kind)) {
          e.preventDefault();
          setShowGateway(false);
          setShowMasterMenu(true);
          return;
        }
        if ((key === 'v' || key === 'enter') && stage.kind === 'voucher') {
          e.preventDefault();
          setShowGateway(false);
          return;
        }
      }

      // Master Creation list menu: Enter opens the highlighted master
      if (showMasterMenu && !e.ctrlKey && !e.metaKey && !e.altKey && e.key === 'Enter') {
        e.preventDefault();
        setShowMasterMenu(false);
        return;
      }

      // Ctrl+A Accept anywhere on forms
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
        if (!showGateway && !showMasterMenu) {
          e.preventDefault();
          handleAccept();
        }
        return;
      }

      // Voucher type shortcuts
      if (stage.kind === 'voucher' && !showGateway) {
        const switchType = (nextType: VoucherKind) => {
          setVchType(nextType);
          const expectedTx = assignment.transactions[stage.index];
          if (expectedTx && nextType === expectedTx.voucherType) {
            if (activeFieldKey === 'vchTypeBadge' || activeFieldKey === 'invTypeBadge') {
              advanceFieldFrom(activeFieldKey);
            }
          }
        };
        if (e.altKey && e.key === 'F5') {
          e.preventDefault();
          switchType('Debit Note');
          return;
        } else if (e.altKey && e.key === 'F6') {
          e.preventDefault();
          switchType('Credit Note');
          return;
        } else if (e.key === 'F4') {
          e.preventDefault();
          switchType('Contra');
          return;
        } else if (e.key === 'F5') {
          e.preventDefault();
          switchType('Payment');
          return;
        } else if (e.key === 'F6') {
          e.preventDefault();
          switchType('Receipt');
          return;
        } else if (e.key === 'F8') {
          e.preventDefault();
          switchType('Sales');
          return;
        } else if (e.key === 'F9') {
          e.preventDefault();
          switchType('Purchase');
          return;
        }
      }

      // Enter key field-by-field validation & progression inside all TallyPrime forms
      if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const targetEl = e.target as HTMLElement | null;
        if (targetEl?.closest('[role="dialog"][aria-label^="Item Allocations"]')) {
          return;
        }

        const key = activeFieldKey ?? guide?.highlightTarget;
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

        if ((key === 'vchDate' || key === 'invDate') && stage.kind === 'voucher') {
          const expectedTx = assignment.transactions[stage.index];
          if (expectedTx) setVchDate(expectedTx.date);
          advanceFieldFrom(key);
          return;
        }

        if ((key === 'vchTypeBadge' || key === 'invTypeBadge') && stage.kind === 'voucher') {
          const expectedTx = assignment.transactions[stage.index];
          if (expectedTx) setVchType(expectedTx.voucherType);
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

        // If the active field is a dropdown selector button whose list was closed via Esc, re-open it
        const selectorKeys = new Set([
          'ledgerUnder',
          'unitFirst',
          'unitSecond',
          'sgUnder',
          'scUnder',
          'siUnder',
          'siCategory',
          'siUnit',
          'invParty',
          'invAcct',
        ]);
        const isSelector =
          selectorKeys.has(key) ||
          key.startsWith('vchLedger-') ||
          key.startsWith('invItem-') ||
          key.startsWith('invGodownBtn-');
        if (isSelector) {
          const container = stageRef.current;
          const btnEl = container?.querySelector<HTMLElement>(
            `[data-walkthrough-target="${CSS.escape(key)}"]`,
          );
          if (btnEl instanceof HTMLButtonElement) {
            btnEl.click();
          }
          return;
        }

        // Validate text/number/amount value on Enter — stay focused with error in peach card if wrong
        const err = validateInventoryField(key, walkthroughInput);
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
    handleAccept,
    showBriefing,
    showGateway,
    showMasterMenu,
    stage,
    assignment,
    activeModalList,
    listHighlight,
    activeFieldKey,
    guide?.highlightTarget,
    walkthroughInput,
    advanceFieldFrom,
    focusWalkthroughTarget,
  ]);

  const nextAssignment = useMemo(() => {
    const idx = INVENTORY_ASSIGNMENTS.findIndex((a) => a.id === assignment.id);
    return INVENTORY_ASSIGNMENTS[idx + 1] ?? null;
  }, [assignment.id]);

  const simpleUnitOptions = useMemo(
    () => assignment.units.filter((u) => u.unitType === 'Simple').map((u) => u.symbol),
    [assignment.units],
  );
  const allUnitOptions = useMemo(
    () => ['Not Applicable', ...assignment.units.map((u) => u.symbol)],
    [assignment.units],
  );
  const stockGroupOptions = useMemo(
    () => ['Primary', ...assignment.stockGroups.map((g) => g.name)],
    [assignment.stockGroups],
  );
  const stockCategoryOptions = useMemo(
    () => ['Not Applicable', 'Primary', ...assignment.stockCategories.map((c) => c.name)],
    [assignment.stockCategories],
  );
  const ledgerOptions = useMemo(() => getInventoryLedgerOptions(assignment), [assignment]);
  const filteredLedgerOptions = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    return q ? ledgerOptions.filter((l) => l.toLowerCase().includes(q)) : ledgerOptions;
  }, [ledgerOptions, listSearch]);
  const filteredPrimaryGroups = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    return q
      ? TALLY_PRIMARY_GROUPS.filter((g) => g.toLowerCase().includes(q))
      : TALLY_PRIMARY_GROUPS;
  }, [listSearch]);

  const currentVoucher = stage.kind === 'voucher' ? assignment.transactions[stage.index] : null;
  const subTitle =
    stage.kind === 'company'
      ? 'Company Creation'
      : showGateway
        ? 'Gateway of Tally'
        : showMasterMenu
          ? 'Master Creation'
          : stage.kind === 'ledger'
            ? 'Ledger Creation'
            : stage.kind === 'unit'
              ? 'Unit Creation'
              : stage.kind === 'stock-group'
                ? 'Stock Group Creation'
                : stage.kind === 'stock-category'
                  ? 'Stock Category Creation'
                  : stage.kind === 'godown'
                    ? 'Godown Creation'
                    : stage.kind === 'stock-item'
                      ? 'Stock Item Creation'
                      : stage.kind === 'voucher'
                        ? 'Accounting Voucher Creation'
                        : 'Stock Summary';

  const screenTypeForChrome =
    stage.kind === 'company'
      ? 'company-creation'
      : showGateway
        ? 'gateway'
        : showMasterMenu
          ? 'master-creation'
          : stage.kind === 'ledger'
            ? 'ledger-creation'
            : stage.kind === 'unit'
              ? 'unit-creation'
              : stage.kind === 'stock-group'
                ? 'stock-group-creation'
                : stage.kind === 'stock-category'
                  ? 'stock-category-creation'
                  : stage.kind === 'godown'
                    ? 'godown-creation'
                    : stage.kind === 'stock-item'
                      ? 'stock-item-creation'
                      : currentVoucher?.entryMode === 'item-invoice'
                        ? 'item-invoice-voucher'
                        : 'voucher-journal';

  const popupStateKey = [
    stage.kind,
    'index' in stage ? stage.index : '',
    showGateway ? 'gw' : '',
    showMasterMenu ? 'mm' : '',
    ledgerListOpen ? 'll' : '',
    unitOpenList ?? '',
    sgListOpen ? 'sg' : '',
    scListOpen ? 'sc' : '',
    siOpenList ?? '',
    acctListLineId ?? '',
    allocRowIndex ?? '',
    guide?.highlightTarget ?? '',
  ].join('|');

  const headerProgressLabel = `${stats.completedSteps} of ${stats.totalSteps}`;

  return (
    <div
      ref={stageContainerRef}
      className="fixed inset-0 z-50 bg-[#1f262e] flex flex-col overflow-hidden"
    >
      {/* Slim Windows 11 Fluent 2 Player Bar (matches Modules 2–5) + Stock Summary */}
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

      {/* Main Centered TallyPrime 16:9 Stage + Optional Stock Summary Drawer */}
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
                        All {stats.totalSteps} steps verified across Company, Ledgers, Inventory
                        Masters, and {assignment.transactions.length} Vouchers.
                      </p>
                    </div>

                    <div className="text-left border border-slate-200 rounded-xl overflow-hidden">
                      <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 text-xs font-bold text-[#0B2342]">
                        Closing Stock Summary
                      </div>
                      <div className="divide-y divide-slate-100">
                        {assignment.stockItems.map((item) => {
                          const qty = stockSummary.byItem[item.name] ?? 0;
                          const dec = item.decimalPlaces ?? 0;
                          return (
                            <div
                              key={item.id}
                              className="px-4 py-2.5 flex items-center justify-between text-xs"
                            >
                              <div>
                                <span className="font-semibold text-[#1C1C1E]">{item.name}</span>
                                <span className="text-[#6E6E73] ml-2">
                                  {item.underGroup}
                                  {assignment.hasStockCategories && item.category
                                    ? ` · ${item.category}`
                                    : ''}
                                </span>
                              </div>
                              <span
                                className={`font-mono font-bold tabular-nums ${
                                  qty < 0 ? 'text-amber-700' : 'text-[#0B2342]'
                                }`}
                              >
                                {formatQty(qty, dec)} {item.unit}
                              </span>
                            </div>
                          );
                        })}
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
                      {nextAssignment && onSelectAssignment ? (
                        <button
                          type="button"
                          onClick={() => onSelectAssignment(nextAssignment.id)}
                          className="h-[40px] px-5 rounded-xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>Next: {nextAssignment.companyName}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={onClose}
                          className="h-[40px] px-5 rounded-xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-bold cursor-pointer"
                        >
                          Back to Assignments
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : stage.kind === 'company' ? (
                <TallyCompanyCreationScreen
                  formState={companyForm}
                  activeField={guide?.highlightTarget}
                  highlightTarget={guide?.highlightTarget}
                  onTargetClick={() => {
                    if (guide?.highlightTarget === 'fyFrom') {
                      setCompanyForm((prev) => ({
                        ...prev,
                        fyFrom: assignment.company.fyStartDate,
                        booksFrom: assignment.company.fyStartDate,
                      }));
                      advanceFieldFrom('fyFrom');
                    }
                  }}
                  onFieldChange={(key, value) => {
                    setValidationError(null);
                    setCompanyForm((prev) => ({ ...prev, [key]: value }));
                  }}
                />
              ) : showGateway ? (
                <TallyGatewayScreen
                  companyName={assignment.company.name}
                  showCompanyDropdown={false}
                  highlightTarget={guide?.highlightTarget}
                  onSelectGatewayCreate={() => {
                    setShowGateway(false);
                    setShowMasterMenu(true);
                  }}
                  onSelectGatewayVouchers={() => setShowGateway(false)}
                />
              ) : showMasterMenu ? (
                <TallyMasterCreationScreen
                  companyName={assignment.company.name}
                  financialYear={assignment.company.financialYear}
                  highlightTarget={guide?.highlightTarget}
                  onSelectLedger={() => setShowMasterMenu(false)}
                  onSelectUnit={() => setShowMasterMenu(false)}
                  onSelectStockGroup={() => setShowMasterMenu(false)}
                  onSelectStockCategory={() => setShowMasterMenu(false)}
                  onSelectGodown={() => setShowMasterMenu(false)}
                  onSelectStockItem={() => setShowMasterMenu(false)}
                />
              ) : stage.kind === 'ledger' ? (
                <div className="relative flex-1 flex overflow-hidden">
                  <TallyLedgerCreationScreen
                    mode="standard"
                    formState={ledgerForm}
                    activeField={guide?.highlightTarget}
                    highlightTarget={guide?.highlightTarget}
                    openListKey={ledgerListOpen ? 'ledgerUnder' : null}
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
                      onSearchChange={setListSearch}
                      onHighlightIndexChange={setListHighlight}
                      onSelect={(val) => {
                        const nextForm = { ...ledgerForm, ledgerUnder: val };
                        setLedgerForm(nextForm);
                        setLedgerListOpen(false);
                        setListSearch('');
                        const err = validateInventoryField('ledgerUnder', {
                          ...walkthroughInput,
                          ledgerForm: nextForm,
                        });
                        if (err) {
                          setValidationError(err);
                          lastAutoOpenedFieldRef.current = null;
                        } else {
                          advanceFieldFrom('ledgerUnder');
                        }
                      }}
                      onClose={() => setLedgerListOpen(false)}
                    />
                  )}
                </div>
              ) : stage.kind === 'unit' ? (
                <TallyUnitCreationScreen
                  companyName={assignment.company.name}
                  financialYear={assignment.company.financialYear}
                  formState={unitForm}
                  simpleUnitOptions={unitOpenList && activeModalList ? activeModalList.options : simpleUnitOptions}
                  highlightTarget={guide?.highlightTarget}
                  openListKey={unitOpenList}
                  searchQuery={listSearch}
                  highlightedIndex={listHighlight}
                  onFieldChange={(key, value) => {
                    setValidationError(null);
                    setUnitForm((prev) => ({
                      ...prev,
                      [key]: key === 'unitType' ? (value as 'Simple' | 'Compound') : value,
                    }));
                  }}
                  onFieldFocus={() => {}}
                  onOpenList={(key) => {
                    setUnitOpenList(key);
                    setListSearch('');
                    setListHighlight(0);
                  }}
                  onCloseList={() => setUnitOpenList(null)}
                  onSearchChange={setListSearch}
                  onHighlightIndexChange={setListHighlight}
                  onSelectUnitOption={(key, value) => {
                    const nextForm = { ...unitForm, [key]: value };
                    const fieldKey = key === 'firstUnit' ? 'unitFirst' : 'unitSecond';
                    setUnitForm(nextForm);
                    setUnitOpenList(null);
                    setListSearch('');
                    const err = validateInventoryField(fieldKey, {
                      ...walkthroughInput,
                      unitForm: nextForm,
                    });
                    if (err) {
                      setValidationError(err);
                      lastAutoOpenedFieldRef.current = null;
                    } else {
                      advanceFieldFrom(fieldKey);
                    }
                  }}
                />
              ) : stage.kind === 'stock-group' ? (
                <TallyStockGroupCreationScreen
                  companyName={assignment.company.name}
                  financialYear={assignment.company.financialYear}
                  formState={sgForm}
                  groupOptions={sgListOpen && activeModalList ? activeModalList.options : stockGroupOptions}
                  highlightTarget={guide?.highlightTarget}
                  openList={sgListOpen}
                  searchQuery={listSearch}
                  highlightedIndex={listHighlight}
                  onFieldChange={(key, value) => {
                    setValidationError(null);
                    setSgForm((prev) => ({
                      ...prev,
                      [key]: key === 'addQuantities' ? (value as 'Yes' | 'No') : value,
                    }));
                  }}
                  onFieldFocus={() => {}}
                  onOpenList={() => {
                    setSgListOpen(true);
                    setListSearch('');
                    setListHighlight(0);
                  }}
                  onCloseList={() => setSgListOpen(false)}
                  onSearchChange={setListSearch}
                  onHighlightIndexChange={setListHighlight}
                  onSelectGroup={(val) => {
                    const nextForm = { ...sgForm, under: val };
                    setSgForm(nextForm);
                    setSgListOpen(false);
                    setListSearch('');
                    const err = validateInventoryField('sgUnder', {
                      ...walkthroughInput,
                      sgForm: nextForm,
                    });
                    if (err) {
                      setValidationError(err);
                      lastAutoOpenedFieldRef.current = null;
                    } else {
                      advanceFieldFrom('sgUnder');
                    }
                  }}
                />
              ) : stage.kind === 'stock-category' ? (
                <TallyStockCategoryCreationScreen
                  companyName={assignment.company.name}
                  financialYear={assignment.company.financialYear}
                  formState={scForm}
                  categoryOptions={scListOpen && activeModalList ? activeModalList.options : stockCategoryOptions}
                  highlightTarget={guide?.highlightTarget}
                  openList={scListOpen}
                  searchQuery={listSearch}
                  highlightedIndex={listHighlight}
                  onFieldChange={(key, value) => {
                    setValidationError(null);
                    setScForm((prev) => ({ ...prev, [key]: value }));
                  }}
                  onFieldFocus={() => {}}
                  onOpenList={() => {
                    setScListOpen(true);
                    setListSearch('');
                    setListHighlight(0);
                  }}
                  onCloseList={() => setScListOpen(false)}
                  onSearchChange={setListSearch}
                  onHighlightIndexChange={setListHighlight}
                  onSelectCategory={(val) => {
                    const nextForm = { ...scForm, under: val };
                    setScForm(nextForm);
                    setScListOpen(false);
                    setListSearch('');
                    const err = validateInventoryField('scUnder', {
                      ...walkthroughInput,
                      scForm: nextForm,
                    });
                    if (err) {
                      setValidationError(err);
                      lastAutoOpenedFieldRef.current = null;
                    } else {
                      advanceFieldFrom('scUnder');
                    }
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
                  hasCategories={assignment.hasStockCategories}
                  formState={siForm}
                  groupOptions={siOpenList === 'underGroup' && activeModalList ? activeModalList.options : stockGroupOptions}
                  categoryOptions={siOpenList === 'category' && activeModalList ? activeModalList.options : stockCategoryOptions}
                  unitOptions={siOpenList === 'unit' && activeModalList ? activeModalList.options : allUnitOptions}
                  highlightTarget={guide?.highlightTarget}
                  openListKey={siOpenList}
                  searchQuery={listSearch}
                  highlightedIndex={listHighlight}
                  onFieldChange={(key, value) => {
                    setValidationError(null);
                    setSiForm((prev) => ({ ...prev, [key]: value }));
                  }}
                  onFieldFocus={() => {}}
                  onOpenList={(key) => {
                    setSiOpenList(key);
                    setListSearch('');
                    setListHighlight(0);
                  }}
                  onCloseList={() => setSiOpenList(null)}
                  onSearchChange={setListSearch}
                  onHighlightIndexChange={setListHighlight}
                  onSelectListValue={(key, value) => {
                    const nextForm = { ...siForm, [key]: value };
                    const fieldKey =
                      key === 'underGroup' ? 'siUnder' : key === 'category' ? 'siCategory' : 'siUnit';
                    setSiForm(nextForm);
                    setSiOpenList(null);
                    setListSearch('');
                    const err = validateInventoryField(fieldKey, {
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
              ) : stage.kind === 'voucher' && currentVoucher?.entryMode === 'item-invoice' ? (
                <TallyItemInvoiceScreen
                  voucherType={vchType}
                  voucherNo={String(currentVoucher.order)}
                  invoiceRef={invRef}
                  date={vchDate}
                  partyLedger={invParty}
                  accountingLedger={invAcctLedger}
                  partyBalanceLabel={invParty ? ledgerBalanceLabels[invParty] : undefined}
                  accountingBalanceLabel={
                    invAcctLedger ? ledgerBalanceLabels[invAcctLedger] : undefined
                  }
                  lines={invLines}
                  narration={vchNarration}
                  partyOptions={getInventoryPartyOptions(assignment, vchType)}
                  accountingLedgerOptions={getInventoryAccountingLedgerOptions(assignment, vchType)}
                  stockItems={assignment.stockItems}
                  hasGodowns={assignment.hasGodowns}
                  godownOptions={assignment.godowns.map((g) => g.name)}
                  stockBalances={stockSummary.byItem}
                  godownBalances={stockSummary.byItemGodown}
                  highlightTarget={guide?.highlightTarget}
                  autoOpenTarget={
                    !showBriefing && !showGateway && stage.kind === 'voucher' ? activeFieldKey : null
                  }
                  onAllocModalChange={setAllocRowIndex}
                  onFieldPicked={(pickedKey, pickedValue) => {
                    let nextInput = walkthroughInput;
                    if (pickedValue !== undefined) {
                      if (pickedKey === 'invParty') {
                        nextInput = { ...walkthroughInput, invParty: pickedValue };
                      } else if (pickedKey === 'invAcct') {
                        nextInput = { ...walkthroughInput, invAcctLedger: pickedValue };
                      } else {
                        const m = pickedKey.match(/^invItem-(\d+)$/);
                        if (m) {
                          const idx = Number(m[1]);
                          nextInput = {
                            ...walkthroughInput,
                            invLines: invLines.map((l, i) =>
                              i === idx ? { ...l, itemName: pickedValue } : l,
                            ),
                          };
                        }
                      }
                    }
                    const err = validateInventoryField(pickedKey, nextInput);
                    if (err) {
                      setValidationError(err);
                      lastAutoOpenedFieldRef.current = null;
                      return;
                    }
                    setValidationError(null);
                    advanceFieldFrom(pickedKey);
                  }}
                  onAllocAccepted={(rowIndex) => {
                    setValidationError(null);
                    const totalItems = currentVoucher.items?.length ?? 0;
                    if (rowIndex + 1 < totalItems) {
                      setActiveFieldKey(`invItem-${rowIndex + 1}`);
                    } else {
                      setActiveFieldKey('accept');
                    }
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
              ) : stage.kind === 'voucher' && currentVoucher ? (
                <div className="relative flex-1 flex overflow-hidden">
                  <TallyAccountingVoucherScreen
                    voucherType={vchType}
                    voucherNo={String(currentVoucher.order)}
                    dateValue={vchDate}
                    lines={acctLines}
                    narration={vchNarration}
                    highlightTarget={guide?.highlightTarget}
                    openListTarget={acctListLineId}
                    onDateClick={() => {
                      setVchDate(currentVoucher.date);
                      advanceFieldFrom('vchDate');
                    }}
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
                      options={filteredLedgerOptions}
                      highlightedIndex={listHighlight}
                      selectedValue={acctLines.find((l) => l.id === acctListLineId)?.ledger ?? ''}
                      searchQuery={listSearch}
                      onSearchChange={setListSearch}
                      onHighlightIndexChange={setListHighlight}
                      onSelect={(val) => {
                        const targetLineId = acctListLineId;
                        const nextLines = acctLines.map((l) =>
                          l.id === targetLineId ? { ...l, ledger: val } : l,
                        );
                        setAcctLines(nextLines);
                        setAcctListLineId(null);
                        setListSearch('');
                        const err = validateInventoryField(`vchLedger-${targetLineId}`, {
                          ...walkthroughInput,
                          acctLines: nextLines,
                        });
                        if (err) {
                          setValidationError(err);
                          lastAutoOpenedFieldRef.current = null;
                        } else {
                          advanceFieldFrom(`vchLedger-${targetLineId}`);
                        }
                      }}
                      onClose={() => setAcctListLineId(null)}
                    />
                  )}
                </div>
              ) : null}

              {/* Authentic TallyPrime Right Function Bar for Vouchers (matches reference screenshot) */}
              {stage.kind === 'voucher' && !showGateway && !showBriefing && (
                <TallyRightBar
                  screenType={screenTypeForChrome}
                  activeVoucherKey={
                    vchType === 'Contra'
                      ? 'F4'
                      : vchType === 'Payment'
                        ? 'F5'
                        : vchType === 'Receipt'
                          ? 'F6'
                          : vchType === 'Journal'
                            ? 'F7'
                            : vchType === 'Sales'
                              ? 'F8'
                              : vchType === 'Purchase'
                                ? 'F9'
                                : vchType === 'Debit Note'
                                  ? 'Alt+F5'
                                  : 'Alt+F6'
                  }
                  onTriggerShortcut={(shortcut) => {
                    const map: Record<string, VoucherKind> = {
                      F4: 'Contra',
                      F5: 'Payment',
                      F6: 'Receipt',
                      F7: 'Journal',
                      F8: 'Sales',
                      F9: 'Purchase',
                      'Alt+F5': 'Debit Note',
                      'Alt+F6': 'Credit Note',
                    };
                    if (shortcut === 'F2' && currentVoucher) {
                      setVchDate(currentVoucher.date);
                      if (activeFieldKey === 'vchDate' || activeFieldKey === 'invDate') {
                        advanceFieldFrom(activeFieldKey);
                      }
                      return;
                    }
                    const nextType = map[shortcut];
                    if (nextType) {
                      setVchType(nextType);
                      if (
                        currentVoucher &&
                        nextType === currentVoucher.voucherType &&
                        (activeFieldKey === 'vchTypeBadge' || activeFieldKey === 'invTypeBadge')
                      ) {
                        advanceFieldFrom(activeFieldKey);
                      }
                    }
                  }}
                />
              )}

              {/* iOS Step Briefing Overlay (shown before entering TallyPrime live arrow guide) */}
              {showBriefing && stage.kind !== 'complete' && (
                <>
                  {stage.kind === 'company' && (
                    <InventoryStepBriefingCard
                      mode="company"
                      company={assignment.company}
                      code={assignment.code}
                      title={assignment.title}
                      scenario={assignment.scenario}
                      onContinue={() => setShowBriefing(false)}
                    />
                  )}
                  {stage.kind === 'ledger' && (
                    <InventoryStepBriefingCard
                      mode="ledger"
                      ledger={assignment.ledgers[stage.index]}
                      index={stage.index}
                      total={assignment.ledgers.length}
                      code={assignment.code}
                      onContinue={() => setShowBriefing(false)}
                    />
                  )}
                  {stage.kind === 'unit' && (
                    <InventoryStepBriefingCard
                      mode="unit"
                      unit={assignment.units[stage.index]}
                      index={stage.index}
                      total={assignment.units.length}
                      code={assignment.code}
                      onContinue={() => setShowBriefing(false)}
                    />
                  )}
                  {stage.kind === 'stock-group' && (
                    <InventoryStepBriefingCard
                      mode="stock-group"
                      stockGroup={assignment.stockGroups[stage.index]}
                      index={stage.index}
                      total={assignment.stockGroups.length}
                      code={assignment.code}
                      onContinue={() => setShowBriefing(false)}
                    />
                  )}
                  {stage.kind === 'stock-category' && (
                    <InventoryStepBriefingCard
                      mode="stock-category"
                      stockCategory={assignment.stockCategories[stage.index]}
                      index={stage.index}
                      total={assignment.stockCategories.length}
                      code={assignment.code}
                      onContinue={() => setShowBriefing(false)}
                    />
                  )}
                  {stage.kind === 'godown' && (
                    <InventoryStepBriefingCard
                      mode="godown"
                      godown={assignment.godowns[stage.index]}
                      index={stage.index}
                      total={assignment.godowns.length}
                      code={assignment.code}
                      onContinue={() => setShowBriefing(false)}
                    />
                  )}
                  {stage.kind === 'stock-item' && (
                    <InventoryStepBriefingCard
                      mode="stock-item"
                      stockItem={assignment.stockItems[stage.index]}
                      hasCategories={assignment.hasStockCategories}
                      index={stage.index}
                      total={assignment.stockItems.length}
                      code={assignment.code}
                      onContinue={() => setShowBriefing(false)}
                    />
                  )}
                  {stage.kind === 'voucher' && (
                    <InventoryStepBriefingCard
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
                  if (!showBriefing && isMasterStage(stage.kind) && !showMasterMenu) {
                    setShowMasterMenu(true);
                  } else if (!showBriefing && !showGateway && stage.kind !== 'company') {
                    setShowGateway(true);
                  } else {
                    onClose();
                  }
                }}
              />
            )}

            {/* Live Floating Peach Instruction Card + Curved Blue Arrow (Modules 2–5 standard) */}
            {!showBriefing && stage.kind !== 'complete' && guide && (
              <WalkthroughOverlay
                step={guide.step}
                stepIndex={Math.max(0, stagePos)}
                totalSteps={stageList.length}
                stepLabel={guide.stepLabel}
                highlightTarget={guide.highlightTarget}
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

        {/* Toggleable Live Stock Summary Drawer */}
        {showStockDrawer && (
          <aside className="w-[290px] shrink-0 bg-white border-l border-slate-200 flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-[#0B2342]">Live Stock Summary</h3>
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
                const qty = stockSummary.byItem[item.name] ?? 0;
                const dec = item.decimalPlaces ?? 0;
                const gdMap = stockSummary.byItemGodown[item.name] ?? {};
                return (
                  <div key={item.id} className="px-4 py-3 space-y-1">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-bold text-[#1C1C1E]">{item.name}</span>
                      <span
                        className={`font-mono font-bold tabular-nums ${
                          qty < 0 ? 'text-amber-700' : 'text-[#0B2342]'
                        }`}
                      >
                        {formatQty(qty, dec)} {item.unit}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#64748B]">
                      {item.underGroup}
                      {assignment.hasStockCategories && item.category ? ` · ${item.category}` : ''}
                    </div>
                    {assignment.hasGodowns && (
                      <div className="pt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[10.5px] font-mono tabular-nums text-[#334155]">
                        {assignment.godowns.map((gd) => {
                          const gq = gdMap[gd.name] ?? 0;
                          return (
                            <span
                              key={gd.id}
                              className={gq < 0 ? 'text-amber-700 font-semibold' : ''}
                            >
                              {gd.name}: {formatQty(gq, dec)}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="px-4 py-3 bg-slate-50">
                <div className="text-[11px] font-bold text-[#0B2342] mb-1.5">
                  Saved Vouchers ({stats.vouchersDone}/{stats.vouchersTotal})
                </div>
                <div className="space-y-1">
                  {assignment.transactions.map((tx) => {
                    const done = Boolean(savedVouchersMap[tx.id]);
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
