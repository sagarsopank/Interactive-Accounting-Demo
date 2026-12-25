export type GroupsMcqOptionKey = 'A' | 'B' | 'C' | 'D';
export type SessionFiveQuizSet = 'set1' | 'set2';

export interface SessionFiveMcqOption {
  key: GroupsMcqOptionKey;
  label: string;
}

export interface SessionFiveMcq {
  id: string;
  num: number;
  set: SessionFiveQuizSet;
  ledgerName: string;
  categoryTag: string;
  question: string;
  options: SessionFiveMcqOption[];
  correctKey: GroupsMcqOptionKey;
  explanation: string;
  keyTakeaway: string;
}

export interface SessionFiveMcqLocalized {
  question: string;
  explanation: string;
  keyTakeaway: string;
}

interface RawGroupQuestion {
  ledgerName: string;
  categoryTag: string;
  options: [string, string, string, string];
  correctKey: GroupsMcqOptionKey;
  explanationEn: string;
  explanationMr: string;
  takeawayEn: string;
  takeawayMr: string;
}

const RAW_QUESTIONS: RawGroupQuestion[] = [
  // ======================== SET 1 (Q1–Q25): Primary Groups (Balance Sheet & P&L) ========================
  {
    ledgerName: 'Proprietor Capital A/c',
    categoryTag: 'Primary · Balance Sheet',
    options: ['Capital Account', 'Current Liabilities', 'Loans (Liability)', 'Direct Incomes'],
    correctKey: 'A',
    explanationEn:
      'Money invested by the business owner is recorded under the Primary Group "Capital Account", which appears on the Liabilities side of the Balance Sheet.',
    explanationMr:
      'Business च्या owner ने invest केलेले पैसे "Capital Account" या Primary Group मध्ये record करतात, जो Balance Sheet मध्ये दिसतो.',
    takeawayEn: 'Owner’s investment and Drawings always go under Capital Account.',
    takeawayMr: 'Owner चे investment आणि Drawings नेहमी Capital Account मध्ये येतात.',
  },
  {
    ledgerName: 'Drawings A/c',
    categoryTag: 'Primary · Balance Sheet',
    options: ['Indirect Expenses', 'Capital Account', 'Current Assets', 'Loans & Advances (Asset)'],
    correctKey: 'B',
    explanationEn:
      'Drawings represent cash or goods withdrawn by the proprietor for personal use, which directly reduces capital and therefore sits under "Capital Account".',
    explanationMr:
      'Drawings म्हणजे owner ने personal use साठी काढलेले पैसे किंवा goods. यामुळे Capital कमी होते, म्हणून Drawings A/c हा "Capital Account" मध्ये येतो.',
    takeawayEn: 'Drawings A/c reduces owner equity and belongs under Capital Account.',
    takeawayMr: 'Drawings A/c हा खर्च नाही तर Capital कमी करणारा ledger आहे (Capital Account).',
  },
  {
    ledgerName: 'Pune Branch A/c',
    categoryTag: 'Primary · Balance Sheet',
    options: ['Sundry Debtors', 'Investments', 'Branch / Divisions', 'Current Assets'],
    correctKey: 'C',
    explanationEn:
      'Accounts of a company’s own branches or regional divisions are placed under the Primary Group "Branch / Divisions" in Tally Prime.',
    explanationMr:
      'Company च्या स्वतःच्या branches किंवा regional divisions चे accounts "Branch / Divisions" या Primary Group मध्ये create करतात.',
    takeawayEn: 'All company branch and division ledgers go under Branch / Divisions.',
    takeawayMr: 'Company च्या स्वतःच्या सर्व branches साठी Branch / Divisions group वापरावा.',
  },
  {
    ledgerName: 'Office Furniture A/c',
    categoryTag: 'Primary · Balance Sheet',
    options: ['Current Assets', 'Stock-in-Hand', 'Indirect Expenses', 'Fixed Assets'],
    correctKey: 'D',
    explanationEn:
      'Office furniture is purchased for long-term use in the business and not for resale, so it belongs to "Fixed Assets".',
    explanationMr:
      'Office furniture हे long-term use साठी असते, विकण्यासाठी नाही, म्हणून ते "Fixed Assets" group मध्ये येते.',
    takeawayEn: 'Long-term business assets not meant for resale go under Fixed Assets.',
    takeawayMr: 'Long-term वापरण्यासाठी घेतलेल्या assets नेहमी Fixed Assets मध्ये येतात.',
  },
  {
    ledgerName: 'Plant & Machinery A/c',
    categoryTag: 'Primary · Balance Sheet',
    options: ['Fixed Assets', 'Direct Expenses', 'Purchase Accounts', 'Current Assets'],
    correctKey: 'A',
    explanationEn:
      'Plant & Machinery is a capital-nature asset used for production over multiple years, hence placed under "Fixed Assets".',
    explanationMr:
      'Plant & Machinery ही अनेक वर्षे चालणारी capital asset आहे, म्हणून Tally Prime मध्ये ती "Fixed Assets" मध्ये create करतात.',
    takeawayEn: 'Machinery, Building, Computers, and Vehicles are all Fixed Assets.',
    takeawayMr: 'Machinery, Building, Computers आणि Vehicles हे सगळे Fixed Assets आहेत.',
  },
  {
    ledgerName: 'Computers & Printers A/c',
    categoryTag: 'Primary · Balance Sheet',
    options: ['Indirect Expenses', 'Fixed Assets', 'Purchase Accounts', 'Stock-in-Hand'],
    correctKey: 'B',
    explanationEn:
      'Computers and printers bought for office use are long-term assets, so they are grouped under "Fixed Assets" (unless the business is a computer dealer buying them as Stock).',
    explanationMr:
      'Office use साठी घेतलेले Computers आणि Printers ही long-term asset आहे, म्हणून ते "Fixed Assets" मध्ये येतात.',
    takeawayEn: 'Office IT equipment used to run the business is a Fixed Asset.',
    takeawayMr: 'Office चालवण्यासाठी घेतलेले computer/printer नेहमी Fixed Assets मध्ये असतात.',
  },
  {
    ledgerName: 'Mutual Fund Investment A/c',
    categoryTag: 'Primary · Balance Sheet',
    options: ['Bank Accounts', 'Deposits (Asset)', 'Investments', 'Indirect Incomes'],
    correctKey: 'C',
    explanationEn:
      'Funds invested in mutual funds, shares, or bonds to earn returns outside core business operations belong to the Primary Group "Investments".',
    explanationMr:
      'Mutual funds, shares किंवा bonds मध्ये गुंतवलेले पैसे "Investments" या Primary Group मध्ये record करतात.',
    takeawayEn: 'Shares, Mutual Funds, and Bonds go under Investments.',
    takeawayMr: 'Shares, Mutual Funds आणि Bonds साठी Investments group वापरतात.',
  },
  {
    ledgerName: 'Government Bonds A/c',
    categoryTag: 'Primary · Balance Sheet',
    options: ['Duties & Taxes', 'Current Assets', 'Deposits (Asset)', 'Investments'],
    correctKey: 'D',
    explanationEn:
      'Government Bonds are financial instruments held to earn interest and long-term returns, so they fall under "Investments".',
    explanationMr:
      'Government Bonds मध्ये पैसे interest आणि returns साठी invest केले जातात, म्हणून ते "Investments" group मध्ये येतात.',
    takeawayEn: 'External income-generating holdings are created under Investments.',
    takeawayMr: 'Returns साठी बाहेर केलेली गुंतवणूक नेहमी Investments मध्ये येते.',
  },
  {
    ledgerName: 'Prepaid Insurance A/c',
    categoryTag: 'Primary · Balance Sheet',
    options: ['Current Assets', 'Indirect Expenses', 'Provisions', 'Current Liabilities'],
    correctKey: 'A',
    explanationEn:
      'Prepaid Insurance is an expense paid in advance whose benefit will be received within the upcoming year, making it a "Current Assets" ledger.',
    explanationMr:
      'Prepaid Insurance म्हणजे आधीच advance मध्ये भरलेला insurance, ज्याचा फायदा पुढे मिळणार आहे—म्हणून तो "Current Assets" मध्ये येतो.',
    takeawayEn: 'All Prepaid Expenses and Accrued Incomes are Current Assets.',
    takeawayMr: 'सर्व Prepaid Expenses आणि Accrued Incomes हे Current Assets असतात.',
  },
  {
    ledgerName: 'Outstanding Salary A/c',
    categoryTag: 'Primary · Balance Sheet',
    options: ['Indirect Expenses', 'Current Liabilities', 'Loans & Advances (Asset)', 'Provisions'],
    correctKey: 'B',
    explanationEn:
      'Salary that has become due for the period but is not yet paid is a short-term obligation, so it is grouped under "Current Liabilities".',
    explanationMr:
      'द्यायची राहिलेली (unpaid) salary ही business ची short-term जबाबदारी आहे, म्हणून ती "Current Liabilities" मध्ये येते.',
    takeawayEn: 'All Outstanding (unpaid) expenses are Current Liabilities.',
    takeawayMr: 'कोणताही Outstanding (थकीत) खर्च हा Current Liabilities मध्ये जातो.',
  },
  {
    ledgerName: 'Business Expansion Loan A/c',
    categoryTag: 'Primary · Balance Sheet',
    options: ['Capital Account', 'Current Liabilities', 'Loans (Liability)', 'Loans & Advances (Asset)'],
    correctKey: 'C',
    explanationEn:
      'Borrowed funds taken for business expansion are long-term liabilities recorded under the Primary Group "Loans (Liability)".',
    explanationMr:
      'Business वाढवण्यासाठी घेतलेला loan पुढे परत करायचा असतो, म्हणून तो "Loans (Liability)" या Primary Group मध्ये येतो.',
    takeawayEn: 'Money borrowed by the business is Loans (Liability); money lent is Loans & Advances (Asset).',
    takeawayMr: 'घेतलेला loan = Loans (Liability), आणि दिलेला loan = Loans & Advances (Asset).',
  },
  {
    ledgerName: 'Preliminary Expenses A/c',
    categoryTag: 'Primary · Balance Sheet',
    options: ['Indirect Expenses', 'Direct Expenses', 'Suspense A/c', 'Misc. Expenses (ASSET)'],
    correctKey: 'D',
    explanationEn:
      'Company formation or preliminary expenses written off over multiple years are specifically placed under "Misc. Expenses (ASSET)".',
    explanationMr:
      'Company सुरू करतानाचा मोठा खर्च जो काही वर्षांत हळूहळू write-off करतात, तो "Misc. Expenses (ASSET)" मध्ये ठेवतात.',
    takeawayEn: 'Preliminary and Pre-operative expenses go under Misc. Expenses (ASSET).',
    takeawayMr: 'Preliminary आणि Pre-operative खर्च Misc. Expenses (ASSET) मध्ये येतात.',
  },
  {
    ledgerName: 'Unidentified Bank Deposit A/c',
    categoryTag: 'Primary · Balance Sheet',
    options: ['Suspense A/c', 'Bank Accounts', 'Indirect Incomes', 'Current Liabilities'],
    correctKey: 'A',
    explanationEn:
      'When an amount appears in the bank statement and the sender or purpose is temporarily unknown, it is parked under "Suspense A/c" until reconciled.',
    explanationMr:
      'Bank मध्ये पैसे आले पण कोणी पाठवले ते तात्पुरते माहित नसेल, तर clarity येईपर्यंत ते "Suspense A/c" मध्ये ठेवतात.',
    takeawayEn: 'Temporary unverified receipts/payments always go to Suspense A/c.',
    takeawayMr: 'तात्पुरते unverified transactions नेहमी Suspense A/c मध्ये ठेवतात.',
  },
  {
    ledgerName: 'Wages A/c',
    categoryTag: 'Primary · Profit & Loss',
    options: ['Indirect Expenses', 'Direct Expenses', 'Purchase Accounts', 'Current Liabilities'],
    correctKey: 'B',
    explanationEn:
      'Wages paid to factory or production workers are directly connected to manufacturing/handling goods, so they go under "Direct Expenses".',
    explanationMr:
      'Factory किंवा godown कामगारांना दिलेली मजुरी (Wages) ही direct production/goods शी जोडलेली असते, म्हणून ती "Direct Expenses" मध्ये जाते.',
    takeawayEn: 'Wages = Direct Expenses; Office Staff Salary = Indirect Expenses.',
    takeawayMr: 'Wages = Direct Expenses; Office Salary = Indirect Expenses.',
  },
  {
    ledgerName: 'Carriage Inward A/c',
    categoryTag: 'Primary · Profit & Loss',
    options: ['Indirect Expenses', 'Purchase Accounts', 'Direct Expenses', 'Fixed Assets'],
    correctKey: 'C',
    explanationEn:
      'Carriage Inward is the transport cost of bringing purchased goods into the shop or factory—it directly adds to the cost of goods under "Direct Expenses".',
    explanationMr:
      'विकत घेतलेला माल shop किंवा godown पर्यंत आणण्याचा भाडे खर्च (Carriage Inward) हा "Direct Expenses" मध्ये येतो.',
    takeawayEn: 'Carriage Inward = Direct Expenses; Carriage Outward = Indirect Expenses.',
    takeawayMr: 'माल आणण्याचे भाडे (Inward) = Direct Expenses; माल पाठवण्याचे भाडे (Outward) = Indirect Expenses.',
  },
  {
    ledgerName: 'Factory Power & Fuel A/c',
    categoryTag: 'Primary · Profit & Loss',
    options: ['Indirect Expenses', 'Fixed Assets', 'Current Assets', 'Direct Expenses'],
    correctKey: 'D',
    explanationEn:
      'Power and fuel consumed to run factory machinery is directly tied to manufacturing goods, so it is classified under "Direct Expenses".',
    explanationMr:
      'Factory ची machines चालवण्यासाठी लागणारे power आणि fuel हे थेट production साठी असते, म्हणून ते "Direct Expenses" मध्ये जाते.',
    takeawayEn: 'Factory electricity/fuel is Direct; office electricity bill is Indirect.',
    takeawayMr: 'Factory power = Direct Expenses; Office electricity = Indirect Expenses.',
  },
  {
    ledgerName: 'Professional Consultancy Fees A/c',
    categoryTag: 'Primary · Profit & Loss',
    options: ['Direct Incomes', 'Indirect Incomes', 'Sales Accounts', 'Capital Account'],
    correctKey: 'A',
    explanationEn:
      'For a consultancy or service firm, consultancy fees are the primary operating revenue earned from core services, grouped under "Direct Incomes".',
    explanationMr:
      'Consultancy किंवा service business मध्ये main service मधून मिळणारी fees ही "Direct Incomes" मध्ये record करतात.',
    takeawayEn: 'Core service revenue (other than goods sales) belongs under Direct Incomes.',
    takeawayMr: 'Main service मधून मिळणारे उत्पन्न Direct Incomes मध्ये येते.',
  },
  {
    ledgerName: 'Job Work Charges Received A/c',
    categoryTag: 'Primary · Profit & Loss',
    options: ['Indirect Incomes', 'Direct Incomes', 'Direct Expenses', 'Sundry Debtors'],
    correctKey: 'B',
    explanationEn:
      'Job work charges received for core workshop or manufacturing services are operating revenue and belong under "Direct Incomes".',
    explanationMr:
      'Main workshop किंवा manufacturing job work करून मिळालेले पैसे हे core operating income असल्याने "Direct Incomes" मध्ये येतात.',
    takeawayEn: 'Operating service income goes under Direct Incomes in the Trading A/c.',
    takeawayMr: 'Core operations मधून मिळणारे charges Direct Incomes मध्ये येतात.',
  },
  {
    ledgerName: 'Office Rent A/c',
    categoryTag: 'Primary · Profit & Loss',
    options: ['Direct Expenses', 'Deposits (Asset)', 'Indirect Expenses', 'Current Liabilities'],
    correctKey: 'C',
    explanationEn:
      'Monthly office or shop rent is a regular administrative overhead unrelated to manufacturing volume, so it belongs to "Indirect Expenses".',
    explanationMr:
      'महिन्याचे office किंवा shop rent हा regular administrative खर्च आहे, म्हणून तो "Indirect Expenses" मध्ये येतो.',
    takeawayEn: 'Rent Paid = Indirect Expenses; Refundable Rent Deposit = Deposits (Asset).',
    takeawayMr: 'Rent Paid = Indirect Expenses; परत मिळणारा Rent Deposit = Deposits (Asset).',
  },
  {
    ledgerName: 'Staff Salary A/c',
    categoryTag: 'Primary · Profit & Loss',
    options: ['Direct Expenses', 'Current Liabilities', 'Loans & Advances (Asset)', 'Indirect Expenses'],
    correctKey: 'D',
    explanationEn:
      'Regular monthly salaries paid to office and administrative staff are operating overheads classified under "Indirect Expenses".',
    explanationMr:
      'Office staff ला दर महिन्याला दिलेली salary ही administrative खर्च असल्याने "Indirect Expenses" मध्ये record करतात.',
    takeawayEn: 'Office Staff Salary is always an Indirect Expense in Tally Prime.',
    takeawayMr: 'Office Staff Salary नेहमी Indirect Expenses मध्येच create करतात.',
  },
  {
    ledgerName: 'Advertisement & Marketing A/c',
    categoryTag: 'Primary · Profit & Loss',
    options: ['Indirect Expenses', 'Direct Expenses', 'Sales Accounts', 'Current Assets'],
    correctKey: 'A',
    explanationEn:
      'Advertising and promotional expenses are selling overheads that appear on the debit side of the Profit & Loss Account under "Indirect Expenses".',
    explanationMr:
      'Advertisement आणि marketing हा selling overhead खर्च आहे, म्हणून तो "Indirect Expenses" group मध्ये येतो.',
    takeawayEn: 'All office, admin, and selling/distribution expenses are Indirect Expenses.',
    takeawayMr: 'सर्व office, admin आणि marketing खर्च Indirect Expenses मध्ये येतात.',
  },
  {
    ledgerName: 'Interest Received on FD A/c',
    categoryTag: 'Primary · Profit & Loss',
    options: ['Direct Incomes', 'Indirect Incomes', 'Investments', 'Bank Accounts'],
    correctKey: 'B',
    explanationEn:
      'Interest earned on fixed deposits is non-operating secondary income (outside main trading), so it goes under "Indirect Incomes".',
    explanationMr:
      'FD वर मिळालेले interest हे main trading मधून नाही तर side source मधून येते, म्हणून ते "Indirect Incomes" मध्ये record करतात.',
    takeawayEn: 'Interest, Dividend, and Commission received are Indirect Incomes.',
    takeawayMr: 'Interest Received, Dividend आणि Commission Received हे Indirect Incomes आहेत.',
  },
  {
    ledgerName: 'Discount Received A/c',
    categoryTag: 'Primary · Profit & Loss',
    options: ['Indirect Expenses', 'Purchase Accounts', 'Indirect Incomes', 'Direct Incomes'],
    correctKey: 'C',
    explanationEn:
      'Cash discount received from suppliers for prompt payment is a financial gain recorded under "Indirect Incomes".',
    explanationMr:
      'Supplier कडून लवकर payment केल्यावर मिळालेला discount हा business चा फायदा आहे, म्हणून तो "Indirect Incomes" मध्ये जातो.',
    takeawayEn: 'Discount Received = Indirect Incomes; Discount Allowed = Indirect Expenses.',
    takeawayMr: 'Discount Received = Indirect Incomes; Discount Allowed = Indirect Expenses.',
  },
  {
    ledgerName: 'Local GST Purchases A/c',
    categoryTag: 'Primary · Profit & Loss',
    options: ['Direct Expenses', 'Duties & Taxes', 'Stock-in-Hand', 'Purchase Accounts'],
    correctKey: 'D',
    explanationEn:
      'All purchases of trading goods or raw materials (local or interstate) are grouped under "Purchase Accounts" for accurate Trading & GST reporting.',
    explanationMr:
      'Resale साठी किंवा production साठी केलेली सर्व माल खरेदी (Local/Interstate) "Purchase Accounts" मध्येच create करतात.',
    takeawayEn: 'Goods purchases and Purchase Returns belong under Purchase Accounts.',
    takeawayMr: 'Goods purchases आणि Purchase Return नेहमी Purchase Accounts मध्ये येतात.',
  },
  {
    ledgerName: 'Interstate IGST Sales A/c',
    categoryTag: 'Primary · Profit & Loss',
    options: ['Sales Accounts', 'Duties & Taxes', 'Direct Incomes', 'Indirect Incomes'],
    correctKey: 'A',
    explanationEn:
      'Revenue from selling goods to customers (whether local, interstate, or export) is always recorded under "Sales Accounts".',
    explanationMr:
      'Customers ना केलेली सर्व goods विक्री (Local, IGST किंवा Export) नेहमी "Sales Accounts" या Primary Group मध्ये येते.',
    takeawayEn: 'All trading sales and Sales Return ledgers belong under Sales Accounts.',
    takeawayMr: 'सर्व goods sales आणि Sales Return हे Sales Accounts मध्ये create करतात.',
  },

  // ======================== SET 2 (Q26–Q50): 13 Sub-Groups & Practical Tally Ledgers ========================
  {
    ledgerName: 'General Reserve A/c',
    categoryTag: 'Sub-Group · Capital Account',
    options: ['Reserves & Surplus', 'Provisions', 'Current Liabilities', 'Investments'],
    correctKey: 'A',
    explanationEn:
      'General Reserve is accumulated profit kept aside for future business strength and belongs to the sub-group "Reserves & Surplus" (under Capital Account).',
    explanationMr:
      'Profit मधून future साठी बाजूला ठेवलेला General Reserve हा "Reserves & Surplus" (under Capital Account) या sub-group मध्ये येतो.',
    takeawayEn: 'Reserves & Surplus is a sub-group under Capital Account.',
    takeawayMr: 'Reserves & Surplus हा Capital Account चा sub-group आहे.',
  },
  {
    ledgerName: 'Securities Premium Reserve A/c',
    categoryTag: 'Sub-Group · Capital Account',
    options: ['Investments', 'Reserves & Surplus', 'Indirect Incomes', 'Loans (Liability)'],
    correctKey: 'B',
    explanationEn:
      'Premium collected on issuing shares above face value is a capital reserve placed under "Reserves & Surplus" (under Capital Account).',
    explanationMr:
      'Shares वर मिळालेला premium हा reserve fund असतो, म्हणून तो "Reserves & Surplus" (under Capital Account) मध्ये ठेवतात.',
    takeawayEn: 'All business reserves (General, Capital, Securities Premium) go under Reserves & Surplus.',
    takeawayMr: 'सगळे Reserves (General, Capital, Premium) हे Reserves & Surplus मध्ये येतात.',
  },
  {
    ledgerName: 'SBI Bank OD A/c',
    categoryTag: 'Sub-Group · Loans (Liability)',
    options: ['Bank Accounts', 'Current Assets', 'Bank OD A/c', 'Cash-in-Hand'],
    correctKey: 'C',
    explanationEn:
      'A Bank Overdraft (OD) account is a credit facility that creates a liability, so Tally Prime places it under "Bank OD A/c" (under Loans — Liability).',
    explanationMr:
      'Bank Overdraft (OD) हे bank ने दिलेले loan limit असते, म्हणून ते Bank Accounts मध्ये नाही तर "Bank OD A/c" (under Loans Liability) मध्ये येते.',
    takeawayEn: 'Bank OD & Cash Credit (CC) accounts go under Bank OD A/c, NOT Bank Accounts.',
    takeawayMr: 'Bank OD आणि CC accounts नेहमी Bank OD A/c मध्येच बनवावेत.',
  },
  {
    ledgerName: 'HDFC Cash Credit (CC) A/c',
    categoryTag: 'Sub-Group · Loans (Liability)',
    options: ['Bank Accounts', 'Unsecured Loans', 'Current Liabilities', 'Bank OD A/c'],
    correctKey: 'D',
    explanationEn:
      'Cash Credit (CC) works like an overdraft working-capital facility from a bank and is grouped under "Bank OD A/c" (sub-group of Loans — Liability).',
    explanationMr:
      'Cash Credit (CC) हे working capital साठी मिळालेले overdraft loan असते, म्हणून त्याचा group "Bank OD A/c" असतो.',
    takeawayEn: 'Tally Prime handles both Bank Overdraft and Cash Credit under Bank OD A/c.',
    takeawayMr: 'Tally Prime मध्ये Overdraft आणि Cash Credit दोन्ही Bank OD A/c मध्ये येतात.',
  },
  {
    ledgerName: 'HDFC Machinery Loan A/c',
    categoryTag: 'Sub-Group · Loans (Liability)',
    options: ['Secured Loans', 'Unsecured Loans', 'Fixed Assets', 'Bank Accounts'],
    correctKey: 'A',
    explanationEn:
      'A bank loan backed by hypothecation of machinery as collateral security belongs to "Secured Loans" (under Loans — Liability).',
    explanationMr:
      'Machinery गहाण (collateral security) ठेवून घेतलेला bank loan हा "Secured Loans" (under Loans Liability) मध्ये येतो.',
    takeawayEn: 'Loans backed by collateral security (property, vehicle, machinery) = Secured Loans.',
    takeawayMr: 'कोणतीही security/asset गहाण ठेवून घेतलेला loan = Secured Loans.',
  },
  {
    ledgerName: 'SBI Term Loan (Against Property) A/c',
    categoryTag: 'Sub-Group · Loans (Liability)',
    options: ['Fixed Assets', 'Secured Loans', 'Unsecured Loans', 'Deposits (Asset)'],
    correctKey: 'B',
    explanationEn:
      'A term loan taken by mortgaging property as security is a "Secured Loans" ledger (sub-group of Loans — Liability).',
    explanationMr:
      'Property गहाण ठेवून घेतलेला term loan हा secured असतो, म्हणून तो "Secured Loans" group मध्ये record करतात.',
    takeawayEn: 'Secured Loans sit under Loans (Liability) on the Balance Sheet.',
    takeawayMr: 'Secured Loans हा Loans (Liability) चा sub-group आहे.',
  },
  {
    ledgerName: 'Loan from Friend Amit A/c',
    categoryTag: 'Sub-Group · Loans (Liability)',
    options: ['Sundry Creditors', 'Secured Loans', 'Unsecured Loans', 'Loans & Advances (Asset)'],
    correctKey: 'C',
    explanationEn:
      'Money borrowed from a friend or relative without pledging any collateral security is classified under "Unsecured Loans" (under Loans — Liability).',
    explanationMr:
      'मित्र किंवा नातेवाईकांकडून कोणतीही asset गहाण न ठेवता घेतलेला loan हा "Unsecured Loans" (under Loans Liability) मध्ये येतो.',
    takeawayEn: 'Loans from friends, relatives, or directors without security = Unsecured Loans.',
    takeawayMr: 'Security शिवाय घेतलेला loan (friends/relatives/directors) = Unsecured Loans.',
  },
  {
    ledgerName: 'Loan from Director A/c',
    categoryTag: 'Sub-Group · Loans (Liability)',
    options: ['Capital Account', 'Sundry Creditors', 'Secured Loans', 'Unsecured Loans'],
    correctKey: 'D',
    explanationEn:
      'Loans given by company directors to the business without security are recorded under "Unsecured Loans" (sub-group of Loans — Liability).',
    explanationMr:
      'Company च्या director ने business ला security शिवाय दिलेला loan हा "Unsecured Loans" मध्ये create करतात.',
    takeawayEn: 'Director loans without collateral belong under Unsecured Loans.',
    takeawayMr: 'Director कडून घेतलेला unsecured loan नेहमी Unsecured Loans मध्ये येतो.',
  },
  {
    ledgerName: 'CGST A/c',
    categoryTag: 'Sub-Group · Current Liabilities',
    options: ['Duties & Taxes', 'Indirect Expenses', 'Current Assets', 'Provisions'],
    correctKey: 'A',
    explanationEn:
      'Central GST (CGST) is a statutory tax ledger and must be created under "Duties & Taxes" (under Current Liabilities) so Tally calculates GST automatically.',
    explanationMr:
      'CGST हा government tax ledger आहे. तो "Duties & Taxes" (under Current Liabilities) मध्ये create केल्यावरच Tally GST auto-calculate करतो.',
    takeawayEn: 'CGST, SGST, IGST, TDS, and TCS always go under Duties & Taxes.',
    takeawayMr: 'CGST, SGST, IGST, TDS आणि TCS नेहमी Duties & Taxes मध्येच बनवतात.',
  },
  {
    ledgerName: 'TDS Payable A/c',
    categoryTag: 'Sub-Group · Current Liabilities',
    options: ['Indirect Expenses', 'Duties & Taxes', 'Sundry Creditors', 'Provisions'],
    correctKey: 'B',
    explanationEn:
      'Tax Deducted at Source (TDS) deducted from vendor bills or salaries is payable to the government and belongs under "Duties & Taxes".',
    explanationMr:
      'Cut केलेला TDS हा government ला जमा करायचा tax असतो, म्हणून तो "Duties & Taxes" group मध्ये येतो.',
    takeawayEn: 'All statutory government tax liabilities sit under Duties & Taxes.',
    takeawayMr: 'Government ला भरायचे सर्व taxes Duties & Taxes sub-group मध्ये येतात.',
  },
  {
    ledgerName: 'Provision for Income Tax A/c',
    categoryTag: 'Sub-Group · Current Liabilities',
    options: ['Duties & Taxes', 'Reserves & Surplus', 'Provisions', 'Indirect Expenses'],
    correctKey: 'C',
    explanationEn:
      'An estimated amount set aside for upcoming income tax liability belongs to "Provisions" (sub-group of Current Liabilities).',
    explanationMr:
      'येणाऱ्या Income Tax साठी आधीच estimate करून ठेवलेली रक्कम "Provisions" (under Current Liabilities) मध्ये record करतात.',
    takeawayEn: 'Provisions for Tax, Bad Debts, Audit Fees, and Bonus go under Provisions.',
    takeawayMr: 'Tax, Bad Debts किंवा Audit Fees साठी केलेली तरतूद Provisions मध्ये जाते.',
  },
  {
    ledgerName: 'Provision for Bad Debts A/c',
    categoryTag: 'Sub-Group · Current Liabilities',
    options: ['Sundry Debtors', 'Reserves & Surplus', 'Indirect Expenses', 'Provisions'],
    correctKey: 'D',
    explanationEn:
      'Provision created to cover doubtful customer receivables is kept under "Provisions" (under Current Liabilities).',
    explanationMr:
      'बुडण्याची शक्यता असलेल्या उधारीसाठी (doubtful debts) केलेली तरतूद "Provisions" या sub-group मध्ये येते.',
    takeawayEn: 'Provisions sit under Current Liabilities in Tally Prime.',
    takeawayMr: 'Provisions हा Current Liabilities चा sub-group आहे.',
  },
  {
    ledgerName: 'Mahalaxmi Traders (Supplier) A/c',
    categoryTag: 'Sub-Group · Current Liabilities',
    options: ['Sundry Creditors', 'Sundry Debtors', 'Purchase Accounts', 'Branch / Divisions'],
    correctKey: 'A',
    explanationEn:
      'A supplier or wholesaler from whom the business buys goods on credit is created under "Sundry Creditors" (sub-group of Current Liabilities).',
    explanationMr:
      'ज्या supplier कडून आपण उधारीवर माल घेतो (पैसे द्यायचे बाकी असतात), त्याचे ledger "Sundry Creditors" मध्ये बनवतात.',
    takeawayEn: 'Suppliers / Vendors we owe money to = Sundry Creditors.',
    takeawayMr: 'Suppliers (पैसे द्यायचे आहेत) = Sundry Creditors.',
  },
  {
    ledgerName: 'Bharat Electronics Distributors (Vendor) A/c',
    categoryTag: 'Sub-Group · Current Liabilities',
    options: ['Purchase Accounts', 'Sundry Creditors', 'Sundry Debtors', 'Unsecured Loans'],
    correctKey: 'B',
    explanationEn:
      'Trade vendors supplying goods or services on credit are liabilities to the business and belong under "Sundry Creditors".',
    explanationMr:
      'उधारीवर माल देणारा vendor/distributor हा business चा creditor असतो, म्हणून तो "Sundry Creditors" मध्ये येतो.',
    takeawayEn: 'Sundry Creditors is a sub-group under Current Liabilities.',
    takeawayMr: 'Sundry Creditors हा Current Liabilities च्या खाली येणारा sub-group आहे.',
  },
  {
    ledgerName: 'State Bank of India Current A/c',
    categoryTag: 'Sub-Group · Current Assets',
    options: ['Bank OD A/c', 'Cash-in-Hand', 'Bank Accounts', 'Investments'],
    correctKey: 'C',
    explanationEn:
      'A regular business bank Current or Savings account is a liquid asset grouped under "Bank Accounts" (sub-group of Current Assets).',
    explanationMr:
      'Regular business Current किंवा Savings account मध्ये आपले पैसे असतात, म्हणून ते "Bank Accounts" (under Current Assets) मध्ये बनवतात.',
    takeawayEn: 'Regular Savings & Current accounts go under Bank Accounts.',
    takeawayMr: 'Regular Savings आणि Current accounts नेहमी Bank Accounts मध्ये येतात.',
  },
  {
    ledgerName: 'HDFC Bank Current A/c',
    categoryTag: 'Sub-Group · Current Assets',
    options: ['Bank OD A/c', 'Deposits (Asset)', 'Loans (Liability)', 'Bank Accounts'],
    correctKey: 'D',
    explanationEn:
      'Normal operating bank accounts used for receipts and payments are placed under "Bank Accounts" (under Current Assets).',
    explanationMr:
      'रोजच्या business payments आणि receipts साठी वापरलेले bank account हे "Bank Accounts" group मध्ये येते.',
    takeawayEn: 'Bank Accounts is a sub-group under Current Assets.',
    takeawayMr: 'Bank Accounts हा Current Assets चा sub-group आहे.',
  },
  {
    ledgerName: 'Petty Cash A/c',
    categoryTag: 'Sub-Group · Current Assets',
    options: ['Cash-in-Hand', 'Indirect Expenses', 'Bank Accounts', 'Suspense A/c'],
    correctKey: 'A',
    explanationEn:
      'Petty cash kept in the office for small daily expenses like tea, stationery, or auto fare is physical cash and goes under "Cash-in-Hand".',
    explanationMr:
      'चहा, stationery अशा छोट्या रोजच्या खर्चांसाठी office मध्ये ठेवलेली Petty Cash ही physical cash असल्याने "Cash-in-Hand" मध्ये येते.',
    takeawayEn: 'Main Cash, Petty Cash, and Counter Cash all go under Cash-in-Hand.',
    takeawayMr: 'Cash A/c, Petty Cash आणि Counter Cash हे सर्व Cash-in-Hand मध्ये येतात.',
  },
  {
    ledgerName: 'Shop Rent Security Deposit A/c',
    categoryTag: 'Sub-Group · Current Assets',
    options: ['Indirect Expenses', 'Deposits (Asset)', 'Investments', 'Fixed Assets'],
    correctKey: 'B',
    explanationEn:
      'A refundable security deposit paid to a landlord will be recovered when vacating the shop, so it is grouped under "Deposits (Asset)" (under Current Assets).',
    explanationMr:
      'Shop सोडताना परत मिळणारा security deposit हा खर्च नाही तर आपली asset आहे, म्हणून तो "Deposits (Asset)" मध्ये येतो.',
    takeawayEn: 'Refundable Rent, Electricity, and EMD deposits go under Deposits (Asset).',
    takeawayMr: 'परत मिळणारे Rent, Electricity किंवा EMD deposits हे Deposits (Asset) मध्ये येतात.',
  },
  {
    ledgerName: 'Electricity Meter Deposit A/c',
    categoryTag: 'Sub-Group · Current Assets',
    options: ['Direct Expenses', 'Indirect Expenses', 'Deposits (Asset)', 'Duties & Taxes'],
    correctKey: 'C',
    explanationEn:
      'Security deposit paid to the electricity board for a meter connection is refundable and belongs under "Deposits (Asset)".',
    explanationMr:
      'Electricity meter साठी भरलेला refundable deposit हा "Deposits (Asset)" (under Current Assets) मध्ये create करतात.',
    takeawayEn: 'Utility security deposits are Assets, not Expenses.',
    takeawayMr: 'Electricity किंवा broadband चा security deposit हा Asset असतो, Expense नाही.',
  },
  {
    ledgerName: 'Salary Advance to Staff A/c',
    categoryTag: 'Sub-Group · Current Assets',
    options: ['Indirect Expenses', 'Current Liabilities', 'Unsecured Loans', 'Loans & Advances (Asset)'],
    correctKey: 'D',
    explanationEn:
      'Advance salary given to an employee will be deducted from future salary, making it a recoverable asset under "Loans & Advances (Asset)".',
    explanationMr:
      'Staff ला आधीच दिलेला salary advance पुढच्या पगारातून recover होणार असतो, म्हणून तो "Loans & Advances (Asset)" मध्ये येतो.',
    takeawayEn: 'Staff advances and advances paid to suppliers go under Loans & Advances (Asset).',
    takeawayMr: 'Staff ला किंवा supplier ला दिलेले advance पैसे Loans & Advances (Asset) मध्ये येतात.',
  },
  {
    ledgerName: 'Advance Paid to Supplier A/c',
    categoryTag: 'Sub-Group · Current Assets',
    options: ['Loans & Advances (Asset)', 'Sundry Creditors', 'Purchase Accounts', 'Current Liabilities'],
    correctKey: 'A',
    explanationEn:
      'Money paid in advance before receiving goods or an invoice is a short-term receivable/advance grouped under "Loans & Advances (Asset)".',
    explanationMr:
      'माल येण्यापूर्वीच supplier ला advance पैसे दिले असतील तर ते "Loans & Advances (Asset)" मध्ये record करतात.',
    takeawayEn: 'Loans & Advances (Asset) is a sub-group under Current Assets.',
    takeawayMr: 'Loans & Advances (Asset) हा Current Assets चा sub-group आहे.',
  },
  {
    ledgerName: 'Opening Stock A/c',
    categoryTag: 'Sub-Group · Current Assets',
    options: ['Purchase Accounts', 'Stock-in-Hand', 'Fixed Assets', 'Direct Expenses'],
    correctKey: 'B',
    explanationEn:
      'Opening and closing balances of unsold trading inventory belong under "Stock-in-Hand" (sub-group of Current Assets).',
    explanationMr:
      'वर्षाच्या सुरुवातीला किंवा शेवटी शिल्लक असलेला माल (Opening/Closing Stock) हा "Stock-in-Hand" (under Current Assets) मध्ये येतो.',
    takeawayEn: 'Opening Stock, Closing Stock, and Raw Material Stock go under Stock-in-Hand.',
    takeawayMr: 'Opening Stock, Closing Stock आणि Inventory हे Stock-in-Hand मध्ये येतात.',
  },
  {
    ledgerName: 'Finished Goods Inventory A/c',
    categoryTag: 'Sub-Group · Current Assets',
    options: ['Sales Accounts', 'Fixed Assets', 'Stock-in-Hand', 'Direct Incomes'],
    correctKey: 'C',
    explanationEn:
      'Unsold finished goods ready for sale represent business inventory, so they are grouped under "Stock-in-Hand" (under Current Assets).',
    explanationMr:
      'विक्रीसाठी तयार असलेला unsold माल (Finished Goods) ही inventory असल्याने तो "Stock-in-Hand" मध्ये येतो.',
    takeawayEn: 'Stock-in-Hand appears under Current Assets on the Balance Sheet.',
    takeawayMr: 'Stock-in-Hand हा Current Assets चा sub-group आहे.',
  },
  {
    ledgerName: 'Saraswati Enterprises (Customer) A/c',
    categoryTag: 'Sub-Group · Current Assets',
    options: ['Sundry Creditors', 'Sales Accounts', 'Direct Incomes', 'Sundry Debtors'],
    correctKey: 'D',
    explanationEn:
      'A customer to whom goods are sold on credit owes money to the business, so their ledger is created under "Sundry Debtors" (under Current Assets).',
    explanationMr:
      'ज्या customer ला आपण उधारीवर माल विकतो (पैसे येणे बाकी असतात), त्यांचे ledger "Sundry Debtors" मध्ये बनवतात.',
    takeawayEn: 'Customers who owe money to the business = Sundry Debtors.',
    takeawayMr: 'Customers (पैसे घ्यायचे आहेत) = Sundry Debtors.',
  },
  {
    ledgerName: 'Om Sai Mobiles (Credit Customer) A/c',
    categoryTag: 'Sub-Group · Current Assets',
    options: ['Sundry Debtors', 'Sundry Creditors', 'Sales Accounts', 'Loans & Advances (Asset)'],
    correctKey: 'A',
    explanationEn:
      'All credit customers and trade receivables are grouped under "Sundry Debtors" (sub-group of Current Assets).',
    explanationMr:
      'सर्व credit customers आणि receivables हे "Sundry Debtors" (under Current Assets) या sub-group मध्ये create करतात.',
    takeawayEn: 'Sundry Debtors = Customers (Asset); Sundry Creditors = Suppliers (Liability).',
    takeawayMr: 'Sundry Debtors = Customers (Asset); Sundry Creditors = Suppliers (Liability).',
  },
];

export const SESSION_05_QUIZ_MCQS: SessionFiveMcq[] = RAW_QUESTIONS.map((item, idx) => {
  const num = idx + 1;
  const set: SessionFiveQuizSet = num <= 25 ? 'set1' : 'set2';
  const id = `s5-q${String(num).padStart(2, '0')}`;
  return {
    id,
    num,
    set,
    ledgerName: item.ledgerName,
    categoryTag: item.categoryTag,
    question: `In Tally Prime, under which Accounting Group should the ledger "${item.ledgerName}" be created?`,
    options: [
      { key: 'A', label: item.options[0] },
      { key: 'B', label: item.options[1] },
      { key: 'C', label: item.options[2] },
      { key: 'D', label: item.options[3] },
    ],
    correctKey: item.correctKey,
    explanation: item.explanationEn,
    keyTakeaway: item.takeawayEn,
  };
});

export const SESSION_05_QUIZ_MR: Record<string, SessionFiveMcqLocalized> = Object.fromEntries(
  RAW_QUESTIONS.map((item, idx) => {
    const num = idx + 1;
    const id = `s5-q${String(num).padStart(2, '0')}`;
    return [
      id,
      {
        question: `Tally Prime मध्ये "${item.ledgerName}" हा ledger कोणत्या Accounting Group च्या खाली create कराल?`,
        explanation: item.explanationMr,
        keyTakeaway: item.takeawayMr,
      },
    ];
  })
);
