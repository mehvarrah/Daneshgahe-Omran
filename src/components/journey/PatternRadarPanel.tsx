import React, { useMemo, useState } from 'react';
import { BookOpen, Check, Play, Target } from 'lucide-react';
import { ARSHAD_1264_SUBJECTS, type ArshadSubjectId } from '../../data/arshad/arshad_1264_exams';
import { toLocaleDigits } from '../../lib/journey/arshad_1264_engine';
import {
  RADAR_ARCHIVE_YEARS,
  computePatternRadar,
  pickNextPriorityTopic,
  type PatternTopicRow,
  type RadarPriorityTier,
  type RadarSortMode,
} from '../../lib/journey/practice_radar';
import type { PracticeSourceFilter, PracticeState } from '../../lib/journey/practice_studio';

interface PatternRadarPanelProps {
  fa: boolean;
  state: PracticeState;
  source: PracticeSourceFilter;
  subject: ArshadSubjectId | 'all';
  onChangeSource: (next: PracticeSourceFilter) => void;
  onChangeSubject: (next: ArshadSubjectId | 'all') => void;
  onPracticeTopic: (topic: PatternTopicRow) => void;
}

const INITIAL_VISIBLE = 24;

export const PatternRadarPanel: React.FC<PatternRadarPanelProps> = ({
  fa,
  state,
  source,
  subject,
  onChangeSource,
  onChangeSubject,
  onPracticeTopic,
}) => {
  const t = (a: string, b: string) => (fa ? a : b);
  const num = (v: number | string) => toLocaleDigits(v, fa);

  const [sortBy, setSortBy] = useState<RadarSortMode>('frequency');
  const [tierFilter, setTierFilter] = useState<RadarPriorityTier | 'all'>('all');
  const [showAll, setShowAll] = useState(false);

  const { summary, rows } = useMemo(
    () =>
      computePatternRadar(state, {
        source,
        subjectId: subject,
        sortBy,
        tierFilter,
      }),
    [state, source, subject, sortBy, tierFilter]
  );

  const nextTopic = useMemo(() => pickNextPriorityTopic(rows), [rows]);
  const visibleRows = showAll ? rows : rows.slice(0, INITIAL_VISIBLE);
  const remainingCount = Math.max(0, rows.length - visibleRows.length);

  const highPct =
    summary.highPriorityCards > 0
      ? Math.round((summary.highPriorityMastered / summary.highPriorityCards) * 100)
      : 0;

  return (
    <div className="space-y-6" data-testid="pattern-radar-panel">
      {/* Real 80/20 Coverage Summary */}
      <section className="rounded-3xl border border-[#D5E3EE] bg-white p-6 shadow-sm dark:border-[#244766] dark:bg-[#102B42] sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold text-[#0066D6] dark:text-[#64B5FF]">
              {t('نقشه اولویت ۸۰/۲۰ · بر اساس تکرار واقعی سؤالات', '80/20 priority map · Based on actual recurrence')}
            </p>
            <h1 className="mt-1.5 text-2xl font-extrabold text-[#102B42] dark:text-[#F1F6FB] sm:text-3xl">
              {t('رادار مباحث پرتکرار', 'Recurring Pattern Radar')}
            </h1>
            <p className="mt-2 text-sm leading-7 text-[#47647A] dark:text-[#A4C6E0] sm:text-[15px]">
              {t(
                'به‌جای خواندن همه فصل‌ها از اول تا آخر، اول مباحثی را سبز کن که بیشترین تکرار را در تمرین‌های کلیدی و دوره‌های رسمی ۱۴۰۰ تا ۱۴۰۵ دارند.',
                'Instead of reading every chapter end to end, master the high-recurrence topics that appear most often across key drills and 1400–1405 exams.'
              )}
            </p>
          </div>

          {nextTopic && (
            <button
              type="button"
              onClick={() => onPracticeTopic(nextTopic)}
              data-testid="radar-start-priority"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0066D6] px-6 py-2.5 text-sm font-extrabold text-white transition-colors hover:bg-[#0055B3] whitespace-nowrap shrink-0"
            >
              <Play size={16} fill="currentColor" />
              <span>{t('شروع از مبحث اولویت‌دار', 'Practice top priority')}</span>
            </button>
          )}
        </div>

        {/* Clean 4-column summary strip */}
        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#E5EFF6] pt-5 sm:grid-cols-4 dark:border-[#244766]">
          <div>
            <span className="block text-xs font-semibold text-[#516B7E] dark:text-[#9AC0DC]">
              {t('مباحث اولویت اول', 'High-priority topics')}
            </span>
            <strong className="mt-1 block text-2xl font-extrabold tabular-nums text-[#0066D6] dark:text-[#64B5FF]">
              {num(summary.highPriorityCount)}
            </strong>
            <span className="text-xs text-[#516B7E] tabular-nums dark:text-[#9AC0DC]">
              {t(`از ${num(summary.totalTopics)} مبحث`, `of ${summary.totalTopics} topics`)}
            </span>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#516B7E] dark:text-[#9AC0DC]">
              {t('سهم از کل کارت‌ها', 'Share of pool')}
            </span>
            <strong className="mt-1 block text-2xl font-extrabold tabular-nums text-[#102B42] dark:text-[#F1F6FB]">
              {num(summary.highPriorityShare)}٪
            </strong>
            <span className="text-xs text-[#516B7E] tabular-nums dark:text-[#9AC0DC]">
              {t(`${num(summary.highPriorityCards)} از ${num(summary.totalCards)} کارت`, `${summary.highPriorityCards} of ${summary.totalCards} cards`)}
            </span>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#516B7E] dark:text-[#9AC0DC]">
              {t('تسلط روی اولویت اول', 'Priority mastery')}
            </span>
            <strong className="mt-1 block text-2xl font-extrabold tabular-nums text-[#059669] dark:text-[#34D399]">
              {num(highPct)}٪
            </strong>
            <span className="text-xs text-[#516B7E] tabular-nums dark:text-[#9AC0DC]">
              {t(`${num(summary.highPriorityMastered)} کارت سبز شده`, `${summary.highPriorityMastered} mastered`)}
            </span>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#516B7E] dark:text-[#9AC0DC]">
              {t('مباحث کامل‌شده', 'Completed topics')}
            </span>
            <strong className="mt-1 block text-2xl font-extrabold tabular-nums text-[#102B42] dark:text-[#F1F6FB]">
              {num(summary.completedTopics)}
            </strong>
            <span className="text-xs text-[#516B7E] tabular-nums dark:text-[#9AC0DC]">
              {t(`${num(summary.highPriorityCompletedTopics)} از اولویت اول`, `${summary.highPriorityCompletedTopics} high-priority`)}
            </span>
          </div>
        </div>
      </section>

      {/* Filter & Sort Controls */}
      <section className="rounded-3xl border border-[#D5E3EE] bg-white p-5 dark:border-[#244766] dark:bg-[#102B42]">
        <div className="flex flex-col gap-3 border-b border-[#E5EFF6] pb-4 dark:border-[#244766]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Source Filter */}
            <div
              className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#F2F6FA] p-1 dark:bg-[#0E2438]"
              role="group"
              aria-label={t('منبع مباحث', 'Topic source')}
            >
              {([
                ['all', t('همه', 'All')],
                ['university', t('دانشگاهی', 'University')],
                ['archive', t('آرشیو ۱۴۰۰–۱۴۰۵', '1400–1405')],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={source === id}
                  onClick={() => onChangeSource(id)}
                  className={`min-h-[38px] rounded-lg px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    source === id
                      ? 'bg-white text-[#0066D6] shadow-sm dark:bg-[#173B59] dark:text-[#9ACFFF]'
                      : 'text-[#47647A] hover:text-[#102B42] dark:text-[#A4C6E0] dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Sort Selector */}
            <div
              className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#F2F6FA] p-1 dark:bg-[#0E2438]"
              role="group"
              aria-label={t('مرتب‌سازی رادار', 'Sort radar')}
            >
              {([
                ['frequency', t('پرتکرارترین', 'Most frequent')],
                ['weakest', t('نیازمند ترمیم', 'Needs repair')],
                ['progress', t('کمترین تسلط', 'Lowest mastery')],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={sortBy === id}
                  onClick={() => setSortBy(id)}
                  className={`min-h-[38px] rounded-lg px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    sortBy === id
                      ? 'bg-white text-[#0066D6] shadow-sm dark:bg-[#173B59] dark:text-[#9ACFFF]'
                      : 'text-[#47647A] hover:text-[#102B42] dark:text-[#A4C6E0] dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Subject + Tier Filter Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t('فیلتر درس', 'Filter subject')}>
              <button
                type="button"
                aria-pressed={subject === 'all'}
                onClick={() => onChangeSubject('all')}
                className={`min-h-[36px] rounded-lg border px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  subject === 'all'
                    ? 'border-[#0066D6] bg-[#E5F2FF] text-[#0066D6] dark:border-[#64B5FF] dark:bg-[#173B59] dark:text-[#9ACFFF]'
                    : 'border-[#E5EFF6] bg-[#FAFCFE] text-[#47647A] hover:border-[#0066D6]/60 dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#A4C6E0]'
                }`}
              >
                {t('همه دروس', 'All subjects')}
              </button>
              {ARSHAD_1264_SUBJECTS.map((meta) => (
                <button
                  key={meta.id}
                  type="button"
                  aria-pressed={subject === meta.id}
                  onClick={() => onChangeSubject(subject === meta.id ? 'all' : meta.id)}
                  className={`min-h-[36px] rounded-lg border px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    subject === meta.id
                      ? 'border-[#0066D6] bg-[#E5F2FF] text-[#0066D6] dark:border-[#64B5FF] dark:bg-[#173B59] dark:text-[#9ACFFF]'
                      : 'border-[#E5EFF6] bg-[#FAFCFE] text-[#47647A] hover:border-[#0066D6]/60 dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#A4C6E0]'
                  }`}
                >
                  {fa ? meta.shortFa : meta.shortEn}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-1 rounded-xl bg-[#F2F6FA] p-1 dark:bg-[#0E2438]">
              {([
                ['all', t('همه اولویت‌ها', 'All tiers')],
                ['high', t('اولویت اول', 'Priority')],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={tierFilter === id}
                  onClick={() => setTierFilter(id)}
                  className={`min-h-[34px] rounded-lg px-2.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    tierFilter === id
                      ? 'bg-white text-[#0066D6] shadow-sm dark:bg-[#173B59] dark:text-[#9ACFFF]'
                      : 'text-[#47647A] hover:text-[#102B42] dark:text-[#A4C6E0]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Checklist Rows */}
        {visibleRows.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#516B7E] dark:text-[#9AC0DC]">
            <Target className="mx-auto mb-2 h-6 w-6 opacity-60" aria-hidden="true" />
            <p>{t('مبحثی با این فیلتر پیدا نشد.', 'No topics match these filters.')}</p>
          </div>
        ) : (
          <ul className="divide-y divide-[#E5EFF6] dark:divide-[#1E3A54]">
            {visibleRows.map((row) => {
              const subjMeta = ARSHAD_1264_SUBJECTS.find((s) => s.id === row.subjectId);
              const alertCount = row.mistakes + row.slow;
              const tierText =
                row.source === 'university'
                  ? t('پایه دانشگاهی', 'University core')
                  : row.priorityTier === 'high'
                    ? t('اولویت اول', 'High yield')
                    : row.priorityTier === 'medium'
                      ? t('اولویت دوم', 'Medium yield')
                      : t('تکمیلی', 'Occasional');

              return (
                <li
                  key={row.key}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                  data-testid={`radar-row-${row.key}`}
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span
                        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                          row.completed
                            ? 'border-[#059669] bg-[#059669] text-white dark:border-[#34D399] dark:bg-[#0D382B] dark:text-[#34D399]'
                            : 'border-[#CBD5E1] text-transparent dark:border-[#355A7A]'
                        }`}
                        aria-hidden="true"
                      >
                        <Check size={12} strokeWidth={3} />
                      </span>
                      <strong className="text-[15px] font-extrabold text-[#102B42] dark:text-[#F1F6FB]">
                        {fa ? row.titleFa : row.titleEn}
                      </strong>
                    </div>

                    {/* Quiet unboxed metadata line */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-[#516B7E] tabular-nums dark:text-[#9AC0DC]">
                      <span>{fa ? subjMeta?.shortFa : subjMeta?.shortEn}</span>
                      <span aria-hidden="true">·</span>
                      <span>{tierText}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {t(
                          `${num(row.total)} کارت (${num(row.sharePercent)}٪)`,
                          `${row.total} cards (${row.sharePercent}%)`
                        )}
                      </span>
                      {row.source === 'archive' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            {t(`${num(row.yearCount)} از ۶ دوره`, `${row.yearCount}/6 years`)}
                          </span>
                        </>
                      )}
                      {alertCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-bold text-[#B45309] dark:text-[#FCD34D]">
                            {t(`${num(alertCount)} نیازمند مرور`, `${alertCount} to review`)}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Progress bar + 6-year recurrence bars */}
                    <div className="flex flex-wrap items-center gap-4 pt-0.5">
                      <div className="flex min-w-[140px] flex-1 max-w-[260px] items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E5EFF6] dark:bg-[#1C3A56]">
                          <div
                            className={`h-full rounded-full ${
                              row.completed
                                ? 'bg-[#059669] dark:bg-[#34D399]'
                                : 'bg-[#0066D6] dark:bg-[#64B5FF]'
                            }`}
                            style={{ width: `${row.masteryPercent}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-bold text-[#516B7E] tabular-nums whitespace-nowrap dark:text-[#9AC0DC]">
                          {num(row.mastered)}/{num(row.total)}
                        </span>
                      </div>

                      {row.source === 'archive' && (
                        <div
                          className="inline-flex items-center gap-1"
                          aria-label={t(
                            `حضور در سال‌های: ${row.yearsPresent.map((y) => num(y)).join('، ')}`,
                            `Years present: ${row.yearsPresent.join(', ')}`
                          )}
                        >
                          {RADAR_ARCHIVE_YEARS.map((yr) => {
                            const hit = row.yearsPresent.includes(yr);
                            return (
                              <span
                                key={yr}
                                title={`${num(yr)}: ${hit ? t('دارد', 'present') : t('ندارد', 'absent')}`}
                                className={`inline-block h-2.5 w-3.5 rounded-[3px] ${
                                  hit
                                    ? 'bg-[#0066D6] dark:bg-[#64B5FF]'
                                    : 'bg-[#E5EFF6] dark:bg-[#1B3752]'
                                }`}
                              />
                            );
                          })}
                          <span className="ms-1 text-[11px] font-semibold text-[#516B7E] tabular-nums dark:text-[#9AC0DC]">
                            {t('۱۴۰۰–۰۵', '1400–05')}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={row.lessonUrl}
                      title={fa ? row.lessonLabelFa : row.lessonLabelEn}
                      aria-label={fa ? row.lessonLabelFa : row.lessonLabelEn}
                      className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] text-[#47647A] transition-colors hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#A4C6E0] dark:hover:border-[#64B5FF] dark:hover:text-[#64B5FF]"
                    >
                      <BookOpen size={16} />
                    </a>
                    <button
                      type="button"
                      onClick={() => onPracticeTopic(row)}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#E5F2FF] px-4 text-xs font-extrabold text-[#0066D6] transition-colors hover:bg-[#CCE5FF] dark:bg-[#173B59] dark:text-[#9ACFFF] dark:hover:bg-[#1F4E75] whitespace-nowrap shrink-0"
                    >
                      <Play size={13} fill="currentColor" />
                      <span>{t('تمرین این مبحث', 'Practice topic')}</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {remainingCount > 0 && (
          <div className="mt-4 border-t border-[#E5EFF6] pt-4 text-center dark:border-[#244766]">
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3]"
            >
              {t(
                `نمایش همه (${num(remainingCount)} مبحث دیگر)`,
                `Show all (${remainingCount} more topics)`
              )}
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
