import { useMemo } from 'react';
import { AlertTriangle, FolderTree } from 'lucide-react';
import {
  GROUP_QUICK_TRAPS,
  PRIMARY_BALANCE_SHEET_GROUPS,
  PRIMARY_PNL_GROUPS,
  SUB_GROUPS,
  type TallyGroupItem,
} from '../../data/sessionFiveNotesData';
import type { FontScaleKey } from '../../utils/viewerState';
import {
  SLIDE_TYPE_SCALES,
  SlideDeckViewer,
  type PresentationSlide,
  type SlideTypographyScale,
} from './SlideDeckViewer';

interface SessionFiveNotesDeckProps {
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

function GroupDetailCard({
  item,
  isMarathi,
  t,
  compact = false,
}: {
  item: TallyGroupItem;
  isMarathi: boolean;
  t: SlideTypographyScale;
  compact?: boolean;
}) {
  const isBS = item.statement === 'Balance Sheet';
  const borderClass = item.kind === 'sub'
    ? 'border-[#C5DCFF]'
    : isBS
      ? 'border-[#C5DCFF]'
      : 'border-[#CBE5D4]';
  const tagClass = isBS ? 'bg-[#EBF3FF] text-[#0057FF]' : 'bg-[#E1F4E9] text-[#086D67]';

  return (
    <div className={`rounded-xl bg-white/95 border ${borderClass} ${compact ? 'p-3.5' : 'p-4'} flex flex-col gap-2 shadow-[0_2px_8px_rgba(10,34,66,0.03)]`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#0A2242] text-white shrink-0">
            #{String(item.number).padStart(2, '0')}
          </span>
          <h4 className={`font-display font-bold text-[#0A2242] leading-snug ${t.cardTitle}`}>
            {item.name}
          </h4>
        </div>
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded shrink-0 ${tagClass}`}>
          {isBS ? 'BS' : 'P&L'}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#334E68]">
        <span className="font-medium">{item.nature}</span>
        {item.parentPrimary && (
          <span className="bg-[#F4F7FC] border border-slate-200 px-1.5 py-0.5 rounded font-mono text-[10px] text-[#0A2242]">
            Under: {item.parentPrimary}
          </span>
        )}
      </div>
      <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${compact ? t.small : t.cardBody}`}>
        {isMarathi ? item.explanationMr : item.explanationEn}
      </p>
      <div className="mt-auto pt-1">
        <p className="font-display text-[10px] font-bold uppercase tracking-wider text-[#334E68] mb-1">
          Example Ledgers
        </p>
        <div className="flex flex-wrap gap-1.5">
          {item.examples.map((ex, i) => (
            <span key={i} className="text-[11px] bg-[#F8FAFC] border border-slate-200 text-[#0A2242] px-2 py-0.5 rounded">
              {ex}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SessionFiveNotesDeck({
  deckId,
  sessionNumber,
  subItemCode,
  subItemTitle,
  topicTitle,
  fontScale,
  selectedLanguage,
  onSelectLanguage,
  slideshowTrigger,
}: SessionFiveNotesDeckProps) {
  const isMarathi = selectedLanguage === 'mr';
  const t = SLIDE_TYPE_SCALES[fontScale];

  const allPrimary = useMemo(
    () => [...PRIMARY_BALANCE_SHEET_GROUPS, ...PRIMARY_PNL_GROUPS],
    []
  );

  const slides: PresentationSlide[] = useMemo(() => {
    return [
      // Slide 1: Overview — 28 Predefined Groups
      {
        id: 's5-slide-01-overview',
        title: '1. Tally Prime 28 Predefined Groups Overview',
        content: (
          <div className="space-y-5 py-1">
            <div className="border-b border-[#E5DDD2] pb-3.5">
              <p className="font-display text-[11px] sm:text-xs font-bold uppercase tracking-[0.1em] text-[#0057FF]">
                SESSION 05 / TALLY PRIME ACCOUNTING GROUPS
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-1 leading-tight ${t.coverTitle}`}>
                28 Predefined Accounting Groups
              </h3>
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] mt-1.5 ${t.body}`}>
                {isMarathi
                  ? 'Tally Prime मध्ये प्रत्येक Ledger एका Group च्या अंतर्गत ठेवला जातो, ज्यामुळे Balance Sheet आणि Profit & Loss A/c आपोआप तयार होते. एकूण 28 Predefined Groups असतात — 15 Primary Groups आणि 13 Sub-Groups.'
                  : 'Every Ledger in Tally Prime must be placed under an Accounting Group so your Balance Sheet and Profit & Loss A/c generate automatically. Tally Prime ships with exactly 28 predefined groups: 15 Primary Groups and 13 Sub-Groups.'}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-[#0057FF] text-white p-5 space-y-1 shadow-xs">
                <p className="font-mono text-3xl sm:text-4xl font-bold tabular-nums">09</p>
                <p className={`font-display font-bold ${t.cardTitle}`}>Balance Sheet Primary</p>
                <p className="text-xs text-blue-100">Capital, Assets, Liabilities &amp; Loans</p>
              </div>
              <div className="rounded-xl bg-[#086D67] text-white p-5 space-y-1 shadow-xs">
                <p className="font-mono text-3xl sm:text-4xl font-bold tabular-nums">06</p>
                <p className={`font-display font-bold ${t.cardTitle}`}>Profit &amp; Loss Primary</p>
                <p className="text-xs text-emerald-100">Purchase, Sales, Direct &amp; Indirect</p>
              </div>
              <div className="rounded-xl bg-[#0A2242] text-white p-5 space-y-1 shadow-xs">
                <p className="font-mono text-3xl sm:text-4xl font-bold tabular-nums">13</p>
                <p className={`font-display font-bold ${t.cardTitle}`}>Predefined Sub-Groups</p>
                <p className="text-xs text-slate-300">Nested beneath BS Primary Groups</p>
              </div>
            </div>
            <div className="rounded-xl bg-white/90 border border-[#EAE0D5] px-4 py-3 flex items-center gap-3">
              <FolderTree className="w-5 h-5 text-[#0057FF] shrink-0" />
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242] ${t.small}`}>
                {isMarathi
                  ? 'Golden Rule: अचूक Group निवडणे म्हणजेच अचूक Financial Statements. उदाहरणार्थ, Car Loan हे Current Liabilities नव्हे तर Secured Loans मध्ये जाते.'
                  : 'Rule of thumb: Picking the right Group guarantees accurate Financial Reports. For example, a Car Loan belongs under Secured Loans, never Current Liabilities.'}
              </p>
            </div>
          </div>
        ),
      },

      // Slide 2: Master Chart of all 15 Primary Groups
      {
        id: 's5-slide-02-primary-chart',
        title: '2. Master Chart: All 15 Primary Groups',
        content: (
          <div className="space-y-3">
            <div className="border-b border-[#E5DDD2] pb-2.5">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">
                PRIMARY GROUPS (1–15)
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Master Chart of 15 Primary Groups
              </h3>
            </div>
            <div className="rounded-xl bg-white border border-[#EAE0D5] overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#0A2242] text-white text-xs">
                  <tr>
                    <th className="px-3 py-1.5 font-semibold w-10">#</th>
                    <th className="px-3 py-1.5 font-semibold">Primary Group Name</th>
                    <th className="px-3 py-1.5 font-semibold">Statement</th>
                    <th className="px-3 py-1.5 font-semibold">Nature</th>
                  </tr>
                </thead>
                <tbody>
                  {allPrimary.map((g) => (
                    <tr key={g.id} className="border-t border-slate-100">
                      <td className="px-3 py-1 font-mono text-[11px] text-[#334E68]">{g.number}</td>
                      <td className={`px-3 py-1 font-semibold text-[#0A2242] ${t.small}`}>{g.name}</td>
                      <td className={`px-3 py-1 ${t.small}`}>
                        <span className={g.statement === 'Balance Sheet' ? 'text-[#0057FF] font-medium' : 'text-[#086D67] font-medium'}>
                          {g.statement}
                        </span>
                      </td>
                      <td className={`px-3 py-1 text-[#334E68] ${t.small}`}>{g.nature}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ),
      },

      // Slide 3: BS Primary #1-2
      {
        id: 's5-slide-03-bs-1-2',
        title: '3. BS Primary: Branch/Divisions & Capital Account',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-2.5">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">BALANCE SHEET PRIMARY GROUPS · #1–2</p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>Branch / Divisions &amp; Capital Account</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PRIMARY_BALANCE_SHEET_GROUPS.slice(0, 2).map((item) => (
                <GroupDetailCard key={item.id} item={item} isMarathi={isMarathi} t={t} />
              ))}
            </div>
          </div>
        ),
      },

      // Slide 4: BS Primary #3-4
      {
        id: 's5-slide-04-bs-3-4',
        title: '4. BS Primary: Current Assets & Current Liabilities',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-2.5">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">BALANCE SHEET PRIMARY GROUPS · #3–4</p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>Current Assets &amp; Current Liabilities</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PRIMARY_BALANCE_SHEET_GROUPS.slice(2, 4).map((item) => (
                <GroupDetailCard key={item.id} item={item} isMarathi={isMarathi} t={t} />
              ))}
            </div>
          </div>
        ),
      },

      // Slide 5: BS Primary #5-6
      {
        id: 's5-slide-05-bs-5-6',
        title: '5. BS Primary: Fixed Assets & Investments',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-2.5">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">BALANCE SHEET PRIMARY GROUPS · #5–6</p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>Fixed Assets &amp; Investments</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PRIMARY_BALANCE_SHEET_GROUPS.slice(4, 6).map((item) => (
                <GroupDetailCard key={item.id} item={item} isMarathi={isMarathi} t={t} />
              ))}
            </div>
          </div>
        ),
      },

      // Slide 6: BS Primary #7-9
      {
        id: 's5-slide-06-bs-7-9',
        title: '6. BS Primary: Loans, Misc. Expenses & Suspense A/c',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-2.5">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">BALANCE SHEET PRIMARY GROUPS · #7–9</p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>Loans (Liability), Misc. Expenses &amp; Suspense A/c</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {PRIMARY_BALANCE_SHEET_GROUPS.slice(6, 9).map((item) => (
                <GroupDetailCard key={item.id} item={item} isMarathi={isMarathi} t={t} compact />
              ))}
            </div>
          </div>
        ),
      },

      // Slide 7: P&L Primary #10-11
      {
        id: 's5-slide-07-pnl-10-11',
        title: '7. P&L Primary: Direct Expenses & Direct Incomes',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-2.5">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#086D67]">PROFIT &amp; LOSS PRIMARY GROUPS · #10–11</p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>Direct Expenses &amp; Direct Incomes</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PRIMARY_PNL_GROUPS.slice(0, 2).map((item) => (
                <GroupDetailCard key={item.id} item={item} isMarathi={isMarathi} t={t} />
              ))}
            </div>
          </div>
        ),
      },

      // Slide 8: P&L Primary #12-13
      {
        id: 's5-slide-08-pnl-12-13',
        title: '8. P&L Primary: Indirect Expenses & Indirect Incomes',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-2.5">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#086D67]">PROFIT &amp; LOSS PRIMARY GROUPS · #12–13</p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>Indirect Expenses &amp; Indirect Incomes</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PRIMARY_PNL_GROUPS.slice(2, 4).map((item) => (
                <GroupDetailCard key={item.id} item={item} isMarathi={isMarathi} t={t} />
              ))}
            </div>
          </div>
        ),
      },

      // Slide 9: P&L Primary #14-15
      {
        id: 's5-slide-09-pnl-14-15',
        title: '9. P&L Primary: Purchase Accounts & Sales Accounts',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-2.5">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#086D67]">PROFIT &amp; LOSS PRIMARY GROUPS · #14–15</p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>Purchase Accounts &amp; Sales Accounts</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PRIMARY_PNL_GROUPS.slice(4, 6).map((item) => (
                <GroupDetailCard key={item.id} item={item} isMarathi={isMarathi} t={t} />
              ))}
            </div>
          </div>
        ),
      },

      // Slide 10: Master Chart of all 13 Sub-Groups
      {
        id: 's5-slide-10-subgroups-table',
        title: '10. Master Chart: All 13 Predefined Sub-Groups',
        content: (
          <div className="space-y-3">
            <div className="border-b border-[#E5DDD2] pb-2.5">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#DC6814]">PREDEFINED SUB-GROUPS (1–13)</p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>Master Chart of 13 Sub-Groups</h3>
            </div>
            <div className="rounded-xl bg-white border border-[#EAE0D5] overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#0A2242] text-white text-xs">
                  <tr>
                    <th className="px-3 py-1.5 font-semibold w-10">#</th>
                    <th className="px-3 py-1.5 font-semibold">Sub-Group Name</th>
                    <th className="px-3 py-1.5 font-semibold">Parent Primary Group</th>
                  </tr>
                </thead>
                <tbody>
                  {SUB_GROUPS.map((g, idx) => (
                    <tr key={g.id} className="border-t border-slate-100">
                      <td className="px-3 py-1 font-mono text-[11px] text-[#334E68]">{idx + 1}</td>
                      <td className={`px-3 py-1 font-semibold text-[#0A2242] ${t.small}`}>{g.name}</td>
                      <td className={`px-3 py-1 text-[#0057FF] font-medium ${t.small}`}>{g.parentPrimary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ),
      },

      // Slide 11: Reserves & Surplus + Bank OD A/c
      {
        id: 's5-slide-11-sub-cap-od',
        title: '11. Sub-Groups: Reserves & Surplus & Bank OD A/c',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-2.5">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">SUB-GROUPS · CAPITAL &amp; LOANS</p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>Reserves &amp; Surplus &amp; Bank OD A/c</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SUB_GROUPS.slice(0, 2).map((item) => (
                <GroupDetailCard key={item.id} item={item} isMarathi={isMarathi} t={t} />
              ))}
            </div>
          </div>
        ),
      },

      // Slide 12: Secured & Unsecured Loans
      {
        id: 's5-slide-12-sub-loans',
        title: '12. Sub-Groups: Secured & Unsecured Loans',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-2.5">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">SUB-GROUPS · LOANS (LIABILITY)</p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>Secured Loans &amp; Unsecured Loans</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SUB_GROUPS.slice(2, 4).map((item) => (
                <GroupDetailCard key={item.id} item={item} isMarathi={isMarathi} t={t} />
              ))}
            </div>
          </div>
        ),
      },

      // Slide 13: Current Liabilities Sub-Groups
      {
        id: 's5-slide-13-sub-curr-liab',
        title: '13. Sub-Groups: Current Liabilities (3)',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-2.5">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#DC6814]">SUB-GROUPS · UNDER CURRENT LIABILITIES</p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>Duties &amp; Taxes, Provisions &amp; Sundry Creditors</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {SUB_GROUPS.slice(4, 7).map((item) => (
                <GroupDetailCard key={item.id} item={item} isMarathi={isMarathi} t={t} compact />
              ))}
            </div>
          </div>
        ),
      },

      // Slide 14: Current Assets Sub-Groups Part 1
      {
        id: 's5-slide-14-sub-curr-assets-1',
        title: '14. Sub-Groups: Current Assets (Part 1)',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-2.5">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#086D67]">SUB-GROUPS · UNDER CURRENT ASSETS (1/2)</p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>Bank Accounts, Cash-in-Hand &amp; Deposits (Asset)</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {SUB_GROUPS.slice(7, 10).map((item) => (
                <GroupDetailCard key={item.id} item={item} isMarathi={isMarathi} t={t} compact />
              ))}
            </div>
          </div>
        ),
      },

      // Slide 15: Current Assets Sub-Groups Part 2
      {
        id: 's5-slide-15-sub-curr-assets-2',
        title: '15. Sub-Groups: Current Assets (Part 2)',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-2.5">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#086D67]">SUB-GROUPS · UNDER CURRENT ASSETS (2/2)</p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>Loans &amp; Advances, Stock-in-Hand &amp; Sundry Debtors</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {SUB_GROUPS.slice(10, 13).map((item) => (
                <GroupDetailCard key={item.id} item={item} isMarathi={isMarathi} t={t} compact />
              ))}
            </div>
          </div>
        ),
      },

      // Slide 16: Quick Selection Cheat Sheet & Common Traps
      {
        id: 's5-slide-16-traps',
        title: '16. Common Group Selection Traps',
        content: (
          <div className="space-y-3.5">
            <div className="border-b border-[#E5DDD2] pb-2.5">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#DC6814]">
                CHEAT SHEET &amp; TRAPS
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Common Mistakes to Avoid
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {GROUP_QUICK_TRAPS.map((trap) => (
                <div key={trap.id} className="rounded-xl bg-white/95 border border-amber-200 p-3.5 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`font-display font-bold text-[#0A2242] ${t.small}`}>{trap.ledgerExample}</p>
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    <span className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded font-semibold">
                      Right: {trap.correctGroup}
                    </span>
                    <span className="bg-rose-50 border border-rose-200 text-rose-700 px-2 py-0.5 rounded line-through">
                      {trap.commonMistake}
                    </span>
                  </div>
                  <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] ${t.small}`}>
                    {isMarathi ? trap.reasonMr : trap.reasonEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ),
      },
    ];
  }, [allPrimary, isMarathi, t]);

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
