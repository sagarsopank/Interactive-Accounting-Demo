export type TallyStatementType = 'Balance Sheet' | 'Profit & Loss A/c';

export interface TallyGroupItem {
  id: string;
  number: number;
  name: string;
  kind: 'primary' | 'sub';
  statement: TallyStatementType;
  nature: string;
  parentPrimary?: string;
  explanationEn: string;
  explanationMr: string;
  examples: [string, string, string, string];
}

export interface GroupQuickTrap {
  id: string;
  ledgerExample: string;
  correctGroup: string;
  commonMistake: string;
  reasonEn: string;
  reasonMr: string;
}

export const PRIMARY_BALANCE_SHEET_GROUPS: TallyGroupItem[] = [
  {
    id: 'pg-branch-divisions',
    number: 1,
    name: 'Branch / Divisions',
    kind: 'primary',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    explanationEn:
      'Used to maintain separate accounts for a company’s own branches, regional offices, divisions, or sister units that share goods or funds with the head office.',
    explanationMr:
      'Company च्या वेगवेगळ्या branches, regional offices किंवा divisions चे accounts maintain करण्यासाठी हा group वापरतात, जिथे head office सोबत goods किंवा cash transfer होतो.',
    examples: [
      'Pune Branch A/c',
      'Mumbai Branch A/c',
      'Nashik Sales Division A/c',
      'Nagpur Godown Branch A/c',
    ],
  },
  {
    id: 'pg-capital-account',
    number: 2,
    name: 'Capital Account',
    kind: 'primary',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    explanationEn:
      'Records the owner’s or partners’ investment in the business along with equity share capital and personal withdrawals (Drawings).',
    explanationMr:
      'Business च्या owner ने किंवा partners ने business मध्ये invest केलेले पैसे (Capital) आणि personal use साठी काढलेले पैसे (Drawings) या group मध्ये record करतात.',
    examples: [
      'Proprietor Capital A/c',
      'Partner Rajesh Capital A/c',
      'Equity Share Capital A/c',
      'Drawings A/c',
    ],
  },
  {
    id: 'pg-current-assets',
    number: 3,
    name: 'Current Assets',
    kind: 'primary',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    explanationEn:
      'Holds short-term business resources expected to be converted into cash or used within one accounting year (12 months) that do not fall into a specific sub-group.',
    explanationMr:
      'अशा short-term assets ज्या 1 accounting year च्या आत cash मध्ये convert होतात किंवा use केल्या जातात (आणि specific sub-group मध्ये येत नाहीत), त्या या group मध्ये येतात.',
    examples: [
      'Prepaid Insurance A/c',
      'Prepaid Rent A/c',
      'Accrued Interest Receivable A/c',
      'TDS Receivable A/c',
    ],
  },
  {
    id: 'pg-current-liabilities',
    number: 4,
    name: 'Current Liabilities',
    kind: 'primary',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    explanationEn:
      'Records short-term business obligations and unpaid expenses payable within 12 months that are not under Duties & Taxes, Provisions, or Sundry Creditors.',
    explanationMr:
      'अशा short-term liabilities किंवा unpaid expenses जे 12 महिन्यांच्या आत pay करायचे असतात, ते या group मध्ये record करतात.',
    examples: [
      'Outstanding Salary A/c',
      'Outstanding Electricity Bill A/c',
      'Advance Received from Customers A/c',
      'Bills Payable A/c',
    ],
  },
  {
    id: 'pg-fixed-assets',
    number: 5,
    name: 'Fixed Assets',
    kind: 'primary',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    explanationEn:
      'Includes long-term tangible and intangible assets purchased for running the business over several years—not intended for regular resale.',
    explanationMr:
      'Business long-term चालवण्यासाठी घेतलेल्या assets (ज्या resale साठी नसतात), जसे furniture, computer किंवा machinery, या Fixed Assets group मध्ये येतात.',
    examples: [
      'Office Furniture A/c',
      'Computers & Printers A/c',
      'Plant & Machinery A/c',
      'Land & Building A/c',
    ],
  },
  {
    id: 'pg-investments',
    number: 6,
    name: 'Investments',
    kind: 'primary',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    explanationEn:
      'Tracks funds invested outside the main trading operations to earn returns, interest, dividends, or long-term capital growth.',
    explanationMr:
      'Main business सोडून बाहेर कुठेही पैसे invest केले असतील (interest, dividend किंवा growth साठी), तर त्याचे ledgers Investments group मध्ये create करतात.',
    examples: [
      'Mutual Fund Investment A/c',
      'Equity Shares Investment A/c',
      'Long-Term Fixed Deposit A/c',
      'Government Bonds A/c',
    ],
  },
  {
    id: 'pg-loans-liability',
    number: 7,
    name: 'Loans (Liability)',
    kind: 'primary',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    explanationEn:
      'Covers borrowed funds and long-term financing taken by the business that must be repaid later with or without interest.',
    explanationMr:
      'Business चालवण्यासाठी किंवा expand करण्यासाठी घेतलेले general loans जे पुढे परत करायचे आहेत, ते Loans (Liability) group मध्ये येतात.',
    examples: [
      'Business Expansion Loan A/c',
      'Equipment Finance Loan A/c',
      'Vehicle Term Loan A/c',
      'Working Capital Term Loan A/c',
    ],
  },
  {
    id: 'pg-misc-expenses-asset',
    number: 8,
    name: 'Misc. Expenses (ASSET)',
    kind: 'primary',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    explanationEn:
      'Stores deferred revenue expenses or preliminary company formation costs that are written off gradually over multiple financial years.',
    explanationMr:
      'कंपनी सुरू करतानाचा मोठा खर्च (preliminary expenses) जो एकाच वर्षात नाही तर पुढच्या काही वर्षांत हळूहळू write-off करतात, तो या group मध्ये ठेवतात.',
    examples: [
      'Preliminary Expenses A/c',
      'Pre-Operative Expenses A/c',
      'Company Incorporation Expenses A/c',
      'Deferred Advertisement Expenses A/c',
    ],
  },
  {
    id: 'pg-suspense-ac',
    number: 9,
    name: 'Suspense A/c',
    kind: 'primary',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    explanationEn:
      'A temporary holding group for receipts or payments whose exact party name or expense nature is not yet known until verified and settled.',
    explanationMr:
      'एखादा पैसा आला किंवा गेला पण त्याचा exact party name किंवा reason अजून clear नसेल, तर तो temporarily Suspense A/c group मध्ये ठेवतात.',
    examples: [
      'Suspense Receipt A/c',
      'Unidentified Bank Deposit A/c',
      'Tour Advance Suspense A/c',
      'Pending Settlement Suspense A/c',
    ],
  },
];

export const PRIMARY_PNL_GROUPS: TallyGroupItem[] = [
  {
    id: 'pg-direct-expenses',
    number: 10,
    name: 'Direct Expenses',
    kind: 'primary',
    statement: 'Profit & Loss A/c',
    nature: 'Revenue Nature',
    explanationEn:
      'Expenses directly linked to purchasing goods, bringing stock to the godown, or manufacturing products. They affect Gross Profit in the Trading Account.',
    explanationMr:
      'Goods purchase करताना, transport करताना किंवा factory मध्ये production करताना जो direct खर्च येतो तो Direct Expenses मध्ये जातो. याचा थेट effect Gross Profit वर होतो.',
    examples: [
      'Wages A/c',
      'Carriage Inward A/c',
      'Factory Power & Fuel A/c',
      'Freight & Loading Charges A/c',
    ],
  },
  {
    id: 'pg-direct-incomes',
    number: 11,
    name: 'Direct Incomes',
    kind: 'primary',
    statement: 'Profit & Loss A/c',
    nature: 'Revenue Nature',
    explanationEn:
      'Revenue earned directly from core business services or primary operations (other than trading goods sales). Appears in the Trading Account.',
    explanationMr:
      'Main business service मधून किंवा core operations मधून जी direct कमाई होते (goods sale सोडून), ती Direct Incomes group मध्ये record करतात.',
    examples: [
      'Professional Consultancy Fees A/c',
      'Job Work Charges Received A/c',
      'Course Tuition Fees Received A/c',
      'Annual Maintenance Service Income A/c',
    ],
  },
  {
    id: 'pg-indirect-expenses',
    number: 12,
    name: 'Indirect Expenses',
    kind: 'primary',
    statement: 'Profit & Loss A/c',
    nature: 'Revenue Nature',
    explanationEn:
      'Day-to-day office, administrative, selling, and distribution expenses that are not tied to production. They reduce Net Profit in the P&L Account.',
    explanationMr:
      'Office, admin, marketing आणि sales चे रोजचे खर्च जे production शी direct जोडलेले नसतात, ते Indirect Expenses मध्ये येतात आणि Net Profit वर effect करतात.',
    examples: [
      'Office Rent A/c',
      'Staff Salary A/c',
      'Electricity & Internet Bill A/c',
      'Advertisement & Marketing A/c',
    ],
  },
  {
    id: 'pg-indirect-incomes',
    number: 13,
    name: 'Indirect Incomes',
    kind: 'primary',
    statement: 'Profit & Loss A/c',
    nature: 'Revenue Nature',
    explanationEn:
      'Secondary or non-operating income earned outside the main business activity, such as interest, commission, discount received, or rent from sub-letting.',
    explanationMr:
      'Main business सोडून इतर side sources मधून मिळणारे उत्पन्न (जसे interest, discount received, commission) Indirect Incomes group मध्ये येते.',
    examples: [
      'Interest Received on FD A/c',
      'Commission Received A/c',
      'Discount Received A/c',
      'Scrap Sales Income A/c',
    ],
  },
  {
    id: 'pg-purchase-accounts',
    number: 14,
    name: 'Purchase Accounts',
    kind: 'primary',
    statement: 'Profit & Loss A/c',
    nature: 'Revenue Nature',
    explanationEn:
      'Records all purchases of trading goods or raw materials intended for resale or manufacturing, including Purchase Returns.',
    explanationMr:
      'Resale करण्यासाठी किंवा production साठी विकत घेतलेले goods आणि त्यांचे Purchase Returns या Purchase Accounts group मध्ये record करतात.',
    examples: [
      'Local GST Purchases A/c',
      'Interstate IGST Purchases A/c',
      'Raw Material Purchases A/c',
      'Purchase Return A/c',
    ],
  },
  {
    id: 'pg-sales-accounts',
    number: 15,
    name: 'Sales Accounts',
    kind: 'primary',
    statement: 'Profit & Loss A/c',
    nature: 'Revenue Nature',
    explanationEn:
      'Records all revenue generated from selling trading goods or finished products to customers, including Sales Returns.',
    explanationMr:
      'Customers ना विकलेले goods (local, interstate किंवा export sales) आणि Sales Returns हे सगळे ledgers Sales Accounts group मध्ये बनवतात.',
    examples: [
      'Local GST Sales A/c',
      'Interstate IGST Sales A/c',
      'Export Sales A/c',
      'Sales Return A/c',
    ],
  },
];

export const SUB_GROUPS: TallyGroupItem[] = [
  {
    id: 'sg-reserves-surplus',
    number: 1,
    name: 'Reserves & Surplus',
    kind: 'sub',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    parentPrimary: 'Capital Account',
    explanationEn:
      'Tracks retained profits and special reserves set aside from company earnings for future stability or legal requirements.',
    explanationMr:
      'Business च्या profit मधून future safety साठी बाजूला काढलेले funds आणि reserves या sub-group मध्ये ठेवतात.',
    examples: [
      'General Reserve A/c',
      'Capital Reserve A/c',
      'Securities Premium Reserve A/c',
      'Retained Earnings Reserve A/c',
    ],
  },
  {
    id: 'sg-bank-od',
    number: 2,
    name: 'Bank OD A/c',
    kind: 'sub',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    parentPrimary: 'Loans (Liability)',
    explanationEn:
      'Used for Bank Overdraft and Cash Credit (CC) accounts where the bank allows withdrawing more than the available balance as a short-term loan.',
    explanationMr:
      'Bank Overdraft (OD) किंवा Cash Credit (CC) account जिथे bank च्या limit मधून balance पेक्षा जास्त पैसे काढता येतात, ते Bank OD A/c मध्ये बनवतात.',
    examples: [
      'SBI Bank OD A/c',
      'HDFC Cash Credit (CC) A/c',
      'ICICI Overdraft Facility A/c',
      'Bank of Maharashtra OD A/c',
    ],
  },
  {
    id: 'sg-secured-loans',
    number: 3,
    name: 'Secured Loans',
    kind: 'sub',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    parentPrimary: 'Loans (Liability)',
    explanationEn:
      'Loans taken from banks or financial institutions against collateral security such as property, machinery, gold, or vehicle mortgage.',
    explanationMr:
      'Property, machinery, car किंवा gold गहाण (security) ठेवून bank कडून घेतलेले loans Secured Loans group मध्ये record करतात.',
    examples: [
      'SBI Term Loan (Against Property) A/c',
      'HDFC Machinery Loan A/c',
      'ICICI Commercial Vehicle Loan A/c',
      'Axis Bank Gold Loan A/c',
    ],
  },
  {
    id: 'sg-unsecured-loans',
    number: 4,
    name: 'Unsecured Loans',
    kind: 'sub',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    parentPrimary: 'Loans (Liability)',
    explanationEn:
      'Loans borrowed without pledging any asset as security—commonly taken from directors, relatives, friends, or private lenders.',
    explanationMr:
      'कोणतीही asset गहाण न ठेवता घेतलेले loans—जसे friends, relatives किंवा directors कडून घेतलेला loan—Unsecured Loans मध्ये येतो.',
    examples: [
      'Loan from Director A/c',
      'Loan from Friend Amit A/c',
      'Loan from Relatives A/c',
      'Unsecured Private Finance Loan A/c',
    ],
  },
  {
    id: 'sg-duties-taxes',
    number: 5,
    name: 'Duties & Taxes',
    kind: 'sub',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    parentPrimary: 'Current Liabilities',
    explanationEn:
      'Dedicated group for all statutory tax ledgers such as GST (CGST, SGST, IGST), TDS, TCS, Professional Tax, and Customs Duty.',
    explanationMr:
      'सगळे government tax ledgers—जसे CGST, SGST, IGST, TDS किंवा Professional Tax—Tally Prime मध्ये Duties & Taxes group मध्येच create करतात.',
    examples: [
      'CGST A/c',
      'SGST A/c',
      'IGST A/c',
      'TDS Payable A/c',
    ],
  },
  {
    id: 'sg-provisions',
    number: 6,
    name: 'Provisions',
    kind: 'sub',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    parentPrimary: 'Current Liabilities',
    explanationEn:
      'Amounts kept aside from profits for known upcoming liabilities whose exact payment amount or date is estimated, like tax or audit fees.',
    explanationMr:
      'येणाऱ्या known expenses किंवा liabilities साठी (ज्याची exact amount थोडीफार estimate असते) आधीच ठेवलेला fund Provisions मध्ये जातो.',
    examples: [
      'Provision for Income Tax A/c',
      'Provision for Bad Debts A/c',
      'Provision for Audit Fees A/c',
      'Provision for Staff Bonus A/c',
    ],
  },
  {
    id: 'sg-sundry-creditors',
    number: 7,
    name: 'Sundry Creditors',
    kind: 'sub',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    parentPrimary: 'Current Liabilities',
    explanationEn:
      'All suppliers, wholesalers, and vendors from whom the business buys goods or services on credit and owes money.',
    explanationMr:
      'ज्या suppliers किंवा vendors कडून आपण उधारीवर (credit वर) goods किंवा services घेतो आणि ज्यांना पैसे द्यायचे असतात, ते Sundry Creditors मध्ये येतात.',
    examples: [
      'Mahalaxmi Traders (Supplier) A/c',
      'Rajesh Wholesalers A/c',
      'Bharat Electronics Distributors A/c',
      'Shree Ganesh Packaging Vendors A/c',
    ],
  },
  {
    id: 'sg-bank-accounts',
    number: 8,
    name: 'Bank Accounts',
    kind: 'sub',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    parentPrimary: 'Current Assets',
    explanationEn:
      'Regular business Current Accounts and Savings Accounts held with banks for daily receipts, cheque clearing, NEFT/RTGS, and UPI payments.',
    explanationMr:
      'रोजच्या business transactions साठी (NEFT, UPI, cheque) असलेले regular Current किंवा Savings bank accounts Bank Accounts group मध्ये बनवतात.',
    examples: [
      'State Bank of India Current A/c',
      'HDFC Bank Current A/c',
      'ICICI Bank Savings A/c',
      'Bank of Baroda Current A/c',
    ],
  },
  {
    id: 'sg-cash-in-hand',
    number: 9,
    name: 'Cash-in-Hand',
    kind: 'sub',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    parentPrimary: 'Current Assets',
    explanationEn:
      'Physical cash held at the office, cash counter, or petty cash box. Tally Prime creates the default Cash ledger under this group automatically.',
    explanationMr:
      'Office मध्ये, shop counter वर किंवा petty cash box मध्ये असलेली physical cash Cash-in-Hand group मध्ये असते. Tally मध्ये Cash ledger default इथेच असतो.',
    examples: [
      'Cash A/c',
      'Petty Cash A/c',
      'Office Imprest Cash A/c',
      'Shop Counter Cash A/c',
    ],
  },
  {
    id: 'sg-deposits-asset',
    number: 10,
    name: 'Deposits (Asset)',
    kind: 'sub',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    parentPrimary: 'Current Assets',
    explanationEn:
      'Refundable security deposits paid by the business to landlords, utility providers, or government bodies that will be returned later.',
    explanationMr:
      'Shop rent, electricity meter किंवा gas cylinder साठी भरलेला refundable security deposit (जो पुढे परत मिळणार आहे) Deposits (Asset) मध्ये येतो.',
    examples: [
      'Shop Rent Security Deposit A/c',
      'Electricity Meter Deposit A/c',
      'Telephone & Broadband Deposit A/c',
      'Tender Earnest Money Deposit (EMD) A/c',
    ],
  },
  {
    id: 'sg-loans-advances-asset',
    number: 11,
    name: 'Loans & Advances (Asset)',
    kind: 'sub',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    parentPrimary: 'Current Assets',
    explanationEn:
      'Money lent or given in advance by the business to employees, staff, or suppliers that will be recovered or adjusted against future bills.',
    explanationMr:
      'आपण staff ला दिलेला salary advance किंवा supplier ला आधी दिलेले पैसे (जे recover किंवा adjust होणार आहेत) Loans & Advances (Asset) मध्ये येतात.',
    examples: [
      'Salary Advance to Staff A/c',
      'Loan Given to Employee A/c',
      'Advance Paid to Supplier A/c',
      'Advance Income Tax Paid A/c',
    ],
  },
  {
    id: 'sg-stock-in-hand',
    number: 12,
    name: 'Stock-in-Hand',
    kind: 'sub',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    parentPrimary: 'Current Assets',
    explanationEn:
      'Represents unsold inventory, raw materials, work-in-progress, and finished goods held by the business at opening or closing dates.',
    explanationMr:
      'Godown किंवा shop मध्ये शिल्लक असलेला माल (raw material, WIP किंवा finished goods stock) Stock-in-Hand group मध्ये record करतात.',
    examples: [
      'Opening Stock A/c',
      'Closing Stock A/c',
      'Raw Material Stock A/c',
      'Finished Goods Inventory A/c',
    ],
  },
  {
    id: 'sg-sundry-debtors',
    number: 13,
    name: 'Sundry Debtors',
    kind: 'sub',
    statement: 'Balance Sheet',
    nature: 'Capital Nature',
    parentPrimary: 'Current Assets',
    explanationEn:
      'All customers and buyers to whom the business sells goods or services on credit and from whom payment is yet to be received.',
    explanationMr:
      'ज्या customers ना आपण उधारीवर (credit वर) goods विकतो आणि ज्यांच्याकडून पैसे यायचे बाकी आहेत, ते सगळे Sundry Debtors group मध्ये येतात.',
    examples: [
      'Saraswati Enterprises (Customer) A/c',
      'Om Sai Mobiles (Customer) A/c',
      'Patil Hardware Stores A/c',
      'Deshmukh Computers (Client) A/c',
    ],
  },
];

export const ALL_TALLY_GROUPS: TallyGroupItem[] = [
  ...PRIMARY_BALANCE_SHEET_GROUPS,
  ...PRIMARY_PNL_GROUPS,
  ...SUB_GROUPS,
];

export const GROUP_QUICK_TRAPS: GroupQuickTrap[] = [
  {
    id: 'trap-1',
    ledgerExample: 'SBI Bank Current A/c vs. SBI Bank OD A/c',
    correctGroup: 'Bank Accounts vs. Bank OD A/c',
    commonMistake: 'Putting Bank OD under Bank Accounts',
    reasonEn:
      'A Current A/c is your own money (Current Asset), whereas a Bank OD / Cash Credit A/c is a borrowing limit (Loans — Liability).',
    reasonMr:
      'Current A/c मधले पैसे आपले असतात (Bank Accounts), पण Bank OD / CC हे loan असते म्हणून ते नेहमी Bank OD A/c (Loans Liability) मध्ये टाकतात.',
  },
  {
    id: 'trap-2',
    ledgerExample: 'Carriage Inward vs. Carriage Outward',
    correctGroup: 'Direct Expenses vs. Indirect Expenses',
    commonMistake: 'Putting both under Indirect Expenses',
    reasonEn:
      'Carriage Inward brings purchased goods into the shop/factory (Direct Expense), while Carriage Outward delivers sold goods to customers (Indirect Expense).',
    reasonMr:
      'माल आणण्याचा खर्च (Carriage Inward) Direct Expense आहे, तर माल customer पर्यंत पोहोचवण्याचा खर्च (Carriage Outward) Indirect Expense आहे.',
  },
  {
    id: 'trap-3',
    ledgerExample: 'CGST / SGST / IGST / TDS Payable',
    correctGroup: 'Duties & Taxes',
    commonMistake: 'Putting GST under Indirect Expenses',
    reasonEn:
      'Taxes collected or payable to the government are statutory liabilities—always created under Duties & Taxes so Tally computes GST reports accurately.',
    reasonMr:
      'GST आणि TDS हा business चा खर्च नसतो तर government ला द्यायचा tax असतो, म्हणून नेहमी Duties & Taxes मध्येच create करावा.',
  },
  {
    id: 'trap-4',
    ledgerExample: 'Shop Rent Paid vs. Shop Rent Security Deposit',
    correctGroup: 'Indirect Expenses vs. Deposits (Asset)',
    commonMistake: 'Putting Rent Deposit under Indirect Expenses',
    reasonEn:
      'Monthly rent is an expense (Indirect Expenses), while a refundable security deposit is money you will get back (Deposits — Asset).',
    reasonMr:
      'महिन्याचे Rent हा खर्च आहे (Indirect Expenses), पण परत मिळणारा Rent Deposit ही asset आहे म्हणून Deposits (Asset) मध्ये जातो.',
  },
  {
    id: 'trap-5',
    ledgerExample: 'Salary Paid vs. Salary Advance to Staff vs. Outstanding Salary',
    correctGroup: 'Indirect Expenses / Loans & Advances (Asset) / Current Liabilities',
    commonMistake: 'Putting all salary ledgers under Indirect Expenses',
    reasonEn:
      'Paid salary is an expense, advance given to staff is recoverable (Loans & Advances Asset), and unpaid salary due is a Current Liability.',
    reasonMr:
      'Regular Salary खर्च आहे, Staff ला advance दिला तर Loans & Advances (Asset), आणि द्यायची राहिलेली Outstanding Salary ही Current Liability आहे.',
  },
  {
    id: 'trap-6',
    ledgerExample: 'Supplier (from whom we buy) vs. Customer (to whom we sell)',
    correctGroup: 'Sundry Creditors vs. Sundry Debtors',
    commonMistake: 'Swapping Debtors and Creditors',
    reasonEn:
      'Creditors = Suppliers we owe money to (Current Liabilities). Debtors = Customers who owe money to us (Current Assets).',
    reasonMr:
      'ज्यांना पैसे द्यायचे (Suppliers) = Sundry Creditors. ज्यांच्याकडून पैसे घ्यायचे (Customers) = Sundry Debtors.',
  },
];
