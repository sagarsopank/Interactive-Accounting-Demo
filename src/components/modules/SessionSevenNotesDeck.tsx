import { useMemo } from 'react';
import { AlertTriangle, ArrowRight, Keyboard, ReceiptText } from 'lucide-react';
import {
  OTHER_TALLY_VOUCHERS,
  TALLY_ACCOUNTING_VOUCHERS,
  VOUCHER_TRAPS,
  type TallyVoucherGuide,
} from '../../data/sessionSevenNotesData';
import type { FontScaleKey } from '../../utils/viewerState';
import {
  SLIDE_TYPE_SCALES,
  SlideDeckViewer,
  type PresentationSlide,
} from './SlideDeckViewer';

interface SessionSevenNotesDeckProps {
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

const TONE_MAP: Record<TallyVoucherGuide['badgeTone'], { bg: string; border: string; text: string; keyBg: string }> = {
  blue: { bg: 'bg-[#EBF3FF]', border: 'border-[#C5DCFF]', text: 'text-[#0057FF]', keyBg: 'bg-[#0057FF] text-white' },
  rose: { bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-700', keyBg: 'bg-rose-600 text-white' },
  emerald: { bg: 'bg-[#E1F4E9]', border: 'border-[#CBE5D4]', text: 'text-[#086D67]', keyBg: 'bg-[#086D67] text-white' },
  violet: { bg: 'bg-violet-50', border: 'border-violet-200', text: 'text-violet-700', keyBg: 'bg-violet-600 text-white' },
  teal: { bg: 'bg-teal-50', border: 'border-teal-200', text: 'text-teal-800', keyBg: 'bg-teal-700 text-white' },
  indigo: { bg: 'bg-indigo-50', border: 'border-indigo-200', text: 'text-indigo-700', keyBg: 'bg-indigo-600 text-white' },
  amber: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', keyBg: 'bg-amber-600 text-white' },
  orange: { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-[#DC6814]', keyBg: 'bg-[#DC6814] text-white' },
};

export function SessionSevenNotesDeck({
  deckId,
  sessionNumber,
  subItemCode,
  subItemTitle,
  topicTitle,
  fontScale,
  selectedLanguage,
  onSelectLanguage,
  slideshowTrigger,
}: SessionSevenNotesDeckProps) {
  const isMarathi = selectedLanguage === 'mr';
  const t = SLIDE_TYPE_SCALES[fontScale];

  const slides: PresentationSlide[] = useMemo(() => {
    const overviewSlide: PresentationSlide = {
      id: 's7-slide-01-overview',
      title: '1. Tally Prime Voucher Types Overview',
      content: (
        <div className="space-y-5 py-1">
          <div className="border-b border-[#E5DDD2] pb-3.5">
            <p className="font-display text-[11px] sm:text-xs font-bold uppercase tracking-[0.1em] text-[#0057FF]">
              SESSION 07 / TALLY PRIME VOUCHER TYPES
            </p>
            <h3 className={`font-serif font-bold text-[#0A2242] mt-1 leading-tight ${t.coverTitle}`}>
              8 Core Accounting Vouchers
            </h3>
            <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] mt-1.5 ${t.body}`}>
              {isMarathi
                ? 'Tally Prime मध्ये प्रत्येक आर्थिक व्यवहाराची नोंद योग्य Voucher Type मध्ये केली जाते. खालील 8 shortcuts लक्षात ठेवा — F4 ते Alt+F6.'
                : 'Every financial transaction in Tally Prime is recorded inside its matching Voucher Type. Master these 8 function-key shortcuts to enter daily vouchers quickly and accurately.'}
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {TALLY_ACCOUNTING_VOUCHERS.map((v) => {
              const tone = TONE_MAP[v.badgeTone];
              return (
                <div key={v.id} className={`rounded-xl bg-white/95 border ${tone.border} p-3.5 flex flex-col gap-2`}>
                  <div className="flex items-center justify-between gap-2">
                    <kbd className={`font-mono text-xs font-bold px-2 py-0.5 rounded shadow-xs ${tone.keyBg}`}>
                      {v.shortcut}
                    </kbd>
                    <span className="font-mono text-[10px] text-slate-400">0{v.number}</span>
                  </div>
                  <p className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>{v.name.replace(' Voucher', '')}</p>
                  <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] leading-snug ${t.small}`}>
                    {isMarathi ? v.taglineMr : v.taglineEn}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ),
    };

    const voucherSlides: PresentationSlide[] = TALLY_ACCOUNTING_VOUCHERS.map((v) => {
      const tone = TONE_MAP[v.badgeTone];
      return {
        id: `s7-slide-v-${v.number}`,
        title: `${v.number + 1}. ${v.name} (${v.shortcut})`,
        content: (
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5DDD2] pb-3">
              <div>
                <p className={`font-display text-[11px] font-bold uppercase tracking-[0.09em] ${tone.text}`}>
                  CORE VOUCHER #{v.number} · {v.category.toUpperCase()}
                </p>
                <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>{v.name}</h3>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] mt-0.5 ${t.small}`}>
                  {isMarathi ? v.taglineMr : v.taglineEn}
                </p>
              </div>
              <div className={`flex items-center gap-2 rounded-lg px-3.5 py-2 shadow-xs ${tone.keyBg}`}>
                <Keyboard className="w-4 h-4" />
                <kbd className="font-mono text-sm sm:text-base font-bold">{v.shortcut}</kbd>
              </div>
            </div>

            <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242]/90 ${t.cardBody}`}>
              {isMarathi ? v.explanationMr : v.explanationEn}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className={`rounded-lg border ${tone.border} ${tone.bg} px-3.5 py-2.5`}>
                <p className={`font-display text-[10px] font-bold uppercase tracking-wider ${tone.text}`}>
                  Golden Identification Rule
                </p>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0A2242] font-medium mt-0.5 ${t.small}`}>
                  {isMarathi ? v.goldenRuleMr : v.goldenRuleEn}
                </p>
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-display text-[10px] font-bold uppercase tracking-wider text-amber-800">
                    Watch Out Trap
                  </p>
                  <p lang={isMarathi ? 'mr' : 'en'} className={`text-amber-950 font-medium mt-0.5 ${t.small}`}>
                    {isMarathi ? v.watchOutMr : v.watchOutEn}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="font-display text-[11px] font-bold uppercase tracking-wider text-[#0A2242]">
                3 Realistic Indian Business Examples
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {v.examples.map((ex, idx) => (
                  <div key={idx} className="rounded-xl bg-white/95 border border-[#EAE0D5] p-3 space-y-1.5">
                    <p lang={isMarathi ? 'mr' : 'en'} className={`font-semibold text-[#0A2242] leading-snug ${t.small}`}>
                      {idx + 1}. {isMarathi ? ex.transactionMr : ex.transactionEn}
                    </p>
                    <p className="font-mono text-[11px] bg-[#0A2242] text-white rounded px-2 py-1 leading-snug">
                      {ex.entrySummary}
                    </p>
                    <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] leading-snug ${t.small}`}>
                      {isMarathi ? ex.reasonMr : ex.reasonEn}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ),
      };
    });

    const otherSlide: PresentationSlide = {
      id: 's7-slide-10-other-vouchers',
      title: '10. Inventory, Order & Non-Accounting Vouchers',
      content: (
        <div className="space-y-4">
          <div className="border-b border-[#E5DDD2] pb-3">
            <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#086D67]">
              BEYOND ACCOUNTING VOUCHERS
            </p>
            <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
              Inventory, Order &amp; Non-Accounting Vouchers
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {OTHER_TALLY_VOUCHERS.map((item, idx) => (
              <div key={idx} className="rounded-xl bg-white/95 border border-[#EAE0D5] p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-[10px] font-bold uppercase tracking-wider text-[#086D67] bg-[#E1F4E9] px-2 py-0.5 rounded">
                    {item.group}
                  </span>
                  <kbd className="font-mono text-[11px] font-bold bg-[#0A2242] text-white px-2 py-0.5 rounded">
                    {item.shortcut}
                  </kbd>
                </div>
                <p className={`font-display font-bold text-[#0A2242] ${t.cardTitle}`}>{item.name}</p>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] leading-snug ${t.small}`}>
                  {isMarathi ? item.purposeMr : item.purposeEn}
                </p>
                <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#0057FF] bg-[#F5F9FF] rounded px-2 py-1 ${t.small}`}>
                  {isMarathi ? item.exampleMr : item.exampleEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      ),
    };

    const trapsSlide: PresentationSlide = {
      id: 's7-slide-11-traps',
      title: '11. 5 Classic Voucher Traps to Master',
      content: (
        <div className="space-y-3.5">
          <div className="border-b border-[#E5DDD2] pb-2.5 flex items-center justify-between gap-2">
            <div>
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.09em] text-[#DC6814]">
                EXAM &amp; PRACTICAL TRAPS
              </p>
              <h3 className={`font-serif font-bold text-[#0A2242] mt-0.5 ${t.slideHeading}`}>
                5 Classic Voucher Confusions
              </h3>
            </div>
            <ReceiptText className="w-6 h-6 text-[#DC6814] shrink-0" />
          </div>
          <div className="space-y-2.5">
            {VOUCHER_TRAPS.map((trap, idx) => (
              <div key={idx} className="rounded-xl bg-white/95 border border-amber-200 px-4 py-3 flex flex-col md:flex-row md:items-center gap-3">
                <div className="flex-1 min-w-0 space-y-1">
                  <p lang={isMarathi ? 'mr' : 'en'} className={`font-display font-bold text-[#0A2242] ${t.cardBody}`}>
                    {idx + 1}. {isMarathi ? trap.scenarioMr : trap.scenarioEn}
                  </p>
                  <p lang={isMarathi ? 'mr' : 'en'} className={`text-[#334E68] ${t.small}`}>
                    {isMarathi ? trap.whyMr : trap.whyEn}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-xs font-mono font-semibold">
                  <span className="bg-rose-50 border border-rose-200 text-rose-700 px-2.5 py-1 rounded line-through">
                    {trap.wrongChoice}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  <span className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-2.5 py-1 rounded">
                    {trap.correctChoice}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    };

    return [overviewSlide, ...voucherSlides, otherSlide, trapsSlide];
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
