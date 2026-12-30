import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CalendarClock,
  CalendarRange,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Flag,
  Gamepad2,
  Map,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Target,
  TriangleAlert,
  X,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  ARSHAD_1264_SUBDISCIPLINES,
  ARSHAD_1264_SUBJECTS,
  type ArshadSubjectId,
} from '../../data/arshad/arshad_1264_exams';
import type { Progress } from '../../lib/journey/progress_state';
import {
  buildSmartKonkoorPlan,
  readPlannerConfig,
  savePlannerConfig,
  type PlannerConfig,
  type PlannerTodayBlock,
  type SubdisciplineId,
  type SubjectSelfLevel,
} from '../../lib/journey/smart_planner';
import {
  mapArshadSubjectToReverse,
  type ReverseDeepLink,
} from '../../lib/journey/journey_links';
import type { MasteryNotebookStore } from '../../lib/journey/study_records';
import { jalaliDate, jalaliDateFa, parseJalali, toPersianDigits } from '../../lib/journey/today';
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
  onOpenSubjectRoadmap?: (subjectId: ArshadSubjectId) => void;
  onOpenReverse?: (target: ReverseDeepLink) => void;
  onOpenProfile?: () => void;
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
const WEEKDAY_FULL_FA: Record<number, string> = {
  6: 'شنبه',
  0: 'یکشنبه',
  1: 'دوشنبه',
  2: 'سه‌شنبه',
  3: 'چهارشنبه',
  4: 'پنجشنبه',
  5: 'جمعه',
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
const WEEKDAY_FULL_EN: Record<number, string> = {
  6: 'Saturday',
  0: 'Sunday',
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
};

const SUBJECT_ACCENT: Record<ArshadSubjectId | 'review' | 'mistakes', string> = {
  solids: '#0066D6',
  math: '#4F46E5',
  geotech: '#B45309',
  fluids: '#0284C7',
  design: '#0F766E',
  english: '#7C3AED',
  review: '#059669',
  mistakes: '#E11D48',
};

function blockAccent(block: PlannerTodayBlock): string {
  if (block.kind === 'mistakes') return SUBJECT_ACCENT.mistakes;
  if (block.kind === 'review') return SUBJECT_ACCENT.review;
  return SUBJECT_ACCENT[block.subjectId] ?? SUBJECT_ACCENT.solids;
}

function formatAutoSlashDate(nextRaw: string, prevRaw: string, persianDigits: boolean): string {
  let out = nextRaw;
  if (
    out.length > prevRaw.length &&
    /^[0-9۰-۹٠-٩]{4}(\/[0-9۰-۹٠-٩]{2})?$/.test(out)
  ) {
    out = `${out}/`;
  }
  return persianDigits ? toPersianDigits(out) : out;
}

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
  onOpenSubjectRoadmap,
  onOpenReverse,
  onOpenProfile,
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
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(0);
  const formatStoredJalali = (iso: string | null | undefined) => {
    if (!iso) return '';
    return isEn ? jalaliDate(`${iso}T12:00:00Z`) : jalaliDateFa(`${iso}T12:00:00Z`);
  };

  const [dateInput, setDateInput] = useState<string>(() => formatStoredJalali(p.examDate));
  const [dateError, setDateError] = useState<string>('');
  const settingsDateRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDateInput(formatStoredJalali(p.examDate));
    setDateError('');
  }, [p.examDate, isEn]);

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
        t(
          'تاریخ شمسی معتبر وارد کن (مثلاً ۱۴۰۶/۰۲/۱۰).',
          'Enter a valid Persian date (e.g. 1406/02/10).'
        )
      );
      return;
    }
    setDateError('');
    onSaveExamDate(iso);
  };

  const openSettingsAndFocusDate = () => {
    setShowSettings(true);
    window.setTimeout(() => {
      settingsDateRef.current?.focus();
    }, 60);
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

  const fmtDate = (iso: string) => (isEn ? iso : jalaliDateFa(`${iso}T12:00:00Z`));
  const fmtMins = (mins: number) => {
    if (mins < 60) return `${n(mins)} ${t('دقیقه', 'min')}`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0
      ? `${n(h)} ${t('ساعت و', 'h')} ${n(m)} ${t('دقیقه', 'm')}`
      : `${n(h)} ${t('ساعت', 'h')}`;
  };
  const fmtCompactHours = (mins: number) => {
    if (mins <= 0) return t('آزاد', 'Off');
    if (mins < 60) return `${n(mins)}${t('د', 'm')}`;
    const hrs = Math.round((mins / 60) * 10) / 10;
    return `${n(hrs)} ${t('ساعت', 'h')}`;
  };

  const launchBlockAction = (b: PlannerTodayBlock) => {
    if (b.kind === 'mistakes') {
      onOpenMistakes();
      return;
    }
    if (b.kind === 'review') {
      onOpenReview();
      return;
    }
    if (b.subjectId && b.subjectId !== 'review' && onDrillSubject) {
      onDrillSubject(b.subjectId as ArshadSubjectId);
      return;
    }
    onOpenExam();
  };

  const weeklyHours = Math.round(config.dailyHours * plan.activeDaysPerWeek * 10) / 10;
  const todayTotalMinutes = plan.todayBlocks.reduce((sum, b) => sum + b.minutes, 0);
  const selectedDay = plan.weekPlan[selectedDayIdx] ?? plan.weekPlan[0];
  const ArrowIcon = isEn ? ArrowRight : ArrowLeft;

  // Countdown dial progress (visual horizon capped at 365 days)
  const dialRadius = 46;
  const dialCircumference = 2 * Math.PI * dialRadius;
  const countdownRatio =
    plan.daysRemaining === null
      ? 0
      : Math.max(0.06, Math.min(1, 1 - Math.min(365, plan.daysRemaining) / 365));
  const dialOffset = dialCircumference * (1 - countdownRatio);

  const phaseRatios = [30, 35, 20, 15];

  return (
    <div className="jy-planner" data-testid="smart-planner-panel">
      {/* 1. Architectural Blueprint Hero Banner */}
      <section className="jy-pl-banner">
        <div className="jy-pl-banner-main">
          <div className="jy-pl-banner-copy">
            <div className="jy-pl-kicker">
              <span>{t('برنامه‌ریزی کنکور ارشد کد ۱۲۶۴', 'M.Sc. Code 1264 Planner')}</span>
              <span aria-hidden="true">·</span>
              <span>{isEn ? plan.subdiscipline.titleEn : plan.subdiscipline.titleFa}</span>
            </div>
            <h1>{t('برنامه‌ریز هوشمند کنکور ارشد', 'Smart M.Sc. Konkoor Planner')}</h1>
            <p className="jy-pl-lead">
              {t(
                'تقسیم‌بندی دقیق زمان مطالعه بر اساس ضرایب رسمی گرایش، عملکرد واقعی و فاصلهٔ هر درس تا درصد هدف تو.',
                'Personalized daily, weekly, and phase-by-phase study plans weighted by official Code 1264 coefficients and your real score gaps.'
              )}
            </p>
            <div className="jy-pl-banner-actions">
              <button
                type="button"
                className="jy-pl-cta-primary"
                onClick={onOpenFocus}
              >
                <Play size={16} className="jy-pl-play-icon" aria-hidden="true" />
                <span>{t('شروع مطالعه در اتاق تمرکز', 'Start focus room')}</span>
              </button>
              <button
                type="button"
                className="jy-pl-cta-ghost"
                data-testid="planner-toggle-settings"
                aria-expanded={showSettings}
                onClick={() => setShowSettings((s) => !s)}
              >
                <SlidersHorizontal size={16} aria-hidden="true" />
                <span>{showSettings ? t('بستن تنظیمات', 'Hide setup') : t('تنظیمات برنامه', 'Customize plan')}</span>
                {showSettings ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
              </button>
              {onOpenProfile && (
                <button
                  type="button"
                  className="jy-pl-cta-ghost"
                  data-testid="planner-open-profile"
                  onClick={onOpenProfile}
                >
                  <BarChart3 size={16} aria-hidden="true" />
                  <span>{t('کارنامه و تحلیل', 'Analytics')}</span>
                </button>
              )}
            </div>
          </div>

          {/* Focal Countdown Dial or Quick Exam-Date Companion */}
          <div className="jy-pl-dial-card">
            {plan.daysRemaining !== null ? (
              <div className="jy-pl-dial-inner">
                <div className="jy-pl-dial-ring" aria-hidden="true">
                  <svg viewBox="0 0 112 112">
                    <circle cx="56" cy="56" r={dialRadius} className="jy-pl-dial-track" />
                    <circle
                      cx="56"
                      cy="56"
                      r={dialRadius}
                      className="jy-pl-dial-arc"
                      strokeDasharray={dialCircumference}
                      strokeDashoffset={dialOffset}
                    />
                  </svg>
                  <div className="jy-pl-dial-center">
                    <strong>{n(plan.daysRemaining)}</strong>
                    <span>{t('روز مانده', 'days left')}</span>
                  </div>
                </div>
                <div className="jy-pl-dial-meta">
                  <span className="jy-pl-dial-label">{t('زمان مفید تا روز آزمون', 'Effective budget left')}</span>
                  <strong className="jy-pl-dial-hours">
                    {n(plan.totalStudyHoursRemaining ?? 0)} {t('ساعت مفید', 'study hrs')}
                  </strong>
                  {p.examDate && (
                    <span className="jy-pl-dial-date">
                      {t('تاریخ آزمون:', 'Exam date:')}{' '}
                      <bdi dir="ltr">{fmtDate(p.examDate)}</bdi>
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <form
                className="jy-pl-quick-date"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveDate();
                }}
              >
                <div className="jy-pl-quick-head">
                  <CalendarClock size={18} aria-hidden="true" />
                  <strong>{t('تاریخ کنکورت را ثبت کن', 'Set your exam date')}</strong>
                </div>
                <p>
                  {t(
                    'تاریخ آزمون حدس زده نمی‌شود؛ تاریخ شمسی را وارد کن تا شمارش معکوس و ۴ فاز ماهانه ساخته شود.',
                    'Enter your Persian exam date to unlock countdown and 4 monthly milestones.'
                  )}
                </p>
                <div className="jy-pl-quick-row">
                  <input
                    type="text"
                    dir="ltr"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder={t('۱۴۰۶/۰۲/۱۰', '1406/02/10')}
                    aria-label={t('تاریخ دقیق کنکور (شمسی)', 'Exact exam date (Persian)')}
                    value={dateInput}
                    onChange={(e) => {
                      setDateInput(formatAutoSlashDate(e.target.value, dateInput, !isEn));
                      setDateError('');
                    }}
                  />
                  <button type="submit" className="jy-pl-quick-submit">
                    {t('ثبت', 'Save')}
                  </button>
                </div>
                {dateError && (
                  <p className="jy-pl-quick-err" role="alert">
                    {dateError}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>

        {/* Clean Unboxed KPI Strip (hairline dividers, zero pill bubbles) */}
        <div className="jy-pl-kpi-strip">
          <div className="jy-pl-kpi-item">
            <span>{t('سهم روزانه', 'Daily pace')}</span>
            <strong>{n(config.dailyHours)} {t('ساعت', 'h')}</strong>
          </div>
          <div className="jy-pl-kpi-item">
            <span>{t('روزهای مطالعه', 'Study days')}</span>
            <strong>{n(plan.activeDaysPerWeek)} {t('روز در هفته', 'days/wk')}</strong>
          </div>
          <div className="jy-pl-kpi-item">
            <span>{t('ظرفیت هفتگی', 'Weekly volume')}</span>
            <strong>{n(weeklyHours)} {t('ساعت', 'h')}</strong>
          </div>
          <div className="jy-pl-kpi-item">
            <span>{t('برنامهٔ امروز', 'Today’s load')}</span>
            <strong>
              {plan.todayBlocks.length > 0 ? (
                <>
                  <span>{n(plan.todayBlocks.length)} {t('بخش', 'blocks')}</span>
                  <span className="jy-pl-sep" aria-hidden="true">|</span>
                  <span>{fmtCompactHours(todayTotalMinutes)}</span>
                </>
              ) : (
                t('روز استراحت', 'Rest day')
              )}
            </strong>
          </div>
        </div>
      </section>

      {/* 2. Collapsible Settings Studio */}
      {showSettings && (
        <section className="jy-panel jy-pl-settings" data-testid="planner-settings-form">
          <div className="jy-pl-section-head">
            <div>
              <h2>{t('شخصی‌سازی برنامهٔ مطالعه', 'Customize your study plan')}</h2>
              <p className="jy-pl-sub">
                {t(
                  'تغییرات بلافاصله برنامهٔ امروز، جدول ۷ روزه و وزن دروس را بازمحاسبه می‌کند.',
                  'Every adjustment recalculates today’s blocks, your 7-day grid, and subject shares live.'
                )}
              </p>
            </div>
            <button
              type="button"
              className="jy-pl-icon-close"
              aria-label={t('بستن تنظیمات', 'Close settings')}
              onClick={() => setShowSettings(false)}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="jy-pl-settings-grid">
            <div className="jy-pl-field">
              <label htmlFor="pl-exam-date">{t('تاریخ دقیق کنکور (شمسی)', 'Exact exam date (Persian)')}</label>
              <div className="jy-pl-date-row">
                <input
                  ref={settingsDateRef}
                  id="pl-exam-date"
                  type="text"
                  className="jy-pl-input"
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder={t('۱۴۰۶/۰۲/۱۰', '1406/02/10')}
                  value={dateInput}
                  onChange={(e) => {
                    setDateInput(formatAutoSlashDate(e.target.value, dateInput, !isEn));
                    setDateError('');
                  }}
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
              {dateError && (
                <p className="jy-pl-alert" role="alert">
                  {dateError}
                </p>
              )}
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
                <strong>
                  {n(config.dailyHours)} {t('ساعت', 'h')}
                </strong>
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
                <strong>
                  {n(config.missedDays)} {t('روز', 'days')}
                </strong>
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

          <div className="jy-pl-divider" />

          <div className="jy-pl-field">
            <div className="jy-pl-field-head">
              <span>{t('روزهای استراحت هفته', 'Weekly rest days')}</span>
              <small>{t('روی هر روز بزن تا به روز آزاد تبدیل شود', 'Tap any day to toggle rest')}</small>
            </div>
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
                    <span className="jy-pl-day-short">
                      {isEn ? WEEKDAY_SHORT_EN[wd] : WEEKDAY_SHORT_FA[wd]}
                    </span>
                    <span className="jy-pl-day-state">
                      {active ? t('آزاد', 'Off') : t('مطالعه', 'Study')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="jy-pl-divider" />

          <div className="jy-pl-field">
            <div className="jy-pl-field-head">
              <span>{t('سطح فعلی و هدف درصدی دروس', 'Current level & target % per subject')}</span>
              <small>{t('ضرایب مطابق دفترچه رسمی کد ۱۲۶۴', 'Official Code 1264 weights')}</small>
            </div>
            <div className="jy-pl-subj-cfg">
              {ARSHAD_1264_SUBJECTS.map((sub) => {
                const coeff = plan.subdiscipline.weights[sub.id];
                const accent = SUBJECT_ACCENT[sub.id];
                return (
                  <div
                    className={`jy-pl-subj-cfg-row ${coeff === 0 ? 'excluded' : ''}`}
                    key={sub.id}
                  >
                    <div className="jy-pl-subj-cfg-head">
                      <div className="jy-pl-subj-title">
                        <span
                          className="jy-pl-swatch"
                          style={{ backgroundColor: coeff === 0 ? 'var(--sub)' : accent }}
                          aria-hidden="true"
                        />
                        <strong>{isEn ? sub.shortEn : sub.shortFa}</strong>
                      </div>
                      <span className={`jy-pl-coeff-txt ${coeff === 0 ? 'zero' : ''}`}>
                        {coeff === 0
                          ? t('ضریب ۰ · خارج از گرایش', 'Coeff 0 · Excluded')
                          : `${t('ضریب', 'Coeff')} ${n(coeff)}`}
                      </span>
                    </div>
                    <div className="jy-pl-cfg-controls">
                      <div className="jy-pl-lvl-group" role="group" aria-label={sub.shortFa}>
                        {(['weak', 'mid', 'strong'] as const).map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            className="jy-pl-lvl-btn"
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
                        <span>{t('هدف', 'Target')}</span>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={config.targetPercents[sub.id]}
                          onChange={(e) => setTargetPct(sub.id, Number(e.target.value))}
                        />
                        <span aria-hidden="true">%</span>
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 3. Burnout-Safe Catch-up Banner */}
      {plan.catchUp && (
        <section className="jy-pl-catchup" role="status" data-testid="planner-catchup-banner">
          <div className="jy-pl-catchup-row">
            <span className="jy-pl-catchup-badge" aria-hidden="true">
              <TriangleAlert size={19} />
            </span>
            <div className="jy-pl-catchup-body">
              <div className="jy-pl-catchup-head">
                <strong>{t('برنامهٔ جبران روزهای ازدست‌رفته', 'Missed-day catch-up plan')}</strong>
                <span className="jy-pl-catchup-metric">
                  +{n(plan.catchUp.extraMinutesPerDay)} {t('دقیقه در روز', 'min/day')}
                </span>
              </div>
              <p className="jy-pl-catchup-note">
                {isEn ? plan.catchUp.noteEn : plan.catchUp.noteFa}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 4. Today's Actionable Study Timeline */}
      <section className="jy-panel jy-pl-today-panel">
        <div className="jy-pl-section-head">
          <div>
            <h2 className="jy-pl-h2">
              <CheckCircle2 size={20} className="jy-pl-icon-mint" aria-hidden="true" />
              <span>{t('برنامهٔ پیشنهادی امروز', 'Today’s recommended session')}</span>
            </h2>
            <p className="jy-pl-sub">
              {plan.todayBlocks.length > 0
                ? t(
                    `مجموع ${fmtMins(todayTotalMinutes)} در ${n(plan.todayBlocks.length)} بلوک متمرکز · روی هر درس بزن تا مستقیم تست بزنی.`,
                    `${fmtMins(todayTotalMinutes)} across ${n(plan.todayBlocks.length)} focused blocks · jump straight into practice.`
                  )
                : t(
                    'امروز روز استراحت برنامه‌ریزی‌شده است تا بازدهی مغزت حفظ شود.',
                    'Today is your scheduled recovery day to preserve retention.'
                  )}
            </p>
          </div>
          {todayTotalMinutes > 0 && (
            <span className="jy-pl-total-readout">
              <Clock size={15} aria-hidden="true" />
              {fmtMins(todayTotalMinutes)}
            </span>
          )}
        </div>

        {plan.todayBlocks.length === 0 ? (
          <div className="jy-pl-rest-card">
            <p>
              {t(
                'امروز در برنامهٔ تو روز استراحت است. اگر انرژی داشتی فقط یک مرور سبک بزن یا در اتاق تمرکز نیم‌ساعت نکات کلیدی را ورق بزن.',
                'Today is a rest day. Recharge, or optionally do a brief spaced review.'
              )}
            </p>
            <div className="jy-pl-rest-actions">
              <button type="button" className="jy-pl-btn" onClick={onOpenReview}>
                {t('مرور سبک اختیاری', 'Optional light review')}
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Proportional Stacked Time Allocation Bar */}
            <div
              className="jy-pl-stackbar"
              role="img"
              aria-label={t('نمودار سهم زمانی بلوک‌های امروز', 'Today time allocation bar')}
            >
              {plan.todayBlocks.map((b) => {
                const pct = todayTotalMinutes > 0 ? (b.minutes / todayTotalMinutes) * 100 : 0;
                return (
                  <span
                    key={b.id}
                    className="jy-pl-stack-seg"
                    style={{
                      width: `${Math.max(6, pct)}%`,
                      backgroundColor: blockAccent(b),
                    }}
                    title={`${isEn ? b.titleEn : b.titleFa} — ${fmtMins(b.minutes)}`}
                  />
                );
              })}
            </div>

            <div className="jy-pl-blocks-wrap">
              {plan.todayBlocks.map((b, idx) => {
                const accent = blockAccent(b);
                const share =
                  todayTotalMinutes > 0 ? Math.round((b.minutes / todayTotalMinutes) * 100) : 0;
                return (
                  <div className="jy-pl-block" key={b.id}>
                    <span
                      className="jy-pl-block-num"
                      style={{
                        color: accent,
                        backgroundColor: `${accent}18`,
                      }}
                      aria-hidden="true"
                    >
                      {b.kind === 'mistakes' ? (
                        <RotateCcw size={18} />
                      ) : b.kind === 'review' ? (
                        <Flag size={18} />
                      ) : (
                        <span>{n(idx + 1)}</span>
                      )}
                    </span>
                    <div className="jy-pl-block-info">
                      <strong>{isEn ? b.titleEn : b.titleFa}</strong>
                      <div className="jy-pl-block-meta">
                        <span>{fmtMins(b.minutes)}</span>
                        <span className="jy-pl-sep" aria-hidden="true">|</span>
                        <span>{n(share)}٪ {t('از امروز', 'of today')}</span>
                        {b.coefficient !== undefined && (
                          <>
                            <span className="jy-pl-sep" aria-hidden="true">|</span>
                            <span>{t('ضریب', 'Coeff')} {n(b.coefficient)}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {b.kind === 'study' && b.subjectId !== 'review' && onOpenSubjectRoadmap && (
                        <button
                          type="button"
                          className="jy-pl-btn"
                          data-testid={`planner-block-roadmap-${b.subjectId}`}
                          onClick={() => onOpenSubjectRoadmap(b.subjectId as ArshadSubjectId)}
                        >
                          <Map size={14} aria-hidden="true" />
                          <span>{t('گام‌ها', 'Steps')}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        className="jy-pl-block-action"
                        onClick={() => launchBlockAction(b)}
                      >
                        <span>
                          {b.kind === 'mistakes'
                            ? t('رفع اشتباه', 'Fix')
                            : b.kind === 'review'
                            ? t('شروع مرور', 'Review')
                            : t('شروع تست', 'Drill')}
                        </span>
                        <ArrowIcon size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* 5. Interactive 7-Day Schedule Explorer */}
      <section className="jy-panel jy-pl-week-panel">
        <div className="jy-pl-section-head">
          <div>
            <h2 className="jy-pl-h2">
              <CalendarRange size={20} className="jy-pl-icon-accent" aria-hidden="true" />
              <span>{t('چشم‌انداز ۷ روز آینده', 'Next 7 days schedule')}</span>
            </h2>
            <p className="jy-pl-sub">
              {t(
                'روی هر روز کلیک کن تا جزئیات دقیق بلوک‌های همان روز را ببینی.',
                'Select any day to inspect its exact subject rotation and durations.'
              )}
            </p>
          </div>
          <span className="jy-pl-week-summary">
            <span>{n(plan.activeDaysPerWeek)} {t('روز مطالعه', 'active')}</span>
            <span className="jy-pl-sep" aria-hidden="true">|</span>
            <span>{n(7 - plan.activeDaysPerWeek)} {t('استراحت', 'off')}</span>
          </span>
        </div>

        {/* 7-Day Selector Strip */}
        <div className="jy-pl-week-strip" role="tablist" aria-label={t('روزهای هفته', 'Week days')}>
          {plan.weekPlan.map((d, idx) => {
            const isSelected = idx === selectedDayIdx;
            const dayTotal = d.blocks.reduce((sum, b) => sum + b.minutes, 0);
            return (
              <button
                key={d.date}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`jy-pl-wtab ${idx === 0 ? 'is-today' : ''} ${d.isFreeDay ? 'is-free' : ''}`}
                onClick={() => setSelectedDayIdx(idx)}
              >
                <span className="jy-pl-wtab-name">
                  {idx === 0
                    ? t('امروز', 'Today')
                    : isEn
                    ? WEEKDAY_SHORT_EN[d.weekday]
                    : WEEKDAY_SHORT_FA[d.weekday]}
                </span>
                <strong className="jy-pl-wtab-hrs">
                  {d.isFreeDay ? t('آزاد', 'Off') : fmtCompactHours(d.totalMinutes)}
                </strong>
                <span className="jy-pl-wtab-bar" aria-hidden="true">
                  {d.blocks.length > 0 ? (
                    d.blocks.map((b) => (
                      <i
                        key={b.id}
                        style={{
                          width: `${dayTotal > 0 ? Math.max(12, (b.minutes / dayTotal) * 100) : 100}%`,
                          backgroundColor: blockAccent(b),
                        }}
                      />
                    ))
                  ) : (
                    <i className="rest" />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Day Detailed View */}
        {selectedDay && (
          <div className="jy-pl-day-detail" role="tabpanel">
            <div className="jy-pl-day-detail-head">
              <div>
                <strong>
                  {selectedDayIdx === 0
                    ? t('امروز', 'Today')
                    : isEn
                    ? WEEKDAY_FULL_EN[selectedDay.weekday]
                    : WEEKDAY_FULL_FA[selectedDay.weekday]}
                </strong>
                <span className="jy-pl-day-detail-date">
                  <bdi dir="ltr">{fmtDate(selectedDay.date)}</bdi>
                </span>
              </div>
              <span className="jy-pl-day-detail-total">
                {selectedDay.isFreeDay
                  ? t('روز استراحت و بازیابی', 'Scheduled rest day')
                  : `${fmtMins(selectedDay.totalMinutes)} ${t('مطالعه', 'planned')}`}
              </span>
            </div>

            {selectedDay.blocks.length > 0 ? (
              <div className="jy-pl-day-chips">
                {selectedDay.blocks.map((b) => {
                  const accent = blockAccent(b);
                  return (
                    <button
                      key={b.id}
                      type="button"
                      className="jy-pl-day-slot"
                      onClick={() => launchBlockAction(b)}
                    >
                      <span
                        className="jy-pl-slot-bar"
                        style={{ backgroundColor: accent }}
                        aria-hidden="true"
                      />
                      <span className="jy-pl-slot-copy">
                        <strong>{isEn ? b.titleEn : b.titleFa}</strong>
                        <span>
                          {fmtMins(b.minutes)}
                          {b.coefficient !== undefined
                            ? ` · ${t('ضریب', 'Coeff')} ${n(b.coefficient)}`
                            : ''}
                        </span>
                      </span>
                      <ArrowIcon size={15} className="jy-pl-slot-arrow" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="jy-pl-day-rest">
                {t(
                  'در این روز تکلیف سنگینی در نظر گرفته نشده است تا با ذهن تازه به هفته ادامه بدهی.',
                  'No heavy study blocks scheduled so you can recover and consolidate.'
                )}
              </p>
            )}
          </div>
        )}
      </section>

      {/* 6. Strategic Command Deck: Priorities + Roadmap Timeline */}
      <div className="jy-pl-two">
        <section className="jy-panel">
          <div className="jy-pl-section-head compact">
            <div>
              <h2 className="jy-pl-h2-sm">
                <Target size={19} className="jy-pl-icon-accent" aria-hidden="true" />
                <span>{t('اولویت‌بندی ضریب × فاصله تا هدف', 'Priority (Coeff × Gap)')}</span>
              </h2>
              <p className="jy-pl-sub">
                {t(
                  'سهم هفتگی هر درس بر پایهٔ اثر آن در تراز نهایی گرایش تو.',
                  'Weekly time allocation weighted by exam impact and current gap.'
                )}
              </p>
            </div>
          </div>

          <div className="jy-pl-prio-list">
            {plan.priorities.map((pr) => {
              const barColor = pr.excluded
                ? 'transparent'
                : pr.usedRealData
                ? '#059669'
                : SUBJECT_ACCENT[pr.id] ?? '#0066D6';
              return (
                <div className={`jy-pl-prio-row ${pr.excluded ? 'excluded' : ''}`} key={pr.id}>
                  <div className="jy-pl-prio-top">
                    <div className="jy-pl-prio-name">
                      <strong>{isEn ? pr.shortEn : pr.shortFa}</strong>
                      <span className="jy-pl-prio-meta">
                        <span>{t('ضریب', 'c')} {n(pr.coefficient)}</span>
                        {!pr.excluded && (
                          <>
                            <span className="jy-pl-sep" aria-hidden="true">|</span>
                            <span>
                              {t('فعلی', 'now')} {n(Math.round(pr.currentEstimate))}٪
                              {' ← '}
                              {t('هدف', 'goal')} {n(pr.targetPercent)}٪
                            </span>
                          </>
                        )}
                        {pr.usedRealData && !pr.excluded && (
                          <>
                            <span className="jy-pl-sep" aria-hidden="true">|</span>
                            <span className="jy-pl-real-tag">{t('داده واقعی', 'Real data')}</span>
                          </>
                        )}
                      </span>
                    </div>
                    <span className="jy-pl-prio-share">
                      {pr.excluded ? (
                        t('خارج از گرایش', 'Excluded')
                      ) : (
                        <>
                          <span>{n(pr.sharePercent)}٪</span>
                          <span className="jy-pl-sep" aria-hidden="true">|</span>
                          <span>{fmtCompactHours(pr.weeklyMinutes)}/{t('هفته', 'wk')}</span>
                        </>
                      )}
                    </span>
                  </div>
                  <div className="jy-pl-prio-track">
                    <div
                      className="jy-pl-prio-fill"
                      style={{
                        width: `${pr.excluded ? 0 : Math.max(4, pr.sharePercent)}%`,
                        backgroundColor: barColor,
                      }}
                    />
                  </div>
                  {!pr.excluded && (onOpenSubjectRoadmap || onOpenReverse) && (
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {onOpenSubjectRoadmap && (
                        <button
                          type="button"
                          data-testid={`planner-prio-roadmap-${pr.id}`}
                          onClick={() => onOpenSubjectRoadmap(pr.id)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#D5E3EE] bg-white px-2.5 py-1 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#244766] dark:bg-[#13314B] dark:text-[#E6EDF3]"
                        >
                          <Map size={13} aria-hidden="true" />
                          <span>{t('مسیر درس', 'Steps')}</span>
                        </button>
                      )}
                      {onOpenReverse && (
                        <button
                          type="button"
                          data-testid={`planner-prio-reverse-${pr.id}`}
                          onClick={() => onOpenReverse(mapArshadSubjectToReverse(pr.id).gamesLink)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#D5E3EE] bg-white px-2.5 py-1 text-xs font-bold text-[#102B42] transition-colors hover:border-[#059669] hover:text-[#059669] dark:border-[#244766] dark:bg-[#13314B] dark:text-[#E6EDF3]"
                        >
                          <Gamepad2 size={13} aria-hidden="true" />
                          <span>{t('بازی بی‌قلم', 'Memory game')}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="jy-pl-legend">
            <span>
              <i style={{ backgroundColor: '#059669' }} aria-hidden="true" />
              {t('سبز: محاسبه‌شده از نتایج واقعی آزمون‌های تو', 'Green: computed from your real exam scores')}
            </span>
            <span>
              <i style={{ backgroundColor: '#0066D6' }} aria-hidden="true" />
              {t('سایر رنگ‌ها: بر اساس رنگ اختصاصی درس و سطح خوداظهاری', 'Subject colors: based on self-reported level')}
            </span>
          </div>
        </section>

        <section className="jy-panel">
          <div className="jy-pl-section-head compact">
            <div>
              <h2 className="jy-pl-h2-sm">
                <Compass size={19} className="jy-pl-icon-accent" aria-hidden="true" />
                <span>{t('نقشهٔ راه تا روز کنکور', 'Roadmap to exam day')}</span>
              </h2>
              <p className="jy-pl-sub">
                {t(
                  'تقسیم زمان باقی‌مانده به ۴ فاز تثبیت، تست، آزمون جامع و جمع‌بندی.',
                  'Your remaining window split into 4 disciplined preparation phases.'
                )}
              </p>
            </div>
          </div>

          {plan.milestones.length > 0 ? (
            <>
              <div className="jy-pl-phase-bar" aria-hidden="true">
                {plan.milestones.map((ms, i) => (
                  <span
                    key={ms.id}
                    className={`jy-pl-phase-seg phase-${i + 1}`}
                    style={{ width: `${phaseRatios[i] ?? 25}%` }}
                  />
                ))}
              </div>
              <ol className="jy-pl-timeline">
                {plan.milestones.map((ms, idx) => (
                  <li className={`jy-pl-ms-item ${idx === 0 ? 'active' : ''}`} key={ms.id}>
                    <span className="jy-pl-ms-step" aria-hidden="true">
                      {n(idx + 1)}
                    </span>
                    <div className="jy-pl-ms-body">
                      <div className="jy-pl-ms-head">
                        <strong>{isEn ? ms.titleEn : ms.titleFa}</strong>
                        <span className="jy-pl-ms-dur">
                          <span>{n(ms.days)} {t('روز', 'd')}</span>
                          <span className="jy-pl-sep" aria-hidden="true">|</span>
                          <span>{n(ms.studyHours)} {t('ساعت', 'h')}</span>
                        </span>
                      </div>
                      <p className="jy-pl-ms-dates">
                        <bdi dir="ltr">
                          {fmtDate(ms.startDate)} → {fmtDate(ms.endDate)}
                        </bdi>
                      </p>
                      <p className="jy-pl-ms-focus">{isEn ? ms.focusEn : ms.focusFa}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <div className="jy-pl-empty-roadmap">
              <div className="jy-pl-empty-steps" aria-hidden="true">
                <span>۱. {t('تثبیت پایه', 'Foundation')}</span>
                <span>۲. {t('تست هدفمند', 'Drills')}</span>
                <span>۳. {t('آزمون جامع', 'Mocks')}</span>
                <span>۴. {t('جمع‌بندی', 'Review')}</span>
              </div>
              <p>
                {t(
                  'برای احترام به دقت برنامه، تاریخ کنکور حدس زده نمی‌شود. تاریخ دقیق کنکور شمسی را ثبت کن تا فازبندی ماهانه و بودجه‌بندی ساعت مفید تا روز آزمون ساخته شود.',
                  'Exam dates are never guessed. Enter your exact Persian exam date to generate monthly milestones and final review.'
                )}
              </p>
              <button
                type="button"
                className="jy-pl-btn primary"
                onClick={openSettingsAndFocusDate}
              >
                <CalendarClock size={16} aria-hidden="true" />
                <span>{t('ثبت تاریخ کنکور و ساخت نقشه راه', 'Set exam date & build roadmap')}</span>
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
