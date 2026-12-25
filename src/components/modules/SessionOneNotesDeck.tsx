import { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Coins,
  FileSpreadsheet,
  Percent,
  Receipt,
  Repeat,
  Scale,
  ShoppingCart,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import ledgerArt from '../../assets/images/dashboard_ledger_art_1797733007532.jpg';
import {
  SESSION_01_DECK_EN,
  SESSION_01_DECK_MR,
  type StageDetail,
} from '../../data/sessionOneNotesData';
import type { FontScaleKey } from '../../utils/viewerState';
import {
  SLIDE_TYPE_SCALES,
  SlideDeckViewer,
  type PresentationSlide,
  type SlideTypographyScale,
} from './SlideDeckViewer';

interface SessionOneNotesDeckProps {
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

function StageCard({
  detail,
  accent,
  t,
  isMarathi,
}: {
  detail: StageDetail;
  accent: 'cobalt' | 'teal';
  t: SlideTypographyScale;
  isMarathi: boolean;
}) {
  const isCobalt = accent === 'cobalt';
  const borderClass = isCobalt ? 'border-[#C5DCFF]' : 'border-[#CBE5D4]';
  const badgeBg = isCobalt ? 'bg-[#EBF3FF] text-[#0057FF]' : 'bg-[#E1F4E9] text-[#086D67]';
  const headerAccent = isCobalt ? 'text-[#0057FF]' : 'text-[#086D67]';
  const exBg = isCobalt ? 'bg-[#F5F9FF] border-[#DCE9FF]' : 'bg-[#F3FAF6] border-[#D5EBDC]';

  return (
    <div className={`rounded-xl bg-white/95 border ${borderClass} p-4 sm:p-5 flex flex-col gap-3 shadow-[0_2px_8px_rgba(10,34,66,0.03)]`}>
      <div className="flex items-center gap-2.5">
        <span className={`font-mono text-xs font-bold px-2.5 py-1 rounded-md ${badgeBg}`}>
          {detail.code}
        </span>
        <h4 className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>
          {detail.heading}
        </h4>
      </div>
      <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${t.cardBody}`}>
        {detail.definition}
      </p>
      <div className="space-y-1.5">
        <p className={`font-display font-semibold uppercase tracking-wider text-[11px] ${headerAccent}`}>
          {detail.whyTitle}
        </p>
        <ul className="space-y-1">
          {detail.whyImportant.map((item, idx) => (
            <li
              key={idx}
              lang={isMarathi ? 'mr' : 'en'}
              className={`flex items-start gap-2 text-[#0A2242]/80 ${t.small}`}
            >
              <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${headerAccent}`} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className={`rounded-lg border p-3 mt-auto ${exBg}`}>
        <p className="font-display font-semibold text-[#0A2242] text-xs mb-1.5">
          {detail.examplesTitle}
        </p>
        <ol className="space-y-1 list-decimal list-inside">
          {detail.examples.map((ex, idx) => (
            <li
              key={idx}
              lang={isMarathi ? 'mr' : 'en'}
              className={`text-[#0A2242]/80 ${t.small}`}
            >
              {ex}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

const STAGE_CIRCLE_STYLES = [
  'bg-[#0057FF] text-white',
  'bg-[#086D67] text-white',
  'bg-[#DC6814] text-white',
  'bg-[#0A2242] text-white',
];

export function SessionOneNotesDeck({
  deckId,
  sessionNumber,
  subItemCode,
  subItemTitle,
  topicTitle,
  fontScale,
  selectedLanguage,
  onSelectLanguage,
  slideshowTrigger,
}: SessionOneNotesDeckProps) {
  const isMarathi = selectedLanguage === 'mr';
  const data = isMarathi ? SESSION_01_DECK_MR : SESSION_01_DECK_EN;
  const t = SLIDE_TYPE_SCALES[fontScale];

  const slides: PresentationSlide[] = useMemo(() => {
    return [
      // Slide 1: Hero Editorial Overview + Four Stages
      {
        id: 's1-overview-stages',
        title: '1. What is Accounting? & Four Stages',
        content: (
          <div className="flex flex-col justify-between h-full gap-5 sm:gap-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center pt-1">
              <div className="md:col-span-7 space-y-3">
                <p className="font-display text-[11px] sm:text-xs font-bold uppercase tracking-[0.11em] text-[#0057FF]">
                  SESSION 01 / FOUNDATION MODULE
                </p>
                <h3 className={`font-serif font-bold text-[#0A2242] leading-[1.08] tracking-[-0.015em] ${t.coverTitle}`}>
                  What is Accounting?
                </h3>
                <p
                  lang={isMarathi ? 'mr' : 'en'}
                  className={`text-[#334E68] max-w-[48ch] ${t.body}`}
                >
                  {data.section1.definition}
                </p>
              </div>
              <div className="md:col-span-5 flex items-center justify-center md:justify-end">
                <div className="w-full max-w-[300px] sm:max-w-[330px] aspect-[4/3] flex items-center justify-center">
                  <img
                    src={ledgerArt}
                    alt="Accounting ledger book, coins, and calculator illustration"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain mix-blend-multiply brightness-[1.09] contrast-[1.12] saturate-[1.04] select-none pointer-events-none"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3.5 pt-2">
              <h4 className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>
                {data.section1.stagesHeading}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-2">
                {data.section1.stages.map((stage, idx) => (
                  <div key={stage.num} className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center font-display text-sm font-bold shadow-xs ${STAGE_CIRCLE_STYLES[idx % 4]}`}
                      >
                        {stage.num}
                      </span>
                      {idx < data.section1.stages.length - 1 && (
                        <div className="hidden lg:flex flex-1 items-center px-1">
                          <div className="h-px flex-1 bg-[#64748B]/45" />
                          <ArrowRight className="w-3.5 h-3.5 text-[#64748B]/70 -ml-1 shrink-0" />
                        </div>
                      )}
                    </div>
                    <div className="pr-1">
                      <p
                        lang={isMarathi ? 'mr' : 'en'}
                        className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}
                      >
                        {stage.name}
                      </p>
                      <p
                        lang={isMarathi ? 'mr' : 'en'}
                        className={`text-[#486581] mt-0.5 leading-snug ${t.small}`}
                      >
                        {stage.tool}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ),
      },

      // Slide 2: Recording & Classification
      {
        id: 's1-recording-classification',
        title: '1.1 Recording & 1.2 Classification',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">
                ACCOUNTING CYCLE · STAGES 1 & 2
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Recording &amp; Classification
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <StageCard detail={data.section1.recording} accent="cobalt" t={t} isMarathi={isMarathi} />
              <StageCard detail={data.section1.classification} accent="teal" t={t} isMarathi={isMarathi} />
            </div>
          </div>
        ),
      },

      // Slide 3: Summarization & Reporting
      {
        id: 's1-summarization-reporting',
        title: '1.3 Summarization & 1.4 Reporting',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#086D67]">
                ACCOUNTING CYCLE · STAGES 3 & 4
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Summarization &amp; Reporting
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <StageCard detail={data.section1.summarization} accent="cobalt" t={t} isMarathi={isMarathi} />
              <StageCard detail={data.section1.reporting} accent="teal" t={t} isMarathi={isMarathi} />
            </div>
          </div>
        ),
      },

      // Slide 4: Financial Transactions & Cash vs Credit
      {
        id: 's1-transactions-cash-credit',
        title: '2.1 Financial Transactions & 2.2 Cash vs Credit',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">
                SECTION 2 · TRANSACTIONS &amp; INVENTORY
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                {data.section2.heading}
              </h3>
            </div>
            <div className="rounded-xl bg-white/95 border border-[#C5DCFF] p-4 space-y-2">
              <div className="flex items-center gap-2 text-[#0057FF]">
                <Repeat className="w-4 h-4 shrink-0" />
                <h4 className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>
                  {data.section2.financialTransaction.heading}
                </h4>
              </div>
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${t.cardBody}`}>
                {data.section2.financialTransaction.definition}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {data.section2.financialTransaction.examples.map((ex, i) => (
                  <span
                    key={i}
                    lang={isMarathi ? 'mr' : 'en'}
                    className={`px-2.5 py-1 rounded-md bg-[#F4F8FF] border border-[#D8E7FF] text-[#0A2242]/85 ${t.small}`}
                  >
                    {ex}
                  </span>
                ))}
              </div>
            </div>
            <h4 className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>
              {data.section2.cashVsCredit.heading}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-white/95 border border-[#CBE5D4] p-4 space-y-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#086D67]">
                  <Coins className="w-3.5 h-3.5" />
                  {data.section2.cashVsCredit.cashTitle}
                </span>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${t.cardBody}`}>
                  {data.section2.cashVsCredit.cashDesc}
                </p>
                <div className="rounded-lg bg-[#E1F4E9]/65 border border-[#CBE5D4] px-3 py-2">
                  <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#086D67] font-medium ${t.small}`}>
                    {data.section2.cashVsCredit.cashExample}
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-white/95 border border-amber-200 p-4 space-y-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#DC6814]">
                  <Receipt className="w-3.5 h-3.5" />
                  {data.section2.cashVsCredit.creditTitle}
                </span>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${t.cardBody}`}>
                  {data.section2.cashVsCredit.creditDesc}
                </p>
                <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2">
                  <p lang={isMarathi ? 'mr' : 'en'} className={`text-amber-900 font-medium ${t.small}`}>
                    {data.section2.cashVsCredit.creditExample}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ),
      },

      // Slide 5: Goods (Inventory) vs Assets
      {
        id: 's1-goods-inventory',
        title: '2.3 Goods (Inventory) vs Assets',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">
                SECTION 2.3 · INVENTORY FUNDAMENTALS
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                {data.section2.goods.heading}
              </h3>
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] mt-1 ${t.cardBody}`}>
                {data.section2.goods.definition}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {data.section2.goods.types.map((item, i) => (
                <div key={i} className="rounded-xl bg-white/95 border border-[#EAE0D5] p-3.5 space-y-1">
                  <p lang={isMarathi ? 'mr' : 'en'} className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>
                    {item.name}
                  </p>
                  <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/80 ${t.small}`}>
                    {item.desc}
                  </p>
                  {item.example && (
                    <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0057FF] font-medium pt-0.5 ${t.small}`}>
                      {item.example}
                    </p>
                  )}
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-white border border-[#C5DCFF] overflow-hidden">
              <div className="bg-[#EBF3FF] px-4 py-2 border-b border-[#C5DCFF]">
                <p className="font-display font-bold text-[#0A2242] text-xs uppercase tracking-wider">
                  {data.section2.goods.distinctionHeading}
                </p>
              </div>
              <table className="w-full text-left border-collapse">
                <tbody>
                  {data.section2.goods.distinctionTable.map((row, idx) => (
                    <tr key={idx} className="border-b border-slate-100 last:border-b-0">
                      <td lang={isMarathi ? 'mr' : 'en'} className={`px-4 py-2 text-[#0A2242] font-medium ${t.tableCell}`}>
                        {row.transaction}
                      </td>
                      <td lang={isMarathi ? 'mr' : 'en'} className={`px-4 py-2 text-[#086D67] font-semibold ${t.tableCell}`}>
                        {row.classification}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p lang={isMarathi ? 'mr' : 'en'} className={`rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2 text-amber-950 font-medium ${t.small}`}>
              {data.section2.goods.importantPoint}
            </p>
          </div>
        ),
      },

      // Slide 6: Purchase vs Sales & Turnover
      {
        id: 's1-purchase-sales-turnover',
        title: '2.4 Purchase, Sales & 2.5 Turnover',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">
                SECTION 2.4 &amp; 2.5 · TRADING CORE
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Purchase, Sales &amp; Turnover
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-white/95 border border-[#C5DCFF] p-4 space-y-2">
                <div className="flex items-center gap-2 text-[#0057FF]">
                  <ShoppingCart className="w-4 h-4 shrink-0" />
                  <h4 className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>
                    {data.section2.purchaseVsSales.purchaseTitle}
                  </h4>
                </div>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${t.cardBody}`}>
                  {data.section2.purchaseVsSales.purchaseDesc}
                </p>
                <p lang={isMarathi ? 'mr' : 'en'} className={`bg-[#F5F9FF] border border-[#DCE9FF] rounded-lg px-3 py-2 text-[#0A2242]/80 ${t.small}`}>
                  {data.section2.purchaseVsSales.purchaseExample}
                </p>
              </div>
              <div className="rounded-xl bg-white/95 border border-[#CBE5D4] p-4 space-y-2">
                <div className="flex items-center gap-2 text-[#086D67]">
                  <TrendingUp className="w-4 h-4 shrink-0" />
                  <h4 className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>
                    {data.section2.purchaseVsSales.salesTitle}
                  </h4>
                </div>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${t.cardBody}`}>
                  {data.section2.purchaseVsSales.salesDesc}
                </p>
                <p lang={isMarathi ? 'mr' : 'en'} className={`bg-[#F3FAF6] border border-[#D5EBDC] rounded-lg px-3 py-2 text-[#0A2242]/80 ${t.small}`}>
                  {data.section2.purchaseVsSales.salesExample}
                </p>
              </div>
            </div>
            <div className="rounded-xl bg-[#0A2242] text-white p-4 sm:p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <h4 className={`font-display font-bold ${t.cardTitle}`}>{data.section2.turnover.heading}</h4>
                  <p lang={isMarathi ? 'mr' : 'en'} className={`text-white/80 mt-0.5 ${t.small}`}>
                    {data.section2.turnover.definition}
                  </p>
                </div>
                <span className="font-mono text-xs sm:text-sm font-semibold bg-[#0057FF] px-3 py-1.5 rounded-lg shrink-0">
                  {data.section2.turnover.formula}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {data.section2.turnover.exampleRows.map((row, idx) => (
                  <div key={idx} className="rounded-lg bg-white/10 border border-white/10 px-3 py-2">
                    <p lang={isMarathi ? 'mr' : 'en'} className="text-[11px] text-sky-200">
                      {row.label}
                    </p>
                    <p className="font-mono font-bold text-white text-sm mt-0.5 tabular-nums">
                      {row.value}
                    </p>
                  </div>
                ))}
              </div>
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-amber-200 font-medium ${t.small}`}>
                {data.section2.turnover.importantPoint} — {data.section2.turnover.importantNote}
              </p>
            </div>
          </div>
        ),
      },

      // Slide 7: Direct vs Indirect Expenses
      {
        id: 's1-direct-indirect-expenses',
        title: '3.1 Direct vs Indirect Expenses',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#DC6814]">
                SECTION 3.1 · {data.section3.heading.toUpperCase()}
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                {data.section3.expenses.heading}
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-white/95 border border-rose-200 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-rose-700">
                  <TrendingDown className="w-4 h-4" />
                  <h4 className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>
                    {data.section3.expenses.directTitle}
                  </h4>
                </div>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${t.cardBody}`}>
                  {data.section3.expenses.directDesc}
                </p>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-rose-700 font-medium ${t.small}`}>
                  {data.section3.expenses.directSubNote}
                </p>
                <ul className="space-y-1 pt-1">
                  {data.section3.expenses.directExamples.map((ex, i) => (
                    <li key={i} lang={isMarathi ? 'mr' : 'en'} className={`flex items-start gap-2 text-[#0A2242]/85 ${t.small}`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                      {ex}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-white/95 border border-amber-200 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-[#DC6814]">
                  <Building2 className="w-4 h-4" />
                  <h4 className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>
                    {data.section3.expenses.indirectTitle}
                  </h4>
                </div>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${t.cardBody}`}>
                  {data.section3.expenses.indirectDesc}
                </p>
                <ul className="space-y-1 pt-1">
                  {data.section3.expenses.indirectExamples.map((ex, i) => (
                    <li key={i} lang={isMarathi ? 'mr' : 'en'} className={`flex items-start gap-2 text-[#0A2242]/85 ${t.small}`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-[#DC6814] mt-1.5 shrink-0" />
                      {ex}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-[#EBF3FF] border border-[#C5DCFF] p-3.5">
              <div>
                <p className="font-display text-[11px] font-bold uppercase tracking-wider text-[#0057FF]">
                  {data.section3.expenses.memoryHeading} · Direct
                </p>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242] font-medium mt-0.5 ${t.small}`}>
                  {data.section3.expenses.memoryDirect}
                </p>
              </div>
              <div>
                <p className="font-display text-[11px] font-bold uppercase tracking-wider text-[#086D67]">
                  {data.section3.expenses.memoryHeading} · Indirect
                </p>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242] font-medium mt-0.5 ${t.small}`}>
                  {data.section3.expenses.memoryIndirect}
                </p>
              </div>
            </div>
          </div>
        ),
      },

      // Slide 8: Direct vs Indirect Income
      {
        id: 's1-direct-indirect-income',
        title: '3.2 Direct vs Indirect Income',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#086D67]">
                SECTION 3.2 · INCOME CLASSIFICATION
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                {data.section3.incomes.heading}
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-white/95 border border-[#CBE5D4] p-4 space-y-2.5">
                <h4 className={`font-display font-bold text-[#086D67] ${t.cardTitle}`}>
                  {data.section3.incomes.directTitle}
                </h4>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${t.cardBody}`}>
                  {data.section3.incomes.directDesc}
                </p>
                <ul className="space-y-1.5">
                  {data.section3.incomes.directExamples.map((ex, i) => (
                    <li key={i} lang={isMarathi ? 'mr' : 'en'} className={`flex items-start gap-2 text-[#0A2242]/85 ${t.small}`}>
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#086D67] mt-0.5 shrink-0" />
                      {ex}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-white/95 border border-[#C5DCFF] p-4 space-y-2.5">
                <h4 className={`font-display font-bold text-[#0057FF] ${t.cardTitle}`}>
                  {data.section3.incomes.indirectTitle}
                </h4>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${t.cardBody}`}>
                  {data.section3.incomes.indirectDesc}
                </p>
                <ul className="space-y-1.5">
                  {data.section3.incomes.indirectExamples.map((ex, i) => (
                    <li key={i} lang={isMarathi ? 'mr' : 'en'} className={`flex items-start gap-2 text-[#0A2242]/85 ${t.small}`}>
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0057FF] mt-0.5 shrink-0" />
                      {ex}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {data.section3.profitDistinctions.map((item, idx) => (
                <div key={idx} className="rounded-xl bg-white border border-[#EAE0D5] px-4 py-3">
                  <p className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>{item.term}</p>
                  <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] mt-0.5 ${t.small}`}>
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ),
      },

      // Slide 9: Revenue vs Income
      {
        id: 's1-revenue-vs-income',
        title: '3.3 Revenue vs Income',
        content: (
          <div className="space-y-5">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">
                SECTION 3.3 · KEY DISTINCTION
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                {data.section3.revenueVsIncome.heading}
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-white/95 border border-[#C5DCFF] p-5 space-y-2.5">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-[#EBF3FF] text-[#0057FF]">
                  {data.section3.revenueVsIncome.revenueTitle}
                </span>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${t.body}`}>
                  {data.section3.revenueVsIncome.revenueDesc}
                </p>
                <div className="rounded-lg bg-[#F5F9FF] border border-[#DCE9FF] p-3">
                  <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242] font-medium ${t.small}`}>
                    {data.section3.revenueVsIncome.revenueExample}
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-white/95 border border-[#CBE5D4] p-5 space-y-2.5">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-[#E1F4E9] text-[#086D67]">
                  {data.section3.revenueVsIncome.incomeTitle}
                </span>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${t.body}`}>
                  {data.section3.revenueVsIncome.incomeDesc}
                </p>
              </div>
            </div>
            <div className="rounded-xl bg-[#0A2242] text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-display text-xs font-bold uppercase tracking-wider text-sky-300">
                  {data.section3.revenueVsIncome.formulaLabel}
                </p>
                <p className="font-mono text-base sm:text-lg font-semibold mt-1">
                  {data.section3.revenueVsIncome.formula}
                </p>
              </div>
              <Scale className="w-8 h-8 text-[#F7BA89] shrink-0 hidden sm:block" />
            </div>
          </div>
        ),
      },

      // Slide 10: Trade Discount vs Cash Discount
      {
        id: 's1-discounts',
        title: '4.1 Trade Discount vs Cash Discount',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#DC6814]">
                SECTION 4.1 · TRANSACTIONAL ADJUSTMENTS
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                {data.section4.discounts.heading}
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-white/95 border border-[#C5DCFF] p-4 space-y-2">
                <div className="flex items-center gap-2 text-[#0057FF]">
                  <Percent className="w-4 h-4" />
                  <h4 className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>
                    {data.section4.discounts.tradeTitle}
                  </h4>
                </div>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${t.cardBody}`}>
                  {data.section4.discounts.tradeDesc}
                </p>
                <div className="rounded-lg bg-[#F5F9FF] border border-[#DCE9FF] p-2.5 space-y-1">
                  {data.section4.discounts.tradeCalc.map((c, idx) => (
                    <div key={idx} className={`flex justify-between gap-2 font-mono ${t.small}`}>
                      <span className="text-[#334E68]">{c.label}</span>
                      <span className="font-bold text-[#0A2242] tabular-nums">{c.value}</span>
                    </div>
                  ))}
                </div>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-amber-900 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5 ${t.small}`}>
                  {data.section4.discounts.tradeImportant}
                </p>
              </div>
              <div className="rounded-xl bg-white/95 border border-[#CBE5D4] p-4 space-y-2">
                <div className="flex items-center gap-2 text-[#086D67]">
                  <Coins className="w-4 h-4" />
                  <h4 className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>
                    {data.section4.discounts.cashTitle}
                  </h4>
                </div>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${t.cardBody}`}>
                  {data.section4.discounts.cashDesc}
                </p>
                <div className="rounded-lg bg-[#F3FAF6] border border-[#D5EBDC] p-2.5 space-y-1">
                  {data.section4.discounts.cashCalc.map((c, idx) => (
                    <div key={idx} className={`flex justify-between gap-2 font-mono ${t.small}`}>
                      <span className="text-[#334E68]">{c.label}</span>
                      <span className="font-bold text-[#086D67] tabular-nums">{c.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-white border border-[#EAE0D5] overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#0A2242] text-white text-xs">
                  <tr>
                    <th className="px-3.5 py-2 font-semibold">Discount Type</th>
                    <th className="px-3.5 py-2 font-semibold">Meaning</th>
                    <th className="px-3.5 py-2 font-semibold">Books of Account Treatment</th>
                  </tr>
                </thead>
                <tbody>
                  {data.section4.discounts.treatmentTable.map((row, idx) => (
                    <tr key={idx} className="border-t border-slate-100">
                      <td className={`px-3.5 py-2 font-semibold text-[#0A2242] ${t.tableCell}`}>{row.type}</td>
                      <td lang={isMarathi ? 'mr' : 'en'} className={`px-3.5 py-2 text-[#334E68] ${t.tableCell}`}>{row.meaning}</td>
                      <td lang={isMarathi ? 'mr' : 'en'} className={`px-3.5 py-2 text-[#086D67] font-medium ${t.tableCell}`}>{row.treatment}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ),
      },

      // Slide 11: Interest & Commission
      {
        id: 's1-interest-commission',
        title: '4.2 Interest & 4.3 Commission',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">
                SECTION 4.2 &amp; 4.3 · FINANCIAL ADJUSTMENTS
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Interest &amp; Commission
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-white/95 border border-[#C5DCFF] p-5 space-y-3">
                <h4 className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>
                  {data.section4.interest.heading}
                </h4>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${t.cardBody}`}>
                  {data.section4.interest.definition}
                </p>
                <ul className="space-y-1.5">
                  {data.section4.interest.examples.map((ex, i) => (
                    <li key={i} lang={isMarathi ? 'mr' : 'en'} className={`flex items-start gap-2 text-[#0A2242]/85 bg-[#F5F9FF] border border-[#DCE9FF] rounded-lg px-3 py-2 ${t.small}`}>
                      <Coins className="w-3.5 h-3.5 text-[#0057FF] shrink-0 mt-0.5" />
                      <span>{ex}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-white/95 border border-[#CBE5D4] p-5 space-y-3">
                <h4 className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>
                  {data.section4.commission.heading}
                </h4>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${t.cardBody}`}>
                  {data.section4.commission.definition}
                </p>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#086D67] font-medium ${t.small}`}>
                  {data.section4.commission.subNote}
                </p>
                <div className="rounded-lg bg-[#F3FAF6] border border-[#D5EBDC] p-3 space-y-1">
                  {data.section4.commission.exampleRows.map((row, idx) => (
                    <div key={idx} className={`flex justify-between gap-2 font-mono ${t.small}`}>
                      <span className="text-[#334E68]">{row.label}</span>
                      <span className="font-bold text-[#0A2242] tabular-nums">{row.value}</span>
                    </div>
                  ))}
                </div>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] italic ${t.small}`}>
                  {data.section4.commission.footerNote}
                </p>
              </div>
            </div>
          </div>
        ),
      },

      // Slide 12: Supplier, Customer & Service
      {
        id: 's1-stakeholders-service',
        title: '5.1 Supplier, 5.2 Customer & 5.3 Service',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#086D67]">
                SECTION 5 · {data.section5.heading.toUpperCase()}
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Supplier, Customer &amp; Service
              </h3>
              <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] mt-1 ${t.small}`}>
                {data.section5.intro}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-white/95 border border-[#C5DCFF] p-4 space-y-2">
                <Users className="w-5 h-5 text-[#0057FF]" />
                <h4 className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>{data.section5.supplier.heading}</h4>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${t.cardBody}`}>{data.section5.supplier.definition}</p>
                <p lang={isMarathi ? 'mr' : 'en'} className={`bg-[#F5F9FF] rounded-lg px-3 py-2 text-[#0057FF] ${t.small}`}>{data.section5.supplier.example}</p>
              </div>
              <div className="rounded-xl bg-white/95 border border-[#CBE5D4] p-4 space-y-2">
                <Users className="w-5 h-5 text-[#086D67]" />
                <h4 className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>{data.section5.customer.heading}</h4>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${t.cardBody}`}>{data.section5.customer.definition}</p>
                <p lang={isMarathi ? 'mr' : 'en'} className={`bg-[#F3FAF6] rounded-lg px-3 py-2 text-[#086D67] ${t.small}`}>{data.section5.customer.example}</p>
              </div>
              <div className="rounded-xl bg-white/95 border border-amber-200 p-4 space-y-2">
                <FileSpreadsheet className="w-5 h-5 text-[#DC6814]" />
                <h4 className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>{data.section5.service.heading}</h4>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${t.cardBody}`}>{data.section5.service.definition}</p>
                <ul className="space-y-1">
                  {data.section5.service.examples.map((ex, i) => (
                    <li key={i} lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/80 ${t.small}`}>• {ex}</li>
                  ))}
                </ul>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-amber-900 font-medium pt-1 ${t.small}`}>{data.section5.service.importantPoint}</p>
              </div>
            </div>
          </div>
        ),
      },

      // Slide 13: Accounts Receivable vs Accounts Payable
      {
        id: 's1-ar-ap',
        title: '5.4 Accounts Receivable vs Payable',
        content: (
          <div className="space-y-4">
            <div className="border-b border-[#E5DDD2] pb-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">
                SECTION 5.4 · DEBTORS &amp; CREDITORS
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                {data.section5.arAp.heading}
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.section5.arAp.rows.map((row, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl bg-white/95 border p-5 space-y-2.5 ${
                    idx === 0 ? 'border-[#CBE5D4]' : 'border-rose-200'
                  }`}
                >
                  <span
                    className={`inline-block font-display text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md ${
                      idx === 0 ? 'bg-[#E1F4E9] text-[#086D67]' : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {row.term}
                  </span>
                  <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242] font-medium ${t.body}`}>
                    {row.meaning}
                  </p>
                  <div className={`rounded-lg p-3 border ${idx === 0 ? 'bg-[#F3FAF6] border-[#D5EBDC]' : 'bg-rose-50/60 border-rose-200'}`}>
                    <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/85 ${t.small}`}>
                      {row.example}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ),
      },

      // Slide 14: Quick Revision Part 1
      {
        id: 's1-revision-part-1',
        title: '6. Quick Revision: 20/80 Concepts (1/2)',
        content: (
          <div className="space-y-3.5">
            <div className="border-b border-[#E5DDD2] pb-2.5">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#0057FF]">
                {data.section6.heading} · PART 1 OF 2
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Core Accounting Terms (1–12)
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {data.section6.terms.slice(0, 12).map((item, idx) => (
                <div key={idx} className="rounded-lg bg-white/95 border border-[#EAE0D5] px-3 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <BookOpen className="w-3 h-3 text-[#0057FF] shrink-0" />
                    <p className={`font-display font-bold text-[#0A2242] ${t.small}`}>{item.term}</p>
                  </div>
                  <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] mt-1 leading-snug ${t.small}`}>
                    {item.meaning}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ),
      },

      // Slide 15: Quick Revision Part 2
      {
        id: 's1-revision-part-2',
        title: '6. Quick Revision: 20/80 Concepts (2/2)',
        content: (
          <div className="space-y-3.5">
            <div className="border-b border-[#E5DDD2] pb-2.5">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#086D67]">
                {data.section6.heading} · PART 2 OF 2
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                Core Accounting Terms (13–{data.section6.terms.length})
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {data.section6.terms.slice(12).map((item, idx) => (
                <div key={idx} className="rounded-lg bg-white/95 border border-[#EAE0D5] px-3 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <BookOpen className="w-3 h-3 text-[#086D67] shrink-0" />
                    <p className={`font-display font-bold text-[#0A2242] ${t.small}`}>{item.term}</p>
                  </div>
                  <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] mt-1 leading-snug ${t.small}`}>
                    {item.meaning}
                  </p>
                </div>
              ))}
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
