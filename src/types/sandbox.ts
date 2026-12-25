export interface F11Features {
  showMoreFeatures: boolean;
  showAllFeatures: boolean;
  // Accounting
  maintainAccounts: boolean;
  enableBillWiseEntry: boolean;
  enableCostCentres: boolean;
  enableInterestCalculation: boolean;
  // Inventory
  maintainInventory: boolean;
  integrateAccountsInventory: boolean;
  enableMultiplePriceLevels: boolean;
  enableBatches: boolean;
  maintainExpiryDates: boolean;
  enableJobOrderProcessing: boolean;
  enableCostTracking: boolean;
  useDiscountColumn: boolean;
  useActualBilledQty: boolean;
  // Taxation
  enableGst: boolean;
  setAlterGstRate: boolean;
  enableTds: boolean;
  enableTcs: boolean;
  enableVat: boolean;
  enableExcise: boolean;
  enableServiceTax: boolean;
  // Online Access
  enableBrowserAccess: boolean;
  enableTallyNetServices: boolean;
  // Payroll
  maintainPayroll: boolean;
  enablePayrollStatutory: boolean;
  // Others
  enableMultipleAddresses: boolean;
  markModifiedVouchers: boolean;
}

export type F12ContextKey = 'company' | 'ledger' | 'voucher' | 'general';

export interface F12CompanyConfig {
  showMore: boolean;
  showAll: boolean;
  provideContactDetails: boolean;
  useTallyVault: boolean;
  useUserAccessControl: boolean;
  provideAdditionalBaseCurrency: boolean;
}

export interface F12LedgerConfig {
  showMore: boolean;
  showAll: boolean;
  provideAliases: boolean;
  provideLanguageAliases: boolean;
  provideMailingDetails: boolean;
  provideContactDetails: boolean;
  provideBankDetails: boolean;
  provideCreditLimits: boolean;
  useDefaultBillCreditPeriod: boolean;
  providePanItDetails: boolean;
}

export interface F12VoucherConfig {
  showMore: boolean;
  showAll: boolean;
  useSingleEntryMode: boolean;
  useCrDrInsteadOfToBy: boolean;
  showNarration: boolean;
  showBillWiseDetails: boolean;
  showCostCentres: boolean;
  skipDateField: boolean;
  showInventoryDetails: boolean;
  preAllocateBills: boolean;
}

export interface F12GeneralConfig {
  showMore: boolean;
  showAll: boolean;
  showPercentages: boolean;
  showOpeningBalance: boolean;
  showTransactions: boolean;
  showClosingBalance: boolean;
  useColorInReports: boolean;
  formatNumbersIndian: boolean;
}

export interface F12ConfigSet {
  company: F12CompanyConfig;
  ledger: F12LedgerConfig;
  voucher: F12VoucherConfig;
  general: F12GeneralConfig;
}

export type BillRefType = 'New Ref' | 'Agst Ref' | 'Advance' | 'On Account';

export interface BillAllocation {
  id: string;
  refType: BillRefType;
  billName: string;
  dueDate: string;
  amount: number;
  side: 'Dr' | 'Cr';
}

export interface SandboxLedger {
  id: string;
  name: string;
  alias?: string;
  group: string;
  maintainBillByBill: boolean;
  defaultCreditPeriod?: string;
  openingBalance: number;
  openingSide: 'Dr' | 'Cr';
  state?: string;
  pan?: string;
  gstApplicable?: boolean;
  tdsApplicable?: boolean;
  tdsNature?: string;
  deducteeType?: string;
  dutyType?: string;
}

export type SandboxVoucherType =
  | 'Contra'
  | 'Payment'
  | 'Receipt'
  | 'Journal'
  | 'Sales'
  | 'Purchase';

export interface SandboxVoucherLine {
  ledgerName: string;
  side: 'Dr' | 'Cr';
  amount: number;
  billAllocations?: BillAllocation[];
}

export interface SandboxVoucher {
  id: string;
  voucherType: SandboxVoucherType;
  voucherNo: string;
  date: string;
  narration: string;
  lines: SandboxVoucherLine[];
  modified?: boolean;
}

export interface PendingBill {
  billName: string;
  ledgerName: string;
  dueDate: string;
  originalAmount: number;
  pendingAmount: number;
  side: 'Dr' | 'Cr';
  sourceVoucher: string;
}

export interface SandboxCompanyInfo {
  name: string;
  mailingName: string;
  address: string;
  state: string;
  country: string;
  pincode: string;
  mobile: string;
  email: string;
  financialYearFrom: string;
  booksFrom: string;
  currentDate: string;
  periodLabel: string;
  gstin: string;
  tanNumber: string;
}

export interface TallySandboxState {
  version: 1;
  company: SandboxCompanyInfo;
  f11: F11Features;
  f12: F12ConfigSet;
  ledgers: SandboxLedger[];
  vouchers: SandboxVoucher[];
}

export type TallyTopMenuId =
  | 'company'
  | 'data'
  | 'exchange'
  | 'import'
  | 'export'
  | 'share'
  | 'print'
  | 'help';

export type SandboxView =
  | 'gateway'
  | 'company-alter'
  | 'f11-features'
  | 'master-list'
  | 'ledger-create'
  | 'chart-of-accounts'
  | 'voucher-entry'
  | 'day-book'
  | 'balance-sheet'
  | 'profit-loss'
  | 'trial-balance'
  | 'bills-outstanding'
  | 'stock-summary'
  | 'ratio-analysis'
  | 'banking'
  | 'display-more-reports'
  | 'tds-outstandings';

export interface TallySettingRowDef<TKey extends string = string> {
  key: TKey;
  label: string;
  section: string;
  tier: 'basic' | 'more' | 'all';
  indent?: boolean;
  dependsOn?: TKey;
  helpText: string;
}
