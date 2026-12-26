import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  CalendarRange,
  CheckCircle2,
  Clock,
  Flag,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Target,
  TriangleAlert,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  ARSHAD_1264_SUBDISCIPLINES,
  ARSHAD_1264_SUBJECTS,
  type ArshadSubjectId,
} from '../../data/arshad_1264_exams';
import type { Progress } from '../../lib/journey/progress_state';
import {
  buildSmartKonkoorPlan,
  readPlannerConfig,
  savePlannerConfig,
  type PlannerConfig,
  type SubdisciplineId,
  type SubjectSelfLevel,
} from '../../lib/journey/smart_planner';
import type { MasteryNotebookStore } from '../../lib/journey/study_records';
import { jalaliDate, parseJalali } from '../../lib/journey/today';
import { useJourneyOwner } from './useJourneyOwner';
import './planner.css';

interface SmartPlannerPanelProps {
  p: Progress;
  langMode: LangMode;
  masteryStore: MasteryNotebookStore;
  dueReviewCount: number;
  now: Date;
  onSaveExamDate: (iso: string | null) => void;
  onOpenFocus: () => void;
  onOpenExam: () => void;
  onDrillSubject?: (subjectId: ArshadSubjectId) => void;
  onOpenMistakes: () => void;
  onOpenReview: () => void;
}

const WEEKDAY_ORDER = [6, 0, 1, 2, 3, 4, 5] as const; // Sat -> Fri
const WEEKDAY_SHORT_FA: Record<number, string> = {
  6: 'ش',
  0: 'ی',
  1: 'د',
  2: 'س',
  3: 'چ',
  4: 'پ',
  5: 'ج',
};
const WEEKDAY_SHORT_EN: Record<number, string> = {
  6: 'Sat',
  0: 'Sun',
  1: 'Mon',
  2: 'Tue',
  3: 'Wed',
  4: 'Thu',
  5: 'Fri',
};

export const SmartPlannerPanel: React.FC<SmartPlannerPanelProps> = ({
  p,
  langMode,
  masteryStore,
  dueReviewCount,
  now,
  onSaveExamDate,
  onOpenFocus,
  onOpenExam,
  onDrillSubject,
  onOpenMistakes,
  onOpenReview,
}) => {
  const owner = useJourneyOwner();
  const isEn = langMode === 'en';
  const t = (fa: string, en: string) => (isEn ? en : fa);
  const locale = isEn ? 'en-US' : 'fa-IR';
  const n = (v: number) => v.toLocaleString(locale);

  const [config, setConfig] = useState<PlannerConfig>(() =>
    readPlannerConfig(owner, p.specialty)
  );
  const [showSettings, setShowSettings] = useState<boolean>(() => !p.examDate);
  const [dateInput, setDateInput] = useState<string>(() =>
    p.examDate ? jalaliDate(`${p.examDate}T12:00:00Z`) : ''
  );
  const [dateError, setDateError] = useState<string>('');

  useEffect(() => {
    setDateInput(p.examDate ? jalaliDate(`${p.examDate}T12:00:00Z`) : '');
    setDateError('');
  }, [p.examDate]);

  const updateConfig = (next: PlannerConfig) => {
    setConfig(next);
    savePlannerConfig(next, owner);
  };

  const plan = useMemo(
    () => buildSmartKonkoorPlan(config, p, masteryStore, now, dueReviewCount),
    [config, p, masteryStore, now, dueReviewCount]
  );

  const handleSaveDate = () => {
    const trimmed = dateInput.trim();
    if (!trimmed) {
      setDateError('');
      onSaveExamDate(null);
      return;
    }
    const iso = parseJalali(trimmed);
    if (!iso) {
      setDateError(
        t('تاریخ شمسی معتبر وارد کن (مثلاً 1406/02/10).', 'Enter a valid Persian date (e.g. 1406/02/10).')
      );
      return;
    }
    setDateError('');
    onSaveExamDate(iso);
  };

  const toggleFreeDay = (wd: number) => {
    const exists = config.freeWeekdays.includes(wd);
    const nextDays = exists
      ? config.freeWeekdays.filter((d) => d !== wd)
      : config.freeWeekdays.length < 6
      ? [...config.freeWeekdays, wd]
      : config.freeWeekdays;
    updateConfig({ ...config, freeWeekdays: nextDays });
  };

  const setLevel = (sid: ArshadSubjectId, level: SubjectSelfLevel) => {
    updateConfig({
      ...config,
      subjectLevels: { ...config.subjectLevels, [sid]: level },
    });
  };

  const setTargetPct = (sid: ArshadSubjectId, val: number) => {
    const clamped = Math.max(0, Math.min(100, Number.isFinite(val) ? val : 0));
    updateConfig({
      ...config,
      targetPercents: { ...config.targetPercents, [sid]: clamped },
    });
  };

  const fmtDate = (iso: string) => (isEn ? iso : jalaliDate(`${iso}T12:00:00Z`));
  const fmtMins = (mins: number) => {
    if (mins < 60) return `${n(mins)} ${t('دقیقه', 'min')}`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${n(h)}:${String(m).padStart(2, '0')}` : `${n(h)} ${t('ساعت', 'h')}`;
  };

  return (
    <div className="jy-planner" data-testid="smart-planner-panel">
      {/* Header + Controls */}
      <section className="jy-panel">
        <div className="jy-pl-hero">
          <div>
            <h1>{t('برنامه‌ریز هوشمند کنکور ارشد', 'Smart M.Sc. Konkoor Planner')}</h1>
            <p className="jy-an-sub">
              {t(
                'برنامهٔ روزانه، هفتگی و جمع‌بندی بر اساس ضرایب رسمی کد ۱۲۶۴ و نقاط ضعف واقعی تو (بدون API پولی).',
                'Daily, weekly, and milestone planning from official Code 1264 weights and your real weak spots.'
              )}
            </p>
          </div>
          <button
            type="button"
            className="jy-pl-btn"
            data-testid="planner-toggle-settings"
            aria-expanded={showSettings}
            onClick={() => setShowSettings((s) => !s)}
          >
            <SlidersHorizontal size={18} aria-hidden="true" />
            {showSettings ? t('بستن تنظیمات', 'Hide setup') : t('تنظیمات برنامه', 'Edit setup')}
          </button>
        </div>

        <div className="jy-pl-meta">
          <span className="jy-pl-stat">
            <Target size={16} aria-hidden="true" />
            {isEn ? plan.subdiscipline.titleEn : plan.subdiscipline.titleFa}
          </span>
          <span className="jy-pl-stat">
            <Clock size={16} aria-hidden="true" />
            {n(config.dailyHours)} {t('ساعت/روز', 'h/day')} · {n(plan.activeDaysPerWeek)}{' '}
            {t('روز/هفته', 'days/wk')}
          </span>
          <span className="jy-pl-stat">
            <CalendarClock size={16} aria-hidden="true" />
            {plan.daysRemaining !== null
              ? `${n(plan.daysRemaining)} ${t('روز تا کنکور', 'days left')}`
              : t('تاریخ کنکور ثبت نشده', 'Exam date not set')}
          </span>
          {plan.totalStudyHoursRemaining !== null && (
            <span className="jy-pl-stat">
              <Sparkles size={16} aria-hidden="true" />
              {n(plan.totalStudyHoursRemaining)} {t('ساعت مفید باقی‌مانده', 'study hours left')}
            </span>
          )}
        </div>

        {showSettings && (
          <div className="jy-pl-form" data-testid="planner-settings-form">
            <div className="jy-pl-two">
              <div className="jy-pl-field">
                <label htmlFor="pl-exam-date">{t('تاریخ دقیق کنکور (شمسی)', 'Exact exam date (Persian)')}</label>
                <div className="jy-pl-date-row">
                  <input
                    id="pl-exam-date"
                    type="text"
                    className="jy-pl-input"
                    dir="ltr"
                    placeholder="1406/02/10"
                    value={dateInput}
                    onChange={(e) => setDateInput(e.target.value)}
                  />
                  <button
                    type="button"
                    className="jy-pl-btn primary"
                    data-testid="planner-save-date"
                    onClick={handleSaveDate}
                  >
                    {t('ثبت تاریخ', 'Save')}
                  </button>
                </div>
                {dateError && <p className="jy-pl-alert" role="alert">{dateError}</p>}
              </div>

              <div className="jy-pl-field">
                <label htmlFor="pl-track">{t('گرایش هدف (کد ۱۲۶۴)', 'Target sub-discipline (Code 1264)')}</label>
                <select
                  id="pl-track"
                  className="jy-pl-select"
                  value={config.subdisciplineId}
                  onChange={(e) =>
                    updateConfig({
                      ...config,
                      subdisciplineId: e.target.value as SubdisciplineId,
                    })
                  }
                >
                  {ARSHAD_1264_SUBDISCIPLINES.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {isEn ? tr.titleEn : tr.titleFa}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="jy-pl-two">
              <div className="jy-pl-field">
                <span>{t('ساعت مطالعهٔ روزانه', 'Daily study hours')}</span>
                <div className="jy-pl-stepper">
                  <button
                    type="button"
                    aria-label={t('کاهش ساعت مطالعه', 'Decrease daily hours')}
                    onClick={() =>
                      updateConfig({
                        ...config,
                        dailyHours: Math.max(0.5, Math.round((config.dailyHours - 0.5) * 2) / 2),
                      })
                    }
                  >
                    −
                  </button>
                  <strong>{n(config.dailyHours)} {t('ساعت', 'h')}</strong>
                  <button
                    type="button"
                    aria-label={t('افزایش ساعت مطالعه', 'Increase daily hours')}
                    onClick={() =>
                      updateConfig({
                        ...config,
                        dailyHours: Math.min(12, Math.round((config.dailyHours + 0.5) * 2) / 2),
                      })
                    }
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="jy-pl-field">
                <span>{t('روزهای عقب‌افتاده (جبرانی)', 'Missed days (catch-up)')}</span>
                <div className="jy-pl-stepper">
                  <button
                    type="button"
                    aria-label={t('کاهش روز جبرانی', 'Decrease missed days')}
                    onClick={() =>
                      updateConfig({ ...config, missedDays: Math.max(0, config.missedDays - 1) })
                    }
                  >
                    −
                  </button>
                  <strong>{n(config.missedDays)} {t('روز', 'days')}</strong>
                  <button
                    type="button"
                    aria-label={t('افزایش روز جبرانی', 'Increase missed days')}
                    onClick={() =>
                      updateConfig({ ...config, missedDays: Math.min(30, config.missedDays + 1) })
                    }
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="jy-pl-field">
              <span>{t('روزهای آزاد / استراحت هفته (انتخاب‌شده قرمز می‌شود)', 'Free / rest weekdays')}</span>
              <div className="jy-pl-days">
                {WEEKDAY_ORDER.map((wd) => {
                  const active = config.freeWeekdays.includes(wd);
                  return (
                    <button
                      key={wd}
                      type="button"
                      className="jy-pl-day-btn"
                      aria-pressed={active}
                      onClick={() => toggleFreeDay(wd)}
                    >
                      {isEn ? WEEKDAY_SHORT_EN[wd] : WEEKDAY_SHORT_FA[wd]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="jy-pl-field">
              <span>{t('سطح فعلی و هدف درصدی هر درس', 'Current level & target % per subject')}</span>
              <div className="jy-pl-subj-cfg">
                {ARSHAD_1264_SUBJECTS.map((sub) => {
                  const coeff = plan.subdiscipline.weights[sub.id];
                  return (
                    <div className="jy-pl-subj-cfg-row" key={sub.id}>
                      <div className="jy-pl-subj-cfg-head">
                        <strong>{isEn ? sub.shortEn : sub.shortFa}</strong>
                        <span className={`jy-pl-coeff ${coeff === 0 ? 'zero' : ''}`}>
                          {t('ضریب', 'Coeff')} {n(coeff)}
                        </span>
                      </div>
                      <div className="jy-pl-cfg-controls">
                        <div className="jy-pl-lvl-group" role="group" aria-label={sub.shortFa}>
                          {(['weak', 'mid', 'strong'] as const).map((lvl) => (
                            <button
                              key={lvl}
                              type="button"
                              aria-pressed={config.subjectLevels[sub.id] === lvl}
                              onClick={() => setLevel(sub.id, lvl)}
                            >
                              {lvl === 'weak'
                                ? t('ضعیف', 'Weak')
                                : lvl === 'mid'
                                ? t('متوسط', 'Mid')
                                : t('قوی', 'Strong')}
                            </button>
                          ))}
                        </div>
                        <label className="jy-pl-tgt">
                          {t('هدف', 'Target')}
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={config.targetPercents[sub.id]}
                            onChange={(e) => setTargetPct(sub.id, Number(e.target.value))}
                          />
                          %
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Missed-day Catch-up Banner */}
      {plan.catchUp && (
        <section className="jy-pl-catchup" role="status" data-testid="planner-catchup-banner">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <TriangleAlert size={20} style={{ color: '#f57b21', flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
            <div>
              <strong>{t('برنامهٔ جبران روزهای ازدست‌رفته', 'Missed-day catch-up plan')}</strong>
              <p style={{ margin: '4px 0 0' }}>{isEn ? plan.catchUp.noteEn : plan.catchUp.noteFa}</p>
            </div>
          </div>
        </section>
      )}

      {/* Today's Plan */}
      <section className="jy-panel">
        <div className="jy-pl-hero">
          <h2 style={{ margin: 0, fontSize: 19, display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle2 size={20} style={{ color: '#16b89a' }} aria-hidden="true" />
            {t('برنامهٔ پیشنهادی امروز', 'Today’s recommended plan')}
          </h2>
          <button type="button" className="jy-pl-btn primary" onClick={onOpenFocus}>
            <Play size={16} aria-hidden="true" />
            {t('شروع اتاق تمرکز', 'Start focus room')}
          </button>
        </div>

        {plan.todayBlocks.length === 0 ? (
          <p className="jy-an-sub" style={{ marginTop: 10 }}>
            {t(
              'امروز در برنامهٔ تو روز استراحت است. اگر دوست داشتی فقط یک مرور سبک بزن و انرژی ذخیره کن.',
              'Today is your scheduled rest day. Recharge or do a light optional review.'
            )}
          </p>
        ) : (
          <div style={{ marginTop: 8 }}>
            {plan.todayBlocks.map((b) => (
              <div className="jy-pl-block" key={b.id}>
                <span className={`jy-symbol ${b.kind === 'mistakes' ? 'pink' : b.kind === 'review' ? 'mint' : ''}`}>
                  {b.kind === 'mistakes' ? <RotateCcw size={18} /> : <Flag size={18} />}
                </span>
                <div className="jy-pl-block-info">
                  <strong>{isEn ? b.titleEn : b.titleFa}</strong>
                  <span>
                    {fmtMins(b.minutes)}
                    {b.coefficient !== undefined ? ` · ${t('ضریب', 'Coeff')} ${n(b.coefficient)}` : ''}
                  </span>
                </div>
                <button
                  type="button"
                  className="jy-pl-btn"
                  onClick={
                    b.kind === 'mistakes'
                      ? onOpenMistakes
                      : b.kind === 'review'
                      ? onOpenReview
                      : b.subjectId && b.subjectId !== 'review' && onDrillSubject
                      ? () => onDrillSubject(b.subjectId as ArshadSubjectId)
                      : onOpenExam
                  }
                >
                  {b.kind === 'mistakes'
                    ? t('رفع', 'Fix')
                    : b.kind === 'review'
                    ? t('مرور', 'Review')
                    : t('تست', 'Drill')}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Weekly Plan */}
      <section className="jy-panel">
        <h2 style={{ margin: 0, fontSize: 19, display: 'flex', alignItems: 'center', gap: 8 }}>
          <CalendarRange size={20} style={{ color: 'var(--jy-accent)' }} aria-hidden="true" />
          {t('برنامهٔ ۷ روز آینده', 'Next 7 days')}
        </h2>
        <div className="jy-pl-week">
          {plan.weekPlan.map((d, idx) => (
            <div
              key={d.date}
              className={`jy-pl-wcard ${idx === 0 ? 'today' : ''} ${d.isFreeDay ? 'free' : ''}`}
            >
              <div className="jy-pl-wcard-head">
                <strong>
                  {idx === 0
                    ? t('امروز', 'Today')
                    : isEn
                    ? WEEKDAY_SHORT_EN[d.weekday]
                    : WEEKDAY_SHORT_FA[d.weekday]}
                </strong>
                <span>{d.isFreeDay ? t('آزاد', 'Off') : fmtMins(d.totalMinutes)}</span>
              </div>
              {d.blocks.length > 0 ? (
                <ul>
                  {d.blocks.map((b) => (
                    <li key={b.id}>
                      {isEn ? b.titleEn : b.titleFa} ({n(b.minutes)} {t('د', 'm')})
                    </li>
                  ))}
                </ul>
              ) : (
                <p style={{ margin: 0, fontSize: 13, color: 'var(--sub)' }}>
                  {t('استراحت', 'Rest')}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Priority Shares & Exam Milestones */}
      <div className="jy-pl-two">
        <section className="jy-panel">
          <h2 style={{ margin: 0, fontSize: 18 }}>
            {t('اولویت‌بندی ضریب × فاصله تا هدف', 'Priority (Coeff × Gap)')}
          </h2>
          <div className="jy-subj-list" style={{ marginTop: 12 }}>
            {plan.priorities.map((pr) => (
              <div className="jy-subj-row" key={pr.id}>
                <div className="jy-subj-top">
                  <strong>
                    {isEn ? pr.shortEn : pr.shortFa} ({t('ضریب', 'c')} {n(pr.coefficient)})
                  </strong>
                  <span>
                    {pr.excluded
                      ? t('خارج از گرایش', 'Excluded')
                      : `${n(pr.sharePercent)}٪ · ${fmtMins(pr.weeklyMinutes)}/${t('هفته', 'wk')}`}
                  </span>
                </div>
                <div className="jy-subj-track">
                  <div
                    className="jy-subj-fill"
                    style={{
                      width: `${pr.sharePercent}%`,
                      backgroundColor: pr.excluded ? 'transparent' : pr.usedRealData ? '#16b89a' : '#0864db',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="jy-an-sub" style={{ marginTop: 10 }}>
            {t(
              'نوارهای سبز از درصد/دقت واقعی ثبت‌شدهٔ تو محاسبه شده‌اند و نوارهای آبی از سطح خوداظهاری.',
              'Green bars use your real recorded scores; blue bars use self-reported level.'
            )}
          </p>
        </section>

        <section className="jy-panel">
          <h2 style={{ margin: 0, fontSize: 18 }}>
            {t('فازبندی ماهانه تا روز کنکور', 'Roadmap to exam day')}
          </h2>
          {plan.milestones.length > 0 ? (
            <div className="jy-pl-ms-list">
              {plan.milestones.map((ms) => (
                <div className="jy-pl-ms" key={ms.id}>
                  <div className="jy-pl-ms-head">
                    <strong>{isEn ? ms.titleEn : ms.titleFa}</strong>
                    <span>
                      {n(ms.days)} {t('روز', 'd')} · {n(ms.studyHours)} {t('ساعت', 'h')}
                    </span>
                  </div>
                  <p><bdi dir="ltr">{fmtDate(ms.startDate)} → {fmtDate(ms.endDate)}</bdi></p>
                  <p>{isEn ? ms.focusEn : ms.focusFa}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="jy-an-empty">
              {t(
                'برای احترام به دقت برنامه، تاریخ کنکور حدس زده نمی‌شود. تاریخ دقیق کنکور شمسی را در تنظیمات بالا ثبت کن تا فازبندی ماهانه و جمع‌بندی نهایی ساخته شود.',
                'Exam dates are never guessed. Enter your exact Persian exam date above to generate monthly milestones and final review.'
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
