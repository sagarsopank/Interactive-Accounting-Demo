export interface StageDetail {
  code: string;
  heading: string;
  definition: string;
  whyTitle: string;
  whyImportant: string[];
  examplesTitle: string;
  examples: string[];
}

export interface SessionOneDeckData {
  subtitle: string;
  /* Section 1: What is Accounting? */
  section1: {
    heading: string;
    definition: string;
    stagesIntro: string;
    stagesHeading: string;
    stages: {
      num: string;
      name: string;
      tool: string;
    }[];
    recording: StageDetail;
    classification: StageDetail;
    summarization: StageDetail;
    reporting: StageDetail;
  };
  /* Section 2: Transactions & Inventory */
  section2: {
    heading: string;
    financialTransaction: {
      heading: string;
      definition: string;
      examples: string[];
    };
    cashVsCredit: {
      heading: string;
      cashTitle: string;
      cashDesc: string;
      cashExample: string;
      creditTitle: string;
      creditDesc: string;
      creditExample: string;
    };
    goods: {
      heading: string;
      definition: string;
      typesHeading: string;
      types: {
        name: string;
        desc: string;
        example?: string;
      }[];
      distinctionHeading: string;
      distinctionIntro: string;
      distinctionTable: {
        transaction: string;
        classification: string;
      }[];
      importantPoint: string;
    };
    purchaseVsSales: {
      heading: string;
      purchaseTitle: string;
      purchaseDesc: string;
      purchaseExample: string;
      salesTitle: string;
      salesDesc: string;
      salesExample: string;
    };
    turnover: {
      heading: string;
      definition: string;
      formula: string;
      exampleRows: {
        label: string;
        value: string;
      }[];
      importantPoint: string;
      importantNote: string;
    };
  };
  /* Section 3: Financial Performance: Income vs. Expense */
  section3: {
    heading: string;
    intro: string;
    profitDistinctions: {
      term: string;
      desc: string;
    }[];
    expenses: {
      heading: string;
      directTitle: string;
      directDesc: string;
      directSubNote: string;
      directExamples: string[];
      indirectTitle: string;
      indirectDesc: string;
      indirectExamples: string[];
      memoryHeading: string;
      memoryDirect: string;
      memoryIndirect: string;
    };
    incomes: {
      heading: string;
      directTitle: string;
      directDesc: string;
      directExamples: string[];
      indirectTitle: string;
      indirectDesc: string;
      indirectExamples: string[];
    };
    revenueVsIncome: {
      heading: string;
      revenueTitle: string;
      revenueDesc: string;
      revenueExample: string;
      incomeTitle: string;
      incomeDesc: string;
      formulaLabel: string;
      formula: string;
    };
  };
  /* Section 4: Transactional Adjustments */
  section4: {
    heading: string;
    intro: string;
    discounts: {
      heading: string;
      tradeTitle: string;
      tradeDesc: string;
      tradeSubDesc: string;
      tradeCalc: { label: string; value: string }[];
      tradeImportant: string;
      cashTitle: string;
      cashDesc: string;
      cashCalc: { label: string; value: string }[];
      treatmentHeading: string;
      treatmentTable: {
        type: string;
        meaning: string;
        treatment: string;
      }[];
    };
    interest: {
      heading: string;
      definition: string;
      examples: string[];
    };
    commission: {
      heading: string;
      definition: string;
      subNote: string;
      exampleRows: { label: string; value: string }[];
      footerNote: string;
    };
  };
  /* Section 5: Entity Stakeholders */
  section5: {
    heading: string;
    intro: string;
    supplier: {
      heading: string;
      definition: string;
      example: string;
    };
    customer: {
      heading: string;
      definition: string;
      example: string;
    };
    service: {
      heading: string;
      definition: string;
      subNote: string;
      examples: string[];
      importantPoint: string;
    };
    arAp: {
      heading: string;
      rows: {
        term: string;
        meaning: string;
        example: string;
      }[];
    };
  };
  /* Section 6: Quick Revision 20/80 */
  section6: {
    heading: string;
    intro: string;
    terms: {
      term: string;
      meaning: string;
    }[];
  };
}

/* ============================================================================
 * ENGLISH DATASET (Exact Curriculum Content)
 * ========================================================================== */
export const SESSION_01_DECK_EN: SessionOneDeckData = {
  subtitle: 'Accounting Cycle, Transactions, Inventory, Income vs. Expense, Adjustments & Core Terms',
  section1: {
    heading: '1. What is Accounting?',
    definition:
      'Accounting is the systematic process of maintaining financial records to monitor the financial health of a business.',
    stagesIntro: 'It is a logical process consisting of four sequential stages:',
    stagesHeading: 'The Four Stages of Accounting',
    stages: [
      { num: '01', name: 'Recording', tool: 'Journal — Record transactions' },
      { num: '02', name: 'Classification', tool: 'Ledger — Group similar transactions' },
      { num: '03', name: 'Summarization', tool: 'Trial Balance — Summarize balances' },
      { num: '04', name: 'Reporting', tool: 'Financial Statements — Present results' },
    ],
    recording: {
      code: '1.1',
      heading: '1.1 Recording',
      definition:
        'Recording means writing every financial transaction in the Journal in chronological order (date-wise order).',
      whyTitle: 'Why is it important?',
      whyImportant: [
        'Maintains a complete record of financial transactions.',
        'Creates an audit trail.',
        'Ensures that no financial information is lost.',
      ],
      examplesTitle: 'Examples of Transactions',
      examples: [
        'Started a business with cash of ₹2,00,000.',
        'Purchased furniture for cash of ₹25,000.',
        'Paid office rent of ₹10,000.',
      ],
    },
    classification: {
      code: '1.2',
      heading: '1.2 Classification',
      definition:
        'Classification means grouping similar types of transactions into separate Ledger Accounts.',
      whyTitle: 'Why is it important?',
      whyImportant: [
        'Organizes financial information into proper categories.',
        'Helps create a structured Chart of Accounts.',
        'Makes it easier to track individual accounts.',
      ],
      examplesTitle: 'Examples',
      examples: [
        'Cash received → Cash Account.',
        'Furniture purchased → Furniture Account.',
        'Rent paid → Rent Expense Account.',
      ],
    },
    summarization: {
      code: '1.3',
      heading: '1.3 Summarization',
      definition:
        'Summarization means collecting Ledger Account balances and preparing a Trial Balance.',
      whyTitle: 'Why is it important?',
      whyImportant: [
        'Helps identify accounting errors.',
        'Makes financial information easier to understand.',
        'Provides summarized account balances.',
      ],
      examplesTitle: 'Examples',
      examples: [
        'Cash Account Balance → ₹1,65,000.',
        'Furniture Account Balance → ₹25,000.',
        'Rent Expense Balance → ₹10,000.',
      ],
    },
    reporting: {
      code: '1.4',
      heading: '1.4 Reporting',
      definition:
        'Reporting means preparing final financial reports using summarized financial information.',
      whyTitle: 'Why is it important?',
      whyImportant: [
        'Helps understand the financial position of a business.',
        'Helps business owners make better decisions.',
        'Provides financial information to stakeholders.',
      ],
      examplesTitle: 'Examples of Financial Reports',
      examples: ['Balance Sheet.', 'Profit and Loss Account.', 'Cash Flow Statement.'],
    },
  },
  section2: {
    heading: '2. Transactions & Inventory',
    financialTransaction: {
      heading: '2.1 Financial Transaction',
      definition:
        'A financial transaction is an exchange of goods, money, or services between two or more parties.',
      examples: [
        'Purchasing goods.',
        'Selling products.',
        'Paying salaries.',
        'Receiving money from customers.',
      ],
    },
    cashVsCredit: {
      heading: '2.2 Cash vs. Credit',
      cashTitle: 'Cash Transaction',
      cashDesc:
        'A transaction in which payment is made immediately at the time of exchange.',
      cashExample: 'Purchased goods for cash ₹5,000.',
      creditTitle: 'Credit Transaction',
      creditDesc:
        'A transaction in which goods or services are exchanged immediately, but payment is made at a later date.',
      creditExample: 'Purchased goods from Ram on credit ₹10,000.',
    },
    goods: {
      heading: '2.3 Goods (Inventory)',
      definition:
        'Goods are products purchased by a business for resale or for use in the production process.',
      typesHeading: 'Types of Goods',
      types: [
        {
          name: '1. Raw Materials',
          desc: 'Basic materials used to manufacture products.',
          example: 'Example: Wood purchased for making furniture.',
        },
        {
          name: '2. Semi-Finished Goods',
          desc: 'Products that are partially manufactured but not yet completed.',
        },
        {
          name: '3. Finished Goods',
          desc: 'Fully manufactured products ready for sale.',
          example: 'Example: Finished furniture ready for customers.',
        },
      ],
      distinctionHeading: 'Critical Distinction: Goods vs. Assets',
      distinctionIntro:
        'The classification depends on the purpose for which an item is purchased.',
      distinctionTable: [
        { transaction: 'A cloth merchant purchases cloth for resale', classification: 'Goods' },
        { transaction: 'A shop purchases a computer for office use', classification: 'Fixed Asset' },
        { transaction: 'A furniture manufacturer purchases wood', classification: 'Raw Material' },
      ],
      importantPoint:
        'An item purchased for resale is treated as Goods, whereas an item purchased for business use is generally treated as an Asset.',
    },
    purchaseVsSales: {
      heading: '2.4 Purchase vs. Sales',
      purchaseTitle: 'Purchase',
      purchaseDesc:
        'Buying goods for business purposes, mainly for resale or production.',
      purchaseExample: 'A trader purchases goods worth ₹20,000.',
      salesTitle: 'Sales',
      salesDesc:
        'Selling goods or providing services to customers in exchange for money.',
      salesExample: 'A trader sells goods worth ₹30,000.',
    },
    turnover: {
      heading: '2.5 Turnover',
      definition:
        'Turnover refers to the total sales generated by a business during a specific period.',
      formula: 'Turnover = Cash Sales + Credit Sales',
      exampleRows: [
        { label: 'Cash Sales', value: '₹ 50,000' },
        { label: 'Credit Sales', value: '₹ 30,000' },
        { label: 'Total Turnover', value: '₹ 80,000' },
      ],
      importantPoint:
        'Money received from selling old fixed assets, such as office furniture or computers, is not included in normal business turnover.',
      importantNote:
        'These transactions are treated separately from regular business sales.',
    },
  },
  section3: {
    heading: '3. Financial Performance: Income vs. Expense',
    intro:
      'To calculate the final financial result (Profit or Loss), it is important to understand the difference between Direct and Indirect Expenses and Income.',
    profitDistinctions: [
      { term: 'Gross Profit', desc: 'Efficiency of core business operations.' },
      { term: 'Net Profit', desc: 'Overall financial performance of the business.' },
    ],
    expenses: {
      heading: '3.1 Direct vs. Indirect Expenses',
      directTitle: 'A. Direct Expenses',
      directDesc:
        'Direct Expenses are expenses directly related to purchasing, manufacturing, or bringing goods to a condition and location where they are ready for sale.',
      directSubNote: 'They generally include costs incurred up to the factory or warehouse stage.',
      directExamples: [
        'Purchase-related costs.',
        'Carriage Inward — Transportation cost of bringing goods to the warehouse.',
        'Direct Labour — Wages paid to workers involved in production.',
        'Embroidery charges on purchased cloth.',
      ],
      indirectTitle: 'B. Indirect Expenses',
      indirectDesc:
        'Indirect Expenses are expenses related to general administration, office management, and selling activities.',
      indirectExamples: [
        'Office Rent.',
        'Staff Salaries.',
        'Electricity Expenses.',
        'Stationery Expenses.',
        'Advertisement Expenses.',
      ],
      memoryHeading: 'Easy Way to Remember',
      memoryDirect: 'Expenses related to bringing goods ready for sale.',
      memoryIndirect: 'Expenses related to running and managing the business.',
    },
    incomes: {
      heading: '3.2 Direct Income vs. Indirect Income',
      directTitle: 'A. Direct Income',
      directDesc: 'Direct Income is the income earned from the main business activities.',
      directExamples: [
        'A cloth merchant earns income by selling cloth.',
        'A furniture shop earns income by selling furniture.',
      ],
      indirectTitle: 'B. Indirect Income',
      indirectDesc:
        'Indirect Income is income earned from secondary activities other than the main business operations.',
      indirectExamples: [
        'Rent Received.',
        'Commission Received.',
        'Interest Received.',
        'Discount Received from Suppliers.',
      ],
    },
    revenueVsIncome: {
      heading: '3.3 Revenue vs. Income',
      revenueTitle: 'Revenue (Top-Line)',
      revenueDesc:
        'Revenue refers to the total amount generated from regular business activities before deducting expenses.',
      revenueExample: 'A business makes sales of ₹1,00,000.',
      incomeTitle: 'Income (Bottom-Line)',
      incomeDesc:
        'Income or Net Profit refers to the surplus remaining after deducting all expenses from revenue and considering other applicable income.',
      formulaLabel: 'Basic Formula',
      formula: 'Profit = Total Income − Total Expenses',
    },
  },
  section4: {
    heading: '4. Transactional Adjustments: Discounts, Interest & Commission',
    intro:
      'Adjustments are financial tools used by businesses to encourage customer payments, manage business relationships, and calculate the cost of using money over time.',
    discounts: {
      heading: '4.1 Discounts: Two Types',
      tradeTitle: 'A. Trade Discount (TD)',
      tradeDesc:
        'Trade Discount is a reduction in the catalogue or list price of goods at the time of sale.',
      tradeSubDesc:
        'It is generally offered to customers to encourage bulk purchases or increase sales.',
      tradeCalc: [
        { label: 'List Price', value: '₹ 10,000' },
        { label: 'Trade Discount (10%)', value: '− ₹ 1,000' },
        { label: 'Final Selling Price', value: '₹ 9,000' },
      ],
      tradeImportant:
        'Trade Discount is not recorded separately in the books of accounts. The transaction is recorded at the net amount.',
      cashTitle: 'B. Cash Discount (CD)',
      cashDesc:
        'Cash Discount is a discount offered to customers for making immediate or early payments.',
      cashCalc: [
        { label: 'Amount Due', value: '₹ 10,000' },
        { label: 'Cash Discount', value: '− ₹ 500' },
        { label: 'Amount Paid', value: '₹ 9,500' },
      ],
      treatmentHeading: 'Accounting Treatment',
      treatmentTable: [
        {
          type: 'Discount Allowed',
          meaning: 'Discount given to customers',
          treatment: 'Expense',
        },
        {
          type: 'Discount Received',
          meaning: 'Discount received from suppliers',
          treatment: 'Indirect Income',
        },
      ],
    },
    interest: {
      heading: '4.2 Interest',
      definition:
        'Interest is the cost of using borrowed money or the income earned by lending money.',
      examples: [
        'Interest Paid on Bank Loan.',
        'Interest Received on Fixed Deposit.',
        'Interest Charged on Credit Sales.',
      ],
    },
    commission: {
      heading: '4.3 Commission',
      definition:
        'Commission is an amount paid to a person for helping complete business transactions, such as purchasing or selling goods.',
      subNote: 'It is generally calculated as a percentage of the transaction value.',
      exampleRows: [
        { label: 'Total Sales', value: '₹ 50,000' },
        { label: 'Commission Rate', value: '5%' },
        { label: 'Commission Amount', value: '₹ 2,500' },
      ],
      footerNote:
        'Commission is commonly used to motivate salespeople and increase business sales.',
    },
  },
  section5: {
    heading: '5. Entity Stakeholders: Customers & Suppliers',
    intro:
      'To manage Accounts Receivable and Accounts Payable properly, a business must clearly understand the parties involved in its transactions.',
    supplier: {
      heading: '5.1 Supplier',
      definition:
        'A Supplier is a person or organization from whom a business purchases goods or services.',
      example: 'A cloth shop purchases fabric from a wholesale supplier.',
    },
    customer: {
      heading: '5.2 Customer',
      definition:
        'A Customer is a person or organization to whom a business sells goods or provides services.',
      example: 'A customer purchases cloth from a retail shop.',
    },
    service: {
      heading: '5.3 Service',
      definition:
        'A Service is an intangible activity or professional expertise provided to customers in exchange for payment.',
      subNote:
        'Unlike physical goods, services cannot be touched or stored as physical products.',
      examples: [
        'Software Installation.',
        'Computer Repairing.',
        'Technical Support.',
        'Accounting Services.',
        'Consultancy Services.',
      ],
      importantPoint:
        'In a service-based business, professional knowledge and expertise are the primary things offered to customers.',
    },
    arAp: {
      heading: '5.4 Accounts Receivable vs. Accounts Payable',
      rows: [
        {
          term: 'Accounts Receivable',
          meaning: 'Money receivable from customers',
          example: 'Ram owes us ₹10,000',
        },
        {
          term: 'Accounts Payable',
          meaning: 'Money payable to suppliers',
          example: 'We owe Shyam ₹15,000',
        },
      ],
    },
  },
  section6: {
    heading: '6. Quick Revision: 20/80 Essential Concepts',
    intro:
      'These are the most important concepts to remember before learning Tally Prime and the Double Entry System.',
    terms: [
      { term: 'Accounting', meaning: 'Systematic recording of financial transactions' },
      { term: 'Transaction', meaning: 'Exchange of goods, money, or services' },
      { term: 'Journal', meaning: 'First book of recording transactions' },
      { term: 'Ledger', meaning: 'Classification of transactions into accounts' },
      { term: 'Trial Balance', meaning: 'Summary of ledger balances' },
      { term: 'Balance Sheet', meaning: 'Shows financial position' },
      { term: 'Profit & Loss Account', meaning: 'Shows profit or loss' },
      { term: 'Capital', meaning: 'Money or goods invested by the owner' },
      { term: 'Goods', meaning: 'Items purchased for resale or production' },
      { term: 'Purchase', meaning: 'Buying goods' },
      { term: 'Sales', meaning: 'Selling goods' },
      { term: 'Turnover', meaning: 'Total sales during a period' },
      { term: 'Direct Expense', meaning: 'Expense directly related to goods or production' },
      { term: 'Indirect Expense', meaning: 'Expense related to administration and selling' },
      { term: 'Direct Income', meaning: 'Income from main business activities' },
      { term: 'Indirect Income', meaning: 'Income from secondary activities' },
      { term: 'Trade Discount', meaning: 'Discount on list price' },
      { term: 'Cash Discount', meaning: 'Discount for early or immediate payment' },
      { term: 'Commission', meaning: 'Payment for completing a transaction' },
      { term: 'Supplier', meaning: 'Person from whom goods are purchased' },
      { term: 'Customer', meaning: 'Person to whom goods are sold' },
      { term: 'Debtor', meaning: 'Person who owes money to the business' },
      { term: 'Creditor', meaning: 'Person to whom the business owes money' },
    ],
  },
};

/* ============================================================================
 * CONVERSATIONAL MARATHI-ENGLISH ("MINGLISH") DATASET
 * Headings & standard accounting/Tally terms stay in English script;
 * explanations use natural, everyday Marathi-English.
 * ========================================================================== */
export const SESSION_01_DECK_MR: SessionOneDeckData = {
  subtitle: 'Accounting Cycle, Transactions, Inventory, Income vs. Expense, Adjustments आणि Core Terms',
  section1: {
    heading: '1. What is Accounting?',
    definition:
      'Accounting म्हणजे business ची financial health check करण्यासाठी सर्व financial records systematic पद्धतीने maintain करण्याची process आहे.',
    stagesIntro: 'ही एक logical process आहे ज्यामध्ये 4 sequential stages असतात:',
    stagesHeading: 'The Four Stages of Accounting',
    stages: [
      { num: '01', name: 'Recording', tool: 'Journal — Transactions record करणे' },
      { num: '02', name: 'Classification', tool: 'Ledger — सारखे transactions group करणे' },
      { num: '03', name: 'Summarization', tool: 'Trial Balance — Balances summarize करणे' },
      { num: '04', name: 'Reporting', tool: 'Financial Statements — Final results दाखवणे' },
    ],
    recording: {
      code: '1.1',
      heading: '1.1 Recording',
      definition:
        'Recording म्हणजे प्रत्येक financial transaction Journal मध्ये date-wise (chronological order मध्ये) लिहून ठेवणे.',
      whyTitle: 'Why is it important?',
      whyImportant: [
        'सर्व financial transactions चा complete record राहतो.',
        'Clear audit trail तयार होतो.',
        'कोणतीही financial information miss किंवा lose होत नाही.',
      ],
      examplesTitle: 'Examples of Transactions',
      examples: [
        '₹2,00,000 cash टाकून business start केला.',
        '₹25,000 cash देऊन furniture purchase केले.',
        '₹10,000 office rent pay केले.',
      ],
    },
    classification: {
      code: '1.2',
      heading: '1.2 Classification',
      definition:
        'Classification म्हणजे सारख्या type चे transactions वेगवेगळ्या Ledger Accounts मध्ये group करून ठेवणे.',
      whyTitle: 'Why is it important?',
      whyImportant: [
        'Financial information योग्य categories मध्ये organize होते.',
        'Structured Chart of Accounts तयार करायला मदत होते.',
        'प्रत्येक individual account track करणे खूप सोपे जाते.',
      ],
      examplesTitle: 'Examples',
      examples: [
        'Cash received → Cash Account.',
        'Furniture purchased → Furniture Account.',
        'Rent paid → Rent Expense Account.',
      ],
    },
    summarization: {
      code: '1.3',
      heading: '1.3 Summarization',
      definition:
        'Summarization म्हणजे सर्व Ledger Accounts चे balances collect करून Trial Balance तयार करणे.',
      whyTitle: 'Why is it important?',
      whyImportant: [
        'Accounting errors लगेच शोधता येतात.',
        'Financial information समजायला सोपी होते.',
        'सर्व accounts चे summarized balances एकाच ठिकाणी मिळतात.',
      ],
      examplesTitle: 'Examples',
      examples: [
        'Cash Account Balance → ₹1,65,000.',
        'Furniture Account Balance → ₹25,000.',
        'Rent Expense Balance → ₹10,000.',
      ],
    },
    reporting: {
      code: '1.4',
      heading: '1.4 Reporting',
      definition:
        'Reporting म्हणजे summarized financial information वापरून final financial reports तयार करणे.',
      whyTitle: 'Why is it important?',
      whyImportant: [
        'Business ची exact financial position समजते.',
        'Business owners ना चांगले decisions घेता येतात.',
        'Stakeholders ला clear financial information मिळते.',
      ],
      examplesTitle: 'Examples of Financial Reports',
      examples: ['Balance Sheet.', 'Profit and Loss Account.', 'Cash Flow Statement.'],
    },
  },
  section2: {
    heading: '2. Transactions & Inventory',
    financialTransaction: {
      heading: '2.1 Financial Transaction',
      definition:
        'Financial transaction म्हणजे दोन किंवा जास्त parties मध्ये goods, पैसे (money) किंवा services ची देवाण-घेवाण (exchange).',
      examples: [
        'Goods purchase करणे.',
        'Products sell करणे.',
        'Salaries pay करणे.',
        'Customers कडून पैसे receive करणे.',
      ],
    },
    cashVsCredit: {
      heading: '2.2 Cash vs. Credit',
      cashTitle: 'Cash Transaction',
      cashDesc:
        'असा transaction ज्यामध्ये exchange झाल्याबरोबर लगेच payment केले जाते.',
      cashExample: '₹5,000 cash देऊन goods purchase केले.',
      creditTitle: 'Credit Transaction',
      creditDesc:
        'असा transaction ज्यामध्ये goods किंवा services लगेच मिळतात, पण payment नंतरच्या date ला केले जाते.',
      creditExample: 'Ram कडून ₹10,000 चे goods credit (उधारी) वर purchase केले.',
    },
    goods: {
      heading: '2.3 Goods (Inventory)',
      definition:
        'Goods म्हणजे असे products जे business resale करण्यासाठी किंवा production process मध्ये वापरण्यासाठी purchase करतो.',
      typesHeading: 'Types of Goods',
      types: [
        {
          name: '1. Raw Materials',
          desc: 'Products manufacture करण्यासाठी लागणारे basic materials.',
          example: 'Example: Furniture बनवण्यासाठी purchase केलेले लाकूड (wood).',
        },
        {
          name: '2. Semi-Finished Goods',
          desc: 'असे products ज्यांचे manufacturing अर्धवट झाले आहे आणि अजून complete झालेले नाहीत.',
        },
        {
          name: '3. Finished Goods',
          desc: 'पूर्णपणे तयार झालेले आणि sale साठी ready असलेले products.',
          example: 'Example: Customers साठी ready असलेले finished furniture.',
        },
      ],
      distinctionHeading: 'Critical Distinction: Goods vs. Assets',
      distinctionIntro:
        'कोणतीही गोष्ट Goods आहे की Asset, हे ती item कोणत्या purpose साठी buy केली आहे यावर depend करते.',
      distinctionTable: [
        { transaction: 'Cloth merchant resale साठी कापड purchase करतो', classification: 'Goods' },
        { transaction: 'Shop office use साठी computer purchase करते', classification: 'Fixed Asset' },
        { transaction: 'Furniture manufacturer लाकूड (wood) purchase करतो', classification: 'Raw Material' },
      ],
      importantPoint:
        'जी item resale साठी buy केली जाते तिला Goods म्हणतात, आणि जी item business मध्ये स्वतःच्या use साठी buy केली जाते तिला generally Asset मानले जाते.',
    },
    purchaseVsSales: {
      heading: '2.4 Purchase vs. Sales',
      purchaseTitle: 'Purchase',
      purchaseDesc:
        'Business साठी—प्रामुख्याने resale किंवा production साठी—goods buy करणे.',
      purchaseExample: 'एका trader ने ₹20,000 चे goods purchase केले.',
      salesTitle: 'Sales',
      salesDesc:
        'पैशांच्या बदल्यात customers ला goods sell करणे किंवा services provide करणे.',
      salesExample: 'एका trader ने ₹30,000 चे goods sell केले.',
    },
    turnover: {
      heading: '2.5 Turnover',
      definition:
        'Turnover म्हणजे एका ठराविक period मध्ये business ने केलेला total sales.',
      formula: 'Turnover = Cash Sales + Credit Sales',
      exampleRows: [
        { label: 'Cash Sales', value: '₹ 50,000' },
        { label: 'Credit Sales', value: '₹ 30,000' },
        { label: 'Total Turnover', value: '₹ 80,000' },
      ],
      importantPoint:
        'जुने fixed assets (जसे office furniture किंवा computers) sell करून आलेले पैसे normal business turnover मध्ये include केले जात नाहीत.',
      importantNote:
        'हे transactions regular business sales पेक्षा वेगळे treat केले जातात.',
    },
  },
  section3: {
    heading: '3. Financial Performance: Income vs. Expense',
    intro:
      'Business चा final financial result (Profit किंवा Loss) काढण्यासाठी Direct आणि Indirect Expenses तसेच Income मधला फरक समजून घेणे खूप महत्वाचे आहे.',
    profitDistinctions: [
      { term: 'Gross Profit', desc: 'Main business operations ची efficiency दाखवतो.' },
      { term: 'Net Profit', desc: 'Business चा overall financial performance दाखवतो.' },
    ],
    expenses: {
      heading: '3.1 Direct vs. Indirect Expenses',
      directTitle: 'A. Direct Expenses',
      directDesc:
        'Direct Expenses म्हणजे असे खर्च जे goods purchase करणे, manufacture करणे किंवा sale साठी ready अवस्थेत व location वर आणण्याशी directly related असतात.',
      directSubNote: 'यामध्ये factory किंवा warehouse stage पर्यंतचे सर्व खर्च येतात.',
      directExamples: [
        'Purchase-related costs.',
        'Carriage Inward — Goods warehouse पर्यंत आणण्याचा transport खर्च.',
        'Direct Labour — Production मध्ये काम करणाऱ्या workers चे wages.',
        'Purchase केलेल्या cloth वरचे embroidery charges.',
      ],
      indirectTitle: 'B. Indirect Expenses',
      indirectDesc:
        'Indirect Expenses म्हणजे general administration, office management आणि selling activities साठी होणारे खर्च.',
      indirectExamples: [
        'Office Rent.',
        'Staff Salaries.',
        'Electricity Expenses.',
        'Stationery Expenses.',
        'Advertisement Expenses.',
      ],
      memoryHeading: 'Easy Way to Remember',
      memoryDirect: 'Goods sale साठी ready आणण्याशी related खर्च.',
      memoryIndirect: 'Business run आणि manage करण्याशी related खर्च.',
    },
    incomes: {
      heading: '3.2 Direct Income vs. Indirect Income',
      directTitle: 'A. Direct Income',
      directDesc: 'Direct Income म्हणजे business च्या main activities मधून मिळणारे income.',
      directExamples: [
        'Cloth merchant ला कापड sell करून मिळणारे income.',
        'Furniture shop ला furniture sell करून मिळणारे income.',
      ],
      indirectTitle: 'B. Indirect Income',
      indirectDesc:
        'Indirect Income म्हणजे main business operations सोडून इतर secondary activities मधून मिळणारे income.',
      indirectExamples: [
        'Rent Received.',
        'Commission Received.',
        'Interest Received.',
        'Suppliers कडून मिळालेले Discount Received.',
      ],
    },
    revenueVsIncome: {
      heading: '3.3 Revenue vs. Income',
      revenueTitle: 'Revenue (Top-Line)',
      revenueDesc:
        'Revenue म्हणजे expenses minus करण्याआधी regular business activities मधून generate झालेली total amount.',
      revenueExample: 'एका business ने ₹1,00,000 चे sales केले.',
      incomeTitle: 'Income (Bottom-Line)',
      incomeDesc:
        'Income किंवा Net Profit म्हणजे revenue मधून सर्व expenses deduct केल्यानंतर आणि इतर applicable income add केल्यानंतर उरणारा surplus.',
      formulaLabel: 'Basic Formula',
      formula: 'Profit = Total Income − Total Expenses',
    },
  },
  section4: {
    heading: '4. Transactional Adjustments: Discounts, Interest & Commission',
    intro:
      'Adjustments हे असे financial tools आहेत जे business customers ना लवकर payment करण्यासाठी motivate करायला, business relationships manage करायला आणि पैशांच्या वापराची cost काढायला use करतात.',
    discounts: {
      heading: '4.1 Discounts: Two Types',
      tradeTitle: 'A. Trade Discount (TD)',
      tradeDesc:
        'Trade Discount म्हणजे sale च्या वेळी goods च्या catalogue किंवा list price वर दिली जाणारी सूट (reduction).',
      tradeSubDesc:
        'Bulk purchases encourage करण्यासाठी किंवा sales वाढवण्यासाठी हा discount दिला जातो.',
      tradeCalc: [
        { label: 'List Price', value: '₹ 10,000' },
        { label: 'Trade Discount (10%)', value: '− ₹ 1,000' },
        { label: 'Final Selling Price', value: '₹ 9,000' },
      ],
      tradeImportant:
        'Trade Discount books of accounts मध्ये वेगळा record केला जात नाही. Transaction direct net amount ने record केला जातो.',
      cashTitle: 'B. Cash Discount (CD)',
      cashDesc:
        'Cash Discount म्हणजे immediate किंवा वेळेआधी (early) payment करणाऱ्या customers ला दिली जाणारी सूट.',
      cashCalc: [
        { label: 'Amount Due', value: '₹ 10,000' },
        { label: 'Cash Discount', value: '− ₹ 500' },
        { label: 'Amount Paid', value: '₹ 9,500' },
      ],
      treatmentHeading: 'Accounting Treatment',
      treatmentTable: [
        {
          type: 'Discount Allowed',
          meaning: 'Customers ला दिलेला discount',
          treatment: 'Expense',
        },
        {
          type: 'Discount Received',
          meaning: 'Suppliers कडून मिळालेला discount',
          treatment: 'Indirect Income',
        },
      ],
    },
    interest: {
      heading: '4.2 Interest',
      definition:
        'Interest म्हणजे उसने घेतलेले पैसे वापरण्याची cost किंवा पैसे उधार (lend) देऊन मिळणारे income.',
      examples: [
        'Bank Loan वर Interest Paid.',
        'Fixed Deposit वर Interest Received.',
        'Credit Sales वर Interest Charged.',
      ],
    },
    commission: {
      heading: '4.3 Commission',
      definition:
        'Commission म्हणजे goods purchase किंवा sell करण्यासारखे business transactions complete करायला मदत करणाऱ्या person ला दिलेली amount.',
      subNote: 'हे generally transaction value च्या percentage मध्ये calculate केले जाते.',
      exampleRows: [
        { label: 'Total Sales', value: '₹ 50,000' },
        { label: 'Commission Rate', value: '5%' },
        { label: 'Commission Amount', value: '₹ 2,500' },
      ],
      footerNote:
        'Salespeople ला motivate करण्यासाठी आणि business sales वाढवण्यासाठी commission वापरले जाते.',
    },
  },
  section5: {
    heading: '5. Entity Stakeholders: Customers & Suppliers',
    intro:
      'Accounts Receivable आणि Accounts Payable व्यवस्थित manage करण्यासाठी business ला transactions मधील parties स्पष्टपणे माहीत असणे गरजेचे आहे.',
    supplier: {
      heading: '5.1 Supplier',
      definition:
        'Supplier म्हणजे अशी व्यक्ती किंवा organization ज्यांच्याकडून business goods किंवा services purchase करतो.',
      example: 'एक cloth shop wholesale supplier कडून fabric purchase करते.',
    },
    customer: {
      heading: '5.2 Customer',
      definition:
        'Customer म्हणजे अशी व्यक्ती किंवा organization ज्यांना business goods sell करतो किंवा services provide करतो.',
      example: 'एक customer retail shop मधून cloth purchase करतो.',
    },
    service: {
      heading: '5.3 Service',
      definition:
        'Service म्हणजे payment च्या बदल्यात customers ला दिली जाणारी intangible activity किंवा professional expertise.',
      subNote:
        'Physical goods प्रमाणे services ला touch करता येत नाही किंवा physical product म्हणून store करता येत नाही.',
      examples: [
        'Software Installation.',
        'Computer Repairing.',
        'Technical Support.',
        'Accounting Services.',
        'Consultancy Services.',
      ],
      importantPoint:
        'Service-based business मध्ये professional knowledge आणि expertise हेच customers ला offer केले जाणारे main value असते.',
    },
    arAp: {
      heading: '5.4 Accounts Receivable vs. Accounts Payable',
      rows: [
        {
          term: 'Accounts Receivable',
          meaning: 'Customers कडून येणे बाकी असलेले पैसे',
          example: 'Ram कडून आपल्याला ₹10,000 येणे बाकी आहेत',
        },
        {
          term: 'Accounts Payable',
          meaning: 'Suppliers ला देणे बाकी असलेले पैसे',
          example: 'आपल्याला Shyam ला ₹15,000 द्यायचे आहेत',
        },
      ],
    },
  },
  section6: {
    heading: '6. Quick Revision: 20/80 Essential Concepts',
    intro:
      'Tally Prime आणि Double Entry System शिकण्याआधी हे सर्वात महत्वाचे concepts नेहमी लक्षात ठेवा.',
    terms: [
      { term: 'Accounting', meaning: 'Financial transactions चे systematic recording' },
      { term: 'Transaction', meaning: 'Goods, money किंवा services चे exchange' },
      { term: 'Journal', meaning: 'Transactions record करण्याचे पहिले book' },
      { term: 'Ledger', meaning: 'Transactions चे वेगवेगळ्या accounts मध्ये classification' },
      { term: 'Trial Balance', meaning: 'सर्व ledger balances ची summary' },
      { term: 'Balance Sheet', meaning: 'Business ची financial position दाखवतो' },
      { term: 'Profit & Loss Account', meaning: 'Profit किंवा loss दाखवतो' },
      { term: 'Capital', meaning: 'Owner ने business मध्ये invest केलेले पैसे किंवा goods' },
      { term: 'Goods', meaning: 'Resale किंवा production साठी purchase केलेल्या items' },
      { term: 'Purchase', meaning: 'Goods buy करणे' },
      { term: 'Sales', meaning: 'Goods sell करणे' },
      { term: 'Turnover', meaning: 'एका period मधील total sales' },
      { term: 'Direct Expense', meaning: 'Goods किंवा production शी directly related खर्च' },
      { term: 'Indirect Expense', meaning: 'Administration आणि selling शी related खर्च' },
      { term: 'Direct Income', meaning: 'Main business activities मधून मिळणारे income' },
      { term: 'Indirect Income', meaning: 'Secondary activities मधून मिळणारे income' },
      { term: 'Trade Discount', meaning: 'List price वर मिळणारा discount' },
      { term: 'Cash Discount', meaning: 'Early किंवा immediate payment साठी discount' },
      { term: 'Commission', meaning: 'Transaction complete केल्याबद्दल दिलेले payment' },
      { term: 'Supplier', meaning: 'ज्यांच्याकडून goods purchase केले जातात' },
      { term: 'Customer', meaning: 'ज्यांना goods sell केले जातात' },
      { term: 'Debtor', meaning: 'ज्यांच्याकडून business ला पैसे येणे बाकी आहेत' },
      { term: 'Creditor', meaning: 'ज्यांना business चे पैसे देणे बाकी आहेत' },
    ],
  },
};
