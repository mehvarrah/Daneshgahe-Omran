/**
 * Canonical Trilingual Display Policy & Pure Helpers (RM-07)
 *
 * Clearly distinguishes the 2 translated languages (Persian `fa`, English `en`)
 * from the 3 display modes (`fa`, `bi`, `en`):
 *  - `fa` (Persian Only): RTL layout, Persian headings, body copy, and controls.
 *  - `bi` (Bilingual Academic): RTL Persian primary layout + LTR English (`lang="en"`)
 *         technical headings, section titles, and key terminology subtitles. Body prose
 *         stays cleanly in Persian to avoid reading fatigue and layout bloat.
 *  - `en` (English Only): LTR layout, English headings, body copy, and controls.
 *
 * Pure module: imports only leaf contracts (`src/contracts/app.ts`), zero DOM/React dependencies.
 */

import type { LangMode } from '../../contracts/app';

export interface LangModeMeta {
  mode: LangMode;
  htmlLang: 'fa' | 'en';
  dir: 'rtl' | 'ltr';
  isRtl: boolean;
  isBilingual: boolean;
  uiLang: 'fa' | 'en';
  shortCode: 'FA' | 'FA·EN' | 'EN';
  labelFa: string;
  labelEn: string;
  descriptionFa: string;
  descriptionEn: string;
}

export const LANG_MODE_META: Readonly<Record<LangMode, LangModeMeta>> = {
  fa: {
    mode: 'fa',
    htmlLang: 'fa',
    dir: 'rtl',
    isRtl: true,
    isBilingual: false,
    uiLang: 'fa',
    shortCode: 'FA',
    labelFa: 'فارسی',
    labelEn: 'Persian',
    descriptionFa: 'نمایش کامل فارسی (راست‌به‌چپ)',
    descriptionEn: 'Full Persian display (RTL)',
  },
  bi: {
    mode: 'bi',
    htmlLang: 'fa',
    dir: 'rtl',
    isRtl: true,
    isBilingual: true,
    uiLang: 'fa',
    shortCode: 'FA·EN',
    labelFa: 'دوزبانه',
    labelEn: 'Bilingual',
    descriptionFa: 'متن فارسی + عناوین و اصطلاحات تخصصی انگلیسی',
    descriptionEn: 'Persian prose + English technical headings & key terms',
  },
  en: {
    mode: 'en',
    htmlLang: 'en',
    dir: 'ltr',
    isRtl: false,
    isBilingual: false,
    uiLang: 'en',
    shortCode: 'EN',
    labelFa: 'انگلیسی',
    labelEn: 'English',
    descriptionFa: 'نمایش کامل انگلیسی (چپ‌به‌راست)',
    descriptionEn: 'Full English display (LTR)',
  },
};

export function getLangModeMeta(langMode: LangMode): LangModeMeta {
  return LANG_MODE_META[langMode] ?? LANG_MODE_META.fa;
}

export function nextLangMode(langMode: LangMode): LangMode {
  if (langMode === 'fa') return 'bi';
  if (langMode === 'bi') return 'en';
  return 'fa';
}

export function pickLangText(langMode: LangMode, fa: string, en: string): string {
  return langMode === 'en' ? en : fa;
}

export interface ResolvedLocalizedText {
  primary: string;
  secondary: string | null;
  primaryDir: 'rtl' | 'ltr';
  secondaryDir: 'ltr' | null;
  secondaryLang: 'en' | null;
}

/**
 * Resolves primary text and optional secondary English subtitle for `bi` mode.
 * Automatically suppresses duplicate or blank secondary subtitles.
 */
export function resolveLocalizedText(
  langMode: LangMode,
  fa: string,
  en: string
): ResolvedLocalizedText {
  if (langMode === 'en') {
    return {
      primary: en,
      secondary: null,
      primaryDir: 'ltr',
      secondaryDir: null,
      secondaryLang: null,
    };
  }

  const trimmedFa = fa.trim();
  const trimmedEn = en.trim();
  const showSecondary =
    langMode === 'bi' && trimmedEn.length > 0 && trimmedEn.toLowerCase() !== trimmedFa.toLowerCase();

  return {
    primary: fa,
    secondary: showSecondary ? trimmedEn : null,
    primaryDir: 'rtl',
    secondaryDir: showSecondary ? 'ltr' : null,
    secondaryLang: showSecondary ? 'en' : null,
  };
}

/**
 * Formats a compact inline string (e.g. page title, ARIA label, or breadcrumb)
 * according to the active display mode without duplicating identical strings.
 */
export function formatBilingualInline(
  langMode: LangMode,
  fa: string,
  en: string,
  separator = ' · '
): string {
  const resolved = resolveLocalizedText(langMode, fa, en);
  if (!resolved.secondary) return resolved.primary;
  return `${resolved.primary}${separator}${resolved.secondary}`;
}
