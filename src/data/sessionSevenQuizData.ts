/**
 * Session 07: Tally Prime Voucher Type Identification Quiz (45 MCQs)
 *
 * Structured strictly into 3 progressive difficulty levels:
 * - Basic (Q1–Q15): 15 foundational everyday transactions
 * - Intermediate (Q16–Q30): 15 GST, banking, credit-party & returns transactions
 * - Advanced (Q31–Q45): 15 real-world Tally Prime traps, accruals, adjustments & special cases
 *
 * Every question includes 4 unique Tally Prime Voucher Type options (with shortcut keys),
 * exact correct key, English explanation & takeaway, plus full Marathi-English translation.
 */

export type VoucherMcqOptionKey = 'A' | 'B' | 'C' | 'D';
export type VoucherQuizLevel = 'basic' | 'intermediate' | 'advanced';

export interface VoucherMcqOption {
  key: VoucherMcqOptionKey;
  label: string;
  shortcut: string;
}

export interface SessionSevenMcq {
  id: string;
  num: number;
  level: VoucherQuizLevel;
  transaction: string;
  question: string;
  options: VoucherMcqOption[];
  correctKey: VoucherMcqOptionKey;
  explanation: string;
  keyTakeaway: string;
}

export interface SessionSevenMcqMarathi {
  transaction: string;
  question: string;
  explanation: string;
  keyTakeaway: string;
}

interface RawVoucherQuestion {
  id: string;
  num: number;
  level: VoucherQuizLevel;
  transactionEn: string;
  transactionMr: string;
  opts: [string, string, string, string];
  correctKey: VoucherMcqOptionKey;
  explanationEn: string;
  explanationMr: string;
  takeawayEn: string;
  takeawayMr: string;
}

const VOUCHER_SHORTCUT_MAP: Record<string, string> = {
  'Contra': 'F4',
  'Payment': 'F5',
  'Receipt': 'F6',
  'Journal': 'F7',
  'Sales': 'F8',
  'Purchase': 'F9',
  'Credit Note': 'Alt + F6',
  'Debit Note': 'Alt + F5',
  'Stock Journal': 'Alt + F7',
};

const RAW_QUESTIONS: RawVoucherQuestion[] = [
  // ===================== BASIC LEVEL (Q1 – Q15) =====================
  {
    id: 's7-q01',
    num: 1,
    level: 'basic',
    transactionEn: 'Deposited ₹30,000 cash from office cash box into SBI Current Account.',
    transactionMr: 'ऑफिसच्या कॅश बॉक्समधून ₹30,000 रोख SBI Current Account मध्ये जमा केले.',
    opts: ['Contra', 'Payment', 'Receipt', 'Journal'],
    correctKey: 'A',
    explanationEn:
      'Both accounts involved—SBI Current A/c (Dr.) and Cash A/c (Cr.)—belong to Bank and Cash of the same business. Internal Cash-to-Bank deposits always go in Contra (F4).',
    explanationMr:
      'या व्यवहारात SBI Current A/c (Dr.) आणि Cash A/c (Cr.) ही दोन्ही खाती स्वतःच्याच व्यवसायाची आहेत. रोख पैसे बँकेत भरल्यास नेहमी Contra (F4) वापरतात.',
    takeawayEn: 'Cash deposited into own Bank Account = Contra Voucher (F4).',
    takeawayMr: 'स्वतःच्या बँक खात्यात रोख जमा करणे = Contra Voucher (F4).',
  },
  {
    id: 's7-q02',
    num: 2,
    level: 'basic',
    transactionEn: 'Paid monthly shop electricity bill of ₹4,200 in cash.',
    transactionMr: 'दुकानाचे महिन्याचे ₹4,200 वीज बिल रोख भरले.',
    opts: ['Receipt', 'Payment', 'Contra', 'Purchase'],
    correctKey: 'B',
    explanationEn:
      'Electricity Charges (Dr.) is an indirect expense paid out of Cash (Cr.). Any cash or bank outflow toward expenses is recorded in Payment (F5).',
    explanationMr:
      'Electricity Charges हा खर्च असून त्यासाठी रोख पैसे व्यवसायातून बाहेर गेले आहेत. कोणत्याही खर्चाचे पेमेंट Payment (F5) मध्ये नोंदवतात.',
    takeawayEn: 'Paying business expenses by Cash or Bank = Payment Voucher (F5).',
    takeawayMr: 'रोख किंवा बँकेतून खर्च भरल्यास = Payment Voucher (F5).',
  },
  {
    id: 's7-q03',
    num: 3,
    level: 'basic',
    transactionEn: 'Owner Rahul introduced ₹4,00,000 cash as business capital.',
    transactionMr: 'मालक राहुल यांनी व्यवसायात ₹4,00,000 रोख भांडवल (Capital) आणले.',
    opts: ['Contra', 'Sales', 'Receipt', 'Journal'],
    correctKey: 'C',
    explanationEn:
      'Cash A/c is Debited (money enters the business) and Capital A/c is Credited. Every cash or bank inflow from owner, customer, or income goes in Receipt (F6).',
    explanationMr:
      'व्यवसायात भांडवलाचे पैसे रोख स्वरूपात आले आहेत (Cash Dr., Capital Cr.). व्यवसायात पैसे जमा झाल्यास Receipt (F6) वापरतात.',
    takeawayEn: 'Capital brought into business in Cash or Bank = Receipt Voucher (F6).',
    takeawayMr: 'व्यवसायात भांडवल रोख किंवा बँकेत आणल्यास = Receipt Voucher (F6).',
  },
  {
    id: 's7-q04',
    num: 4,
    level: 'basic',
    transactionEn: 'Sold goods worth ₹25,000 on credit to Deshmukh Traders.',
    transactionMr: 'Deshmukh Traders ला ₹25,000 चा माल उधारीवर विकला.',
    opts: ['Receipt', 'Journal', 'Credit Note', 'Sales'],
    correctKey: 'D',
    explanationEn:
      'Selling trading goods to a customer on credit debits Deshmukh Traders and credits Sales A/c. All regular sales of goods or services are passed in Sales (F8).',
    explanationMr:
      'ग्राहकाला मालाची उधारीवर विक्री केली आहे (Deshmukh Traders Dr., Sales Cr.). नियमित विक्रीसाठी नेहमी Sales (F8) वापरतात.',
    takeawayEn: 'Credit or Cash sale of trading goods = Sales Voucher (F8).',
    takeawayMr: 'मालाची उधार किंवा रोख विक्री = Sales Voucher (F8).',
  },
  {
    id: 's7-q05',
    num: 5,
    level: 'basic',
    transactionEn: 'Purchased 40 cotton sarees worth ₹60,000 on credit from Surat Silk House for resale.',
    transactionMr: 'पुनर्विक्रीसाठी Surat Silk House कडून ₹60,000 च्या 40 कॉटन साड्या उधारीवर खरेदी केल्या.',
    opts: ['Purchase', 'Payment', 'Journal', 'Debit Note'],
    correctKey: 'A',
    explanationEn:
      'Buying goods meant for resale on credit debits Purchase A/c and credits the supplier (Surat Silk House). Recorded in Purchase Voucher (F9).',
    explanationMr:
      'विक्रीसाठी माल उधारीवर खरेदी केला असल्याने Purchase A/c (Dr.) आणि Surat Silk House (Cr.) अशी नोंद Purchase (F9) मध्ये होते.',
    takeawayEn: 'Buying goods for resale on credit = Purchase Voucher (F9).',
    takeawayMr: 'पुनर्विक्रीसाठी माल उधारीवर घेतल्यास = Purchase Voucher (F9).',
  },
  {
    id: 's7-q06',
    num: 6,
    level: 'basic',
    transactionEn: 'Withdrew ₹15,000 cash from Bank of Maharashtra for office use.',
    transactionMr: 'ऑफिसच्या कामासाठी Bank of Maharashtra मधून ₹15,000 रोख काढले.',
    opts: ['Payment', 'Contra', 'Receipt', 'Journal'],
    correctKey: 'B',
    explanationEn:
      'Cash A/c is Debited and Bank of Maharashtra is Credited. Because the cash stays inside the business for office use, it is a Contra (F4) transaction.',
    explanationMr:
      'बँकेतून पैसे काढून ऑफिसच्या Cash मध्ये ठेवले आहेत (Cash Dr., Bank Cr.). अंतर्गत व्यवहार असल्याने Contra (F4) वापरतात.',
    takeawayEn: 'Cash withdrawn from bank for OFFICE use = Contra Voucher (F4).',
    takeawayMr: 'ऑफिसच्या कामासाठी बँकेतून रोख काढणे = Contra Voucher (F4).',
  },
  {
    id: 's7-q07',
    num: 7,
    level: 'basic',
    transactionEn: 'Paid staff salaries of ₹52,000 through HDFC Bank transfer.',
    transactionMr: 'कर्मचाऱ्यांचा ₹52,000 पगार HDFC Bank ट्रान्सफरद्वारे दिला.',
    opts: ['Contra', 'Journal', 'Payment', 'Debit Note'],
    correctKey: 'C',
    explanationEn:
      'Salary A/c (Dr.) is paid directly from HDFC Bank A/c (Cr.). Money leaves the company bank account to pay an expense, so Payment (F5) is used.',
    explanationMr:
      'पगार हा खर्च असून बँकेतून पैसे बाहेर गेले आहेत. त्यामुळे याची नोंद Payment (F5) मध्ये होते.',
    takeawayEn: 'Salary paid via Cash or Bank = Payment Voucher (F5).',
    takeawayMr: 'रोख किंवा बँकेतून पगार दिल्यास = Payment Voucher (F5).',
  },
  {
    id: 's7-q08',
    num: 8,
    level: 'basic',
    transactionEn: 'Received ₹18,000 in cash from customer Kulkarni Stores against pending bill.',
    transactionMr: 'ग्राहक Kulkarni Stores कडून थकित बिलाचे ₹18,000 रोख मिळाले.',
    opts: ['Sales', 'Contra', 'Credit Note', 'Receipt'],
    correctKey: 'D',
    explanationEn:
      'Cash A/c is Debited and Sundry Debtor Kulkarni Stores is Credited. Collecting money from a customer is always recorded in Receipt (F6).',
    explanationMr:
      'ग्राहकाकडून बिलाचे पैसे रोख मिळाले (Cash Dr., Kulkarni Stores Cr.). कोणतीही वसुली Receipt (F6) मध्ये नोंदवतात.',
    takeawayEn: 'Money collected from a Sundry Debtor = Receipt Voucher (F6).',
    takeawayMr: 'ग्राहकाकडून (Debtor) पैसे मिळाल्यास = Receipt Voucher (F6).',
  },
  {
    id: 's7-q09',
    num: 9,
    level: 'basic',
    transactionEn: 'Customer Deshmukh Traders returned defective goods worth ₹3,500.',
    transactionMr: 'ग्राहक Deshmukh Traders ने ₹3,500 चा खराब माल परत केला.',
    opts: ['Credit Note', 'Debit Note', 'Sales', 'Journal'],
    correctKey: 'A',
    explanationEn:
      'Goods returned BY a customer is a Sales Return. In Tally Prime, Sales Returns are recorded in Credit Note (Alt + F6) to reduce the customer’s receivable balance.',
    explanationMr:
      'ग्राहकाने विकलेला माल परत केला म्हणजेच Sales Return झाला. Tally मध्ये Sales Return साठी Credit Note (Alt + F6) वापरतात.',
    takeawayEn: 'Sales Return (goods returned by customer) = Credit Note (Alt + F6).',
    takeawayMr: 'ग्राहकाने परत केलेला माल (Sales Return) = Credit Note (Alt + F6).',
  },
  {
    id: 's7-q10',
    num: 10,
    level: 'basic',
    transactionEn: 'Returned damaged goods worth ₹5,000 to supplier Surat Silk House.',
    transactionMr: 'सप्लायर Surat Silk House ला ₹5,000 चा खराब माल परत केला.',
    opts: ['Credit Note', 'Debit Note', 'Purchase', 'Payment'],
    correctKey: 'B',
    explanationEn:
      'Goods returned TO a supplier is a Purchase Return. Tally Prime uses Debit Note (Alt + F5) to debit (reduce) the supplier’s payable balance.',
    explanationMr:
      'आपण सप्लायरला माल परत केला म्हणजेच Purchase Return झाला. Purchase Return साठी Debit Note (Alt + F5) वापरतात.',
    takeawayEn: 'Purchase Return (goods returned to supplier) = Debit Note (Alt + F5).',
    takeawayMr: 'सप्लायरला परत केलेला माल (Purchase Return) = Debit Note (Alt + F5).',
  },
  {
    id: 's7-q11',
    num: 11,
    level: 'basic',
    transactionEn: 'Charged depreciation of ₹12,000 on Office Furniture at year-end.',
    transactionMr: 'वर्षाअखेरीस Office Furniture वर ₹12,000 घसारा (Depreciation) आकारला.',
    opts: ['Payment', 'Contra', 'Journal', 'Debit Note'],
    correctKey: 'C',
    explanationEn:
      'Depreciation A/c (Dr.) to Office Furniture A/c (Cr.) involves zero Cash or Bank movement. All non-cash adjustments are recorded in Journal (F7).',
    explanationMr:
      'घसारा (Depreciation) मध्ये कोणताही रोख किंवा बँक व्यवहार होत नाही. अशा सर्व non-cash नोंदी Journal (F7) मध्ये करतात.',
    takeawayEn: 'Depreciation is a non-cash entry = Journal Voucher (F7).',
    takeawayMr: 'घसारा (Depreciation) ही non-cash नोंद असल्याने = Journal Voucher (F7).',
  },
  {
    id: 's7-q12',
    num: 12,
    level: 'basic',
    transactionEn: 'Paid ₹40,000 by cheque to supplier Omkar Distributors.',
    transactionMr: 'सप्लायर Omkar Distributors ला ₹40,000 चा चेक दिला.',
    opts: ['Purchase', 'Contra', 'Journal', 'Payment'],
    correctKey: 'D',
    explanationEn:
      'Paying a Sundry Creditor (Omkar Distributors Dr.) from Bank A/c (Cr.) is an outflow of money, passed in Payment (F5).',
    explanationMr:
      'सप्लायरला थकित बिलाचे पैसे चेकने दिले (Omkar Distributors Dr., Bank Cr.). पैसे बाहेर गेल्यामुळे Payment (F5).',
    takeawayEn: 'Paying a Sundry Creditor by Cash, Cheque, or NEFT = Payment Voucher (F5).',
    takeawayMr: 'सप्लायरचे देणे रोख किंवा चेकने दिल्यास = Payment Voucher (F5).',
  },
  {
    id: 's7-q13',
    num: 13,
    level: 'basic',
    transactionEn: 'Received rent of ₹9,000 in cash from sub-letting an unused shop room.',
    transactionMr: 'दुकानाची अतिरिक्त खोली भाड्याने दिल्याचे ₹9,000 भाडे रोख मिळाले.',
    opts: ['Receipt', 'Payment', 'Sales', 'Contra'],
    correctKey: 'A',
    explanationEn:
      'Cash A/c is Debited and Rent Received A/c (Indirect Income) is Credited. Any income received in cash or bank goes into Receipt (F6).',
    explanationMr:
      'भाड्याचे उत्पन्न रोख स्वरूपात व्यवसायात आले (Cash Dr., Rent Received Cr.). म्हणून Receipt (F6) वापरतात.',
    takeawayEn: 'Indirect income received in cash or bank = Receipt Voucher (F6).',
    takeawayMr: 'कोणतेही उत्पन्न रोख किंवा बँकेत मिळाल्यास = Receipt Voucher (F6).',
  },
  {
    id: 's7-q14',
    num: 14,
    level: 'basic',
    transactionEn: 'Sold 5 ceiling fans for ₹12,500 on immediate cash against bill #B-201.',
    transactionMr: 'बिल क्र. B-201 नुसार 5 सीलिंग फॅन्स ₹12,500 ला रोख विकले.',
    opts: ['Receipt', 'Sales', 'Contra', 'Journal'],
    correctKey: 'B',
    explanationEn:
      'Even when payment is received in cash immediately, selling trading goods against an invoice is recorded in Sales (F8) so inventory and sales registers update accurately.',
    explanationMr:
      'रोख रक्कम लगेच मिळाली असली तरी मुख्य मालाची विक्री बिलासह Sales (F8) मध्येच नोंदवतात जेणेकरून स्टॉक व सेल्स रजिस्टर अचूक राहते.',
    takeawayEn: 'Cash Sales of trading goods = Sales Voucher (F8).',
    takeawayMr: 'मालाची रोख विक्री = Sales Voucher (F8).',
  },
  {
    id: 's7-q15',
    num: 15,
    level: 'basic',
    transactionEn: 'Bought a new wooden counter for the shop for ₹22,000 paid immediately by UPI.',
    transactionMr: 'दुकानासाठी ₹22,000 चा नवीन लाकडी काउंटर UPI द्वारे पैसे देऊन खरेदी केला.',
    opts: ['Purchase', 'Journal', 'Payment', 'Contra'],
    correctKey: 'C',
    explanationEn:
      'Furniture (Fixed Asset) is NOT stock for resale, and money left the bank immediately via UPI (Furniture Dr., Bank Cr.). Hence Payment (F5) is used.',
    explanationMr:
      'लाकडी काउंटर हे Fixed Asset आहे (विक्रीचा माल नाही) आणि पैसे लगेच UPI ने बँकेतून गेले—म्हणून Payment (F5) वापरतात.',
    takeawayEn: 'Fixed Asset purchased via Cash/Bank/UPI = Payment Voucher (F5).',
    takeawayMr: 'रोख/बँक/UPI ने Fixed Asset खरेदी केल्यास = Payment Voucher (F5).',
  },

  // ===================== INTERMEDIATE LEVEL (Q16 – Q30) =====================
  {
    id: 's7-q16',
    num: 16,
    level: 'intermediate',
    transactionEn: 'Transferred ₹75,000 via RTGS from Axis Bank Current A/c to SBI Current A/c of the same company.',
    transactionMr: 'स्वतःच्याच कंपनीच्या Axis Bank Current A/c मधून SBI Current A/c मध्ये ₹75,000 RTGS केले.',
    opts: ['Payment', 'Receipt', 'Journal', 'Contra'],
    correctKey: 'D',
    explanationEn:
      'Both Axis Bank and SBI Bank belong to the same business. Inter-bank transfers within the same company are strictly Contra (F4) entries.',
    explanationMr:
      'Axis Bank आणि SBI Bank दोन्ही एकाच कंपनीची बँक खाती आहेत. एका बँकेतून स्वतःच्याच दुसऱ्या बँकेत पैसे पाठवल्यास Contra (F4) वापरतात.',
    takeawayEn: 'Bank-to-Bank transfer within the same company = Contra Voucher (F4).',
    takeawayMr: 'एकाच कंपनीच्या दोन बँक खात्यांमधील ट्रान्सफर = Contra Voucher (F4).',
  },
  {
    id: 's7-q17',
    num: 17,
    level: 'intermediate',
    transactionEn: 'Purchased 15 laptops for resale at ₹4,50,000 + 18% GST from Pune IT Distributors on cash/bank payment.',
    transactionMr: 'पुनर्विक्रीसाठी Pune IT Distributors कडून 15 लॅपटॉप ₹4,50,000 + 18% GST ला रोख/बँकेने खरेदी केले.',
    opts: ['Purchase', 'Payment', 'Journal', 'Contra'],
    correctKey: 'A',
    explanationEn:
      'Trading stock bought with GST—even if paid immediately—must be recorded in Purchase (F9) so Tally tracks stock items and Input GST credit (GSTR-2B).',
    explanationMr:
      'पुनर्विक्रीसाठी घेतलेला माल व त्यावरील Input GST योग्य प्रकारे ट्रॅक होण्यासाठी रोख खरेदीसुद्धा Purchase (F9) मध्येच नोंदवतात.',
    takeawayEn: 'Cash/Bank purchase of trading goods with GST = Purchase Voucher (F9).',
    takeawayMr: 'GST सह मालाची रोख/बँक खरेदी = Purchase Voucher (F9).',
  },
  {
    id: 's7-q18',
    num: 18,
    level: 'intermediate',
    transactionEn: 'Transferred ₹5,000 from Main Cash to Petty Cash box for daily tea and courier expenses.',
    transactionMr: 'रोजच्या चहा आणि कुरिअर खर्चासाठी Main Cash मधून Petty Cash मध्ये ₹5,000 दिले.',
    opts: ['Payment', 'Contra', 'Journal', 'Receipt'],
    correctKey: 'B',
    explanationEn:
      'Both Main Cash and Petty Cash are under Cash-in-Hand. Moving cash internally between two cash ledgers of the company uses Contra (F4).',
    explanationMr:
      'Main Cash आणि Petty Cash दोन्ही Cash-in-Hand गटातील आहेत. व्यवसायांतर्गत रोख ट्रान्सफर Contra (F4) मध्ये नोंदवतात.',
    takeawayEn: 'Main Cash to Petty Cash transfer = Contra Voucher (F4).',
    takeawayMr: 'Main Cash मधून Petty Cash ला पैसे देणे = Contra Voucher (F4).',
  },
  {
    id: 's7-q19',
    num: 19,
    level: 'intermediate',
    transactionEn: 'Received a business term loan of ₹10,00,000 directly credited into HDFC Bank by Bajaj Finance.',
    transactionMr: 'Bajaj Finance कडून ₹10,00,000 चे व्यवसाय कर्ज थेट HDFC Bank खात्यात जमा झाले.',
    opts: ['Contra', 'Journal', 'Receipt', 'Payment'],
    correctKey: 'C',
    explanationEn:
      'HDFC Bank A/c (Dr.) receives funds from an external lender—Bajaj Finance Loan A/c (Cr.). Any inflow of funds from outside into Cash/Bank is Receipt (F6).',
    explanationMr:
      'कर्जाची रक्कम बाहेरच्या संस्थेकडून बँक खात्यात जमा झाली आहे (HDFC Bank Dr., Loan Cr.). त्यामुळे Receipt (F6) वापरतात.',
    takeawayEn: 'Loan amount received into Bank or Cash = Receipt Voucher (F6).',
    takeawayMr: 'कर्जाचे पैसे बँकेत किंवा रोख मिळाल्यास = Receipt Voucher (F6).',
  },
  {
    id: 's7-q20',
    num: 20,
    level: 'intermediate',
    transactionEn: 'Paid monthly EMI of ₹28,500 (₹22,000 Principal + ₹6,500 Interest) to Bajaj Finance via auto-debit from HDFC Bank.',
    transactionMr: 'Bajaj Finance चा ₹28,500 चा मासिक हप्ता (मुद्दल ₹22,000 + व्याज ₹6,500) HDFC Bank मधून कट झाला.',
    opts: ['Contra', 'Journal', 'Receipt', 'Payment'],
    correctKey: 'D',
    explanationEn:
      'Both Loan Principal (Dr.) and Loan Interest (Dr.) are paid out of HDFC Bank (Cr.). Compound outgoing bank payments are recorded in Payment (F5).',
    explanationMr:
      'कर्जाची मुद्दल आणि व्याज दोन्ही बँक खात्यातून बाहेर गेले आहेत. ही compound entry Payment (F5) मध्ये नोंदवतात.',
    takeawayEn: 'Loan EMI / repayment paid from Bank = Payment Voucher (F5).',
    takeawayMr: 'बँकेतून कर्जाचा हप्ता (EMI) भरल्यास = Payment Voucher (F5).',
  },
  {
    id: 's7-q21',
    num: 21,
    level: 'intermediate',
    transactionEn: 'Wrote off ₹8,500 as Bad Debts because debtor Verma Agencies became insolvent.',
    transactionMr: 'ग्राहक Verma Agencies दिवाळखोर झाल्यामुळे ₹8,500 बुडीत कर्ज (Bad Debts) म्हणून नोंदवले.',
    opts: ['Journal', 'Payment', 'Credit Note', 'Receipt'],
    correctKey: 'A',
    explanationEn:
      'Bad Debts A/c (Dr.) to Verma Agencies (Cr.) involves no cash movement and no return of goods. Pure accounting adjustment → Journal (F7).',
    explanationMr:
      'बुडीत कर्जात रोख पैसे येत नाहीत आणि मालही परत येत नाही (Bad Debts Dr., Verma Agencies Cr.). म्हणून Journal (F7).',
    takeawayEn: 'Bad Debts written off = Journal Voucher (F7).',
    takeawayMr: 'बुडीत कर्ज (Bad Debts) नोंदवण्यासाठी = Journal Voucher (F7).',
  },
  {
    id: 's7-q22',
    num: 22,
    level: 'intermediate',
    transactionEn: 'Paid ₹18,400 GST liability (CGST ₹9,200 + SGST ₹9,200) to Government via SBI NetBanking challan.',
    transactionMr: 'सरकारला ₹18,400 GST (CGST ₹9,200 + SGST ₹9,200) SBI NetBanking चलनद्वारे भरला.',
    opts: ['Journal', 'Payment', 'Contra', 'Debit Note'],
    correctKey: 'B',
    explanationEn:
      'Paying statutory taxes (CGST/SGST Dr.) via bank challan (SBI Bank Cr.) is an actual cash/bank outflow recorded in Payment (F5) (often using Stat Payment).',
    explanationMr:
      'सरकारला बँकेतून प्रत्यक्ष GST चलन भरले आहे (पैसे बँकेतून गेले). त्यामुळे Payment (F5) वापरतात.',
    takeawayEn: 'Statutory GST / TDS tax paid via Bank = Payment Voucher (F5).',
    takeawayMr: 'बँकेद्वारे GST किंवा TDS भरल्यास = Payment Voucher (F5).',
  },
  {
    id: 's7-q23',
    num: 23,
    level: 'intermediate',
    transactionEn: 'Received ₹25,000 advance via NEFT from Sharma Builders for a future cement order.',
    transactionMr: 'पुढील सिमेंट ऑर्डरसाठी Sharma Builders कडून ₹25,000 अ‍ॅडव्हान्स NEFT द्वारे मिळाले.',
    opts: ['Sales', 'Contra', 'Receipt', 'Journal'],
    correctKey: 'C',
    explanationEn:
      'No sales invoice has been issued yet; only advance money has entered the Bank account from a customer. Advance money received goes in Receipt (F6).',
    explanationMr:
      'अजून विक्रीचे बिल बनवलेले नाही, फक्त ग्राहकाकडून आगाऊ रक्कम (Advance) बँकेत आली आहे. म्हणून Receipt (F6).',
    takeawayEn: 'Advance money received from customer = Receipt Voucher (F6).',
    takeawayMr: 'ग्राहकाकडून अ‍ॅडव्हान्स पैसे मिळाल्यास = Receipt Voucher (F6).',
  },
  {
    id: 's7-q24',
    num: 24,
    level: 'intermediate',
    transactionEn: 'Raised an Accounting Invoice of ₹30,000 + 18% GST on Apex Corp for IT Consulting Services.',
    transactionMr: 'Apex Corp ला IT Consulting सेवेसाठी ₹30,000 + 18% GST चे बिल दिले.',
    opts: ['Receipt', 'Journal', 'Credit Note', 'Sales'],
    correctKey: 'D',
    explanationEn:
      'Service businesses bill clients in Sales Voucher (F8) using Accounting Invoice mode (Ctrl + H) to record service revenue and Output GST.',
    explanationMr:
      'सेवा देणाऱ्या व्यवसायांचे (Service Invoice) GST बिल Tally मध्ये Sales (F8) Accounting Invoice मोडमध्ये नोंदवतात.',
    takeawayEn: 'Billing core business services with or without GST = Sales Voucher (F8).',
    takeawayMr: 'मुख्य सेवेचे विक्री बिल = Sales Voucher (F8).',
  },
  {
    id: 's7-q25',
    num: 25,
    level: 'intermediate',
    transactionEn: 'Issued a price-reduction adjustment of ₹2,800 to customer Joshi Hardware because higher rate was billed by mistake.',
    transactionMr: 'बिलात चुकून जास्त दर लागल्यामुळे ग्राहक Joshi Hardware ला ₹2,800 ची दर कपात (Rate Difference) दिली.',
    opts: ['Credit Note', 'Debit Note', 'Payment', 'Sales'],
    correctKey: 'A',
    explanationEn:
      'Even without physical goods return, reducing a customer’s sales invoice value after billing is recorded via Credit Note (Alt + F6).',
    explanationMr:
      'माल परत न घेताही ग्राहकाच्या बिलातील जास्त आकारलेली रक्कम कमी करण्यासाठी Credit Note (Alt + F6) देतात.',
    takeawayEn: 'Post-sale rate difference / discount allowed to customer = Credit Note (Alt + F6).',
    takeawayMr: 'विक्रीनंतर ग्राहकाला दिलेली दर कपात / सूट = Credit Note (Alt + F6).',
  },
  {
    id: 's7-q26',
    num: 26,
    level: 'intermediate',
    transactionEn: 'Claimed ₹4,000 deduction from supplier Nagpur Agro Mills for excess freight overcharged on purchase bill.',
    transactionMr: 'खरेदी बिलात जास्त भाडे आकारल्यामुळे सप्लायर Nagpur Agro Mills कडे ₹4,000 ची कपात नोंदवली.',
    opts: ['Credit Note', 'Debit Note', 'Receipt', 'Purchase'],
    correctKey: 'B',
    explanationEn:
      'Reducing a supplier’s purchase invoice amount due to overcharging or shortage requires issuing a Debit Note (Alt + F5) against the Sundry Creditor.',
    explanationMr:
      'सप्लायरने बिलात जास्त रक्कम लावली असल्यास त्याचे देणे कमी करण्यासाठी Debit Note (Alt + F5) वापरतात.',
    takeawayEn: 'Post-purchase overcharge or shortage claim on supplier = Debit Note (Alt + F5).',
    takeawayMr: 'खरेदी बिलातील जास्त रक्कम कमी करण्यासाठी = Debit Note (Alt + F5).',
  },
  {
    id: 's7-q27',
    num: 27,
    level: 'intermediate',
    transactionEn: 'Bank deducted ₹590 as quarterly SMS & cheque-book charges directly from SBI Current A/c.',
    transactionMr: 'SBI Current A/c मधून बँकेने ₹590 त्रैमासिक SMS व चेकबुक चार्जेस थेट कापून घेतले.',
    opts: ['Contra', 'Journal', 'Payment', 'Debit Note'],
    correctKey: 'C',
    explanationEn:
      'Bank Charges A/c (Dr.) is an indirect expense and SBI Current A/c (Cr.) decreases. Whenever bank deducts charges, pass a Payment (F5) voucher.',
    explanationMr:
      'Bank Charges हा खर्च असून बँकेतून पैसे कमी झाले आहेत (Bank Charges Dr., SBI Bank Cr.). म्हणून Payment (F5).',
    takeawayEn: 'Bank charges deducted in passbook = Payment Voucher (F5).',
    takeawayMr: 'बँकेने कापलेले चार्जेस (Bank Charges) = Payment Voucher (F5).',
  },
  {
    id: 's7-q28',
    num: 28,
    level: 'intermediate',
    transactionEn: 'HDFC Bank credited ₹3,450 as quarterly interest on Fixed Deposit into our bank account.',
    transactionMr: 'HDFC Bank ने Fixed Deposit चे ₹3,450 व्याज थेट आपल्या बँक खात्यात जमा केले.',
    opts: ['Contra', 'Journal', 'Sales', 'Receipt'],
    correctKey: 'D',
    explanationEn:
      'HDFC Bank A/c (Dr.) increases and Interest Received A/c (Cr.) is an indirect income. Money enters our bank from an income source → Receipt (F6).',
    explanationMr:
      'बँक खात्यात व्याजाचे उत्पन्न जमा झाले आहे (HDFC Bank Dr., Interest Received Cr.). म्हणून Receipt (F6).',
    takeawayEn: 'Bank / FD Interest credited in passbook = Receipt Voucher (F6).',
    takeawayMr: 'बँकेत व्याज जमा झाल्यास = Receipt Voucher (F6).',
  },
  {
    id: 's7-q29',
    num: 29,
    level: 'intermediate',
    transactionEn: 'Purchased raw cotton bales worth ₹2,15,000 on 30-day credit from Vidarbha Ginning Mills.',
    transactionMr: 'Vidarbha Ginning Mills कडून 30 दिवसांच्या उधारीवर ₹2,15,000 च्या कच्च्या कापसाच्या गाठी खरेदी केल्या.',
    opts: ['Purchase', 'Journal', 'Payment', 'Stock Journal'],
    correctKey: 'A',
    explanationEn:
      'Raw material bought for manufacturing/processing is inventory purchase—always recorded in Purchase Voucher (F9).',
    explanationMr:
      'उत्पादनासाठी घेतलेला कच्चा माल (Raw Material) ही खरेदी असल्याने नेहमी Purchase (F9) मध्ये नोंद होते.',
    takeawayEn: 'Raw material purchase (cash or credit) = Purchase Voucher (F9).',
    takeawayMr: 'उत्पादनासाठी कच्चा माल खरेदी = Purchase Voucher (F9).',
  },
  {
    id: 's7-q30',
    num: 30,
    level: 'intermediate',
    transactionEn: 'Received ₹48,500 cheque from debtor Metro Electricals in full settlement of ₹50,000 bill (₹1,500 cash discount allowed).',
    transactionMr: 'ग्राहक Metro Electricals कडून ₹50,000 च्या बिलापोटी ₹48,500 चा चेक मिळाला आणि ₹1,500 रोख सूट दिली.',
    opts: ['Credit Note', 'Receipt', 'Contra', 'Sales'],
    correctKey: 'B',
    explanationEn:
      'This is a compound Receipt entry: Bank A/c Dr. ₹48,500 + Discount Allowed Dr. ₹1,500, To Metro Electricals Cr. ₹50,000. Recorded in Receipt (F6).',
    explanationMr:
      'ही compound Receipt नोंद आहे (Bank Dr. ₹48,500, Discount Allowed Dr. ₹1,500, Metro Electricals Cr. ₹50,000). म्हणून Receipt (F6).',
    takeawayEn: 'Customer payment received with cash discount allowed = Receipt Voucher (F6).',
    takeawayMr: 'रोख सवलतीसह ग्राहकाकडून पैसे मिळाल्यास = Receipt Voucher (F6).',
  },

  // ===================== ADVANCED LEVEL (Q31 – Q45) =====================
  {
    id: 's7-q31',
    num: 31,
    level: 'advanced',
    transactionEn: 'Proprietor withdrew ₹25,000 cash from SBI Business Account for his daughter’s college fees.',
    transactionMr: 'मालकाने मुलीच्या कॉलेज फीसाठी (वैयक्तिक खर्च) SBI व्यवसाय खात्यातून ₹25,000 रोख काढले.',
    opts: ['Contra', 'Journal', 'Payment', 'Receipt'],
    correctKey: 'C',
    explanationEn:
      'Classic trap! Because the cash was withdrawn for PERSONAL use (Drawings A/c Dr., SBI Bank A/c Cr.), it is NOT an office cash withdrawal. Money left the business → Payment (F5), NOT Contra (F4).',
    explanationMr:
      'महत्त्वाचा ट्रॅप! पैसे ऑफिससाठी नव्हे तर वैयक्तिक खर्चासाठी (Drawings) काढले आहेत. त्यामुळे Contra (F4) नव्हे तर Payment (F5) वापरतात.',
    takeawayEn: 'Bank withdrawal for PERSONAL use (Drawings) = Payment (F5), never Contra (F4).',
    takeawayMr: 'वैयक्तिक वापरासाठी बँकेतून काढलेले पैसे = Payment (F5), Contra (F4) नाही.',
  },
  {
    id: 's7-q32',
    num: 32,
    level: 'advanced',
    transactionEn: 'Purchased a heavy-duty Xerox Machine worth ₹1,45,000 on 60-day credit from Canon India for office use.',
    transactionMr: 'ऑफिसच्या वापरासाठी Canon India कडून ₹1,45,000 ची Xerox Machine 60 दिवसांच्या उधारीवर खरेदी केली.',
    opts: ['Purchase', 'Payment', 'Debit Note', 'Journal'],
    correctKey: 'D',
    explanationEn:
      'Xerox Machine is a Fixed Asset (Office Equipment), NOT stock for resale, and no cash/bank is paid yet. Credit purchase of Fixed Assets goes in Journal (F7), NOT Purchase (F9).',
    explanationMr:
      'Xerox Machine ही विक्रीचा माल नसून Fixed Asset आहे आणि ती उधारीवर घेतली आहे. उधारीवर Fixed Asset खरेदी नेहमी Journal (F7) मध्ये नोंदवतात.',
    takeawayEn: 'Fixed Asset purchased ON CREDIT = Journal Voucher (F7), not Purchase (F9).',
    takeawayMr: 'उधारीवर Fixed Asset खरेदी = Journal Voucher (F7), Purchase (F9) नाही.',
  },
  {
    id: 's7-q33',
    num: 33,
    level: 'advanced',
    transactionEn: 'Proprietor took 3 branded shirts worth ₹4,500 from shop inventory for personal family use.',
    transactionMr: 'मालकाने दुकानातील ₹4,500 चे 3 शर्ट्स घरच्या वैयक्तिक वापरासाठी नेले.',
    opts: ['Journal', 'Payment', 'Sales', 'Credit Note'],
    correctKey: 'A',
    explanationEn:
      'Drawings A/c (Dr.) to Purchase A/c (Cr.) involves goods leaving at cost without any Cash/Bank movement or commercial sale. Recorded in Journal (F7).',
    explanationMr:
      'मालकाने रोख नव्हे तर माल (Goods) घरी नेला आहे (Drawings Dr., Purchase Cr.). रोख व्यवहार नसल्याने Journal (F7) वापरतात.',
    takeawayEn: 'Goods withdrawn by proprietor for personal use = Journal Voucher (F7).',
    takeawayMr: 'मालकाने वैयक्तिक वापरासाठी माल नेल्यास = Journal Voucher (F7).',
  },
  {
    id: 's7-q34',
    num: 34,
    level: 'advanced',
    transactionEn: 'Sold an old office delivery van on credit for ₹1,10,000 to Bharat Motors (book value ₹1,10,000).',
    transactionMr: 'ऑफिसची जुनी डिलिव्हरी व्हॅन Bharat Motors ला ₹1,10,000 मध्ये उधारीवर विकली.',
    opts: ['Sales', 'Journal', 'Receipt', 'Debit Note'],
    correctKey: 'B',
    explanationEn:
      'Selling a used Fixed Asset is not regular trading sales, and no money has been received yet (Bharat Motors Dr., Delivery Van A/c Cr.). Therefore Journal (F7) is required.',
    explanationMr:
      'जुनी मालमत्ता (Fixed Asset) उधारीवर विकल्यास ती नियमित विक्री नसते व पैसेही आलेले नसतात—म्हणून Sales (F8) नव्हे तर Journal (F7).',
    takeawayEn: 'Credit sale of an old Fixed Asset = Journal Voucher (F7), not Sales (F8).',
    takeawayMr: 'जुनी मालमत्ता उधारीवर विकल्यास = Journal Voucher (F7), Sales (F8) नाही.',
  },
  {
    id: 's7-q35',
    num: 35,
    level: 'advanced',
    transactionEn: 'Sold old scrap office chairs and tables for ₹6,000 and received immediate cash.',
    transactionMr: 'ऑफिसच्या जुन्या खुर्च्या व टेबल ₹6,000 ला विकून लगेच रोख पैसे मिळाले.',
    opts: ['Sales', 'Journal', 'Receipt', 'Contra'],
    correctKey: 'C',
    explanationEn:
      'Old office furniture is a Fixed Asset (not trading stock) sold for immediate cash (Cash A/c Dr., Furniture A/c Cr.). Cash inflow from asset disposal is recorded in Receipt (F6).',
    explanationMr:
      'जुने फर्निचर ही Fixed Asset असून विक्रीतून लगेच रोख पैसे व्यवसायात आले (Cash Dr., Furniture Cr.). म्हणून Receipt (F6) वापरतात.',
    takeawayEn: 'Cash sale of an old Fixed Asset = Receipt Voucher (F6).',
    takeawayMr: 'जुनी मालमत्ता रोख विकून पैसे मिळाल्यास = Receipt Voucher (F6).',
  },
  {
    id: 's7-q36',
    num: 36,
    level: 'advanced',
    transactionEn: 'Adjusted March Output CGST ₹14,000 & Output SGST ₹14,000 against available Input GST Tax Credit (ITC) before paying balance.',
    transactionMr: 'मार्चचा Output CGST ₹14,000 व Output SGST ₹14,000 उपलब्ध Input GST Credit (ITC) मधून समायोजित (Set-off) केला.',
    opts: ['Payment', 'Debit Note', 'Credit Note', 'Journal'],
    correctKey: 'D',
    explanationEn:
      'Setting off Output GST against Input GST transfers balances purely between Duties & Taxes ledgers without touching Bank/Cash. In Tally Prime, GST set-off uses Journal (F7).',
    explanationMr:
      'Output GST व Input GST चे समायोजन (Set-off) केवळ Duties & Taxes खात्यांमध्ये होते, यात बँकेतून पैसे जात नाहीत—म्हणून Journal (F7).',
    takeawayEn: 'Output GST set-off against Input GST (ITC) = Journal Voucher (F7).',
    takeawayMr: 'GST Input-Output समायोजन (Set-off) = Journal Voucher (F7).',
  },
  {
    id: 's7-q37',
    num: 37,
    level: 'advanced',
    transactionEn: 'Goods worth ₹16,000 were destroyed in a godown fire (uninsured loss).',
    transactionMr: 'गोदामात लागलेल्या आगीत ₹16,000 चा माल जळून खाक झाला (विमा नसलेले नुकसान).',
    opts: ['Journal', 'Payment', 'Debit Note', 'Sales'],
    correctKey: 'A',
    explanationEn:
      'Loss by Fire A/c (Dr.) to Purchase A/c (Cr.) is an abnormal non-cash stock loss adjustment. Passed in Journal (F7).',
    explanationMr:
      'आगीमुळे झालेले नुकसान (Loss by Fire Dr., Purchase Cr.) यात रोख व्यवहार नसतो. त्यामुळे Journal (F7) मध्ये नोंद होते.',
    takeawayEn: 'Goods lost by fire, theft, or free samples = Journal Voucher (F7).',
    takeawayMr: 'आगीत जळालेला माल किंवा मोफत नमुने वाटप = Journal Voucher (F7).',
  },
  {
    id: 's7-q38',
    num: 38,
    level: 'advanced',
    transactionEn: 'Deposited ₹50,000 cash into company’s SBI Bank Overdraft (OD) Account to reduce OD balance.',
    transactionMr: 'कंपनीच्या SBI Bank Overdraft (OD) खात्यातील शिल्लक कमी करण्यासाठी ₹50,000 रोख जमा केले.',
    opts: ['Payment', 'Contra', 'Receipt', 'Journal'],
    correctKey: 'B',
    explanationEn:
      'In Tally Prime, Bank OD A/c is treated as a bank account eligible in Contra (F4). Moving cash from office Cash A/c into own Bank OD A/c is a Contra (F4) entry.',
    explanationMr:
      'Tally Prime मध्ये स्वतःच्या Bank OD खात्यात रोख जमा करणे किंवा काढणे हे अंतर्गत बँक व्यवहार मानले जाते—म्हणून Contra (F4) वापरतात.',
    takeawayEn: 'Cash deposited into own Bank OD Account = Contra Voucher (F4).',
    takeawayMr: 'स्वतःच्या Bank OD खात्यात रोख भरल्यास = Contra Voucher (F4).',
  },
  {
    id: 's7-q39',
    num: 39,
    level: 'advanced',
    transactionEn: 'Provided for unpaid March electricity expense ₹7,800 (bill received on 31 March, to be paid in April).',
    transactionMr: 'मार्चचे ₹7,800 वीज बिल 31 मार्चला आले असून ते एप्रिलमध्ये भरायचे आहे—वर्षाअखेरीस थकित खर्चाची नोंद केली.',
    opts: ['Payment', 'Purchase', 'Journal', 'Debit Note'],
    correctKey: 'C',
    explanationEn:
      'Electricity Expense A/c (Dr.) to Electricity Payable A/c (Cr.) books the accrual in the right financial year without any cash outflow yet → Journal (F7).',
    explanationMr:
      'पैसे अजून दिलेले नाहीत, फक्त वर्षाअखेरीस थकित खर्चाची तरतूद (Outstanding Expense) केली आहे—म्हणून Journal (F7).',
    takeawayEn: 'Outstanding / Prepaid expense provisions at year-end = Journal Voucher (F7).',
    takeawayMr: 'थकित (Outstanding) किंवा आगाऊ (Prepaid) खर्चाचे समायोजन = Journal Voucher (F7).',
  },
  {
    id: 's7-q40',
    num: 40,
    level: 'advanced',
    transactionEn: 'Issued a GST Credit Note of ₹11,800 (₹10,000 + ₹1,800 GST) to a dealer as annual volume discount after achieving sales target.',
    transactionMr: 'वार्षिक विक्री टार्गेट पूर्ण केल्याबद्दल डीलरला ₹11,800 (₹10,000 + GST) ची वार्षिक डिस्काउंट Credit Note दिली.',
    opts: ['Journal', 'Debit Note', 'Payment', 'Credit Note'],
    correctKey: 'D',
    explanationEn:
      'Post-supply volume discount with GST adjustment issued to a buyer must be recorded in Credit Note (Alt + F6) so Output GST liability reduces accurately in GSTR-1.',
    explanationMr:
      'विक्रीनंतर डीलरला दिलेला GST सहित Volume Discount GSTR-1 मध्ये योग्य प्रकारे समायोजित होण्यासाठी Credit Note (Alt + F6) वापरतात.',
    takeawayEn: 'Post-sale GST discount / turnover rebate to customer = Credit Note (Alt + F6).',
    takeawayMr: 'विक्रीनंतर ग्राहकाला दिलेली GST सवलत = Credit Note (Alt + F6).',
  },
  {
    id: 's7-q41',
    num: 41,
    level: 'advanced',
    transactionEn: 'Supplier billed 100 units, but only 95 units arrived; raised a ₹5,900 GST claim against the supplier for 5 short-received units.',
    transactionMr: 'सप्लायरने 100 नग बिलात लावले पण प्रत्यक्ष 95 नगच आले; कमी आलेल्या 5 नगांसाठी ₹5,900 चा GST क्लेम नोंदवला.',
    opts: ['Debit Note', 'Credit Note', 'Purchase', 'Journal'],
    correctKey: 'A',
    explanationEn:
      'Raising a shortage claim against a supplier reduces the Sundry Creditor’s balance and reverses Input GST—recorded in Debit Note (Alt + F5).',
    explanationMr:
      'सप्लायरकडे कमी आलेल्या मालाची कपात (Shortage Claim) आणि Input GST परतफेड Debit Note (Alt + F5) मध्ये नोंदवतात.',
    takeawayEn: 'Shortage or damage claim against a supplier = Debit Note (Alt + F5).',
    takeawayMr: 'सप्लायरकडील मालाच्या तुटवड्याचा क्लेम = Debit Note (Alt + F5).',
  },
  {
    id: 's7-q42',
    num: 42,
    level: 'advanced',
    transactionEn: 'Paid ₹12,000 as 1-year advance shop insurance premium to New India Assurance by cheque.',
    transactionMr: 'New India Assurance ला 1 वर्षाचा आगाऊ दुकान विमा हप्ता ₹12,000 चेकने भरला.',
    opts: ['Journal', 'Payment', 'Contra', 'Purchase'],
    correctKey: 'B',
    explanationEn:
      'Even though it is a prepaid/advance expense, actual money is leaving the Bank account by cheque today (Prepaid Insurance Dr., Bank Cr.) → Payment (F5).',
    explanationMr:
      'हा आगाऊ (Prepaid) खर्च असला तरी आज प्रत्यक्ष चेकने बँकेतून पैसे बाहेर गेले आहेत—म्हणून Payment (F5) वापरतात.',
    takeawayEn: 'Paying prepaid expense or security deposit by Cash/Bank = Payment Voucher (F5).',
    takeawayMr: 'रोख/बँकेतून Prepaid खर्च किंवा Deposit भरल्यास = Payment Voucher (F5).',
  },
  {
    id: 's7-q43',
    num: 43,
    level: 'advanced',
    transactionEn: 'Mistakenly posted ₹6,000 Repairs Expense into Office Furniture A/c; passing a rectification entry to move ₹6,000 from Furniture to Repairs.',
    transactionMr: '₹6,000 चा दुरुस्ती खर्च चुकून Office Furniture खात्यात नोंदवला गेला होता; तो दुरुस्त करण्यासाठी Rectification Entry केली.',
    opts: ['Payment', 'Debit Note', 'Journal', 'Credit Note'],
    correctKey: 'C',
    explanationEn:
      'Repairs A/c (Dr.) to Office Furniture A/c (Cr.) corrects a wrong ledger posting without any Cash or Bank flow. All rectification entries belong to Journal (F7).',
    explanationMr:
      'चुकीच्या खात्यातून बरोबर खात्यात रक्कम वळवण्यासाठी (Rectification) कोणताही रोख व्यवहार नसतो—म्हणून Journal (F7).',
    takeawayEn: 'Rectification of accounting errors between ledgers = Journal Voucher (F7).',
    takeawayMr: 'खात्यांमधील चूक दुरुस्ती (Rectification Entry) = Journal Voucher (F7).',
  },
  {
    id: 's7-q44',
    num: 44,
    level: 'advanced',
    transactionEn: 'Received ₹9,500 dividend directly into SBI Current A/c from company’s equity share investments.',
    transactionMr: 'कंपनीच्या शेअर गुंतवणुकीवरील ₹9,500 लाभांश (Dividend) थेट SBI Current A/c मध्ये जमा झाला.',
    opts: ['Contra', 'Journal', 'Sales', 'Receipt'],
    correctKey: 'D',
    explanationEn:
      'SBI Current A/c (Dr.) increases and Dividend Received A/c (Cr. Indirect Income) is credited. Direct bank inflows from investments are recorded in Receipt (F6).',
    explanationMr:
      'गुंतवणुकीवरील लाभांश (Indirect Income) बँक खात्यात जमा झाला (SBI Bank Dr., Dividend Received Cr.). म्हणून Receipt (F6).',
    takeawayEn: 'Dividend, interest, or refund credited into Bank = Receipt Voucher (F6).',
    takeawayMr: 'लाभांश, व्याज किंवा रिफंड बँकेत जमा झाल्यास = Receipt Voucher (F6).',
  },
  {
    id: 's7-q45',
    num: 45,
    level: 'advanced',
    transactionEn: 'Paid ₹1,20,000 as refundable shop security deposit to landlord via NEFT from HDFC Bank.',
    transactionMr: 'घरमालकाला दुकानाचे परत मिळणारे ₹1,20,000 सिक्युरिटी डिपॉझिट HDFC Bank मधून NEFT केले.',
    opts: ['Payment', 'Journal', 'Contra', 'Purchase'],
    correctKey: 'A',
    explanationEn:
      'Shop Security Deposit A/c (Dr. Deposits Asset) is created and HDFC Bank A/c (Cr.) is paid out. Any money paid out from Bank/Cash to an external party is Payment (F5).',
    explanationMr:
      'सिक्युरिटी डिपॉझिट ही मालमत्ता (Deposits Asset) असली तरी बँकेतून बाहेरच्या व्यक्तीला पैसे दिले आहेत—म्हणून Payment (F5).',
    takeawayEn: 'Paying Security Deposit or Advance to party via Cash/Bank = Payment Voucher (F5).',
    takeawayMr: 'कोणत्याही पार्टीला डिपॉझिट किंवा अ‍ॅडव्हान्स बँकेतून दिल्यास = Payment Voucher (F5).',
  },
];

const OPTION_KEYS: VoucherMcqOptionKey[] = ['A', 'B', 'C', 'D'];

export const SESSION_07_QUIZ_MCQS: SessionSevenMcq[] = RAW_QUESTIONS.map((item) => ({
  id: item.id,
  num: item.num,
  level: item.level,
  transaction: item.transactionEn,
  question: 'Which Tally Prime voucher type should be used to record this transaction?',
  options: item.opts.map((voucherName, idx) => ({
    key: OPTION_KEYS[idx],
    label: voucherName,
    shortcut: VOUCHER_SHORTCUT_MAP[voucherName] ?? '',
  })),
  correctKey: item.correctKey,
  explanation: item.explanationEn,
  keyTakeaway: item.takeawayEn,
}));

export const SESSION_07_QUIZ_MR: Record<string, SessionSevenMcqMarathi> = Object.fromEntries(
  RAW_QUESTIONS.map((item) => [
    item.id,
    {
      transaction: item.transactionMr,
      question: 'हा व्यवहार Tally Prime मधील कोणत्या Voucher Type मध्ये नोंदवावा?',
      explanation: item.explanationMr,
      keyTakeaway: item.takeawayMr,
    },
  ])
);
