/**
 * Conversational Marathi-English ("Minglish") overlays for all 80 interactive quiz items:
 * - 40 MCQs in Session 2.2 Account Identification Quiz (Part A 1–20 + Part B 1–20)
 * - 40 Questions in Session 3.2 Ledger Classification Quiz (1–40)
 *
 * Keeps all Tally ledger names, account types, and common English words in English script.
 */

export interface AccountMcqMarathi {
  transactionText: string;
  explanation: string;
  keyTakeaway?: string;
}

export interface TypesMcqMarathi {
  transactionText: string;
  ledger1Reason: string;
  ledger2Reason: string;
  explanation: string;
}

export const ACCOUNT_QUIZ_MR: Record<string, AccountMcqMarathi> = {
  // ======================== PART A (20 BASIC MCQs) ========================
  'part-a-1': {
    transactionText: 'SBI Bank मध्ये ₹10,000 cash deposit केली.',
    explanation:
      'Business च्या cash box मधून cash बाहेर जाते (Cash A/c) आणि bank account मध्ये जमा होते (SBI Bank A/c). इथे goods buy किंवा sell केलेले नाहीत, त्यामुळे Sales आणि Purchase involve नाहीत.',
    keyTakeaway: 'Cash Account आणि SBI Bank Account हे दोन affected accounts आहेत.',
  },
  'part-a-2': {
    transactionText: 'Office use साठी HDFC Bank मधून ₹5,000 withdraw केले.',
    explanation:
      'Bank मधून पैसे काढल्यामुळे office च्या cash drawer मध्ये physical cash येते (Cash A/c) आणि business चा bank balance कमी होतो (HDFC Bank A/c).',
    keyTakeaway: 'हा Contra transaction आहे जो HDFC Bank Account आणि Cash Account ला affect करतो.',
  },
  'part-a-3': {
    transactionText: 'Rent साठी ₹2,000 cash pay केले.',
    explanation:
      'Office साठी दिलेले Rent हा business expense आहे (Rent A/c), आणि payment रोख पैशात केले आहे (Cash A/c).',
    keyTakeaway: 'Expense (Rent A/c) आणि Cash outflow (Cash A/c).',
  },
  'part-a-4': {
    transactionText: 'Suresh (creditor) ला cheque ने ₹3,000 pay केले.',
    explanation:
      'Suresh हा creditor आहे ज्याला payment मिळतेय (Suresh A/c), आणि payment cheque ने केल्यामुळे पैसे Bank A/c मधून जातात, physical cash मधून नाही.',
    keyTakeaway: 'Personal Account (Suresh) आणि Bank Account (Cheque).',
  },
  'part-a-5': {
    transactionText: 'Rahul (debtor) कडून ₹4,000 cash receive केली.',
    explanation:
      'Cash drawer मध्ये cash येतेय (Cash A/c) आणि debtor Rahul त्याचे जुने देणे देत आहे (Rahul A/c).',
    keyTakeaway: 'Cash Account आणि Rahul Account.',
  },
  'part-a-6': {
    transactionText: '₹1,500 commission cash मध्ये receive झाले.',
    explanation:
      'मिळालेले Commission हे business चे income आहे (Commission A/c), आणि ते हातात cash स्वरूपात आले आहे (Cash A/c).',
    keyTakeaway: 'Asset inflow (Cash A/c) आणि Income (Commission A/c).',
  },
  'part-a-7': {
    transactionText: 'Mohan कडून ₹8,000 चे goods credit वर purchase केले.',
    explanation:
      'Resale साठी घेतलेले goods Purchase A/c मध्ये record होतात. हे credit वर घेतले असल्यामुळे Mohan हा creditor बनतो (Mohan A/c). इथे cash दिलेली नाही.',
    keyTakeaway: 'Purchase Account आणि Mohan Account.',
  },
  'part-a-8': {
    transactionText: '₹12,000 cash देऊन furniture purchase केले.',
    explanation:
      'Furniture हे office use साठीचे fixed asset आहे (म्हणून Furniture A/c, Purchase A/c नाही—Purchase A/c फक्त resale च्या goods साठी असते), आणि लगेच cash pay केली आहे (Cash A/c).',
    keyTakeaway: 'Fixed Asset (Furniture A/c) आणि Cash Account.',
  },
  'part-a-9': {
    transactionText: 'Suresh ला ₹6,000 चे goods credit वर sell केले.',
    explanation:
      'विकलेले goods Sales A/c मध्ये book होतात. Suresh ने अजून पैसे दिलेले नाहीत, त्यामुळे Suresh आपला Debtor बनतो (Suresh A/c).',
    keyTakeaway: 'Sales Account आणि Suresh Account.',
  },
  'part-a-10': {
    transactionText: '₹2,500 cash मध्ये goods sell केले.',
    explanation:
      'Goods विकल्यावर लगेच cash मिळाली (Cash A/c), आणि विक्रीचे revenue Sales A/c मध्ये record होते.',
    keyTakeaway: 'Cash Account आणि Sales Account.',
  },
  'part-a-11': {
    transactionText: 'Bank of India मध्ये ₹7,000 cash deposit केली.',
    explanation:
      'हातातली cash कमी होते (Cash A/c) आणि Bank of India मधला balance वाढतो (Bank of India A/c).',
    keyTakeaway: 'Cash Account आणि Bank of India Account.',
  },
  'part-a-12': {
    transactionText: 'Wages साठी ₹1,200 cash pay केले.',
    explanation:
      'Workers ना दिलेले Wages हा operating expense आहे (Wages A/c), आणि ते cash मधून pay केले आहे (Cash A/c).',
    keyTakeaway: 'Cash Account आणि Wages Account.',
  },
  'part-a-13': {
    transactionText: 'Mohan (debtor) कडून ₹5,000 चा cheque receive झाला.',
    explanation:
      'मिळालेला cheque bank मध्ये जातो (Bank A/c), आणि Mohan हा cheque देणारा debtor आहे (Mohan A/c). इथे cash involve नाही.',
    keyTakeaway: 'Bank (Cheque) Account आणि Mohan Account.',
  },
  'part-a-14': {
    transactionText: 'Dell कडून ₹25,000 चा computer credit वर purchase केला.',
    explanation:
      'Computer हे office कामासाठीचे long-term fixed asset आहे (Computer A/c), आणि ते supplier Dell कडून credit वर घेतले आहे (Dell A/c).',
    keyTakeaway: 'Fixed Asset (Computer A/c) आणि Creditor (Dell A/c).',
  },
  'part-a-15': {
    transactionText: 'जुनी machinery ₹10,000 cash मध्ये sell केली.',
    explanation:
      'Asset विकल्यामुळे cash आत येते (Cash A/c) आणि machinery asset चा balance कमी होतो (Machinery A/c). लक्षात ठेवा: Sales A/c फक्त regular goods साठी असते, fixed assets साठी नाही.',
    keyTakeaway: 'Cash Account आणि Machinery Account.',
  },
  'part-a-16': {
    transactionText: 'ICICI Bank मधून ₹3,000 withdraw केले.',
    explanation:
      'Office साठी bank मधून cash काढल्यावर Cash in hand वाढते (Cash A/c) आणि ICICI Bank चा balance कमी होतो (ICICI Bank A/c).',
    keyTakeaway: 'ICICI Bank Account आणि Cash Account.',
  },
  'part-a-17': {
    transactionText: 'Electricity bill साठी ₹4,500 cheque ने pay केले.',
    explanation:
      'Electricity हा office चा utility expense आहे (Electricity A/c), आणि payment cheque ने केल्यामुळे bank मधून clear होते (Bank A/c).',
    keyTakeaway: 'Bank (Cheque) Account आणि Electricity Account.',
  },
  'part-a-18': {
    transactionText: 'Fixed deposit वर ₹2,000 interest cash मध्ये receive झाले.',
    explanation:
      'Investment वर मिळालेले Interest हे business चे income आहे (Interest A/c), आणि ते physical cash मध्ये मिळाले आहे (Cash A/c).',
    keyTakeaway: 'Cash Account आणि Interest Account.',
  },
  'part-a-19': {
    transactionText: 'Suresh कडून ₹15,000 चे goods credit वर purchase केले.',
    explanation:
      'Resale साठी घेतलेले goods Purchase A/c मध्ये record होतात, आणि credit supplier असल्यामुळे Suresh A/c affect होते.',
    keyTakeaway: 'Purchase Account आणि Suresh Account.',
  },
  'part-a-20': {
    transactionText: 'Canara Bank मध्ये ₹6,000 cash deposit केली.',
    explanation:
      'हातातली cash कमी होते (Cash A/c) आणि Canara Bank मधला balance वाढतो (Canara Bank A/c).',
    keyTakeaway: 'Cash Account आणि Canara Bank Account.',
  },

  // ======================== PART B (20 ADVANCED MCQs) ========================
  'part-b-1': {
    transactionText: '10% discount वर ₹8,000 चे goods cash मध्ये purchase केले.',
    explanation:
      'Goods purchase केल्यामुळे Purchase A/c (₹8,000) affect होते. प्रत्यक्षात ₹7,200 cash pay केली (Cash A/c), आणि ₹800 ची सूट Discount Received A/c मध्ये record होते.',
    keyTakeaway: 'Purchase A/c, Cash A/c आणि Discount Received A/c.',
  },
  'part-b-2': {
    transactionText: '5% discount वर ₹10,000 चे goods cash मध्ये sell केले.',
    explanation:
      'Goods विकल्यामुळे Sales A/c (₹10,000) affect होते. प्रत्यक्षात ₹9,500 cash मिळाली (Cash A/c), आणि customer ला दिलेली ₹500 सूट Discount Allowed A/c मध्ये expense म्हणून record होते.',
    keyTakeaway: 'Cash A/c, Sales A/c आणि Discount Allowed A/c.',
  },
  'part-b-3': {
    transactionText: '₹5,000 च्या full settlement मध्ये Suresh ला ₹4,500 cash pay केली.',
    explanation:
      'Creditor Suresh चे पूर्ण ₹5,000 account settle होते (Suresh A/c), प्रत्यक्ष cash ₹4,500 गेली (Cash A/c), आणि ₹500 ची सूट मिळाल्यामुळे ते income म्हणून Discount Received A/c मध्ये जाते.',
    keyTakeaway: 'Suresh A/c, Cash A/c आणि Discount Received A/c.',
  },
  'part-b-4': {
    transactionText: '₹4,000 च्या full settlement मध्ये Rahul कडून ₹3,800 cash receive केली.',
    explanation:
      'प्रत्यक्षात ₹3,800 cash आली (Cash A/c), Rahul चे पूर्ण ₹4,000 dues close होतात (Rahul A/c), आणि दिलेली ₹200 सूट Discount Allowed A/c मध्ये book होते.',
    keyTakeaway: 'Cash A/c, Rahul A/c आणि Discount Allowed A/c.',
  },
  'part-b-5': {
    transactionText: 'Mohan कडून ₹20,000 चे goods purchase केले; ₹8,000 cash लगेच pay केली.',
    explanation:
      'Total purchase ₹20,000 चे आहे (Purchase A/c). लगेच ₹8,000 cash दिली (Cash A/c), आणि उरलेले ₹12,000 Mohan ला देणे बाकी राहतात (Mohan A/c).',
    keyTakeaway: 'Purchase A/c, Mohan A/c आणि Cash A/c.',
  },
  'part-b-6': {
    transactionText: 'Suresh ला ₹15,000 चे goods sell केले; ₹5,000 cash लगेच receive झाली.',
    explanation:
      'Total sales ₹15,000 आहे (Sales A/c). लगेच ₹5,000 cash मिळाली (Cash A/c), आणि उरलेले ₹10,000 Suresh कडून येणे बाकी राहतात (Suresh A/c).',
    keyTakeaway: 'Sales A/c, Suresh A/c आणि Cash A/c.',
  },
  'part-b-7': {
    transactionText: 'HDFC Bank मध्ये ₹10,000 cash deposit केली; bank ने ₹100 charges कापले.',
    explanation:
      'Business मधून ₹10,000 cash गेली (Cash A/c), HDFC Bank account मध्ये रक्कम जमा होते (HDFC Bank A/c), आणि bank ने कापलेले ₹100 हा expense आहे (Bank Charges A/c).',
    keyTakeaway: 'Cash A/c, HDFC Bank A/c आणि Bank Charges A/c.',
  },
  'part-b-8': {
    transactionText: 'Rahul insolvent झाला; ₹5,000 देण्यापैकी फक्त ₹2,000 cash मिळाले.',
    explanation:
      '₹2,000 cash recover झाली (Cash A/c), न मिळणारे ₹3,000 हा business loss म्हणून Bad Debts A/c मध्ये book होतो, आणि Rahul चे ₹5,000 चे account close होते (Rahul A/c).',
    keyTakeaway: 'Cash A/c, Bad Debts A/c आणि Rahul A/c.',
  },
  'part-b-9': {
    transactionText:
      '₹50,000 cash ने business start केला, ₹1,00,000 चे bank loan घेतले आणि ₹1,20,000 ची machinery purchase केली.',
    explanation:
      'इथे चार accounts affect होतात: Capital A/c (owner चे ₹50,000), Bank Loan A/c (₹1,00,000 liability), Cash A/c (पैसे हाताळण्यासाठी), आणि Machinery A/c (₹1,20,000 चे asset).',
    keyTakeaway: 'Capital A/c, Bank Loan A/c, Cash A/c आणि Machinery A/c.',
  },
  'part-b-10': {
    transactionText: 'Della कडून ₹30,000 चे furniture purchase केले; ₹10,000 cash दिले आणि बाकी credit वर.',
    explanation:
      '₹30,000 चे furniture asset आले (Furniture A/c), ₹10,000 लगेच cash दिली (Cash A/c), आणि उरलेले ₹20,000 vendor Della ला देणे बाकी आहेत (Della A/c).',
    keyTakeaway: 'Furniture A/c, Cash A/c आणि Della A/c.',
  },
  'part-b-11': {
    transactionText: 'जुनी machinery ₹8,000 cash मध्ये sell केली (book value ₹10,000 होती).',
    explanation:
      '₹8,000 cash मिळाली (Cash A/c), ₹10,000 book value ची machinery बाहेर गेली (Machinery A/c), आणि झालेला ₹2,000 चा तोटा Loss on Sale of Machinery A/c मध्ये record होतो.',
    keyTakeaway: 'Cash A/c, Machinery A/c आणि Loss on Sale A/c.',
  },
  'part-b-12': {
    transactionText: '₹10,000 चे goods plus 18% GST cash मध्ये sell केले.',
    explanation:
      'Total ₹11,800 cash collect झाली (Cash A/c), goods ची किंमत ₹10,000 Sales A/c मध्ये जाते, आणि government साठी collect केलेला ₹1,800 tax Output GST A/c मध्ये record होतो.',
    keyTakeaway: 'Cash A/c, Sales A/c आणि Output GST A/c.',
  },
  'part-b-13': {
    transactionText: 'Mohan कडून ₹8,000 चे goods plus 18% GST credit वर purchase केले.',
    explanation:
      'Goods ची net किंमत ₹8,000 (Purchase A/c), भरलेला ₹1,440 tax credit साठी Input GST A/c मध्ये जातो, आणि Mohan ला एकूण ₹9,440 देणे बाकी राहते (Mohan A/c).',
    keyTakeaway: 'Purchase A/c, Input GST A/c आणि Mohan A/c.',
  },
  'part-b-14': {
    transactionText: '₹1,00,000 cash, ₹50,000 furniture आणि ₹2,00,000 machinery घेऊन business start केला.',
    explanation:
      'Owner ने तीन assets आणले: Cash (₹1,00,000), Furniture (₹50,000), आणि Machinery (₹2,00,000). या सर्वांची एकूण बेरीज ₹3,50,000 Capital A/c मध्ये जाते.',
    keyTakeaway: 'Capital A/c, Cash A/c, Furniture A/c आणि Machinery A/c.',
  },
  'part-b-15': {
    transactionText:
      '₹50,000 cash, ₹20,000 furniture, ₹80,000 machinery आणि ₹1,50,000 building घेऊन business start केला.',
    explanation:
      'चारही incoming assets (Cash ₹50k, Furniture ₹20k, Machinery ₹80k, Building ₹1.5L) त्यांच्या वेगवेगळ्या accounts मध्ये येतात, आणि एकूण ₹3,00,000 value Capital A/c मध्ये record होते.',
    keyTakeaway: 'Capital A/c, Cash A/c, Furniture A/c, Machinery A/c आणि Building A/c.',
  },
  'part-b-16': {
    transactionText: 'Cheque ने ₹10,000 salary pay केली; त्यातून ₹500 advance tax deduct केला.',
    explanation:
      'Total salary expense ₹10,000 आहे (Salary A/c), bank मधून net ₹9,500 गेले (Bank A/c), आणि कापलेले ₹500 tax Advance Tax / TDS A/c मध्ये record होतात.',
    keyTakeaway: 'Salary A/c, Bank (Cheque) A/c आणि Advance Tax A/c.',
  },
  'part-b-17': {
    transactionText: 'Owner ने personal use साठी ₹5,000 cash आणि ₹2,000 चे goods withdraw केले.',
    explanation:
      'Owner ने स्वतःसाठी एकूण ₹7,000 काढले (Drawings A/c). त्यापैकी ₹5,000 cash होती (Cash A/c), आणि cost price ने घेतलेले ₹2,000 चे goods Purchase A/c मधून कमी होतात.',
    keyTakeaway: 'Drawings A/c, Cash A/c आणि Purchase A/c.',
  },
  'part-b-18': {
    transactionText: 'Suresh कडून ₹12,000 चे goods purchase केले; ₹5,000 cheque ने दिले आणि बाकी credit वर.',
    explanation:
      'Total purchase ₹12,000 आहे (Purchase A/c). दिलेल्या cheque मुळे bank balance ₹5,000 ने कमी होतो (Bank A/c), आणि उरलेले ₹7,000 Suresh ला देणे बाकी राहतात (Suresh A/c).',
    keyTakeaway: 'Purchase A/c, Bank (Cheque) A/c आणि Suresh A/c.',
  },
  'part-b-19': {
    transactionText: 'Rahul ला ₹18,000 चे goods sell केले; ₹6,000 cheque ने मिळाले आणि बाकी credit वर.',
    explanation:
      'Total sales ₹18,000 आहे (Sales A/c). मिळालेला ₹6,000 चा cheque bank मध्ये जातो (Bank A/c), आणि उरलेले ₹12,000 debtor Rahul कडून येणे बाकी राहतात (Rahul A/c).',
    keyTakeaway: 'Sales A/c, Bank (Cheque) A/c आणि Rahul A/c.',
  },
  'part-b-20': {
    transactionText: 'ICICI Bank मध्ये ₹15,000 cash deposit केली; bank ने ₹200 interest दिले.',
    explanation:
      'Business मधून ₹15,000 cash गेली (Cash A/c), ICICI Bank चा balance deposit + interest ने वाढतो (ICICI Bank A/c), आणि मिळालेले ₹200 Interest Received A/c मध्ये income म्हणून जातात.',
    keyTakeaway: 'Cash A/c, ICICI Bank A/c आणि Interest Received A/c.',
  },
};

export const TYPES_QUIZ_MR: Record<string, TypesMcqMarathi> = {
  'types-q-1': {
    transactionText: 'Bank मध्ये ₹40,000 cash deposit केली.',
    ledger1Reason: 'Cash हे business च्या मालकीचे tangible liquid asset आहे.',
    ledger2Reason: 'Bank ही कायद्याने तयार झालेली artificial person / financial entity आहे.',
    explanation: 'Cash हे Real account (asset) आहे. Bank हे Personal account (artificial person) आहे.',
  },
  'types-q-2': {
    transactionText: '₹20,000 cash देऊन furniture purchase केले.',
    ledger1Reason: 'Furniture हे business चे physical fixed asset आहे.',
    ledger2Reason: 'Cash हे tangible liquid asset आहे जे बाहेर जात आहे.',
    explanation: 'Furniture आणि Cash दोन्ही tangible assets आहेत, त्यामुळे दोन्ही Real accounts आहेत.',
  },
  'types-q-3': {
    transactionText: 'Cheque ने ₹15,000 salary pay केली.',
    ledger1Reason: 'Salary हा staff ला दिलेला business operating expense आहे.',
    ledger2Reason: 'Bank ही artificial person आहे जिच्यामार्फत payment clear होते.',
    explanation: 'Salary हे Nominal (Expense) आहे. Bank हे Personal (Artificial person) आहे.',
  },
  'types-q-4': {
    transactionText: '₹5,000 commission cash मध्ये receive झाले.',
    ledger1Reason: 'Commission received हे business ने कमावलेले income आहे.',
    ledger2Reason: 'Cash हे tangible asset आहे जे business मध्ये येत आहे.',
    explanation: 'Commission Received हे Nominal (Income) आहे. Cash हे Real (Asset) आहे.',
  },
  'types-q-5': {
    transactionText: 'Ramesh ला ₹10,000 चे goods credit वर sell केले.',
    ledger1Reason: 'Ramesh हा natural person (customer / debtor) आहे.',
    ledger2Reason: 'Sales म्हणजे goods विकून मिळणारे trading revenue / income.',
    explanation: 'Ramesh हे Personal (Natural person) आहे. Sales हे Nominal (Income) आहे.',
  },
  'types-q-6': {
    transactionText: 'Suresh कडून ₹8,000 चे goods credit वर purchase केले.',
    ledger1Reason: 'Resale साठी घेतलेल्या goods वरचा खर्च म्हणजे Purchases (Expense).',
    ledger2Reason: 'Suresh हा natural person (supplier / creditor) आहे.',
    explanation: 'Purchases हे Nominal (Expense) आहे. Suresh हे Personal (Person) आहे.',
  },
  'types-q-7': {
    transactionText: '₹6,000 rent cash ने pay केले.',
    ledger1Reason: 'Rent हा shop/office जागेसाठी येणारा operating expense आहे.',
    ledger2Reason: 'Cash हे business चे tangible asset आहे.',
    explanation: 'Rent हे Nominal (Expense) आहे. Cash हे Real (Asset) आहे.',
  },
  'types-q-8': {
    transactionText: 'Bank कडून ₹1,000 interest receive झाले.',
    ledger1Reason: 'Interest received हे deposits वर मिळालेले income आहे.',
    ledger2Reason: 'Bank ही artificial corporate entity (person) आहे.',
    explanation: 'Interest Received हे Nominal (Income) आहे. Bank हे Personal (Artificial person) आहे.',
  },
  'types-q-9': {
    transactionText: 'Office use साठी bank मधून ₹5,000 cash withdraw केली.',
    ledger1Reason: 'Cash हे office मध्ये येणारे tangible asset आहे.',
    ledger2Reason: 'Bank ही artificial legal person आहे जिच्याकडून पैसे मिळत आहेत.',
    explanation: 'Cash हे Real (Asset) आहे. Bank हे Personal (Artificial person) आहे.',
  },
  'types-q-10': {
    transactionText: '₹1,00,000 cash capital म्हणून invest केले.',
    ledger1Reason: 'Capital हे business मध्ये पैसे टाकणाऱ्या owner (proprietor) ला represent करते.',
    ledger2Reason: 'Cash हे business मध्ये येणारे tangible asset आहे.',
    explanation: 'Capital हे Personal (Owner चे representative) आहे. Cash हे Real (Asset) आहे.',
  },
  'types-q-11': {
    transactionText: 'Cheque ने ₹50,000 ची machinery buy केली.',
    ledger1Reason: 'Machinery हे business चे physical fixed asset आहे.',
    ledger2Reason: 'Bank ही cheque चा payment करणारी artificial person आहे.',
    explanation: 'Machinery हे Real (Asset) आहे. Bank हे Personal (Artificial person) आहे.',
  },
  'types-q-12': {
    transactionText: '₹2,000 electricity bill cash मध्ये pay केले.',
    ledger1Reason: 'Electricity bill हा रोजचा operating utility expense आहे.',
    ledger2Reason: 'Cash हे बाहेर जाणारे tangible asset आहे.',
    explanation: 'Electricity Expense हे Nominal (Expense) आहे. Cash हे Real (Asset) आहे.',
  },
  'types-q-13': {
    transactionText: 'Debtor Anita कडून ₹5,000 cash receive झाली.',
    ledger1Reason: 'Cash हे मिळालेले tangible asset आहे.',
    ledger2Reason: 'Anita ही natural person (customer / debtor) आहे.',
    explanation: 'Cash हे Real (Asset) आहे. Anita हे Personal (Natural person) आहे.',
  },
  'types-q-14': {
    transactionText: 'Creditor Suresh ला cheque ने ₹8,000 pay केले.',
    ledger1Reason: 'Suresh हा natural person (supplier / creditor) आहे.',
    ledger2Reason: 'Bank ही cheque pay करणारी artificial person आहे.',
    explanation: 'Suresh (natural person) आणि Bank (artificial person) दोन्ही Personal accounts आहेत.',
  },
  'types-q-15': {
    transactionText: 'जुने furniture ₹3,000 cash मध्ये sell केले.',
    ledger1Reason: 'Cash हे मिळालेले tangible liquid asset आहे.',
    ledger2Reason: 'Furniture हे business मधून बाहेर जाणारे physical asset आहे.',
    explanation: 'Cash आणि Furniture दोन्ही tangible assets आहेत, म्हणून दोन्ही Real accounts आहेत.',
  },
  'types-q-16': {
    transactionText: '₹4,000 wages cash मध्ये pay केले.',
    ledger1Reason: 'Workers ना दिलेले wages हा direct operating expense आहे.',
    ledger2Reason: 'Cash हे बाहेर जाणारे tangible asset आहे.',
    explanation: 'Wages हे Nominal (Expense) आहे. Cash हे Real (Asset) आहे.',
  },
  'types-q-17': {
    transactionText: '₹7,000 rent cash मध्ये receive झाले.',
    ledger1Reason: 'Rent received हे business ने कमावलेले income आहे.',
    ledger2Reason: 'Cash हे जमा झालेले tangible asset आहे.',
    explanation: 'Rent Received हे Nominal (Income) आहे. Cash हे Real (Asset) आहे.',
  },
  'types-q-18': {
    transactionText: '₹1,500 commission cash ने pay केले.',
    ledger1Reason: 'Agents ना दिलेले commission हा business expense आहे.',
    ledger2Reason: 'Cash हे बाहेर जाणारे tangible asset आहे.',
    explanation: 'Commission Paid हे Nominal (Expense) आहे. Cash हे Real (Asset) आहे.',
  },
  'types-q-19': {
    transactionText: '₹500 cash देऊन stationery purchase केली.',
    ledger1Reason: 'Office मध्ये वापरली जाणारी stationery हा expense मानला जातो.',
    ledger2Reason: 'Cash हे बाहेर जाणारे tangible asset आहे.',
    explanation: 'Printing & Stationery हे Nominal (Expense) आहे. Cash हे Real (Asset) आहे.',
  },
  'types-q-20': {
    transactionText: '₹2,000 bad debts write off केले (Ramesh).',
    ledger1Reason: 'Bad debts म्हणजे बुडालेले पैसे—हा business साठी loss आहे.',
    ledger2Reason: 'Ramesh हा natural person (debtor) आहे.',
    explanation: 'Bad Debts हे Nominal (Loss) आहे. Ramesh हे Personal (Natural person) आहे.',
  },
  'types-q-21': {
    transactionText: 'Machinery वर ₹5,000 depreciation charge केले.',
    ledger1Reason: 'Depreciation म्हणजे asset च्या वापरामुळे होणारी झीज—हा non-cash expense आहे.',
    ledger2Reason: 'Machinery हे physical capital asset आहे.',
    explanation: 'Depreciation हे Nominal (Expense/Loss) आहे. Machinery हे Real (Asset) आहे.',
  },
  'types-q-22': {
    transactionText: 'Outstanding salary ₹3,000.',
    ledger1Reason: 'Outstanding Salary हे Representative Personal account आहे कारण ते employees ना द्यायची बाकी salary दाखवते.',
    ledger2Reason: 'Salary हा business चा employee expense आहे.',
    explanation: 'Outstanding Salary हे Personal (Representative Personal) आहे. Salary हे Nominal (Expense) आहे.',
  },
  'types-q-23': {
    transactionText: 'Prepaid rent ₹2,000.',
    ledger1Reason: 'Prepaid Rent हे Representative Personal account आहे कारण ते landlord ला advance मध्ये दिलेले पैसे दाखवते.',
    ledger2Reason: 'Rent हा operating expense आहे.',
    explanation: 'Prepaid Rent हे Personal (Representative Personal) आहे. Rent हे Nominal (Expense) आहे.',
  },
  'types-q-24': {
    transactionText: 'Accrued interest ₹1,000.',
    ledger1Reason: 'Accrued Interest हे Representative Personal account आहे कारण ते ज्या party कडून interest मिळायचे बाकी आहे तिला represent करते.',
    ledger2Reason: 'Interest Received हे कमावलेले income आहे.',
    explanation: 'Accrued Interest हे Personal (Representative Personal) आहे. Interest Received हे Nominal (Income) आहे.',
  },
  'types-q-25': {
    transactionText: 'Creditor कडून ₹500 discount receive झाला.',
    ledger1Reason: 'Discount received हा business साठी financial gain / income आहे.',
    ledger2Reason: 'Creditor हा supplier / person आहे ज्याला पैसे द्यायचे होते.',
    explanation: 'Discount Received हे Nominal (Gain/Income) आहे. Creditor हे Personal (Person) आहे.',
  },
  'types-q-26': {
    transactionText: 'Debtor ला ₹300 discount allow केला.',
    ledger1Reason: 'Discount allowed ही customer ला दिलेली सूट (expense) आहे.',
    ledger2Reason: 'Debtor हा customer / person आहे ज्याच्याकडून पैसे येणे बाकी होते.',
    explanation: 'Discount Allowed हे Nominal (Expense) आहे. Debtor हे Personal (Person) आहे.',
  },
  'types-q-27': {
    transactionText: 'आगीत ₹10,000 चे goods जळून नुकसान झाले (Loss by fire).',
    ledger1Reason: 'Loss by fire हा business साठी abnormal loss आहे.',
    ledger2Reason: 'Stock / Inventory हे जळून नष्ट झालेले tangible asset आहे.',
    explanation: 'Loss by Fire हे Nominal (Loss) आहे. Stock हे Real (Asset) आहे.',
  },
  'types-q-28': {
    transactionText: '₹15,000 cash मध्ये goods sell केले.',
    ledger1Reason: 'Cash हे मिळालेले tangible liquid asset आहे.',
    ledger2Reason: 'Sales म्हणजे business चे trading revenue / income.',
    explanation: 'Cash हे Real (Asset) आहे. Sales हे Nominal (Income) आहे.',
  },
  'types-q-29': {
    transactionText: '₹12,000 cash मध्ये goods purchase केले.',
    ledger1Reason: 'Trading stock घेण्यासाठी झालेला खर्च म्हणजे Purchases (Expense).',
    ledger2Reason: 'Cash हे बाहेर जाणारे tangible asset आहे.',
    explanation: 'Purchases हे Nominal (Expense) आहे. Cash हे Real (Asset) आहे.',
  },
  'types-q-30': {
    transactionText: '₹1,000 carriage inward pay केले.',
    ledger1Reason: 'Carriage inward (purchase वरचा वाहतूक खर्च) हा direct expense आहे.',
    ledger2Reason: 'Cash हे बाहेर जाणारे tangible asset आहे.',
    explanation: 'Carriage Inward हे Nominal (Expense) आहे. Cash हे Real (Asset) आहे.',
  },
  'types-q-31': {
    transactionText: '₹1,200 carriage outward pay केले.',
    ledger1Reason: 'Carriage outward (sales च्या delivery चा खर्च) हा indirect selling expense आहे.',
    ledger2Reason: 'Cash हे बाहेर जाणारे tangible asset आहे.',
    explanation: 'Carriage Outward हे Nominal (Expense) आहे. Cash हे Real (Asset) आहे.',
  },
  'types-q-32': {
    transactionText: 'Cheque ने ₹2,000 commission receive झाले.',
    ledger1Reason: 'Bank ही cheque deposit स्वीकारणारी artificial legal person आहे.',
    ledger2Reason: 'Commission received हे कमावलेले income आहे.',
    explanation: 'Bank हे Personal (Artificial person) आहे. Commission Received हे Nominal (Income) आहे.',
  },
  'types-q-33': {
    transactionText: 'Cheque ने ₹3,000 insurance premium pay केला.',
    ledger1Reason: 'Insurance premium हा business चा operating expense आहे.',
    ledger2Reason: 'Bank ही premium pay करणारी artificial person आहे.',
    explanation: 'Insurance हे Nominal (Expense) आहे. Bank हे Personal (Artificial person) आहे.',
  },
  'types-q-34': {
    transactionText: 'Cheque ने ₹5,00,000 ची land purchase केली.',
    ledger1Reason: 'Land हे permanent tangible fixed asset आहे.',
    ledger2Reason: 'Bank ही cheque payment करणारी artificial person आहे.',
    explanation: 'Land हे Real (Asset) आहे. Bank हे Personal (Artificial person) आहे.',
  },
  'types-q-35': {
    transactionText: '₹2,00,000 cash मध्ये building sell केली.',
    ledger1Reason: 'Cash हे मिळालेले tangible asset आहे.',
    ledger2Reason: 'Building हे विकून बाहेर जाणारे tangible fixed asset आहे.',
    explanation: 'Cash आणि Building दोन्ही tangible physical properties आहेत, त्यामुळे दोन्ही Real accounts आहेत.',
  },
  'types-q-36': {
    transactionText: 'Cheque ने ₹10,000 income tax pay केला.',
    ledger1Reason: 'Income tax हा business income वरचा statutory expense मानला जातो.',
    ledger2Reason: 'Bank ही tax चा cheque clear करणारी artificial person आहे.',
    explanation: 'Income Tax हे Nominal (Expense) आहे. Bank हे Personal (Artificial person) आहे.',
  },
  'types-q-37': {
    transactionText: 'Investment वर ₹2,500 interest receive झाले.',
    ledger1Reason: 'Cash हे मिळालेले tangible asset आहे.',
    ledger2Reason: 'Interest received हे कमावलेले income आहे.',
    explanation: 'Cash हे Real (Asset) आहे. Interest Received हे Nominal (Income) आहे.',
  },
  'types-q-38': {
    transactionText: '₹200 bank charges pay केले.',
    ledger1Reason: 'Bank charges ही bank ने लावलेली fee / expense आहे.',
    ledger2Reason: 'Bank ही account मधून charges कापणारी artificial person आहे.',
    explanation: 'Bank Charges हे Nominal (Expense) आहे. Bank हे Personal (Artificial person) आहे.',
  },
  'types-q-39': {
    transactionText: '₹1,000 चे goods free samples म्हणून distribute केले.',
    ledger1Reason: 'Free samples वाटणे हा sales promotion / advertisement expense आहे.',
    ledger2Reason: 'Purchases account cost price ने कमी होते, आणि ते Nominal account आहे.',
    explanation: 'Advertisement (Expense) आणि Purchases (Expense reduction) दोन्ही Nominal accounts आहेत.',
  },
  'types-q-40': {
    transactionText: 'Personal use साठी ₹5,000 cash withdraw केली.',
    ledger1Reason: 'Drawings हे owner (proprietor) ने स्वतःच्या घरगुती वापरासाठी काढलेले पैसे दाखवते.',
    ledger2Reason: 'Cash हे business मधून बाहेर जाणारे tangible asset आहे.',
    explanation: 'Drawings हे Personal (Owner चे personal account) आहे. Cash हे Real (Asset) आहे.',
  },
};
