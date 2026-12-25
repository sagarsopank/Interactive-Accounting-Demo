/**
 * Session 06 Study Notes Data — Ledger Creation in Tally Prime
 * Bilingual: English ('en') + Conversational Marathi-English ('mr')
 */

export interface LedgerFieldGuide {
  field: string;
  purposeEn: string;
  purposeMr: string;
  example: string;
}

export interface LedgerShortcutItem {
  keys: string;
  actionEn: string;
  actionMr: string;
  whenToUseEn: string;
  whenToUseMr: string;
}

export interface LedgerTypeExtraConfig {
  groupType: string;
  keyFields: string[];
  noteEn: string;
  noteMr: string;
}

export interface LedgerMistakeTrap {
  mistakeEn: string;
  mistakeMr: string;
  fixEn: string;
  fixMr: string;
}

export const LEDGER_SCREEN_FIELDS: LedgerFieldGuide[] = [
  {
    field: 'Name',
    purposeEn: 'Exact unique name of the account ledger as it will appear in vouchers and reports.',
    purposeMr: 'Ledger चं अचूक आणि unique नाव — जे vouchers आणि reports मध्ये दिसेल.',
    example: 'Office Electricity Charges A/c',
  },
  {
    field: 'Alias (Optional)',
    purposeEn: 'Short nickname or code so you can search the ledger quickly during voucher entry.',
    purposeMr: 'शॉर्ट नाव किंवा कोड — voucher entry करताना ledger पटकन शोधण्यासाठी.',
    example: 'ELEC-01',
  },
  {
    field: 'Under',
    purposeEn: 'Select the Primary Group or custom Accounting Sub-Group (created in Session 05).',
    purposeMr: 'योग्य Primary Group किंवा आपण Session 05 मध्ये तयार केलेला Accounting Sub-Group निवडा.',
    example: 'Utility Expenses (under Indirect Expenses)',
  },
  {
    field: 'Opening Balance',
    purposeEn: 'Brought-forward closing balance from last year (only for Balance Sheet ledgers, with Dr/Cr).',
    purposeMr: 'मागील वर्षाचा शिल्लक balance (फक्त Balance Sheet ledgers साठी, योग्य Dr/Cr सह).',
    example: '₹1,25,000 Dr',
  },
];

export const LEDGER_TYPE_CONFIGS: LedgerTypeExtraConfig[] = [
  {
    groupType: 'Sundry Debtors & Sundry Creditors',
    keyFields: [
      'Maintain balances bill-by-bill (Yes)',
      'Default credit period (e.g., 30 Days)',
      'Mailing Name, Address & State',
      'GST Registration Type & GSTIN',
    ],
    noteEn: 'Party ledgers carry billing address, credit days, and GSTIN for accurate invoicing and outstandings.',
    noteMr: 'Customer आणि Supplier (Party) ledgers मध्ये address, credit days आणि GSTIN भरल्याने GST invoice व outstanding reports अचूक येतात.',
  },
  {
    groupType: 'Bank Accounts & Bank OD A/c',
    keyFields: [
      'A/c Holder Name & Account Number',
      'IFSC Code & Bank Name / Branch',
      'Set Cheque Books & Cheque Printing',
      'OD Limit (for Bank OD / Cash Credit)',
    ],
    noteEn: 'Bank details enable automatic cheque printing, e-payments, and clean Bank Reconciliation (BRS).',
    noteMr: 'बँकेची माहिती भरल्यास cheque printing आणि Bank Reconciliation (BRS) सोपे होते.',
  },
  {
    groupType: 'Direct / Indirect Expenses & Incomes',
    keyFields: [
      'Ledger Name & Under (Sub-Group / Group)',
      'Type of Ledger (Not Applicable / Discount)',
      'GST Applicability (for taxable expenses)',
      'Opening Balance remains blank (₹0)',
    ],
    noteEn: 'Expense and Income ledgers reset every financial year, so their opening balance is kept blank.',
    noteMr: 'Expense आणि Income ledgers दर आर्थिक वर्षी शून्यापासून सुरू होतात, म्हणून त्यांचा Opening Balance रिकामा ठेवावा.',
  },
  {
    groupType: 'Duties & Taxes (GST / TDS)',
    keyFields: [
      'Type of Duty/Tax (GST or TDS)',
      'Tax Type (CGST / SGST / IGST / Cess)',
      'Percentage of Calculation (usually 0% for common GST ledgers)',
      'Rounding Method (Normal Rounding)',
    ],
    noteEn: 'Correct Duty/Tax setup allows Tally Prime to auto-calculate CGST, SGST, and IGST in invoices.',
    noteMr: 'योग्य Duty/Tax प्रकार निवडल्यास Tally Prime बिलामध्ये CGST, SGST आणि IGST आपोआप calculate करते.',
  },
];

export const LEDGER_SHORTCUTS: LedgerShortcutItem[] = [
  {
    keys: 'Ctrl + A',
    actionEn: 'Accept & Save Instantly',
    actionMr: 'लगेच Save करा',
    whenToUseEn: 'Saves the ledger screen immediately without pressing Enter through every empty field.',
    whenToUseMr: 'सर्व रिकाम्या fields मधून Enter न दाबता ledger लगेच save करण्यासाठी.',
  },
  {
    keys: 'Alt + H',
    actionEn: 'Multi-Masters (Multi Create / Multi Alter)',
    actionMr: 'Multi-Masters (अनेक Ledgers एकत्र Create करा)',
    whenToUseEn: 'Inside Chart of Accounts → Ledgers to create multiple ledgers on one table screen.',
    whenToUseMr: 'Chart of Accounts → Ledgers मध्ये एकाच screen वर अनेक ledgers वेगाने तयार करण्यासाठी.',
  },
  {
    keys: 'Alt + C',
    actionEn: 'Create Ledger On-the-Fly',
    actionMr: 'Voucher मध्ये असताना लगेच Ledger Create करा',
    whenToUseEn: 'Press while entering any voucher when a required ledger does not exist yet.',
    whenToUseMr: 'Voucher entry करताना नवीन ledger लगेच हवा असल्यास बाहेर न पडता create करण्यासाठी.',
  },
  {
    keys: 'Alt + D',
    actionEn: 'Delete Ledger',
    actionMr: 'Ledger Delete करा',
    whenToUseEn: 'Inside Alter → Ledger. Works only when the ledger has zero voucher transactions.',
    whenToUseMr: 'Alter → Ledger मध्ये जाऊन delete करण्यासाठी (त्या ledger मध्ये एकही entry नसेल तरच).',
  },
];

export const LEDGER_COMMON_TRAPS: LedgerMistakeTrap[] = [
  {
    mistakeEn: 'Creating a second "Cash" or "Profit & Loss A/c" ledger manually.',
    mistakeMr: '"Cash" किंवा "Profit & Loss A/c" हा ledger परत नव्याने create करण्याचा प्रयत्न करणे.',
    fixEn: 'Both are predefined in every new company. Use Gateway of Tally → Alter → Ledger to edit them.',
    fixMr: 'हे दोन्ही ledgers Tally मध्ये आधीच असतात. बदलासाठी फक्त Alter → Ledger वापरा.',
  },
  {
    mistakeEn: 'Putting a ledger under a Primary Group when a custom Sub-Group was already created.',
    mistakeMr: 'Custom Sub-Group तयार असतानाही ledger थेट Primary Group च्या खाली ठेवणे.',
    fixEn: 'Always select the exact custom Sub-Group (e.g., "Rent Expenses" instead of "Indirect Expenses").',
    fixMr: 'नेहमी योग्य तो custom Sub-Group निवडा (उदा. "Indirect Expenses" ऐवजी "Rent Expenses").',
  },
  {
    mistakeEn: 'Entering Opening Balance for Expense or Income ledgers in a fresh Financial Year.',
    mistakeMr: 'नवीन आर्थिक वर्षात Expense किंवा Income ledger ला Opening Balance टाकणे.',
    fixEn: 'Only Assets, Liabilities, and Capital (Balance Sheet items) carry Opening Balances.',
    fixMr: 'फक्त Assets, Liabilities आणि Capital (Balance Sheet ledgers) ना Opening Balance असतो.',
  },
  {
    mistakeEn: 'Choosing wrong Dr / Cr side for Opening Balance (e.g., Creditor as Dr or Asset as Cr).',
    mistakeMr: 'Opening Balance साठी चुकीची Dr / Cr बाजू निवडणे (उदा. Creditor ला Dr किंवा Asset ला Cr).',
    fixEn: 'Assets & Debtors = Dr; Capital, Loans & Creditors = Cr. Check Trial Balance has zero difference.',
    fixMr: 'Assets व Debtors = Dr; Capital, Loans व Creditors = Cr. शेवटी Difference in Opening Balance 0 असला पाहिजे.',
  },
];
