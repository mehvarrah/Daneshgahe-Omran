import {useMemo, useState} from 'react';
import {ArrowLeft, BookOpen, Play, Sigma, Zap} from 'lucide-react';
import {OFFICIAL_KEYS} from '../../data/konkoor_reverse/official_keys';
import {EXAM_REGIMES, SUBJECTS, SUBJECT_MAP} from '../../data/konkoor_reverse/exam_meta';
import {DESIGNER_MUTATIONS, TOPIC_PATTERNS} from '../../data/konkoor_reverse/patterns';
import {computeOptionDistribution, computeSubjectShare, computeUniformityChiSquare} from '../../lib/konkoor_reverse/analytics';
import {toPersianDigits} from '../../lib/konkoor_reverse/scoring';
import {AnalyticsCharts} from './AnalyticsCharts';
import {RichText} from './RichText';
import {SUBJECT_TEXT_CLASS} from './theme_tokens';
import type {QuizMode, ScoreSummary, SubjectId, ViewTab} from '../../contracts/konkoor_reverse';

interface OverviewViewProps {
  daysLeft: number | null;
  summary: ScoreSummary;
  missedCount: number;
  onLaunchQuiz: (mode: QuizMode, subject?: SubjectId | 'all', subtopicId?: string | 'all') => void;
  onNavigate: (tab: ViewTab) => void;
}

export function OverviewView({
  daysLeft,
  summary,
  missedCount,
  onLaunchQuiz,
  onNavigate,
}: OverviewViewProps) {
  const [selectedKeyYear, setSelectedKeyYear] = useState<number | 'all'>('all');
  const [selectedKeySubject, setSelectedKeySubject] = useState<SubjectId | 'all'>('all');

  const keyDist = useMemo(
    () => computeOptionDistribution(OFFICIAL_KEYS, selectedKeyYear, selectedKeySubject),
    [selectedKeyYear, selectedKeySubject],
  );

  const chiSquare = useMemo(
    () => computeUniformityChiSquare(keyDist.counts),
    [keyDist.counts],
  );

  const currentRegime = EXAM_REGIMES[2];
  const oldRegime = EXAM_REGIMES[0];
  const everyYearCount = useMemo(
    () => TOPIC_PATTERNS.filter((p) => p.frequency8Y === 8).length,
    [],
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Direct Operational Header (Single h1 lives in Hub; child uses h2) */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-[#102B42] dark:text-[#E6EDF3] tracking-tight leading-8 sm:leading-9">
            الگوی سؤالات کنکور ارشد عمران
          </h2>
          <p className="text-base sm:text-sm leading-7 text-[#516B7E] dark:text-[#9AC0DC]">
            تحلیل آماری ۱۲ دوره واقعی (۱۳۹۴ تا ۱۴۰۵) برای انتخاب مباحث پرسود و رفع نقطه‌ضعف
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('patterns')}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C5D6E0] dark:border-[#395570] bg-white/85 dark:bg-[#102B42] px-3.5 min-h-[44px] text-sm sm:text-xs font-medium text-[#102B42] dark:text-[#E6EDF3] hover:bg-[#F2F6FA] dark:hover:bg-[#173B59] transition-colors whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#516B7E] dark:text-[#9AC0DC]" />
            یادگیری ساده
          </button>
          <button
            type="button"
            onClick={() => onNavigate('formulas')}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C5D6E0] dark:border-[#395570] bg-white/85 dark:bg-[#102B42] px-3.5 min-h-[44px] text-sm sm:text-xs font-medium text-[#102B42] dark:text-[#E6EDF3] hover:bg-[#F2F6FA] dark:hover:bg-[#173B59] transition-colors whitespace-nowrap"
          >
            <Sigma className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#516B7E] dark:text-[#9AC0DC]" />
            فرمول‌نامه
          </button>
          <button
            type="button"
            onClick={() => onNavigate('shortcuts')}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C5D6E0] dark:border-[#395570] bg-white/85 dark:bg-[#102B42] px-3.5 min-h-[44px] text-sm sm:text-xs font-medium text-[#102B42] dark:text-[#E6EDF3] hover:bg-[#F2F6FA] dark:hover:bg-[#173B59] transition-colors whitespace-nowrap"
          >
            <Zap className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#516B7E] dark:text-[#9AC0DC]" />
            جعبه میانبرها
          </button>
          <button
            type="button"
            onClick={() => onLaunchQuiz('adaptive', 'all')}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0066D6] dark:bg-[#1D67A0] px-4 min-h-[44px] text-sm sm:text-xs font-semibold text-white hover:bg-[#02458F] dark:hover:bg-[#02458F] transition-colors whitespace-nowrap"
          >
            <Play className="w-4 h-4 sm:w-3.5 sm:h-3.5 fill-current" />
            شروع تست هوشمند
          </button>
        </div>
      </header>

      {/* Compact Single-Strip Summary Bar */}
      <section
        aria-label="خلاصه وضعیت"
        className="kr-glass rounded-2xl overflow-hidden grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#D5E3EE]/70 dark:bg-[#244766]/70"
      >
        <div className="bg-white/95 dark:bg-[#102B42]/95 px-4 py-3.5">
          <div className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">روز تا آزمون</div>
          {daysLeft !== null ? (
            <div className="text-xl sm:text-lg font-bold text-[#102B42] dark:text-[#E6EDF3] tabular-nums mt-1">
              {toPersianDigits(daysLeft)} روز
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('weakness')}
              className="mt-1 inline-flex items-center min-h-[36px] text-sm font-bold text-[#0066D6] dark:text-[#64B5FF] hover:underline"
            >
              تنظیم تاریخ ←
            </button>
          )}
        </div>
        <div className="bg-white/95 dark:bg-[#102B42]/95 px-4 py-3.5">
          <div className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">زمان هر سؤال</div>
          <div className="text-xl sm:text-lg font-bold text-[#102B42] dark:text-[#E6EDF3] tabular-nums mt-1">
            {toPersianDigits('2:00')} دقیقه
          </div>
        </div>
        <div className="bg-white/95 dark:bg-[#102B42]/95 px-4 py-3.5">
          <div className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">تکرار در ۸ کنکور اخیر</div>
          <div className="text-xl sm:text-lg font-bold text-[#102B42] dark:text-[#E6EDF3] tabular-nums mt-1">
            {toPersianDigits(everyYearCount)} از {toPersianDigits(TOPIC_PATTERNS.length)} مبحث
          </div>
        </div>
        <div className="bg-white/95 dark:bg-[#102B42]/95 px-4 py-3.5">
          <div className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">
            {summary.total === 0 ? 'سؤال در صف مرور' : 'درصد کنکوری شما'}
          </div>
          <div
            className={`text-xl sm:text-lg font-bold tabular-nums mt-1 ${
              summary.total === 0
                ? missedCount > 0
                  ? 'text-rose-700 dark:text-rose-300'
                  : 'text-[#102B42] dark:text-[#E6EDF3]'
                : summary.konkoorPercent >= 40
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : summary.konkoorPercent >= 0
                    ? 'text-[#98500E] dark:text-[#FFD78B]'
                    : 'text-rose-700 dark:text-rose-300'
            }`}
          >
            {summary.total === 0
              ? `${toPersianDigits(missedCount)} سؤال`
              : `${toPersianDigits(summary.konkoorPercent)}٪`}
          </div>
        </div>
      </section>

      {/* Primary Interactive Charts (Above the fold) */}
      <AnalyticsCharts
        onOpenPatterns={() => onNavigate('patterns')}
        onDrillTopic={(subject, subtopicId) => onLaunchQuiz('custom', subject, subtopicId)}
      />

      {/* Structural Shift & Weight Table */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 kr-glass rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#D5E3EE] dark:border-[#244766]">
            <div>
              <h3 className="text-base sm:text-sm font-bold text-[#102B42] dark:text-[#E6EDF3]">
                تغییر ساختار دفترچه (۱۳۹۴ تا ۱۴۰۵)
              </h3>
              <p className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC] mt-1">
                کاهش تعداد سؤالات از ۱۳۵ به ۱۱۰ باعث افزایش زمان پاسخ‌گویی به ۲ دقیقه شد
              </p>
            </div>
            <span className="text-sm sm:text-xs font-medium text-[#516B7E] dark:text-[#9AC0DC] tabular-nums">
              ۱۱۰ سؤال، ۲۲۰ دقیقه
            </span>
          </div>

          <div className="mt-4 space-y-5 sm:space-y-4">
            {EXAM_REGIMES.map((regime, idx) => {
              const widthPct = Math.round((regime.totalQuestions / 135) * 100);
              const isCurrent = idx === EXAM_REGIMES.length - 1;
              return (
                <div key={regime.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm sm:text-xs">
                    <span className={isCurrent ? 'font-bold text-[#0066D6] dark:text-[#64B5FF]' : 'font-semibold text-[#102B42] dark:text-[#E6EDF3]'}>
                      {regime.yearsLabel}
                      {isCurrent && (
                        <span className="mr-2 font-medium text-[#0066D6] dark:text-[#64B5FF]">(فرمت فعلی)</span>
                      )}
                    </span>
                    <span className="tabular-nums text-[#516B7E] dark:text-[#9AC0DC]">
                      {toPersianDigits(regime.totalQuestions)} سؤال
                      <span className="mx-1.5 text-[#CBD5E1] dark:text-[#395570]">/</span>
                      {toPersianDigits(regime.durationMinutes)} دقیقه
                      <span className="mx-1.5 text-[#CBD5E1] dark:text-[#395570]">/</span>
                      <span className="font-semibold text-[#102B42] dark:text-[#E6EDF3]">
                        {toPersianDigits(regime.minutesPerQuestion.toFixed(2))}
                      </span>{' '}
                      دقیقه هر سؤال
                    </span>
                  </div>
                  <div className="h-7 sm:h-6 w-full rounded-sm bg-[#F2F6FA] dark:bg-[#173B59] overflow-hidden flex">
                    {SUBJECTS.map((subj) => {
                      const cnt = regime.counts[subj.id];
                      const segW = (cnt / 135) * 100;
                      return (
                        <div
                          key={subj.id}
                          style={{width: `${segW}%`, backgroundColor: subj.color}}
                          title={`${subj.shortName}: ${cnt} سؤال`}
                          className="h-full flex items-center justify-center text-xs sm:text-[10px] font-semibold text-white border-l border-white/40 first:border-l-0 tabular-nums"
                        >
                          {toPersianDigits(cnt)}
                        </div>
                      );
                    })}
                    {widthPct < 100 && <div className="flex-1 bg-transparent" />}
                  </div>
                  <p className="text-[13px] sm:text-xs text-[#516B7E] dark:text-[#9AC0DC] leading-6">{regime.notes}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-[#EEF4F7] dark:border-[#1E3952] flex flex-wrap gap-x-4 gap-y-2">
            {SUBJECTS.map((s) => (
              <div key={s.id} className="inline-flex items-center gap-1.5 text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">
                <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{backgroundColor: s.color}} />
                <span>{s.shortName}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Weight Shift Summary Table */}
        <div className="lg:col-span-5 kr-glass rounded-2xl p-4 sm:p-5 flex flex-col">
          <h3 className="text-base sm:text-sm font-bold text-[#102B42] dark:text-[#E6EDF3] pb-3 border-b border-[#D5E3EE] dark:border-[#244766]">
            سهم هر درس و زمان پیشنهادی
          </h3>
          <div className="overflow-x-auto mt-2 flex-1">
            <table className="w-full text-sm sm:text-xs">
              <thead>
                <tr className="text-[#516B7E] dark:text-[#9AC0DC] border-b border-[#D5E3EE] dark:border-[#244766]">
                  <th className="py-2.5 text-right font-medium">درس</th>
                  <th className="py-2.5 text-center font-medium">قبلاً</th>
                  <th className="py-2.5 text-center font-medium">الان</th>
                  <th className="py-2.5 text-left font-medium">بودجه زمان</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF4F7] dark:divide-[#1E3952]">
                {SUBJECTS.map((s) => {
                  const oldShare = computeSubjectShare(oldRegime.counts[s.id], oldRegime.totalQuestions);
                  const newShare = computeSubjectShare(currentRegime.counts[s.id], currentRegime.totalQuestions);
                  const diff = Math.round((newShare - oldShare) * 10) / 10;
                  return (
                    <tr key={s.id} className="hover:bg-[#F8FAFC] dark:hover:bg-[#173B59] transition-colors">
                      <td className="py-3 sm:py-2.5 font-medium text-[#102B42] dark:text-[#E6EDF3]">{s.shortName}</td>
                      <td className="py-3 sm:py-2.5 text-center tabular-nums text-[#516B7E] dark:text-[#9AC0DC]">
                        {toPersianDigits(oldShare)}٪
                      </td>
                      <td className="py-3 sm:py-2.5 text-center tabular-nums font-semibold text-[#102B42] dark:text-[#E6EDF3]">
                        {toPersianDigits(newShare)}٪
                        {diff > 0.5 && (
                          <span className="mr-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">↑</span>
                        )}
                      </td>
                      <td className="py-3 sm:py-2.5 text-left tabular-nums text-[#516B7E] dark:text-[#9AC0DC]">
                        {toPersianDigits(s.recommendedMinutes110Q)} دقیقه
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 pt-3 border-t border-[#EEF4F7] dark:border-[#1E3952] text-sm sm:text-xs leading-7 sm:leading-6 text-[#516B7E] dark:text-[#9AC0DC]">
            ریاضی با همان ۱۵ سؤال اکنون{' '}
            <strong className="text-[#102B42] dark:text-[#E6EDF3] tabular-nums">{toPersianDigits('13.6')}٪</strong>{' '}
            از کل آزمون را تشکیل می‌دهد.
          </p>
        </div>
      </section>

      {/* Official Answer-Key Forensics (750 verified entries 1400-1405) */}
      <section className="kr-glass rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#D5E3EE] dark:border-[#244766]">
          <div>
            <h2 className="text-base sm:text-sm font-bold text-[#102B42] dark:text-[#E6EDF3]">
              توزیع ۷۵۰ کلید رسمی سنجش (۱۴۰۰ تا ۱۴۰۵)
            </h2>
            <p className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC] mt-1">
              بررسی فراوانی گزینه‌های ۱ تا ۴ و بیشترین تکرار پشت‌سرهم
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-3">
            <div className="space-y-1">
              <label className="block text-xs text-[#516B7E] dark:text-[#9AC0DC]" htmlFor="key-year-filter">
                سال آزمون
              </label>
              <select
                id="key-year-filter"
                value={String(selectedKeyYear)}
                onChange={(e) =>
                  setSelectedKeyYear(e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
                className="w-full rounded-md border border-[#C5D6E0] dark:border-[#395570] bg-white dark:bg-[#102B42] px-3 min-h-[44px] sm:min-h-0 sm:py-1.5 text-base sm:text-xs font-medium text-[#102B42] dark:text-[#E6EDF3]"
              >
                <option value="all">همه سال‌ها (۱۴۰۰ تا ۱۴۰۵)</option>
                {OFFICIAL_KEYS.map((k) => (
                  <option key={k.year} value={String(k.year)}>
                    سال {toPersianDigits(k.year)} ({toPersianDigits(k.totalQuestions)} سوال)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs text-[#516B7E] dark:text-[#9AC0DC]" htmlFor="key-subject-filter">
                درس
              </label>
              <select
                id="key-subject-filter"
                value={selectedKeySubject}
                onChange={(e) => setSelectedKeySubject(e.target.value as SubjectId | 'all')}
                className="w-full rounded-md border border-[#C5D6E0] dark:border-[#395570] bg-white dark:bg-[#102B42] px-3 min-h-[44px] sm:min-h-0 sm:py-1.5 text-base sm:text-xs font-medium text-[#102B42] dark:text-[#E6EDF3]"
              >
                <option value="all">همه درس‌ها</option>
                {SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.shortName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3.5 sm:space-y-3">
            {[1, 2, 3, 4].map((opt) => {
              const count = keyDist.counts[opt - 1];
              const pct = keyDist.percentages[opt - 1];
              const barWidth = Math.min(100, Math.round((pct / 35) * 100));
              return (
                <div key={opt} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm sm:text-xs">
                    <span className="font-medium text-[#102B42] dark:text-[#E6EDF3]">گزینه {toPersianDigits(opt)}</span>
                    <span className="tabular-nums text-[#516B7E] dark:text-[#9AC0DC]">
                      {toPersianDigits(count)} سوال
                      <span className="mx-1.5 text-[#CBD5E1]">/</span>
                      <strong className="text-[#102B42] dark:text-[#E6EDF3]">{toPersianDigits(pct)}٪</strong>
                    </span>
                  </div>
                  <div className="relative h-5 w-full rounded-sm bg-[#F2F6FA] dark:bg-[#173B59] overflow-hidden">
                    <div
                      className="h-full bg-[#0066D6] dark:bg-[#1D67A0] transition-colors"
                      style={{width: `${barWidth}%`}}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-px bg-[#B45309]"
                      style={{right: `${Math.round((25 / 35) * 100)}%`}}
                      title="حد تعادل ۲۵٪"
                    />
                  </div>
                </div>
              );
            })}
            <div className="text-xs text-[#516B7E] dark:text-[#9AC0DC] pt-1 flex flex-wrap gap-x-4 gap-y-1">
              <span>خط عمودی: تعادل ۲۵٪</span>
              <span className="tabular-nums">مجموع: {toPersianDigits(keyDist.total)} کلید</span>
              <span className="tabular-nums font-mono">Chi-sq: {chiSquare}</span>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3 border-t lg:border-t-0 lg:border-r border-[#D5E3EE] dark:border-[#244766] pt-4 lg:pt-0 lg:pr-6">
            <div className="space-y-1.5">
              <div className="text-sm sm:text-xs font-semibold text-[#98500E] dark:text-[#FFD78B]">
                بیشترین تکرار متوالی در این فیلتر
              </div>
              {keyDist.maxStreak ? (
                <p className="text-[15px] sm:text-sm leading-7 text-[#102B42] dark:text-[#E6EDF3]">
                  در سال <strong className="tabular-nums">{toPersianDigits(keyDist.maxStreak.year)}</strong> گزینه{' '}
                  <strong className="tabular-nums">{toPersianDigits(keyDist.maxStreak.option)}</strong> دقیقاً{' '}
                  <strong className="tabular-nums text-[#98500E] dark:text-[#FFD78B]">{toPersianDigits(keyDist.maxStreak.length)} بار پشت‌سرهم</strong>{' '}
                  پاسخ درست بوده است (سوالات {toPersianDigits(keyDist.maxStreak.startQuestion)} تا{' '}
                  {toPersianDigits(keyDist.maxStreak.endQuestion)}).
                </p>
              ) : (
                <p className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">داده‌ای در این فیلتر ثبت نشده است.</p>
              )}
            </div>
            <p className="text-sm sm:text-xs leading-7 sm:leading-6 text-[#516B7E] dark:text-[#9AC0DC] pt-2 border-t border-[#EEF4F7] dark:border-[#1E3952]">
              توزیع گزینه‌ها نزدیک ۲۵٪ است؛ پس پاسخ‌های مشابه پشت‌سرهم طبیعی هستند و انتخاب شانسی یک گزینه خاص مزیتی ندارد.
            </p>
          </div>
        </div>
      </section>

      {/* Designer Mutation Patterns */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="text-lg sm:text-base font-bold text-[#102B42] dark:text-[#E6EDF3]">
              الگوهای تکرار طراحان در چند سال اخیر
            </h3>
            <p className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC] mt-1">
              قالب ثابت سؤال‌هایی که هر سال فقط با تغییر یک فرض یا عدد برمی‌گردند
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('repeats')}
              className="text-sm sm:text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:underline inline-flex items-center gap-1 whitespace-nowrap min-h-[44px]"
            >
              سؤالات عیناً تکراری
              <ArrowLeft className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('patterns')}
              className="text-sm sm:text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF] hover:underline inline-flex items-center gap-1 whitespace-nowrap min-h-[44px]"
            >
              همه درسنامه‌ها
              <ArrowLeft className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {DESIGNER_MUTATIONS.map((mut) => {
            const subj = SUBJECT_MAP[mut.subject];
            return (
              <article
                key={mut.id}
                className="kr-glass rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-sm sm:text-xs">
                    <span className={`font-semibold ${SUBJECT_TEXT_CLASS[mut.subject]}`}>
                      {subj.shortName}
                    </span>
                    <span className="text-[#516B7E] dark:text-[#9AC0DC] tabular-nums">
                      {toPersianDigits(mut.examples.length)} نمونه
                    </span>
                  </div>
                  <h4 className="text-base sm:text-sm font-bold text-[#102B42] dark:text-[#E6EDF3] leading-7">
                    <RichText text={mut.title} />
                  </h4>
                  <p className="text-base sm:text-xs leading-7 sm:leading-6 text-[#516B7E] dark:text-[#9AC0DC]">
                    <RichText text={mut.invariantCore} />
                  </p>

                  <div className="space-y-2 pt-2 border-t border-[#EEF4F7] dark:border-[#1E3952]">
                    {mut.examples.map((ex) => (
                      <div key={`${ex.year}-${ex.questionNumber}`} className="text-sm sm:text-xs leading-6 sm:leading-5 text-[#516B7E] dark:text-[#9AC0DC]">
                        <span className="font-semibold text-[#102B42] dark:text-[#E6EDF3] tabular-nums">
                          {toPersianDigits(ex.year)} (س {toPersianDigits(ex.questionNumber)}):
                        </span>{' '}
                        <RichText text={ex.twist} />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#EEF4F7] dark:border-[#1E3952] text-sm sm:text-xs leading-7 sm:leading-6 text-[#0066D6] dark:text-[#64B5FF] font-medium">
                  <RichText text={mut.goldenRule} />
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
