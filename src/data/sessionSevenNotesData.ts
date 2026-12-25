/**
 * Session 07: Tally Prime Voucher Types — Complete Bilingual Study Notes Data
 *
 * Covers all 8 core Accounting Voucher Types in Tally Prime:
 *   1. Contra (F4)
 *   2. Payment (F5)
 *   3. Receipt (F6)
 *   4. Journal (F7)
 *   5. Sales (F8)
 *   6. Purchase (F9)
 *   7. Credit Note (Alt + F6)
 *   8. Debit Note (Alt + F5)
 *
 * Plus Inventory & Non-Accounting Vouchers overview (Stock Journal, Delivery Note,
 * Receipt Note, Purchase Order, Sales Order, Memorandum).
 *
 * Every single voucher type includes:
 * - Official Tally Prime shortcut key
 * - Bilingual explanation (English + conversational Marathi-English)
 * - Golden identification trigger
 * - Exactly 3 realistic Indian business transaction examples with Dr/Cr effect
 * - Common confusion / trap warning
 */

export interface VoucherTransactionExample {
  transactionEn: string;
  transactionMr: string;
  entrySummary: string;
  reasonEn: string;
  reasonMr: string;
}

export interface TallyVoucherGuide {
  id: string;
  number: number;
  name: string;
  shortcut: string;
  category: 'Accounting' | 'Return / Adjustment';
  badgeTone: 'blue' | 'emerald' | 'amber' | 'violet' | 'rose' | 'teal' | 'indigo' | 'orange';
  taglineEn: string;
  taglineMr: string;
  explanationEn: string;
  explanationMr: string;
  goldenRuleEn: string;
  goldenRuleMr: string;
  watchOutEn: string;
  watchOutMr: string;
  examples: VoucherTransactionExample[];
}

export interface OtherVoucherItem {
  name: string;
  shortcut: string;
  group: 'Inventory' | 'Order' | 'Non-Accounting';
  purposeEn: string;
  purposeMr: string;
  exampleEn: string;
  exampleMr: string;
}

export interface VoucherTrapComparison {
  scenarioEn: string;
  scenarioMr: string;
  wrongChoice: string;
  correctChoice: string;
  whyEn: string;
  whyMr: string;
}

export const TALLY_ACCOUNTING_VOUCHERS: TallyVoucherGuide[] = [
  {
    id: 'voucher-contra',
    number: 1,
    name: 'Contra Voucher',
    shortcut: 'F4',
    category: 'Accounting',
    badgeTone: 'blue',
    taglineEn: 'Internal Cash ↔ Bank & Bank ↔ Bank Fund Transfers',
    taglineMr: 'व्यवसायांतर्गत Cash ↔ Bank आणि Bank ↔ Bank पैसे ट्रान्सफर',
    explanationEn:
      'Used strictly for transactions involving only Cash, Bank, or Petty Cash accounts of the SAME business. No outside party, income, or expense is involved—money simply moves from one pocket of the company to another.',
    explanationMr:
      'फक्त एकाच कंपनीच्या Cash, Bank किंवा Petty Cash खात्यांमधील अंतर्गत पैशांच्या देवाणघेवाणीसाठी Contra Voucher वापरतात. यात कोणतीही बाहेरची पार्टी, उत्पन्न किंवा खर्च नसतो.',
    goldenRuleEn: 'Both Debit and Credit ledgers must belong to Cash-in-Hand or Bank Accounts (or Bank OD).',
    goldenRuleMr: 'Debit आणि Credit दोन्ही खाती Cash-in-Hand किंवा Bank Accounts (किंवा Bank OD) गटातीलच असावीत.',
    watchOutEn:
      'Cash withdrawn from bank for PERSONAL use (Drawings) is a Payment (F5) entry, NOT Contra (F4).',
    watchOutMr:
      'बँकेतून वैयक्तिक खर्चासाठी (Drawings) काढलेले पैसे Contra (F4) मध्ये नव्हे तर Payment (F5) मध्ये नोंदवतात.',
    examples: [
      {
        transactionEn: 'Deposited ₹45,000 cash into SBI Current Account.',
        transactionMr: 'SBI Current Account मध्ये ₹45,000 रोख जमा केले.',
        entrySummary: 'Dr. SBI Current A/c ₹45,000  |  Cr. Cash A/c ₹45,000',
        reasonEn: 'Cash moves from office cash box to business bank account.',
        reasonMr: 'ऑफिसच्या Cash मधून व्यवसायाच्या बँक खात्यात पैसे गेले.',
      },
      {
        transactionEn: 'Withdrew ₹20,000 cash from HDFC Bank for office expenses.',
        transactionMr: 'ऑफिसच्या कामासाठी HDFC Bank मधून ₹20,000 रोख काढले.',
        entrySummary: 'Dr. Cash A/c ₹20,000  |  Cr. HDFC Bank A/c ₹20,000',
        reasonEn: 'Internal withdrawal from bank to office cash.',
        reasonMr: 'बँकेतून ऑफिसच्या Cash मध्ये अंतर्गत रक्कम काढली.',
      },
      {
        transactionEn: 'Transferred ₹1,00,000 via NEFT from SBI Current A/c to Axis Bank Current A/c.',
        transactionMr: 'SBI Current A/c मधून स्वतःच्याच Axis Bank Current A/c मध्ये ₹1,00,000 NEFT केले.',
        entrySummary: 'Dr. Axis Bank A/c ₹1,00,000  |  Cr. SBI Current A/c ₹1,00,000',
        reasonEn: 'Bank-to-Bank fund movement between two accounts of the same company.',
        reasonMr: 'एकाच कंपनीच्या दोन बँक खात्यांमधील अंतर्गत ट्रान्सफर.',
      },
    ],
  },
  {
    id: 'voucher-payment',
    number: 2,
    name: 'Payment Voucher',
    shortcut: 'F5',
    category: 'Accounting',
    badgeTone: 'rose',
    taglineEn: 'All Outgoing Cash, Cheque, UPI & Bank Payments',
    taglineMr: 'व्यवसायातून बाहेर जाणारे सर्व रोख, चेक, UPI आणि बँक पेमेंट्स',
    explanationEn:
      'Records every outflow of money from the business—whether paid by Cash, Cheque, NEFT/RTGS, Debit Card, or UPI. Covers expenses, supplier settlements, loan repayments, asset purchases by cash/bank, and proprietor cash drawings.',
    explanationMr:
      'व्यवसायातून कोणत्याही कारणासाठी (रोख, चेक, UPI किंवा NEFT ने) पैसे बाहेर गेले की Payment Voucher वापरतात. यात खर्च, सप्लायरचे बिल भरणे, कर्ज परतफेड किंवा Drawings येतात.',
    goldenRuleEn: 'Cash or Bank goes OUT (Credited) to an outside party, expense, asset, or proprietor.',
    goldenRuleMr: 'जेव्हा व्यवसायातून Cash किंवा Bank मधून पैसे बाहेर जातात (Cr.), तेव्हा Payment (F5) वापरावे.',
    watchOutEn:
      'For cash purchase of trading goods (stock), prefer Purchase (F9) so inventory & GST registers stay accurate.',
    watchOutMr:
      'विक्रीसाठी माल (Goods) रोखीने विकत घेतल्यास Stock आणि GST रिपोर्टसाठी Purchase (F9) वापरणे योग्य असते.',
    examples: [
      {
        transactionEn: 'Paid office rent ₹18,000 to landlord via HDFC Bank cheque.',
        transactionMr: 'ऑफिसचे भाडे ₹18,000 HDFC Bank च्या चेकने दिले.',
        entrySummary: 'Dr. Office Rent A/c ₹18,000  |  Cr. HDFC Bank A/c ₹18,000',
        reasonEn: 'Direct outflow of bank balance toward an indirect expense.',
        reasonMr: 'खर्चासाठी बँकेतून पैसे बाहेर गेले.',
      },
      {
        transactionEn: 'Paid ₹62,500 via NEFT to Shree Balaji Traders against pending bill.',
        transactionMr: 'Shree Balaji Traders चे थकित बिल ₹62,500 NEFT द्वारे भरले.',
        entrySummary: 'Dr. Shree Balaji Traders ₹62,500  |  Cr. Bank A/c ₹62,500',
        reasonEn: 'Settlement paid to a Sundry Creditor.',
        reasonMr: 'सप्लायरला (Sundry Creditor) देणे चुकते केले.',
      },
      {
        transactionEn: 'Proprietor withdrew ₹10,000 cash for personal household expenses.',
        transactionMr: 'मालकाने वैयक्तिक घरखर्चासाठी व्यवसायातून ₹10,000 रोख काढले.',
        entrySummary: 'Dr. Drawings A/c ₹10,000  |  Cr. Cash A/c ₹10,000',
        reasonEn: 'Cash leaves the business for the owner’s personal use (not internal bank transfer).',
        reasonMr: 'वैयक्तिक वापरासाठी व्यवसायातून Cash बाहेर गेली.',
      },
    ],
  },
  {
    id: 'voucher-receipt',
    number: 3,
    name: 'Receipt Voucher',
    shortcut: 'F6',
    category: 'Accounting',
    badgeTone: 'emerald',
    taglineEn: 'All Incoming Cash, Cheque, UPI & Bank Receipts',
    taglineMr: 'व्यवसायात येणारे सर्व रोख, चेक, UPI आणि बँक जमा व्यवहार',
    explanationEn:
      'Records every inflow of money into the business—whether received in Cash or directly into Bank. Includes capital introduced by owner, collections from customers (debtors), incomes received, bank interest credited, and loans received.',
    explanationMr:
      'व्यवसायात कोणत्याही मार्गाने (रोख, चेक, UPI किंवा बँक ट्रान्सफरने) पैसे आले की Receipt Voucher वापरतात. उदा. Capital आणणे, ग्राहकाकडून पैसे मिळणे, कमिशन किंवा व्याज मिळणे.',
    goldenRuleEn: 'Cash or Bank comes IN (Debited) from owner, customer, lender, or income source.',
    goldenRuleMr: 'जेव्हा व्यवसायात Cash किंवा Bank मध्ये पैसे येतात (Dr.), तेव्हा Receipt (F6) वापरावे.',
    watchOutEn:
      'For cash sale of trading goods with GST/Stock, use Sales (F8) instead of Receipt (F6).',
    watchOutMr:
      'मालाची रोख विक्री (Cash Sales) करताना स्टॉक आणि GST साठी Receipt (F6) ऐवजी Sales (F8) वापरावे.',
    examples: [
      {
        transactionEn: 'Proprietor started business with ₹5,00,000 deposited into SBI Bank.',
        transactionMr: 'मालकाने ₹5,00,000 भांडवल (Capital) SBI Bank खात्यात जमा करून व्यवसाय सुरू केला.',
        entrySummary: 'Dr. SBI Bank A/c ₹5,00,000  |  Cr. Capital A/c ₹5,00,000',
        reasonEn: 'Capital money enters the business bank account.',
        reasonMr: 'व्यवसायात भांडवलाचे पैसे जमा झाले.',
      },
      {
        transactionEn: 'Received ₹35,000 via UPI from Patil Enterprises against sales invoice.',
        transactionMr: 'ग्राहक Patil Enterprises कडून बिलाचे ₹35,000 UPI द्वारे मिळाले.',
        entrySummary: 'Dr. Bank A/c ₹35,000  |  Cr. Patil Enterprises ₹35,000',
        reasonEn: 'Collection received from a Sundry Debtor.',
        reasonMr: 'ग्राहकाकडून (Sundry Debtor) थकित रक्कम प्राप्त झाली.',
      },
      {
        transactionEn: 'Received commission ₹6,500 in cash from an agency partner.',
        transactionMr: 'एजन्सीकडून ₹6,500 कमिशन रोख मिळाले.',
        entrySummary: 'Dr. Cash A/c ₹6,500  |  Cr. Commission Received A/c ₹6,500',
        reasonEn: 'Indirect income received in cash.',
        reasonMr: 'उत्पन्नाचे पैसे रोख स्वरूपात व्यवसायात आले.',
      },
    ],
  },
  {
    id: 'voucher-journal',
    number: 4,
    name: 'Journal Voucher',
    shortcut: 'F7',
    category: 'Accounting',
    badgeTone: 'violet',
    taglineEn: 'Non-Cash Adjustments, Credit Fixed Assets & Provisions',
    taglineMr: 'रोख/बँक नसलेले समायोजन (Adjustments), उधारीवर मालमत्ता खरेदी आणि तरतुदी',
    explanationEn:
      'Used for non-cash, non-bank accounting entries that adjust balances between ledgers. Essential for depreciation, outstanding/prepaid expenses, bad debts, credit purchase/sale of fixed assets, goods drawings, GST set-off, and error rectifications.',
    explanationMr:
      'ज्या व्यवहारांमध्ये Cash किंवा Bank चा थेट वापर होत नाही (Non-Cash Entries), त्या सर्व नोंदी Journal Voucher मध्ये करतात. उदा. घसारा (Depreciation), बुडीत कर्ज, उधारीवर फर्निचर/मशीनरी खरेदी, थकित खर्च आणि GST समायोजन.',
    goldenRuleEn: 'No Cash/Bank movement and not a regular trading Purchase/Sales invoice → use Journal (F7).',
    goldenRuleMr: 'रोख/बँक नाही आणि नेहमीच्या मालाची खरेदी-विक्री नाही, तर थेट Journal (F7) निवडावे.',
    watchOutEn:
      'Buying office furniture or machinery ON CREDIT goes in Journal (F7), NOT Purchase (F9) because it is a Fixed Asset, not trading stock.',
    watchOutMr:
      'ऑफिससाठी फर्निचर किंवा कॉम्प्युटर उधारीवर घेतल्यास ते Fixed Asset असते—म्हणून Purchase (F9) नव्हे तर Journal (F7) मध्ये नोंद होते.',
    examples: [
      {
        transactionEn: 'Charged annual depreciation of ₹24,000 on Plant & Machinery.',
        transactionMr: 'Plant & Machinery वर वार्षिक ₹24,000 घसारा (Depreciation) आकारला.',
        entrySummary: 'Dr. Depreciation A/c ₹24,000  |  Cr. Plant & Machinery A/c ₹24,000',
        reasonEn: 'Pure non-cash expense reducing the book value of a fixed asset.',
        reasonMr: 'रोख रक्कम न जाता मालमत्तेची किंमत कमी करणारी adjustment entry.',
      },
      {
        transactionEn: 'Purchased office computers worth ₹95,000 on credit from Dell Solutions.',
        transactionMr: 'Dell Solutions कडून ₹95,000 चे ऑफिस कॉम्प्युटर उधारीवर खरेदी केले.',
        entrySummary: 'Dr. Computers A/c ₹95,000  |  Cr. Dell Solutions ₹95,000',
        reasonEn: 'Credit purchase of a Fixed Asset (not stock-in-trade).',
        reasonMr: 'Fixed Asset उधारीवर घेतल्याने Journal (F7) वापरले जाते.',
      },
      {
        transactionEn: 'Recorded March month salary payable ₹48,000 (outstanding at year-end).',
        transactionMr: 'मार्च महिन्याचा थकित पगार (Outstanding Salary) ₹48,000 ची नोंद केली.',
        entrySummary: 'Dr. Salary A/c ₹48,000  |  Cr. Salary Payable A/c ₹48,000',
        reasonEn: 'Accrual adjustment without immediate cash outflow.',
        reasonMr: 'पैसे न देता वर्षाअखेरीस थकित खर्चाची तरतूद केली.',
      },
    ],
  },
  {
    id: 'voucher-sales',
    number: 5,
    name: 'Sales Voucher',
    shortcut: 'F8',
    category: 'Accounting',
    badgeTone: 'teal',
    taglineEn: 'Cash & Credit Sale of Trading Goods or Services',
    taglineMr: 'मालाची किंवा सेवेची रोख आणि उधारीवर विक्री (GST सह किंवा शिवाय)',
    explanationEn:
      'Records all revenue sales of goods (inventory) or business services—both Cash Sales and Credit Sales. Tally Prime supports Item Invoice mode (with stock quantities & GST calculation) and Accounting Invoice mode (for service billing).',
    explanationMr:
      'व्यवसायाच्या मुख्य मालाची (Goods) किंवा सेवेची (Services) रोख अथवा उधारीवर विक्री नोंदवण्यासाठी Sales Voucher वापरतात. यात स्टॉक कमी होतो आणि GST चे बिल तयार होते.',
    goldenRuleEn: 'Whenever you issue a Sales Invoice / Tax Invoice for goods or services (Cash or Credit).',
    goldenRuleMr: 'जेव्हा ग्राहकाला मालाचे किंवा सेवेचे विक्रीचे बिल (Cash किंवा Credit) दिले जाते तेव्हा Sales (F8).',
    watchOutEn:
      'Selling an old office car or used furniture is NOT a Sales (F8) voucher—use Receipt (F6) for cash sale or Journal (F7) for credit sale.',
    watchOutMr:
      'ऑफिसचे जुने फर्निचर किंवा गाडी विकल्यास ती नियमित विक्री नसते—रोख असल्यास Receipt (F6), उधार असल्यास Journal (F7).',
    examples: [
      {
        transactionEn: 'Sold cotton fabric worth ₹85,000 on credit to Vidarbha Garments (Invoice #104).',
        transactionMr: 'Vidarbha Garments ला ₹85,000 चे कापड उधारीवर विकले (बिल क्र. 104).',
        entrySummary: 'Dr. Vidarbha Garments ₹85,000  |  Cr. Sales A/c ₹85,000',
        reasonEn: 'Credit sale of trading inventory to a customer.',
        reasonMr: 'ग्राहकाला मुख्य मालाची उधारीवर विक्री.',
      },
      {
        transactionEn: 'Sold 10 LED TVs for ₹2,40,000 + 18% GST against immediate cash.',
        transactionMr: '10 LED TVs ₹2,40,000 + 18% GST ला रोख विकले.',
        entrySummary: 'Dr. Cash A/c ₹2,83,200  |  Cr. Sales ₹2,40,000 + CGST/SGST ₹43,200',
        reasonEn: 'Cash sale of goods recorded in Sales (F8) to update stock and GST.',
        reasonMr: 'रोख विक्री असूनही स्टॉक आणि GST साठी Sales (F8) मध्ये नोंद.',
      },
      {
        transactionEn: 'Raised service invoice of ₹15,000 on Metro Motors for annual AMC maintenance.',
        transactionMr: 'Metro Motors ला वार्षिक AMC सेवेचे ₹15,000 चे बिल दिले.',
        entrySummary: 'Dr. Metro Motors ₹15,000  |  Cr. AMC Service Income ₹15,000',
        reasonEn: 'Core business service revenue billed in Accounting Invoice mode.',
        reasonMr: 'मुख्य सेवेचे विक्री बिल Accounting Invoice मोडमध्ये नोंदवले.',
      },
    ],
  },
  {
    id: 'voucher-purchase',
    number: 6,
    name: 'Purchase Voucher',
    shortcut: 'F9',
    category: 'Accounting',
    badgeTone: 'indigo',
    taglineEn: 'Cash & Credit Purchase of Trading Goods / Raw Materials',
    taglineMr: 'पुनर्विक्रीसाठी माल किंवा कच्चा माल रोख व उधारीवर खरेदी',
    explanationEn:
      'Records every purchase of goods meant for resale or raw materials used in manufacturing—whether bought on Credit or Cash. Automatically increases stock quantities and books Input GST (CGST/SGST/IGST) in GSTR-2B reconciliation.',
    explanationMr:
      'विक्रीसाठी माल (Goods) किंवा उत्पादनासाठी कच्चा माल (Raw Material) रोख अथवा उधारीवर खरेदी केल्यास Purchase Voucher वापरतात. यामुळे स्टॉक वाढतो आणि Input GST ची नोंद होते.',
    goldenRuleEn: 'Buying goods for resale or raw material (Cash or Credit) against a Supplier Invoice.',
    goldenRuleMr: 'सप्लायरच्या बिलावर विक्रीसाठी माल किंवा कच्चा माल (रोख/उधार) घेतल्यास Purchase (F9).',
    watchOutEn:
      'Buying assets for office use (AC, Printer, Chair) does NOT go in Purchase (F9)—use Payment (F5) if cash/bank or Journal (F7) if credit.',
    watchOutMr:
      'ऑफिसच्या वापरासाठी AC, प्रिंटर किंवा खुर्ची घेतल्यास Purchase (F9) नव्हे—रोख असल्यास Payment (F5), उधार असल्यास Journal (F7).',
    examples: [
      {
        transactionEn: 'Purchased 50 bags of agro seeds worth ₹1,10,000 on credit from Kisan Distributors.',
        transactionMr: 'Kisan Distributors कडून ₹1,10,000 च्या 50 बियाणे पिशव्या उधारीवर खरेदी केल्या.',
        entrySummary: 'Dr. Purchase A/c ₹1,10,000  |  Cr. Kisan Distributors ₹1,10,000',
        reasonEn: 'Credit purchase of stock-in-trade from a supplier.',
        reasonMr: 'सप्लायरकडून विक्रीचा माल उधारीवर खरेदी केला.',
      },
      {
        transactionEn: 'Bought 20 smartphones for resale at ₹2,00,000 + 18% IGST on cash from Mumbai Wholesalers.',
        transactionMr: 'Mumbai Wholesalers कडून पुनर्विक्रीसाठी 20 स्मार्टफोन ₹2,00,000 + 18% IGST ला रोख घेतले.',
        entrySummary: 'Dr. Purchase ₹2,00,000 + Input IGST ₹36,000  |  Cr. Cash ₹2,36,000',
        reasonEn: 'Cash purchase of trading goods logged in Purchase (F9) for stock & ITC.',
        reasonMr: 'स्टॉक व Input GST साठी रोख माल खरेदी Purchase (F9) मध्ये नोंदवतात.',
      },
      {
        transactionEn: 'Purchased yarn raw material ₹72,000 on credit from Surat Mills Ltd.',
        transactionMr: 'Surat Mills Ltd कडून ₹72,000 चे सूत (कच्चा माल) उधारीवर खरेदी केले.',
        entrySummary: 'Dr. Raw Material Purchase ₹72,000  |  Cr. Surat Mills Ltd ₹72,000',
        reasonEn: 'Raw material used for textile production belongs to Purchase (F9).',
        reasonMr: 'उत्पादनासाठी घेतलेला कच्चा माल Purchase (F9) मध्ये जातो.',
      },
    ],
  },
  {
    id: 'voucher-credit-note',
    number: 7,
    name: 'Credit Note Voucher',
    shortcut: 'Alt + F6',
    category: 'Return / Adjustment',
    badgeTone: 'amber',
    taglineEn: 'Sales Return & Post-Sale Credit Allowed to Customers',
    taglineMr: 'ग्राहकाने परत केलेला माल (Sales Return) आणि विक्रीनंतरची सूट',
    explanationEn:
      'Issued by the seller to a buyer (Sundry Debtor) when sold goods are returned by the customer (Sales Return), or when the invoice was overcharged, or a post-sale discount/rate reduction is allowed. It credits (reduces) the customer’s receivable balance.',
    explanationMr:
      'विकलेला माल ग्राहकाने परत केल्यास (Sales Return), बिलात जास्त दर लागल्यास किंवा विक्रीनंतर सूट दिल्यास विक्रेता ग्राहकाला Credit Note देतो. यामुळे ग्राहकाकडील येणे रक्कम कमी होते.',
    goldenRuleEn: 'Customer returns goods to us OR we reduce a customer’s sales bill → Credit Note (Alt + F6).',
    goldenRuleMr: 'ग्राहकाने माल परत केला किंवा ग्राहकाचे बिल कमी करायचे असल्यास → Credit Note (Alt + F6).',
    watchOutEn:
      'Remember the pair: Customer returns to US = Credit Note (Alt + F6); WE return to Supplier = Debit Note (Alt + F5).',
    watchOutMr:
      'लक्षात ठेवा: ग्राहकाने आपल्याला माल परत केला = Credit Note (Alt + F6); आपण सप्लायरला परत केला = Debit Note (Alt + F5).',
    examples: [
      {
        transactionEn: 'Vidarbha Garments returned damaged cloth rolls worth ₹12,000 from Invoice #104.',
        transactionMr: 'Vidarbha Garments ने बिल क्र. 104 मधील ₹12,000 चे खराब कापड परत केले.',
        entrySummary: 'Dr. Sales Return A/c ₹12,000  |  Cr. Vidarbha Garments ₹12,000',
        reasonEn: 'Classic Sales Return reducing Sundry Debtor balance and restoring stock.',
        reasonMr: 'ग्राहकाने माल परत केल्यामुळे Sales Return नोंदवला.',
      },
      {
        transactionEn: 'Allowed ₹4,500 rate-difference credit to Patil Enterprises for overbilled invoice.',
        transactionMr: 'बिलात जास्त दर लागल्यामुळे Patil Enterprises ला ₹4,500 ची सूट (Rate Difference) दिली.',
        entrySummary: 'Dr. Sales Discount / Rate Diff ₹4,500  |  Cr. Patil Enterprises ₹4,500',
        reasonEn: 'Post-invoice downward price adjustment granted to a buyer.',
        reasonMr: 'विक्री बिलानंतर दरातील तफावत कमी करण्यासाठी Credit Note दिली.',
      },
      {
        transactionEn: 'Issued ₹8,000 volume turnover rebate Credit Note to an annual dealer.',
        transactionMr: 'वार्षिक टार्गेट पूर्ण केल्याबद्दल डीलरला ₹8,000 ची Turnover Rebate Credit Note दिली.',
        entrySummary: 'Dr. Turnover Rebate Allowed ₹8,000  |  Cr. Dealer A/c ₹8,000',
        reasonEn: 'Crediting a debtor’s account for post-sale incentive without paying cash.',
        reasonMr: 'रोख पैसे न देता ग्राहकाच्या खात्यावर सूट जमा केली.',
      },
    ],
  },
  {
    id: 'voucher-debit-note',
    number: 8,
    name: 'Debit Note Voucher',
    shortcut: 'Alt + F5',
    category: 'Return / Adjustment',
    badgeTone: 'orange',
    taglineEn: 'Purchase Return & Post-Purchase Claim Against Suppliers',
    taglineMr: 'सप्लायरला परत केलेला माल (Purchase Return) आणि खरेदी बिलातील कपात',
    explanationEn:
      'Issued by the buyer to a supplier (Sundry Creditor) when purchased goods are returned due to defects/damage (Purchase Return), or when claiming shortage/overcharging rebate on a purchase bill. It debits (reduces) the amount payable to the supplier.',
    explanationMr:
      'खरेदी केलेला माल खराब निघाल्याने सप्लायरला परत केल्यास (Purchase Return) किंवा बिलात जास्त रक्कम आकारली असल्यास सप्लायरला Debit Note दिली जाते. यामुळे सप्लायरचे देणे कमी होते.',
    goldenRuleEn: 'We return goods to Supplier OR claim a reduction on a purchase bill → Debit Note (Alt + F5).',
    goldenRuleMr: 'आपण सप्लायरला माल परत केला किंवा खरेदी बिलात कपात मागितली → Debit Note (Alt + F5).',
    watchOutEn:
      'Debit Note (Alt + F5) reduces Sundry Creditor balance and reverses Input GST claimed on returned goods.',
    watchOutMr:
      'Debit Note (Alt + F5) मुळे सप्लायरचे देणे कमी होते आणि परत केलेल्या मालावरील Input GST देखील कमी होतो.',
    examples: [
      {
        transactionEn: 'Returned 5 torn seed bags worth ₹11,000 to Kisan Distributors.',
        transactionMr: 'Kisan Distributors ला ₹11,000 च्या 5 फाटलेल्या बियाणे पिशव्या परत केल्या.',
        entrySummary: 'Dr. Kisan Distributors ₹11,000  |  Cr. Purchase Return A/c ₹11,000',
        reasonEn: 'Purchase Return reducing creditor payable and outgoing stock.',
        reasonMr: 'सप्लायरला माल परत केल्यामुळे Purchase Return नोंदवला.',
      },
      {
        transactionEn: 'Issued Debit Note of ₹6,000 to Surat Mills Ltd for excess rate charged on yarn bill.',
        transactionMr: 'सुताच्या बिलात जास्त दर लावल्याबद्दल Surat Mills Ltd ला ₹6,000 ची Debit Note दिली.',
        entrySummary: 'Dr. Surat Mills Ltd ₹6,000  |  Cr. Purchase Rate Diff A/c ₹6,000',
        reasonEn: 'Reducing supplier invoice value for billing error.',
        reasonMr: 'सप्लायरच्या बिलातील अतिरिक्त रक्कम कमी करण्यासाठी Debit Note.',
      },
      {
        transactionEn: 'Claimed ₹3,200 shortage deduction from Metro Wholesale for 2 missing mobile boxes.',
        transactionMr: '2 मोबाईल बॉक्स कमी मिळाल्याबद्दल Metro Wholesale कडे ₹3,200 ची कपात नोंदवली.',
        entrySummary: 'Dr. Metro Wholesale ₹3,200  |  Cr. Purchase Shortage Claim ₹3,200',
        reasonEn: 'Debiting creditor account for short supply against purchase invoice.',
        reasonMr: 'कमी मिळालेल्या मालासाठी सप्लायरचे खाते Debit केले.',
      },
    ],
  },
];

export const OTHER_TALLY_VOUCHERS: OtherVoucherItem[] = [
  {
    name: 'Stock Journal',
    shortcut: 'Alt + F7',
    group: 'Inventory',
    purposeEn: 'Transfer stock between godowns or record raw material consumption → finished goods.',
    purposeMr: 'एका गोदामातून दुसऱ्या गोदामात माल पाठवण्यासाठी किंवा कच्च्या मालापासून पक्का माल बनवण्यासाठी.',
    exampleEn: 'Transferred 40 cartons from Main Godown to Yavatmal Showroom.',
    exampleMr: 'Main Godown मधून Yavatmal Showroom मध्ये 40 बॉक्स ट्रान्सफर केले.',
  },
  {
    name: 'Delivery Note & Receipt Note',
    shortcut: 'Alt + F8 / Alt + F9',
    group: 'Inventory',
    purposeEn: 'Track physical goods dispatched (Challan Out) or received (GRN In) before the invoice arrives.',
    purposeMr: 'बिल येण्याआधीच माल पाठवला (Delivery Note) किंवा माल मिळाला (Receipt Note) त्याची नोंद ठेवण्यासाठी.',
    exampleEn: 'Received 100 ceiling fans against Challan #44; tax invoice pending.',
    exampleMr: 'चलन क्र. 44 नुसार 100 फॅन्स गोदामात आले; बिल नंतर येणार आहे.',
  },
  {
    name: 'Sales Order & Purchase Order',
    shortcut: 'Ctrl + F8 / Ctrl + F9',
    group: 'Order',
    purposeEn: 'Record customer orders received or purchase orders placed—no accounting impact yet.',
    purposeMr: 'ग्राहकाकडून आलेली ऑर्डर (Sales Order) किंवा सप्लायरला दिलेली ऑर्डर (Purchase Order) नोंदवण्यासाठी.',
    exampleEn: 'Placed Purchase Order #PO-19 for 25 laptops with HP Distributor.',
    exampleMr: 'HP Distributor ला 25 लॅपटॉपसाठी Purchase Order #PO-19 दिली.',
  },
  {
    name: 'Memorandum & Reversing Journal',
    shortcut: 'Ctrl + F10 / F10',
    group: 'Non-Accounting',
    purposeEn: 'Temporary reminder entries (Suspense/Advance estimate) that do not affect Books of Accounts.',
    purposeMr: 'तात्पुरत्या नोंदी ज्यांचा Balance Sheet किंवा P&L वर कोणताही परिणाम होत नाही.',
    exampleEn: 'Noted estimated ₹15,000 travel advance given to sales executive pending bills.',
    exampleMr: 'सेल्स एक्झिक्युटिव्हला दिलेल्या ₹15,000 अंदाजित प्रवास खर्चाची तात्पुरती नोंद.',
  },
];

export const VOUCHER_TRAPS: VoucherTrapComparison[] = [
  {
    scenarioEn: 'Cash withdrawn from bank for proprietor’s PERSONAL use (Drawings)',
    scenarioMr: 'बँकेतून मालकाच्या वैयक्तिक खर्चासाठी (Drawings) रोख काढले',
    wrongChoice: 'Contra (F4)',
    correctChoice: 'Payment (F5)',
    whyEn: 'Contra is ONLY for business office cash; Drawings is money leaving the business.',
    whyMr: 'Contra फक्त ऑफिसच्या Cash साठी असते; Drawings म्हणजे व्यवसायातून पैसे बाहेर जाणे.',
  },
  {
    scenarioEn: 'Bought office Laptop / Machinery ON CREDIT for business use',
    scenarioMr: 'ऑफिसच्या वापरासाठी Laptop / Machinery उधारीवर खरेदी केले',
    wrongChoice: 'Purchase (F9)',
    correctChoice: 'Journal (F7)',
    whyEn: 'Purchase (F9) is for trading goods/stock. Credit Fixed Assets go in Journal (F7).',
    whyMr: 'Purchase (F9) फक्त विक्रीच्या मालासाठी असते; Fixed Asset उधारीवर घेतल्यास Journal (F7).',
  },
  {
    scenarioEn: 'Sold old office furniture on credit to a scrap buyer',
    scenarioMr: 'ऑफिसचे जुने फर्निचर उधारीवर विकले',
    wrongChoice: 'Sales (F8)',
    correctChoice: 'Journal (F7)',
    whyEn: 'Not regular trading goods; credit sale of Fixed Asset is recorded in Journal (F7).',
    whyMr: 'हा नियमित विक्रीचा माल नाही; जुनी मालमत्ता उधारीवर विकल्यास Journal (F7).',
  },
  {
    scenarioEn: 'Goods withdrawn by proprietor for personal use (not cash)',
    scenarioMr: 'मालकाने दुकानातील माल (Goods) वैयक्तिक वापरासाठी घरी नेला',
    wrongChoice: 'Payment (F5)',
    correctChoice: 'Journal (F7)',
    whyEn: 'No cash/bank involved—Drawings Dr. to Purchase Cr. is a non-cash Journal entry.',
    whyMr: 'यात रोख किंवा बँक नाही—Drawings Dr. आणि Purchase Cr. ही non-cash Journal नोंद आहे.',
  },
  {
    scenarioEn: 'Bank credited ₹1,250 savings/FD interest directly into passbook',
    scenarioMr: 'बँकेने खात्यात ₹1,250 व्याज (Interest) थेट जमा केले',
    wrongChoice: 'Contra (F4)',
    correctChoice: 'Receipt (F6)',
    whyEn: 'Interest Received is an Indirect Income entering the Bank—so Receipt (F6).',
    whyMr: 'बँक व्याज हे व्यवसायाचे उत्पन्न आहे आणि पैसे खात्यात आले—म्हणून Receipt (F6).',
  },
];
