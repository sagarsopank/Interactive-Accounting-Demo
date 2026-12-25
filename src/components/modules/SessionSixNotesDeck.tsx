import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FolderTree,
  Keyboard,
  Layers,
  Scale,
  Wrench,
} from 'lucide-react';
import {
  LEDGER_COMMON_TRAPS,
  LEDGER_SCREEN_FIELDS,
  LEDGER_SHORTCUTS,
  LEDGER_TYPE_CONFIGS,
} from '../../data/sessionSixNotesData';
import type { FontScaleKey } from '../../utils/viewerState';
import {
  SLIDE_TYPE_SCALES,
  SlideDeckViewer,
  type PresentationSlide,
} from './SlideDeckViewer';

interface SessionSixNotesDeckProps {
  deckId: string;
  sessionNumber: string;
  subItemCode: string;
  subItemTitle: string;
  topicTitle: string;
  fontScale: FontScaleKey;
  selectedLanguage: string;
  onSelectLanguage?: (code: string) => void;
  slideshowTrigger?: number;
}

export function SessionSixNotesDeck({
  deckId,
  sessionNumber,
  subItemCode,
  subItemTitle,
  topicTitle,
  fontScale,
  selectedLanguage,
  onSelectLanguage,
  slideshowTrigger,
}: SessionSixNotesDeckProps) {
  const isMarathi = selectedLanguage === 'mr';
  const t = SLIDE_TYPE_SCALES[fontScale];

  const slides: PresentationSlide[] = useMemo(() => {
    return [
      // SLIDE 1: What is a Ledger in Tally Prime?
      {
        id: 's6-slide-01-overview',
        title: '1. What is a Ledger in Tally Prime?',
        content: (
          <div className="space-y-5">
            <div className="border-b border-[#E5DDD2] pb-3.5">
              <p className="font-display text-[11px] sm:text-xs font-bold uppercase tracking-[0.09em] text-[#0057FF]">
                SESSION 06 / TALLY PRIME ACCOUNTING MASTERS
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-1 leading-tight ${t.coverTitle}`}>
                Ledger Creation in Tally Prime
              </h3>
              <p
                lang={isMarathi ? 'mr' : 'en'}
                className={`text-[#0A2242]/80 mt-1.5 ${t.body}`}
              >
                {isMarathi
                  ? 'Tally Prime मध्ये Ledger म्हणजे वास्तविक अकाउंट हेड — ज्यामध्ये सर्व व्यवहारांची (vouchers ची) नोंद होते. Groups फक्त वर्गीकरणासाठी असतात, तर Ledgers मध्ये प्रत्यक्ष रकम (Dr/Cr) नोंदवली जाते.'
                  : 'A Ledger is the actual account head in Tally Prime where transactions are recorded. While Groups organize accounts into reports, Ledgers hold every debit and credit voucher entry.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="rounded-md border border-slate-200 bg-[#F8FAFC] p-4">
                <p className="font-mono text-xs font-semibold text-[#0B63CE]">Level 01 · Top</p>
                <p className={`font-serif font-bold text-[#0A2242] mt-1 ${t.cardTitle}`}>
                  Primary Group
                </p>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-slate-600 mt-1 ${t.small}`}>
                  {isMarathi
                    ? 'Balance Sheet किंवा P&L ची मुख्य श्रेणी (उदा. Indirect Expenses).'
                    : 'Main Balance Sheet or P&L category (e.g., Indirect Expenses).'}
                </p>
              </div>

              <div className="rounded-md border border-[#BFDBFE] bg-[#EFF6FF]/60 p-4">
                <p className="font-mono text-xs font-semibold text-[#0B63CE]">Level 02 · Middle</p>
                <p className={`font-serif font-bold text-[#0A2242] mt-1 ${t.cardTitle}`}>
                  Accounting Sub-Group
                </p>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-slate-600 mt-1 ${t.small}`}>
                  {isMarathi
                    ? 'Session 05 मध्ये आपण तयार केलेले सुटसुटीत उप-गट (उदा. Rent Expenses).'
                    : 'Predefined or custom Sub-Group created in Session 05 (e.g., Rent Expenses).'}
                </p>
              </div>

              <div className="rounded-md border border-emerald-200 bg-emerald-50/55 p-4">
                <p className="font-mono text-xs font-semibold text-emerald-700">Level 03 · Account</p>
                <p className={`font-serif font-bold text-[#0A2242] mt-1 ${t.cardTitle}`}>
                  Ledger (Account Head)
                </p>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-slate-600 mt-1 ${t.small}`}>
                  {isMarathi
                    ? 'प्रत्यक्ष व्यवहार नोंदवण्याचे खाते (उदा. Head Office Rent A/c).'
                    : 'Actual account used in vouchers (e.g., Head Office Rent A/c).'}
                </p>
              </div>
            </div>

            <div className="rounded-md border border-slate-200 bg-[#F8FAFC] px-4 py-3 flex items-center gap-3">
              <BookOpen className="w-4.5 h-4.5 text-[#0B63CE] shrink-0" aria-hidden="true" />
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-slate-700 ${t.small}`}>
                <strong className="text-slate-900">
                  {isMarathi ? 'महत्त्वाचा नियम:' : 'Core Rule:'}
                </strong>{' '}
                {isMarathi
                  ? 'Tally Prime मध्ये तुम्ही थेट Group मध्ये voucher entry करू शकत नाही — त्यासाठी किमान एक Ledger तयार असणे आवश्यक असते.'
                  : 'You can never pass a voucher entry directly into a Group—Tally Prime always requires a Ledger created under a Group or Sub-Group.'}
              </p>
            </div>
          </div>
        ),
      },

      // SLIDE 2: 2 Predefined Ledgers in Tally Prime
      {
        id: 's6-slide-02-predefined',
        title: '2. Two Predefined Ledgers in Every New Company',
        content: (
          <div className="space-y-4">
            <div className="border-b border-slate-200 pb-3">
              <p className="font-display text-xs font-semibold text-[#0B63CE]">
                Built-In Masters · Ready Automatically
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-1 ${t.slideHeading}`}>
                2 Predefined Ledgers Created by Default
              </h3>
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-slate-600 mt-1 ${t.body}`}>
                {isMarathi
                  ? 'Tally Prime मध्ये नवीन company तयार केल्याबरोबर 28 Groups सोबतच 2 Ledgers आपोआप तयार होतात.'
                  : 'Just like the 28 predefined Groups, Tally Prime automatically creates 2 default Ledgers the moment you create a new company.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-md border border-[#BFDBFE] bg-[#EFF6FF]/50 p-5 space-y-2.5">
                <p className="font-mono text-xs font-semibold text-[#0B63CE]">
                  Predefined Ledger 01 · Under Cash-in-Hand
                </p>
                <h4 className={`font-serif font-bold text-[#0A2242] ${t.cardTitle}`}>Cash</h4>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-slate-700 leading-relaxed ${t.cardBody}`}>
                  {isMarathi
                    ? 'रोख व्यवहारांसाठी (Cash receipts आणि Cash payments) हा ledger आधीच तयार असतो. तुम्ही Alter मध्ये जाऊन फक्त Opening Balance टाकू शकता.'
                    : 'Ready for all cash receipts, payments, and contra entries. You can open Alter → Ledger to enter your opening cash balance, or add extra petty cash ledgers separately.'}
                </p>
              </div>

              <div className="rounded-md border border-emerald-200 bg-emerald-50/50 p-5 space-y-2.5">
                <p className="font-mono text-xs font-semibold text-emerald-700">
                  Predefined Ledger 02 · Under Primary
                </p>
                <h4 className={`font-serif font-bold text-[#0A2242] ${t.cardTitle}`}>
                  Profit &amp; Loss A/c
                </h4>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-slate-700 leading-relaxed ${t.cardBody}`}>
                  {isMarathi
                    ? 'मागील वर्षाचा नफा किंवा तोटा (Opening P&L Balance) नोंदवण्यासाठी हा ledger असतो. हा ledger delete करता येत नाही आणि दुप्पट बनवता येत नाही.'
                    : 'Holds the previous year’s brought-forward profit or loss balance. This system ledger cannot be deleted and should never be recreated manually.'}
                </p>
              </div>
            </div>

            <div className="rounded-md border border-amber-200 bg-amber-50/60 px-4 py-3 flex items-center gap-3">
              <AlertTriangle className="w-4.5 h-4.5 text-amber-700 shrink-0" aria-hidden="true" />
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-amber-950 ${t.small}`}>
                <strong>{isMarathi ? 'लक्षात ठेवा:' : 'Important:'}</strong>{' '}
                {isMarathi
                  ? 'नवीन company मध्ये इतर सर्व ledgers (Bank, Capital, Customers, Suppliers, Expenses, Sales, Purchase, GST) आपल्याला स्वतः create करावे लागतात.'
                  : 'All other ledgers—Bank, Capital, Debtors, Creditors, Sales, Purchase, Expenses, Assets, and GST—must be created by the accountant.'}
              </p>
            </div>
          </div>
        ),
      },

      // SLIDE 3: Single Ledger Creation Path & Fields
      {
        id: 's6-slide-03-single-create',
        title: '3. Single Ledger Creation Path & Essential Fields',
        content: (
          <div className="space-y-4">
            <div className="border-b border-slate-200 pb-3 flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="font-display text-xs font-semibold text-[#0B63CE]">
                  Method 01 · Standard Creation
                </p>
                <h3 className={`font-serif font-bold text-[#0A2242] mt-1 ${t.slideHeading}`}>
                  Creating a Single Ledger in Tally Prime
                </h3>
              </div>
              <p className="font-mono text-xs font-semibold text-[#0F2942] bg-[#EFF6FF] border border-[#BFDBFE] rounded px-3 py-1">
                Gateway of Tally → Create → Ledger
              </p>
            </div>

            <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
              <table className={`w-full border-collapse text-left ${t.small}`}>
                <thead>
                  <tr className="bg-[#0F2942] text-white">
                    <th className="py-2 px-3.5 font-display font-semibold w-40 border-r border-white/15">
                      Screen Field
                    </th>
                    <th className="py-2 px-3.5 font-display font-semibold border-r border-white/15">
                      {isMarathi ? 'काय भरावे? (Purpose)' : 'What to Enter'}
                    </th>
                    <th className="py-2 px-3.5 font-display font-semibold w-60">
                      Example
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {LEDGER_SCREEN_FIELDS.map((item) => (
                    <tr key={item.field} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3.5 font-display font-semibold text-[#0F2942] bg-[#F8FAFC] border-r border-slate-200">
                        {item.field}
                      </td>
                      <td
                        lang={isMarathi ? 'mr' : 'en'}
                        className="py-2.5 px-3.5 text-slate-700 border-r border-slate-200"
                      >
                        {isMarathi ? item.purposeMr : item.purposeEn}
                      </td>
                      <td className="py-2.5 px-3.5 font-mono text-slate-900">
                        {item.example}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p lang={isMarathi ? 'mr' : 'en'} className={`text-slate-600 ${t.small}`}>
              <strong className="text-slate-900">{isMarathi ? 'टिप:' : 'Quick Save:'}</strong>{' '}
              {isMarathi
                ? 'Name आणि Under भरल्यानंतर Accept (Yes) करण्यासाठी Enter दाबा किंवा थेट Ctrl + A दाबा.'
                : 'After entering Name, Under, and any required details, press Enter on Accept (Yes) or press Ctrl + A to save immediately.'}
            </p>
          </div>
        ),
      },

      // SLIDE 4: Placing Ledgers Under Custom Accounting Sub-Groups
      {
        id: 's6-slide-04-under-subgroup',
        title: '4. Placing Ledgers Under Custom Sub-Groups',
        content: (
          <div className="space-y-4">
            <div className="border-b border-slate-200 pb-3">
              <p className="font-display text-xs font-semibold text-[#0B63CE]">
                Connecting Session 05 → Session 06
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-1 ${t.slideHeading}`}>
                Selecting Your Custom Accounting Sub-Group in "Under"
              </h3>
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-slate-600 mt-1 ${t.body}`}>
                {isMarathi
                  ? 'Session 05 मध्ये आपण JMD Textiles, Sahyadri Electronics आणि Shree Ganesh Agro साठी Custom Accounting Sub-Groups तयार केले आहेत. आता प्रत्येक Ledger त्याच्या योग्य Sub-Group च्या खाली create करायचा आहे.'
                  : 'In Session 05 you created custom Accounting Sub-Groups for JMD Textiles, Sahyadri Electronics, and Shree Ganesh Agro. Now every new Ledger must be placed Under its exact custom Sub-Group.'}
              </p>
            </div>

            {/* Visual 3-Tier Hierarchy Example */}
            <div className="rounded-md border border-[#BFDBFE] bg-[#EFF6FF]/45 p-4 sm:p-5 space-y-3">
              <p className="font-display text-xs font-semibold text-[#0B4EA2] flex items-center gap-1.5">
                <FolderTree className="w-4 h-4" aria-hidden="true" />
                Example from JMD Textiles India Pvt Ltd
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                <div className="rounded bg-white border border-slate-200 p-3.5">
                  <p className="font-mono text-[11px] text-slate-500">1. Primary Group (Predefined)</p>
                  <p className={`font-display font-bold text-[#0F2942] mt-1 ${t.cardTitle}`}>
                    Indirect Expenses
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">Profit &amp; Loss A/c</p>
                </div>

                <div className="rounded bg-white border border-[#93C5FD] p-3.5">
                  <p className="font-mono text-[11px] text-[#0B63CE]">2. Sub-Group (Created in Session 05)</p>
                  <p className={`font-display font-bold text-[#0B4EA2] mt-1 ${t.cardTitle}`}>
                    Rent Expenses
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">Under: Indirect Expenses</p>
                </div>

                <div className="rounded bg-white border border-emerald-300 p-3.5">
                  <p className="font-mono text-[11px] text-emerald-700">3. Ledgers (Create in Session 06)</p>
                  <ul className={`mt-1 space-y-0.5 text-slate-900 font-medium ${t.small}`}>
                    <li>• Head Office Rent A/c</li>
                    <li>• Textile Godown Rent A/c</li>
                    <li>• Showroom Lease Rent A/c</li>
                  </ul>
                </div>
              </div>
            </div>

            <p lang={isMarathi ? 'mr' : 'en'} className={`text-slate-700 ${t.small}`}>
              <strong className="text-slate-900">{isMarathi ? 'फायदा:' : 'Why this matters:'}</strong>{' '}
              {isMarathi
                ? 'जेव्हा तुम्ही Profit & Loss Account उघडाल, तेव्हा सर्व Rent ledgers एकत्र "Rent Expenses" च्या खाली व्यवस्थित total होऊन दिसतील!'
                : 'When you view the Profit & Loss Account or Balance Sheet, Tally Prime automatically totals all 3 rent ledgers neatly under "Rent Expenses" inside "Indirect Expenses".'}
            </p>
          </div>
        ),
      },

      // SLIDE 5: Multi-Ledger Creation (Fastest Lab Method)
      {
        id: 's6-slide-05-multi-create',
        title: '5. Multi-Ledger Creation via Chart of Accounts (Alt + H)',
        content: (
          <div className="space-y-4">
            <div className="border-b border-slate-200 pb-3 flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="font-display text-xs font-semibold text-emerald-700">
                  Method 02 · Bulk Entry Pro Tip
                </p>
                <h3 className={`font-serif font-bold text-[#0A2242] mt-1 ${t.slideHeading}`}>
                  Creating Multiple Ledgers on One Screen (Multi Create)
                </h3>
              </div>
              <p className="font-mono text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded px-3 py-1">
                Chart of Accounts → Ledgers → Alt + H → Multi Create
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-md border border-slate-200 bg-[#F8FAFC] p-4 space-y-2.5">
                <p className="font-mono text-xs font-semibold text-[#0B63CE]">Option A · Specific Under Group</p>
                <h4 className={`font-serif font-bold text-[#0A2242] ${t.cardTitle}`}>
                  Pick One Sub-Group at the Top
                </h4>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-slate-700 leading-relaxed ${t.cardBody}`}>
                  {isMarathi
                    ? '"Under Group" मध्ये एक Sub-Group (उदा. IT Expenses) निवडा आणि खाली एकामागोमाग त्याचे 3 ही ledgers टाईप करा. प्रत्येक वेळी Under निवडायची गरज पडत नाही.'
                    : 'Select a specific Sub-Group (e.g., IT Expenses) at the top "Under Group" field, then type all 3 ledgers back-to-back without repeating the group name.'}
                </p>
              </div>

              <div className="rounded-md border border-slate-200 bg-[#F8FAFC] p-4 space-y-2.5">
                <p className="font-mono text-xs font-semibold text-[#0B63CE]">Option B · All Items Mode</p>
                <h4 className={`font-serif font-bold text-[#0A2242] ${t.cardTitle}`}>
                  Select "All Items" for Mixed Groups
                </h4>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-slate-700 leading-relaxed ${t.cardBody}`}>
                  {isMarathi
                    ? '"All Items" निवडल्यास तुम्ही एकाच table मध्ये वेगवेगळ्या Sub-Groups चे अनेक ledgers (उदा. 69 ledgers) भराभर create करून Ctrl+A ने save करू शकता.'
                    : 'Choose "All Items" to type each Ledger Name and its corresponding Sub-Group side-by-side in a spreadsheet-like list, then press Ctrl + A to save the entire batch.'}
                </p>
              </div>
            </div>

            <div className="rounded-md border border-slate-200 bg-white px-4 py-3 flex items-center gap-3">
              <Layers className="w-4.5 h-4.5 text-[#0B63CE] shrink-0" aria-hidden="true" />
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-slate-700 ${t.small}`}>
                <strong className="text-slate-900">{isMarathi ? 'नोट:' : 'Note:'}</strong>{' '}
                {isMarathi
                  ? 'Multi Create मध्ये Address किंवा GSTIN सारखे सविस्तर तपशील भरता येत नाहीत — Party आणि Bank ledgers साठी Single Create किंवा नंतर Alter वापरा.'
                  : 'Multi Create is fastest for Expense, Income, Asset, and Liability ledgers. For Party GSTIN or Bank IFSC details, use Single Create or open Alter later.'}
              </p>
            </div>
          </div>
        ),
      },

      // SLIDE 6: Opening Balances & Dr/Cr Rule
      {
        id: 's6-slide-06-opening-balance',
        title: '6. Opening Balances & Debit / Credit Rules',
        content: (
          <div className="space-y-4">
            <div className="border-b border-slate-200 pb-3">
              <p className="font-display text-xs font-semibold text-[#0B63CE]">
                Migrating Existing Books into Tally Prime
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-1 ${t.slideHeading}`}>
                Opening Balances: Which Ledgers Carry Dr or Cr?
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-md border border-[#BFDBFE] bg-[#EFF6FF]/45 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className={`font-display font-bold text-[#0F2942] ${t.cardTitle}`}>
                    Assets &amp; Debtors → Debit (Dr)
                  </h4>
                  <span className="font-mono text-xs font-bold text-[#0B63CE]">Dr</span>
                </div>
                <ul className={`list-disc pl-5 space-y-1 text-slate-700 ${t.small}`}>
                  <li>Fixed Assets (Machinery, Furniture, Computers)</li>
                  <li>Cash-in-Hand &amp; Bank Accounts (positive balance)</li>
                  <li>Sundry Debtors, Deposits, Loans &amp; Advances, TDS Receivable</li>
                  <li>Investments (FD with Banks) &amp; Stock-in-Hand</li>
                </ul>
              </div>

              <div className="rounded-md border border-emerald-200 bg-emerald-50/45 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className={`font-display font-bold text-[#0F2942] ${t.cardTitle}`}>
                    Capital &amp; Liabilities → Credit (Cr)
                  </h4>
                  <span className="font-mono text-xs font-bold text-emerald-700">Cr</span>
                </div>
                <ul className={`list-disc pl-5 space-y-1 text-slate-700 ${t.small}`}>
                  <li>Capital Account &amp; Reserves &amp; Surplus</li>
                  <li>Secured Loans, Unsecured Loans &amp; Bank OD A/c</li>
                  <li>Sundry Creditors &amp; Employee Payable</li>
                  <li>Duties &amp; Taxes Payable &amp; Provisions</li>
                </ul>
              </div>
            </div>

            <div className="rounded-md border border-slate-200 bg-[#F8FAFC] px-4 py-3 flex items-center gap-3">
              <Scale className="w-4.5 h-4.5 text-[#0B63CE] shrink-0" aria-hidden="true" />
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-slate-700 ${t.small}`}>
                <strong className="text-slate-900">
                  {isMarathi ? 'तपासणी नियम:' : 'Equilibrium Check:'}
                </strong>{' '}
                {isMarathi
                  ? 'जर Total Debit Opening Balance आणि Total Credit Opening Balance समान नसतील, तर Balance Sheet मध्ये "Diff. in Opening Balances" दिसते. ते नेहमी ₹0 असले पाहिजे.'
                  : 'Total Opening Dr must equal Total Opening Cr. Any mismatch shows as "Diff. in Opening Balances" in the Balance Sheet until corrected.'}
              </p>
            </div>
          </div>
        ),
      },

      // SLIDE 7: Ledger-Specific Extra Fields by Group Type
      {
        id: 's6-slide-07-type-configs',
        title: '7. Extra Fields Based on Selected Group',
        content: (
          <div className="space-y-4">
            <div className="border-b border-slate-200 pb-3">
              <p className="font-display text-xs font-semibold text-[#0B63CE]">
                Dynamic Tally Prime Screen Behaviour
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-1 ${t.slideHeading}`}>
                How Tally Adapts Fields When You Choose "Under"
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {LEDGER_TYPE_CONFIGS.map((cfg) => (
                <div
                  key={cfg.groupType}
                  className="rounded-md border border-slate-200 bg-[#F8FAFC] p-3.5 flex flex-col justify-between gap-2"
                >
                  <div>
                    <h4 className={`font-display font-bold text-[#0F2942] ${t.cardTitle}`}>
                      {cfg.groupType}
                    </h4>
                    <ul className={`mt-1.5 list-disc pl-4 space-y-0.5 text-slate-700 ${t.small}`}>
                      {cfg.keyFields.map((field) => (
                        <li key={field}>{field}</li>
                      ))}
                    </ul>
                  </div>
                  <p
                    lang={isMarathi ? 'mr' : 'en'}
                    className="text-xs text-slate-600 border-t border-slate-200/80 pt-2 leading-relaxed"
                  >
                    {isMarathi ? cfg.noteMr : cfg.noteEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ),
      },

      // SLIDE 8: Alter, Display & Delete Ledgers
      {
        id: 's6-slide-08-alter-delete',
        title: '8. Alter, Display & Delete Ledgers Safely',
        content: (
          <div className="space-y-4">
            <div className="border-b border-slate-200 pb-3">
              <p className="font-display text-xs font-semibold text-[#0B63CE]">
                Managing Created Masters
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-1 ${t.slideHeading}`}>
                Editing, Checking &amp; Deleting Ledgers
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div className="rounded-md border border-slate-200 bg-white p-4 space-y-2">
                <p className="font-mono text-xs font-semibold text-[#0B63CE]">
                  Gateway → Chart of Accounts → Ledgers
                </p>
                <h4 className={`font-serif font-bold text-[#0A2242] ${t.cardTitle}`}>
                  Display Full Tree
                </h4>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-slate-600 leading-relaxed ${t.small}`}>
                  {isMarathi
                    ? 'तुम्ही तयार केलेले सर्व Sub-Groups आणि त्यांच्या खालील सर्व Ledgers एकाच झाडासारख्या (tree) यादीत तपासण्यासाठी सर्वोत्तम स्क्रीन.'
                    : 'Best screen to verify every Sub-Group and confirm all 3 ledgers sit under the right parent hierarchy.'}
                </p>
              </div>

              <div className="rounded-md border border-slate-200 bg-white p-4 space-y-2">
                <p className="font-mono text-xs font-semibold text-[#0B63CE]">
                  Gateway → Alter → Ledger
                </p>
                <h4 className={`font-serif font-bold text-[#0A2242] ${t.cardTitle}`}>
                  Alter / Correct Mistakes
                </h4>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-slate-600 leading-relaxed ${t.small}`}>
                  {isMarathi
                    ? 'Ledger चं spelling चुकलं असेल, चुकीचा Sub-Group निवडला गेला असेल किंवा Opening Balance बदलायचा असेल तर Alter वापरा.'
                    : 'Fix spelling errors, move a ledger to a different Sub-Group, or update Opening Balances and GST details anytime.'}
                </p>
              </div>

              <div className="rounded-md border border-amber-200 bg-amber-50/45 p-4 space-y-2">
                <p className="font-mono text-xs font-semibold text-amber-800">
                  Alter → Select Ledger → Alt + D
                </p>
                <h4 className={`font-serif font-bold text-[#0A2242] ${t.cardTitle}`}>
                  Delete Rule
                </h4>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-slate-700 leading-relaxed ${t.small}`}>
                  {isMarathi
                    ? 'ज्या ledger मध्ये एकही voucher entry झालेली नाही तोच delete करता येतो. Entry असल्यास आधी vouchers delete किंवा edit करावे लागतात.'
                    : 'A ledger can only be deleted if it has zero voucher transactions. Once used in a voucher, Tally locks deletion to protect audit integrity.'}
                </p>
              </div>
            </div>

            <div className="rounded-md border border-slate-200 bg-[#F8FAFC] px-4 py-3 flex items-center gap-3">
              <Wrench className="w-4.5 h-4.5 text-[#0B63CE] shrink-0" aria-hidden="true" />
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-slate-700 ${t.small}`}>
                <strong className="text-slate-900">{isMarathi ? 'लॅब टिप:' : 'Lab Tip:'}</strong>{' '}
                {isMarathi
                  ? 'सर्व ledgers तयार झाल्यावर Chart of Accounts → Ledgers उघडा आणि F5 (Ledger View) दाबून एकूण ledgers ची संख्या तपासा.'
                  : 'After creating your ledgers, open Chart of Accounts → Ledgers and press F5 (Ledger View) to verify your exact ledger count.'}
              </p>
            </div>
          </div>
        ),
      },

      // SLIDE 9: Shortcuts & Common Mistakes to Avoid
      {
        id: 's6-slide-09-shortcuts-traps',
        title: '9. Essential Shortcuts & Common Mistakes',
        content: (
          <div className="space-y-4">
            <div className="border-b border-slate-200 pb-3">
              <p className="font-display text-xs font-semibold text-[#0B63CE]">
                Speed &amp; Accuracy in Tally Prime
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-1 ${t.slideHeading}`}>
                Keyboard Shortcuts &amp; Traps to Avoid
              </h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="font-display text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Keyboard className="w-4 h-4 text-[#0B63CE]" aria-hidden="true" />
                  Must-Know Shortcuts
                </p>
                <div className="divide-y divide-slate-200 rounded-md border border-slate-200 bg-white">
                  {LEDGER_SHORTCUTS.map((sc) => (
                    <div key={sc.keys} className="px-3.5 py-2.5 flex items-start gap-3">
                      <kbd className="font-mono text-xs font-bold text-[#0F2942] bg-[#EFF6FF] border border-[#BFDBFE] rounded px-2 py-0.5 shrink-0">
                        {sc.keys}
                      </kbd>
                      <div className="min-w-0">
                        <p lang={isMarathi ? 'mr' : 'en'} className={`font-semibold text-slate-900 ${t.small}`}>
                          {isMarathi ? sc.actionMr : sc.actionEn}
                        </p>
                        <p lang={isMarathi ? 'mr' : 'en'} className="text-xs text-slate-600 mt-0.5">
                          {isMarathi ? sc.whenToUseMr : sc.whenToUseEn}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-display text-xs font-semibold text-amber-800 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-700" aria-hidden="true" />
                  Common Mistakes to Avoid
                </p>
                <div className="divide-y divide-amber-200/70 rounded-md border border-amber-200 bg-amber-50/40">
                  {LEDGER_COMMON_TRAPS.map((trap, idx) => (
                    <div key={idx} className="px-3.5 py-2.5">
                      <p lang={isMarathi ? 'mr' : 'en'} className={`font-semibold text-slate-900 ${t.small}`}>
                        {isMarathi ? trap.mistakeMr : trap.mistakeEn}
                      </p>
                      <p lang={isMarathi ? 'mr' : 'en'} className="text-xs text-slate-700 mt-0.5">
                        <span className="font-semibold text-emerald-700">Fix:</span>{' '}
                        {isMarathi ? trap.fixMr : trap.fixEn}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ),
      },

    ];
  }, [isMarathi, t]);

  return (
    <SlideDeckViewer
      deckId={deckId}
      sessionNumber={sessionNumber}
      subItemCode={subItemCode}
      subItemTitle={subItemTitle}
      deckTopicTitle={topicTitle}
      slides={slides}
      selectedLanguage={selectedLanguage}
      onSelectLanguage={onSelectLanguage}
      slideshowTrigger={slideshowTrigger}
    />
  );
}
