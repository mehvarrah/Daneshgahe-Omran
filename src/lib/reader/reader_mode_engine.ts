/**
 * Premium Academic Reader Mode — Pure Engine
 *
 * Zero DOM dependencies in pure math/validation functions so everything is
 * 100% SSR-safe and deterministically unit-testable with `node:test`.
 */

import { getSafe, saveValidatedJson } from '../../platform/storage/safe_storage';

export type ReaderThemeId = 'light' | 'sepia' | 'dark' | 'auto' | 'custom';
export type ResolvedReaderTheme = 'light' | 'sepia' | 'dark' | 'custom';

export type ReaderFontId =
  | 'vazirmatn'
  | 'mahin'
  | 'iransansx'
  | 'estedad'
  | 'noto_arabic'
  | 'literata'
  | 'source_serif'
  | 'georgia'
  | 'jakarta'
  | 'system';

export type ReaderWidthPreset = 'narrow' | 'balanced' | 'wide' | 'full';
export type ReaderDirectionOverride = 'auto' | 'rtl' | 'ltr';

export interface ReaderSettings {
  fontSizePx: number;
  fontFamily: ReaderFontId;
  fontWeight: 400 | 500;
  lineHeight: number;
  paragraphSpacingEm: number;
  columnWidthPx: number;
  theme: ReaderThemeId;
  customBg: string;
  customText: string;
  direction: ReaderDirectionOverride;
}

export interface ReaderBookmark {
  id: string;
  docId: string;
  label: string;
  scrollY: number;
  progressPct: number;
  headingId?: string;
  createdAt: string;
}

export interface ReaderDocumentProgress {
  docId: string;
  scrollY: number;
  progressPct: number;
  updatedAt: string;
}

export interface ReaderFontOption {
  id: ReaderFontId;
  labelFa: string;
  labelEn: string;
  category: 'persian' | 'english' | 'system';
  styleKind: 'sans' | 'serif' | 'system';
  cssStack: string;
  supportsWeight500: boolean;
  noteFa: string;
  noteEn: string;
}

export interface ReaderPalette {
  bg: string;
  surface: string;
  surfaceRaised: string;
  ink: string;
  muted: string;
  border: string;
  accent: string;
  accentSoft: string;
  codeBg: string;
  isDark: boolean;
}

export interface ContrastEvaluation {
  ratio: number;
  ratioFormatted: string;
  passesAA: boolean;
  passesAAA: boolean;
  passesLargeAA: boolean;
  level: 'AAA' | 'AA' | 'AA Large' | 'Fail';
}

export const READER_STORAGE_KEYS = {
  settings: 'omran_reader_settings_v1',
  progress: 'omran_reader_progress_v1',
  bookmarks: 'omran_reader_bookmarks_v1',
} as const;

export const READER_FONT_SIZE_PRESETS: readonly number[] = [16, 18, 20, 23, 26];

export const READER_WIDTH_PRESETS: ReadonlyArray<{
  id: ReaderWidthPreset;
  px: number;
  labelFa: string;
  labelEn: string;
}> = [
  { id: 'narrow', px: 640, labelFa: 'باریک', labelEn: 'Narrow' },
  { id: 'balanced', px: 740, labelFa: 'متعادل', labelEn: 'Balanced' },
  { id: 'wide', px: 860, labelFa: 'عریض', labelEn: 'Wide' },
  { id: 'full', px: 1020, labelFa: 'گسترده', labelEn: 'Full' },
];

export const READER_FONTS: readonly ReaderFontOption[] = [
  {
    id: 'vazirmatn',
    labelFa: 'وزیرمتن (پیشنهادی فارسی)',
    labelEn: 'Vazirmatn (Persian Default)',
    category: 'persian',
    styleKind: 'sans',
    cssStack: "'Vazirmatn', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
    supportsWeight500: true,
    noteFa: 'فونت متغیر محلی، بهترین وضوح برای متون علمی فارسی و فرمول‌های ترکیبی',
    noteEn: 'Local variable WOFF2; crisp Persian shaping and mixed technical prose',
  },
  {
    id: 'mahin',
    labelFa: 'مهین (وریبل دانشگاهی)',
    labelEn: 'Mahin (Academic Variable)',
    category: 'persian',
    styleKind: 'sans',
    cssStack: "'Mahin', 'Vazirmatn', system-ui, -apple-system, sans-serif",
    supportsWeight500: true,
    noteFa: 'فونت وریبل اختصاصی دانشگاه (بر پایهٔ وزیرمتن OFL) با منحنی وزن نرم، فاصلهٔ واژهٔ بهینه و هم‌ترازی دقیق کنار فرمول‌ها',
    noteEn: 'Custom university variable WOFF2 (OFL derivative of Vazirmatn) with smoothed optical weights & calibrated spacing',
  },
  {
    id: 'iransansx',
    labelFa: 'ایران‌سنس‌اکس (محلی فارسی)',
    labelEn: 'IRANSansX (Persian Local)',
    category: 'persian',
    styleKind: 'sans',
    cssStack: "'IRANSansX', 'Vazirmatn', system-ui, -apple-system, sans-serif",
    supportsWeight500: false,
    noteFa: 'فونت محلی IRANSansX در دو وزن معمولی و ضخیم، خوانا و روان برای مطالعهٔ طولانی',
    noteEn: 'Self-hosted IRANSansX Regular & Bold WOFF2 for crisp Persian reading',
  },
  {
    id: 'estedad',
    labelFa: 'استعداد (ادبی و کتابی · محلی/سیستمی)',
    labelEn: 'Estedad (Persian Editorial · Local/System)',
    category: 'persian',
    styleKind: 'sans',
    cssStack: "'Estedad', 'Vazirmatn', system-ui, sans-serif",
    supportsWeight500: true,
    noteFa: 'از فونت محلی نصب‌شده یا وزیرمتن داخلی بدون درخواست شبکه بیرونی استفاده می‌کند',
    noteEn: 'Uses locally installed Estedad or bundled Vazirmatn with zero external network calls',
  },
  {
    id: 'noto_arabic',
    labelFa: 'نوتو سنس عربی (چندزبانه · سیستمی)',
    labelEn: 'Noto Sans Arabic (Multilingual · System)',
    category: 'persian',
    styleKind: 'sans',
    cssStack: "'Noto Sans Arabic', 'Vazirmatn', system-ui, sans-serif",
    supportsWeight500: true,
    noteFa: 'سازگاری گسترده با فونت سیستم و پشتیبان وزیرمتن داخلی بدون وابستگی به گوگل',
    noteEn: 'System Arabic/Persian stack falling back to local Vazirmatn with zero Google requests',
  },
  {
    id: 'literata',
    labelFa: 'سریف کتابی انگلیسی (محلی/سیستمی)',
    labelEn: 'Book Serif (Local/System Serif)',
    category: 'english',
    styleKind: 'serif',
    cssStack: "'Literata', 'Iowan Old Style', Georgia, 'Vazirmatn', serif",
    supportsWeight500: true,
    noteFa: 'سریف کتابی بدون درخواست شبکه بیرونی با پشتیبان بومی سیستم',
    noteEn: 'Offline-first book serif stack falling back cleanly to native system serif',
  },
  {
    id: 'source_serif',
    labelFa: 'سورس سریف (دانشگاهی · سیستمی)',
    labelEn: 'Source Serif (Editorial · System)',
    category: 'english',
    styleKind: 'serif',
    cssStack: "'Source Serif 4', 'Charter', Georgia, 'Vazirmatn', serif",
    supportsWeight500: true,
    noteFa: 'سریف دانشگاهی بدون دانلود از سرور خارجی با پشتیبان بومی سیستم',
    noteEn: 'Scholarly serif stack using local/system fonts with zero external font hosts',
  },
  {
    id: 'georgia',
    labelFa: 'جورجیا (سریف کلاسیک سیستمی)',
    labelEn: 'Georgia (Classic System Serif)',
    category: 'english',
    styleKind: 'serif',
    cssStack: "Georgia, 'Times New Roman', 'Vazirmatn', serif",
    supportsWeight500: false,
    noteFa: 'بدون نیاز به بارگذاری شبکه؛ سریف کلاسیک برای نمایشگرها',
    noteEn: 'Zero-network classic screen serif with crisp proportions',
  },
  {
    id: 'jakarta',
    labelFa: 'پلاس جاکارتا سنس (رابط کاربری)',
    labelEn: 'Plus Jakarta Sans (Modern Sans)',
    category: 'english',
    styleKind: 'sans',
    cssStack: "'Plus Jakarta Sans', 'Vazirmatn', system-ui, sans-serif",
    supportsWeight500: true,
    noteFa: 'فونت بدون‌دندانه مدرن و خوانا برای متون انگلیسی و جداول فنی',
    noteEn: 'Clean modern sans-serif already paired with the university interface',
  },
  {
    id: 'system',
    labelFa: 'فونت پیش‌فرض سیستم',
    labelEn: 'System Default (system-ui)',
    category: 'system',
    styleKind: 'system',
    cssStack: "system-ui, -apple-system, 'Segoe UI', 'Vazirmatn', sans-serif",
    supportsWeight500: true,
    noteFa: 'سریع‌ترین رندر بومی سیستم‌عامل کاربر بدون دانلود اضافی',
    noteEn: 'Native operating-system typeface with zero download overhead',
  },
];

export const READER_PALETTES: Record<'light' | 'sepia' | 'dark', ReaderPalette> = {
  light: {
    bg: '#FAF9F5',
    surface: '#F2EFE7',
    surfaceRaised: '#FFFFFF',
    ink: '#1B232B',
    muted: '#4B5763',
    border: '#DDD7C9',
    accent: '#174B7A',
    accentSoft: '#E6EFF7',
    codeBg: '#EFECE3',
    isDark: false,
  },
  sepia: {
    bg: '#F5ECD7',
    surface: '#ECE0C6',
    surfaceRaised: '#FAF4E6',
    ink: '#36291D',
    muted: '#5D4A37',
    border: '#D6C4A3',
    accent: '#7A4216',
    accentSoft: '#E8D6B5',
    codeBg: '#E9DBBE',
    isDark: false,
  },
  dark: {
    bg: '#161A1E',
    surface: '#1F252B',
    surfaceRaised: '#252C34',
    ink: '#E6E2D8',
    muted: '#A6B0B9',
    border: '#313942',
    accent: '#72B8F8',
    accentSoft: '#1D2F40',
    codeBg: '#1C2228',
    isDark: true,
  },
};

export const DEFAULT_READER_SETTINGS: ReaderSettings = {
  fontSizePx: 18,
  fontFamily: 'vazirmatn',
  fontWeight: 400,
  lineHeight: 1.85,
  paragraphSpacingEm: 1.35,
  columnWidthPx: 740,
  theme: 'light',
  customBg: '#FAF9F5',
  customText: '#1B232B',
  direction: 'auto',
};

export function getDefaultSettingsForLang(langMode: 'fa' | 'bi' | 'en'): ReaderSettings {
  if (langMode === 'en') {
    return {
      ...DEFAULT_READER_SETTINGS,
      fontFamily: 'literata',
      lineHeight: 1.72,
      paragraphSpacingEm: 1.25,
    };
  }
  return { ...DEFAULT_READER_SETTINGS };
}

export function clampFontSize(px: number): number {
  if (!Number.isFinite(px)) return DEFAULT_READER_SETTINGS.fontSizePx;
  return Math.round(Math.min(32, Math.max(14, px)));
}

export function clampLineHeight(lh: number): number {
  if (!Number.isFinite(lh)) return DEFAULT_READER_SETTINGS.lineHeight;
  return Number(Math.min(2.25, Math.max(1.45, lh)).toFixed(2));
}

export function clampParagraphSpacing(em: number): number {
  if (!Number.isFinite(em)) return DEFAULT_READER_SETTINGS.paragraphSpacingEm;
  return Number(Math.min(2.5, Math.max(0.75, em)).toFixed(2));
}

export function clampColumnWidth(px: number): number {
  if (!Number.isFinite(px)) return DEFAULT_READER_SETTINGS.columnWidthPx;
  return Math.round(Math.min(1080, Math.max(580, px)));
}

export function sanitizeHexColor(input: string, fallback: string): string {
  const trimmed = (input || '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return fallback.toUpperCase();
}

export function parseHexColor(hex: string): { r: number; g: number; b: number } | null {
  const normalized = sanitizeHexColor(hex, '');
  if (!/^#[0-9A-F]{6}$/.test(normalized)) return null;
  return {
    r: parseInt(normalized.slice(1, 3), 16),
    g: parseInt(normalized.slice(3, 5), 16),
    b: parseInt(normalized.slice(5, 7), 16),
  };
}

/**
 * WCAG 2.2 Relative Luminance (IEC 61966-2-1 sRGB transfer function).
 */
export function relativeLuminance(hex: string): number | null {
  const rgb = parseHexColor(hex);
  if (!rgb) return null;
  const toLinear = (channel: number) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const r = toLinear(rgb.r);
  const g = toLinear(rgb.g);
  const b = toLinear(rgb.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = relativeLuminance(foregroundHex);
  const l2 = relativeLuminance(backgroundHex);
  if (l1 === null || l2 === null) return 1;
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function evaluateContrast(foregroundHex: string, backgroundHex: string): ContrastEvaluation {
  const raw = contrastRatio(foregroundHex, backgroundHex);
  const ratio = Number(raw.toFixed(2));
  const passesAAA = raw >= 7.0;
  const passesAA = raw >= 4.5;
  const passesLargeAA = raw >= 3.0;
  const level: ContrastEvaluation['level'] = passesAAA
    ? 'AAA'
    : passesAA
      ? 'AA'
      : passesLargeAA
        ? 'AA Large'
        : 'Fail';
  return {
    ratio,
    ratioFormatted: `${ratio.toFixed(1)}:1`,
    passesAA,
    passesAAA,
    passesLargeAA,
    level,
  };
}

function mixHex(hexA: string, hexB: string, weightB: number): string {
  const a = parseHexColor(hexA);
  const b = parseHexColor(hexB);
  if (!a || !b) return hexA;
  const w = Math.min(1, Math.max(0, weightB));
  const blend = (c1: number, c2: number) =>
    Math.round(c1 * (1 - w) + c2 * w)
      .toString(16)
      .padStart(2, '0');
  return `#${blend(a.r, b.r)}${blend(a.g, b.g)}${blend(a.b, b.b)}`.toUpperCase();
}

/** Prefer the softer built-in ink, falling back to black/white for mid-tone paper. */
export function readableReaderInk(bg: string): string {
  const darkInk = contrastRatio('#000000', bg) >= contrastRatio('#FFFFFF', bg);
  const ink = darkInk ? READER_PALETTES.light.ink : READER_PALETTES.dark.ink;
  return contrastRatio(ink, bg) >= 4.5 ? ink : darkInk ? '#000000' : '#FFFFFF';
}

export function buildCustomPalette(bgHex: string, textHex: string): ReaderPalette {
  const bg = sanitizeHexColor(bgHex, READER_PALETTES.light.bg);
  const ink = sanitizeHexColor(textHex, READER_PALETTES.light.ink);
  const bgLum = relativeLuminance(bg) ?? 0.9;
  const isDark = bgLum < (relativeLuminance(ink) ?? 0);
  const paper = isDark ? '#000000' : '#FFFFFF';
  const surface = mixHex(bg, paper, 0.12);
  const surfaceRaised = mixHex(bg, paper, 0.24);
  const subtleInk = mixHex(ink, bg, 0.26);
  const muted = contrastRatio(subtleInk, bg) >= 4.5 ? subtleInk : ink;
  const border = mixHex(ink, bg, 0.78);
  const preferredAccent = isDark ? '#72B8F8' : '#174B7A';
  const accent = contrastRatio(preferredAccent, bg) >= 4.5 ? preferredAccent : readableReaderInk(bg);
  const accentSoft = mixHex(bg, accent, isDark ? 0.18 : 0.12);
  const codeBg = mixHex(bg, paper, 0.08);
  return {
    bg,
    surface,
    surfaceRaised,
    ink,
    muted,
    border,
    accent,
    accentSoft,
    codeBg,
    isDark,
  };
}

export function resolveReaderTheme(
  theme: ReaderThemeId,
  systemPrefersDark: boolean
): ResolvedReaderTheme {
  if (theme === 'auto') {
    return systemPrefersDark ? 'dark' : 'light';
  }
  return theme;
}

export function resolveReaderPalette(
  settings: Pick<ReaderSettings, 'theme' | 'customBg' | 'customText'>,
  systemPrefersDark: boolean
): { resolvedTheme: ResolvedReaderTheme; palette: ReaderPalette } {
  const resolvedTheme = resolveReaderTheme(settings.theme, systemPrefersDark);
  if (resolvedTheme === 'custom') {
    return {
      resolvedTheme,
      palette: buildCustomPalette(settings.customBg, settings.customText),
    };
  }
  return {
    resolvedTheme,
    palette: READER_PALETTES[resolvedTheme],
  };
}

export function getFontOption(fontId: ReaderFontId): ReaderFontOption {
  return READER_FONTS.find((f) => f.id === fontId) ?? READER_FONTS[0];
}

export function countAcademicWords(text: string): number {
  if (!text || !text.trim()) return 0;
  // Matches Persian/Arabic/Latin word tokens and numbers
  const matches = text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu);
  return matches ? matches.length : 0;
}

export interface ReadingMetrics {
  totalWords: number;
  totalMinutes: number;
  remainingMinutes: number;
  progressPct: number;
}

/**
 * Academic textbook reading pace is deliberately calmer than casual web reading:
 * ~180 wpm Persian, ~205 wpm English, ~190 wpm bilingual.
 */
export function estimateReadingMetrics(
  totalWords: number,
  progressFraction: number,
  langMode: 'fa' | 'bi' | 'en'
): ReadingMetrics {
  const safeWords = Math.max(0, Math.round(Number.isFinite(totalWords) ? totalWords : 0));
  const clampedFrac = Math.min(1, Math.max(0, Number.isFinite(progressFraction) ? progressFraction : 0));
  const wpm = langMode === 'en' ? 205 : langMode === 'bi' ? 190 : 180;
  const totalMinutes = safeWords === 0 ? 0 : Math.max(1, Math.ceil(safeWords / wpm));
  const remainingWords = safeWords * (1 - clampedFrac);
  const remainingMinutes =
    safeWords === 0 || clampedFrac >= 0.98
      ? 0
      : Math.max(1, Math.ceil(remainingWords / wpm));
  return {
    totalWords: safeWords,
    totalMinutes,
    remainingMinutes,
    progressPct: Math.round(clampedFrac * 100),
  };
}

export function formatSessionTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}

export function buildFluidFontSizeCss(targetPx: number): string {
  const clamped = clampFontSize(targetPx);
  const minPx = Math.max(14, Math.round(clamped * 0.9));
  return `clamp(${minPx}px, calc(${minPx}px + 0.35vw), ${clamped}px)`;
}

const VALID_THEMES: readonly ReaderThemeId[] = ['light', 'sepia', 'dark', 'auto', 'custom'];
const VALID_FONTS: readonly ReaderFontId[] = READER_FONTS.map((f) => f.id);
const VALID_DIRS: readonly ReaderDirectionOverride[] = ['auto', 'rtl', 'ltr'];

export function validateReaderSettings(
  raw: unknown,
  fallback: ReaderSettings = DEFAULT_READER_SETTINGS
): ReaderSettings {
  if (!raw || typeof raw !== 'object') return { ...fallback };
  const o = raw as Record<string, unknown>;
  const fontFamily = VALID_FONTS.includes(o.fontFamily as ReaderFontId)
    ? (o.fontFamily as ReaderFontId)
    : fallback.fontFamily;
  const theme = VALID_THEMES.includes(o.theme as ReaderThemeId)
    ? (o.theme as ReaderThemeId)
    : fallback.theme;
  const direction = VALID_DIRS.includes(o.direction as ReaderDirectionOverride)
    ? (o.direction as ReaderDirectionOverride)
    : fallback.direction;
  const fontWeight: 400 | 500 = o.fontWeight === 500 ? 500 : 400;

  return {
    fontSizePx: clampFontSize(typeof o.fontSizePx === 'number' ? o.fontSizePx : fallback.fontSizePx),
    fontFamily,
    fontWeight,
    lineHeight: clampLineHeight(typeof o.lineHeight === 'number' ? o.lineHeight : fallback.lineHeight),
    paragraphSpacingEm: clampParagraphSpacing(
      typeof o.paragraphSpacingEm === 'number' ? o.paragraphSpacingEm : fallback.paragraphSpacingEm
    ),
    columnWidthPx: clampColumnWidth(
      typeof o.columnWidthPx === 'number' ? o.columnWidthPx : fallback.columnWidthPx
    ),
    theme,
    customBg: sanitizeHexColor(typeof o.customBg === 'string' ? o.customBg : fallback.customBg, fallback.customBg),
    customText: sanitizeHexColor(
      typeof o.customText === 'string' ? o.customText : fallback.customText,
      fallback.customText
    ),
    direction,
  };
}

export function loadReaderSettings(fallback: ReaderSettings = DEFAULT_READER_SETTINGS): ReaderSettings {
  const raw = getSafe(READER_STORAGE_KEYS.settings);
  if (!raw) return { ...fallback };
  try {
    return validateReaderSettings(JSON.parse(raw), fallback);
  } catch {
    return { ...fallback };
  }
}

export function saveReaderSettings(settings: ReaderSettings): boolean {
  return saveValidatedJson(READER_STORAGE_KEYS.settings, validateReaderSettings(settings));
}

export function loadAllDocumentProgress(): Record<string, ReaderDocumentProgress> {
  const raw = getSafe(READER_STORAGE_KEYS.progress);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, ReaderDocumentProgress> = {};
    for (const [docId, val] of Object.entries(parsed as Record<string, unknown>)) {
      if (!val || typeof val !== 'object') continue;
      const item = val as Record<string, unknown>;
      if (
        typeof item.scrollY === 'number' &&
        Number.isFinite(item.scrollY) &&
        typeof item.progressPct === 'number' &&
        Number.isFinite(item.progressPct)
      ) {
        out[docId] = {
          docId,
          scrollY: Math.max(0, Math.round(item.scrollY)),
          progressPct: Math.min(100, Math.max(0, Math.round(item.progressPct))),
          updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString(),
        };
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function saveDocumentProgress(entry: ReaderDocumentProgress): boolean {
  const all = loadAllDocumentProgress();
  all[entry.docId] = {
    docId: entry.docId,
    scrollY: Math.max(0, Math.round(entry.scrollY)),
    progressPct: Math.min(100, Math.max(0, Math.round(entry.progressPct))),
    updatedAt: entry.updatedAt || new Date().toISOString(),
  };
  // Keep latest 80 documents to stay well within storage quotas
  const trimmed = Object.values(all)
    .sort((a, b) => (b.updatedAt > a.updatedAt ? 1 : -1))
    .slice(0, 80);
  const nextMap: Record<string, ReaderDocumentProgress> = {};
  for (const item of trimmed) nextMap[item.docId] = item;
  return saveValidatedJson(READER_STORAGE_KEYS.progress, nextMap);
}

export function loadReaderBookmarks(): ReaderBookmark[] {
  const raw = getSafe(READER_STORAGE_KEYS.bookmarks);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const out: ReaderBookmark[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const o = item as Record<string, unknown>;
      if (
        typeof o.id === 'string' &&
        typeof o.docId === 'string' &&
        typeof o.label === 'string' &&
        typeof o.scrollY === 'number' &&
        Number.isFinite(o.scrollY) &&
        typeof o.progressPct === 'number' &&
        Number.isFinite(o.progressPct)
      ) {
        out.push({
          id: o.id,
          docId: o.docId,
          label: o.label.slice(0, 140),
          scrollY: Math.max(0, Math.round(o.scrollY)),
          progressPct: Math.min(100, Math.max(0, Math.round(o.progressPct))),
          headingId: typeof o.headingId === 'string' ? o.headingId : undefined,
          createdAt: typeof o.createdAt === 'string' ? o.createdAt : new Date().toISOString(),
        });
      }
      if (out.length >= 120) break;
    }
    return out;
  } catch {
    return [];
  }
}

export function saveReaderBookmarks(bookmarks: ReaderBookmark[]): boolean {
  return saveValidatedJson(READER_STORAGE_KEYS.bookmarks, bookmarks.slice(0, 120));
}

export function createReaderBookmark(
  existing: ReaderBookmark[],
  input: Omit<ReaderBookmark, 'id' | 'createdAt'>
): ReaderBookmark[] {
  const entry: ReaderBookmark = {
    ...input,
    label: input.label.trim().slice(0, 140) || `${input.progressPct}%`,
    scrollY: Math.max(0, Math.round(input.scrollY)),
    progressPct: Math.min(100, Math.max(0, Math.round(input.progressPct))),
    id: `bm_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  return [entry, ...existing].slice(0, 120);
}

export function deleteReaderBookmark(existing: ReaderBookmark[], bookmarkId: string): ReaderBookmark[] {
  return existing.filter((b) => b.id !== bookmarkId);
}
