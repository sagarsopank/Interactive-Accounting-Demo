import { useMemo } from 'react';
import { Scale } from 'lucide-react';
import { TYPES_NOTES_DATA } from '../../data/curriculumData';
import { TYPES_NOTES_MR } from '../../data/marathiNotesData';
import type { FontScaleKey } from '../../utils/viewerState';
import {
  SLIDE_TYPE_SCALES,
  SlideDeckViewer,
  type PresentationSlide,
} from './SlideDeckViewer';

interface TypesNotesViewProps {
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

const TYPE_STYLES: Record<string, { border: string; badge: string; accent: string }> = {
  Personal: { border: 'border-[#C5DCFF]', badge: 'bg-[#EBF3FF] text-[#0057FF]', accent: 'text-[#0057FF]' },
  Real: { border: 'border-[#CBE5D4]', badge: 'bg-[#E1F4E9] text-[#086D67]', accent: 'text-[#086D67]' },
  Nominal: { border: 'border-amber-200', badge: 'bg-amber-50 text-[#DC6814]', accent: 'text-[#DC6814]' },
};

export function TypesNotesView({
  deckId,
  sessionNumber,
  subItemCode,
  subItemTitle,
  topicTitle,
  fontScale,
  selectedLanguage,
  onSelectLanguage,
  slideshowTrigger,
}: TypesNotesViewProps) {
  const isMarathi = selectedLanguage === 'mr';
  const data = isMarathi ? TYPES_NOTES_MR : TYPES_NOTES_DATA;
  const t = SLIDE_TYPE_SCALES[fontScale];

  const slides: PresentationSlide[] = useMemo(() => {
    return [
      // Slide 1: Cover + Three Golden Rules
      {
        id: 's3-cover',
        title: '1. Three Types of Accounts & Golden Rules',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] sm:text-xs font-bold uppercase tracking-[0.1em] text-[#0057FF]">
                SESSION 03 / GOLDEN RULES OF ACCOUNTING
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-1 leading-tight ${t.coverTitle}`}>
                {data.title}
              </h3>
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] mt-1 ${t.subtitle}`}>
                {data.subtitle}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {data.goldenRulesSummary.map((item) => {
                const st = TYPE_STYLES[item.type] ?? TYPE_STYLES.Personal;
                return (
                  <div key={item.type} className={`rounded-xl bg-white/95 border ${st.border} p-4 space-y-2`}>
                    <span className={`inline-block font-display text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded ${st.badge}`}>
                      {item.type} Account
                    </span>
                    <p lang={isMarathi ? 'mr' : 'en'} className={`font-display font-bold text-[#0A2242] ${t.cardBody}`}>
                      {item.rule}
                    </p>
                  </div>
                );
              })}
            </div>
            <div className="rounded-xl bg-white border border-[#EAE0D5] overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#0A2242] text-white text-xs">
                  <tr>
                    <th className="px-4 py-2 font-semibold">Account Type</th>
                    <th className="px-4 py-2 font-semibold">Relates To</th>
                  </tr>
                </thead>
                <tbody>
                  {data.section1.table.map((row, idx) => (
                    <tr key={idx} className="border-t border-slate-100">
                      <td className={`px-4 py-2 font-bold text-[#0A2242] ${t.tableCell}`}>{row.type}</td>
                      <td lang={isMarathi ? 'mr' : 'en'} className={`px-4 py-2 text-[#334E68] ${t.tableCell}`}>{row.relatesTo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ),
      },

      // Slide 2: Personal Account Subtypes
      {
        id: 's3-personal-subtypes',
        title: '2. Personal Account & 3 Subtypes',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">
                {data.section2.heading.toUpperCase()}
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Personal Account — 3 Subtypes
              </h3>
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] mt-1 ${t.cardBody}`}>
                {data.section2.meaning}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {data.section2.subtypes.map((sub, idx) => (
                <div key={idx} className="rounded-xl bg-white/95 border border-[#C5DCFF] p-4 space-y-2">
                  <span className="font-mono text-[11px] font-bold text-[#0057FF]">0{idx + 1}</span>
                  <h4 className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>{sub.title}</h4>
                  <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] ${t.small}`}>{sub.desc}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {sub.examples.map((ex, eIdx) => (
                      <span key={eIdx} className="text-[11px] bg-[#EBF3FF] text-[#0057FF] font-medium px-2 py-0.5 rounded">
                        {ex}
                      </span>
                    ))}
                  </div>
                  {sub.note && (
                    <p lang={isMarathi ? 'mr' : 'en'} className={`text-amber-900 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5 ${t.small}`}>
                      {sub.note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ),
      },

      // Slide 3: Personal Golden Rule & Worked Examples
      {
        id: 's3-personal-examples',
        title: 'Personal Account — Golden Rule & Examples',
        content: (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#EBF3FF] border border-[#C5DCFF] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-display text-xs font-bold uppercase tracking-wider text-[#0057FF]">
                  Personal Account Golden Rule
                </p>
                <p lang={isMarathi ? 'mr' : 'en'} className={`font-serif font-bold text-[#0A2242] mt-1 ${t.slideHeading}`}>
                  {data.section2.goldenRule.rule}
                </p>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] mt-1 ${t.small}`}>
                  {data.section2.goldenRule.detail1} · {data.section2.goldenRule.detail2}
                </p>
              </div>
              <Scale className="w-8 h-8 text-[#0057FF] shrink-0 hidden sm:block" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.section2.examples.map((ex, idx) => (
                <div key={idx} className="rounded-xl bg-white/95 border border-[#EAE0D5] p-4 space-y-2">
                  <p className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>{ex.title}</p>
                  <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] ${t.cardBody}`}>{ex.explanation}</p>
                  <div className="rounded-lg bg-[#0A2242] text-white font-mono text-xs sm:text-sm px-3 py-2">
                    {ex.entry}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ),
      },

      // Slide 4: Real Account
      {
        id: 's3-real-account',
        title: '3. Real Account — Tangible & Intangible',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#086D67]">
                {data.section3.heading.toUpperCase()}
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Real Account (Assets &amp; Properties)
              </h3>
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] mt-1 ${t.cardBody}`}>{data.section3.meaning}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.section3.types.map((grp, idx) => (
                <div key={idx} className="rounded-xl bg-white/95 border border-[#CBE5D4] p-4 space-y-2">
                  <h4 className={`font-display font-bold text-[#086D67] ${t.cardTitle}`}>{grp.title}</h4>
                  <ul className="grid grid-cols-2 gap-1.5">
                    {grp.items.map((item, i) => (
                      <li key={i} className={`rounded bg-[#F3FAF6] border border-[#D5EBDC] px-2.5 py-1.5 text-[#0A2242] font-medium ${t.small}`}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-[#E1F4E9] border border-[#CBE5D4] p-4">
              <p className="font-display text-xs font-bold uppercase tracking-wider text-[#086D67]">
                Real Account Golden Rule
              </p>
              <p lang={isMarathi ? 'mr' : 'en'} className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                {data.section3.goldenRule.rule}
              </p>
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#086D67] mt-1 ${t.small}`}>
                {data.section3.goldenRule.detail1} · {data.section3.goldenRule.detail2}
              </p>
            </div>
          </div>
        ),
      },

      // Slide 5: Nominal Account
      {
        id: 's3-nominal-account',
        title: '4. Nominal Account — Expenses & Incomes',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#DC6814]">
                {data.section4.heading.toUpperCase()}
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Nominal Account (Expenses, Losses, Incomes &amp; Gains)
              </h3>
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] mt-1 ${t.cardBody}`}>{data.section4.meaning}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.section4.categories.map((grp, idx) => (
                <div key={idx} className="rounded-xl bg-white/95 border border-amber-200 p-4 space-y-2">
                  <h4 className={`font-display font-bold text-[#DC6814] ${t.cardTitle}`}>{grp.title}</h4>
                  <ul className="grid grid-cols-2 gap-1.5">
                    {grp.items.map((item, i) => (
                      <li key={i} className={`rounded bg-amber-50 border border-amber-200/80 px-2.5 py-1.5 text-[#0A2242] font-medium ${t.small}`}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
              <p className="font-display text-xs font-bold uppercase tracking-wider text-[#DC6814]">
                Nominal Account Golden Rule
              </p>
              <p lang={isMarathi ? 'mr' : 'en'} className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                {data.section4.goldenRule.rule}
              </p>
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-amber-900 mt-1 ${t.small}`}>
                {data.section4.goldenRule.detail1} · {data.section4.goldenRule.detail2}
              </p>
            </div>
          </div>
        ),
      },

      // Slide 6: Real & Nominal Worked Examples
      {
        id: 's3-real-nominal-examples',
        title: 'Worked Examples — Real & Nominal Accounts',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">
                APPLYING THE RULES
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Real &amp; Nominal Worked Examples
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <p className="font-display text-xs font-bold uppercase tracking-wider text-[#086D67]">Real Account Examples</p>
                {data.section3.examples.map((ex, idx) => (
                  <div key={idx} className="rounded-xl bg-white/95 border border-[#CBE5D4] p-3.5 space-y-1.5">
                    <p className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>{ex.title}</p>
                    <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] ${t.small}`}>{ex.explanation}</p>
                    <div className="rounded bg-[#0A2242] text-white font-mono text-xs px-2.5 py-1.5">{ex.entry}</div>
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                <p className="font-display text-xs font-bold uppercase tracking-wider text-[#DC6814]">Nominal Account Examples</p>
                {data.section4.examples.map((ex, idx) => (
                  <div key={idx} className="rounded-xl bg-white/95 border border-amber-200 p-3.5 space-y-1.5">
                    <p className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>{ex.title}</p>
                    <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] ${t.small}`}>{ex.explanation}</p>
                    <div className="rounded bg-[#0A2242] text-white font-mono text-xs px-2.5 py-1.5">{ex.entry}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ),
      },

      // Slide 7: Master Comparison Table
      {
        id: 's3-comparison',
        title: '5. Master Golden Rules Comparison',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">
                {data.section5.heading.toUpperCase()}
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Personal vs Real vs Nominal
              </h3>
            </div>
            <div className="rounded-xl bg-white border border-[#EAE0D5] overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#0A2242] text-white text-xs">
                  <tr>
                    <th className="px-3.5 py-2.5 font-semibold">Type</th>
                    <th className="px-3.5 py-2.5 font-semibold">Relates To</th>
                    <th className="px-3.5 py-2.5 font-semibold">Examples</th>
                    <th className="px-3.5 py-2.5 font-semibold">Golden Rule</th>
                  </tr>
                </thead>
                <tbody>
                  {data.section5.table.map((row, idx) => (
                    <tr key={idx} className="border-t border-slate-100">
                      <td className={`px-3.5 py-3 font-bold text-[#0057FF] ${t.tableCell}`}>{row.type}</td>
                      <td lang={isMarathi ? 'mr' : 'en'} className={`px-3.5 py-3 text-[#0A2242] ${t.tableCell}`}>{row.relatesTo}</td>
                      <td className={`px-3.5 py-3 text-[#334E68] ${t.tableCell}`}>{row.examples}</td>
                      <td lang={isMarathi ? 'mr' : 'en'} className={`px-3.5 py-3 font-semibold text-[#086D67] ${t.tableCell}`}>{row.goldenRule}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ),
      },

      // Slide 8: Master Classification Coverage Table
      {
        id: 's3-master-coverage',
        title: '6. Account Classification Reference',
        content: (
          <div className="space-y-3">
            <div className="border-b border-[#E5DDD2] pb-2.5">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#086D67]">
                {data.section6.heading.toUpperCase()}
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Quick Classification Reference Table
              </h3>
            </div>
            <div className="rounded-xl bg-white border border-[#EAE0D5] overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#0A2242] text-white text-xs">
                  <tr>
                    <th className="px-3.5 py-2 font-semibold">Account</th>
                    <th className="px-3.5 py-2 font-semibold">Classification</th>
                    <th className="px-3.5 py-2 font-semibold">Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {data.section6.table.map((row, idx) => {
                    const st = TYPE_STYLES[row.classification] ?? TYPE_STYLES.Personal;
                    return (
                      <tr key={idx} className="border-t border-slate-100">
                        <td className={`px-3.5 py-1.5 font-semibold text-[#0A2242] ${t.small}`}>{row.account}</td>
                        <td className="px-3.5 py-1.5">
                          <span className={`font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded ${st.badge}`}>
                            {row.classification}
                          </span>
                        </td>
                        <td lang={isMarathi ? 'mr' : 'en'} className={`px-3.5 py-1.5 text-[#334E68] ${t.small}`}>{row.reason}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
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
