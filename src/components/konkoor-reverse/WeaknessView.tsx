import {useMemo, useState} from 'react';
import {AlertCircle, BookOpen, CalendarCheck, Clock, Play, RotateCcw, Trash2} from 'lucide-react';
import {SUBJECT_MAP} from '../../data/konkoor_reverse/exam_meta';
import {TOPIC_PATTERNS} from '../../data/konkoor_reverse/patterns';
import {QUESTION_BANK} from '../../data/konkoor_reverse/question_bank';
import {
  computeSubtopicMastery,
  generateWeeklyPlan,
  getMissedQuestionIds,
} from '../../lib/konkoor_reverse/adaptive_engine';
import {summarizeAttempts, toPersianDigits} from '../../lib/konkoor_reverse/scoring';
import {RichText} from './RichText';
import type {PersistedProgress, SubjectId} from '../../contracts/konkoor_reverse';

interface WeaknessViewProps {
  progress: PersistedProgress;
  examDate: string;
  daysLeft: number | null;
  onUpdateTargetDate: (date: string) => void;
  onUpdateDailyMinutes: (minutes: 15 | 30 | 60) => void;
  onResetProgress: () => void;
  onDrillSubtopic: (subject: SubjectId, subtopicId: string) => void;
  onStartAdaptive: () => void;
  onStartSprint: () => void;
  onOpenPatterns: () => void;
}

function formatPersianDateLabel(isoDate: string): string | null {
  if (!isoDate || isoDate.length < 8) return null;
  const dt = new Date(`${isoDate}T08:00:00`);
  if (Number.isNaN(dt.getTime())) return null;
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(dt);
  } catch {
    return isoDate;
  }
}

export function WeaknessView({
  progress,
  examDate,
  daysLeft,
  onUpdateTargetDate,
  onUpdateDailyMinutes,
  onResetProgress,
  onDrillSubtopic,
  onStartAdaptive,
  onStartSprint,
  onOpenPatterns,
}: WeaknessViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const summary = useMemo(() => summarizeAttempts(progress.attempts), [progress.attempts]);

  const roiLookup = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of TOPIC_PATTERNS) map[p.id] = p.roiScore;
    return map;
  }, []);

  const masteryList = useMemo(
    () => computeSubtopicMastery(QUESTION_BANK, progress.attempts, roiLookup),
    [progress.attempts, roiLookup],
  );

  const missedIds = useMemo(
    () => getMissedQuestionIds(progress.attempts),
    [progress.attempts],
  );

  const missedQuestions = useMemo(
    () => QUESTION_BANK.filter((q) => missedIds.includes(q.id)),
    [missedIds],
  );

  const effectiveDaysLeft = daysLeft ?? 60;
  const jalaliExamLabel = useMemo(() => formatPersianDateLabel(examDate), [examDate]);
  const dailyMinutes: 15 | 30 | 60 = progress.dailyStudyMinutes ?? 30;
  const topPriority = masteryList.slice(0, 3);
  const weeklyPlan = useMemo(
    () => generateWeeklyPlan(masteryList, missedQuestions.length, dailyMinutes, effectiveDaysLeft),
    [masteryList, missedQuestions.length, dailyMinutes, effectiveDaysLeft],
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-[#102B42] dark:text-[#E6EDF3] leading-8 sm:leading-9">
            تحلیل نقاط ضعف و برنامه مطالعه
          </h2>
          <p className="text-base sm:text-sm leading-7 text-[#516B7E] dark:text-[#9AC0DC]">
            تمام آمار فقط از تست‌هایی ساخته می‌شود که اینجا زده‌ای و به حساب کاربری یا دستگاه فعلی متصل است.
          </p>
        </div>

        <div className="space-y-1 shrink-0">
          <label htmlFor="target-exam-date" className="block text-sm sm:text-xs font-semibold text-[#516B7E] dark:text-[#9AC0DC]">
            تاریخ آزمون {jalaliExamLabel ? `(${jalaliExamLabel})` : '(تنظیم نشده)'}
          </label>
          <div className="flex items-center rounded-xl border border-[#C5D6E0] dark:border-[#395570] bg-white dark:bg-[#102B42] px-3 min-h-[44px]">
            <input
              id="target-exam-date"
              type="date"
              value={examDate}
              onChange={(e) => onUpdateTargetDate(e.target.value)}
              className="text-base sm:text-xs font-mono text-[#102B42] dark:text-[#E6EDF3] bg-transparent w-full focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Hairline-Divided 4-Column KPI Row */}
      <section className="kr-glass rounded-2xl bg-[#D5E3EE]/70 dark:bg-[#244766]/70 overflow-hidden grid grid-cols-2 md:grid-cols-4 gap-px">
        <div className="bg-white dark:bg-[#102B42] p-4 sm:p-5">
          <div className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">درصد کنکوری کل</div>
          <div
            className={`tabular-nums mt-1 ${
              summary.total === 0
                ? 'text-lg font-semibold text-[#516B7E] dark:text-[#9AC0DC]'
                : summary.konkoorPercent >= 40
                  ? 'text-2xl font-bold text-emerald-700 dark:text-emerald-300'
                  : summary.konkoorPercent >= 0
                    ? 'text-2xl font-bold text-[#98500E] dark:text-[#FFD78B]'
                    : 'text-2xl font-bold text-rose-700 dark:text-rose-300'
            }`}
          >
            {summary.total === 0 ? 'ثبت نشده' : `${toPersianDigits(summary.konkoorPercent)}٪`}
          </div>
          <div className="text-xs text-[#516B7E] dark:text-[#9AC0DC] mt-0.5">با احتساب نمره منفی</div>
        </div>
        <div className="bg-white dark:bg-[#102B42] p-4 sm:p-5">
          <div className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">دقت پاسخ‌های زده</div>
          <div
            className={`tabular-nums mt-1 ${
              summary.total === 0
                ? 'text-lg font-semibold text-[#516B7E] dark:text-[#9AC0DC]'
                : 'text-2xl font-bold text-[#102B42] dark:text-[#E6EDF3]'
            }`}
          >
            {summary.total === 0 ? 'ثبت نشده' : `${toPersianDigits(summary.accuracyPercent)}٪`}
          </div>
          <div className="text-xs text-[#516B7E] dark:text-[#9AC0DC] mt-0.5 tabular-nums">
            {toPersianDigits(summary.correct)} درست / {toPersianDigits(summary.wrong)} غلط
          </div>
        </div>
        <div className="bg-white dark:bg-[#102B42] p-4 sm:p-5">
          <div className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">میانگین سرعت تست</div>
          <div
            className={`tabular-nums mt-1 ${
              summary.total === 0
                ? 'text-lg font-semibold text-[#516B7E] dark:text-[#9AC0DC]'
                : 'text-2xl font-bold text-[#0066D6] dark:text-[#64B5FF]'
            }`}
          >
            {summary.total === 0 ? 'ثبت نشده' : `${toPersianDigits(summary.avgSeconds)} ثانیه`}
          </div>
          <div className="text-xs text-[#516B7E] dark:text-[#9AC0DC] mt-0.5">سقف واقعی: ۱۲۰ ثانیه</div>
        </div>
        <div className="bg-white dark:bg-[#102B42] p-4 sm:p-5">
          <div className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">روز باقی‌مانده</div>
          <div className="text-2xl font-bold tabular-nums text-[#98500E] dark:text-[#FFD78B] mt-1">
            {daysLeft !== null ? `${toPersianDigits(daysLeft)} روز` : 'تنظیم نشده'}
          </div>
          <div className="text-xs text-[#516B7E] dark:text-[#9AC0DC] mt-0.5 tabular-nums">
            {toPersianDigits(missedQuestions.length)} سؤال در صف مرور
          </div>
        </div>
      </section>

      {/* Emergency Top-3 Priority */}
      <section className="kr-glass rounded-2xl overflow-hidden">
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#D5E3EE] dark:border-[#244766]">
          <div>
            <h2 className="text-base font-bold text-[#102B42] dark:text-[#E6EDF3]">
              ۳ اولویت فوری شما
            </h2>
            <p className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC] mt-1">
              مرتب‌شده بر اساس سوددهی در کنکور و نقاطی که غلط زده‌ای یا هنوز شروع نکرده‌ای.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartAdaptive}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md bg-[#0066D6] dark:bg-[#1D67A0] px-4 min-h-[44px] sm:min-h-0 sm:py-2 text-sm sm:text-xs font-semibold text-white hover:bg-[#02458F] dark:hover:bg-[#02458F] transition-colors whitespace-nowrap"
          >
            <Play className="w-4 h-4 sm:w-3.5 sm:h-3.5 fill-current" />
            شروع تمرین اولویت‌ها
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-[#D5E3EE] dark:divide-[#244766]">
          {topPriority.map((item, idx) => {
            const subj = SUBJECT_MAP[item.subject];
            return (
              <div
                key={item.subtopicId}
                className="p-4 sm:p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm sm:text-xs font-semibold tabular-nums">
                    <span className="text-[#98500E] dark:text-[#FFD78B]">اولویت {toPersianDigits(idx + 1)}</span>
                    <span className="text-[#516B7E] dark:text-[#9AC0DC] font-medium">{subj.shortName}</span>
                  </div>
                  <div className="text-base sm:text-sm font-bold text-[#102B42] dark:text-[#E6EDF3]">{item.subtopicLabel}</div>
                  <div className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC] tabular-nums">
                    {item.attempts === 0
                      ? 'هنوز تستی نزدی'
                      : `تسلط فعلی: ${toPersianDigits(item.masteryScore)}٪ (${toPersianDigits(item.wrong)} غلط)`}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDrillSubtopic(item.subject, item.subtopicId)}
                  className="inline-flex items-center text-sm sm:text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF] hover:underline text-right min-h-[44px]"
                >
                  تمرین این مبحث ←
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Auto-Generated 7-Day Adaptive Study Plan */}
      <section className="kr-glass rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#D5E3EE] dark:border-[#244766]">
          <div>
            <h3 className="text-base font-bold text-[#102B42] dark:text-[#E6EDF3] flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-300 shrink-0" />
              برنامه ۷ روزه بر اساس وقت و نقاط ضعف
            </h3>
            <p className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC] mt-1">
              {daysLeft !== null
                ? `زمان مطالعه روزانه را انتخاب کن تا برنامه برای ${toPersianDigits(daysLeft)} روز باقی‌مانده چیده شود.`
                : 'زمان مطالعه روزانه را انتخاب کن تا برنامه ۷ روزه برای هفته پیش‌رو چیده شود.'}
            </p>
          </div>

          <div
            className="grid grid-cols-3 sm:inline-flex items-center gap-1 rounded-xl border border-[#C5D6E0] dark:border-[#395570] bg-[#F8FAFC] dark:bg-[#13314B] p-1 w-full sm:w-auto"
            role="group"
            aria-label="انتخاب زمان مطالعه روزانه"
          >
            {([15, 30, 60] as const).map((mins) => {
              const active = dailyMinutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => onUpdateDailyMinutes(mins)}
                  aria-pressed={active}
                  className={`inline-flex items-center justify-center gap-1 rounded-lg px-2.5 sm:px-3 min-h-[44px] text-sm sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#0066D6] dark:bg-[#1D67A0] text-white'
                      : 'text-[#516B7E] dark:text-[#9AC0DC] hover:bg-white dark:hover:bg-[#102B42] hover:text-[#102B42] dark:hover:text-[#E6EDF3]'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 sm:w-3 sm:h-3 shrink-0" />
                  {toPersianDigits(mins)} دقیقه
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {weeklyPlan.map((day, idx) => {
            const isToday = idx === 0;
            const handleDayAction = () => {
              if (day.actionType === 'review' || day.subtopicId === 'all') {
                if (day.actionType === 'sprint') {
                  onStartSprint();
                } else {
                  onStartAdaptive();
                }
                return;
              }
              if (day.subject !== 'all') {
                onDrillSubtopic(day.subject, day.subtopicId);
              } else {
                onStartAdaptive();
              }
            };

            return (
              <div
                key={day.dayIndex}
                className={`rounded-lg border p-4 flex flex-col justify-between gap-3 ${
                  isToday
                    ? 'border-[#0066D6] dark:border-[#64B5FF] bg-[#E5F2FF] dark:bg-[#173B59] xl:col-span-2'
                    : 'border-[#D5E3EE] dark:border-[#244766] bg-[#F8FAFC] dark:bg-[#13314B]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm sm:text-xs">
                    <span className={`font-bold ${isToday ? 'text-[#0066D6] dark:text-[#64B5FF]' : 'text-[#102B42] dark:text-[#E6EDF3]'}`}>
                      {day.title}
                    </span>
                    <span className="tabular-nums text-[#516B7E] dark:text-[#9AC0DC]">
                      {toPersianDigits(day.minutes)} دقیقه / {toPersianDigits(day.targetQuestions)} تست
                    </span>
                  </div>
                  <p className="text-sm sm:text-xs leading-7 sm:leading-6 text-[#516B7E] dark:text-[#9AC0DC]">{day.taskLabel}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleDayAction}
                    className={`inline-flex items-center justify-center gap-1.5 text-sm sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                      isToday
                        ? 'rounded-xl bg-[#0066D6] dark:bg-[#1D67A0] text-white px-4 min-h-[44px] hover:bg-[#02458F] dark:hover:bg-[#02458F]'
                        : 'text-[#0066D6] dark:text-[#64B5FF] hover:underline min-h-[44px]'
                    }`}
                  >
                    <Play className="w-3.5 h-3.5 sm:w-3 sm:h-3 fill-current" />
                    {isToday ? 'شروع جلسه امروز' : 'شروع تست'}
                  </button>
                  {day.actionType === 'learn' && (
                    <button
                      type="button"
                      onClick={onOpenPatterns}
                      className="inline-flex items-center gap-1 text-sm sm:text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:underline whitespace-nowrap min-h-[44px]"
                    >
                      <BookOpen className="w-3.5 h-3.5 sm:w-3 sm:h-3 shrink-0" />
                      یادگیری ساده
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Subtopic Mastery Matrix */}
      <section className="kr-glass rounded-2xl p-4 sm:p-6 space-y-4">
        <h3 className="text-base font-bold text-[#102B42] dark:text-[#E6EDF3]">تسلط شما به تفکیک مبحث</h3>
        <div className="space-y-3.5 sm:space-y-3">
          {masteryList.map((m) => {
            const subj = SUBJECT_MAP[m.subject];
            const barColor =
              m.attempts === 0
                ? '#94A3B8'
                : m.masteryScore >= 70
                  ? '#15803D'
                  : m.masteryScore >= 40
                    ? '#B45309'
                    : '#B91C1C';
            return (
              <div key={m.subtopicId} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between text-sm gap-2">
                  <span className="font-medium text-[#102B42] dark:text-[#E6EDF3] inline-flex items-center gap-1.5">
                    <span className="text-[#516B7E] dark:text-[#9AC0DC] shrink-0">{subj.shortName}</span>
                    <span className="text-[#CBD5E1] dark:text-[#395570] shrink-0" aria-hidden="true">·</span>
                    <span>{m.subtopicLabel}</span>
                  </span>
                  <span className="tabular-nums text-xs text-[#516B7E] dark:text-[#9AC0DC] shrink-0">
                    {m.attempts === 0
                      ? 'شروع نشده'
                      : `${toPersianDigits(m.masteryScore)}٪ تسلط (${toPersianDigits(m.attempts)} تلاش)`}
                  </span>
                </div>
                <div className="h-2.5 sm:h-2 w-full rounded-full bg-[#F2F6FA] dark:bg-[#173B59] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-colors"
                    style={{
                      width: `${m.attempts === 0 ? 3 : Math.max(8, m.masteryScore)}%`,
                      backgroundColor: barColor,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Mistake Journal */}
      <section className="kr-glass rounded-2xl overflow-hidden">
        <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#D5E3EE] dark:border-[#244766]">
          <div className="flex items-center gap-2 text-base font-bold text-[#102B42] dark:text-[#E6EDF3]">
            <AlertCircle className="w-4 h-4 text-rose-700 dark:text-rose-300 shrink-0" />
            <span>دفترچه اشتباهات</span>
            <span className="text-sm sm:text-xs font-normal text-[#516B7E] dark:text-[#9AC0DC] tabular-nums">
              ({toPersianDigits(missedQuestions.length)} سؤال)
            </span>
          </div>
          {progress.attempts.length > 0 && !confirmReset && (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-2 text-sm sm:text-xs font-medium text-[#516B7E] dark:text-[#9AC0DC] hover:text-rose-700 dark:hover:text-rose-300 transition-colors"
            >
              <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              پاک کردن سابقه
            </button>
          )}
          {confirmReset && (
            <div className="flex flex-wrap items-center gap-2 text-sm sm:text-xs">
              <span className="text-rose-700 dark:text-rose-300 font-semibold">کل سابقه پاک شود؟</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="rounded-xl bg-[#B91C1C] text-white px-3.5 min-h-[44px] font-semibold hover:bg-[#991B1B] transition-colors"
              >
                بله، پاک کن
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-[#C5D6E0] dark:border-[#395570] px-3.5 min-h-[44px] text-[#516B7E] dark:text-[#9AC0DC] hover:bg-[#F2F6FA] dark:hover:bg-[#173B59] transition-colors"
              >
                انصراف
              </button>
            </div>
          )}
        </div>

        {missedQuestions.length === 0 ? (
          <div className="p-8 text-center space-y-2.5">
            <p className="text-base sm:text-sm font-semibold text-[#102B42] dark:text-[#E6EDF3]">
              {progress.attempts.length === 0
                ? 'هنوز تستی نزدی که اشتباه‌هات ثبت شود.'
                : 'فعلاً هیچ سؤال غلطی در صف مرور نداری.'}
            </p>
            <button
              type="button"
              onClick={onStartAdaptive}
              className="inline-flex items-center gap-1.5 min-h-[44px] text-sm sm:text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF] hover:underline"
            >
              <RotateCcw className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              شروع یک دور آزمون هوشمند
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#EEF4F7] dark:divide-[#1E3952]">
            {missedQuestions.map((q) => (
              <div key={q.id} className="p-4 sm:p-5 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="text-[15px] sm:text-sm font-semibold text-[#102B42] dark:text-[#E6EDF3] leading-7 sm:leading-6">
                    <RichText text={q.prompt} />
                  </div>
                  <span className="text-xs font-medium text-[#516B7E] dark:text-[#9AC0DC] shrink-0">
                    {SUBJECT_MAP[q.subject].shortName}
                  </span>
                </div>
                <p className="text-sm sm:text-xs leading-7 sm:leading-6 text-[#7A400B] dark:text-[#FFE09E]">
                  <strong className="font-semibold text-[#98500E] dark:text-[#FFD78B]">تله:</strong>{' '}
                  <RichText text={q.trapWarning} />
                </p>
                <p className="text-sm sm:text-xs leading-7 sm:leading-6 text-emerald-900 dark:text-emerald-100">
                  <strong className="font-semibold text-emerald-700 dark:text-emerald-300">راه‌حل یک‌خطی:</strong>{' '}
                  <RichText text={q.quickSolve} />
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
