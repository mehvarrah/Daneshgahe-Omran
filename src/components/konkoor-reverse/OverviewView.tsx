import type { ComponentProps } from 'react';
import { ReverseDashboard } from './ReverseDashboard';
import { ARSHAD_1264_EXAMS } from '../../data/arshad/arshad_1264_exams';
import {useMemo, useState} from 'react';
import {ArrowLeft, ChartNoAxesCombined, ChevronDown, X, Layers, Lightbulb, ListChecks} from 'lucide-react';
import {OFFICIAL_KEYS} from '../../data/konkoor_reverse/official_keys';
import {EXAM_REGIMES, SUBJECTS, SUBJECT_MAP} from '../../data/konkoor_reverse/exam_meta';
import {DESIGNER_MUTATIONS} from '../../data/konkoor_reverse/patterns';
import {
  computeArshad12YearBankStats,
  computeOptionDistribution,
  computeSubjectShare,
  computeUniformityChiSquare,
} from '../../lib/konkoor_reverse/analytics';
import {toPersianDigits} from '../../lib/konkoor_reverse/scoring';
import {AnalyticsCharts} from './AnalyticsCharts';
import {RichText} from './RichText';
import {SUBJECT_TEXT_CLASS} from './theme_tokens';
import type {QuizMode, SubjectId, ViewTab} from '../../contracts/konkoor_reverse';

interface OverviewViewProps extends ComponentProps<typeof ReverseDashboard> {
  onLaunchQuiz: (mode: QuizMode, subject?: SubjectId | 'all', subtopicId?: string | 'all') => void;
  onNavigate: (tab: ViewTab) => void;
}

export function OverviewView({
  onLaunchQuiz, onNavigate, ...dashboard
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

  const bankStats = useMemo(() => computeArshad12YearBankStats(), []);
  const currentRegime = EXAM_REGIMES[2];
  const oldRegime = EXAM_REGIMES[0];
  const en = dashboard.lang === 'en';
  const [expanded, setExpanded] = useState<number | null>(null);
  const format = (n: number) => n.toLocaleString(en ? 'en' : 'fa-IR');
  const items = [
    [ChartNoAxesCombined, 'فراوانی مباحث و زمان پاسخ', 'Topic frequency and timing'],
    [Layers, 'تغییرات دفترچه و بودجهٔ زمان', 'Exam format and timing'],
    [ListChecks, 'توزیع گزینه‌ها در کلیدها', 'Answer key distribution'],
    [Lightbulb, 'تغییر تیپ سؤال‌ها', 'Recurring question types'],
  ] as const;
  const panels = [
      <div className="space-y-4">
        <section
          data-testid="reverse-12y-bank-stats"
          className="kr-glass rounded-2xl p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#D5E3EE] dark:border-[#244766]">
            <div>
              <h3 className="text-base sm:text-sm font-bold text-[#102B42] dark:text-[#E6EDF3]">
                آمار مستخرج از بانک ۱۲ دوره کنکور ارشد عمران ({toPersianDigits(bankStats.minYear)} تا {toPersianDigits(bankStats.maxYear)})
              </h3>
              <p className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC] mt-1">
                اعداد زیر مستقیماً از {toPersianDigits(bankStats.totalQuestions)} سؤال واقعی موجود در بانک آزمون محاسبه شده‌اند و بیانگر فراوانی تاریخی‌اند، نه تضمین قطعی طرح سؤال در آزمون آینده.
              </p>
            </div>
            <span className="text-sm sm:text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF] tabular-nums">
              {toPersianDigits(bankStats.totalQuestions)} سؤال · {toPersianDigits(bankStats.yearCount)} دوره
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {bankStats.bySubject.map((item) => {
              const subj = SUBJECT_MAP[item.subjectId];
              return (
                <div
                  key={item.subjectId}
                  className="rounded-xl bg-[#F8FAFC] dark:bg-[#13314B] border border-[#D5E3EE]/80 dark:border-[#244766] p-3 space-y-1"
                >
                  <div className={`text-xs font-bold ${SUBJECT_TEXT_CLASS[item.subjectId]}`}>
                    {subj.shortName}
                  </div>
                  <div className="text-base font-extrabold text-[#102B42] dark:text-[#E6EDF3] tabular-nums">
                    {toPersianDigits(item.count)} سؤال
                  </div>
                  <div className="text-[11px] text-[#516B7E] dark:text-[#9AC0DC] tabular-nums">
                    {toPersianDigits(item.sharePercent)}٪ · میانگین {toPersianDigits(item.avgPerYear)}/سال
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-2 pt-2 border-t border-[#EEF4F7] dark:border-[#1E3952]">
            <div className="text-xs font-bold text-[#102B42] dark:text-[#E6EDF3]">
              پرتکرارترین درس‌های بانک واقعی ۱۲ دوره (بر اساس نگاشت سؤالات استخراج‌شده)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {bankStats.topLessons.map((lesson) => {
                const subj = SUBJECT_MAP[lesson.subjectId];
                return (
                  <div
                    key={lesson.lessonId}
                    className="rounded-xl bg-white/75 dark:bg-[#102B42]/75 border border-[#D5E3EE]/80 dark:border-[#244766] px-3 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className={`text-[11px] font-semibold ${SUBJECT_TEXT_CLASS[lesson.subjectId]}`}>
                        {subj.shortName}
                      </div>
                      <div className="text-xs font-bold text-[#102B42] dark:text-[#E6EDF3] truncate">
                        {lesson.titleFa}
                      </div>
                    </div>
                    <div className="shrink-0 text-left tabular-nums">
                      <div className="text-xs font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
                        {toPersianDigits(lesson.count)} سؤال
                      </div>
                      <div className="text-[11px] text-[#516B7E] dark:text-[#9AC0DC]">
                        {toPersianDigits(lesson.yearsAppeared)} از {toPersianDigits(lesson.totalYears)} دوره
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
        <AnalyticsCharts
          onOpenPatterns={() => onNavigate('patterns')}
          onDrillTopic={(subject, subtopicId) => onLaunchQuiz('custom', subject, subtopicId)}
        />
      </div>,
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
      </section>,
      <section className="kr-glass rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#D5E3EE] dark:border-[#244766]">
          <div>
            <h2 className="text-base sm:text-sm font-bold text-[#102B42] dark:text-[#E6EDF3]">
              توزیع گزینه‌های کلید سنجش (۱۴۰۰ تا ۱۴۰۵)
            </h2>
            <p className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC] mt-1">
              کلیدهای اولیه ممکن است در بازبینی تغییر کنند.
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
                    سال {toPersianDigits(k.year)} · {ARSHAD_1264_EXAMS.find(a => a.year === k.year)?.keyStatus === 'final' ? 'نهایی' : 'اولیه'}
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
              const barWidth = pct;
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
                      style={{right: '25%'}}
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
              این توزیع پاسخ سؤال بعدی را پیش‌بینی نمی‌کند. برای انتخاب گزینه به راه‌حل سؤال تکیه کن.
            </p>
          </div>
        </div>
      </section>,
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="text-lg sm:text-base font-bold text-[#102B42] dark:text-[#E6EDF3]">
              الگوهای تکرار طراحان در چند سال اخیر
            </h3>
            <p className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC] mt-1">
              قالب‌های پرتکرار تاریخی که در بسیاری از دوره‌ها با تغییر فرض یا عدد تکرار شده‌اند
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
  ];
  return <div className="kr-overview">
    <ReverseDashboard {...dashboard}/>
    <section className="kr-insights">
      <div className="kr-pair">
        <h2>{en ? 'Exam analysis' : 'تحلیل دفترچه‌ها'}</h2>
        <span>{format(bankStats.yearCount)} {en ? 'years' : 'دوره'} · {format(bankStats.totalQuestions)} {en ? 'questions' : 'سؤال'}</span>
      </div>
      {items.map(([Icon, fa, english], i) => <button key={english} id={'kr-insight-' + i}
        type="button" className="kr-line" aria-expanded={expanded === i} aria-controls={expanded === i ? 'kr-analysis' : undefined}
        onClick={() => {
          setExpanded(expanded === i ? null : i);
          if (expanded !== i) requestAnimationFrame(() => {
            const panel = document.getElementById('kr-analysis');
            panel?.focus({preventScroll: true});
            panel?.scrollIntoView({block: 'start'});
          });
        }}>
        <Icon size={20}/>{en ? english : fa}<ChevronDown size={18}/>
      </button>)}
    </section>
    {expanded !== null && <section tabIndex={-1} id="kr-analysis" className="kr-analysis"
      aria-labelledby={'kr-insight-' + expanded}>
      <div className="kr-pair">
        <h2>{items[expanded][en ? 2 : 1]}</h2>
        <button type="button" aria-label={en ? 'Close analysis' : 'بستن تحلیل'} onClick={() => {
          document.getElementById('kr-insight-' + expanded)?.focus();
          setExpanded(null);
        }}><X size={20}/></button>
      </div>
      <div dir="rtl">{panels[expanded]}</div>
    </section>}
  </div>;
}
