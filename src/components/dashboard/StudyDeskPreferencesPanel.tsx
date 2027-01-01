import { useEffect, useState, type ReactNode } from 'react';
import { Bell, BookOpen, Check, Headphones, Moon, Palette, Sun, Timer } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type { StudyDeskPreferences } from '../../platform/preferences/study_preferences';

type Choice<T> = readonly [T, ReactNode];

function Options<T extends string | number>({ label, id, options, value, change, disabled }: {
  label: string; id: string; options: readonly Choice<T>[]; value: T; change: (value: T) => void; disabled?: boolean;
}) {
  return <fieldset disabled={disabled} className="min-w-0">
    <legend>{label}</legend>
    <div className="desk-options">
      {options.map(([key, text]) => <button key={key} type="button" data-testid={'settings-' + id + '-' + key}
        onClick={() => change(key)} aria-pressed={value === key}>
        {text}{value === key && <Check size={15} aria-hidden="true"/>}
      </button>)}
    </div>
  </fieldset>;
}

function Toggle({ label, hint, id, value, change, disabled }: {
  label: string; hint?: string; id: string; value: boolean; change: () => void; disabled?: boolean;
}) {
  const testId = 'settings-' + (id.startsWith('notif-cat-') ? id : 'toggle-' + id);
  return <div className="desk-pref-toggle">
    <div><label htmlFor={testId}>{label}</label>{hint && <div className="desk-caption" id={testId + '-hint'}>{hint}</div>}</div>
    <button type="button" data-testid={testId} id={testId} role="switch" aria-checked={value}
      aria-describedby={hint ? testId + '-hint' : undefined} disabled={disabled} onClick={change}><span /></button>
  </div>;
}

type PrefProps = {
  prefs: StudyDeskPreferences;
  save: (patch: Partial<StudyDeskPreferences>) => void;
  lang: LangMode;
};

export function Appearance({ prefs, save, lang, surface, onLanguage, onSurface, busy }: PrefProps & {
  surface: 'light' | 'dark' | 'sepia'; onLanguage: (mode: LangMode) => void;
  onSurface: (mode: 'light' | 'dark' | 'sepia') => void; busy: boolean;
}) {
  const t = (fa: string, en: string) => lang === 'en' ? en : fa;
  return <section className="desk-paper desk-panel desk-pref-block" aria-labelledby="settings-appearance-heading">
    <h2 className="uni-h3" id="settings-appearance-heading"><Palette />{t('ظاهر و زبان', 'Appearance & language')}</h2>
    <div className="desk-pref-grid">
      <Options label={t('پوستهٔ مطالعه', 'Study theme')} id="surface" value={surface} change={onSurface} disabled={busy}
        options={[['light', <><Sun size={18} />{t('روشن', 'Light')}</>], ['dark', <><Moon size={18} />{t('تاریک', 'Dark')}</>],
          ['sepia', <><BookOpen size={18} />{t('سپیا', 'Sepia')}</>]]} />
      <Options label={t('زبان رابط', 'Language')} id="lang" value={lang} change={onLanguage} disabled={busy}
        options={[['fa', <bdi lang="fa">فارسی</bdi>], ['bi', t('دوزبانه', 'Bilingual')], ['en', <bdi lang="en">English</bdi>]]} />
      <Options label={t('قلم دانشگاه', 'Typeface')} id="font" value={prefs.siteFont}
        change={siteFont => save({ siteFont })} options={[
          ['vazirmatn', <span className="font-preview-vazirmatn">{t('وزیرمتن', 'Vazirmatn')}</span>],
          ['mahin', <span className="font-preview-mahin">{t('ماهین', 'Mahin')}</span>],
          ['iransansx', <span className="font-preview-iransansx">{t('ایران‌سنس', 'IRANSansX')}</span>],
        ] as const}/>
      <Options label={t('فاصلهٔ خطوط متن', 'Line spacing')} id="density" value={prefs.readingDensity}
        change={readingDensity => save({ readingDensity })} options={[
          ['compact', t('فشرده', 'Compact')], ['comfortable', t('معمولی', 'Regular')], ['spacious', t('باز', 'Relaxed')],
        ] as const} />
      <Options label={t('اندازهٔ فرمول‌ها', 'Formula size')} id="formula" value={prefs.formulaScale}
        change={formulaScale => save({ formulaScale })} options={[['normal', t('معمولی', 'Normal')], ['large', t('بزرگ', 'Large')]] as const} />
      <div className="desk-preview">
        <strong>{t('پیش‌نمایش خواندن', 'Reading preview')}</strong>
        <p>{t('برای محاسبهٔ گشتاور، اندازهٔ نیرو را در فاصلهٔ عمودی خط اثر آن تا محور ضرب می‌کنیم.', 'Multiply the force by the perpendicular distance from its line of action to the axis to find the moment.')}</p>
        <bdi dir="ltr" className="katex">M = F × d</bdi>
      </div>
    </div>
    <Toggle id="reduced-motion" label={t('کاهش حرکت و پویانمایی', 'Reduce motion')} value={prefs.reducedMotionOverride}
      change={() => save({ reducedMotionOverride: !prefs.reducedMotionOverride })} />
    <Toggle id="shortcuts" label={t('میان‌بر جست‌وجوی دانشگاه', 'University search shortcut')} hint="Ctrl + K / ⌘ + K"
      value={prefs.keyboardShortcutsEnabled} change={() => save({ keyboardShortcutsEnabled: !prefs.keyboardShortcutsEnabled })} />
    <Toggle id="sound" label={t('جلوه‌های صوتی اعلان‌ها', 'Notification sound effects')} value={prefs.soundEffectsEnabled}
      change={() => save({ soundEffectsEnabled: !prefs.soundEffectsEnabled })} />
  </section>;
}

export function StudyPlan({ prefs, save, lang }: PrefProps) {
  const t = (fa: string, en: string) => lang === 'en' ? en : fa;
  const num = (value: number) => value.toLocaleString(t('fa-IR','en-US'));
  const amounts = <T extends number>(values: readonly T[]) => values.map(v => [v, num(v)] as const);
  return <>
    <section className="desk-paper desk-panel desk-pref-block">
      <h2 className="uni-h3" id="settings-focus-heading"><Timer />{t('برنامهٔ روزانه', 'Daily plan')}</h2>
      <div className="desk-pref-grid">
        <Options id="goal-mins" label={t('هدف روزانهٔ تمرکز (دقیقه)', 'Daily focus goal (min)')} value={prefs.dailyStudyMinutesGoal}
          options={amounts([15,30,45,60,90] as const)} change={dailyStudyMinutesGoal => save({ dailyStudyMinutesGoal })} />
        <Options id="rest-day" label={t('روز استراحت هفتگی', 'Weekly rest day')} value={prefs.weeklyRestDay}
          options={[['none', t('ندارم','None')], ['thu', t('پنجشنبه','Thursday')], ['fri', t('جمعه','Friday')]] as const}
          change={weeklyRestDay => save({ weeklyRestDay })}/>
        <Options id="focus-mins" label={t('هر نوبت تمرکز (دقیقه)', 'Focus duration (min)')} value={prefs.focusSessionMinutes}
          options={amounts([25,40,50] as const)} change={focusSessionMinutes => save({ focusSessionMinutes })}/>
        <Options id="break-mins" label={t('استراحت کوتاه (دقیقه)', 'Short break (min)')} value={prefs.breakSessionMinutes}
          options={amounts([5,10,15] as const)} change={breakSessionMinutes => save({ breakSessionMinutes })}/>
      </div>
      <div className="desk-caption">{t('زمان‌های جدید از نوبت بعدی اتاق تمرکز اعمال می‌شوند. استراحت بلند پومودورو پس از چهار دور، ۱۵ دقیقه است.',
        'Durations apply to new focus sessions. Every fourth Pomodoro break lasts 15 minutes.')}</div>
    </section>
    <section className="desk-paper desk-panel desk-pref-block">
      <h2 id="settings-study-heading" className="uni-h3"><Headphones />{t('مرور و پادکست', 'Review & podcasts')}</h2>
      <div className="desk-pref-grid">
        <Options id="review-target" label={t('سقف نمایش صف مرور', 'Daily review queue limit')} value={prefs.dailyReviewTarget}
          options={amounts([5,10,20,30] as const)} change={dailyReviewTarget => save({ dailyReviewTarget })}/>
        <Options id="speed" label={t('سرعت پادکست درس چوپرا', 'Chopra podcast speed')} value={prefs.defaultPlaybackRate}
          options={([0.75,1,1.25,1.5] as const).map(v => [v, <bdi dir="ltr">{num(v)}×</bdi>] as const)}
          change={defaultPlaybackRate => save({ defaultPlaybackRate })}/>
      </div>
      <Toggle id="auto-jump" label={t('بازگشت به بخش قبلی درس چوپرا', 'Resume the last Chopra reading section')}
        value={prefs.autoJumpReadingPart} change={() => save({ autoJumpReadingPart: !prefs.autoJumpReadingPart })}/>
      <Toggle id="auto-cue" label={t('ادامهٔ پادکست از زمان ذخیره‌شده', 'Cue the last podcast position')}
        hint={t('پخش با انتخاب خودت شروع می‌شود.', 'Playback starts when you press play.')}
        value={prefs.autoCuePodcast} change={() => save({ autoCuePodcast: !prefs.autoCuePodcast })}/>
    </section>
  </>;
}

const permission = () => typeof Notification === 'undefined' ? 'unsupported' : Notification.permission;

export function NotificationOptions({ prefs, save, lang }: PrefProps) {
  const t = (fa: string, en: string) => lang === 'en' ? en : fa;
  const [access, setAccess] = useState(permission);
  const [pending, setPending] = useState(false);
  const [denied, setDenied] = useState(false);
  useEffect(() => {
    const refresh = () => setAccess(permission());
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, []);
  const desktop = prefs.notificationsBrowserPushEnabled && access === 'granted';
  async function toggleDesktop() {
    setPending(true);
    setDenied(false);
    try {
      const next = access === 'granted' ? access : await Notification.requestPermission();
      setAccess(next);
      if (next === 'granted') save({ notificationsBrowserPushEnabled: !desktop });
      else setDenied(true);
    } catch {
      setDenied(true);
    } finally {
      setPending(false);
    }
  }
  const hourFields = [
    ['notificationsQuietStartHour','start', t('از ساعت','From')],
    ['notificationsQuietEndHour','end', t('تا ساعت','Until')],
  ] as const;
  const categories = [
    ['announcement',t('اطلاعیه‌های دانشگاه','Announcements')], ['academic',t('درس‌ها و مرور','Study & review')],
    ['exam',t('آزمون‌ها','Exams')], ['security',t('امنیت حساب','Account security')], ['system',t('سیستم و پشتیبان‌گیری','System & backups')],
  ] as const;
  return <section data-testid="settings-notifications-section" className="desk-paper desk-panel desk-pref-block">
    <h2 className="uni-h3" id="settings-notifications-heading"><Bell />{t('تنظیمات اعلان‌ها','Notification preferences')}</h2>
    <Toggle id="notif-master" label={t('دریافت اعلان‌ها', 'Enable notifications')} value={prefs.notificationsEnabled}
      change={() => save({ notificationsEnabled: !prefs.notificationsEnabled })}/>
    <fieldset className="desk-notice-options" disabled={!prefs.notificationsEnabled}>
      <Toggle id="notif-toast" label={t('نمایش پیام روی صفحه', 'On-screen alerts')} value={prefs.notificationsToastEnabled}
        change={() => save({ notificationsToastEnabled: !prefs.notificationsToastEnabled })}/>
      <Toggle id="notif-sound" label={t('صدای اعلان جدید', 'New notification chime')} value={prefs.notificationsSoundEnabled}
        hint={!prefs.soundEffectsEnabled ? t('جلوه‌های صوتی در بخش ظاهر خاموش است.', 'Enable sound effects under Appearance first.') : undefined}
        change={() => save({ notificationsSoundEnabled: !prefs.notificationsSoundEnabled })}/>
      <Toggle id="notif-browser" label={t('اعلان مرورگر', 'Browser notifications')} value={desktop}
        disabled={pending || access === 'unsupported' || access === 'denied'} change={toggleDesktop}
        hint={access === 'unsupported' ? t('مرورگر از اعلان پشتیبانی نمی‌کند.', 'Browser notifications unavailable.')
          : access === 'denied' ? t('اجازهٔ اعلان را در تنظیمات سایت فعال کن.', 'Unblock notifications in browser site settings.')
          : denied ? t('مجوز اعلان صادر نشد.', 'Permission not granted.') : undefined}/>
      <Toggle id="notif-quiet" label={t('ساعت سکوت', 'Quiet hours')} value={prefs.notificationsQuietHoursEnabled}
        change={() => save({ notificationsQuietHoursEnabled: !prefs.notificationsQuietHoursEnabled })}/>
      {prefs.notificationsQuietHoursEnabled && <>
        <div className="desk-pref-grid">
          {hourFields.map(([key, id, label]) => <label key={id}>{label}
            <select data-testid={'settings-quiet-' + id} className="desk-field" dir="ltr" value={prefs[key]} onChange={e => save({ [key]: Number(e.target.value) })}>
              {Array.from({length:24}, (_,hour) => <option key={hour} value={hour}>{hour.toLocaleString(t('fa-IR','en-US'), {minimumIntegerDigits:2})}{t(':۰۰',':00')}</option>)}
            </select>
          </label>)}
        </div>
        {prefs.notificationsQuietStartHour === prefs.notificationsQuietEndHour && <div role="alert">{t('برای فعال شدن سکوت دو ساعت متفاوت انتخاب کن.', 'Choose different hours to silence notifications.')}</div>}
      </>}
      <h3>{t('موضوع اعلان‌ها','Categories')}</h3>
      {categories.map(([key, label]) => <Toggle key={key} id={'notif-cat-' + key} label={label}
        value={prefs.notificationsCategories[key]} change={() => save({notificationsCategories: {
          ...prefs.notificationsCategories, [key]: !prefs.notificationsCategories[key],
        }})} />)}
    </fieldset>
  </section>;
}
