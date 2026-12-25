export type SessionOneQuizSet = 'set1' | 'set2';
export type McqOptionKey = 'A' | 'B' | 'C' | 'D';

export interface SessionOneMcqOption {
  key: McqOptionKey;
  label: string;
}

export interface SessionOneMcq {
  id: string;
  num: number;
  set: SessionOneQuizSet;
  sectionTag: string;
  question: string;
  options: [
    SessionOneMcqOption,
    SessionOneMcqOption,
    SessionOneMcqOption,
    SessionOneMcqOption,
  ];
  correctKey: McqOptionKey;
  explanation: string;
  keyTakeaway: string;
}

export interface SessionOneMcqMr {
  question: string;
  options: Record<McqOptionKey, string>;
  explanation: string;
  keyTakeaway: string;
}

export const SESSION_01_QUIZ_MCQS: SessionOneMcq[] = [
  /* ===================== SET 1 (Q1–Q25): CYCLE, TRANSACTIONS, INVENTORY & TURNOVER ===================== */
  {
    id: 's1q-01',
    num: 1,
    set: 'set1',
    sectionTag: '1. What is Accounting?',
    question: 'What is the best definition of Accounting?',
    options: [
      { key: 'A', label: 'A casual method of estimating shop profits at year end' },
      { key: 'B', label: 'The systematic process of maintaining financial records to monitor the financial health of a business' },
      { key: 'C', label: 'Only calculating GST payable to the government' },
      { key: 'D', label: 'Counting physical stock inside a warehouse once a year' },
    ],
    correctKey: 'B',
    explanation:
      'Accounting is the systematic process of maintaining financial records to monitor the financial health of a business across four logical stages.',
    keyTakeaway: 'Accounting systematically tracks financial records to evaluate overall business health.',
  },
  {
    id: 's1q-02',
    num: 2,
    set: 'set1',
    sectionTag: 'The Four Stages',
    question: 'Which of the following shows the correct sequential order of the Four Stages of Accounting?',
    options: [
      { key: 'A', label: 'Classification → Recording → Reporting → Summarization' },
      { key: 'B', label: 'Recording → Summarization → Classification → Reporting' },
      { key: 'C', label: 'Recording → Classification → Summarization → Reporting' },
      { key: 'D', label: 'Reporting → Recording → Classification → Summarization' },
    ],
    correctKey: 'C',
    explanation:
      'Accounting follows four sequential stages: (1) Recording in Journal, (2) Classification in Ledger, (3) Summarization in Trial Balance, and (4) Reporting via Financial Statements.',
    keyTakeaway: 'Remember the sequence: Journal → Ledger → Trial Balance → Financial Statements.',
  },
  {
    id: 's1q-03',
    num: 3,
    set: 'set1',
    sectionTag: '1.1 Recording',
    question: 'In Stage 1 (Recording), financial transactions are written in the Journal in which order?',
    options: [
      { key: 'A', label: 'Alphabetical order of customer names' },
      { key: 'B', label: 'Chronological order (date-wise order)' },
      { key: 'C', label: 'Highest rupee value to lowest rupee value' },
      { key: 'D', label: 'Random order whenever the owner remembers' },
    ],
    correctKey: 'B',
    explanation:
      'Recording means writing every financial transaction in the Journal in chronological (date-wise) order as events happen.',
    keyTakeaway: 'The Journal is the first book of recording and always follows date-wise order.',
  },
  {
    id: 's1q-04',
    num: 4,
    set: 'set1',
    sectionTag: '1.1 Recording',
    question: 'Why is the Recording stage important for a business?',
    options: [
      { key: 'A', label: 'It creates an audit trail and ensures no financial information is lost' },
      { key: 'B', label: 'It automatically eliminates the need for ledgers' },
      { key: 'C', label: 'It replaces the Balance Sheet completely' },
      { key: 'D', label: 'It only tracks credit sales and ignores cash expenses' },
    ],
    correctKey: 'A',
    explanation:
      'Recording maintains a complete record of financial transactions, creates an audit trail, and ensures no financial information is lost.',
    keyTakeaway: 'Date-wise Journal entries protect accuracy and build a reliable audit trail.',
  },
  {
    id: 's1q-05',
    num: 5,
    set: 'set1',
    sectionTag: '1.2 Classification',
    question: 'What does the Classification stage of accounting involve?',
    options: [
      { key: 'A', label: 'Preparing the final Profit & Loss Account' },
      { key: 'B', label: 'Calculating trade discount on supplier bills' },
      { key: 'C', label: 'Checking whether total debits equal total credits' },
      { key: 'D', label: 'Grouping similar types of transactions into separate Ledger Accounts' },
    ],
    correctKey: 'D',
    explanation:
      'Classification groups similar transactions into separate Ledger Accounts (for example, all cash entries in Cash Account and all rent entries in Rent Expense Account).',
    keyTakeaway: 'Classification organizes Journal entries into individual Ledger Accounts.',
  },
  {
    id: 's1q-06',
    num: 6,
    set: 'set1',
    sectionTag: '1.2 Classification',
    question: 'Which stage of accounting directly helps create a structured Chart of Accounts?',
    options: [
      { key: 'A', label: 'Classification (Ledger)' },
      { key: 'B', label: 'Recording (Journal)' },
      { key: 'C', label: 'Reporting (Balance Sheet)' },
      { key: 'D', label: 'Billing (Invoice)' },
    ],
    correctKey: 'A',
    explanation:
      'Classification organizes financial information into proper categories, helps build a structured Chart of Accounts, and makes tracking individual accounts easy.',
    keyTakeaway: 'Ledger classification is the backbone of a clean Chart of Accounts in Tally Prime.',
  },
  {
    id: 's1q-07',
    num: 7,
    set: 'set1',
    sectionTag: '1.2 Classification',
    question: 'A business paid office rent of ₹10,000. During Classification, which expense ledger receives this transaction?',
    options: [
      { key: 'A', label: 'Furniture Account' },
      { key: 'B', label: 'Capital Account' },
      { key: 'C', label: 'Rent Expense Account' },
      { key: 'D', label: 'Sales Account' },
    ],
    correctKey: 'C',
    explanation:
      'Rent paid is grouped under the Rent Expense Account, just as furniture purchased goes to Furniture Account and cash inflows/outflows go to Cash Account.',
    keyTakeaway: 'Every recurring cost category gets its own dedicated Ledger Account.',
  },
  {
    id: 's1q-08',
    num: 8,
    set: 'set1',
    sectionTag: '1.3 Summarization',
    question: 'Which statement is prepared in Stage 3 (Summarization) to check that Total Debits equal Total Credits?',
    options: [
      { key: 'A', label: 'Cash Memo' },
      { key: 'B', label: 'Trial Balance' },
      { key: 'C', label: 'Purchase Order' },
      { key: 'D', label: 'Delivery Challan' },
    ],
    correctKey: 'B',
    explanation:
      'Summarization prepares the Trial Balance by combining all Ledger Account balances to check mathematical accuracy (Total Debit = Total Credit) and detect errors early.',
    keyTakeaway: 'Trial Balance summarizes ledger balances and verifies mathematical accuracy.',
  },
  {
    id: 's1q-09',
    num: 9,
    set: 'set1',
    sectionTag: '1.3 Summarization',
    question: 'A business started with ₹2,00,000 cash, bought furniture for ₹25,000 cash, and paid ₹10,000 office rent in cash. What is the Cash Balance shown in the Trial Balance?',
    options: [
      { key: 'A', label: '₹1,75,000' },
      { key: 'B', label: '₹1,90,000' },
      { key: 'C', label: '₹1,65,000' },
      { key: 'D', label: '₹2,35,000' },
    ],
    correctKey: 'C',
    explanation:
      'Starting Cash ₹2,00,000 − Furniture ₹25,000 − Office Rent ₹10,000 = ₹1,65,000 closing Cash Balance.',
    keyTakeaway: 'Cash Balance = Total Cash Received minus Total Cash Paid.',
  },
  {
    id: 's1q-10',
    num: 10,
    set: 'set1',
    sectionTag: '1.4 Reporting',
    question: 'In Stage 4 (Reporting), which financial statement shows the financial position of a business on a specific date?',
    options: [
      { key: 'A', label: 'Balance Sheet' },
      { key: 'B', label: 'Journal Register' },
      { key: 'C', label: 'Purchase Book' },
      { key: 'D', label: 'Petty Cash Book' },
    ],
    correctKey: 'A',
    explanation:
      'The Balance Sheet shows the financial position (Assets and Liabilities) on a specific date, while the Income Statement (Profit & Loss Account) shows profit or loss for a period.',
    keyTakeaway: 'Profit & Loss = Performance over time; Balance Sheet = Position on a specific date.',
  },
  {
    id: 's1q-11',
    num: 11,
    set: 'set1',
    sectionTag: '2.1 Financial Transaction',
    question: 'When is a business activity considered a Financial Transaction in accounting?',
    options: [
      { key: 'A', label: 'Whenever the owner discusses a plan with staff' },
      { key: 'B', label: 'When it involves an exchange measurable in monetary terms and affects the financial position' },
      { key: 'C', label: 'Only when physical cash notes change hands' },
      { key: 'D', label: 'Only when a bank loan is approved' },
    ],
    correctKey: 'B',
    explanation:
      'A Financial Transaction is any business activity involving an exchange of goods, services, or money that can be measured in monetary terms and affects the financial position of the business.',
    keyTakeaway: 'If an event cannot be measured in money, it is not recorded in accounting.',
  },
  {
    id: 's1q-12',
    num: 12,
    set: 'set1',
    sectionTag: '2.2 Cash vs. Credit',
    question: '“Goods purchased for cash ₹5,000.” What type of transaction is this?',
    options: [
      { key: 'A', label: 'Credit Transaction' },
      { key: 'B', label: 'Non-financial Event' },
      { key: 'C', label: 'Cash Transaction' },
      { key: 'D', label: 'Trade Discount Adjustment' },
    ],
    correctKey: 'C',
    explanation:
      'Because payment of ₹5,000 is made immediately at the time of purchase, it is a Cash Transaction.',
    keyTakeaway: 'Immediate payment or receipt = Cash Transaction.',
  },
  {
    id: 's1q-13',
    num: 13,
    set: 'set1',
    sectionTag: '2.2 Cash vs. Credit',
    question: '“Goods sold to Ram on credit ₹10,000.” What defines this as a Credit Transaction?',
    options: [
      { key: 'A', label: 'Goods are delivered now, and payment will be settled at a future date' },
      { key: 'B', label: 'Ram paid ₹10,000 immediately in cash' },
      { key: 'C', label: 'No goods were exchanged between the parties' },
      { key: 'D', label: 'It does not need to be recorded in the Journal' },
    ],
    correctKey: 'A',
    explanation:
      'In a Credit Transaction, goods or services are exchanged today while payment is promised for a future date.',
    keyTakeaway: 'Credit transactions create Debtors (receivable) or Creditors (payable).',
  },
  {
    id: 's1q-14',
    num: 14,
    set: 'set1',
    sectionTag: '2.3 Goods (Inventory)',
    question: 'In accounting, what are “Goods” (Inventory)?',
    options: [
      { key: 'A', label: 'All office furniture and computers owned by the shop' },
      { key: 'B', label: 'Products purchased by a business for resale or for use in the production process' },
      { key: 'C', label: 'Electricity and rent paid every month' },
      { key: 'D', label: 'Personal belongings of the business owner' },
    ],
    correctKey: 'B',
    explanation:
      'Goods (Inventory) specifically refer to items bought for resale to customers or used in manufacturing products for sale.',
    keyTakeaway: 'Resale or production purpose makes an item “Goods”.',
  },
  {
    id: 's1q-15',
    num: 15,
    set: 'set1',
    sectionTag: '2.3 Goods (Inventory)',
    question: 'Which of the following correctly lists the three types of Goods (Inventory)?',
    options: [
      { key: 'A', label: 'Cash, Bank, and Capital' },
      { key: 'B', label: 'Direct, Indirect, and Net Goods' },
      { key: 'C', label: 'Raw Materials, Semi-Finished Goods, and Finished Goods' },
      { key: 'D', label: 'Debtors, Creditors, and Suppliers' },
    ],
    correctKey: 'C',
    explanation:
      'Inventory is grouped into three stages: Raw Materials (basic inputs), Semi-Finished Goods (partially manufactured), and Finished Goods (ready for sale).',
    keyTakeaway: 'Manufacturing stock flows: Raw Materials → Semi-Finished → Finished Goods.',
  },
  {
    id: 's1q-16',
    num: 16,
    set: 'set1',
    sectionTag: '2.3 Goods (Inventory)',
    question: 'A furniture manufacturer purchases wood to make tables and chairs. How is this wood classified?',
    options: [
      { key: 'A', label: 'Fixed Asset' },
      { key: 'B', label: 'Finished Goods' },
      { key: 'C', label: 'Indirect Expense' },
      { key: 'D', label: 'Raw Material' },
    ],
    correctKey: 'D',
    explanation:
      'Wood is a basic material used to manufacture furniture products, so it is classified as Raw Material.',
    keyTakeaway: 'Basic inputs bought to build finished products are Raw Materials.',
  },
  {
    id: 's1q-17',
    num: 17,
    set: 'set1',
    sectionTag: '2.3 Goods (Inventory)',
    question: 'Products that are partially manufactured in a factory and not yet ready for customers are called:',
    options: [
      { key: 'A', label: 'Finished Goods' },
      { key: 'B', label: 'Semi-Finished Goods' },
      { key: 'C', label: 'Fixed Assets' },
      { key: 'D', label: 'Services' },
    ],
    correctKey: 'B',
    explanation:
      'Semi-Finished Goods (Work-in-Progress) are items currently in production that are partially manufactured but not yet completed.',
    keyTakeaway: 'Partially completed inventory = Semi-Finished Goods.',
  },
  {
    id: 's1q-18',
    num: 18,
    set: 'set1',
    sectionTag: 'Goods vs. Assets',
    question: 'A cloth merchant purchases cloth to sell to customers. How is this cloth classified?',
    options: [
      { key: 'A', label: 'Goods' },
      { key: 'B', label: 'Fixed Asset' },
      { key: 'C', label: 'Indirect Income' },
      { key: 'D', label: 'Liability' },
    ],
    correctKey: 'A',
    explanation:
      'Because the cloth merchant bought cloth for resale in normal business operations, it is classified as Goods.',
    keyTakeaway: 'Items purchased with the intention to resell are Goods.',
  },
  {
    id: 's1q-19',
    num: 19,
    set: 'set1',
    sectionTag: 'Goods vs. Assets',
    question: 'A retail grocery shop purchases a computer for billing and office use. How is the computer classified?',
    options: [
      { key: 'A', label: 'Goods (Inventory)' },
      { key: 'B', label: 'Raw Material' },
      { key: 'C', label: 'Fixed Asset' },
      { key: 'D', label: 'Trade Discount' },
    ],
    correctKey: 'C',
    explanation:
      'The grocery shop is not reselling the computer—it is bought for ongoing business use, so it is classified as a Fixed Asset.',
    keyTakeaway: 'An item bought for business use (not resale) is an Asset.',
  },
  {
    id: 's1q-20',
    num: 20,
    set: 'set1',
    sectionTag: 'Goods vs. Assets',
    question: 'What is the key rule that distinguishes Goods from Fixed Assets?',
    options: [
      { key: 'A', label: 'Expensive items are always Goods, cheap items are Assets' },
      { key: 'B', label: 'Items purchased for resale are Goods; items purchased for business use are Assets' },
      { key: 'C', label: 'Items paid in cash are Goods; items bought on credit are Assets' },
      { key: 'D', label: 'There is no difference between Goods and Assets in accounting' },
    ],
    correctKey: 'B',
    explanation:
      'Classification depends on purpose: an item bought for resale is treated as Goods, whereas an item bought for use in running the business is treated as an Asset.',
    keyTakeaway: 'Always ask: “Is this for resale (Goods) or for business use (Asset)?”',
  },
  {
    id: 's1q-21',
    num: 21,
    set: 'set1',
    sectionTag: '2.4 Purchase vs. Sales',
    question: 'In accounting terminology, the word “Purchase” specifically refers to:',
    options: [
      { key: 'A', label: 'Paying monthly staff salaries' },
      { key: 'B', label: 'Buying goods for the business, mainly for resale or production' },
      { key: 'C', label: 'Receiving interest from a bank fixed deposit' },
      { key: 'D', label: 'Depositing cash into a bank account' },
    ],
    correctKey: 'B',
    explanation:
      'Purchase refers to buying goods for resale or production (for example, a trader purchasing goods worth ₹20,000).',
    keyTakeaway: 'Use Purchase for buying Goods—not for buying Fixed Assets like office furniture.',
  },
  {
    id: 's1q-22',
    num: 22,
    set: 'set1',
    sectionTag: '2.4 Purchase vs. Sales',
    question: 'A trader sells goods worth ₹30,000 to customers. Which accounting term describes this activity?',
    options: [
      { key: 'A', label: 'Purchase' },
      { key: 'B', label: 'Direct Expense' },
      { key: 'C', label: 'Sales' },
      { key: 'D', label: 'Accounts Payable' },
    ],
    correctKey: 'C',
    explanation:
      'Sales refer to selling goods or providing services to customers in exchange for money (cash or credit).',
    keyTakeaway: 'Sales represent the core revenue-generating activity of a business.',
  },
  {
    id: 's1q-23',
    num: 23,
    set: 'set1',
    sectionTag: '2.5 Turnover',
    question: 'What is the correct formula to calculate Business Turnover?',
    options: [
      { key: 'A', label: 'Turnover = Cash Sales − Credit Sales' },
      { key: 'B', label: 'Turnover = Cash Sales + Credit Sales' },
      { key: 'C', label: 'Turnover = Total Purchases + Expenses' },
      { key: 'D', label: 'Turnover = Assets − Liabilities' },
    ],
    correctKey: 'B',
    explanation:
      'Turnover represents the total sales made by a business during a specific period: Turnover = Cash Sales + Credit Sales.',
    keyTakeaway: 'Turnover includes BOTH Cash Sales and Credit Sales.',
  },
  {
    id: 's1q-24',
    num: 24,
    set: 'set1',
    sectionTag: '2.5 Turnover',
    question: 'During a month, a shop records Cash Sales of ₹50,000 and Credit Sales of ₹30,000. What is its Total Turnover?',
    options: [
      { key: 'A', label: '₹20,000' },
      { key: 'B', label: '₹50,000' },
      { key: 'C', label: '₹30,000' },
      { key: 'D', label: '₹80,000' },
    ],
    correctKey: 'D',
    explanation:
      'Total Turnover = Cash Sales (₹50,000) + Credit Sales (₹30,000) = ₹80,000.',
    keyTakeaway: 'Add Cash Sales and Credit Sales together to get Total Turnover.',
  },
  {
    id: 's1q-25',
    num: 25,
    set: 'set1',
    sectionTag: '2.5 Turnover',
    question: 'A business sells its old office computer and old furniture for ₹15,000. Should this amount be included in normal business Turnover?',
    options: [
      { key: 'A', label: 'Yes, any cash inflow counts as Turnover' },
      { key: 'B', label: 'No, sale of old fixed assets is treated separately and NOT included in normal business Turnover' },
      { key: 'C', label: 'Yes, but only if sold on credit' },
      { key: 'D', label: 'Yes, if sold at a discount' },
    ],
    correctKey: 'B',
    explanation:
      'Money received from selling old fixed assets (such as office furniture or computers) is NOT included in normal business turnover; it is treated separately from regular sales.',
    keyTakeaway: 'Turnover measures regular sales of goods/services—never old fixed asset sales.',
  },

  /* ===================== SET 2 (Q26–Q50): PERFORMANCE, ADJUSTMENTS, STAKEHOLDERS & TERMS ===================== */
  {
    id: 's1q-26',
    num: 26,
    set: 'set2',
    sectionTag: '3. Financial Performance',
    question: 'Which profit figure is calculated directly from Direct Income and Direct Expenses (core trading/production)?',
    options: [
      { key: 'A', label: 'Gross Profit' },
      { key: 'B', label: 'Net Loss only' },
      { key: 'C', label: 'Capital Balance' },
      { key: 'D', label: 'Trade Discount' },
    ],
    correctKey: 'A',
    explanation:
      'Separating Direct and Indirect items allows a business to calculate Gross Profit (profit from core operations after direct expenses) first, before calculating Net Profit.',
    keyTakeaway: 'Gross Profit reflects profitability from core buying/production and selling.',
  },
  {
    id: 's1q-27',
    num: 27,
    set: 'set2',
    sectionTag: '3. Financial Performance',
    question: 'What is “Net Profit” in financial reporting?',
    options: [
      { key: 'A', label: 'Total sales before subtracting any expenses' },
      { key: 'B', label: 'The final profit of the business after deducting ALL expenses (both direct and indirect)' },
      { key: 'C', label: 'Cash remaining in the cash drawer at the end of the day' },
      { key: 'D', label: 'Total amount owed by customers' },
    ],
    correctKey: 'B',
    explanation:
      'Net Profit is the bottom-line final profit remaining after all direct and indirect expenses have been deducted from total income.',
    keyTakeaway: 'Net Profit = Final profit after ALL business expenses are deducted.',
  },
  {
    id: 's1q-28',
    num: 28,
    set: 'set2',
    sectionTag: '3.1 Direct Expenses',
    question: 'Direct Expenses are costs that are directly connected to:',
    options: [
      { key: 'A', label: 'Office administration and newspaper advertising' },
      { key: 'B', label: 'The purchase, manufacturing, or production of goods' },
      { key: 'C', label: 'Personal household expenses of the owner' },
      { key: 'D', label: 'Bank fixed deposit interest' },
    ],
    correctKey: 'B',
    explanation:
      'Direct Expenses are directly connected to purchasing, manufacturing, or producing goods—without them, goods cannot be produced or brought to a saleable condition.',
    keyTakeaway: 'Direct Expenses = Costs required to buy or produce goods for sale.',
  },
  {
    id: 's1q-29',
    num: 29,
    set: 'set2',
    sectionTag: '3.1 Direct Expenses',
    question: 'Which of the following is an example of a Direct Expense?',
    options: [
      { key: 'A', label: 'Office rent' },
      { key: 'B', label: 'Advertising expense' },
      { key: 'C', label: 'Wages paid to factory workers' },
      { key: 'D', label: 'Telephone and internet charges' },
    ],
    correctKey: 'C',
    explanation:
      'Wages paid to factory workers (along with raw material purchases, carriage inward, and factory power & fuel) are Direct Expenses tied directly to production.',
    keyTakeaway: 'Factory wages = Direct Expense; Office salaries = Indirect Expense.',
  },
  {
    id: 's1q-30',
    num: 30,
    set: 'set2',
    sectionTag: '3.1 Direct Expenses',
    question: 'What is “Carriage Inward” and how is it classified?',
    options: [
      { key: 'A', label: 'Freight paid on purchases — classified as a Direct Expense' },
      { key: 'B', label: 'Office stationery cost — classified as an Indirect Expense' },
      { key: 'C', label: 'Discount received from supplier — classified as Indirect Income' },
      { key: 'D', label: 'Money owed to supplier — classified as Accounts Payable' },
    ],
    correctKey: 'A',
    explanation:
      'Carriage Inward is the freight/transport charge paid to bring purchased goods into the business, making it a Direct Expense.',
    keyTakeaway: 'Carriage Inward (freight on purchases) is always a Direct Expense.',
  },
  {
    id: 's1q-31',
    num: 31,
    set: 'set2',
    sectionTag: '3.1 Indirect Expenses',
    question: 'Indirect Expenses are incurred for which purpose?',
    options: [
      { key: 'A', label: 'Buying raw materials for factory machines' },
      { key: 'B', label: 'Running day-to-day business operations, office administration, and selling activities' },
      { key: 'C', label: 'Purchasing fixed assets like land' },
      { key: 'D', label: 'Investing owner’s initial capital' },
    ],
    correctKey: 'B',
    explanation:
      'Indirect Expenses support general day-to-day operations, office administration, and selling—they are not directly tied to manufacturing goods.',
    keyTakeaway: 'Indirect Expenses keep the office running and help sell products.',
  },
  {
    id: 's1q-32',
    num: 32,
    set: 'set2',
    sectionTag: '3.1 Indirect Expenses',
    question: 'Which of the following groups contains ONLY Indirect Expenses?',
    options: [
      { key: 'A', label: 'Purchase of raw materials, Carriage inward, Factory power & fuel' },
      { key: 'B', label: 'Office rent, Staff salaries, Advertising, Printing & stationery' },
      { key: 'C', label: 'Factory wages, Manufacturing expenses, Telephone charges' },
      { key: 'D', label: 'Sales of goods, Commission received, Interest received' },
    ],
    correctKey: 'B',
    explanation:
      'Office rent, staff salaries, advertising, telephone/internet charges, and printing & stationery are all classic Indirect Expenses.',
    keyTakeaway: 'Office, admin, and selling costs belong under Indirect Expenses.',
  },
  {
    id: 's1q-33',
    num: 33,
    set: 'set2',
    sectionTag: '3.1 Memory Rule',
    question: 'Complete the easy memory rule: “Direct Expenses are related to _____, while Indirect Expenses are related to _____.”',
    options: [
      { key: 'A', label: 'Office & selling; Goods & production' },
      { key: 'B', label: 'Credit sales; Cash sales' },
      { key: 'C', label: 'Goods and production; Office, administration, and selling' },
      { key: 'D', label: 'Assets; Liabilities' },
    ],
    correctKey: 'C',
    explanation:
      'Remember simply: Direct = Goods & Production; Indirect = Office, Administration & Selling.',
    keyTakeaway: 'Factory/Purchase → Direct; Office/Admin/Selling → Indirect.',
  },
  {
    id: 's1q-34',
    num: 34,
    set: 'set2',
    sectionTag: '3.2 Direct vs. Indirect Income',
    question: 'Which of the following is an example of Indirect Income (secondary activity, not main business operations)?',
    options: [
      { key: 'A', label: 'Sale of goods by a trading shop' },
      { key: 'B', label: 'Service revenue earned by a repair agency' },
      { key: 'C', label: 'Interest received on a bank fixed deposit' },
      { key: 'D', label: 'Cash sales at the retail counter' },
    ],
    correctKey: 'C',
    explanation:
      'Interest received from bank deposits, rent received from extra space, commission received, and discount received are Indirect Incomes earned from secondary activities.',
    keyTakeaway: 'Main business sales = Direct Income; Side earnings = Indirect Income.',
  },
  {
    id: 's1q-35',
    num: 35,
    set: 'set2',
    sectionTag: '3.3 Revenue vs. Income',
    question: 'How does Revenue (Top-Line) differ from Net Income / Profit (Bottom-Line)?',
    options: [
      { key: 'A', label: 'Revenue is total money generated before deducting expenses; Profit = Total Income − Total Expenses' },
      { key: 'B', label: 'Revenue is always smaller than Net Profit' },
      { key: 'C', label: 'Net Income ignores all business expenses' },
      { key: 'D', label: 'Revenue and Profit always have the exact same rupee value' },
    ],
    correctKey: 'A',
    explanation:
      'Revenue is the Top-Line (total money earned from sales/services before expenses, e.g. ₹1,00,000), while Net Income / Profit is the Bottom-Line: Profit = Total Income − Total Expenses.',
    keyTakeaway: 'Top-Line = Revenue (before expenses); Bottom-Line = Profit (after expenses).',
  },
  {
    id: 's1q-36',
    num: 36,
    set: 'set2',
    sectionTag: '4.1 Trade Discount',
    question: 'Why do businesses generally offer a Trade Discount (TD)?',
    options: [
      { key: 'A', label: 'To encourage bulk purchases or increase sales by reducing the catalogue/list price' },
      { key: 'B', label: 'To punish customers for late payment' },
      { key: 'C', label: 'To pay interest to a bank' },
      { key: 'D', label: 'To record factory wages' },
    ],
    correctKey: 'A',
    explanation:
      'Trade Discount is a reduction in the catalogue or list price at the time of sale to encourage bulk purchases or boost sales volume.',
    keyTakeaway: 'Trade Discount = Reduction on list price for bulk/sales promotion.',
  },
  {
    id: 's1q-37',
    num: 37,
    set: 'set2',
    sectionTag: '4.1 Trade Discount',
    question: 'Goods with a List Price of ₹10,000 are sold at a 10% Trade Discount. What Final Selling Price is recorded in the books?',
    options: [
      { key: 'A', label: '₹10,000' },
      { key: 'B', label: '₹9,500' },
      { key: 'C', label: '₹9,000' },
      { key: 'D', label: '₹1,000' },
    ],
    correctKey: 'C',
    explanation:
      '10% of ₹10,000 = ₹1,000 Trade Discount. Final Selling Price = ₹10,000 − ₹1,000 = ₹9,000, which is the net amount recorded.',
    keyTakeaway: 'Subtract Trade Discount from List Price to get the net recorded amount.',
  },
  {
    id: 's1q-38',
    num: 38,
    set: 'set2',
    sectionTag: '4.1 Trade Discount',
    question: 'What is the crucial accounting rule for Trade Discount?',
    options: [
      { key: 'A', label: 'It must be recorded in a separate Trade Discount Ledger' },
      { key: 'B', label: 'It is NOT recorded separately in the books; the transaction is recorded directly at the net amount' },
      { key: 'C', label: 'It is treated as a Fixed Asset' },
      { key: 'D', label: 'It is added to the list price instead of deducted' },
    ],
    correctKey: 'B',
    explanation:
      'Trade Discount is deducted right on the invoice and is NOT recorded separately in the books of accounts—only the net amount is entered.',
    keyTakeaway: 'Never open a separate ledger for Trade Discount; record the net figure.',
  },
  {
    id: 's1q-39',
    num: 39,
    set: 'set2',
    sectionTag: '4.1 Cash Discount',
    question: 'A customer owes ₹10,000 and receives a ₹500 Cash Discount for immediate payment. Why is Cash Discount offered, and how much is paid?',
    options: [
      { key: 'A', label: 'For bulk buying; ₹10,500 paid' },
      { key: 'B', label: 'For immediate or early payment; ₹9,500 paid' },
      { key: 'C', label: 'For late payment; ₹9,500 paid' },
      { key: 'D', label: 'For returning damaged goods; ₹500 paid' },
    ],
    correctKey: 'B',
    explanation:
      'Cash Discount encourages immediate or early payment. Deducting ₹500 from ₹10,000 leaves ₹9,500 paid, and the ₹500 discount IS recorded in the books.',
    keyTakeaway: 'Cash Discount rewards early payment and IS recorded in the books.',
  },
  {
    id: 's1q-40',
    num: 40,
    set: 'set2',
    sectionTag: '4.1 Cash Discount',
    question: 'How are “Discount Allowed” and “Discount Received” treated in accounting?',
    options: [
      { key: 'A', label: 'Both are treated as Assets' },
      { key: 'B', label: 'Discount Allowed = Indirect Income; Discount Received = Expense' },
      { key: 'C', label: 'Discount Allowed = Expense; Discount Received = Indirect Income' },
      { key: 'D', label: 'Neither is recorded in the books of accounts' },
    ],
    correctKey: 'C',
    explanation:
      'Discount Allowed (given to customers) reduces money received so it is an Expense; Discount Received (given by suppliers) reduces money paid so it is Indirect Income.',
    keyTakeaway: 'Discount Allowed → Expense; Discount Received → Indirect Income.',
  },
  {
    id: 's1q-41',
    num: 41,
    set: 'set2',
    sectionTag: '4.2 Interest',
    question: 'In accounting, what does “Interest” represent?',
    options: [
      { key: 'A', label: 'The cost of borrowing money or the return earned on lending/investing money' },
      { key: 'B', label: 'A fee paid to a sales agent for closing a deal' },
      { key: 'C', label: 'The reduction in list price on bulk orders' },
      { key: 'D', label: 'The total value of unsold goods in stock' },
    ],
    correctKey: 'A',
    explanation:
      'Interest is the cost of borrowing money (e.g., interest paid on a bank loan) or the return earned on lending/investing (e.g., interest received on a fixed deposit).',
    keyTakeaway: 'Interest Paid = Expense; Interest Received = Indirect Income.',
  },
  {
    id: 's1q-42',
    num: 42,
    set: 'set2',
    sectionTag: '4.3 Commission',
    question: 'An agent sells goods worth ₹50,000 for a business and earns a 5% commission. How much commission is earned?',
    options: [
      { key: 'A', label: '₹500' },
      { key: 'B', label: '₹2,000' },
      { key: 'C', label: '₹2,500' },
      { key: 'D', label: '₹5,000' },
    ],
    correctKey: 'C',
    explanation:
      'Commission = 5% of ₹50,000 = (5 / 100) × 50,000 = ₹2,500. It is an expense for the payer and income for the receiver.',
    keyTakeaway: 'Commission is a percentage/fee paid to an agent for completing a transaction.',
  },
  {
    id: 's1q-43',
    num: 43,
    set: 'set2',
    sectionTag: '5.1 Supplier',
    question: 'Who is a “Supplier” in business accounting?',
    options: [
      { key: 'A', label: 'A person or business who buys finished goods from our shop' },
      { key: 'B', label: 'A person or business from whom our business purchases goods or services' },
      { key: 'C', label: 'An employee working in the accounts office' },
      { key: 'D', label: 'A bank where the owner keeps personal savings' },
    ],
    correctKey: 'B',
    explanation:
      'A Supplier is the person or business from whom goods or services are purchased (for example, a wholesaler supplying raw materials to a manufacturer).',
    keyTakeaway: 'Buy from → Supplier (becomes a Creditor if bought on credit).',
  },
  {
    id: 's1q-44',
    num: 44,
    set: 'set2',
    sectionTag: '5.2 Customer',
    question: 'Who is a “Customer” in business accounting?',
    options: [
      { key: 'A', label: 'A wholesaler who sells raw materials to the factory' },
      { key: 'B', label: 'A person or business who purchases goods or services from our business' },
      { key: 'C', label: 'The landlord who owns the shop building' },
      { key: 'D', label: 'The government tax department' },
    ],
    correctKey: 'B',
    explanation:
      'A Customer is a person or business who purchases goods or services from our business (such as a person buying clothes from a retail store).',
    keyTakeaway: 'Sell to → Customer (becomes a Debtor if sold on credit).',
  },
  {
    id: 's1q-45',
    num: 45,
    set: 'set2',
    sectionTag: '5.3 Service',
    question: 'Which statement is TRUE about a “Service” (such as accounting, IT, legal, consulting, or repair)?',
    options: [
      { key: 'A', label: 'Services are physical goods stacked in a warehouse' },
      { key: 'B', label: 'Services are intangible activities provided for money and CANNOT be stored as physical inventory' },
      { key: 'C', label: 'Service revenue is never recorded in accounting' },
      { key: 'D', label: 'Services are always classified as Fixed Assets' },
    ],
    correctKey: 'B',
    explanation:
      'A Service is an intangible activity performed for money (e.g., consulting, IT, repair). Unlike physical goods, services cannot be stored as physical inventory.',
    keyTakeaway: 'Goods are tangible stock; Services are intangible and cannot be stored.',
  },
  {
    id: 's1q-46',
    num: 46,
    set: 'set2',
    sectionTag: '5.4 AR vs. AP',
    question: 'Ram purchases goods worth ₹10,000 on credit from our business. What is Ram in our books?',
    options: [
      { key: 'A', label: 'Creditor (Accounts Payable)' },
      { key: 'B', label: 'Supplier' },
      { key: 'C', label: 'Debtor (Accounts Receivable)' },
      { key: 'D', label: 'Direct Expense' },
    ],
    correctKey: 'C',
    explanation:
      'Because Ram owes ₹10,000 to our business for credit goods, Ram is a Debtor and the ₹10,000 is recorded under Accounts Receivable.',
    keyTakeaway: 'Money to receive from customer = Debtor (Accounts Receivable).',
  },
  {
    id: 's1q-47',
    num: 47,
    set: 'set2',
    sectionTag: '5.4 AR vs. AP',
    question: 'Our business purchases goods worth ₹15,000 on credit from Shyam. What is Shyam in our books?',
    options: [
      { key: 'A', label: 'Debtor (Accounts Receivable)' },
      { key: 'B', label: 'Creditor (Accounts Payable)' },
      { key: 'C', label: 'Customer' },
      { key: 'D', label: 'Direct Income' },
    ],
    correctKey: 'B',
    explanation:
      'Because our business owes ₹15,000 to Shyam for goods bought on credit, Shyam is a Creditor and the amount is Accounts Payable.',
    keyTakeaway: 'Money to pay to supplier = Creditor (Accounts Payable).',
  },
  {
    id: 's1q-48',
    num: 48,
    set: 'set2',
    sectionTag: '6. Quick Revision',
    question: 'In accounting, what is “Capital”?',
    options: [
      { key: 'A', label: 'Total sales made during the year' },
      { key: 'B', label: 'Money or goods invested by the owner into the business' },
      { key: 'C', label: 'Rent paid for the shop office' },
      { key: 'D', label: 'Discount given to credit customers' },
    ],
    correctKey: 'B',
    explanation:
      'Capital represents the money or goods invested by the owner to start or grow the business (for example, starting a business with cash of ₹2,00,000).',
    keyTakeaway: 'Owner’s investment in the business = Capital.',
  },
  {
    id: 's1q-49',
    num: 49,
    set: 'set2',
    sectionTag: '6. Quick Revision',
    question: 'Which pair correctly matches the “First book of recording transactions” and the “Summary of ledger balances”?',
    options: [
      { key: 'A', label: 'Ledger and Balance Sheet' },
      { key: 'B', label: 'Balance Sheet and Profit & Loss Account' },
      { key: 'C', label: 'Trial Balance and Journal' },
      { key: 'D', label: 'Journal and Trial Balance' },
    ],
    correctKey: 'D',
    explanation:
      'The Journal is the first book where transactions are recorded date-wise, and the Trial Balance is the summary of all ledger balances.',
    keyTakeaway: 'Journal = First recording book; Trial Balance = Summary of ledger balances.',
  },
  {
    id: 's1q-50',
    num: 50,
    set: 'set2',
    sectionTag: '6. Quick Revision',
    question: 'Which financial statement shows profit or loss for the year, and which shows the financial position on a specific date?',
    options: [
      { key: 'A', label: 'Profit & Loss Account shows profit or loss; Balance Sheet shows financial position' },
      { key: 'B', label: 'Balance Sheet shows profit or loss; Journal shows financial position' },
      { key: 'C', label: 'Trial Balance shows profit or loss; Ledger shows financial position' },
      { key: 'D', label: 'Journal shows profit or loss; Trial Balance shows financial position' },
    ],
    correctKey: 'A',
    explanation:
      'The Profit & Loss Account (Income Statement) reports whether the business earned a profit or loss, while the Balance Sheet presents the overall financial position (Assets & Liabilities).',
    keyTakeaway: 'Profit & Loss = Profit/Loss; Balance Sheet = Financial Position.',
  },
];

/* ============================================================================
 * CONVERSATIONAL MARATHI-ENGLISH ("MINGLISH") DATASET — ALL 50 QUESTIONS
 * ========================================================================== */
export const SESSION_01_QUIZ_MR: Record<string, SessionOneMcqMr> = {
  's1q-01': {
    question: 'Accounting ची सर्वात अचूक definition कोणती आहे?',
    options: {
      A: 'वर्षाच्या शेवटी shop च्या profit चा अंदाजे हिशोब करणे',
      B: 'Business ची financial health monitor करण्यासाठी financial records maintain करण्याची systematic process',
      C: 'फक्त government ला भरायचा GST calculate करणे',
      D: 'वर्षातून एकदा godown मधला physical stock मोजणे',
    },
    explanation:
      'Accounting म्हणजे business ची financial health monitor करण्यासाठी चार logical stages मध्ये financial records maintain करण्याची systematic process होय.',
    keyTakeaway: 'Accounting मुळे business चे financial records systematic राहतात आणि health कळते.',
  },
  's1q-02': {
    question: 'Four Stages of Accounting चा बरोबर sequential order कोणता आहे?',
    options: {
      A: 'Classification → Recording → Reporting → Summarization',
      B: 'Recording → Summarization → Classification → Reporting',
      C: 'Recording → Classification → Summarization → Reporting',
      D: 'Reporting → Recording → Classification → Summarization',
    },
    explanation:
      'Accounting चे चार क्रमवार stages आहेत: (1) Recording (Journal), (2) Classification (Ledger), (3) Summarization (Trial Balance), आणि (4) Reporting (Financial Statements).',
    keyTakeaway: 'हा sequence लक्षात ठेवा: Journal → Ledger → Trial Balance → Financial Statements.',
  },
  's1q-03': {
    question: 'Stage 1 (Recording) मध्ये financial transactions Journal मध्ये कोणत्या order मध्ये लिहिले जातात?',
    options: {
      A: 'Customers च्या नावांच्या alphabetical order ने',
      B: 'Chronological order (date-wise order) ने',
      C: 'मोठ्या amount पासून छोट्या amount कडे',
      D: 'Owner ला जेव्हा आठवेल त्या random order ने',
    },
    explanation:
      'Recording म्हणजे प्रत्येक financial transaction घडल्याप्रमाणे chronological (date-wise) order मध्ये Journal मध्ये लिहून ठेवणे.',
    keyTakeaway: 'Journal हे recording चे पहिले book आहे आणि ते नेहमी date-wise असते.',
  },
  's1q-04': {
    question: 'कोणत्याही business साठी Recording stage का important असतो?',
    options: {
      A: 'त्यामुळे audit trail तयार होतो आणि कोणतीही financial information loss होत नाही',
      B: 'त्यामुळे ledgers बनवायची गरजच राहत नाही',
      C: 'त्यामुळे Balance Sheet ची जागा पूर्णपणे घेतली जाते',
      D: 'त्यामध्ये फक्त credit sales track होतात आणि cash expenses दुर्लक्षित केले जातात',
    },
    explanation:
      'Recording मुळे सर्व financial transactions चा complete record राहतो, audit trail तयार होतो आणि कोणतीही महत्वाची माहिती हरवत नाही.',
    keyTakeaway: 'Date-wise Journal entries मुळे accuracy टिकते आणि मजबूत audit trail तयार होतो.',
  },
  's1q-05': {
    question: 'Accounting च्या Classification stage मध्ये नक्की काय केले जाते?',
    options: {
      A: 'Final Profit & Loss Account तयार करणे',
      B: 'Supplier च्या bills वर trade discount calculate करणे',
      C: 'Total debits आणि total credits बरोबर आहेत का ते check करणे',
      D: 'एकाच प्रकारचे transactions वेगवेगळ्या Ledger Accounts मध्ये group करणे',
    },
    explanation:
      'Classification म्हणजे सारख्या प्रकारचे transactions वेगवेगळ्या Ledger Accounts मध्ये group करणे (उदा. सर्व cash entries Cash Account मध्ये).',
    keyTakeaway: 'Classification मुळे Journal entries व्यवस्थित Ledger Accounts मध्ये विभागल्या जातात.',
  },
  's1q-06': {
    question: 'Accounting चा कोणता stage structured Chart of Accounts तयार करायला मदत करतो?',
    options: {
      A: 'Classification (Ledger)',
      B: 'Recording (Journal)',
      C: 'Reporting (Balance Sheet)',
      D: 'Billing (Invoice)',
    },
    explanation:
      'Classification मुळे financial information योग्य categories मध्ये organize होते, structured Chart of Accounts तयार होतो आणि प्रत्येक account track करणे सोपे जाते.',
    keyTakeaway: 'Tally Prime मध्ये clean Chart of Accounts चा पाया Ledger Classification असतो.',
  },
  's1q-07': {
    question: 'एका business ने ₹10,000 office rent pay केले. Classification मध्ये हे transaction कोणत्या expense ledger मध्ये जाईल?',
    options: {
      A: 'Furniture Account',
      B: 'Capital Account',
      C: 'Rent Expense Account',
      D: 'Sales Account',
    },
    explanation:
      'Rent pay केल्यावर ते Rent Expense Account मध्ये जाते—जसे furniture घेतल्यावर Furniture Account आणि cash साठी Cash Account असते.',
    keyTakeaway: 'प्रत्येक खर्चाच्या category साठी स्वतंत्र Ledger Account ठेवले जाते.',
  },
  's1q-08': {
    question: 'Stage 3 (Summarization) मध्ये Total Debits = Total Credits हे mathematical accuracy check करण्यासाठी कोणते statement बनवतात?',
    options: {
      A: 'Cash Memo',
      B: 'Trial Balance',
      C: 'Purchase Order',
      D: 'Delivery Challan',
    },
    explanation:
      'Summarization मध्ये सर्व Ledger Accounts चे balances एकत्र करून Trial Balance तयार केला जातो, ज्यामुळे Total Debit = Total Credit हे check होते आणि errors लवकर सापडतात.',
    keyTakeaway: 'Trial Balance सर्व ledger balances ची summary देतो आणि accuracy check करतो.',
  },
  's1q-09': {
    question: 'एका business ने ₹2,00,000 cash ने सुरुवात केली, ₹25,000 चे furniture cash मध्ये घेतले आणि ₹10,000 office rent cash ने दिले. Trial Balance मध्ये Cash Balance किती दिसेल?',
    options: {
      A: '₹1,75,000',
      B: '₹1,90,000',
      C: '₹1,65,000',
      D: '₹2,35,000',
    },
    explanation:
      'सुरुवातीची Cash ₹2,00,000 − Furniture ₹25,000 − Office Rent ₹10,000 = ₹1,65,000 closing Cash Balance राहतो.',
    keyTakeaway: 'Cash Balance = आलेली Total Cash वजा दिलेली Total Cash.',
  },
  's1q-10': {
    question: 'Stage 4 (Reporting) मध्ये एखाद्या ठराविक date ला business ची financial position कोणते statement दाखवते?',
    options: {
      A: 'Balance Sheet',
      B: 'Journal Register',
      C: 'Purchase Book',
      D: 'Petty Cash Book',
    },
    explanation:
      'Balance Sheet ठराविक date ला business ची financial position (Assets & Liabilities) दाखवते, तर Income Statement (Profit & Loss Account) profit किंवा loss दाखवते.',
    keyTakeaway: 'Profit & Loss = कामगिरी (Profit/Loss); Balance Sheet = ठराविक तारखेची स्थिती.',
  },
  's1q-11': {
    question: 'Business मधली एखादी activity Financial Transaction कधी मानली जाते?',
    options: {
      A: 'जेव्हा owner staff सोबत फक्त plan discuss करतो',
      B: 'जेव्हा त्यामध्ये पैशात (monetary terms) मोजता येणारी देवाण-घेवाण होते आणि financial position बदलते',
      C: 'फक्त जेव्हा हातात physical cash notes दिल्या जातात',
      D: 'फक्त जेव्हा bank loan approve होते',
    },
    explanation:
      'Financial Transaction म्हणजे goods, services किंवा पैशाची अशी देवाण-घेवाण जी पैशात मोजता येते आणि ज्यामुळे business च्या financial position वर परिणाम होतो.',
    keyTakeaway: 'जी गोष्ट पैशात मोजता येत नाही, ती accounting मध्ये record होत नाही.',
  },
  's1q-12': {
    question: '“Goods purchased for cash ₹5,000.” हे कोणत्या प्रकारचे transaction आहे?',
    options: {
      A: 'Credit Transaction',
      B: 'Non-financial Event',
      C: 'Cash Transaction',
      D: 'Trade Discount Adjustment',
    },
    explanation:
      'इथे ₹5,000 चे payment लगेचच (immediately) केले आहे, त्यामुळे हे Cash Transaction आहे.',
    keyTakeaway: 'लगेच payment किंवा receipt झाले = Cash Transaction.',
  },
  's1q-13': {
    question: '“Goods sold to Ram on credit ₹10,000.” हे Credit Transaction का आहे?',
    options: {
      A: 'Goods आज दिले आहेत, आणि payment भविष्यात (future date ला) होणार आहे',
      B: 'Ram ने ₹10,000 लगेच cash मध्ये दिले आहेत',
      C: 'दोघांमध्ये कोणतेही goods exchange झाले नाहीत',
      D: 'हे Journal मध्ये record करायची गरज नाही',
    },
    explanation:
      'Credit Transaction मध्ये goods किंवा services आज दिले जातात, पण त्यांचे पैसे भविष्यातील तारखेला settle केले जातात.',
    keyTakeaway: 'Credit transactions मधून Debtors (येणे) किंवा Creditors (देणे) तयार होतात.',
  },
  's1q-14': {
    question: 'Accounting मध्ये “Goods” (Inventory) म्हणजे नक्की काय?',
    options: {
      A: 'Shop मधले सर्व office furniture आणि computers',
      B: 'Resale करण्यासाठी किंवा production process मध्ये वापरण्यासाठी business ने buy केलेले products',
      C: 'दर महिन्याला भरायचे electricity आणि rent',
      D: 'Business owner च्या personal वस्तू',
    },
    explanation:
      'Goods (Inventory) म्हणजे असे products जे business ने परत विकण्यासाठी (resale) किंवा production साठी purchase केलेले असतात.',
    keyTakeaway: 'Resale किंवा production हा उद्देश असेल तर ती वस्तू “Goods” मानली जाते.',
  },
  's1q-15': {
    question: 'Goods (Inventory) चे तीन प्रकार बरोबर दाखवणारा option कोणता?',
    options: {
      A: 'Cash, Bank, आणि Capital',
      B: 'Direct, Indirect, आणि Net Goods',
      C: 'Raw Materials, Semi-Finished Goods, आणि Finished Goods',
      D: 'Debtors, Creditors, आणि Suppliers',
    },
    explanation:
      'Inventory तीन stages मध्ये असते: Raw Materials (कच्चा माल), Semi-Finished Goods (अर्धवट तयार माल), आणि Finished Goods (विक्रीसाठी तयार माल).',
    keyTakeaway: 'Stock flow: Raw Materials → Semi-Finished → Finished Goods.',
  },
  's1q-16': {
    question: 'एका furniture manufacturer ने tables आणि chairs बनवण्यासाठी wood purchase केले. या wood चे classification काय होईल?',
    options: {
      A: 'Fixed Asset',
      B: 'Finished Goods',
      C: 'Indirect Expense',
      D: 'Raw Material',
    },
    explanation:
      'Furniture बनवण्यासाठी लागणारे basic material म्हणजे wood आहे, त्यामुळे त्याला Raw Material म्हणतात.',
    keyTakeaway: 'Products तयार करण्यासाठी लागणारा कच्चा माल म्हणजे Raw Material.',
  },
  's1q-17': {
    question: 'Factory मध्ये अर्धवट तयार झालेले (partially manufactured) आणि अजून पूर्ण न झालेले products काय म्हणून ओळखले जातात?',
    options: {
      A: 'Finished Goods',
      B: 'Semi-Finished Goods',
      C: 'Fixed Assets',
      D: 'Services',
    },
    explanation:
      'जे products production मध्ये अर्धवट तयार झाले आहेत पण अजून विक्रीसाठी पूर्ण तयार नाहीत, त्यांना Semi-Finished Goods म्हणतात.',
    keyTakeaway: 'अर्धवट तयार असलेला stock = Semi-Finished Goods.',
  },
  's1q-18': {
    question: 'एका cloth merchant ने customers ला resale करण्यासाठी cloth purchase केले. या cloth चे classification काय असेल?',
    options: {
      A: 'Goods',
      B: 'Fixed Asset',
      C: 'Indirect Income',
      D: 'Liability',
    },
    explanation:
      'Cloth merchant ने हे cloth परत विकण्यासाठी (resale) घेतले आहे, त्यामुळे ते Goods म्हणून classify होते.',
    keyTakeaway: 'Resale साठी घेतलेली कोणतीही वस्तू Goods असते.',
  },
  's1q-19': {
    question: 'एका grocery shop ने billing आणि office use साठी computer purchase केला. हा computer कसा classify होईल?',
    options: {
      A: 'Goods (Inventory)',
      B: 'Raw Material',
      C: 'Fixed Asset',
      D: 'Trade Discount',
    },
    explanation:
      'Grocery shop तो computer विकणार नाही तर स्वतःच्या office use साठी वापरणार आहे, त्यामुळे तो Fixed Asset मानला जातो.',
    keyTakeaway: 'Business च्या वापरासाठी (resale साठी नाही) घेतलेली वस्तू = Asset.',
  },
  's1q-20': {
    question: 'Goods आणि Fixed Assets मधला फरक ओळखण्याचा main rule कोणता?',
    options: {
      A: 'महाग वस्तू नेहमी Goods असतात आणि स्वस्त वस्तू Assets असतात',
      B: 'Resale साठी घेतलेली वस्तू Goods असते; business च्या वापरासाठी घेतलेली वस्तू Asset असते',
      C: 'Cash ने घेतलेले Goods आणि credit ने घेतलेले Assets',
      D: 'Accounting मध्ये Goods आणि Assets मध्ये काहीच फरक नाही',
    },
    explanation:
      'वस्तू कोणत्या उद्देशाने घेतली यावरून classification ठरते: resale साठी = Goods, आणि business use साठी = Asset.',
    keyTakeaway: 'नेहमी विचारा: “ही वस्तू विकायची आहे (Goods) की वापरायची आहे (Asset)?”',
  },
  's1q-21': {
    question: 'Accounting मध्ये “Purchase” या शब्दाचा नक्की अर्थ काय होतो?',
    options: {
      A: 'दर महिन्याला staff salary pay करणे',
      B: 'Business साठी—प्रामुख्याने resale किंवा production साठी—goods buy करणे',
      C: 'Bank fixed deposit वरून interest मिळणे',
      D: 'Bank account मध्ये cash deposit करणे',
    },
    explanation:
      'Purchase म्हणजे resale किंवा production साठी goods buy करणे (उदा. एका trader ने ₹20,000 चे goods purchase केले).',
    keyTakeaway: 'Goods विकत घेतल्यावरच Purchase वापरतात—office furniture सारख्या Assets साठी नाही.',
  },
  's1q-22': {
    question: 'एका trader ने customers ला ₹30,000 चे goods विकले. या activity ला कोणता accounting term वापरतात?',
    options: {
      A: 'Purchase',
      B: 'Direct Expense',
      C: 'Sales',
      D: 'Accounts Payable',
    },
    explanation:
      'पैशांच्या बदल्यात customers ला goods sell करणे किंवा services provide करणे याला Sales म्हणतात.',
    keyTakeaway: 'Sales ही business ची मुख्य revenue मिळवून देणारी activity असते.',
  },
  's1q-23': {
    question: 'Business Turnover काढण्याचा बरोबर formula कोणता आहे?',
    options: {
      A: 'Turnover = Cash Sales − Credit Sales',
      B: 'Turnover = Cash Sales + Credit Sales',
      C: 'Turnover = Total Purchases + Expenses',
      D: 'Turnover = Assets − Liabilities',
    },
    explanation:
      'Turnover म्हणजे एका ठराविक period मध्ये झालेला एकूण sales: Turnover = Cash Sales + Credit Sales.',
    keyTakeaway: 'Turnover मध्ये Cash Sales आणि Credit Sales दोन्ही add केले जातात.',
  },
  's1q-24': {
    question: 'एका महिन्यात एका shop चे Cash Sales ₹50,000 आणि Credit Sales ₹30,000 झाले. तर Total Turnover किती?',
    options: {
      A: '₹20,000',
      B: '₹50,000',
      C: '₹30,000',
      D: '₹80,000',
    },
    explanation:
      'Total Turnover = Cash Sales (₹50,000) + Credit Sales (₹30,000) = ₹80,000.',
    keyTakeaway: 'Cash Sales आणि Credit Sales यांची बेरीज म्हणजे Total Turnover.',
  },
  's1q-25': {
    question: 'एका business ने स्वतःचे जुने office computer आणि जुने furniture ₹15,000 ला विकले. हे पैसे normal business Turnover मध्ये add होतील का?',
    options: {
      A: 'हो, कोणतेही पैसे आले की ते Turnover मध्ये येतात',
      B: 'नाही, जुने fixed assets विकून आलेले पैसे normal business Turnover मध्ये include होत नाहीत; ते वेगळे treat केले जातात',
      C: 'हो, पण फक्त credit वर विकले असतील तरच',
      D: 'हो, जर discount देऊन विकले असतील तर',
    },
    explanation:
      'जुने fixed assets (office furniture किंवा computers) sell करून आलेले पैसे regular sales नसतात, त्यामुळे ते normal business turnover मध्ये धरले जात नाहीत.',
    keyTakeaway: 'Turnover मध्ये फक्त regular goods/services चे sales येतात—जुने fixed assets नाहीत.',
  },
  's1q-26': {
    question: 'Direct Income आणि Direct Expenses (core trading/production) वरून कोणता profit काढला जातो?',
    options: {
      A: 'Gross Profit',
      B: 'फक्त Net Loss',
      C: 'Capital Balance',
      D: 'Trade Discount',
    },
    explanation:
      'Direct आणि Indirect वेगळे ठेवल्यामुळे आधी core business मधून होणारा Gross Profit कळतो आणि नंतर Net Profit काढता येतो.',
    keyTakeaway: 'Gross Profit म्हणजे मुख्य खरेदी/उत्पादन आणि विक्रीतून मिळणारा profit.',
  },
  's1q-27': {
    question: 'Financial reporting मध्ये “Net Profit” म्हणजे काय?',
    options: {
      A: 'कोणताही खर्च वजा न करता आलेला total sales',
      B: 'सर्व expenses (direct आणि indirect दोन्ही) वजा केल्यानंतर उरणारा final profit',
      C: 'दिवसाच्या शेवटी cash drawer मध्ये शिल्लक असलेली cash',
      D: 'Customers कडून येणे असलेली total रक्कम',
    },
    explanation:
      'Net Profit म्हणजे total income मधून सर्व direct आणि indirect expenses वजा केल्यानंतर उरणारा business चा खरा final profit.',
    keyTakeaway: 'Net Profit = सर्व business expenses वजा करून उरलेला final profit.',
  },
  's1q-28': {
    question: 'Direct Expenses हे खालीलपैकी कोणत्या गोष्टीशी directly connected असतात?',
    options: {
      A: 'Office administration आणि newspaper advertising',
      B: 'Goods चे purchase, manufacturing, किंवा production',
      C: 'Owner चे घरगुती personal expenses',
      D: 'Bank fixed deposit चे interest',
    },
    explanation:
      'Direct Expenses हे goods खरेदी करणे, तयार करणे (manufacturing/production) याच्याशी थेट जोडलेले असतात—त्याशिवाय goods विक्रीसाठी तयार होऊ शकत नाहीत.',
    keyTakeaway: 'Direct Expenses = Goods खरेदी किंवा तयार करण्यासाठी लागणारे खर्च.',
  },
  's1q-29': {
    question: 'खालीलपैकी कोणते Direct Expense चे उदाहरण आहे?',
    options: {
      A: 'Office rent',
      B: 'Advertising expense',
      C: 'Factory workers ला दिलेले Wages',
      D: 'Telephone आणि internet charges',
    },
    explanation:
      'Factory workers चे wages (तसेच raw materials purchase, carriage inward, factory power & fuel) हे थेट production शी जोडलेले Direct Expenses आहेत.',
    keyTakeaway: 'Factory wages = Direct Expense; Office salaries = Indirect Expense.',
  },
  's1q-30': {
    question: '“Carriage Inward” म्हणजे काय आणि त्याचे classification काय होते?',
    options: {
      A: 'Purchase वर दिलेले freight (भाडे) — हे Direct Expense आहे',
      B: 'Office stationery चा खर्च — हे Indirect Expense आहे',
      C: 'Supplier कडून मिळालेला discount — हे Indirect Income आहे',
      D: 'Supplier ला देणे असलेले पैसे — हे Accounts Payable आहे',
    },
    explanation:
      'Carriage Inward म्हणजे खरेदी केलेले goods दुकानात किंवा factory पर्यंत आणण्यासाठी दिलेले भाडे (freight on purchases), जे Direct Expense असते.',
    keyTakeaway: 'Carriage Inward (purchase वरचे भाडे) नेहमी Direct Expense असते.',
  },
  's1q-31': {
    question: 'Indirect Expenses कोणत्या कामासाठी होतात?',
    options: {
      A: 'Factory machines साठी raw materials घेण्यासाठी',
      B: 'रोजचा business चालवणे, office administration, आणि selling activities साठी',
      C: 'जमीन (land) सारखे fixed assets घेण्यासाठी',
      D: 'Owner चे initial capital invest करण्यासाठी',
    },
    explanation:
      'Indirect Expenses हे रोजचे business operations, office administration आणि marketing/selling साठी येतात—ते थेट production शी जोडलेले नसतात.',
    keyTakeaway: 'Indirect Expenses मुळे office चालते आणि products ची विक्री होते.',
  },
  's1q-32': {
    question: 'खालीलपैकी कोणत्या group मध्ये फक्त Indirect Expenses आहेत?',
    options: {
      A: 'Purchase of raw materials, Carriage inward, Factory power & fuel',
      B: 'Office rent, Staff salaries, Advertising, Printing & stationery',
      C: 'Factory wages, Manufacturing expenses, Telephone charges',
      D: 'Sales of goods, Commission received, Interest received',
    },
    explanation:
      'Office rent, staff salaries, advertising, telephone/internet charges आणि printing & stationery हे सर्व Indirect Expenses आहेत.',
    keyTakeaway: 'Office, admin आणि selling चे सर्व खर्च Indirect Expenses मध्ये येतात.',
  },
  's1q-33': {
    question: 'सोपा rule पूर्ण करा: “Direct Expenses _____ शी related असतात, तर Indirect Expenses _____ शी related असतात.”',
    options: {
      A: 'Office & selling; Goods & production',
      B: 'Credit sales; Cash sales',
      C: 'Goods आणि production; Office, administration आणि selling',
      D: 'Assets; Liabilities',
    },
    explanation:
      'लक्षात ठेवायला अगदी सोपे: Direct = Goods & Production; Indirect = Office, Administration & Selling.',
    keyTakeaway: 'Factory/Purchase → Direct; Office/Admin/Selling → Indirect.',
  },
  's1q-34': {
    question: 'खालीलपैकी कोणते Indirect Income (मुख्य business सोडून secondary activity मधून मिळणारे उत्पन्न) चे उदाहरण आहे?',
    options: {
      A: 'Trading shop मधून झालेले Sale of goods',
      B: 'Repair agency ने कमावलेले Service revenue',
      C: 'Bank fixed deposit वर मिळालेले Interest received',
      D: 'Retail counter वर झालेले Cash sales',
    },
    explanation:
      'Bank deposits वर मिळालेले interest, rent received, commission received आणि discount received हे secondary activities मधून येणारे Indirect Income आहे.',
    keyTakeaway: 'मुख्य business sales = Direct Income; इतर side उत्पन्न = Indirect Income.',
  },
  's1q-35': {
    question: 'Revenue (Top-Line) आणि Net Income / Profit (Bottom-Line) मध्ये काय फरक आहे?',
    options: {
      A: 'Revenue म्हणजे खर्च वजा करण्याआधी आलेले एकूण पैसे; Profit = Total Income − Total Expenses',
      B: 'Revenue नेहमी Net Profit पेक्षा कमी असते',
      C: 'Net Income काढताना business expenses दुर्लक्षित केले जातात',
      D: 'Revenue आणि Profit ची रक्कम नेहमी सारखीच असते',
    },
    explanation:
      'Revenue ही Top-Line असते (खर्च वजा करण्याआधी sales मधून आलेले एकूण पैसे, उदा. ₹1,00,000), तर Profit/Net Income ही Bottom-Line असते: Profit = Total Income − Total Expenses.',
    keyTakeaway: 'Top-Line = Revenue (खर्चाआधी); Bottom-Line = Profit (खर्चानंतर).',
  },
  's1q-36': {
    question: 'Businesses सहसा Trade Discount (TD) का देतात?',
    options: {
      A: 'Catalogue/list price कमी करून bulk purchases प्रोत्साहित करण्यासाठी किंवा sales वाढवण्यासाठी',
      B: 'उशिरा payment करणाऱ्या customers ला दंड करण्यासाठी',
      C: 'Bank ला interest भरण्यासाठी',
      D: 'Factory wages record करण्यासाठी',
    },
    explanation:
      'Trade Discount म्हणजे विक्रीच्या वेळी list price मध्ये दिलेली सवलत, ज्यामुळे customers जास्त quantity (bulk) घेतात आणि sales वाढते.',
    keyTakeaway: 'Trade Discount = Bulk buying किंवा sales वाढवण्यासाठी list price वरची सवलत.',
  },
  's1q-37': {
    question: '₹10,000 List Price चे goods 10% Trade Discount ने विकले. Books मध्ये Final Selling Price किती record होईल?',
    options: {
      A: '₹10,000',
      B: '₹9,500',
      C: '₹9,000',
      D: '₹1,000',
    },
    explanation:
      '₹10,000 चे 10% = ₹1,000 Trade Discount. Final Selling Price = ₹10,000 − ₹1,000 = ₹9,000, आणि हीच net amount record होते.',
    keyTakeaway: 'List Price मधून Trade Discount वजा करून आलेली net रक्कम record करा.',
  },
  's1q-38': {
    question: 'Trade Discount साठी accounting चा सर्वात महत्वाचा rule कोणता?',
    options: {
      A: 'त्यासाठी वेगळे Trade Discount Ledger उघडणे बंधनकारक आहे',
      B: 'हे books मध्ये वेगळे record केले जात नाही; transaction थेट net amount ने record होते',
      C: 'याला Fixed Asset मानले जाते',
      D: 'हे list price मध्ये वजा न करता add केले जाते',
    },
    explanation:
      'Trade Discount थेट bill वर वजा केले जाते आणि books of accounts मध्ये वेगळे record होत नाही—फक्त net amount ची entry केली जाते.',
    keyTakeaway: 'Trade Discount चे स्वतंत्र ledger कधीच बनत नाही; थेट net amount लिहा.',
  },
  's1q-39': {
    question: 'एका customer कडे ₹10,000 येणे आहे आणि लगेच payment केल्याबद्दल त्याला ₹500 Cash Discount मिळाले. Cash Discount का देतात आणि किती रुपये pay होतील?',
    options: {
      A: 'Bulk buying साठी; ₹10,500 pay होतील',
      B: 'Immediate किंवा early payment साठी; ₹9,500 pay होतील',
      C: 'Late payment साठी; ₹9,500 pay होतील',
      D: 'Damaged goods परत केल्याबद्दल; ₹500 pay होतील',
    },
    explanation:
      'लगेच किंवा वेळेआधी payment मिळावे म्हणून Cash Discount देतात. ₹10,000 मधून ₹500 वजा करून ₹9,500 pay होतात आणि ₹500 books मध्ये record होतात.',
    keyTakeaway: 'Cash Discount लवकर payment साठी देतात आणि ते books मध्ये record केले जाते.',
  },
  's1q-40': {
    question: 'Accounting मध्ये “Discount Allowed” आणि “Discount Received” ची treatment कशी असते?',
    options: {
      A: 'दोन्ही Assets मानले जातात',
      B: 'Discount Allowed = Indirect Income; Discount Received = Expense',
      C: 'Discount Allowed = Expense; Discount Received = Indirect Income',
      D: 'दोन्ही books of accounts मध्ये record होत नाहीत',
    },
    explanation:
      'Discount Allowed (customers ला दिलेला) आपल्यासाठी Expense असतो, तर Discount Received (suppliers कडून मिळालेला) आपल्यासाठी Indirect Income असते.',
    keyTakeaway: 'Discount Allowed → Expense; Discount Received → Indirect Income.',
  },
  's1q-41': {
    question: 'Accounting मध्ये “Interest” म्हणजे काय?',
    options: {
      A: 'पैसे borrow करण्याचा खर्च किंवा पैसे lend/invest केल्यावर मिळणारा return',
      B: 'Deal पूर्ण केल्याबद्दल sales agent ला दिलेली fee',
      C: 'Bulk orders वर list price मध्ये दिलेली सवलत',
      D: 'दुकानात न विकलेल्या goods ची एकूण किंमत',
    },
    explanation:
      'Interest म्हणजे कर्ज घेतल्यावर द्यावा लागणारा खर्च (उदा. bank loan interest) किंवा पैसे गुंतवल्यावर मिळणारा परतावा (उदा. FD interest).',
    keyTakeaway: 'Interest Paid = Expense; Interest Received = Indirect Income.',
  },
  's1q-42': {
    question: 'एका agent ने business साठी ₹50,000 चे goods sell केले आणि त्याला 5% commission मिळते. तर त्याला किती commission मिळेल?',
    options: {
      A: '₹500',
      B: '₹2,000',
      C: '₹2,500',
      D: '₹5,000',
    },
    explanation:
      'Commission = ₹50,000 चे 5% = (5 / 100) × 50,000 = ₹2,500. देणाऱ्यासाठी हे Expense आणि घेणाऱ्यासाठी Income असते.',
    keyTakeaway: 'Transaction पूर्ण करून दिल्याबद्दल agent ला दिलेला percentage/fee म्हणजे Commission.',
  },
  's1q-43': {
    question: 'Business accounting मध्ये “Supplier” म्हणजे कोण?',
    options: {
      A: 'जो आपल्या shop मधून finished goods विकत घेतो',
      B: 'अशी व्यक्ती किंवा business ज्याच्याकडून आपण goods किंवा services purchase करतो',
      C: 'Accounts office मध्ये काम करणारा employee',
      D: 'जिथे owner स्वतःची personal savings ठेवतो ती bank',
    },
    explanation:
      'ज्याच्याकडून business goods किंवा services purchase करतो त्याला Supplier म्हणतात (उदा. manufacturer ला raw materials देणारा wholesaler).',
    keyTakeaway: 'ज्याच्याकडून buy करतो → Supplier (credit वर घेतल्यास Creditor).',
  },
  's1q-44': {
    question: 'Business accounting मध्ये “Customer” म्हणजे कोण?',
    options: {
      A: 'Factory ला raw materials देणारा wholesaler',
      B: 'अशी व्यक्ती किंवा business जी आपल्याकडून goods किंवा services purchase करते',
      C: 'Shop च्या जागेचा मालक (landlord)',
      D: 'Government चा tax department',
    },
    explanation:
      'जी व्यक्ती किंवा business आपल्याकडून goods किंवा services विकत घेते तिला Customer म्हणतात (उदा. retail store मधून कपडे घेणारा ग्राहक).',
    keyTakeaway: 'ज्याला sell करतो → Customer (credit वर विकल्यास Debtor).',
  },
  's1q-45': {
    question: '“Service” (उदा. accounting, IT, legal, consulting, repair) बद्दल खालीलपैकी कोणते विधान बरोबर आहे?',
    options: {
      A: 'Services म्हणजे godown मध्ये ठेवता येणारे physical goods असतात',
      B: 'Services या पैशांच्या बदल्यात दिलेल्या intangible activities आहेत आणि त्या physical inventory म्हणून store करता येत नाहीत',
      C: 'Service revenue कधीही accounting मध्ये record होत नाही',
      D: 'Services नेहमी Fixed Assets मानल्या जातात',
    },
    explanation:
      'Service ही पैशांच्या बदल्यात दिली जाणारी intangible activity आहे (उदा. consulting, IT, repair). Physical goods प्रमाणे services inventory म्हणून store करता येत नाहीत.',
    keyTakeaway: 'Goods दिसतात व store होतात; Services intangible असतात आणि store होत नाहीत.',
  },
  's1q-46': {
    question: 'Ram ने आपल्या business कडून ₹10,000 चे goods credit वर purchase केले. आपल्या books मध्ये Ram कोण आहे?',
    options: {
      A: 'Creditor (Accounts Payable)',
      B: 'Supplier',
      C: 'Debtor (Accounts Receivable)',
      D: 'Direct Expense',
    },
    explanation:
      'Ram कडून आपल्याला ₹10,000 येणे बाकी आहेत, त्यामुळे Ram हा Debtor आहे आणि ही रक्कम Accounts Receivable मध्ये येते.',
    keyTakeaway: 'Customer कडून पैसे येणे बाकी = Debtor (Accounts Receivable).',
  },
  's1q-47': {
    question: 'आपल्या business ने Shyam कडून ₹15,000 चे goods credit वर purchase केले. आपल्या books मध्ये Shyam कोण आहे?',
    options: {
      A: 'Debtor (Accounts Receivable)',
      B: 'Creditor (Accounts Payable)',
      C: 'Customer',
      D: 'Direct Income',
    },
    explanation:
      'आपल्या business ला Shyam ला ₹15,000 देणे बाकी आहे, त्यामुळे Shyam हा Creditor आहे आणि ही रक्कम Accounts Payable मध्ये येते.',
    keyTakeaway: 'Supplier ला पैसे देणे बाकी = Creditor (Accounts Payable).',
  },
  's1q-48': {
    question: 'Accounting मध्ये “Capital” म्हणजे काय?',
    options: {
      A: 'वर्षभरात झालेला total sales',
      B: 'Owner ने business मध्ये invest केलेले पैसे किंवा goods',
      C: 'Shop office साठी भरलेले rent',
      D: 'Credit customers ला दिलेला discount',
    },
    explanation:
      'Business सुरू करण्यासाठी किंवा वाढवण्यासाठी owner ने टाकलेले पैसे किंवा goods म्हणजे Capital (उदा. ₹2,00,000 cash ने business start करणे).',
    keyTakeaway: 'Owner ची business मधील investment = Capital.',
  },
  's1q-49': {
    question: '“First book of recording transactions” आणि “Summary of ledger balances” यांची बरोबर जोडी कोणती?',
    options: {
      A: 'Ledger आणि Balance Sheet',
      B: 'Balance Sheet आणि Profit & Loss Account',
      C: 'Trial Balance आणि Journal',
      D: 'Journal आणि Trial Balance',
    },
    explanation:
      'Journal हे transactions date-wise record करण्याचे पहिले book आहे, आणि Trial Balance म्हणजे सर्व ledger balances ची summary असते.',
    keyTakeaway: 'Journal = पहिले recording book; Trial Balance = Ledger balances ची summary.',
  },
  's1q-50': {
    question: 'कोणते financial statement वर्षाचा profit किंवा loss दाखवते, आणि कोणते ठराविक तारखेची financial position दाखवते?',
    options: {
      A: 'Profit & Loss Account profit/loss दाखवते; Balance Sheet financial position दाखवते',
      B: 'Balance Sheet profit/loss दाखवते; Journal financial position दाखवते',
      C: 'Trial Balance profit/loss दाखवते; Ledger financial position दाखवते',
      D: 'Journal profit/loss दाखवते; Trial Balance financial position दाखवते',
    },
    explanation:
      'Profit & Loss Account (Income Statement) business ला profit झाला की loss ते दाखवते, तर Balance Sheet एकूण financial position (Assets & Liabilities) दाखवते.',
    keyTakeaway: 'Profit & Loss = Profit/Loss; Balance Sheet = Financial Position.',
  },
};
