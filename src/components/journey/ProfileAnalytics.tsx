import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  Calendar,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  FlaskConical,
  Layers,
  Sparkles,
  TrendingUp,
  TriangleAlert,
  Zap,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type { ArshadSubjectId } from '../../data/arshad/arshad_1264_exams';
import { MASTERY_LEVEL_MAP } from '../../data/journey/journey_mastery_catalog';
import type { JourneyCrossPulse, ReverseDeepLink } from '../../lib/journey/journey_links';
import {
  buildProfileAnalytics,
  type AnalyticsRange,
  type ProfileSuggestion,
} from '../../lib/journey/profile_analytics';
import type { Progress } from '../../lib/journey/progress_state';
import type { MasteryNotebookStore } from '../../lib/journey/study_records';
import { jalaliDate, jalaliDateFa, toPersianDigits } from '../../lib/journey/today';
import './profile.css';
import { ActivityPortrait } from './ActivityPortrait';

interface ProfileAnalyticsProps {
  p: Progress;
  langMode: LangMode;
  masteryStore: MasteryNotebookStore;
  streak: number;
  now: Date;
  crossPulse?: JourneyCrossPulse;
  onAction: (action: ProfileSuggestion['action']) => void;
  onOpenMastery: () => void;
  onOpenSubjectRoadmap?: (subjectId: ArshadSubjectId) => void;
  onDrillSubject?: (subjectId: ArshadSubjectId) => void;
  onOpenReverse?: (target: ReverseDeepLink) => void;
  onOpenPlanner?: () => void;
  onOpenQuickPractice?: () => void;
}

const RING_RADII = [72, 56, 40] as const;

export const ProfileAnalytics: React.FC<ProfileAnalyticsProps> = ({
  p,
  langMode,
  masteryStore,
  streak,
  now,
  crossPulse,
  onAction,
  onOpenMastery,
  onOpenSubjectRoadmap,
  onOpenReverse,
  onOpenPlanner,
  onOpenQuickPractice,
}) => {
  const isEn = langMode === 'en';
  const t = (fa: string, en: string) => (isEn ? en : fa);
  const locale = isEn ? 'en-US' : 'fa-IR';
  const n = (v: number) => v.toLocaleString(locale);
  const Forward = isEn ? ChevronRight : ChevronLeft;

  const [range, setRange] = useState<AnalyticsRange>('7d');
  const [selectedBarIdx, setSelectedBarIdx] = useState<number | null>(null);
  const [selectedCalDate, setSelectedCalDate] = useState<string | null>(null);

  const report = useMemo(
    () => buildProfileAnalytics(p, masteryStore, now, range),
    [p, masteryStore, now, range]
  );

  const ringLabels: Record<string, [string, string, string]> = {
    goal: [t('هدف روزانه', 'Daily goal'), `${n(report.rings[0].current)}/${n(report.rings[0].target)}`, t('پاسخ', 'answers')],
    focus: [t('زمان تمرکز امروز', 'Focus today'), `${n(report.rings[1].current)}/${n(report.rings[1].target)}`, t('دقیقه', 'min')],
    consistency: [t('استمرار هفته', 'Weekly rhythm'), `${n(report.rings[2].current)}/${n(7)}`, t('روز فعال', 'active days')],
  };

  // Use one unit for all columns. Never convert an answer into assumed study time.
  const byTime = report.totalMinutes > 0 || !report.totalAnswers;
  const maxBar = Math.max(1, ...report.series.map(d => byTime ? d.minutes : d.answers));
  const activeBar =
    selectedBarIdx !== null && report.series[selectedBarIdx]
      ? report.series[selectedBarIdx]
      : report.series[report.series.length - 1];

  const activeCal =
    report.calendar.find((c) => c.date === selectedCalDate) ??
    report.calendar[report.calendar.length - 1];

  const fmtDayShort = (iso: string) => {
    const dt = new Date(`${iso}T12:00:00`);
    return new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(dt);
  };
  const fmtDayLabel = (iso: string) => (isEn ? iso : jalaliDateFa(`${iso}T12:00:00Z`));
  const fmtCalDay = (iso: string) => {
    if (isEn) return n(Number(iso.slice(-2)));
    const parts = jalaliDate(`${iso}T12:00:00Z`).split('/');
    const dayStr = (parts[2] ?? iso.slice(-2)).replace(/^0/, '');
    return toPersianDigits(dayStr);
  };

  const formatHours = (mins: number) => {
    if (mins < 60) return `${n(mins)} ${t('دقیقه', 'min')}`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${n(h)} ${t('ساعت و', 'h')} ${n(m)} ${t('دقیقه', 'm')}` : `${n(h)} ${t('ساعت', 'h')}`;
  };

  // Exam sparkline coordinates (safe for 0, 1, or N attempts)
  const spark = useMemo(() => {
    const pts = report.examTrend;
    if (pts.length === 0) return null;
    const minY = Math.min(0, ...pts.map((pt) => pt.overallPercent));
    const maxY = Math.max(100, ...pts.map((pt) => pt.overallPercent));
    const span = Math.max(10, maxY - minY);
    const coords = pts.map((pt, i) => {
      const x = pts.length === 1 ? 160 : 20 + (i / (pts.length - 1)) * 280;
      const y = 110 - ((pt.overallPercent - minY) / span) * 86;
      return { x, y, pt };
    });
    const line = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    const zeroY = 110 - ((0 - minY) / span) * 86;
    return { coords, line, zeroY };
  }, [report.examTrend]);

  return (
    <div className="jy-analytics" data-testid="profile-analytics">
      {/* 1. Activity Rings + Real Summary */}
      <section className="jy-panel" aria-labelledby="jy-an-rings-title">
        <ActivityPortrait calendar={report.calendar} xp={crossPulse?.totalXp ?? p.xp} streak={streak} best={p.bestStreak} en={isEn}/>
        <div className="jy-an-head">
          <h2 id="jy-an-rings-title">
            <Activity size={20} aria-hidden="true" />
            {t('فعالیت امروز', 'Today’s activity')}
          </h2>
        </div>

        <div className="jy-rings-card">
          <div className="jy-rings-wrap" role="img" aria-label={t('نمودار حلقه‌ای فعالیت روزانه', 'Daily activity ring chart')}>
            <svg viewBox="0 0 168 168" aria-hidden="true">
              {report.rings.map((ring, idx) => {
                const r = RING_RADII[idx];
                const circ = 2 * Math.PI * r;
                const offset = circ * (1 - ring.ratio);
                return (
                  <g key={ring.id}>
                    <circle
                      cx="84"
                      cy="84"
                      r={r}
                      fill="none"
                      stroke={ring.color}
                      strokeOpacity="0.16"
                      strokeWidth="11"
                    />
                    <circle
                      cx="84"
                      cy="84"
                      r={r}
                      fill="none"
                      stroke={ring.color}
                      strokeWidth="11"
                      strokeLinecap="round"
                      strokeDasharray={circ}
                      strokeDashoffset={offset}
                      style={{ '--ring-length': circ } as React.CSSProperties}
                    />
                  </g>
                );
              })}
            </svg>
            <div className="jy-rings-center">
              <strong><bdi dir="ltr">{n(report.rings[0].percent)}%</bdi></strong>
              <span>{t('هدف امروز', 'Daily goal')}</span>
            </div>
          </div>

          <div className="jy-ring-list">
            {report.rings.map((ring) => {
              const [label, ratioText, unit] = ringLabels[ring.id];
              return (
                <div className="jy-ring-item" key={ring.id}>
                  <span className="jy-ring-dot" style={{ backgroundColor: ring.color }} aria-hidden="true" />
                  <div>
                    <strong>{label}</strong>
                    <span><bdi dir="ltr">{ratioText}</bdi> {unit}</span>
                  </div>
                  <span className="jy-ring-pct" style={{ color: ring.color }}>
                    <bdi dir="ltr">{n(ring.percent)}%</bdi>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Study Hours (7d / 30d toggle) */}
      <section className="jy-panel" aria-labelledby="jy-an-hours-title">
        <div className="jy-an-head">
          <div>
            <h2 id="jy-an-hours-title">
              <Clock size={20} aria-hidden="true" />
              {range === '7d' ? t('گزارش هفتگی مطالعه', 'Weekly study report') : t('گزارش ماهانه مطالعه', 'Monthly study report')}
            </h2>
            <p className="jy-an-sub">
              {formatHours(report.totalMinutes)} · {n(report.totalAnswers)} {t('پاسخ', 'answers')}
              {report.overallAccuracy !== null ? ` · ${n(report.overallAccuracy)}٪ ${t('دقت', 'accuracy')}` : ''}
            </p>
          </div>
          <div className="jy-seg" role="group" aria-label={t('بازهٔ گزارش', 'Report range')}>
            <button
              type="button"
              data-testid="profile-range-7d"
              aria-pressed={range === '7d'}
              onClick={() => { setRange('7d'); setSelectedBarIdx(null); }}
            >
              {t('۷ روز', '7d')}
            </button>
            <button
              type="button"
              data-testid="profile-range-30d"
              aria-pressed={range === '30d'}
              onClick={() => { setRange('30d'); setSelectedBarIdx(null); }}
            >
              {t('۳۰ روز', '30d')}
            </button>
          </div>
        </div>

        <div className={`jy-bars-wrap ${range === '7d' ? 'jy-bars-7' : 'jy-bars-30'}`}
          role="group" aria-label={byTime ? t('دقیقه در روز', 'Minutes per day') : t('پاسخ در روز', 'Answers per day')}>
          {report.series.map((d, idx) => {
            const metric = byTime ? d.minutes : d.answers;
            const pct = (metric / maxBar) * 100;
            const isSelected = activeBar?.date === d.date;
            const barColor =
              idx === report.series.length - 1
                ? '#0864db'
                : d.minutes >= 30
                ? '#16b89a'
                : d.minutes > 0 || d.answers > 0
                ? '#9161e9'
                : 'transparent';
            return (
              <button
                key={d.date}
                type="button"
                className="jy-bar-btn"
                aria-pressed={isSelected}
                aria-label={`${fmtDayLabel(d.date)}: ${n(d.minutes)} ${t('دقیقه', 'min')}, ${n(d.answers)} ${t('پاسخ', 'answers')}`}
                onClick={() => setSelectedBarIdx(idx)}
              >
                <span className="jy-bar-track">
                  <i key={range} className="jy-bar-fill" style={{
                    height: `${pct}%`, backgroundColor: barColor, animationDelay: idx * (range === '7d' ? 50 : 14) + 'ms',
                  }} />
                </span>
                {range === '7d' && <span className="jy-bar-lbl">{fmtDayShort(d.date)}</span>}
              </button>
            );
          })}
        </div>

        {activeBar && (
          <div className="jy-bar-detail">
            <strong><bdi dir="ltr">{fmtDayLabel(activeBar.date)}</bdi></strong>
            <span>
              {formatHours(activeBar.minutes)} · {n(activeBar.answers)} {t('پاسخ', 'answers')}
              {activeBar.accuracy !== null ? ` · ${n(activeBar.accuracy)}٪` : ''}
            </span>
          </div>
        )}
      </section>

      {/* 3. Streak Calendar + Exam Trend */}
      <div className="jy-an-two">
        <section className="jy-panel" aria-labelledby="jy-an-cal-title">
          <div className="jy-an-head">
            <h2 id="jy-an-cal-title">
              <Calendar size={20} aria-hidden="true" />
              {t('تقویم استمرار ۲۸ روزه', '28-day streak calendar')}
            </h2>
          </div>
          <div className="jy-cal-grid">
            {report.calendar.map((cell) => {
              const label = `${fmtDayLabel(cell.date)} — ${formatHours(cell.minutes)} · ${n(cell.answers)} ${t('پاسخ', 'answers')}`;
              return (
                <button
                  key={cell.date}
                  type="button"
                  className="jy-cal-cell"
                  data-level={cell.level}
                  aria-pressed={activeCal?.date === cell.date}
                  aria-label={label}
                  onClick={() => setSelectedCalDate(cell.date)}
                >
                  {fmtCalDay(cell.date)}
                </button>
              );
            })}
          </div>
          <div className="jy-cal-legend">
            <span>
              {activeCal ? `${fmtDayLabel(activeCal.date)}: ${n(activeCal.minutes)} ${t('دقیقه', 'm')}` : ''}
            </span>
            <span className="jy-cal-swatches" aria-hidden="true">
              {t('کم', 'Low')} <i data-l="0" /><i data-l="1" /><i data-l="2" /><i data-l="3" /><i data-l="4" /> {t('زیاد', 'High')}
            </span>
          </div>
        </section>

        <section className="jy-panel" aria-labelledby="jy-an-trend-title">
          <div className="jy-an-head">
            <h2 id="jy-an-trend-title">
              <TrendingUp size={20} aria-hidden="true" />
              {t('روند درصد آزمون‌ها', 'Exam percentage trend')}
            </h2>
          </div>
          {spark ? (
            <>
              <svg
                viewBox="0 0 320 132"
                className="jy-trend-svg"
                role="img"
                aria-label={t('نمودار روند درصد خالص آزمون‌های ثبت‌شده', 'Net exam percentage trend chart')}
              >
                <line
                  x1="16"
                  x2="304"
                  y1={spark.zeroY}
                  y2={spark.zeroY}
                  stroke="currentColor"
                  strokeOpacity="0.18"
                  strokeDasharray="4 4"
                />
                {spark.coords.length > 1 && (
                  <polyline
                    points={spark.line}
                    pathLength="1"
                    strokeDasharray="1"
                    fill="none"
                    stroke="#0864db"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {spark.coords.map(({ x, y, pt }) => (
                  <g key={pt.id}>
                    <circle cx={x} cy={y} r="5" fill="#0864db" stroke="#fff" strokeWidth="2" />
                    <text
                      x={x}
                      y={Math.max(14, y - 10)}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="currentColor"
                    >
                      {pt.overallPercent.toFixed(0)}%
                    </text>
                  </g>
                ))}
              </svg>
              <p className="jy-an-sub">
                {t('آخرین آزمون:', 'Latest:')} {n(report.examTrend[report.examTrend.length - 1].year)} ·{' '}
                <bdi dir="ltr">{report.examTrend[report.examTrend.length - 1].overallPercent.toFixed(1)}%</bdi>
              </p>
            </>
          ) : (
            <div className="jy-an-empty">
              {t(
                'هنوز آزمون زمان‌داری ثبت نشده است. اولین آزمون شبیه‌سازی کنکور را بزن تا روند درصد خالص تو اینجا رسم شود.',
                'No timed exams saved yet. Complete your first simulated exam to plot your net percentage trend.'
              )}
            </div>
          )}
        </section>
      </div>

      {/* 4. Subject Breakdown */}
      <section className="jy-panel" aria-labelledby="jy-an-subj-title">
        <div className="jy-an-head">
          <h2 id="jy-an-subj-title">
            <BarChart3 size={20} aria-hidden="true" />
            {t('عملکرد و تمرکز هر درس', 'Performance by subject')}
          </h2>
          {onOpenSubjectRoadmap && (
            <span className="jy-an-sub">
              {t('برای ورود به گام‌های هر درس کلیک کن', 'Tap any subject to open its path')}
            </span>
          )}
        </div>
        <div className="jy-subj-list">
          {report.subjects.map((sub) => {
            const fillPct =
              sub.avgPercent !== null
                ? Math.max(0, Math.min(100, sub.avgPercent))
                : sub.accuracy !== null
                ? sub.accuracy
                : 0;
            const summaryText = sub.hasData
              ? [
                  sub.avgPercent !== null ? `${sub.avgPercent}٪ ${t('آزمون', 'exam')}` : null,
                  sub.accuracy !== null ? `${n(sub.accuracy)}٪ (${n(sub.correct)}/${n(sub.answers)})` : null,
                  sub.focusMinutes > 0 ? `${n(sub.focusMinutes)} ${t('دقیقه', 'm')}` : null,
                ]
                  .filter(Boolean)
                  .join(' · ')
              : t('بدون دادهٔ ثبت‌شده', 'No activity yet');
            if (onOpenSubjectRoadmap) {
              return (
                <button
                  type="button"
                  className="jy-subj-row w-full rounded-xl p-2 text-start transition-colors hover:bg-[#F2F6FA] dark:hover:bg-[#173B59]/50"
                  key={sub.id}
                  data-testid={`profile-subject-${sub.id}`}
                  onClick={() => onOpenSubjectRoadmap(sub.id)}
                >
                  <div className="jy-subj-top">
                    <strong>{isEn ? sub.shortEn : sub.shortFa}</strong>
                    <span className="inline-flex items-center gap-1">
                      <span>{summaryText}</span>
                      <Forward size={15} aria-hidden="true" />
                    </span>
                  </div>
                  <div className="jy-subj-track">
                    <div className="jy-subj-fill" style={{ width: `${fillPct}%`, backgroundColor: sub.color }} />
                  </div>
                </button>
              );
            }
            return (
              <div className="jy-subj-row" key={sub.id}>
                <div className="jy-subj-top">
                  <strong>{isEn ? sub.shortEn : sub.shortFa}</strong>
                  <span>{summaryText}</span>
                </div>
                <div className="jy-subj-track">
                  <div className="jy-subj-fill" style={{ width: `${fillPct}%`, backgroundColor: sub.color }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Strengths & Weaknesses + 5-Level Scientific Mastery */}
      <div className="jy-an-two">
        <section className="jy-panel" aria-labelledby="jy-an-sw-title">
          <h2 id="jy-an-sw-title" className="jy-an-section-title">
            <Flame size={20} className="jy-an-icon-orange" aria-hidden="true" />
            {t('نقاط قوت و ضعف', 'Strengths & weaknesses')}
          </h2>
          <div className="jy-sw-grid">
            <div className="jy-sw-box">
              <h3>
                <Award size={16} className="jy-an-icon-mint" aria-hidden="true" />
                {t('نقاط قوت', 'Strengths')}
              </h3>
              {report.strengths.length > 0 ? (
                <div className="jy-sw-tags">
                  {report.strengths.map((s) => (
                    <span className="jy-sw-tag" key={s.id}>
                      {isEn ? s.shortEn : s.shortFa}
                      <bdi dir="ltr">{s.avgPercent ?? s.accuracy}%</bdi>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="jy-an-sub">{t('پس از حداقل ۲ پاسخ مستقل نمایش داده می‌شود.', 'Appears after 2+ recorded answers.')}</p>
              )}
            </div>
            <div className="jy-sw-box">
              <h3>
                <TriangleAlert size={16} className="jy-an-icon-pink" aria-hidden="true" />
                {t('نیازمند تقویت', 'Needs focus')}
              </h3>
              {report.weaknesses.length > 0 ? (
                <div className="jy-sw-tags">
                  {report.weaknesses.map((s) =>
                    onOpenSubjectRoadmap ? (
                      <button
                        type="button"
                        className="jy-sw-tag cursor-pointer transition-colors hover:border-[#0066D6]"
                        key={s.id}
                        data-testid={`profile-weakness-${s.id}`}
                        onClick={() => onOpenSubjectRoadmap(s.id)}
                      >
                        {isEn ? s.shortEn : s.shortFa}
                        <bdi dir="ltr">{s.avgPercent ?? s.accuracy}%</bdi>
                        <Forward size={13} aria-hidden="true" />
                      </button>
                    ) : (
                      <span className="jy-sw-tag" key={s.id}>
                        {isEn ? s.shortEn : s.shortFa}
                        <bdi dir="ltr">{s.avgPercent ?? s.accuracy}%</bdi>
                      </span>
                    )
                  )}
                </div>
              ) : (
                <p className="jy-an-sub">{t('نقطه ضعف مشخصی با شواهد فعلی ثبت نشده.', 'No weak area flagged yet.')}</p>
              )}
            </div>
          </div>
        </section>

        <section className="jy-panel" aria-labelledby="jy-an-mastery-title">
          <div className="jy-an-head">
            <h2 id="jy-an-mastery-title">
              <Layers size={20} aria-hidden="true" />
              {t('۵ سطح تسلط علمی', '5 mastery levels')}
            </h2>
            <button type="button" className="jy-date" onClick={onOpenMastery}>
              {t('جزئیات تسلط', 'Open details')}
            </button>
          </div>
          <div className="jy-mastery-list">
            {report.skills.map((sk) => {
              const meta = MASTERY_LEVEL_MAP[sk.level];
              return (
                <div className="jy-mastery-item" key={sk.skillId}>
                  <div className="jy-mastery-top">
                    <strong>{isEn ? sk.labelEn : sk.labelFa}</strong>
                    <span>{isEn ? meta.shortLabel[1] : meta.shortLabel[0]}</span>
                  </div>
                  <div className="jy-level-dots" aria-label={`${n(sk.rank)} / ${n(5)}`}>
                    {[1, 2, 3, 4, 5].map((step) => (
                      <i key={step} data-on={sk.rank >= step ? 'true' : 'false'} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 6. Live Cross-Module Pulse */}
      {crossPulse && (onOpenReverse || onOpenQuickPractice || onOpenPlanner) && (
        <section className="jy-panel" aria-labelledby="jy-an-pulse-title" data-testid="profile-cross-pulse">
          <h2 id="jy-an-pulse-title" className="jy-an-section-title">
            <Activity size={20} className="jy-an-icon-mint" aria-hidden="true" />
            {t('وضعیت زندهٔ سایر ابزارهای مسیر', 'Live pulse across your tools')}
          </h2>
          {onOpenReverse && (
            <button
              type="button"
              className="jy-sugg-btn"
              data-testid="profile-open-reverse"
              onClick={() => onOpenReverse(crossPulse.recommendedReverseLink)}
            >
              <span className="jy-symbol mint"><FlaskConical size={18} aria-hidden="true" /></span>
              <div>
                <strong>{t('مهندسی معکوس و بازی بی‌قلم', 'Reverse hub & memory games')}</strong>
                <span>
                  {t(
                    `${n(crossPulse.masteredFormulasCount)} از ${n(crossPulse.totalFormulasCount)} فرمول مسلط · ${n(crossPulse.dueFormulasCount)} موعددار · ${n(crossPulse.memoryArcadeXp)} امتیاز بازی`,
                    `${n(crossPulse.masteredFormulasCount)}/${n(crossPulse.totalFormulasCount)} formulas mastered · ${n(crossPulse.dueFormulasCount)} due · ${n(crossPulse.memoryArcadeXp)} arcade XP`
                  )}
                </span>
              </div>
              <Forward size={19} aria-hidden="true" />
            </button>
          )}
          {onOpenQuickPractice && (
            <button
              type="button"
              className="jy-sugg-btn"
              data-testid="profile-open-quick-practice"
              onClick={onOpenQuickPractice}
            >
              <span className="jy-symbol"><Zap size={18} aria-hidden="true" /></span>
              <div>
                <strong>{t('تمرین سریع و رادار مباحث', 'Quick practice & pattern radar')}</strong>
                <span>
                  {t(
                    `${n(crossPulse.quickPracticeMastered)} کارت مسلط · ${n(crossPulse.quickPracticeDue + crossPulse.quickPracticeMistakes)} کارت در جعبهٔ مرور`,
                    `${n(crossPulse.quickPracticeMastered)} cards mastered · ${n(crossPulse.quickPracticeDue + crossPulse.quickPracticeMistakes)} waiting in review box`
                  )}
                </span>
              </div>
              <Forward size={19} aria-hidden="true" />
            </button>
          )}
          {onOpenPlanner && (
            <button
              type="button"
              className="jy-sugg-btn"
              data-testid="profile-open-planner"
              onClick={onOpenPlanner}
            >
              <span className="jy-symbol pink"><CalendarClock size={18} aria-hidden="true" /></span>
              <div>
                <strong>{t('برنامه‌ریز هوشمند کنکور', 'Smart Konkoor planner')}</strong>
                <span>
                  {crossPulse.topPlannedSubject
                    ? t(
                        `اولویت بعدی امروز: ${crossPulse.topPlannedSubject.titleFa} (${n(crossPulse.topPlannedSubject.minutes)} دقیقه)`,
                        `Next planned block: ${crossPulse.topPlannedSubject.titleEn} (${n(crossPulse.topPlannedSubject.minutes)} min)`
                      )
                    : t('برنامهٔ روزانه و هفتگی خود را تنظیم کن', 'Review your daily and weekly schedule')}
                </span>
              </div>
              <Forward size={19} aria-hidden="true" />
            </button>
          )}
        </section>
      )}

      {/* 7. Actionable Suggestions */}
      <section className="jy-panel" aria-labelledby="jy-an-sugg-title">
        <h2 id="jy-an-sugg-title" className="jy-an-section-title">
          <Sparkles size={20} className="jy-an-icon-violet" aria-hidden="true" />
          {t('پیشنهاد عملی برای بهبود', 'Actionable next steps')}
        </h2>
        {report.suggestions.map((sug) => (
          <button
            key={sug.id}
            type="button"
            className="jy-sugg-btn"
            onClick={() => onAction(sug.action)}
          >
            <span className={`jy-symbol ${sug.action === 'mistakes' ? 'pink' : sug.action === 'focus' ? 'mint' : ''}`}>
              <Sparkles size={18} aria-hidden="true" />
            </span>
            <div>
              <strong>{isEn ? sug.titleEn : sug.titleFa}</strong>
              <span>{isEn ? sug.detailEn : sug.detailFa}</span>
            </div>
            <Forward size={19} aria-hidden="true" />
          </button>
        ))}
      </section>
    </div>
  );
};
