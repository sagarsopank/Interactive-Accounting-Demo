import { useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Handshake,
  Lightbulb,
  Minus,
  Plus,
} from 'lucide-react';
import { ACCOUNT_NOTES_DATA } from '../../data/curriculumData';
import { ACCOUNT_NOTES_MR } from '../../data/marathiNotesData';
import type { FontScaleKey } from '../../utils/viewerState';
import {
  SLIDE_TYPE_SCALES,
  SlideDeckViewer,
  type PresentationSlide,
} from './SlideDeckViewer';

interface AccountNotesViewProps {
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

export function AccountNotesView({
  deckId,
  sessionNumber,
  subItemCode,
  subItemTitle,
  topicTitle,
  fontScale,
  selectedLanguage,
  onSelectLanguage,
  slideshowTrigger,
}: AccountNotesViewProps) {
  const isMarathi = selectedLanguage === 'mr';
  const data = isMarathi ? ACCOUNT_NOTES_MR : ACCOUNT_NOTES_DATA;
  const t = SLIDE_TYPE_SCALES[fontScale];

  const slides: PresentationSlide[] = useMemo(() => {
    const ruleIcons = [Plus, Minus, Handshake];

    return [
      // Slide 1: Cover + Formula
      {
        id: 's2-cover',
        title: '1. What is an Account?',
        content: (
          <div className="space-y-6 py-2">
            <div className="space-y-2.5 max-w-3xl">
              <p className="font-display text-[11px] sm:text-xs font-bold uppercase tracking-[0.1em] text-[#0057FF]">
                SESSION 02 / FOUNDATION MODULE
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] leading-tight ${t.coverTitle}`}>
                {data.title}
              </h3>
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] ${t.subtitle}`}>
                {data.subtitle}
              </p>
            </div>
            <div className="rounded-xl bg-white/95 border border-[#EAE0D5] p-5">
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/90 ${t.body}`}>
                {data.definition}
              </p>
            </div>
            <div className="rounded-xl bg-[#0A2242] text-white px-5 py-4 border-l-4 border-[#0057FF]">
              <p className="font-display text-[11px] font-bold uppercase tracking-wider text-sky-300">
                Core Formula
              </p>
              <p lang={isMarathi ? 'mr' : 'en'} className={`font-display font-bold mt-1 ${t.subtitle}`}>
                {data.formula}
              </p>
            </div>
          </div>
        ),
      },

      // Slide 2: What Every Account Tracks
      {
        id: 's2-tracks',
        title: '1. What Every Account Tracks',
        content: (
          <div className="space-y-5">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">
                CORE PURPOSE
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                What Every Account Tracks
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.itShows.map((item, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl bg-white/95 border p-5 flex items-start gap-4 ${
                    idx === 0 ? 'border-[#CBE5D4]' : 'border-rose-200'
                  }`}
                >
                  <span className="text-2xl leading-none shrink-0 mt-0.5" aria-hidden="true">
                    {item.icon}
                  </span>
                  <div className="space-y-1.5">
                    <h4 lang={isMarathi ? 'mr' : 'en'} className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>
                      {item.label}
                    </h4>
                    <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] ${t.cardBody}`}>
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ),
      },

      // Slide 3: 5 Categories
      {
        id: 's2-five-categories',
        title: '2. Why Businesses Create Separate Accounts',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#086D67]">
                ACCOUNT CATEGORIES
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Why Businesses Create Separate Accounts
              </h3>
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] mt-1 ${t.small}`}>
                {data.whyCreateAccounts.intro}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {data.whyCreateAccounts.categories.map((cat, idx) => (
                <div key={idx} className="rounded-xl bg-white/95 border border-[#EAE0D5] p-4 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-lg" aria-hidden="true">{cat.icon}</span>
                    <h4 className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>{cat.name}</h4>
                  </div>
                  <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] ${t.small}`}>{cat.items}</p>
                </div>
              ))}
            </div>
          </div>
        ),
      },

      // Slide 4: Problem Without Separate Accounts
      {
        id: 's2-problem',
        title: 'The Problem Without Separate Accounts',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#DC6814]">
                WHY ORGANIZATION MATTERS
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                The Problem Without Separate Accounts
              </h3>
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-amber-950 font-medium ${t.body}`}>
                {data.whyCreateAccounts.theProblemWithoutAccounts}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {data.whyCreateAccounts.questionsWeCannotAnswer.map((q, idx) => (
                <div key={idx} className="rounded-xl bg-white/95 border border-rose-200 px-4 py-3 flex items-start gap-2.5">
                  <span className="font-mono text-xs font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded shrink-0">
                    Q{idx + 1}
                  </span>
                  <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/90 ${t.cardBody}`}>{q}</p>
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-[#E1F4E9] border border-[#CBE5D4] px-4 py-3 flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#086D67] shrink-0" />
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#086D67] font-semibold ${t.cardBody}`}>
                {data.whyCreateAccounts.conclusion}
              </p>
            </div>
          </div>
        ),
      },

      // Slide 5: Worked Examples 1 & 2
      {
        id: 's2-examples-1-2',
        title: '3. Worked Examples (Part 1)',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">
                WORKED EXAMPLES · PART 1
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Identifying Accounts in Transactions
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.examples.slice(0, 2).map((ex, idx) => (
                <div key={idx} className="rounded-xl bg-white/95 border border-[#C5DCFF] p-4 space-y-3">
                  <div>
                    <p className="font-display text-xs font-bold uppercase tracking-wider text-[#0057FF]">
                      {ex.title}
                    </p>
                    <p lang={isMarathi ? 'mr' : 'en'} className={`font-semibold text-[#0A2242] mt-1 ${t.cardBody}`}>
                      “{ex.transaction}”
                    </p>
                    <p className="text-[11px] font-mono text-[#334E68] mt-1">
                      Accounts Involved: {ex.involvedCount}
                    </p>
                  </div>
                  <div className="space-y-2">
                    {ex.accounts.map((acc, aIdx) => (
                      <div key={aIdx} className="rounded-lg bg-[#F5F9FF] border border-[#DCE9FF] p-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`font-display font-bold text-[#0A2242] ${t.small}`}>{acc.name}</span>
                          <span className="font-mono text-[10px] font-semibold uppercase bg-[#EBF3FF] text-[#0057FF] px-2 py-0.5 rounded">
                            {acc.type}
                          </span>
                        </div>
                        <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] mt-1 ${t.small}`}>{acc.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ),
      },

      // Slide 6: Worked Example 3 & Memory Rules
      {
        id: 's2-example-3-rules',
        title: 'Worked Example 3 & Memory Rules',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#086D67]">
                WORKED EXAMPLE 3 &amp; QUICK RULES
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Multi-Account Transaction &amp; Shortcuts
              </h3>
            </div>
            {data.examples[2] && (
              <div className="rounded-xl bg-white/95 border border-[#CBE5D4] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-display text-xs font-bold uppercase tracking-wider text-[#086D67]">
                    {data.examples[2].title}
                  </p>
                  <span className="font-mono text-[11px] text-[#086D67] bg-[#E1F4E9] px-2 py-0.5 rounded">
                    {data.examples[2].involvedCount} Accounts Involved
                  </span>
                </div>
                <p lang={isMarathi ? 'mr' : 'en'} className={`font-semibold text-[#0A2242] ${t.cardBody}`}>
                  “{data.examples[2].transaction}”
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  {data.examples[2].accounts.map((acc, idx) => (
                    <div key={idx} className="rounded-lg bg-[#F3FAF6] border border-[#D5EBDC] p-2.5">
                      <p className={`font-display font-bold text-[#0A2242] ${t.small}`}>{acc.name}</p>
                      <p className="text-[10px] font-mono font-semibold text-[#086D67] mt-0.5">{acc.type}</p>
                      <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] mt-1 ${t.small}`}>{acc.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {data.superShortUnderstanding.map((item, idx) => {
                const Icon = ruleIcons[idx % ruleIcons.length];
                return (
                  <div key={idx} className="rounded-xl bg-[#0A2242] text-white p-3.5 space-y-1">
                    <div className="flex items-center gap-2 text-[#F7BA89]">
                      <Icon className="w-4 h-4 shrink-0" />
                      <p className={`font-display font-bold text-white ${t.small}`}>{item.action}</p>
                    </div>
                    <p lang={isMarathi ? 'mr' : 'en'} className={`text-white/80 ${t.small}`}>{item.rule}</p>
                  </div>
                );
              })}
            </div>
          </div>
        ),
      },

      // Slide 7: Quick Reference Summary Table
      {
        id: 's2-quick-ref',
        title: '5. Quick Reference Summary',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">
                QUICK REFERENCE
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Situation → Accounts Created
              </h3>
            </div>
            <div className="rounded-xl bg-white border border-[#EAE0D5] overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#0A2242] text-white text-xs">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Business Situation</th>
                    <th className="px-4 py-2.5 font-semibold">Accounts Created</th>
                  </tr>
                </thead>
                <tbody>
                  {data.quickReferenceTable.map((row, idx) => (
                    <tr key={idx} className="border-t border-slate-100">
                      <td lang={isMarathi ? 'mr' : 'en'} className={`px-4 py-2 text-[#0A2242] ${t.tableCell}`}>{row.situation}</td>
                      <td className={`px-4 py-2 font-medium text-[#0057FF] ${t.tableCell}`}>{row.accountsCreated}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ),
      },

      // Slide 8: Master Account Creation Table
      {
        id: 's2-master-table',
        title: '6. Master Account Creation Table',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#086D67]">
                MASTER TABLE
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Account Creation Reference Table
              </h3>
            </div>
            <div className="rounded-xl bg-white border border-[#EAE0D5] overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#086D67] text-white text-xs">
                  <tr>
                    <th className="px-3.5 py-2.5 font-semibold">Category</th>
                    <th className="px-3.5 py-2.5 font-semibold">Real-World Examples</th>
                    <th className="px-3.5 py-2.5 font-semibold">Accounts to Create</th>
                  </tr>
                </thead>
                <tbody>
                  {data.classificationTable.map((row, idx) => (
                    <tr key={idx} className="border-t border-slate-100">
                      <td className={`px-3.5 py-2 font-bold text-[#0A2242] ${t.tableCell}`}>{row.category}</td>
                      <td lang={isMarathi ? 'mr' : 'en'} className={`px-3.5 py-2 text-[#334E68] ${t.tableCell}`}>{row.realWorldExamples}</td>
                      <td className={`px-3.5 py-2 font-medium text-[#0057FF] ${t.tableCell}`}>{row.accountsToCreate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ),
      },

      // Slide 9: Key Takeaway & Double-Entry Rule
      {
        id: 's2-takeaway',
        title: 'Key Takeaway & Double-Entry Rule',
        content: (
          <div className="space-y-4 py-1">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#DC6814]">
                SESSION SUMMARY
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Key Takeaway &amp; Double-Entry Rule
              </h3>
            </div>
            <div className="rounded-xl bg-[#EBF3FF] border border-[#C5DCFF] p-4 space-y-1">
              <p className="font-display text-xs font-bold uppercase tracking-wider text-[#0057FF]">Golden Rule Note</p>
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242] font-medium ${t.body}`}>{data.goldenRuleNote}</p>
            </div>
            <div className="rounded-xl bg-[#0A2242] text-white p-4 flex items-start gap-3">
              <Lightbulb className="w-5 h-5 text-[#FBC740] shrink-0 mt-0.5" />
              <div>
                <p className="font-display text-xs font-bold uppercase tracking-wider text-[#FBC740]">One-Line Memory Trick</p>
                <p lang={isMarathi ? 'mr' : 'en'} className={`font-semibold mt-0.5 ${t.body}`}>{data.oneLineMemoryTrick}</p>
              </div>
            </div>
            <div className="rounded-xl bg-white/95 border border-[#EAE0D5] p-4">
              <p className="font-display text-xs font-bold uppercase tracking-wider text-[#086D67] mb-2">Slideshow Summary</p>
              <ul className="space-y-1.5">
                {data.slideshowSummary.map((line, idx) => (
                  <li key={idx} lang={isMarathi ? 'mr' : 'en'} className={`flex items-start gap-2 text-[#0A2242]/90 ${t.cardBody}`}>
                    <CheckCircle2 className="w-4 h-4 text-[#086D67] shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ),
      },
    ];
  }, [data, isMarathi, t]);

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
