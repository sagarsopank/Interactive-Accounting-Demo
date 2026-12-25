import type {
  BillAllocation,
  F11Features,
  F12CompanyConfig,
  F12ConfigSet,
  F12ContextKey,
  F12GeneralConfig,
  F12LedgerConfig,
  F12VoucherConfig,
  PendingBill,
  SandboxLedger,
  SandboxView,
  SandboxVoucher,
  SandboxVoucherType,
  TallySandboxState,
  TallySettingRowDef,
  TallyTopMenuId,
} from '../types/sandbox';

export const SANDBOX_STORAGE_PREFIX = 'tallyprime_sandbox_v1:';

export const BILL_WISE_GROUPS = new Set([
  'Sundry Creditors',
  'Sundry Debtors',
]);

export function getSandboxStorageKey(email: string): string {
  return `${SANDBOX_STORAGE_PREFIX}${email.trim().toLowerCase()}`;
}

export const F11_FEATURE_ROWS: readonly TallySettingRowDef<Exclude<keyof F11Features, 'showMoreFeatures' | 'showAllFeatures'>>[] = [
  // Accounting
  { key: 'maintainAccounts', label: 'Maintain Accounts', section: 'Accounting', tier: 'basic', helpText: 'Enable accounting ledgers and vouchers for the company.' },
  { key: 'enableBillWiseEntry', label: 'Enable Bill-wise entry', section: 'Accounting', tier: 'basic', indent: true, dependsOn: 'maintainAccounts', helpText: 'Track balances bill-by-bill for Sundry Debtors and Creditors.' },
  { key: 'enableCostCentres', label: 'Enable Cost Centres', section: 'Accounting', tier: 'more', dependsOn: 'maintainAccounts', helpText: 'Allocate expenses and incomes across departments or projects.' },
  { key: 'enableInterestCalculation', label: 'Enable Interest Calculation', section: 'Accounting', tier: 'more', dependsOn: 'maintainAccounts', helpText: 'Calculate interest automatically on overdue balances.' },
  // Inventory
  { key: 'maintainInventory', label: 'Maintain Inventory', section: 'Inventory', tier: 'basic', helpText: 'Track stock groups, items, units, and godowns.' },
  { key: 'integrateAccountsInventory', label: 'Integrate Accounts with Inventory', section: 'Inventory', tier: 'more', indent: true, dependsOn: 'maintainInventory', helpText: 'Reflect closing stock value directly in financial statements.' },
  { key: 'enableMultiplePriceLevels', label: 'Enable multiple Price Levels', section: 'Inventory', tier: 'more', dependsOn: 'maintainInventory', helpText: 'Maintain dealer, wholesale, and retail price lists.' },
  { key: 'enableBatches', label: 'Enable Batches', section: 'Inventory', tier: 'more', dependsOn: 'maintainInventory', helpText: 'Track stock items by lot or batch number.' },
  { key: 'maintainExpiryDates', label: 'Maintain Expiry Date for Batches', section: 'Inventory', tier: 'more', indent: true, dependsOn: 'enableBatches', helpText: 'Store manufacturing and expiry dates for batches.' },
  { key: 'enableJobOrderProcessing', label: 'Enable Job Order Processing', section: 'Inventory', tier: 'all', dependsOn: 'maintainInventory', helpText: 'Record Job Work In and Job Work Out orders.' },
  { key: 'enableCostTracking', label: 'Enable Cost Tracking', section: 'Inventory', tier: 'all', dependsOn: 'maintainInventory', helpText: 'Track item-wise profitability across transactions.' },
  { key: 'useDiscountColumn', label: 'Use Discount column in invoices', section: 'Inventory', tier: 'more', dependsOn: 'maintainInventory', helpText: 'Show percentage discount column in sales/purchase invoices.' },
  { key: 'useActualBilledQty', label: 'Use separate Actual and Billed Quantity columns', section: 'Inventory', tier: 'more', dependsOn: 'maintainInventory', helpText: 'Differentiate delivered quantity from billed quantity.' },
  // Taxation
  { key: 'enableGst', label: 'Enable Goods and Services Tax (GST)', section: 'Taxation', tier: 'basic', helpText: 'Activate GST registration, returns, e-Invoice, and e-Way Bill.' },
  { key: 'setAlterGstRate', label: 'Set/Alter GST Rate and Other Details', section: 'Taxation', tier: 'basic', indent: true, dependsOn: 'enableGst', helpText: 'Configure HSN/SAC and default company GST rates.' },
  { key: 'enableTds', label: 'Enable Tax Deducted at Source (TDS)', section: 'Taxation', tier: 'basic', helpText: 'Activate TDS deductor details, Nature of Payments, and reports.' },
  { key: 'enableTcs', label: 'Enable Tax Collected at Source (TCS)', section: 'Taxation', tier: 'more', helpText: 'Enable TCS collection and statutory reports.' },
  { key: 'enableVat', label: 'Enable Value Added Tax (VAT)', section: 'Taxation', tier: 'all', helpText: 'Support legacy or regional VAT compliance.' },
  { key: 'enableExcise', label: 'Enable Excise', section: 'Taxation', tier: 'all', helpText: 'Enable excise-related details in vouchers.' },
  { key: 'enableServiceTax', label: 'Enable Service Tax', section: 'Taxation', tier: 'all', helpText: 'Access legacy Service Tax configuration.' },
  // Online Access
  { key: 'enableBrowserAccess', label: 'Enable Browser Access for Reports', section: 'Online Access', tier: 'more', helpText: 'Allow viewing live business reports via web browser.' },
  { key: 'enableTallyNetServices', label: 'Enable Tally.NET Services for Remote Access', section: 'Online Access', tier: 'more', helpText: 'Enable remote access and company synchronisation.' },
  // Payroll
  { key: 'maintainPayroll', label: 'Maintain Payroll', section: 'Payroll', tier: 'all', helpText: 'Manage employee masters, attendance, and payslips.' },
  { key: 'enablePayrollStatutory', label: 'Enable Payroll Statutory', section: 'Payroll', tier: 'all', indent: true, dependsOn: 'maintainPayroll', helpText: 'Track PF, ESI, PT, and income tax deductions.' },
  // Others
  { key: 'enableMultipleAddresses', label: 'Enable multiple addresses', section: 'Others', tier: 'more', helpText: 'Store branch and warehouse addresses for the company.' },
  { key: 'markModifiedVouchers', label: 'Mark modified vouchers', section: 'Others', tier: 'more', helpText: 'Flag vouchers altered after creation for audit review.' },
];

export const F12_COMPANY_ROWS: readonly TallySettingRowDef<Exclude<keyof F12CompanyConfig, 'showMore' | 'showAll'>>[] = [
  { key: 'provideContactDetails', label: 'Provide Contact Details', section: 'General', tier: 'basic', helpText: 'Show telephone, mobile, fax, e-mail, and website fields.' },
  { key: 'useTallyVault', label: 'Use TallyVault Password to encrypt Company Data', section: 'Security', tier: 'more', helpText: 'Prompt for TallyVault encryption setup.' },
  { key: 'useUserAccessControl', label: 'Use User Access Control', section: 'Security', tier: 'more', helpText: 'Show administrator username and password fields.' },
  { key: 'provideAdditionalBaseCurrency', label: 'Provide Additional Base Currency details', section: 'Currency', tier: 'all', helpText: 'Display formal name, suffix, decimal places, and word format.' },
];

export const F12_LEDGER_ROWS: readonly TallySettingRowDef<Exclude<keyof F12LedgerConfig, 'showMore' | 'showAll'>>[] = [
  { key: 'provideAliases', label: 'Provide aliases along with name', section: 'General Details', tier: 'basic', helpText: 'Show alias field below ledger name.' },
  { key: 'provideLanguageAliases', label: 'Provide language aliases for name', section: 'General Details', tier: 'all', helpText: 'Support multilingual display names.' },
  { key: 'provideMailingDetails', label: 'Provide Mailing Details', section: 'Party Details', tier: 'basic', helpText: 'Display name, address, state, country, and pincode.' },
  { key: 'provideContactDetails', label: 'Provide Contact Details', section: 'Party Details', tier: 'more', helpText: 'Show contact person, phone, and email fields.' },
  { key: 'provideBankDetails', label: 'Provide Bank Details', section: 'Banking Details', tier: 'basic', helpText: 'Show bank account toggle inside ledger creation.' },
  { key: 'provideCreditLimits', label: 'Provide Credit Limits', section: 'Bill-wise & Credit', tier: 'all', helpText: 'Allow specifying maximum credit limit for parties.' },
  { key: 'useDefaultBillCreditPeriod', label: 'Provide Default Credit Period for Bill-wise', section: 'Bill-wise & Credit', tier: 'basic', helpText: 'Show default credit period field when Bill-wise is Yes.' },
  { key: 'providePanItDetails', label: 'Provide PAN/IT No. Details', section: 'Tax Registration Details', tier: 'basic', helpText: 'Show PAN/IT number field for parties.' },
];

export const F12_VOUCHER_ROWS: readonly TallySettingRowDef<Exclude<keyof F12VoucherConfig, 'showMore' | 'showAll'>>[] = [
  { key: 'useCrDrInsteadOfToBy', label: 'Use Cr/Dr instead of To/By during voucher entry', section: 'General Details', tier: 'basic', helpText: 'Display Dr and Cr prefixes on accounting lines.' },
  { key: 'useSingleEntryMode', label: 'Use Single Entry mode for Payment/Receipt/Contra', section: 'General Details', tier: 'more', helpText: 'Select bank/cash account at the top of voucher entry.' },
  { key: 'showNarration', label: 'Provide Narration for each voucher', section: 'General Details', tier: 'basic', helpText: 'Show narration text box at the bottom of vouchers.' },
  { key: 'showBillWiseDetails', label: 'Show Bill-wise details during voucher entry', section: 'Bill-wise Details', tier: 'basic', helpText: 'Prompt Bill-wise allocation modal on party lines.' },
  { key: 'preAllocateBills', label: 'Pre-allocate bills for Payment/Receipt/Journal', section: 'Bill-wise Details', tier: 'more', helpText: 'Open pending bill list automatically on party selection.' },
  { key: 'showCostCentres', label: 'Show Cost Centre allocation', section: 'Accounting Allocations', tier: 'more', helpText: 'Display cost centre tag when enabled in F11.' },
  { key: 'skipDateField', label: 'Skip Date field during voucher creation', section: 'Advanced', tier: 'all', helpText: 'Jump directly from voucher number to particulars.' },
  { key: 'showInventoryDetails', label: 'Show Inventory allocations for invoices', section: 'Inventory Details', tier: 'all', helpText: 'Display item quantity/rate line hint on Sales/Purchase.' },
];

export const F12_GENERAL_ROWS: readonly TallySettingRowDef<Exclude<keyof F12GeneralConfig, 'showMore' | 'showAll'>>[] = [
  { key: 'showOpeningBalance', label: 'Show Opening Balance', section: 'Display Columns', tier: 'basic', helpText: 'Include opening balance column in Trial Balance/Reports.' },
  { key: 'showTransactions', label: 'Show Transactions (Debit/Credit)', section: 'Display Columns', tier: 'more', helpText: 'Include period debit and credit movement columns.' },
  { key: 'showClosingBalance', label: 'Show Closing Balance', section: 'Display Columns', tier: 'basic', helpText: 'Display net closing balance in reports.' },
  { key: 'showPercentages', label: 'Show Percentages in Financial Statements', section: 'Display Columns', tier: 'more', helpText: 'Append percentage share next to report totals.' },
  { key: 'formatNumbersIndian', label: 'Format numbers in Indian style (Lakhs/Crores)', section: 'Formatting', tier: 'basic', helpText: 'Use 1,23,456.00 grouping instead of international commas.' },
  { key: 'useColorInReports', label: 'Show highlighted rows in reports', section: 'Formatting', tier: 'all', helpText: 'Shade alternate and subtotal rows in blue/amber.' },
];

export function isSettingVisible(
  tier: 'basic' | 'more' | 'all',
  showMore: boolean,
  showAll: boolean,
): boolean {
  if (showAll) return true;
  if (tier === 'basic') return true;
  if (tier === 'more') return showMore;
  return false;
}

export function getF12RowsForContext(context: F12ContextKey) {
  switch (context) {
    case 'company':
      return F12_COMPANY_ROWS;
    case 'ledger':
      return F12_LEDGER_ROWS;
    case 'voucher':
      return F12_VOUCHER_ROWS;
    case 'general':
      return F12_GENERAL_ROWS;
  }
}

export function createDefaultSandboxState(): TallySandboxState {
  return {
    version: 1,
    company: {
      name: 'Tavish Electronics',
      mailingName: 'Tavish Electronics',
      address: 'Andheri East, Mumbai',
      state: 'Maharashtra',
      country: 'India',
      pincode: '400069',
      mobile: '9820012345',
      email: 'accounts@tavishelectronics.in',
      financialYearFrom: '1-Apr-26',
      booksFrom: '1-Apr-26',
      currentDate: '1-Apr-26',
      periodLabel: '1-Apr-26 to 31-Mar-27',
      gstin: '27AABCT1234C1Z5',
      tanNumber: 'MUMG12345K',
    },
    f11: {
      showMoreFeatures: true,
      showAllFeatures: false,
      maintainAccounts: true,
      enableBillWiseEntry: true,
      enableCostCentres: false,
      enableInterestCalculation: false,
      maintainInventory: true,
      integrateAccountsInventory: true,
      enableMultiplePriceLevels: false,
      enableBatches: false,
      maintainExpiryDates: false,
      enableJobOrderProcessing: false,
      enableCostTracking: false,
      useDiscountColumn: false,
      useActualBilledQty: false,
      enableGst: true,
      setAlterGstRate: false,
      enableTds: true,
      enableTcs: false,
      enableVat: false,
      enableExcise: false,
      enableServiceTax: false,
      enableBrowserAccess: true,
      enableTallyNetServices: false,
      maintainPayroll: false,
      enablePayrollStatutory: false,
      enableMultipleAddresses: false,
      markModifiedVouchers: false,
    },
    f12: {
      company: {
        showMore: false,
        showAll: false,
        provideContactDetails: true,
        useTallyVault: false,
        useUserAccessControl: false,
        provideAdditionalBaseCurrency: false,
      },
      ledger: {
        showMore: true,
        showAll: false,
        provideAliases: true,
        provideLanguageAliases: false,
        provideMailingDetails: true,
        provideContactDetails: false,
        provideBankDetails: true,
        provideCreditLimits: false,
        useDefaultBillCreditPeriod: true,
        providePanItDetails: true,
      },
      voucher: {
        showMore: true,
        showAll: false,
        useSingleEntryMode: false,
        useCrDrInsteadOfToBy: true,
        showNarration: true,
        showBillWiseDetails: true,
        showCostCentres: false,
        skipDateField: false,
        showInventoryDetails: false,
        preAllocateBills: true,
      },
      general: {
        showMore: true,
        showAll: false,
        showPercentages: false,
        showOpeningBalance: true,
        showTransactions: true,
        showClosingBalance: true,
        useColorInReports: true,
        formatNumbersIndian: true,
      },
    },
    ledgers: [
      { id: 'ldg-cash', name: 'Cash', group: 'Cash-in-Hand', maintainBillByBill: false, openingBalance: 125000, openingSide: 'Dr' },
      { id: 'ldg-hdfc', name: 'HDFC Bank', group: 'Bank Accounts', maintainBillByBill: false, openingBalance: 850000, openingSide: 'Dr' },
      { id: 'ldg-capital', name: 'Capital Account', group: 'Capital Account', maintainBillByBill: false, openingBalance: 975000, openingSide: 'Cr' },
      { id: 'ldg-prof-fees', name: 'Professional Fees', group: 'Indirect Expenses', maintainBillByBill: false, openingBalance: 0, openingSide: 'Dr', tdsApplicable: true, tdsNature: 'Professional Fees' },
      { id: 'ldg-apex', name: 'Apex Consultants', group: 'Sundry Creditors', maintainBillByBill: true, defaultCreditPeriod: '30 Days', openingBalance: 0, openingSide: 'Cr', state: 'Maharashtra', pan: 'ABCDE1234F', tdsApplicable: true, deducteeType: 'Partnership Firm' },
      { id: 'ldg-techcorp', name: 'Metro Traders', group: 'Sundry Debtors', maintainBillByBill: true, defaultCreditPeriod: '15 Days', openingBalance: 0, openingSide: 'Dr', state: 'Maharashtra', pan: 'AAECM9876K' },
      { id: 'ldg-tds', name: 'TDS Payable', group: 'Duties & Taxes', maintainBillByBill: false, openingBalance: 0, openingSide: 'Cr', dutyType: 'TDS', tdsNature: 'Professional Fees' },
      { id: 'ldg-sales', name: 'Sales Account', group: 'Sales Accounts', maintainBillByBill: false, openingBalance: 0, openingSide: 'Cr', gstApplicable: true },
      { id: 'ldg-purchase', name: 'Purchase Account', group: 'Purchase Accounts', maintainBillByBill: false, openingBalance: 0, openingSide: 'Dr', gstApplicable: true },
    ],
    vouchers: [
      {
        id: 'vch-seed-1',
        voucherType: 'Journal',
        voucherNo: '1',
        date: '1-Apr-26',
        narration: 'Being professional fees booked with TDS @10% u/s 194J.',
        lines: [
          { ledgerName: 'Professional Fees', side: 'Dr', amount: 50000 },
          {
            ledgerName: 'Apex Consultants',
            side: 'Cr',
            amount: 45000,
            billAllocations: [
              {
                id: 'ba-seed-1',
                refType: 'New Ref',
                billName: 'APX/26-27/01',
                dueDate: '1-May-26',
                amount: 45000,
                side: 'Cr',
              },
            ],
          },
          { ledgerName: 'TDS Payable', side: 'Cr', amount: 5000 },
        ],
      },
    ],
  };
}

export function loadSandboxState(
  storage: Pick<Storage, 'getItem'> | null | undefined,
  email: string,
  isGuest: boolean,
): TallySandboxState {
  if (isGuest || !storage) return createDefaultSandboxState();
  try {
    const raw = storage.getItem(getSandboxStorageKey(email));
    if (!raw) return createDefaultSandboxState();
    const parsed = JSON.parse(raw) as Partial<TallySandboxState>;
    const defaults = createDefaultSandboxState();
    return {
      version: 1,
      company: { ...defaults.company, ...(parsed.company ?? {}) },
      f11: { ...defaults.f11, ...(parsed.f11 ?? {}) },
      f12: {
        company: { ...defaults.f12.company, ...(parsed.f12?.company ?? {}) },
        ledger: { ...defaults.f12.ledger, ...(parsed.f12?.ledger ?? {}) },
        voucher: { ...defaults.f12.voucher, ...(parsed.f12?.voucher ?? {}) },
        general: { ...defaults.f12.general, ...(parsed.f12?.general ?? {}) },
      },
      ledgers: Array.isArray(parsed.ledgers) && parsed.ledgers.length > 0 ? parsed.ledgers : defaults.ledgers,
      vouchers: Array.isArray(parsed.vouchers) ? parsed.vouchers : defaults.vouchers,
    };
  } catch {
    return createDefaultSandboxState();
  }
}

export function saveSandboxState(
  storage: Pick<Storage, 'setItem'> | null | undefined,
  email: string,
  isGuest: boolean,
  state: TallySandboxState,
): void {
  if (isGuest || !storage) return;
  try {
    storage.setItem(getSandboxStorageKey(email), JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully in restricted iframes.
  }
}

export function resetSandboxState(
  storage: Pick<Storage, 'removeItem'> | null | undefined,
  email: string,
  isGuest: boolean,
): TallySandboxState {
  if (!isGuest && storage) {
    try {
      storage.removeItem(getSandboxStorageKey(email));
    } catch {
      // ignore
    }
  }
  return createDefaultSandboxState();
}

/**
 * Compute live pending bill balances from all voucher bill-wise allocations.
 * New Ref / Advance add open balance; Agst Ref reduces the matching bill.
 */
export function computePendingBills(vouchers: SandboxVoucher[]): PendingBill[] {
  const byKey = new Map<string, PendingBill>();

  for (const vch of vouchers) {
    for (const line of vch.lines) {
      if (!line.billAllocations) continue;
      for (const alloc of line.billAllocations) {
        if (alloc.refType === 'On Account') continue;
        const key = `${line.ledgerName.toLowerCase()}::${alloc.billName.toLowerCase()}`;
        if (alloc.refType === 'New Ref' || alloc.refType === 'Advance') {
          const existing = byKey.get(key);
          if (existing) {
            existing.originalAmount += alloc.amount;
            existing.pendingAmount += alloc.amount;
          } else {
            byKey.set(key, {
              billName: alloc.billName,
              ledgerName: line.ledgerName,
              dueDate: alloc.dueDate,
              originalAmount: alloc.amount,
              pendingAmount: alloc.amount,
              side: alloc.side,
              sourceVoucher: `${vch.voucherType} #${vch.voucherNo}`,
            });
          }
        } else if (alloc.refType === 'Agst Ref') {
          const existing = byKey.get(key);
          if (existing) {
            existing.pendingAmount = Math.max(0, Number((existing.pendingAmount - alloc.amount).toFixed(2)));
          }
        }
      }
    }
  }

  return Array.from(byKey.values()).filter((b) => b.pendingAmount > 0.005);
}

export function sumBillAllocations(allocations: BillAllocation[]): number {
  return Number(allocations.reduce((acc, a) => acc + (Number(a.amount) || 0), 0).toFixed(2));
}

export function nextVoucherNumber(vouchers: SandboxVoucher[], type: SandboxVoucherType): string {
  const count = vouchers.filter((v) => v.voucherType === type).length;
  return String(count + 1);
}

/**
 * Compute closing ledger balances from opening balances + saved voucher lines.
 */
export function computeLedgerBalances(
  ledgers: SandboxLedger[],
  vouchers: SandboxVoucher[],
): Array<SandboxLedger & { debitTotal: number; creditTotal: number; closingBalance: number; closingSide: 'Dr' | 'Cr' }> {
  const stats = new Map<string, { dr: number; cr: number }>();

  for (const vch of vouchers) {
    for (const line of vch.lines) {
      const k = line.ledgerName.toLowerCase();
      const entry = stats.get(k) ?? { dr: 0, cr: 0 };
      if (line.side === 'Dr') entry.dr += line.amount;
      else entry.cr += line.amount;
      stats.set(k, entry);
    }
  }

  return ledgers.map((ledger) => {
    const mov = stats.get(ledger.name.toLowerCase()) ?? { dr: 0, cr: 0 };
    const signedOpen = ledger.openingSide === 'Dr' ? ledger.openingBalance : -ledger.openingBalance;
    const net = signedOpen + mov.dr - mov.cr;
    return {
      ...ledger,
      debitTotal: Number(mov.dr.toFixed(2)),
      creditTotal: Number(mov.cr.toFixed(2)),
      closingBalance: Number(Math.abs(net).toFixed(2)),
      closingSide: net >= 0 ? 'Dr' : 'Cr',
    };
  });
}

export function formatTallyAmount(amount: number, indianStyle = true): string {
  const locale = indianStyle ? 'en-IN' : 'en-US';
  return Number(amount || 0).toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Safe recursive-descent arithmetic evaluator for TallyPrime Calculator (Ctrl+N).
 * Supports +, -, *, /, %, parentheses, and decimal numbers. No eval/Function used.
 */
export function evaluateCalculatorExpression(raw: string): { ok: true; value: number } | { ok: false; error: string } {
  const expr = raw.replace(/,/g, '').replace(/\s+/g, '');
  if (!expr) return { ok: false, error: 'Enter an expression' };

  // Support trailing % on binary ops like 50000*10% -> 50000*(10/100)
  const normalized = expr.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');

  let pos = 0;

  const peek = () => normalized[pos] ?? '';
  const parseExpression = (): number => {
    let val = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = normalized[pos++];
      const rhs = parseTerm();
      val = op === '+' ? val + rhs : val - rhs;
    }
    return val;
  };

  const parseTerm = (): number => {
    let val = parseFactor();
    while (peek() === '*' || peek() === '/') {
      const op = normalized[pos++];
      const rhs = parseFactor();
      if (op === '/') {
        if (rhs === 0) throw new Error('Division by zero');
        val /= rhs;
      } else {
        val *= rhs;
      }
    }
    return val;
  };

  const parseFactor = (): number => {
    if (peek() === '+') {
      pos++;
      return parseFactor();
    }
    if (peek() === '-') {
      pos++;
      return -parseFactor();
    }
    if (peek() === '(') {
      pos++;
      const inner = parseExpression();
      if (peek() !== ')') throw new Error('Unclosed parenthesis');
      pos++;
      return inner;
    }
    const match = normalized.slice(pos).match(/^\d+(?:\.\d+)?/);
    if (!match) throw new Error('Invalid syntax');
    pos += match[0].length;
    return Number.parseFloat(match[0]);
  };

  try {
    const result = parseExpression();
    if (pos < normalized.length) {
      return { ok: false, error: 'Unexpected token' };
    }
    if (!Number.isFinite(result)) {
      return { ok: false, error: 'Result not finite' };
    }
    return { ok: true, value: Number(result.toFixed(4)) };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid expression',
    };
  }
}

export interface GoToItem {
  id: string;
  label: string;
  category: 'Common Reports' | 'Create Master' | 'Vouchers' | 'Configuration' | 'Ledgers';
  shortcut?: string;
  view: SandboxView;
  voucherType?: SandboxVoucherType;
}

export function buildGoToItems(ledgers: SandboxLedger[]): GoToItem[] {
  const base: GoToItem[] = [
    { id: 'gt-gateway', label: 'Gateway of Tally', category: 'Common Reports', view: 'gateway' },
    { id: 'gt-f11', label: 'Company Features (F11)', category: 'Configuration', shortcut: 'F11', view: 'f11-features' },
    { id: 'gt-company', label: 'Alter Company Details', category: 'Configuration', view: 'company-alter' },
    { id: 'gt-ledger-create', label: 'Create Ledger', category: 'Create Master', view: 'ledger-create' },
    { id: 'gt-master-list', label: 'List of Masters', category: 'Create Master', view: 'master-list' },
    { id: 'gt-coa', label: 'Chart of Accounts', category: 'Create Master', view: 'chart-of-accounts' },
    { id: 'gt-vch-journal', label: 'Journal Voucher', category: 'Vouchers', shortcut: 'F7', view: 'voucher-entry', voucherType: 'Journal' },
    { id: 'gt-vch-payment', label: 'Payment Voucher', category: 'Vouchers', shortcut: 'F5', view: 'voucher-entry', voucherType: 'Payment' },
    { id: 'gt-vch-receipt', label: 'Receipt Voucher', category: 'Vouchers', shortcut: 'F6', view: 'voucher-entry', voucherType: 'Receipt' },
    { id: 'gt-vch-contra', label: 'Contra Voucher', category: 'Vouchers', shortcut: 'F4', view: 'voucher-entry', voucherType: 'Contra' },
    { id: 'gt-vch-sales', label: 'Sales Voucher', category: 'Vouchers', shortcut: 'F8', view: 'voucher-entry', voucherType: 'Sales' },
    { id: 'gt-vch-purchase', label: 'Purchase Voucher', category: 'Vouchers', shortcut: 'F9', view: 'voucher-entry', voucherType: 'Purchase' },
    { id: 'gt-daybook', label: 'Day Book', category: 'Common Reports', view: 'day-book' },
    { id: 'gt-tb', label: 'Trial Balance', category: 'Common Reports', view: 'trial-balance' },
    { id: 'gt-bs', label: 'Balance Sheet', category: 'Common Reports', view: 'balance-sheet' },
    { id: 'gt-pl', label: 'Profit & Loss A/c', category: 'Common Reports', view: 'profit-loss' },
    { id: 'gt-bills', label: 'Bills Receivable & Payable (Outstandings)', category: 'Common Reports', view: 'bills-outstanding' },
    { id: 'gt-tds', label: 'TDS Outstandings', category: 'Common Reports', view: 'tds-outstandings' },
    { id: 'gt-stock', label: 'Stock Summary', category: 'Common Reports', view: 'stock-summary' },
    { id: 'gt-ratio', label: 'Ratio Analysis', category: 'Common Reports', view: 'ratio-analysis' },
    { id: 'gt-banking', label: 'Banking Utilities', category: 'Common Reports', view: 'banking' },
  ];

  const ledgerEntries: GoToItem[] = ledgers.map((l) => ({
    id: `gt-ldg-${l.id}`,
    label: `${l.name} (${l.group})`,
    category: 'Ledgers',
    view: 'chart-of-accounts',
  }));

  return [...base, ...ledgerEntries];
}

export interface TopMenuEntry {
  id: string;
  label: string;
  shortcut?: string;
  section?: string;
  disabled?: boolean;
  actionType: 'view' | 'modal' | 'f12' | 'quit';
  view?: SandboxView;
  modalKey?: 'backup' | 'restore' | 'split' | 'sync' | 'import' | 'export' | 'share' | 'print' | 'help' | 'about' | 'reset';
}

export const TOP_MENU_DEFINITIONS: Record<TallyTopMenuId, TopMenuEntry[]> = {
  company: [
    { id: 'co-create', label: 'Create / Alter Company', actionType: 'view', view: 'company-alter' },
    { id: 'co-change', label: 'Change Company', shortcut: 'F3', actionType: 'modal', modalKey: 'about' },
    { id: 'co-features', label: 'Features', shortcut: 'F11', section: 'CONFIGURE', actionType: 'view', view: 'f11-features' },
    { id: 'co-configure', label: 'F12: Configure (Active Screen)', shortcut: 'F12', section: 'CONFIGURE', actionType: 'f12' },
    { id: 'co-reset', label: 'Reset Sandbox Company Data', section: 'UTILITY', actionType: 'modal', modalKey: 'reset' },
  ],
  data: [
    { id: 'data-backup', label: 'Backup (Local / TallyDrive)', actionType: 'modal', modalKey: 'backup' },
    { id: 'data-restore', label: 'Restore Backup', actionType: 'modal', modalKey: 'restore' },
    { id: 'data-split', label: 'Split Company Data', actionType: 'modal', modalKey: 'split' },
    { id: 'data-path', label: 'Data Path & Configuration', section: 'CONFIGURE', actionType: 'f12' },
  ],
  exchange: [
    { id: 'ex-sync', label: 'Data Synchronisation Status', actionType: 'modal', modalKey: 'sync' },
    { id: 'ex-einvoice', label: 'Send e-Invoice / e-Way Bill', actionType: 'modal', modalKey: 'sync' },
    { id: 'ex-gst', label: 'GST Portal Reconciliation (IMS)', actionType: 'modal', modalKey: 'sync' },
  ],
  import: [
    { id: 'imp-masters', label: 'Masters (XML / Excel / JSON)', actionType: 'modal', modalKey: 'import' },
    { id: 'imp-tx', label: 'Transactions (XML / Excel / JSON)', actionType: 'modal', modalKey: 'import' },
    { id: 'imp-bank', label: 'Bank Statement', actionType: 'modal', modalKey: 'import' },
  ],
  export: [
    { id: 'exp-current', label: 'Current Screen (JSON Preview)', shortcut: 'Ctrl+E', actionType: 'modal', modalKey: 'export' },
    { id: 'exp-masters', label: 'Export Masters & Ledgers', actionType: 'modal', modalKey: 'export' },
    { id: 'exp-tx', label: 'Export Day Book Vouchers', actionType: 'modal', modalKey: 'export' },
  ],
  share: [
    { id: 'sh-email', label: 'E-mail Current Report', shortcut: 'Ctrl+M', actionType: 'modal', modalKey: 'share' },
    { id: 'sh-whatsapp', label: 'WhatsApp Invoice / Report', shortcut: 'Ctrl+Alt+W', actionType: 'modal', modalKey: 'share' },
  ],
  print: [
    { id: 'pr-current', label: 'Current View Preview', shortcut: 'Ctrl+P', actionType: 'modal', modalKey: 'print' },
    { id: 'pr-config', label: 'Print Configuration', actionType: 'f12' },
  ],
  help: [
    { id: 'hp-topics', label: 'TallyPrime Shortcuts & Guide', shortcut: 'Ctrl+F1', actionType: 'modal', modalKey: 'help' },
    { id: 'hp-about', label: 'About TallyPrime Simulator', actionType: 'modal', modalKey: 'about' },
    { id: 'hp-quit', label: 'Exit Sandbox to Library', shortcut: 'Esc', section: 'SESSION', actionType: 'quit' },
  ],
};
