export type AssignmentKind =
  | 'groups'
  | 'ledgers'
  | 'vouchers'
  | 'cost-centers'
  | 'inventory'
  | 'order-vouchers'
  | 'voucher-exam';

export type VoucherKind =
  | 'Contra'
  | 'Payment'
  | 'Receipt'
  | 'Journal'
  | 'Sales'
  | 'Purchase'
  | 'Debit Note'
  | 'Credit Note';

export type VoucherShortcutKey =
  | 'F4'
  | 'F5'
  | 'F6'
  | 'F7'
  | 'F8'
  | 'F9'
  | 'Alt+F5'
  | 'Alt+F6';

export interface CompanyParticulars {
  name: string;
  address: string;
  contact: string;
  email: string;
  financialYear: string;
  fyStartDate: string; // e.g. '1-Apr-23'
  otherDetails: string;
}

export interface GroupTaskItem {
  id: string;
  order: number;
  subGroupName: string;
  primaryGroup: string;
}

export interface GroupAssignment {
  id: string;
  slug: string;
  code: string; // e.g. '5.3.1'
  title: string;
  industry: string;
  company: CompanyParticulars;
  subGroups: GroupTaskItem[];
}

export interface LedgerGroupBlock {
  subGroupName: string;
  primaryGroup: string;
  ledgers: [string, string, string];
}

export interface LedgerTaskItem {
  id: string;
  order: number;
  ledgerName: string;
  subGroupName: string;
  primaryGroup: string;
}

export interface LedgerAssignment {
  id: string;
  slug: string;
  code: string; // e.g. '6.2.1'
  companyId: string;
  title: string;
  industry: string;
  company: CompanyParticulars;
  groups: LedgerGroupBlock[];
  ledgers: LedgerTaskItem[];
}

export interface VoucherLineDef {
  ledger: string;
  group: string;
  amount: number;
}

export type BillRefMode = 'New Ref' | 'Agst Ref';

export interface VoucherTaskItem {
  id: string;
  order: number;
  refLabel: string; // '1', '2' or 'A', 'B'
  date?: string; // e.g. '01 Oct 2010'
  billRef?: string; // e.g. '108' or '2'
  billRefType?: BillRefMode;
  billPartyLedger?: string;
  description: string;
  voucherType: VoucherKind;
  shortcut: VoucherShortcutKey;
  alternateVoucherTypes?: VoucherKind[];
  debitLines: VoucherLineDef[];
  creditLines: VoucherLineDef[];
  note?: string;
}

export interface VoucherCaseAssignment {
  id: string;
  slug: string;
  code: string; // e.g. '7.3.1'
  title: string;
  companyName: string;
  focus: string;
  hasDates: boolean;
  hasBillRefs: boolean;
  transactions: VoucherTaskItem[];
  ledgerDirectory: Array<{ name: string; group: string }>;
}

export interface CostCategoryTaskItem {
  id: string;
  order: number;
  name: string;
  allocateRevenue: boolean;
  allocateNonRevenue: boolean;
}

export interface CostCentreTaskItem {
  id: string;
  order: number;
  category: string;
  name: string;
  under: string; // 'Primary'
}

export interface CostAllocationEntry {
  category: string;
  costCentre: string;
  amount: number;
}

export interface SavedCostAllocation {
  ledger: string;
  side: 'Dr' | 'Cr';
  entries: CostAllocationEntry[];
}

export interface CostCenterVoucherItem extends VoucherTaskItem {
  /** Target ledger name whose entry opens Cost Centre Allocations modal. */
  allocationLedger?: string;
  allocationSide?: 'Dr' | 'Cr';
  costAllocations?: CostAllocationEntry[];
}

export interface CostCenterAssignment {
  id: string;
  slug: string;
  code: string; // e.g. '5.1'
  title: string;
  companyName: string;
  scenario: string;
  company: CompanyParticulars;
  ledgers: LedgerTaskItem[];
  costCategories: CostCategoryTaskItem[];
  costCentres: CostCentreTaskItem[];
  transactions: CostCenterVoucherItem[];
}

export interface UnitTaskItem {
  id: string;
  order: number;
  unitType: 'Simple' | 'Compound';
  symbol: string;
  formalName: string;
  uqc?: string;
  decimalPlaces: number;
  /** Compound unit fields (e.g. 1 Ltr of 1000 ml). */
  firstUnit?: string;
  conversion?: number;
  secondUnit?: string;
}

export interface StockGroupTaskItem {
  id: string;
  order: number;
  name: string;
  under: string; // 'Primary'
  addQuantities?: boolean;
}

export interface StockCategoryTaskItem {
  id: string;
  order: number;
  name: string;
  under: string; // 'Primary'
}

export interface GodownTaskItem {
  id: string;
  order: number;
  name: string;
  under: string; // 'Primary'
}

export interface StockItemTaskItem {
  id: string;
  order: number;
  name: string;
  underGroup: string; // 'Primary' or a StockGroupTaskItem.name
  category?: string; // 'Not Applicable' or a StockCategoryTaskItem.name
  unit: string; // symbol of UnitTaskItem
  decimalPlaces?: number;
}

export interface ItemGodownAllocation {
  godown: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface InvoiceItemLineDef {
  itemName: string;
  unit: string;
  quantity: number;
  rate: number;
  amount: number;
  godownAllocations?: ItemGodownAllocation[];
  sourceNote?: string;
}

export interface InventoryVoucherItem {
  id: string;
  order: number;
  refLabel: string;
  date: string;
  description: string;
  voucherType: VoucherKind;
  shortcut: VoucherShortcutKey;
  /** 'item-invoice' for Purchase, Sales, Debit Note, Credit Note; 'accounting' for Contra, Payment, Receipt. */
  entryMode: 'accounting' | 'item-invoice';
  /** Accounting mode lines (Contra / Payment / Receipt). */
  debitLines?: VoucherLineDef[];
  creditLines?: VoucherLineDef[];
  /** Item Invoice mode fields (Purchase / Sales / Debit Note / Credit Note). */
  partyLedger?: string;
  accountingLedger?: string; // e.g., 'Purchase', 'Sales', 'Purchase Return', 'Sales Return'
  invoiceRef?: string;
  items?: InvoiceItemLineDef[];
  invoiceTotal?: number;
  /** Optional banking metadata (cheque number, bank name, branch). */
  chequeNo?: string;
  chequeBank?: string;
  chequeBranch?: string;
  /** Helpful inline note shown on briefings and reference tables. */
  note?: string;
  noteTone?: 'info' | 'warning';
}

export interface InventoryAssignment {
  id: string;
  slug: string;
  code: string; // '6.1'..'6.4'
  title: string;
  companyName: string;
  subtitle: string;
  scenario: string;
  company: CompanyParticulars;
  hasStockGroups: boolean;
  hasStockCategories: boolean;
  hasGodowns: boolean;
  hasCompoundUnits?: boolean;
  ledgers: LedgerTaskItem[];
  units: UnitTaskItem[];
  stockGroups: StockGroupTaskItem[];
  stockCategories: StockCategoryTaskItem[];
  godowns: GodownTaskItem[];
  stockItems: StockItemTaskItem[];
  transactions: InventoryVoucherItem[];
}

export interface SavedInvoiceItemLine {
  itemName: string;
  unit: string;
  quantity: number;
  rate: number;
  amount: number;
  godownAllocations?: ItemGodownAllocation[];
}

export interface SavedVoucherRecord {
  taskId: string;
  voucherType: VoucherKind;
  date: string;
  billRef?: string;
  billRefType?: BillRefMode;
  debitLines: Array<{ ledger: string; amount: number }>;
  creditLines: Array<{ ledger: string; amount: number }>;
  costAllocations?: SavedCostAllocation[];
  /** Inventory Item Invoice saved details. */
  partyLedger?: string;
  accountingLedger?: string;
  invoiceRef?: string;
  itemLines?: SavedInvoiceItemLine[];
  narration: string;
  savedAt: string;
}

export interface AssignmentProgressState {
  version: 1;
  companySetupsDone: Record<string, boolean>; // key: assignmentId
  groupsDone: Record<string, Record<string, boolean>>; // key: assignmentId -> taskId -> true
  ledgersDone: Record<string, Record<string, boolean>>; // key: assignmentId -> taskId -> true
  costCategoriesDone?: Record<string, Record<string, boolean>>; // key: assignmentId -> catId -> true
  costCentresDone?: Record<string, Record<string, boolean>>; // key: assignmentId -> ccId -> true
  unitsDone?: Record<string, Record<string, boolean>>; // key: assignmentId -> unitId -> true
  stockGroupsDone?: Record<string, Record<string, boolean>>; // key: assignmentId -> sgId -> true
  stockCategoriesDone?: Record<string, Record<string, boolean>>; // key: assignmentId -> scId -> true
  godownsDone?: Record<string, Record<string, boolean>>; // key: assignmentId -> godownId -> true
  stockItemsDone?: Record<string, Record<string, boolean>>; // key: assignmentId -> itemId -> true
  voucherTypesDone?: Record<string, Record<string, boolean>>; // key: assignmentId -> vtypeId -> true
  orderVouchersDone?: Record<string, Record<string, SavedOrderVoucherRecord>>; // key: assignmentId -> txId -> saved
  vouchersDone: Record<string, Record<string, SavedVoucherRecord>>; // key: caseId/assignmentId -> taskId -> saved
}

export type OrderVoucherKind =
  | 'Purchase Order'
  | 'Receipt Note'
  | 'Sales Order'
  | 'Delivery Note'
  | 'Rejections Out'
  | 'Rejections In'
  | 'Stock Journal'
  | 'Physical Stock'
  | 'Purchase'
  | 'Sales'
  | 'Debit Note'
  | 'Receipt'
  | 'Payment';

export type OrderVoucherShortcutKey =
  | 'Ctrl+F9'
  | 'Alt+F9'
  | 'Ctrl+F8'
  | 'Alt+F8'
  | 'Ctrl+F5'
  | 'Ctrl+F6'
  | 'Alt+F7'
  | 'Ctrl+F7'
  | 'F9'
  | 'F8'
  | 'Alt+F5'
  | 'F6'
  | 'F5';

export interface VoucherTypeAlterTask {
  id: string;
  order: number;
  name: string;
  abbreviation: string;
  methodOfNumbering: 'Automatic';
  useAdvanceConfig: boolean;
  startingNumber: number;
  widthOfNumericalPart: number;
  prefillWithZero: boolean;
  restartApplicableFrom: string; // '01-Apr-2026'
  restartStartingNumber: number;
  restartPeriodicity: 'Yearly';
  prefixApplicableFrom: string; // '01-Apr-2026'
  prefix: string; // e.g., 'PO', 'Del Note', 'Invoice No', 'DN'
  suffix: string; // '' (Skip)
  useEffectiveDates: boolean;
  optionalAsDefault: boolean;
  useCommonNarration: boolean;
  narrationForEachEntry?: boolean;
  printAfterSaving: boolean;
  defaultPrintTitle?: string;
  declaration?: string;
}

export interface OrderLedgerTaskItem extends LedgerTaskItem {
  isAlterExisting?: boolean;
  maintainBillByBill?: boolean;
  openingBalance?: number;
  openingBalanceType?: 'Dr' | 'Cr';
}

export interface OrderItemLineDef {
  itemName: string;
  unit: string;
  godown: string;
  quantity: number;
  rate: number;
  amount: number;
  dueDate?: string;
  trackingNo?: string;
  orderNo?: string;
}

export interface OrderStockJournalLine {
  itemName: string;
  godown: string;
  unit: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface OrderPhysicalStockLine {
  itemName: string;
  godown: string;
  unit: string;
  quantity: number;
}

export interface OrderVoucherTaskItem {
  id: string;
  order: number;
  refLabel: string;
  date: string; // e.g., '01-Apr-2026'
  description: string;
  voucherType: OrderVoucherKind;
  shortcut: OrderVoucherShortcutKey;
  /** Auto-generated formatted voucher number derived from Step 3 prefix settings (e.g., PO0001, Del Note0001, Invoice No0001, DN0001). */
  autoVoucherNo?: string;
  /** Optional raw reference / supplier invoice / tracking number typed by user. */
  referenceNo?: string;
  supplierInvoiceNo?: string;
  originalInvoiceNo?: string;
  originalInvoiceDate?: string;
  orderNo?: string;
  trackingNo?: string;
  deliveryNoteRef?: string;
  receiptNoteRefs?: string[];
  partyLedger?: string;
  accountingLedger?: string;
  items?: OrderItemLineDef[];
  invoiceTotal?: number;
  /** Stock Journal side-by-side panels */
  sourceItems?: OrderStockJournalLine[];
  destinationItems?: OrderStockJournalLine[];
  /** Physical Stock verification lines */
  physicalItems?: OrderPhysicalStockLine[];
  /** Banking (Receipt / Payment) */
  bankAccount?: string;
  billRef?: string;
  billRefType?: BillRefMode;
  amount?: number;
  instrumentType?: string;
  instrumentNo?: string;
  instrumentBank?: string;
  instrumentBranch?: string;
  favouringName?: string;
  narration: string;
  note?: string;
}

export interface SavedOrderVoucherRecord {
  taskId: string;
  voucherType: OrderVoucherKind;
  date: string;
  voucherNo: string;
  referenceNo?: string;
  partyLedger?: string;
  accountingLedger?: string;
  amount: number;
  items?: OrderItemLineDef[];
  sourceItems?: OrderStockJournalLine[];
  destinationItems?: OrderStockJournalLine[];
  physicalItems?: OrderPhysicalStockLine[];
  orderNo?: string;
  trackingNo?: string;
  billRef?: string;
  instrumentNo?: string;
  narration: string;
  savedAt: string;
}

export interface OrderVoucherAssignment {
  id: string;
  slug: string;
  code: string; // '7.1'
  title: string;
  companyName: string;
  subtitle: string;
  scenario: string;
  company: CompanyParticulars & {
    mailingName: string;
    country: string;
    state: string;
    pincode: string;
    phone: string;
    mobile: string;
    website: string;
  };
  transactionSummary: Array<{ date: string; particulars: string }>;
  stockGroups: StockGroupTaskItem[];
  units: UnitTaskItem[];
  godowns: GodownTaskItem[];
  stockItems: StockItemTaskItem[];
  voucherTypes: VoucherTypeAlterTask[];
  ledgers: OrderLedgerTaskItem[];
  transactions: OrderVoucherTaskItem[];
}

export const TALLY_PRIMARY_GROUPS: readonly string[] = [
  'Bank Accounts',
  'Bank OD A/c',
  'Branch / Divisions',
  'Capital Account',
  'Cash-in-Hand',
  'Current Assets',
  'Current Liabilities',
  'Deposits (Asset)',
  'Direct Expenses',
  'Direct Incomes',
  'Duties & Taxes',
  'Fixed Assets',
  'Indirect Expenses',
  'Indirect Incomes',
  'Investments',
  'Loans & Advances (Asset)',
  'Loans (Liability)',
  'Misc. Expenses (ASSET)',
  'Provisions',
  'Purchase Accounts',
  'Reserves & Surplus',
  'Sales Accounts',
  'Secured Loans',
  'Stock-in-Hand',
  'Sundry Creditors',
  'Sundry Debtors',
  'Suspense A/c',
  'Unsecured Loans',
] as const;

export const VOUCHER_TYPE_META: Record<
  VoucherKind,
  { shortcut: VoucherShortcutKey; badgeBg: string; shortLabel: string }
> = {
  Contra: { shortcut: 'F4', badgeBg: '#1e5c8e', shortLabel: 'Contra' },
  Payment: { shortcut: 'F5', badgeBg: '#0f766e', shortLabel: 'Payment' },
  Receipt: { shortcut: 'F6', badgeBg: '#15803d', shortLabel: 'Receipt' },
  Journal: { shortcut: 'F7', badgeBg: '#2c649c', shortLabel: 'Journal' },
  Sales: { shortcut: 'F8', badgeBg: '#b45309', shortLabel: 'Sales' },
  Purchase: { shortcut: 'F9', badgeBg: '#7e22ce', shortLabel: 'Purchase' },
  'Debit Note': { shortcut: 'Alt+F5', badgeBg: '#be123c', shortLabel: 'Debit Note' },
  'Credit Note': { shortcut: 'Alt+F6', badgeBg: '#4338ca', shortLabel: 'Credit Note' },
};
