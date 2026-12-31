import React, { useEffect, useRef, useState } from 'react';
import { Check, KeyRound, LogIn, MailCheck, ShieldCheck, UserPlus, X } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { DEFAULT_PROFILE_AVATARS } from '../../platform/media/profile_avatars';
import { useAccountSession } from '../account/AccountSessionContext';
import { useOptionalCloudAuth } from '../account/CloudAuthContext';
import { localizeApiFailureMessage, type ApiFailure } from '../../platform/storage/account_api';

type AuthTab = 'login' | 'register' | 'verify' | 'reset';

export interface AuthModalProps {
  isOpen: boolean;
  langMode: LangMode;
  onClose: () => void;
  onLoginSuccess?: () => void;
  /** Tab to open on (e.g. from an email link). */
  initialTab?: AuthTab;
  /** One-time code carried by the email link; hidden from the user. */
  initialToken?: string | null;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  langMode,
  onClose,
  onLoginSuccess,
  initialTab,
  initialToken,
}) => {
  const { login, register, updateProfile, verifyEmail, forgotPassword, resendVerificationEmail, resetPassword } =
    useAccountSession();
  const cloudAuth = useOptionalCloudAuth();
  const [googleBusy, setGoogleBusy] = useState(false);
  const isFa = langMode !== 'en';
  const showApiError = (res: ApiFailure) =>
    setErrorMsg(localizeApiFailureMessage(res, isFa ? 'fa' : 'en'));

  const [tab, setTab] = useState<AuthTab>(initialTab ?? 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState<string | null>(
    DEFAULT_PROFILE_AVATARS[0]?.url ?? null
  );
  const [token, setToken] = useState(initialToken ?? '');
  const cameFromEmailLink = Boolean(initialToken);
  const autoVerifyStartedRef = useRef(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (initialTab) setTab(initialTab);
    if (initialToken) setToken(initialToken);
  }, [isOpen, initialTab, initialToken]);

  // Email verification link: confirm automatically, no code to copy/paste.
  useEffect(() => {
    if (!isOpen || initialTab !== 'verify' || !initialToken) return;
    if (autoVerifyStartedRef.current) return;
    autoVerifyStartedRef.current = true;
    setBusy(true);
    void verifyEmail(initialToken.trim())
      .then((res) => {
        if (!res.ok) {
          showApiError(res);
          return;
        }
        setToken('');
        setInfoMsg(
          isFa
            ? 'ایمیل شما با موفقیت تأیید شد. اکنون می‌توانید وارد حساب خود شوید.'
            : 'Your email has been verified. You can now sign in.'
        );
        setTab('login');
      })
      .finally(() => setBusy(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialTab, initialToken]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const switchTab = (next: AuthTab) => {
    setTab(next);
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);

    try {
      if (tab === 'login') {
        const res = await login(email.trim(), password);
        if (!res.ok) {
          showApiError(res);
          return;
        }
        setPassword('');
        onClose();
        onLoginSuccess?.();
        return;
      }

      if (tab === 'register') {
        const trimmedEmail = email.trim();
        const res = await register({
          email: trimmedEmail,
          password,
          displayName: displayName.trim() || undefined,
        });
        if (!res.ok) {
          showApiError(res);
          return;
        }
        // Attempt instant sign-in right after registration when email verification is not enforced
        const autoLogin = await login(trimmedEmail, password);
        setPassword('');
        if (autoLogin.ok) {
          if (selectedAvatarUrl) {
            await updateProfile({ avatarUrl: selectedAvatarUrl });
          }
          onClose();
          onLoginSuccess?.();
          return;
        }
        setInfoMsg(
          isFa
            ? 'درخواست ثبت‌نام دریافت شد. اگر ایمیل قابل ثبت باشد، لینک تأیید به ایمیل شما ارسال شده است؛ روی همان لینک کلیک کنید.'
            : res.message
        );
        return;
      }

      if (tab === 'verify') {
        const res = await verifyEmail(token.trim());
        if (!res.ok) {
          showApiError(res);
          return;
        }
        setToken('');
        setInfoMsg(
          isFa
            ? 'ایمیل شما با موفقیت تأیید شد. اکنون می‌توانید وارد حساب خود شوید.'
            : 'Your email has been verified. You can now sign in.'
        );
        setTab('login');
        return;
      }

      if (tab === 'reset') {
        if (token.trim().length > 0) {
          const res = await resetPassword(token.trim(), password);
          if (!res.ok) {
            showApiError(res);
            return;
          }
          setToken('');
          setPassword('');
          setInfoMsg(
            isFa
              ? 'گذرواژه تغییر کرد و همهٔ نشست‌های قبلی بسته شدند. اکنون وارد شوید.'
              : 'Password updated and all prior sessions revoked. Please sign in.'
          );
          setTab('login');
        } else {
          const res = await forgotPassword(email.trim());
          if (!res.ok) {
            showApiError(res);
            return;
          }
          setInfoMsg(
            isFa
              ? 'اگر حساب فعالی با این ایمیل وجود داشته باشد، لینک بازیابی به ایمیل شما ارسال شده است؛ روی همان لینک کلیک کنید.'
              : res.message
          );
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMsg(
        isFa
          ? 'اول نشانی ایمیل خود را وارد کنید تا لینک تأیید دوباره ارسال شود.'
          : 'Enter your email address first so we can resend the confirmation link.'
      );
      return;
    }
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      const res = await resendVerificationEmail(trimmedEmail);
      if (!res.ok) {
        showApiError(res);
        return;
      }
      setInfoMsg(
        isFa
          ? 'اگر حسابی با این ایمیل در انتظار تأیید باشد، لینک تأیید تازه‌ای به ایمیل شما ارسال شده است؛ روی همان لینک کلیک کنید.'
          : 'If an account with this email is awaiting confirmation, a fresh confirmation link has been sent to your email.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="omran-auth-modal-title"
      data-testid="auth-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C2133]/60 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-[#173B59]/15 dark:border-white/15 bg-white dark:bg-[#102233] text-[#0F273B] dark:text-[#EDF4FA] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#173B59]/10 dark:border-white/10">
          <div className="min-w-0">
            <h2 id="omran-auth-modal-title" className="text-lg font-bold">
              {isFa ? 'حساب کاربری دانشگاه عمران' : 'Student Account'}
            </h2>
            <p className="text-xs text-[#4B6170] dark:text-[#9BB2C4] mt-0.5">
              {isFa
                ? 'پیشرفت مطالعه، یادداشت‌ها و پروژه‌های شما در همهٔ دستگاه‌ها ذخیره می‌شود'
                : 'Save your study progress, notes & projects across devices'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isFa ? 'بستن پنجره' : 'Close dialog'}
            className="min-h-[44px] min-w-[44px] rounded-xl grid place-items-center text-[#4B6170] hover:text-[#0F273B] dark:text-[#9BB2C4] dark:hover:text-white hover:bg-[#173B59]/8 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {cloudAuth && (
          <div className="px-5 pt-4 space-y-3">
            <button
              type="button"
              data-testid="auth-google-signin-btn"
              disabled={busy || googleBusy}
              onClick={async () => {
                setErrorMsg(null);
                setInfoMsg(null);
                setGoogleBusy(true);
                try {
                  const ok = await cloudAuth.signInWithGoogleAccount();
                  if (ok) {
                    onClose();
                    onLoginSuccess?.();
                  }
                } finally {
                  setGoogleBusy(false);
                }
              }}
              className="w-full min-h-[46px] rounded-xl border border-[#173B59]/20 dark:border-white/20 bg-white dark:bg-[#0B1722] hover:bg-[#F4F7FA] dark:hover:bg-[#142A3E] disabled:opacity-60 text-[#0F273B] dark:text-white font-bold text-sm inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              <span>
                {googleBusy
                  ? isFa
                    ? 'در حال ورود...'
                    : 'Signing in...'
                  : isFa
                    ? 'ورود با حساب گوگل'
                    : 'Continue with Google'}
              </span>
            </button>
            {cloudAuth.error && (
              <div
                role="alert"
                className="rounded-xl border border-red-300 dark:border-red-800/70 bg-red-50 dark:bg-red-950/40 px-3.5 py-2 text-xs text-red-900 dark:text-red-200"
              >
                {cloudAuth.error}
              </div>
            )}
            <div className="flex items-center gap-3 text-[11px] text-[#4B6170] dark:text-[#9BB2C4]">
              <span className="h-px flex-1 bg-[#173B59]/12 dark:bg-white/12" />
              <span>{isFa ? 'یا با ایمیل و گذرواژه' : 'or with email & password'}</span>
              <span className="h-px flex-1 bg-[#173B59]/12 dark:bg-white/12" />
            </div>
          </div>
        )}

        <div className="px-5 pt-3">
          <div
            role="tablist"
            aria-label={isFa ? 'عملیات حساب کاربری' : 'Account actions'}
            className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#F0F4F8] dark:bg-[#0B1722]"
          >
            {(
              [
                { id: 'login', labelFa: 'ورود', labelEn: 'Sign in' },
                { id: 'register', labelFa: 'ثبت‌نام', labelEn: 'Sign up' },
                { id: 'verify', labelFa: 'تأیید', labelEn: 'Verify' },
                { id: 'reset', labelFa: 'بازیابی', labelEn: 'Reset' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => switchTab(item.id)}
                className={`min-h-[40px] px-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  tab === item.id
                    ? 'bg-white dark:bg-[#17324A] text-[#0F273B] dark:text-white shadow-xs'
                    : 'text-[#4B6170] dark:text-[#9BB2C4] hover:text-[#0F273B] dark:hover:text-white'
                }`}
              >
                {isFa ? item.labelFa : item.labelEn}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-red-300 dark:border-red-800/70 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-sm text-red-900 dark:text-red-200"
            >
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div
              role="status"
              className="rounded-xl border border-emerald-300 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/35 px-3.5 py-2.5 text-sm text-emerald-900 dark:text-emerald-200"
            >
              {infoMsg}
            </div>
          )}

          {tab === 'register' && (
            <div className="space-y-3.5">
              <div>
                <label
                  htmlFor="auth-display-name"
                  className="block text-sm font-medium mb-1.5 text-[#173B59] dark:text-[#CBE0F2]"
                >
                  {isFa ? 'نام کاربری / نام نمایشی (اختیاری)' : 'Username / Display name (optional)'}
                </label>
                <input
                  id="auth-display-name"
                  data-testid="auth-display-name-input"
                  type="text"
                  maxLength={80}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={isFa ? 'مثلاً: سارا محمدی' : 'e.g. Sara Mohammadi'}
                  className="w-full min-h-[44px] rounded-xl border border-[#173B59]/20 dark:border-white/20 bg-white dark:bg-[#0B1722] px-3.5 text-base focus-visible:outline-2 focus-visible:outline-[#0066D6]"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#173B59] dark:text-[#CBE0F2]">
                    {isFa ? 'تصویر پروفایل پیش‌فرض (قابل تغییر در تنظیمات)' : 'Profile avatar (changeable anytime)'}
                  </span>
                </div>
                <div
                  role="radiogroup"
                  aria-label={isFa ? 'انتخاب تصویر پروفایل هنگام ثبت‌نام' : 'Choose profile avatar'}
                  className="grid grid-cols-6 gap-2"
                >
                  {DEFAULT_PROFILE_AVATARS.map((preset) => {
                    const active = selectedAvatarUrl === preset.url;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        data-testid={`auth-avatar-preset-${preset.id}`}
                        title={isFa ? `${preset.labelFa} — ${preset.roleFa}` : `${preset.labelEn} — ${preset.roleEn}`}
                        onClick={() => setSelectedAvatarUrl(preset.url)}
                        className={`relative rounded-full p-0.5 transition-transform cursor-pointer hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-[#0066D6] ${
                          active
                            ? 'ring-2 ring-[#0066D6] dark:ring-[#7CC4FF]'
                            : 'ring-1 ring-[#173B59]/15 dark:ring-white/15 opacity-80 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={isFa ? preset.labelFa : preset.labelEn}
                          width={44}
                          height={44}
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full aspect-square rounded-full object-cover"
                        />
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute -bottom-0.5 -end-0.5 w-4 h-4 rounded-full bg-[#0066D6] text-white grid place-items-center ring-2 ring-white dark:ring-[#102233]"
                          >
                            <Check className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {(tab === 'login' || tab === 'register' || (tab === 'verify' && !cameFromEmailLink) || (tab === 'reset' && !(cameFromEmailLink && token.trim().length > 0))) && (
            <div>
              <label
                htmlFor="auth-email"
                className="block text-sm font-medium mb-1.5 text-[#173B59] dark:text-[#CBE0F2]"
              >
                {isFa ? 'نشانی ایمیل' : 'Email address'}
              </label>
              <input
                id="auth-email"
                data-testid="auth-email-input"
                type="email"
                dir="ltr"
                required={tab === 'login' || tab === 'register' || (tab === 'reset' && token.trim().length === 0)}
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="w-full min-h-[44px] rounded-xl border border-[#173B59]/20 dark:border-white/20 bg-white dark:bg-[#0B1722] px-3.5 text-base focus-visible:outline-2 focus-visible:outline-[#0066D6]"
              />
            </div>
          )}

          {(tab === 'verify' || tab === 'reset') && cameFromEmailLink && token.trim().length > 0 && (
            <p className="text-sm leading-relaxed text-[#4B6170] dark:text-[#9BB2C4]">
              {tab === 'verify'
                ? isFa
                  ? 'لینک تأیید ایمیل شما دریافت شد؛ نیازی به وارد کردن هیچ کدی نیست.'
                  : 'Your email confirmation link was received; no code to enter.'
                : isFa
                  ? 'لینک بازیابی شما دریافت شد؛ فقط گذرواژهٔ جدید را انتخاب کنید.'
                  : 'Your recovery link was received; just choose a new password.'}
            </p>
          )}

          {(tab === 'verify' || tab === 'reset') && !(cameFromEmailLink && token.trim().length > 0) && (
            <div>
              <label
                htmlFor="auth-token"
                className="block text-sm font-medium mb-1.5 text-[#173B59] dark:text-[#CBE0F2]"
              >
                {tab === 'verify'
                  ? isFa
                    ? 'کد تأیید ایمیل'
                    : 'Email confirmation code'
                  : isFa
                    ? 'کد بازیابی (فقط اگر لینک ایمیل باز نشد)'
                    : 'Recovery code (only if the email link did not open)'}
              </label>
              <input
                id="auth-token"
                type="text"
                dir="ltr"
                required={tab === 'verify'}
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder={isFa ? 'کد داخل ایمیل را اینجا بچسبانید' : 'Paste the code from your email'}
                className="w-full min-h-[44px] rounded-xl border border-[#173B59]/20 dark:border-white/20 bg-white dark:bg-[#0B1722] px-3.5 text-base font-mono focus-visible:outline-2 focus-visible:outline-[#0066D6]"
              />
            </div>
          )}

          {(tab === 'verify' || tab === 'reset') && !cameFromEmailLink && (
            <p className="text-sm leading-relaxed text-[#4B6170] dark:text-[#9BB2C4]">
              {tab === 'verify'
                ? isFa
                  ? 'ساده‌ترین راه: روی لینک تأییدی که به ایمیل شما فرستاده شده کلیک کنید. اگر لینک باز نشد، کد داخل همان ایمیل را اینجا بچسبانید.'
                  : 'Easiest: click the confirmation link in your email. If it does not open, paste the code from that email here.'
                : isFa
                  ? 'ایمیل خود را وارد کنید تا لینک بازیابی برایتان ارسال شود؛ بعد روی همان لینک کلیک کنید و گذرواژهٔ جدید بگذارید.'
                  : 'Enter your email to receive a recovery link, then click it to set a new password.'}
            </p>
          )}

          {(tab === 'login' || tab === 'register' || (tab === 'reset' && token.trim().length > 0)) && (
            <div>
              <label
                htmlFor="auth-password"
                className="block text-sm font-medium mb-1.5 text-[#173B59] dark:text-[#CBE0F2]"
              >
                {tab === 'reset'
                  ? isFa
                    ? 'گذرواژهٔ جدید (حداقل ۱۰ نویسه)'
                    : 'New password (min 10 characters)'
                  : tab === 'register'
                    ? isFa
                      ? 'گذرواژه (حداقل ۱۰ نویسه)'
                      : 'Password (min 10 characters)'
                    : isFa
                      ? 'گذرواژه'
                      : 'Password'}
              </label>
              <input
                id="auth-password"
                data-testid="auth-password-input"
                type="password"
                dir="ltr"
                required
                minLength={tab === 'login' ? 1 : 10}
                autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#173B59]/20 dark:border-white/20 bg-white dark:bg-[#0B1722] px-3.5 text-base focus-visible:outline-2 focus-visible:outline-[#0066D6]"
              />
            </div>
          )}

          <button
            type="submit"
            data-testid="auth-submit-btn"
            disabled={busy}
            className="w-full min-h-[46px] rounded-xl bg-[#0066D6] hover:bg-[#0055B3] disabled:opacity-60 text-white font-bold text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {tab === 'login' && <LogIn className="w-4 h-4" />}
            {tab === 'register' && <UserPlus className="w-4 h-4" />}
            {tab === 'verify' && <MailCheck className="w-4 h-4" />}
            {tab === 'reset' && <KeyRound className="w-4 h-4" />}
            <span>
              {busy
                ? isFa
                  ? 'در حال ارسال...'
                  : 'Submitting...'
                : tab === 'login'
                  ? isFa
                    ? 'ورود به میز مطالعه'
                    : 'Sign in to Study Desk'
                  : tab === 'register'
                    ? isFa
                      ? 'ساخت حساب دانشجویی'
                      : 'Create student account'
                    : tab === 'verify'
                      ? isFa
                        ? 'تأیید ایمیل'
                        : 'Verify email'
                      : token.trim().length > 0
                        ? isFa
                          ? 'ثبت گذرواژهٔ جدید'
                          : 'Set new password'
                        : isFa
                          ? 'ارسال لینک بازیابی'
                          : 'Send reset link'}
            </span>
          </button>

          {tab === 'verify' && !cameFromEmailLink && (
            <button
              type="button"
              data-testid="auth-resend-verification-btn"
              disabled={busy}
              onClick={() => void handleResendVerification()}
              className="w-full min-h-[44px] rounded-xl border border-[#0066D6]/40 dark:border-[#7CC4FF]/40 text-[#0066D6] dark:text-[#7CC4FF] hover:bg-[#0066D6]/8 dark:hover:bg-white/10 disabled:opacity-60 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <MailCheck className="w-4 h-4" />
              <span>{isFa ? 'ارسال مجدد ایمیل تأیید' : 'Resend confirmation email'}</span>
            </button>
          )}

          <p className="text-xs leading-relaxed text-[#4B6170] dark:text-[#9BB2C4] flex items-start gap-2 pt-1">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#0066D6] dark:text-[#7CC4FF]" />
            <span>
              {isFa
                ? 'ورود به حساب هیچ دادهٔ محلی مهمان را به‌صورت خودکار به سرور ارسال نمی‌کند؛ کنترل انتقال داده‌ها همیشه در اختیار شماست.'
                : 'Signing in never auto-uploads local guest data from this browser; you stay in full control of transfers.'}
            </span>
          </p>
        </form>
      </div>
    </div>
  );
};
