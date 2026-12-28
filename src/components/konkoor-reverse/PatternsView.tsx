import {useMemo, useState, useRef, useEffect} from 'react';
import {AlertTriangle, ArrowLeft, BookOpen, ChevronDown, ChevronUp, Lightbulb, Play, Zap} from 'lucide-react';
import {SUBJECTS, SUBJECT_MAP} from '../../data/konkoor_reverse/exam_meta';
import {TOPIC_PATTERNS} from '../../data/konkoor_reverse/patterns';
import {rankPatternsByROI} from '../../lib/konkoor_reverse/analytics';
import {toPersianDigits} from '../../lib/konkoor_reverse/scoring';
import {RichText} from './RichText';
import {SUBJECT_TEXT_CLASS} from './theme_tokens';
import type {SubjectId, TopicPattern} from '../../contracts/konkoor_reverse';

const HEATMAP_YEARS = [1398, 1399, 1400, 1401, 1402, 1403, 1404, 1405];

interface PatternsViewProps {
  initialSubject?: SubjectId;
  onStartSubtopicQuiz: (subject: SubjectId, subtopicId: string) => void;
}

export function PatternsView({initialSubject, onStartSubtopicQuiz}: PatternsViewProps) {
  const [activeSubject, setActiveSubject] = useState<SubjectId | 'all'>(initialSubject ?? 'all');
  const [simpleMode, setSimpleMode] = useState(true);
  const [expandedId, setExpandedId] = useState<string>('');

  const subjects = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = subjects.current;
    const active = row?.querySelector<HTMLElement>('[aria-selected=true]');
    if (row && active) {
      row.scrollBy({left: active.getBoundingClientRect().left - row.getBoundingClientRect().left + (active.offsetWidth - row.clientWidth) / 2});
    }
  }, [activeSubject]);

  const ranked = useMemo(() => {
    const filtered =
      activeSubject === 'all'
        ? TOPIC_PATTERNS
        : TOPIC_PATTERNS.filter((p) => p.subject === activeSubject);
    return rankPatternsByROI(filtered);
  }, [activeSubject]);

  const getCellStyle = (val: 0 | 1 | 2) => {
    if (val === 2) return 'bg-[#0066D6] dark:bg-[#1D67A0] text-white';
    if (val === 1) return 'bg-[#D8ECFF] text-[#02458F] dark:bg-[#1E4B73] dark:text-[#BAE6FD]';
    return 'bg-[#F2F6FA] dark:bg-[#173B59] text-[#6E889D] dark:text-[#7DA4C4]';
  };

  const renderCard = (p: TopicPattern) => {
    const subj = SUBJECT_MAP[p.subject];
    const isExpanded = expandedId === p.id;
    return (
      <article
        key={p.id} id={'kr-topic-' + p.id}
        className="kr-glass rounded-2xl overflow-hidden transition-colors hover:border-[#0066D6]/35 dark:hover:border-[#64B5FF]/35"
      >
        <button
          type="button"
          onClick={() => setExpandedId(isExpanded ? '' : p.id)}
          aria-expanded={isExpanded}
          className="w-full text-right p-4 sm:p-5 flex items-start justify-between gap-3 sm:gap-4 min-h-[60px] hover:bg-[#F8FAFC]/80 dark:hover:bg-[#173B59]/70 transition-colors"
        >
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm sm:text-xs">
              <span className={`font-semibold ${SUBJECT_TEXT_CLASS[p.subject]}`}>
                {subj.shortName}
              </span>
              <span className="text-[#516B7E] dark:text-[#9AC0DC]">{p.subtopic}</span>
              <span className="tabular-nums text-[#516B7E] dark:text-[#9AC0DC]">
                تکرار {toPersianDigits(p.frequency8Y)} از ۸ سال
              </span>
              <span className="tabular-nums font-semibold text-emerald-700 dark:text-emerald-300">
                اولویت {toPersianDigits(p.roiScore)} از ۱۰۰
              </span>
            </div>
            <h3 className="text-[17px] sm:text-base font-bold text-[#102B42] dark:text-[#E6EDF3] leading-7">
              <RichText text={p.title} />
            </h3>
          </div>
          <div className="shrink-0 mt-1 text-[#516B7E] dark:text-[#9AC0DC]">
            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
        </button>

        {isExpanded && (
          <div className="px-4 sm:px-5 pb-5 pt-4 border-t border-[#D5E3EE] dark:border-[#244766] space-y-4">
            {/* Plain Language Story (flat band) */}
            {simpleMode && (
              <div className="rounded-md bg-[#E5F2FF] dark:bg-[#173B59] p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-sm sm:text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                  <BookOpen className="w-4 h-4 shrink-0" />
                  به زبون خیلی ساده (انگار اصلاً هیچ‌چی یادت نیست):
                </div>
                <p className="text-[15px] sm:text-sm leading-8 sm:leading-7 text-[#102B42] dark:text-[#E6EDF3]">
                  <RichText text={p.simpleStory} />
                </p>
              </div>
            )}

            {/* Symbol Dictionary (flat hairline rows) */}
            {simpleMode && p.symbolGuide.length > 0 && (
              <div className="space-y-2">
                <div className="text-sm sm:text-xs font-semibold text-[#516B7E] dark:text-[#9AC0DC]">این حروف عجیب و غریب یعنی چی؟</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 border-t border-[#D5E3EE] dark:border-[#244766]">
                  {p.symbolGuide.map((item) => (
                    <div
                      key={item.symbol}
                      className="border-b border-[#EEF4F7] dark:border-[#1E3952] py-2.5 sm:py-2 text-sm sm:text-xs leading-6 sm:leading-5"
                    >
                      <span className="font-semibold text-[#0066D6] dark:text-[#64B5FF] block mb-0.5">
                        <RichText text={item.symbol} />
                      </span>
                      <span className="text-[#516B7E] dark:text-[#9AC0DC]">
                        <RichText text={item.meaning} />
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Formula Strip */}
            <div className="rounded-md bg-[#F8FAFC] dark:bg-[#13314B] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-sm sm:text-xs font-medium text-[#516B7E] dark:text-[#9AC0DC] shrink-0">خلاصه فرمول / قانون:</span>
              <div className="text-[15px] sm:text-sm font-semibold text-[#102B42] dark:text-[#E6EDF3] leading-8 sm:leading-7 overflow-x-auto">
                <RichText text={p.coreFormula} />
              </div>
            </div>

            {/* Step-by-Step Zero-to-Solve */}
            {simpleMode && (
              <div className="space-y-2.5">
                <div className="text-sm sm:text-xs font-semibold text-[#102B42] dark:text-[#E6EDF3]">دستور پخت قدم‌به‌قدم (از صفر تا جواب):</div>
                <ol className="space-y-2">
                  {p.zeroToSolve.map((step, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-[15px] sm:text-sm leading-7 sm:leading-6 text-[#173B59] dark:text-[#CFE1EE]">
                      <span className="w-6 h-6 sm:w-5 sm:h-5 rounded-full bg-[#E5F2FF] dark:bg-[#173B59] text-[#0066D6] dark:text-[#64B5FF] text-xs font-bold flex items-center justify-center shrink-0 mt-1 tabular-nums">
                        {toPersianDigits(i + 1)}
                      </span>
                      <span>
                        <RichText text={step} />
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Trap & Quick Trick Grid (flat semantic fills) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              <div className="rounded-md bg-[#FFF5DF] dark:bg-[#45351C] p-4 sm:p-3.5 text-sm sm:text-xs leading-7 sm:leading-6 text-[#7A400B] dark:text-[#FFE09E]">
                <div className="font-semibold flex items-center gap-1.5 mb-1 text-[#98500E] dark:text-[#FFD78B]">
                  <AlertTriangle className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
                  تله طراح
                </div>
                <RichText text={p.classicTrap} />
              </div>
              <div className="rounded-md bg-emerald-50 dark:bg-emerald-950/40 p-4 sm:p-3.5 text-sm sm:text-xs leading-7 sm:leading-6 text-emerald-900 dark:text-emerald-100">
                <div className="font-semibold flex items-center gap-1.5 mb-1 text-emerald-700 dark:text-emerald-300">
                  <Zap className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
                  ترفند سرعتی
                </div>
                <RichText text={p.quickTrick} />
              </div>
            </div>

            <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#D5E3EE] dark:border-[#244766]">
              <span className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC] tabular-nums">
                میانگین زمان مناسب حل: حدود {toPersianDigits(p.avgSeconds)} ثانیه
              </span>
              <button
                type="button"
                onClick={() => onStartSubtopicQuiz(p.subject, p.id)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0066D6] dark:bg-[#1D67A0] px-5 min-h-[46px] text-sm sm:text-xs font-semibold text-white hover:bg-[#02458F] dark:hover:bg-[#02458F] transition-colors whitespace-nowrap"
              >
                <Play className="w-4 h-4 sm:w-3.5 sm:h-3.5 fill-current" />
                همین الان از این مبحث تست بزن
                <ArrowLeft className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              </button>
            </div>
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-[#102B42] dark:text-[#E6EDF3] leading-8 sm:leading-9">
            یادگیری ساده پرتکرارترین‌ها
          </h2>
          <p className="text-base sm:text-sm leading-7 text-[#516B7E] dark:text-[#9AC0DC]">
            فراوانی‌ها بر اساس سابقهٔ تاریخی بانک ۱۲ دوره (۱۳۹۴–۱۴۰۵، ۱٬۵۶۰ سؤال) برآورد شده‌اند؛ امتیاز اولویت آموزشی است و تضمین قطعی طرح سؤال یا ضریب رسمی سنجش نیست.
          </p>
        </div>

        <label className="inline-flex items-center gap-2.5 cursor-pointer select-none rounded-xl border border-[#C5D6E0] dark:border-[#395570] bg-white/85 dark:bg-[#102B42] px-4 min-h-[44px] text-sm sm:text-xs font-medium text-[#102B42] dark:text-[#E6EDF3] hover:bg-[#F8FAFC] dark:hover:bg-[#173B59] transition-colors shrink-0">
          <input
            type="checkbox"
            checked={simpleMode}
            onChange={(e) => setSimpleMode(e.target.checked)}
            className="accent-[#0066D6] w-4 h-4"
          />
          <Lightbulb className="w-4 h-4 text-[#98500E] dark:text-[#FFD78B] shrink-0" />
          نمایش داستان روزمره و معنی حروف
        </label>
      </div>

      {/* Subject Underline Tabs (single-row scrollable on mobile) */}
      <div
        className="kr-tab-rail items-center gap-1 border-b border-[#D5E3EE] dark:border-[#244766]"
        ref={subjects} role="tablist"
        aria-label="فیلتر درس‌ها"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSubject === 'all'}
          onClick={() => setActiveSubject('all')}
          className={`px-3.5 py-2.5 min-h-[44px] text-sm sm:text-xs font-semibold whitespace-nowrap shrink-0 border-b-2 -mb-px transition-colors ${
            activeSubject === 'all'
              ? 'border-[#0066D6] dark:border-[#64B5FF] text-[#0066D6] dark:text-[#64B5FF]'
              : 'border-transparent text-[#516B7E] dark:text-[#9AC0DC] hover:text-[#102B42] dark:hover:text-[#E6EDF3]'
          }`}
        >
          همه درس‌ها
        </button>
        {SUBJECTS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={activeSubject === s.id}
            onClick={() => setActiveSubject(s.id)}
            className={`px-3.5 py-2.5 min-h-[44px] text-sm sm:text-xs font-semibold whitespace-nowrap shrink-0 border-b-2 -mb-px transition-colors ${
              activeSubject === s.id
                ? 'border-[#0066D6] dark:border-[#64B5FF] text-[#0066D6] dark:text-[#64B5FF]'
                : 'border-transparent text-[#516B7E] dark:text-[#9AC0DC] hover:text-[#102B42] dark:hover:text-[#E6EDF3]'
            }`}
          >
            {s.shortName}
          </button>
        ))}
      </div>

      <details className="kr-matrix">
        <summary>جدول تکرار مباحث در ۸ کنکور اخیر</summary>
      <section className="kr-glass rounded-2xl p-4 sm:p-5 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-base sm:text-sm font-bold text-[#102B42] dark:text-[#E6EDF3]">جدول تکرار مباحث در ۸ کنکور اخیر</h3>
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#516B7E] dark:text-[#9AC0DC]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#0066D6] dark:bg-[#1D67A0] inline-block" /> چند سؤال
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#D8ECFF] dark:bg-[#1E4B73] inline-block" /> ۱ سؤال
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#F2F6FA] dark:bg-[#173B59] inline-block border border-[#D5E3EE] dark:border-[#244766]" /> نیامده
            </span>
          </div>
        </div>
        <table className="w-full min-w-[600px] text-sm sm:text-xs">
          <thead>
            <tr className="text-[#516B7E] dark:text-[#9AC0DC] border-b border-[#D5E3EE] dark:border-[#244766]">
              <th className="py-2 text-right font-medium">مبحث</th>
              {HEATMAP_YEARS.map((y) => (
                <th key={y} className="py-2 text-center font-medium tabular-nums w-12">
                  {toPersianDigits(String(y).slice(2))}
                </th>
              ))}
              <th className="py-2 text-center font-medium w-16">اولویت</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF4F7] dark:divide-[#1E3952]">
            {ranked.map((p) => (
              <tr key={`hm-${p.id}`} className="hover:bg-[#F8FAFC] dark:hover:bg-[#173B59] transition-colors">
                <td className="py-1.5 pr-1">
                  <button
                    type="button"
                    onClick={e => {
                      setExpandedId(p.id);
                      const table = e.currentTarget.closest('details');
                      if (table) table.open = false;
                      requestAnimationFrame(() => document.getElementById('kr-topic-' + p.id)?.scrollIntoView({block: 'start'}));
                    }}
                    className="inline-flex items-center min-h-[44px] text-right font-medium text-[#102B42] dark:text-[#E6EDF3] hover:text-[#0066D6] dark:hover:text-[#64B5FF] transition-colors"
                  >
                    {p.subtopic}
                  </button>
                </td>
                {HEATMAP_YEARS.map((y) => {
                  const val = p.yearlyPresence[y] ?? 0;
                  return (
                    <td key={y} className="py-1.5 text-center">
                      <span
                        className={`inline-flex items-center justify-center w-8 h-6 rounded-xs font-semibold tabular-nums text-[10px] ${getCellStyle(val)}`}
                      >
                        {val === 2 ? '++' : val === 1 ? '●' : '–'}
                      </span>
                    </td>
                  );
                })}
                <td className="py-2 text-center font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
                  {toPersianDigits(p.roiScore)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      </details>

      {/* Expandable Plain-Language Topic Cards */}
      <div className="space-y-3">{ranked.map(renderCard)}</div>
    </div>
  );
}
