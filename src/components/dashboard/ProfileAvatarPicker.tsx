import React, { useRef, useState } from 'react';
import { Camera, Check, RotateCcw, Upload } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  DEFAULT_PROFILE_AVATARS,
  MAX_CUSTOM_AVATAR_DATA_URL_CHARS,
  findProfileAvatarPreset,
} from '../../platform/media/profile_avatars';
import { ProfileAvatar } from '../account/ProfileAvatar';

export interface ProfileAvatarPickerProps {
  langMode: LangMode;
  currentAvatarUrl: string | null;
  displayName?: string | null;
  email?: string | null;
  isSepia?: boolean;
  disabled?: boolean;
  onSelectAvatar: (nextUrl: string | null) => Promise<boolean> | boolean;
}

const ACCEPTED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB raw file before client-side 256x256 crop/compression

async function compressAvatarFileToDataUrl(file: File): Promise<string> {
  if (!ACCEPTED_MIME_TYPES.has(file.type)) {
    throw new Error('UNSUPPORTED_TYPE');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('FILE_TOO_LARGE');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('DECODE_FAILED'));
      el.src = objectUrl;
    });

    const targetSize = 256;
    const canvas = document.createElement('canvas');
    canvas.width = targetSize;
    canvas.height = targetSize;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('CANVAS_UNAVAILABLE');

    // Center-square crop for clean circular avatar framing
    const minSide = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
    const sx = Math.max(0, Math.floor(((img.naturalWidth || img.width) - minSide) / 2));
    const sy = Math.max(0, Math.floor(((img.naturalHeight || img.height) - minSide) / 2));

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, targetSize, targetSize);

    // Prefer compact WebP, gracefully fall back to JPEG if browser lacks WebP canvas encoding
    const attempts: Array<{ mime: 'image/webp' | 'image/jpeg'; quality: number }> = [
      { mime: 'image/webp', quality: 0.84 },
      { mime: 'image/webp', quality: 0.7 },
      { mime: 'image/jpeg', quality: 0.82 },
      { mime: 'image/jpeg', quality: 0.65 },
    ];

    for (const attempt of attempts) {
      const dataUrl = canvas.toDataURL(attempt.mime, attempt.quality);
      if (
        dataUrl.startsWith(`data:${attempt.mime};base64,`) &&
        dataUrl.length <= MAX_CUSTOM_AVATAR_DATA_URL_CHARS
      ) {
        return dataUrl;
      }
    }
    throw new Error('COMPRESSED_TOO_LARGE');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export const ProfileAvatarPicker: React.FC<ProfileAvatarPickerProps> = ({
  langMode,
  currentAvatarUrl,
  displayName,
  email,
  isSepia = false,
  disabled = false,
  onSelectAvatar,
}) => {
  const isFa = langMode !== 'en';
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const activePreset = findProfileAvatarPreset(currentAvatarUrl);
  const isCustomPhoto = Boolean(currentAvatarUrl && !activePreset);

  const mutedClass = isSepia ? 'text-[#66543E]' : 'text-[#4B6170] dark:text-[#9DB4C7]';
  const tileSurfaceClass = isSepia
    ? 'bg-[#FFFDF7] border-[#D8C9AE] hover:border-[#0066D6]/60'
    : 'bg-[#F7FAFC] dark:bg-[#0D1E2E] border-[#173B59]/12 dark:border-white/12 hover:border-[#0066D6]/60';
  const subtleBtnClass = isSepia
    ? 'border-[#CBB896] hover:bg-[#EFE6D2] text-[#2C2217]'
    : 'border-[#173B59]/18 dark:border-white/18 hover:bg-[#173B59]/5 dark:hover:bg-white/8 text-current';

  const applyAvatar = async (nextUrl: string | null) => {
    if (disabled || busy) return;
    setErrorText(null);
    setBusy(true);
    try {
      await onSelectAvatar(nextUrl);
    } finally {
      setBusy(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorText(null);
    setBusy(true);
    try {
      const dataUrl = await compressAvatarFileToDataUrl(file);
      await onSelectAvatar(dataUrl);
    } catch (err) {
      const code = err instanceof Error ? err.message : 'UNKNOWN';
      if (code === 'UNSUPPORTED_TYPE') {
        setErrorText(
          isFa
            ? 'فقط فایل‌های تصویری JPG، PNG یا WebP پشتیبانی می‌شوند.'
            : 'Only JPG, PNG, or WebP images are supported.'
        );
      } else if (code === 'FILE_TOO_LARGE' || code === 'COMPRESSED_TOO_LARGE') {
        setErrorText(
          isFa
            ? 'حجم تصویر زیاد است؛ لطفاً عکس سبک‌تری انتخاب کنید.'
            : 'Image is too large; please choose a smaller photo.'
        );
      } else {
        setErrorText(
          isFa
            ? 'خواندن تصویر ناموفق بود. لطفاً فایل دیگری امتحان کنید.'
            : 'Could not process this image. Please try another photo.'
        );
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div data-testid="profile-avatar-picker" className="space-y-4">
      {/* Live Preview + Upload / Clear Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <ProfileAvatar
            avatarUrl={currentAvatarUrl}
            displayName={displayName}
            email={email}
            size="xl"
            className="ring-2 ring-[#0066D6]/25 dark:ring-[#7CC4FF]/35 shadow-sm"
          />
          <div className="min-w-0 space-y-0.5">
            <div className="text-sm font-bold flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF] shrink-0" />
              <span>{isFa ? 'تصویر پروفایل' : 'Profile Picture'}</span>
            </div>
            <p className={`text-xs ${mutedClass}`}>
              {activePreset
                ? isFa
                  ? `آواتار پیش‌فرض: ${activePreset.labelFa} · ${activePreset.roleFa}`
                  : `Default avatar: ${activePreset.labelEn} · ${activePreset.roleEn}`
                : isCustomPhoto
                  ? isFa
                    ? 'تصویر اختصاصی بارگذاری‌شده از دستگاه شما'
                    : 'Custom photo uploaded from your device'
                  : isFa
                    ? 'نمایش با حروف نام · یکی از تصویرهای پیش‌فرض یا عکس خودتان را انتخاب کنید'
                    : 'Showing initials · Pick a built-in avatar or upload your own photo'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => void handleFileChange(e)}
            data-testid="avatar-file-input"
            className="sr-only"
            aria-label={isFa ? 'آپلود عکس پروفایل' : 'Upload profile photo'}
          />
          <button
            type="button"
            disabled={disabled || busy}
            data-testid="avatar-upload-btn"
            onClick={() => fileInputRef.current?.click()}
            className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap ${subtleBtnClass}`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{isFa ? 'آپلود عکس دلخواه' : 'Upload photo'}</span>
          </button>

          {currentAvatarUrl && (
            <button
              type="button"
              disabled={disabled || busy}
              data-testid="avatar-clear-btn"
              onClick={() => void applyAvatar(null)}
              className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap ${subtleBtnClass}`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isFa ? 'حذف عکس' : 'Use initials'}</span>
            </button>
          )}
        </div>
      </div>

      {errorText && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 dark:border-red-800/70 bg-red-50 dark:bg-red-950/40 px-3.5 py-2 text-xs text-red-900 dark:text-red-200"
        >
          {errorText}
        </div>
      )}

      {/* 6 Curated Civil-Engineering Default Avatars */}
      <div className="space-y-2">
        <div className={`text-xs font-semibold ${mutedClass}`}>
          {isFa ? 'تصویرهای پیش‌فرض مهندسی عمران' : 'Default civil-engineering avatars'}
        </div>
        <div
          role="radiogroup"
          aria-label={isFa ? 'انتخاب تصویر پیش‌فرض پروفایل' : 'Choose default profile avatar'}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5"
        >
          {DEFAULT_PROFILE_AVATARS.map((preset) => {
            const selected = currentAvatarUrl === preset.url;
            return (
              <button
                key={preset.id}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={disabled || busy}
                data-testid={`avatar-preset-${preset.id}`}
                onClick={() => void applyAvatar(preset.url)}
                className={`group relative flex flex-col items-center gap-2 rounded-2xl border p-3 text-center transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-[#0066D6] ${
                  selected
                    ? 'border-[#0066D6] dark:border-[#7CC4FF] bg-[#0066D6]/8 dark:bg-[#7CC4FF]/12'
                    : tileSurfaceClass
                }`}
              >
                <span className="relative inline-flex">
                  <img
                    src={preset.url}
                    alt={isFa ? preset.labelFa : preset.labelEn}
                    width={64}
                    height={64}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className={`w-16 h-16 rounded-full object-cover ring-2 transition-transform group-hover:scale-[1.03] ${
                      selected
                        ? 'ring-[#0066D6] dark:ring-[#7CC4FF]'
                        : 'ring-[#173B59]/12 dark:ring-white/15'
                    }`}
                  />
                  {selected && (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-0.5 -end-0.5 w-5 h-5 rounded-full bg-[#0066D6] text-white grid place-items-center ring-2 ring-white dark:ring-[#13293D]"
                    >
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </span>
                <span className="text-xs font-bold leading-snug line-clamp-1">
                  {isFa ? preset.labelFa : preset.labelEn}
                </span>
                <span className={`text-[11px] leading-tight line-clamp-1 ${mutedClass}`}>
                  {isFa ? preset.roleFa : preset.roleEn}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
