export interface InspectorKeyTerm {
  term: string;
  detail: string;
  tag?: string;
}

export interface NotesDeckInspectorMeta {
  summary: string;
  keyTerms: InspectorKeyTerm[];
  quickFacts: string[];
}

const INSPECTOR_META_EN: Record<string, NotesDeckInspectorMeta> = {
  'topic-01-notes': {
    summary:
      'Foundations of financial accounting, business transactions, double-entry system, and core accounting terminology.',
    keyTerms: [
      {
        term: 'Accounting',
        detail: 'Identifying, recording, classifying, and summarizing financial transactions in monetary terms.',
        tag: 'Core',
      },
      {
        term: 'Business Transaction',
        detail: 'An event measurable in money that changes assets, liabilities, or capital.',
        tag: 'Event',
      },
      {
        term: 'Capital',
        detail: 'Owner’s investment in cash, goods, or assets used to start or grow a business.',
        tag: 'Equity',
      },
      {
        term: 'Drawings',
        detail: 'Cash or goods withdrawn by the proprietor for personal use (reduces Capital).',
        tag: 'Equity',
      },
      {
        term: 'Debtors (Receivable)',
        detail: 'Customers who owe money to the business for credit sales.',
        tag: 'Asset',
      },
      {
        term: 'Creditors (Payable)',
        detail: 'Suppliers to whom the business owes money for credit purchases.',
        tag: 'Liability',
      },
    ],
    quickFacts: [
      'Assets = Liabilities + Capital',
      'Every transaction has at least two equal effects (Dr & Cr).',
      'Only monetary events are recorded in books of accounts.',
    ],
  },
  'topic-02-notes': {
    summary:
      'How to read plain-language business transactions and identify the exact accounting ledgers affected.',
    keyTerms: [
      {
        term: 'Account (A/c)',
        detail: 'A structured record summarizing all increases and decreases for a single person, asset, expense, or income.',
        tag: 'Concept',
      },
      {
        term: 'Cash vs Credit',
        detail: 'If Cash/Bank is paid or received immediately, record Cash/Bank. Otherwise, record the Party name.',
        tag: 'Rule',
      },
      {
        term: 'Double-Entry Principle',
        detail: 'Every valid transaction affects at least two distinct accounts with matching total value.',
        tag: 'Core',
      },
      {
        term: 'Goods vs Assets',
        detail: 'Items bought for resale are Purchases/Sales; items kept for long-term use are Fixed Assets.',
        tag: 'Distinction',
      },
      {
        term: 'Expense vs Party',
        detail: 'Paid expenses (Rent, Salary) affect the Expense account—not the landlord or employee name.',
        tag: 'Rule',
      },
    ],
    quickFacts: [
      'Always ask: What comes in, goes out, or who is involved?',
      '“By Cheque” or “UPI/NEFT” always points to Bank Account.',
      'Purchases Account is used only for goods meant for resale.',
    ],
  },
  'topic-03-notes': {
    summary:
      'Traditional classification of ledgers into Personal, Real, and Nominal accounts with the three Golden Rules.',
    keyTerms: [
      {
        term: 'Personal Account',
        detail: 'Debit the receiver, Credit the giver. Covers individuals, firms, banks, Capital, and Drawings.',
        tag: 'Rule 1',
      },
      {
        term: 'Real Account',
        detail: 'Debit what comes in, Credit what goes out. Covers tangible & intangible assets (Cash, Building, Goodwill).',
        tag: 'Rule 2',
      },
      {
        term: 'Nominal Account',
        detail: 'Debit all expenses & losses, Credit all incomes & gains. Covers Rent, Salary, Sales, Interest.',
        tag: 'Rule 3',
      },
      {
        term: 'Representative Personal',
        detail: 'Prefix/suffix attached to Nominal accounts (e.g. Outstanding Salary, Prepaid Rent).',
        tag: 'Special',
      },
      {
        term: 'Artificial Personal',
        detail: 'Legal entities created by law such as Companies, Banks, and Institutions.',
        tag: 'Type',
      },
    ],
    quickFacts: [
      'Total Debit amount always equals Total Credit amount.',
      'Bank A/c is Personal (not Real); Cash A/c is Real.',
      'Adding Outstanding / Prepaid / Accrued turns Nominal into Personal.',
    ],
  },
  'topic-05-notes': {
    summary:
      'Tally Prime’s 28 pre-defined accounting groups (15 Primary + 13 Sub-Groups) and where they appear in reports.',
    keyTerms: [
      {
        term: '15 Primary Groups',
        detail: '9 Balance Sheet groups (Capital, Loans, Assets, Liabilities) + 6 P&L groups (Sales, Purchase, Direct/Indirect).',
        tag: 'Structure',
      },
      {
        term: '13 Sub-Groups',
        detail: 'Built-in children like Sundry Debtors, Sundry Creditors, Cash-in-Hand, Bank Accounts, Duties & Taxes.',
        tag: 'Structure',
      },
      {
        term: 'Direct Expenses',
        detail: 'Production, factory, and inward purchase costs affecting Gross Profit (Wages, Freight Inward).',
        tag: 'Trading',
      },
      {
        term: 'Indirect Expenses',
        detail: 'Office, admin, and selling costs affecting Net Profit (Salary, Rent, Electricity, Advertisement).',
        tag: 'P&L',
      },
      {
        term: 'Sundry Debtors',
        detail: 'Sub-group under Current Assets for credit customers.',
        tag: 'BS',
      },
      {
        term: 'Sundry Creditors',
        detail: 'Sub-group under Current Liabilities for credit suppliers.',
        tag: 'BS',
      },
    ],
    quickFacts: [
      'Cash and Profit & Loss A/c exist automatically in Tally Prime.',
      'Duties & Taxes falls under Current Liabilities (GST, TDS).',
      'Wrong group placement shifts values between Trading, P&L, and BS.',
    ],
  },
  'topic-06-notes': {
    summary:
      'Step-by-step workflow to create, alter, and verify ledgers in Tally Prime including opening balances and GST.',
    keyTerms: [
      {
        term: 'Gateway → Create → Ledger',
        detail: 'Standard Tally Prime path to create a new ledger master.',
        tag: 'Path',
      },
      {
        term: 'Under (Group)',
        detail: 'Most important field—controls Balance Sheet or Profit & Loss reporting.',
        tag: 'Field',
      },
      {
        term: 'Bill-by-Bill Details',
        detail: 'Tracks invoice-wise pending balances for Sundry Debtors and Creditors.',
        tag: 'Control',
      },
      {
        term: 'Opening Balance',
        detail: 'Previous year’s closing balance entered when migrating an existing business.',
        tag: 'Field',
      },
      {
        term: 'Ctrl + A',
        detail: 'Universal Tally Prime shortcut to save and accept any master or voucher screen.',
        tag: 'Key',
      },
    ],
    quickFacts: [
      'Always use Alt + C inside a voucher to create a missing ledger on the fly.',
      'Never create duplicate Cash or Profit & Loss ledgers.',
      'Verify GSTIN and State accurately for party ledgers.',
    ],
  },
  'topic-07-notes': {
    summary:
      'Master all Tally Prime accounting voucher types, function key shortcuts, and transaction mapping.',
    keyTerms: [
      {
        term: 'Contra (F4)',
        detail: 'Cash deposited to bank, withdrawn from bank, or fund transfer between own banks.',
        tag: 'F4',
      },
      {
        term: 'Payment (F5)',
        detail: 'All money paid out by Cash, Cheque, UPI, or NEFT (expenses, suppliers, assets).',
        tag: 'F5',
      },
      {
        term: 'Receipt (F6)',
        detail: 'All money received in Cash or Bank (capital, customers, fees, interest).',
        tag: 'F6',
      },
      {
        term: 'Journal (F7)',
        detail: 'Non-cash adjustment entries: depreciation, credit purchase of fixed assets, outstanding expenses.',
        tag: 'F7',
      },
      {
        term: 'Sales (F8)',
        detail: 'Cash or credit sale of trading goods/services (tracks GST & inventory).',
        tag: 'F8',
      },
      {
        term: 'Purchase (F9)',
        detail: 'Cash or credit purchase of trading goods/raw material for resale.',
        tag: 'F9',
      },
    ],
    quickFacts: [
      'F4 = Bank ↔ Cash internal transfers only.',
      'Ctrl + H switches between Single Entry, Double Entry, and Item Invoice modes.',
      'Alt + F5 = Debit Note (Purchase Return) · Alt + F6 = Credit Note (Sales Return).',
    ],
  },
};

const INSPECTOR_META_MR: Record<string, NotesDeckInspectorMeta> = {
  'topic-01-notes': {
    summary:
      'आर्थिक लेखांकनाची मूलतत्त्वे, व्यावसायिक व्यवहार, दुहेरी नोंद पद्धत आणि महत्त्वाच्या संज्ञा.',
    keyTerms: [
      {
        term: 'लेखांकन (Accounting)',
        detail: 'आर्थिक व्यवहारांची ओळख, नोंद, वर्गीकरण आणि सारांश पैशांच्या स्वरूपात तयार करण्याची प्रक्रिया.',
        tag: 'मूलभूत',
      },
      {
        term: 'भांडवल (Capital)',
        detail: 'मालकाने व्यवसाय सुरू करण्यासाठी किंवा वाढवण्यासाठी गुंतवलेली रोख किंवा मालमत्ता.',
        tag: 'मालकी',
      },
      {
        term: 'उचल (Drawings)',
        detail: 'मालकाने वैयक्तिक वापरासाठी व्यवसायातून काढलेली रोख रक्कम किंवा माल.',
        tag: 'मालकी',
      },
      {
        term: 'ऋणको (Debtors)',
        detail: 'ज्या ग्राहकांकडून उधार विक्रीचे पैसे येणे बाकी आहे.',
        tag: 'मालमत्ता',
      },
      {
        term: 'धनको (Creditors)',
        detail: 'ज्या पुरवठादारांना उधार खरेदीचे पैसे देणे बाकी आहे.',
        tag: 'देयता',
      },
    ],
    quickFacts: [
      'मालमत्ता = देयता + भांडवल',
      'प्रत्येक व्यवहाराचे दोन समान परिणाम (Dr व Cr) होतात.',
      'फक्त पैशात मोजता येणारे व्यवहारच नोंदवले जातात.',
    ],
  },
  'topic-02-notes': {
    summary:
      'व्यावसायिक व्यवहार वाचून त्यावर परिणाम होणारे अचूक लेजर खाती कसे ओळखावेत.',
    keyTerms: [
      {
        term: 'खाते (Account)',
        detail: 'एखादी व्यक्ती, मालमत्ता, खर्च किंवा उत्पन्नाचे सर्व व्यवहार एकत्र दर्शवणारी नोंद.',
        tag: 'संकल्पना',
      },
      {
        term: 'रोख विरुद्ध उधार',
        detail: 'लगेच पैसे दिले/मिळाले तर Cash/Bank, अन्यथा संबंधित व्यक्ती किंवा पक्षाचे नाव.',
        tag: 'नियम',
      },
      {
        term: 'माल विरुद्ध मालमत्ता',
        detail: 'पुनर्विक्रीसाठी माल → Purchase/Sales; दीर्घकालीन वापरासाठी → Fixed Asset.',
        tag: 'फरक',
      },
      {
        term: 'खर्च विरुद्ध व्यक्ती',
        detail: 'पगार किंवा भाडे दिले असल्यास Expense खाते घ्यावे, व्यक्तीचे नाव नाही.',
        tag: 'नियम',
      },
    ],
    quickFacts: [
      'धनादेश (Cheque), UPI किंवा NEFT साठी नेहमी Bank खाते वापरावे.',
      'प्रत्येक व्यवहारात किमान दोन खात्यांवर परिणाम होतो.',
    ],
  },
  'topic-03-notes': {
    summary:
      'खात्यांचे पारंपारिक वर्गीकरण (वैयक्तिक, वास्तविक, नाममात्र) आणि लेखांकनाचे तीन सुवर्ण नियम.',
    keyTerms: [
      {
        term: 'वैयक्तिक (Personal)',
        detail: 'घेणाऱ्यास नावे (Dr), देणाऱ्यास जमा (Cr). उदा. बँक, ग्राहक, भांडवल.',
        tag: 'नियम 1',
      },
      {
        term: 'वास्तविक (Real)',
        detail: 'येणाऱ्यास नावे (Dr), जाणाऱ्यास जमा (Cr). उदा. रोख, इमारत, यंत्र.',
        tag: 'नियम 2',
      },
      {
        term: 'नाममात्र (Nominal)',
        detail: 'खर्च/तोटा नावे (Dr), उत्पन्न/नफा जमा (Cr). उदा. भाडे, पगार, विक्री.',
        tag: 'नियम 3',
      },
      {
        term: 'प्रतिनिधिक वैयक्तिक',
        detail: 'Outstanding किंवा Prepaid जोडलेली खाती ही Personal खाती असतात.',
        tag: 'विशेष',
      },
    ],
    quickFacts: [
      'एकूण नावे (Debit) आणि एकूण जमा (Credit) नेहमी समान असतात.',
      'Bank हे Personal खाते आहे तर Cash हे Real खाते आहे.',
    ],
  },
  'topic-05-notes': {
    summary:
      'टॅली प्राईममधील २८ पूर्वनिर्धारित गट (१५ मुख्य + १३ उप-गट) आणि अहवालांमधील त्यांचे स्थान.',
    keyTerms: [
      {
        term: '१५ मुख्य गट',
        detail: '९ Balance Sheet गट व ६ Profit & Loss गट.',
        tag: 'रचना',
      },
      {
        term: '१३ उप-गट',
        detail: 'Sundry Debtors, Creditors, Bank, Cash-in-Hand, Duties & Taxes इ.',
        tag: 'रचना',
      },
      {
        term: 'प्रत्यक्ष खर्च (Direct)',
        detail: 'उत्पादन व खरेदीशी संबंधित खर्च जे Gross Profit ठरवतात.',
        tag: 'Trading',
      },
      {
        term: 'अप्रत्यक्ष खर्च (Indirect)',
        detail: 'ऑफिस, प्रशासन आणि विक्रीचे खर्च जे Net Profit ठरवतात.',
        tag: 'P&L',
      },
    ],
    quickFacts: [
      'Cash व Profit & Loss A/c टॅलीमध्ये आपोआप तयार असतात.',
      'GST आणि TDS साठी Duties & Taxes गट निवडावा.',
    ],
  },
  'topic-06-notes': {
    summary:
      'टॅली प्राईममध्ये नवीन लेजर तयार करणे, बदलणे आणि ओपनिंग बॅलन्स/GST तपासणे.',
    keyTerms: [
      {
        term: 'Create → Ledger',
        detail: 'नवीन लेजर मास्टर तयार करण्याचा मुख्य मार्ग.',
        tag: 'मार्ग',
      },
      {
        term: 'Under (Group)',
        detail: 'लेजर योग्य अहवालात दिसण्यासाठी अचूक गट निवडणे अत्यावश्यक आहे.',
        tag: 'महत्त्वाचे',
      },
      {
        term: 'Ctrl + A',
        detail: 'कोणतेही लेजर किंवा व्हाउचर त्वरित सेव्ह करण्याचा शॉर्टकट.',
        tag: 'Key',
      },
      {
        term: 'Alt + C',
        detail: 'व्हाउचर भरतानाच नवीन लेजर तयार करण्याची सोय.',
        tag: 'Key',
      },
    ],
    quickFacts: [
      'Cash किंवा Profit & Loss चे डुप्लिकेट लेजर तयार करू नका.',
      'पार्टी लेजरसाठी राज्य आणि GSTIN अचूक तपासा.',
    ],
  },
  'topic-07-notes': {
    summary:
      'टॅली प्राईममधील सर्व मुख्य व्हाउचर प्रकार, फंक्शन की शॉर्टकट्स आणि अचूक निवड.',
    keyTerms: [
      {
        term: 'Contra (F4)',
        detail: 'बँकेत रोख भरणे, काढणे किंवा दोन बँकांमध्ये हस्तांतरण.',
        tag: 'F4',
      },
      {
        term: 'Payment (F5)',
        detail: 'रोख किंवा बँकेमार्फत केलेले सर्व पेमेंट.',
        tag: 'F5',
      },
      {
        term: 'Receipt (F6)',
        detail: 'रोख किंवा बँकेत आलेली सर्व रक्कम.',
        tag: 'F6',
      },
      {
        term: 'Journal (F7)',
        detail: 'बिगर-रोख समायोजन नोंदी (घसारा, उधार मालमत्ता खरेदी).',
        tag: 'F7',
      },
      {
        term: 'Sales (F8)',
        detail: 'रोख किंवा उधार माल/सेवा विक्री.',
        tag: 'F8',
      },
      {
        term: 'Purchase (F9)',
        detail: 'रोख किंवा उधार माल/कच्चा माल खरेदी.',
        tag: 'F9',
      },
    ],
    quickFacts: [
      'F4 फक्त स्वतःच्या बँक व रोख व्यवहारांसाठी.',
      'Ctrl + H ने Single/Double Entry किंवा Item Invoice मोड बदला.',
    ],
  },
};

export function getNotesInspectorMeta(
  deckId: string,
  selectedLanguage: string
): NotesDeckInspectorMeta | null {
  const dict = selectedLanguage === 'mr' ? INSPECTOR_META_MR : INSPECTOR_META_EN;
  return dict[deckId] ?? INSPECTOR_META_EN[deckId] ?? null;
}
