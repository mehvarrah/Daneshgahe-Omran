import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Layers,
  Sparkles,
  TrendingUp,
  TriangleAlert,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { MASTERY_LEVEL_MAP } from '../../data/journey_phase4_catalog';
import {
  buildProfileAnalytics,
  type AnalyticsRange,
  type ProfileSuggestion,
} from '../../lib/journey/profile_analytics';
import type { Progress } from '../../lib/journey/progress_state';
import type { MasteryNotebookStore } from '../../lib/journey/study_records';
import { jalaliDate } from '../../lib/journey/today';
import './profile.css';

interface ProfileAnalyticsProps {
  p: Progress;
  langMode: LangMode;
  masteryStore: MasteryNotebookStore;
  streak: number;
  now: Date;
  onAction: (action: ProfileSuggestion['action']) => void;
  onOpenMastery: () => void;
}

const RING_RADII = [68, 50, 32] as const;

export const ProfileAnalytics: React.FC<ProfileAnalyticsProps> = ({
  p,
  langMode,
  masteryStore,
  streak,
  now,
  onAction,
  onOpenMastery,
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

  const maxBar = Math.max(
    15,
    ...report.series.map((d) => Math.max(d.minutes, d.answers * 4))
  );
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
  const fmtDayLabel = (iso: string) => (isEn ? iso : jalaliDate(`${iso}T12:00:00Z`));
  const fmtCalDay = (iso: string) => {
    if (isEn) return n(Number(iso.slice(-2)));
    const parts = jalaliDate(`${iso}T12:00:00Z`).split('/');
    const dayStr = parts[2] ?? iso.slice(-2);
    return dayStr.replace(/^۰/, '');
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
        <div className="jy-an-head">
          <div>
            <h2 id="jy-an-rings-title">
              <Activity size={20} aria-hidden="true" />
              {t('حلقه‌های فعالیت امروز', 'Today’s activity rings')}
            </h2>
            <p className="jy-an-sub">
              {t('همهٔ اعداد مستقیماً از پاسخ‌ها، تمرکز و آزمون‌های ثبت‌شدهٔ تو محاسبه می‌شوند.', 'All metrics come strictly from your saved answers, focus sessions, and exams.')}
            </p>
          </div>
        </div>

        <div className="jy-rings-card" style={{ marginTop: 14 }}>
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
                      strokeWidth="13"
                    />
                    <circle
                      cx="84"
                      cy="84"
                      r={r}
                      fill="none"
                      stroke={ring.color}
                      strokeWidth="13"
                      strokeLinecap="round"
                      strokeDasharray={circ}
                      strokeDashoffset={offset}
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

        <div className="jy-kpi-strip">
          <div className="jy-kpi">
            <strong>{n(p.xp)}</strong>
            <span>{t('امتیاز XP', 'Total XP')}</span>
          </div>
          <div className="jy-kpi">
            <strong>{n(streak)}</strong>
            <span>{t('استمرار فعلی', 'Day streak')}</span>
          </div>
          <div className="jy-kpi">
            <strong>{n(Math.max(p.bestStreak, streak))}</strong>
            <span>{t('بهترین رکورد', 'Best streak')}</span>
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

        <div className={`jy-bars-wrap ${range === '7d' ? 'jy-bars-7' : 'jy-bars-30'}`}>
          {report.series.map((d, idx) => {
            const metric = Math.max(d.minutes, d.answers * 4);
            const pct = metric > 0 ? Math.max(8, Math.round((metric / maxBar) * 100)) : 0;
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
                  <i className="jy-bar-fill" style={{ height: `${pct}%`, backgroundColor: barColor }} />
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
          <h2 id="jy-an-sw-title" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 18, margin: 0 }}>
            <Flame size={20} style={{ color: '#f57b21' }} aria-hidden="true" />
            {t('نقاط قوت و ضعف', 'Strengths & weaknesses')}
          </h2>
          <div className="jy-sw-grid">
            <div className="jy-sw-box">
              <h3>
                <Award size={16} style={{ color: '#00977d' }} aria-hidden="true" />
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
                <TriangleAlert size={16} style={{ color: '#ea4b7f' }} aria-hidden="true" />
                {t('نیازمند تقویت', 'Needs focus')}
              </h3>
              {report.weaknesses.length > 0 ? (
                <div className="jy-sw-tags">
                  {report.weaknesses.map((s) => (
                    <span className="jy-sw-tag" key={s.id}>
                      {isEn ? s.shortEn : s.shortFa}
                      <bdi dir="ltr">{s.avgPercent ?? s.accuracy}%</bdi>
                    </span>
                  ))}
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

      {/* 6. Actionable Suggestions */}
      <section className="jy-panel" aria-labelledby="jy-an-sugg-title">
        <h2 id="jy-an-sugg-title" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 18, margin: '0 0 6px' }}>
          <Sparkles size={20} style={{ color: '#9161e9' }} aria-hidden="true" />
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
