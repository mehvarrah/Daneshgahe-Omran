import { useEffect, useState } from 'react';
import type { LangMode } from '../../contracts/app';
import { Bell, CheckCircle2, Cloud, Palette, Settings2, ShieldCheck, UserRound } from 'lucide-react';
import type { StudyDeskSettingsPanelProps } from './desk_types';
import { HOME_FACULTIES_LITE } from '../../data/home_catalog_lite';
import type { StudyDeskPreferences } from '../../platform/preferences/study_preferences';
import { readGuestAvatarUrl, writeGuestAvatarUrl } from '../../platform/media/profile_avatars';
import { useAccountSession } from '../account/AccountSessionContext';
import { isGoogleAvatarUrl, useOptionalCloudAuth } from '../account/CloudAuthContext';
import { ProfileAvatarPicker } from './ProfileAvatarPicker';
import { StudyDeskSecurityPanel } from './StudyDeskSecurityPanel';
import { Appearance, StudyPlan, NotificationOptions } from './StudyDeskPreferencesPanel';

const pages = [
  ['profile', UserRound, 'پروفایل', 'Profile'],
  ['appearance', Palette, 'ظاهر و زبان', 'Appearance'],
  ['study', Settings2, 'مطالعه', 'Study plan'],
  ['notifications', Bell, 'اعلان‌ها', 'Notifications'],
  ['security', ShieldCheck, 'امنیت و داده‌ها', 'Security & data'],
] as const;


export type { StudyDeskSettingsPanelProps } from './desk_types';

export function StudyDeskSettingsPanel(props: StudyDeskSettingsPanelProps) {
  const { langMode, studyPrefs, deskSurface, theme, page } = props;
  const { user, profile, updateProfile, authEnabled, refreshLearningDetails } = useAccountSession();
  const cloud = useOptionalCloudAuth();
  const google = !user && cloud?.isSignedIn ? cloud.user : null;
  const student = profile ?? google;
  const email = user?.email ?? google?.email;
  const isFa = langMode !== 'en';
  const t = (fa: string, en: string) => isFa ? fa : en;
  const [name, setName] = useState(student?.displayName ?? '');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ok: boolean; message: string} | null>(null);

  useEffect(() => { setName(student?.displayName ?? ''); }, [student?.displayName]);
  useEffect(() => {
    if (!notice?.ok) return;
    const timeout = setTimeout(() => setNotice(null), 2800);
    return () => clearTimeout(timeout);
  }, [notice]);

  function report(ok: boolean, account = false) {
    setNotice({ ok, message: ok
      ? account ? t('در حساب ذخیره شد.', 'Saved to account.') : t('روی این دستگاه ذخیره شد.', 'Saved on this device.')
      : t('ذخیره کامل نشد. دوباره تلاش کن.', 'Could not save. Please retry.') });
    return ok;
  }
  async function persist(action: () => Promise<boolean>) {
    setBusy(true);
    setNotice(null);
    try {
      return report(await action(), !!student);
    } catch {
      return report(false);
    } finally {
      setBusy(false);
    }
  }
  function saveProfile(patch: { displayName?: string; activeFacultyId?: string | null; preferredLang?: LangMode }) {
    return persist(async () => google ? cloud!.updateCloudProfile(patch) : (await updateProfile(patch)).ok);
  }
  function saveAvatar(avatarUrl: string | null) {
    if (user) return persist(async () => (await updateProfile({ avatarUrl })).ok);
    writeGuestAvatarUrl(avatarUrl);
    const saved = readGuestAvatarUrl() === avatarUrl;
    if (saved) props.onGuestAvatarChange?.(avatarUrl);
    return report(saved);
  }

  const options = {
    lang: langMode, prefs: studyPrefs,
    save: (patch: Partial<StudyDeskPreferences>) => {
      const saved = props.onUpdateStudyPrefs(patch);
      report(saved);
      if (user && patch.dailyReviewTarget) {
        void refreshLearningDetails(patch.dailyReviewTarget).then(ok => {
          if (!ok) setNotice({ ok, message: t('صف مرور به‌روزرسانی نشد.', 'Could not refresh the review queue.') });
        });
      }
    },
  };
  return <div data-testid="study-desk-settings-panel" className="desk-stack desk-settings">
    <nav className="desk-settings-nav desk-paper" aria-label={t('بخش‌های تنظیمات','Settings sections')}>
      {pages.map(([key, Icon, fa, en]) => <button key={key} type="button" aria-current={page === key ? 'page' : undefined}
        data-testid={'settings-page-' + key} onClick={() => {
          props.onSelectPage(key);
          setNotice(null);
        }}>
        <Icon size={18} />{t(fa,en)}
      </button>)}
    </nav>
    {notice && <div data-testid="settings-saved-notice" className="desk-feedback" role={notice.ok ? 'status' : 'alert'}>
      {notice.ok && <CheckCircle2 size={18} />}{notice.message}
    </div>}
    {page === 'profile' && <section className="desk-paper desk-panel desk-pref-block" aria-labelledby="settings-profile-heading">
      <h2 className="uni-h3" id="settings-profile-heading"><UserRound />{t('پروفایل من','My profile')}</h2>
      {student ? <>
        <div className="desk-list-row">
          {google && isGoogleAvatarUrl(google.avatarUrl) && <img alt="" referrerPolicy="no-referrer" src={google.avatarUrl!} width="56" height="56" className="rounded-full" />}
          <bdi dir="ltr">{email}</bdi>
          {google ? <span className="desk-link"><Cloud size={18}/>{t('حساب ابری','Cloud account')}</span>
            : user?.emailVerified && <span className="desk-caption">{t('ایمیل تأیید شده','Email verified')}</span>}
        </div>
        <div className="desk-pref-grid">
          <form onSubmit={e => { e.preventDefault(); if (name.trim()) void saveProfile({ displayName: name.trim() }); }}>
            <label htmlFor="settings-display-name">{t('نام نمایشی','Display name')}</label>
            <div className="flex gap-2">
              <input id="settings-display-name" data-testid="settings-display-name-input" className="desk-field" dir="auto"
                value={name} maxLength={80} onChange={e => setName(e.target.value)} required />
              <button type="submit" data-testid="settings-save-name-btn" className="desk-primary" disabled={busy || !name.trim()}>{t('ذخیره','Save')}</button>
            </div>
          </form>
          <label className="min-w-0">{t('دانشکدهٔ فعال','Active faculty')}
            <select data-testid="settings-active-faculty-select" className="desk-field" disabled={busy}
              value={student.activeFacultyId ?? ''} onChange={e => void saveProfile({ activeFacultyId: e.target.value || null })}>
              <option value="">{t('آخرین دانشکدهٔ مطالعه‌شده','Last studied faculty')}</option>
              {HOME_FACULTIES_LITE.map(f => <option value={f.id} key={f.id}>{t(f.titleFa, f.titleEn)}</option>)}
            </select>
          </label>
        </div>
      </> : <div className="desk-local-info">
        <div><strong>{t('دانشجوی مهمان','Guest student')}</strong>
          <p className="uni-muted">{t('تصویر و تنظیماتت در همین مرورگر ذخیره می‌شوند.', 'Your picture and preferences are stored in this browser.')}</p>
        </div>
        {(authEnabled || cloud) && <button type="button" className="desk-soft" onClick={props.onOpenAuthModal}>{t('ورود / ثبت‌نام','Sign in / Sign up')}</button>}
      </div>}
      {!google && <ProfileAvatarPicker langMode={langMode} currentAvatarUrl={user ? profile?.avatarUrl ?? null : props.guestAvatarUrl ?? null}
        displayName={student?.displayName} email={email} isSepia={deskSurface === 'sepia'} disabled={busy} onSelectAvatar={saveAvatar}/>}
      {google && <div className="desk-local-info">
        <div><strong>{t('همگام‌سازی ابری','Cloud sync')}</strong>
          <p className="uni-muted">{cloud?.lastSyncedAt
            ? t('آخرین همگام‌سازی ', 'Last synced ') + new Date(cloud.lastSyncedAt).toLocaleString(t('fa-IR','en-US'))
            : t('هنوز تأیید همگام‌سازی دریافت نشده است.', 'Waiting for sync confirmation.')}</p>
        </div>
        <button type="button" className="desk-soft" disabled={busy || cloud?.syncing} onClick={() => void persist(() => cloud!.syncNow())}>
          {t('همگام‌سازی','Sync now')}
        </button>
      </div>}
    </section>}
    {page === 'appearance' && <Appearance {...options} busy={busy} surface={deskSurface === 'sepia' ? 'sepia' : theme}
      onSurface={mode => void persist(() => props.onSelectSurface(mode))}
      onLanguage={mode => {
        props.onLangModeChange?.(mode);
        if (student) void saveProfile({ preferredLang: mode });
      }}/>}
    {page === 'study' && <StudyPlan {...options}/>}
    {page === 'notifications' && <NotificationOptions {...options}/>}
    {page === 'security' && <StudyDeskSecurityPanel {...props}/>}
  </div>;
}
