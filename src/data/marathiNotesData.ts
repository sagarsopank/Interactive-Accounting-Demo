/**
 * Conversational Marathi-English ("Minglish") content for Study Notes (2.1, 3.1).
 * Session 1.1 lives in `sessionOneNotesData.ts` and Session 1.2 Quiz lives in `sessionOneQuizData.ts`.
 *
 * Style Rules:
 * - Simple, natural conversational Marathi (Devanagari script)
 * - Everyday English words & all accounting/Tally terms kept in Roman (English) script
 * - All section headings stay in English (handled in components / preserved here)
 */

import type { AccountNotesData, TypesNotesData } from './curriculumData';

export const ACCOUNT_NOTES_MR: AccountNotesData = {
  title: 'What is an Account?',
  subtitle: 'Accounting, Tally Prime आणि double-entry bookkeeping चा सर्वात basic आणि महत्वाचा foundation.',
  definition:
    'कोणत्याही business मध्ये दररोज अनेक financial activities घडतात. प्रत्येक type च्या activity चा वेगळा आणि व्यवस्थित record ठेवला जातो—त्यालाच Account म्हणतात.',
  formula: 'Account = Business च्या books मध्ये एका ठराविक item किंवा activity चा वेगळा record.',
  itShows: [
    {
      label: 'किती आत आले (Inflow)',
      desc: 'Business मध्ये येणारे पैसे, goods, assets किंवा services चा record',
      icon: '📥',
    },
    {
      label: 'किती बाहेर गेले (Outflow)',
      desc: 'Business मधून जाणारे पैसे, payments किंवा resources चा record',
      icon: '📤',
    },
  ],
  whyCreateAccounts: {
    intro: 'कारण कोणताही business दररोज अनेक वेगवेगळ्या गोष्टींशी deal करतो:',
    categories: [
      {
        name: 'People (Persons)',
        items: 'Rahul, Mohan, Suresh, Suppliers आणि Customers',
        icon: '👥',
      },
      {
        name: 'Money & Banking',
        items: 'Cash in Hand, SBI Bank, HDFC Bank, ICICI Bank',
        icon: '💵',
      },
      {
        name: 'Assets (Properties)',
        items: 'Phone, AC, Computer, Machinery, Buildings, Furniture',
        icon: '🏢',
      },
      {
        name: 'Expenses (खर्च)',
        items: 'Wages, Rent, Electricity, Cleaning, Discount Allowed',
        icon: '📉',
      },
      {
        name: 'Incomes (कमाई)',
        items: 'Sales Revenue, Interest Received, Commission Received',
        icon: '📈',
      },
    ],
    theProblemWithoutAccounts: 'जर आपण हे सगळे एकाच ठिकाणी mix करून लिहिले, तर आपल्याला कधीच कळणार नाही की:',
    questionsWeCannotAnswer: [
      'सध्या आपल्या cash drawer मध्ये नक्की किती cash शिल्लक आहे?',
      'आपल्याला इतरांना (suppliers / creditors ना) किती पैसे द्यायचे बाकी आहेत?',
      'आपल्या business कडे नक्की कोणते assets आणि properties आहेत?',
    ],
    conclusion: 'म्हणूनच आपण प्रत्येक item साठी वेगळे आणि dedicated Account तयार करतो!',
  },
  examples: [
    {
      title: 'Example 1: Asset Bought on Credit',
      transaction: 'Rahul ने Mohan कडून ₹4,000 चा phone credit वर buy केला.',
      involvedCount: 2,
      accounts: [
        {
          name: 'Phone Account',
          type: 'Fixed Asset',
          reason: 'Phone business मध्ये येत आहे → म्हणून Phone Account तयार करा',
        },
        {
          name: "Mohan's Account (Creditor)",
          type: 'Sundry Creditor (Person)',
          reason: 'Mohan हा supplier आहे ज्याला भविष्यात पैसे द्यायचे आहेत → म्हणून Mohan Account तयार करा',
        },
      ],
    },
    {
      title: 'Example 2: Asset Bought with Cash + Credit',
      transaction:
        'Rahul ने Suresh कडून ₹24,000 चा AC buy केला. त्यापैकी ₹15,000 cash दिले आणि उरलेले ₹9,000 credit वर ठेवले.',
      involvedCount: 3,
      accounts: [
        {
          name: 'AC Account',
          type: 'Fixed Asset',
          reason: 'AC business मध्ये येत आहे → AC Account',
        },
        {
          name: 'Cash Account',
          type: 'Current Asset / Cash',
          reason: 'Cash box मधून ₹15,000 cash बाहेर जात आहे → Cash Account',
        },
        {
          name: 'Suresh Account (Creditor)',
          type: 'Sundry Creditor (Person)',
          reason: 'Suresh ला अजून ₹9,000 द्यायचे बाकी आहेत → Suresh Account',
        },
      ],
    },
    {
      title: 'Example 3: Depositing Cash in Bank',
      transaction: 'Rahul ने HDFC Bank मध्ये ₹5,000 cash deposit केली.',
      involvedCount: 2,
      accounts: [
        {
          name: 'HDFC Bank Account',
          type: 'Bank Account',
          reason: 'पैसे bank balance मध्ये जमा होत आहेत → Bank Account',
        },
        {
          name: 'Cash Account',
          type: 'Cash in Hand',
          reason: 'Business च्या cash box मधून physical cash बाहेर जात आहे → Cash Account',
        },
      ],
    },
  ],
  superShortUnderstanding: [
    {
      action: 'जेव्हा business मध्ये काहीतरी येते (comes in)',
      rule: 'त्यासाठी Account तयार करा',
      icon: '➕',
    },
    {
      action: 'जेव्हा business मधून काहीतरी बाहेर जाते (goes out)',
      rule: 'त्याची नोंद Account मध्ये होते',
      icon: '➖',
    },
    {
      action: 'जेव्हा कोणी पैसे किंवा वस्तू देते किंवा घेते',
      rule: 'त्या व्यक्तीच्या Account मध्ये record होते',
      icon: '🤝',
    },
  ],
  goldenRuleNote:
    'प्रत्येक business activity कमीत कमी 2 accounts ला affect करते. हीच Double-Entry Accounting ची main idea आहे!',
  oneLineMemoryTrick:
    'Account = Business मधल्या प्रत्येक person, asset, expense, income किंवा liability चा वेगळा record.',
  slideshowSummary: [
    'काहीतरी आत आले → Account तयार करा',
    'काहीतरी बाहेर गेले → Account मध्ये नोंद करा',
    'कोणी दिले किंवा घेतले → त्यांच्या Account मध्ये record करा',
    'प्रत्येक business activity कमीत कमी 2 accounts ला touch करते (Double-Entry Accounting)',
  ],
  quickReferenceTable: [
    {
      situation: 'Mohan कडून credit वर phone buy केला',
      accountsCreated: 'Phone Account + Mohan Account',
    },
    {
      situation: 'Suresh कडून अर्धी cash आणि अर्धे credit देऊन AC buy केला',
      accountsCreated: 'AC Account + Cash Account + Suresh Account',
    },
    {
      situation: 'HDFC Bank मध्ये cash deposit केली',
      accountsCreated: 'HDFC Bank Account + Cash Account',
    },
  ],
  classificationTable: [
    {
      category: 'Person (Creditors & Debtors)',
      realWorldExamples: 'Rahul, Suresh, Mohan, Customers, Vendors',
      accountsToCreate: 'Rahul A/c, Suresh A/c, Mohan A/c',
    },
    {
      category: 'Money (Liquid Cash & Bank)',
      realWorldExamples: 'Drawer मधली Cash, State Bank of India, HDFC Bank',
      accountsToCreate: 'Cash A/c, SBI Bank A/c, HDFC Bank A/c',
    },
    {
      category: 'Asset / Property (Fixed Assets)',
      realWorldExamples: 'Computer, Mobile Phone, AC, Machinery, Furniture',
      accountsToCreate: 'Computer A/c, Mobile A/c, Furniture A/c',
    },
    {
      category: 'Expense (खर्च / Costs)',
      realWorldExamples: 'Shop Rent, Staff Salary, Cleaning, Electricity',
      accountsToCreate: 'Rent A/c, Salary A/c, Cleaning A/c',
    },
    {
      category: 'Income (कमाई / Earnings)',
      realWorldExamples: 'मिळालेले Commission, Bank Interest, Sales Revenue',
      accountsToCreate: 'Commission A/c, Interest A/c, Sales A/c',
    },
  ],
};

export const TYPES_NOTES_MR: TypesNotesData = {
  title: 'Types of Accounts & Golden Rules',
  subtitle: 'Accounting मधले 3 महत्वाचे account types (Personal, Real, Nominal) आणि Bookkeeping चे Golden Rules.',
  section1: {
    heading: '1. Introduction to Account Classification',
    intro: 'Accounting मध्ये प्रत्येक account ला त्याच्या nature आणि purpose नुसार तीन मुख्य types मध्ये divide केले जाते:',
    table: [
      {
        type: 'Personal Account',
        relatesTo: 'Persons / Parties (व्यक्ती, companies, banks)',
      },
      {
        type: 'Real Account',
        relatesTo: 'Assets / Property / Things (business च्या मालकीच्या वस्तू)',
      },
      {
        type: 'Nominal Account',
        relatesTo: 'Expenses, Losses, Incomes आणि Gains',
      },
    ],
  },
  section2: {
    heading: '2. Personal Account',
    meaning:
      '"Personal" म्हणजे persons (व्यक्तींशी) संबंधित account. यामध्ये फक्त माणसेच नाहीत, तर individuals, companies, firms, organizations आणि banks सुद्धा येतात.',
    subtypes: [
      {
        title: 'Natural Persons (Human beings)',
        desc: 'जिवंत माणसे ज्यांच्यासोबत business व्यवहार करतो.',
        examples: ["Ram's A/c", "Sagar's A/c", "Ankit's A/c"],
      },
      {
        title: 'Artificial Persons (Created by law)',
        desc: 'कायद्याने (by law) ओळख असलेल्या संस्था किंवा companies, ज्यांची स्वतःची वेगळी legal identity असते.',
        examples: ['ABC Pvt. Ltd. A/c', 'State Bank of India A/c', 'Tata Motors Ltd. A/c'],
      },
      {
        title: 'Representative Personal A/c',
        desc: 'हे accounts बघायला nominal वाटतात, पण प्रत्यक्षात ते अशा persons ला represent करतात ज्यांना पैसे द्यायचे आहेत किंवा ज्यांच्याकडून पैसे मिळायचे आहेत.',
        examples: [
          'Outstanding Salary A/c (employees ना द्यायची बाकी salary)',
          'Prepaid Rent A/c (landlord ला advance मध्ये दिलेले rent)',
          'Accrued Interest A/c (कमावलेले पण अजून न मिळालेले interest)',
        ],
        note: 'इथे account चे नाव माणसाचे नाही, पण ते अशा person ला represent करते ज्याला आपण पैसे देणार आहोत किंवा ज्याच्याकडून पैसे घेणार आहोत.',
      },
    ],
    goldenRule: {
      rule: 'Debit the receiver, Credit the giver',
      detail1: 'जर कोणाला benefit मिळत असेल (receiver) → त्याचे account Debit करा',
      detail2: 'जर कोणी benefit देत असेल (giver) → त्याचे account Credit करा',
    },
    examples: [
      {
        title: 'Example 1: You paid ₹10,000 to Ramesh',
        explanation:
          'Ramesh पैसे घेणारा (receiver) आहे → म्हणून Ramesh A/c Debit करा. आपल्याकडून Cash बाहेर जात आहे → म्हणून Cash A/c Credit करा.',
        entry: 'Ramesh A/c Dr ₹10,000 | To Cash A/c Cr ₹10,000',
      },
      {
        title: 'Example 2: You received ₹5,000 from Anita',
        explanation:
          'Anita business ला पैसे देणारी (giver) आहे → म्हणून Anita A/c Credit होईल. Business मध्ये Cash येत आहे → म्हणून Cash A/c Debit होईल.',
        entry: 'Cash A/c Dr ₹5,000 | To Anita A/c Cr ₹5,000',
      },
    ],
  },
  section3: {
    heading: '3. Real Account',
    meaning:
      '"Real" म्हणजे property, assets आणि business च्या मालकीच्या गोष्टी. हे accounts दाखवतात की business कडे स्वतःचे काय resources आहेत.',
    types: [
      {
        title: 'Tangible Assets (can be seen & touched)',
        items: [
          'Building A/c',
          'Furniture A/c',
          'Machinery A/c',
          'Vehicle A/c',
          'Land A/c',
          'Inventory / Stock A/c',
          'Cash A/c',
        ],
      },
      {
        title: 'Intangible Assets (cannot be physically touched, but valuable)',
        items: ['Goodwill A/c', 'Patents A/c', 'Trademark A/c', 'Copyright A/c', 'Software A/c'],
      },
    ],
    goldenRule: {
      rule: 'Debit what comes in, Credit what goes out',
      detail1: 'कोणतेही Asset business मध्ये आले → ते asset Debit करा',
      detail2: 'कोणतेही Asset business मधून बाहेर गेले → ते asset Credit करा',
    },
    examples: [
      {
        title: 'Example 1: Bought furniture for cash ₹20,000',
        explanation:
          'Furniture business मध्ये येत आहे → Furniture A/c Debit करा. Cash बाहेर जात आहे → Cash A/c Credit करा.',
        entry: 'Furniture A/c Dr ₹20,000 | To Cash A/c Cr ₹20,000',
      },
      {
        title: 'Example 2: Sold a machine for cash ₹30,000',
        explanation:
          'Machine business मधून बाहेर जात आहे → Machine A/c Credit करा. Cash आत येत आहे → Cash A/c Debit करा.',
        entry: 'Cash A/c Dr ₹30,000 | To Machine A/c Cr ₹30,000',
      },
    ],
  },
  section4: {
    heading: '4. Nominal Account',
    meaning:
      '"Nominal" म्हणजे income, expense, gain आणि loss शी संबंधित accounts. हे temporary accounts असतात (एका financial year साठी). Year-end ला यांचा balance Profit & Loss A/c मध्ये transfer करून close केला जातो.',
    categories: [
      {
        title: 'Expenses',
        items: [
          'Rent A/c',
          'Salary A/c',
          'Wages A/c',
          'Electricity Expense A/c',
          'Printing & Stationery A/c',
        ],
      },
      {
        title: 'Losses',
        items: ['Loss by Fire A/c', 'Bad Debts A/c', 'Loss on Sale of Asset A/c'],
      },
      {
        title: 'Incomes',
        items: ['Commission Received A/c', 'Interest Received A/c', 'Rent Received A/c'],
      },
      {
        title: 'Gains',
        items: ['Profit on Sale of Asset A/c', 'Discount Received A/c'],
      },
    ],
    goldenRule: {
      rule: 'Debit all Expenses & Losses, Credit all Incomes & Gains',
      detail1: 'Expense किंवा Loss झाला → Debit करा',
      detail2: 'Income किंवा Gain मिळाला → Credit करा',
    },
    examples: [
      {
        title: 'Example 1: Paid salary ₹15,000',
        explanation:
          'Salary हा Expense आहे → Salary A/c Debit करा. Cash बाहेर जात आहे → Cash A/c Credit करा.',
        entry: 'Salary A/c Dr ₹15,000 | To Cash A/c Cr ₹15,000',
      },
      {
        title: 'Example 2: Received interest from bank ₹1,000',
        explanation:
          'Interest Received हे Income आहे → Interest Received A/c Credit करा. Cash/Bank मध्ये पैसे येत आहेत → Bank/Cash A/c Debit करा.',
        entry: 'Bank/Cash A/c Dr ₹1,000 | To Interest Received A/c Cr ₹1,000',
      },
    ],
  },
  section5: {
    heading: '5. Quick Comparison Table',
    table: [
      {
        type: 'Personal',
        relatesTo: 'Persons / Parties (व्यक्ती व संस्था)',
        examples: 'Ram A/c, SBI A/c, Outstanding Salary A/c',
        goldenRule: 'Debit the receiver, Credit the giver',
      },
      {
        type: 'Real',
        relatesTo: 'Assets / Properties / Things (मालमत्ता)',
        examples: 'Cash, Furniture, Building, Goodwill',
        goldenRule: 'Debit what comes in, Credit what goes out',
      },
      {
        type: 'Nominal',
        relatesTo: 'Expenses, Losses, Incomes आणि Gains',
        examples: 'Salary, Rent, Commission, Interest',
        goldenRule: 'Debit expenses & losses, Credit incomes & gains',
      },
    ],
  },
  section6: {
    heading: '6. How These 3 Types Cover Everything',
    intro: 'Business च्या books मधले प्रत्येक account या तीनपैकी कोणत्या ना कोणत्या एका category मध्ये नक्की बसते:',
    table: [
      {
        account: 'Capital A/c',
        classification: 'Personal',
        reason: 'Owner ही एक person आहे',
      },
      {
        account: 'Debtors A/c',
        classification: 'Personal',
        reason: 'Customers हे persons असतात',
      },
      {
        account: 'Creditors A/c',
        classification: 'Personal',
        reason: 'Suppliers हे persons असतात',
      },
      {
        account: 'Cash A/c',
        classification: 'Real',
        reason: 'Business चे Asset (Property) आहे',
      },
      {
        account: 'Bank A/c',
        classification: 'Personal',
        reason: 'Bank ही artificial person आहे',
      },
      {
        account: 'Vehicle A/c',
        classification: 'Real',
        reason: 'Tangible Asset आहे',
      },
      {
        account: 'Rent A/c',
        classification: 'Nominal',
        reason: 'Business चा Expense आहे',
      },
      {
        account: 'Commission Received A/c',
        classification: 'Nominal',
        reason: 'Business चे Income आहे',
      },
    ],
  },
  goldenRulesSummary: [
    {
      type: 'Personal',
      rule: 'Debit the receiver, Credit the giver',
    },
    {
      type: 'Real',
      rule: 'Debit what comes in, Credit what goes out',
    },
    {
      type: 'Nominal',
      rule: 'Debit all expenses & losses, Credit all incomes & gains',
    },
  ],
};
