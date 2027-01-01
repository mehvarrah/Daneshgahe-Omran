import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Compass,
  Target,
  TrendingUp,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  buildAcademicBalanceSlices,
  buildExamTrendSeries,
  buildFacultyMasterySummary,
  buildStudentActivity14d,
  type ExamAttemptInput,
  type FacultyMasteryInput,
} from '../../lib/dashboard/dashboard_analytics';
import type { StudyDeskPreferences } from '../../platform/preferences/study_preferences';
import { computeTransparentProgress, type LibraryItemDto } from '../../platform/storage/account_api';

export interface StudyDeskAnalyticsPanelProps {
  langMode: LangMode;
  isSepia: boolean;
  surfaceCardClass: string;
  mutedTextClass: string;
  isSignedIn: boolean;
  facultyRows: ReadonlyArray<FacultyMasteryInput>;
  exams: ExamAttemptInput[];
  libraryItems: ReadonlyArray<LibraryItemDto>;
  recentStudyDates: ReadonlyArray<string>;
  totalCompletedLessons: number;
  totalCatalogLessons: number;
  bookmarksCount: number;
  notesCount: number;
  projectsCount: number;
  studyPrefs: StudyDeskPreferences;
  onOpenFaculties: (facId?: string | null) => void;
  onOpenReview: () => void;
  onOpenSettings: () => void;
}

export const StudyDeskAnalyticsPanel: React.FC<StudyDeskAnalyticsPanelProps> = ({
  langMode,
  isSepia,
  surfaceCardClass,
  mutedTextClass,
  isSignedIn,
  facultyRows,
  exams,
  libraryItems,
  recentStudyDates,
  totalCompletedLessons,
  totalCatalogLessons,
  bookmarksCount,
  notesCount,
  projectsCount,
  studyPrefs,
  onOpenFaculties,
  onOpenReview,
  onOpenSettings,
}) => {
  const isFa = langMode !== 'en';
  const locale = isFa ? 'fa-IR' : 'en-US';
  const fmtNum = (n: number) => n.toLocaleString(locale);

  const progress = computeTransparentProgress(totalCompletedLessons, totalCatalogLessons);
  const [hoveredDayIdx, setHoveredDayIdx] = useState<number | null>(null);
  const [hoveredExamIdx, setHoveredExamIdx] = useState<number | null>(null);

  const activity14d = useMemo(() => {
    const examDates = exams.map((a) => a.attemptedAt);
    const libraryDates = libraryItems.map((i) => i.updatedAt);
    return buildStudentActivity14d({
      examDates,
      libraryDates,
      lessonDates: recentStudyDates,
      days: 14,
    });
  }, [exams, libraryItems, recentStudyDates]);

  const examTrend = useMemo(() => buildExamTrendSeries(exams), [exams]);

  const facultySummary = useMemo(
    () => buildFacultyMasterySummary(facultyRows),
    [facultyRows]
  );

  const balance = useMemo(
    () =>
      buildAcademicBalanceSlices({
        lessons: totalCompletedLessons,
        exams: examTrend.totalAttempts,
        bookmarks: bookmarksCount,
        notes: notesCount,
        projects: projectsCount,
      }),
    [totalCompletedLessons, examTrend.totalAttempts, bookmarksCount, notesCount, projectsCount]
  );

  const total14dActions = useMemo(
    () => activity14d.reduce((acc, d) => acc + d.total, 0),
    [activity14d]
  );
  const activeDays14d = useMemo(
    () => activity14d.filter((d) => d.total > 0).length,
    [activity14d]
  );
  const maxDailyTotal = useMemo(
    () => Math.max(1, ...activity14d.map((d) => d.total)),
    [activity14d]
  );

  const inspectedDay =
    hoveredDayIdx !== null
      ? activity14d[hoveredDayIdx]
      : activity14d[activity14d.length - 1];

  const inspectedExam =
    hoveredExamIdx !== null && examTrend.points[hoveredExamIdx]
      ? examTrend.points[hoveredExamIdx]
      : examTrend.points[examTrend.points.length - 1] ?? null;

  const gridLineColor = isSepia
    ? 'rgba(102, 84, 62, 0.18)'
    : 'currentColor';

  // Donut geometry
  const donutRadius = 54;
  const donutCircumference = 2 * Math.PI * donutRadius;
  let donutOffsetAccumulator = 0;

  return (
    <div data-testid="study-desk-analytics-panel" className="desk-analytics space-y-6">
      {/* Top 4-Cell Executive Analytics Strip */}
      <div
        className={`rounded-2xl border grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x rtl:lg:divide-x-reverse divide-current/10 ${surfaceCardClass}`}
      >
        <div className="p-4 sm:p-5 space-y-1">
          <div className={`text-xs flex items-center gap-1.5 ${mutedTextClass}`}>
            <Award className="w-3.5 h-3.5 text-[#0066D6] dark:text-[#7CC4FF]" />
            <span>{isFa ? 'پوشش کل سرفصل دانشگاه' : 'University curriculum mastery'}</span>
          </div>
          <div className="text-2xl font-extrabold tabular-nums">
            {fmtNum(progress.percent)}
            {isFa ? '٪' : '%'}
          </div>
          <div className={`text-xs tabular-nums ${mutedTextClass}`}>
            {isFa
              ? `${fmtNum(progress.completed)} از ${fmtNum(progress.total)} درس · ${fmtNum(facultySummary.startedCount)} دانشکدهٔ فعال`
              : `${fmtNum(progress.completed)} / ${fmtNum(progress.total)} lessons · ${fmtNum(facultySummary.startedCount)} started`}
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-1">
          <div className={`text-xs flex items-center gap-1.5 ${mutedTextClass}`}>
            <TrendingUp className="w-3.5 h-3.5 text-[#00977D]" />
            <span>{isFa ? 'میانگین نمرات آزمون' : 'Average exam score'}</span>
          </div>
          <div className="text-2xl font-extrabold tabular-nums">
            {examTrend.totalAttempts > 0
              ? `${fmtNum(examTrend.averagePct)}${isFa ? '٪' : '%'}`
              : '—'}
          </div>
          <div className={`text-xs tabular-nums ${mutedTextClass}`}>
            {examTrend.totalAttempts > 0
              ? isFa
                ? `بهترین: ${fmtNum(examTrend.bestPct)}٪ · قبولی: ${fmtNum(examTrend.passRatePct)}٪`
                : `Best: ${fmtNum(examTrend.bestPct)}% · Pass rate: ${fmtNum(examTrend.passRatePct)}%`
              : isFa
                ? 'هنوز آزمونی ثبت نشده است'
                : 'No exam attempts yet'}
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-1">
          <div className={`text-xs flex items-center gap-1.5 ${mutedTextClass}`}>
            <Activity className="w-3.5 h-3.5 text-[#D96512]" />
            <span>{isFa ? 'فعالیت ۱۴ روز اخیر' : 'Last 14 days activity'}</span>
          </div>
          <div className="text-2xl font-extrabold tabular-nums">
            {fmtNum(total14dActions)}
          </div>
          <div className={`text-xs tabular-nums ${mutedTextClass}`}>
            {isFa
              ? `${fmtNum(activeDays14d)} روز فعال از ۱۴ روز گذشته`
              : `${fmtNum(activeDays14d)} active day(s) of 14`}
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          className="p-4 sm:p-5 space-y-1 text-start hover:bg-current/4 transition-colors cursor-pointer"
        >
          <div className={`text-xs flex items-center gap-1.5 ${mutedTextClass}`}>
            <Target className="w-3.5 h-3.5 text-[#7243D4]" />
            <span>{isFa ? 'برنامهٔ تمرکز روزانه' : 'Daily focus target'}</span>
          </div>
          <div className="text-2xl font-extrabold tabular-nums">
            {fmtNum(studyPrefs.dailyStudyMinutesGoal)}{' '}
            <span className="text-sm font-bold">{isFa ? 'دقیقه' : 'min'}</span>
          </div>
          <div className={`text-xs tabular-nums ${mutedTextClass}`}>
            {isFa
              ? `پومودورو ${fmtNum(studyPrefs.focusSessionMinutes)}/${fmtNum(studyPrefs.breakSessionMinutes)} · سقف مرور ${fmtNum(studyPrefs.dailyReviewTarget)}`
              : `Focus ${fmtNum(studyPrefs.focusSessionMinutes)}/${fmtNum(studyPrefs.breakSessionMinutes)} · Review cap ${fmtNum(studyPrefs.dailyReviewTarget)}`}
          </div>
        </button>
      </div>

      {/* Row 1: 14-Day Activity Stacked Bar Chart (8 cols) + Academic Balance Donut (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section
          aria-labelledby="analytics-activity-heading"
          className={`lg:col-span-8 rounded-2xl border p-5 flex flex-col justify-between gap-4 ${surfaceCardClass}`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="analytics-activity-heading" className="text-base font-extrabold">
                {isFa ? 'نمودار روند فعالیت ۱۴ روز اخیر' : '14-Day Learning Activity Trend'}
              </h2>
              <p className={`text-xs text-start mt-0.5 ${mutedTextClass}`}>
                {isFa
                  ? 'ترکیب آزمون‌ها، یادداشت و نشانک‌های کتابخانه و مطالعهٔ اخیر بر اساس تاریخ واقعی ثبت'
                  : 'Real recorded exams, library saves, and recent lesson activity by calendar day'}
              </p>
            </div>
            {total14dActions > 0 && inspectedDay && (
              <div className={`text-xs tabular-nums text-end ${mutedTextClass}`}>
                <div className="font-bold text-current">
                  {isFa ? inspectedDay.labelFa : inspectedDay.labelEn}
                </div>
                <div>
                  {isFa
                    ? `${fmtNum(inspectedDay.total)} رویداد (${fmtNum(inspectedDay.exams)} آزمون · ${fmtNum(inspectedDay.library)} کتابخانه · ${fmtNum(inspectedDay.lessons)} درس)`
                    : `${fmtNum(inspectedDay.total)} events (${fmtNum(inspectedDay.exams)} exams · ${fmtNum(inspectedDay.library)} library · ${fmtNum(inspectedDay.lessons)} lessons)`}
                </div>
              </div>
            )}
          </div>

          {total14dActions === 0 ? (
            <div className="py-10 text-center space-y-3 border-t border-current/10">
              <BarChart3 className={`w-8 h-8 mx-auto opacity-45 ${mutedTextClass}`} />
              <p className={`text-sm max-w-md mx-auto ${mutedTextClass}`}>
                {isSignedIn
                  ? isFa
                    ? 'در ۱۴ روز گذشته هنوز فعالیت زمان‌دار ثبت نشده است. با مطالعهٔ اولین درس یا ثبت آزمون، نمودار روزانه به‌صورت زنده پر می‌شود.'
                    : 'No timestamped activity recorded in the last 14 days yet. Complete a lesson or take a quiz to populate your live daily chart.'
                  : isFa
                    ? 'در حالت مهمان، تاریخچهٔ زمانی فعالیت‌ها محدود است. برای نمودار کامل ۱۴ روزه وارد حساب شوید یا یک درس را شروع کنید.'
                    : 'In guest mode, timestamped history is limited. Sign in or start studying to build your 14-day timeline.'}
              </p>
              <button
                type="button"
                onClick={() => onOpenFaculties(null)}
                className="min-h-[42px] px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{isFa ? 'شروع مطالعه در دانشکده‌ها' : 'Explore faculties'}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="w-full overflow-x-auto">
                <svg
                  viewBox="0 0 640 210"
                  role="group"
                  aria-label={isFa ? 'نمودار ستونی فعالیت ۱۴ روز اخیر' : '14-day activity bar chart'}
                  className="w-full min-w-[420px] h-52"
                >
                  {/* Horizontal gridlines */}
                  {[0, 0.5, 1].map((ratio) => {
                    const y = 172 - ratio * 140;
                    const val = Math.round(maxDailyTotal * ratio);
                    return (
                      <g key={ratio}>
                        <line
                          x1="36"
                          y1={y}
                          x2="626"
                          y2={y}
                          stroke={gridLineColor}
                          strokeOpacity={isSepia ? 0.5 : 0.12}
                          strokeDasharray={ratio === 0 ? undefined : '3 4'}
                        />
                        <text
                          x="28"
                          y={y + 4}
                          textAnchor="end"
                          fontSize="10"
                          fill="currentColor"
                          opacity="0.55"
                        >
                          {fmtNum(val)}
                        </text>
                      </g>
                    );
                  })}

                  {activity14d.map((day, idx) => {
                    const slotW = (626 - 44) / activity14d.length;
                    const barW = Math.max(12, Math.min(26, slotW - 10));
                    const x = 44 + idx * slotW + (slotW - barW) / 2;
                    const scale = 140 / maxDailyTotal;
                    const hLessons = day.lessons * scale;
                    const hLibrary = day.library * scale;
                    const hExams = day.exams * scale;
                    const yExams = 172 - hExams;
                    const yLibrary = yExams - hLibrary;
                    const yLessons = yLibrary - hLessons;
                    const isHovered = hoveredDayIdx === idx;

                    return (
                      <g
                        key={day.day}
                        tabIndex={0}
                        role="img"
                        aria-label={(isFa ? day.labelFa : day.labelEn) + ' · ' + fmtNum(day.total)}
                        onFocus={() => setHoveredDayIdx(idx)}
                        onBlur={() => setHoveredDayIdx(null)}
                        onClick={() => setHoveredDayIdx(idx)}
                        onMouseEnter={() => setHoveredDayIdx(idx)}
                        onMouseLeave={() => setHoveredDayIdx(null)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={44 + idx * slotW}
                          y={24}
                          width={slotW}
                          height={152}
                          fill="currentColor"
                          fillOpacity={isHovered ? 0.05 : 0}
                          rx="4"
                        />
                        {day.total === 0 ? (
                          <rect
                            x={x}
                            y={169}
                            width={barW}
                            height={3}
                            rx="1.5"
                            fill="currentColor"
                            fillOpacity="0.16"
                          />
                        ) : (
                          <>
                            {day.exams > 0 && (
                              <rect
                                x={x}
                                y={yExams}
                                width={barW}
                                height={Math.max(3, hExams)}
                                rx="2"
                                fill="#00977D"
                              />
                            )}
                            {day.library > 0 && (
                              <rect
                                x={x}
                                y={yLibrary}
                                width={barW}
                                height={Math.max(3, hLibrary)}
                                rx="2"
                                fill="#D96512"
                              />
                            )}
                            {day.lessons > 0 && (
                              <rect
                                x={x}
                                y={yLessons}
                                width={barW}
                                height={Math.max(3, hLessons)}
                                rx="2"
                                fill="#0066D6"
                              />
                            )}
                          </>
                        )}
                        {(idx % 2 === 0 || idx === activity14d.length - 1) && (
                          <text
                            x={x + barW / 2}
                            y="194"
                            textAnchor="middle"
                            fontSize="9.5"
                            fill="currentColor"
                            opacity={isHovered ? 0.95 : 0.6}
                          >
                            {isFa ? day.labelFa : day.labelEn}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Legend */}
              <div className={`flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs ${mutedTextClass}`}>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#0066D6]" aria-hidden="true" />
                  <span>{isFa ? 'درس‌ها' : 'Lessons'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#00977D]" aria-hidden="true" />
                  <span>{isFa ? 'آزمون‌ها' : 'Exams'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#D96512]" aria-hidden="true" />
                  <span>{isFa ? 'نشانک و یادداشت' : 'Bookmarks & notes'}</span>
                </span>
              </div>
            </div>
          )}
        </section>

        {/* Academic Balance Ring Chart */}
        <section
          aria-labelledby="analytics-balance-heading"
          className={`lg:col-span-4 rounded-2xl border p-5 flex flex-col justify-between gap-4 ${surfaceCardClass}`}
        >
          <div>
            <h2 id="analytics-balance-heading" className="text-base font-extrabold">
              {isFa ? 'توزیع دارایی‌های علمی' : 'Academic Portfolio Mix'}
            </h2>
            <p className={`text-xs text-start mt-0.5 ${mutedTextClass}`}>
              {isFa ? 'ترکیب کل موارد ثبت‌شده در پروندهٔ شما' : 'Composition of your recorded study assets'}
            </p>
          </div>

          <div className="flex items-center justify-center py-2">
            <svg
              viewBox="0 0 150 150"
              role="img"
              aria-label={isFa ? 'نمودار دایره‌ای ترکیب مطالعه' : 'Academic mix donut chart'}
              className="w-36 h-36"
            >
              <circle
                cx="75"
                cy="75"
                r={donutRadius}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.1"
                strokeWidth="16"
              />
              {balance.total > 0 &&
                balance.slices.map((slice) => {
                  if (slice.value <= 0) return null;
                  const frac = slice.value / balance.total;
                  const dashLen = frac * donutCircumference;
                  const dashOffset = -donutOffsetAccumulator;
                  donutOffsetAccumulator += dashLen;
                  return (
                    <circle
                      key={slice.key}
                      cx="75"
                      cy="75"
                      r={donutRadius}
                      fill="none"
                      stroke={slice.color}
                      strokeWidth="16"
                      strokeDasharray={`${dashLen} ${donutCircumference}`}
                      strokeDashoffset={dashOffset}
                      transform="rotate(-90 75 75)"
                    />
                  );
                })}
              <text
                x="75"
                y="72"
                textAnchor="middle"
                fontSize="20"
                fontWeight="800"
                fill="currentColor"
              >
                {fmtNum(balance.total)}
              </text>
              <text
                x="75"
                y="90"
                textAnchor="middle"
                fontSize="10"
                fill="currentColor"
                opacity="0.62"
              >
                {isFa ? 'کل رکوردها' : 'Total items'}
              </text>
            </svg>
          </div>

          <div className="divide-y divide-current/8">
            {balance.slices.map((slice) => (
              <div
                key={slice.key}
                className="py-1.5 flex items-center justify-between gap-2 text-xs tabular-nums"
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: slice.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{isFa ? slice.labelFa : slice.labelEn}</span>
                </span>
                <span className="font-bold shrink-0">
                  {fmtNum(slice.value)}{' '}
                  <span className={`font-normal ${mutedTextClass}`}>
                    ({fmtNum(slice.sharePct)}
                    {isFa ? '٪' : '%'})
                  </span>
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Row 2: Exam Score Performance Trend (5 cols) + All-Faculties Comparative Mastery (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section
          aria-labelledby="analytics-exams-heading"
          className={`lg:col-span-5 rounded-2xl border p-5 space-y-4 ${surfaceCardClass}`}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 id="analytics-exams-heading" className="text-base font-extrabold">
                {isFa ? 'نمودار روند نمرات آزمون‌ها' : 'Exam Score Trend'}
              </h2>
              <p className={`text-xs text-start mt-0.5 ${mutedTextClass}`}>
                {isFa ? 'خط چین ۶۰٪ معیار تسلط پایه است' : 'Dashed 60% line marks baseline pass threshold'}
              </p>
            </div>
            {inspectedExam && (
              <div className="text-end text-xs tabular-nums">
                <div className="font-extrabold text-[#0066D6] dark:text-[#7CC4FF]">
                  {fmtNum(inspectedExam.scorePct)}
                  {isFa ? '٪' : '%'}
                </div>
                <div className={mutedTextClass}>
                  {fmtNum(inspectedExam.score)}/{fmtNum(inspectedExam.total)} ·{' '}
                  {isFa ? inspectedExam.labelFa : inspectedExam.labelEn}
                </div>
              </div>
            )}
          </div>

          {examTrend.points.length === 0 ? (
            <div className="py-8 text-center space-y-3 border-t border-current/10">
              <ClipboardCheck className={`w-8 h-8 mx-auto opacity-45 ${mutedTextClass}`} />
              <p className={`text-xs leading-relaxed ${mutedTextClass}`}>
                {isFa
                  ? 'پس از شرکت در اولین خودآزمایی یا آزمون جامع، منحنی رشد نمره و درصد قبولی شما همین‌جا رسم می‌شود.'
                  : 'Complete your first self-check or practice exam to unlock your live score curve.'}
              </p>
              <button
                type="button"
                onClick={onOpenReview}
                className="min-h-[40px] px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                {isFa ? 'ورود به مرور و آزمون‌ها' : 'Go to Review & Exams'}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <svg
                viewBox="0 0 420 200"
                role="img"
                aria-label={isFa ? 'نمودار خطی نمرات آزمون' : 'Exam score trend line chart'}
                className="w-full h-48"
              >
                {/* Y-axis reference lines: 0, 60 (pass), 100 */}
                {[
                  { pct: 0, dashed: false },
                  { pct: 60, dashed: true },
                  { pct: 100, dashed: true },
                ].map(({ pct, dashed }) => {
                  const y = 166 - (pct / 100) * 140;
                  return (
                    <g key={pct}>
                      <line
                        x1="36"
                        y1={y}
                        x2="404"
                        y2={y}
                        stroke={pct === 60 ? '#00977D' : 'currentColor'}
                        strokeOpacity={pct === 60 ? 0.55 : 0.14}
                        strokeDasharray={dashed ? '4 4' : undefined}
                      />
                      <text
                        x="30"
                        y={y + 3.5}
                        textAnchor="end"
                        fontSize="9.5"
                        fill={pct === 60 ? '#00977D' : 'currentColor'}
                        opacity={pct === 60 ? 0.9 : 0.55}
                      >
                        {fmtNum(pct)}
                      </text>
                    </g>
                  );
                })}

                {(() => {
                  const pts = examTrend.points;
                  const coords = pts.map((pt, i) => {
                    const x =
                      pts.length === 1
                        ? 220
                        : 46 + (i / (pts.length - 1)) * (396 - 46);
                    const y = 166 - (pt.scorePct / 100) * 140;
                    return { x, y, pt, i };
                  });
                  const linePath = coords
                    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
                    .join(' ');
                  const areaPath =
                    coords.length > 1
                      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} 166 L ${coords[0].x.toFixed(1)} 166 Z`
                      : '';
                  return (
                    <>
                      {areaPath && (
                        <path d={areaPath} fill="#0066D6" fillOpacity="0.1" />
                      )}
                      {coords.length > 1 && (
                        <path
                          d={linePath}
                          fill="none"
                          stroke="#0066D6"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      )}
                      {coords.map(({ x, y, pt, i }) => {
                        const active = hoveredExamIdx === i;
                        return (
                          <g
                            key={pt.id}
                            tabIndex={0}
                            role="img"
                            aria-label={fmtNum(pts[i].scorePct) + '%'}
                            onFocus={() => setHoveredExamIdx(i)}
                            onBlur={() => setHoveredExamIdx(null)}
                            onClick={() => setHoveredExamIdx(i)}
                            onMouseEnter={() => setHoveredExamIdx(i)}
                            onMouseLeave={() => setHoveredExamIdx(null)}
                            className="cursor-pointer"
                          >
                            <circle cx={x} cy={y} r="12" fill="transparent" />
                            <circle
                              cx={x}
                              cy={y}
                              r={active ? 5.5 : 4}
                              fill={pt.scorePct >= 60 ? '#00977D' : '#D96512'}
                              stroke={isSepia ? '#FBF6EB' : '#FFFFFF'}
                              strokeWidth="1.5"
                            />
                          </g>
                        );
                      })}
                    </>
                  );
                })()}
              </svg>

              <div className="grid grid-cols-3 gap-2 border-t border-current/10 pt-3 text-xs tabular-nums">
                <div>
                  <div className={mutedTextClass}>{isFa ? 'تعداد آزمون' : 'Attempts'}</div>
                  <div className="font-extrabold text-sm">{fmtNum(examTrend.totalAttempts)}</div>
                </div>
                <div>
                  <div className={mutedTextClass}>{isFa ? 'بهترین نمره' : 'Best'}</div>
                  <div className="font-extrabold text-sm">
                    {fmtNum(examTrend.bestPct)}
                    {isFa ? '٪' : '%'}
                  </div>
                </div>
                <div>
                  <div className={mutedTextClass}>{isFa ? 'نرخ قبولی' : 'Pass rate'}</div>
                  <div className="font-extrabold text-sm">
                    {fmtNum(examTrend.passRatePct)}
                    {isFa ? '٪' : '%'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* All-Faculties Comparative Horizontal Mastery Chart */}
        <section
          aria-labelledby="analytics-faculties-heading"
          className={`lg:col-span-7 rounded-2xl border p-5 space-y-4 ${surfaceCardClass}`}
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 id="analytics-faculties-heading" className="text-base font-extrabold">
                {isFa ? 'نمودار مقایسه‌ای تسلط در دانشکده‌ها' : 'Faculty Mastery Comparison'}
              </h2>
              <p className={`text-xs text-start mt-0.5 ${mutedTextClass}`}>
                {isFa
                  ? 'برای ورود مستقیم به هر دانشکده روی ردیف آن کلیک کنید'
                  : 'Click any faculty bar to jump straight into its chapters'}
              </p>
            </div>
            {facultySummary.focusCandidate && (
              <button
                type="button"
                onClick={() => onOpenFaculties(facultySummary.focusCandidate?.id)}
                className="text-xs font-bold text-[#0066D6] dark:text-[#7CC4FF] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>
                  {isFa ? 'پیشنهاد تمرکز: ' : 'Next focus: '}
                  {facultySummary.focusCandidate.code}
                </span>
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {facultySummary.ranked.map((fac) => (
              <button
                key={fac.id}
                type="button"
                onClick={() => onOpenFaculties(fac.id)}
                className="w-full text-start p-2 rounded-xl hover:bg-current/4 transition-colors cursor-pointer space-y-1.5"
              >
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-bold truncate">
                    <span className={`font-mono me-1.5 ${mutedTextClass}`}>{fac.code}</span>
                    {isFa ? fac.titleFa : fac.titleEn}
                  </span>
                  <span className="shrink-0 tabular-nums font-bold">
                    {fmtNum(fac.completedCount)}/{fmtNum(fac.activeLessons)}
                    <span className={`ms-1.5 font-normal ${mutedTextClass}`}>
                      ({fmtNum(fac.percent)}
                      {isFa ? '٪' : '%'})
                    </span>
                  </span>
                </div>
                <div className="h-2 rounded-full bg-current/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      fac.percent >= 80
                        ? 'bg-[#00977D]'
                        : fac.percent >= 30
                          ? 'bg-[#0066D6] dark:bg-[#3291FF]'
                          : 'bg-[#6BA0C7]'
                    }`}
                    style={{ width: `${Math.max(fac.completedCount > 0 ? 3 : 0, fac.percent)}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
