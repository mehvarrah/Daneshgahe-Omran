import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkPlus,
  Check,
  Clock,
  Eye,
  EyeOff,
  List,
  Maximize2,
  Minimize2,
  Palette,
  RotateCcw,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import {
  READER_FONTS,
  READER_FONT_SIZE_PRESETS,
  READER_PALETTES,
  READER_WIDTH_PRESETS,
  clampColumnWidth,
  clampFontSize,
  clampLineHeight,
  clampParagraphSpacing,
  formatSessionTimer,
  getFontOption,
  relativeLuminance,
  type ReaderDirectionOverride,
  type ReaderThemeId,
} from '../../lib/reader_mode_engine';
import { useAcademicReader, type ReaderPanelTab } from './AcademicReaderContext';

const ReaderSessionClock: React.FC<{ startedAt: number | null; active: boolean }> = React.memo(
  ({ startedAt, active }) => {
    const [elapsedSec, setElapsedSec] = useState(0);

    useEffect(() => {
      if (!active || !startedAt || typeof window === 'undefined') {
        setElapsedSec(0);
        return;
      }
      let accumulated = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
      setElapsedSec(accumulated);
      const id = window.setInterval(() => {
        if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
        accumulated += 1;
        setElapsedSec(accumulated);
      }, 1000);
      return () => window.clearInterval(id);
    }, [active, startedAt]);

    return <span dir="ltr">{formatSessionTimer(elapsedSec)}</span>;
  }
);
ReaderSessionClock.displayName = 'ReaderSessionClock';

export const AcademicReaderToolbar: React.FC = () => {
  const {
    isReaderActive,
    activeDoc,
    settings,
    palette,
    customContrast,
    progressPct,
    remainingMinutes,
    totalWords,
    tocItems,
    activeHeadingId,
    activeHeadingText,
    docBookmarks,
    continueBanner,
    focusMode,
    isFullscreen,
    fullscreenSupported,
    sessionStartedAt,
    activePanel,
    exitReader,
    updateSettings,
    resetTypography,
    setActivePanel,
    togglePanel,
    toggleFocusMode,
    toggleFullscreen,
    addBookmarkHere,
    removeBookmark,
    jumpToBookmark,
    jumpToHeading,
    restoreSavedPosition,
    dismissContinueBanner,
  } = useAcademicReader();

  const [bookmarkToast, setBookmarkToast] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!activePanel || typeof document === 'undefined') return;
    panelRef.current?.focus({ preventScroll: true });
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (target.closest('[data-reader-trigger="true"]')) return;
      setActivePanel(null);
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [activePanel, setActivePanel]);

  if (!isReaderActive || !activeDoc) return null;

  const isEn = activeDoc.langMode === 'en';
  const docTitle = isEn ? activeDoc.titleEn : activeDoc.titleFa;
  const activeFont = getFontOption(settings.fontFamily);

  const handleQuickBookmark = () => {
    addBookmarkHere();
    setBookmarkToast(true);
    if (typeof window !== 'undefined') {
      window.setTimeout(() => setBookmarkToast(false), 1800);
    }
  };

  const handleAutoFixCustomContrast = () => {
    const bgLum = relativeLuminance(settings.customBg) ?? 0.9;
    updateSettings({
      theme: 'custom',
      customText: bgLum < 0.25 ? '#ECE8DF' : '#1B232B',
    });
  };

  const themeChoices: ReadonlyArray<{
    id: ReaderThemeId;
    labelFa: string;
    labelEn: string;
    swatchBg: string;
    swatchInk: string;
    swatchBorder: string;
  }> = [
    {
      id: 'light',
      labelFa: 'روشن (کاغذی)',
      labelEn: 'Light Paper',
      swatchBg: READER_PALETTES.light.bg,
      swatchInk: READER_PALETTES.light.ink,
      swatchBorder: READER_PALETTES.light.border,
    },
    {
      id: 'sepia',
      labelFa: 'سپیا (کتابی)',
      labelEn: 'Warm Sepia',
      swatchBg: READER_PALETTES.sepia.bg,
      swatchInk: READER_PALETTES.sepia.ink,
      swatchBorder: READER_PALETTES.sepia.border,
    },
    {
      id: 'dark',
      labelFa: 'تیره (ذغالی)',
      labelEn: 'Charcoal Dark',
      swatchBg: READER_PALETTES.dark.bg,
      swatchInk: READER_PALETTES.dark.ink,
      swatchBorder: READER_PALETTES.dark.border,
    },
    {
      id: 'auto',
      labelFa: 'خودکار سیستم',
      labelEn: 'System Auto',
      swatchBg: 'linear-gradient(135deg, #FAF9F5 50%, #161A1E 50%)',
      swatchInk: '#174B7A',
      swatchBorder: palette.border,
    },
  ];

  const panelTabs: ReadonlyArray<{
    id: ReaderPanelTab;
    labelFa: string;
    labelEn: string;
    icon: React.ReactNode;
  }> = [
    { id: 'typography', labelFa: 'تایپوگرافی', labelEn: 'Typography', icon: <Type className="w-3.5 h-3.5" /> },
    { id: 'appearance', labelFa: 'ظاهر صفحه', labelEn: 'Appearance', icon: <Palette className="w-3.5 h-3.5" /> },
    {
      id: 'toc',
      labelFa: `فهرست (${tocItems.length})`,
      labelEn: `Contents (${tocItems.length})`,
      icon: <List className="w-3.5 h-3.5" />,
    },
  ];

  const persianFonts = READER_FONTS.filter((f) => f.category === 'persian');
  const englishFonts = READER_FONTS.filter((f) => f.category !== 'persian');

  const panelSurfaceStyle: React.CSSProperties = {
    backgroundColor: palette.surfaceRaised,
    color: palette.ink,
    borderColor: palette.border,
  };

  const subtleSurfaceStyle: React.CSSProperties = {
    backgroundColor: palette.surface,
    color: palette.ink,
    borderColor: palette.border,
  };

  return (
    <div data-reader-ui="true" className="reader-ui-root" dir={isEn ? 'ltr' : 'rtl'}>
      {/* Ultra-thin Top Reading Progress Bar (always visible, unobtrusive) */}
      <div
        role="progressbar"
        aria-label={isEn ? 'Reading progress' : 'پیشرفت مطالعه'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressPct}
        className="fixed top-0 inset-x-0 z-50 h-[3px] pointer-events-none"
        style={{ backgroundColor: palette.border }}
      >
        <div
          className="h-full transition-transform duration-150 origin-start"
          style={{
            backgroundColor: palette.accent,
            width: `${progressPct}%`,
          }}
        />
      </div>

      {/* Focus Mode Minimal Exit Trigger */}
      {focusMode && (
        <div className="fixed top-3 inset-inline-end-3 z-50 flex items-center gap-2">
          <button
            type="button"
            onClick={toggleFocusMode}
            aria-label={isEn ? 'Exit Focus Mode' : 'خروج از حالت تمرکز'}
            className="min-h-[40px] px-3.5 py-2 rounded-full border text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
            style={panelSurfaceStyle}
          >
            <Eye className="w-4 h-4" style={{ color: palette.accent }} />
            <span>{isEn ? 'Show Controls' : 'نمایش ابزار مطالعه'}</span>
          </button>
        </div>
      )}

      {/* Desktop Top Reading Toolbar (Minimal, Calm, Apple Books / Kindle Inspired) */}
      {!focusMode && (
        <header
          aria-label={isEn ? 'Academic Reader Mode Toolbar' : 'نوار ابزار حالت مطالعه'}
          className="hidden md:flex fixed top-[3px] inset-x-0 z-40 h-13 border-b items-center justify-between px-4 lg:px-6 gap-4"
          style={panelSurfaceStyle}
        >
          {/* Start: Exit + Document & Section Context */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={exitReader}
              aria-label={isEn ? 'Exit Reader Mode' : 'خروج از حالت مطالعه'}
              className="min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors hover:opacity-85"
              style={subtleSurfaceStyle}
            >
              {isEn ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
              <span>{isEn ? 'Exit Reader' : 'خروج'}</span>
            </button>

            <div className="min-w-0 flex flex-col">
              <span className="text-xs font-bold truncate" style={{ color: palette.ink }}>
                {docTitle}
              </span>
              <span className="text-[11px] truncate" style={{ color: palette.muted }}>
                {activeHeadingText || (isEn ? 'Academic Reading View' : 'نمای مطالعه کتابی')}
              </span>
            </div>
          </div>

          {/* Center/End: Progress Metrics + Focused Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div
              className="hidden lg:flex items-center gap-2 text-[11px] font-mono-tabular px-2.5 py-1 rounded-lg border me-1"
              style={{ borderColor: palette.border, color: palette.muted }}
              aria-live="polite"
            >
              <span>{progressPct}%</span>
              {totalWords > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {remainingMinutes === 0
                      ? isEn
                        ? 'Finished'
                        : 'پایان فصل'
                      : isEn
                        ? `~${remainingMinutes} min left`
                        : `حدود ${remainingMinutes} دقیقه مانده`}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1" title={isEn ? 'Session reading timer' : 'زمان این جلسه مطالعه'}>
                <Clock className="w-3 h-3" />
                <ReaderSessionClock startedAt={sessionStartedAt} active={isReaderActive} />
              </span>
            </div>

            <button
              type="button"
              data-reader-trigger="true"
              onClick={() => togglePanel('toc')}
              aria-expanded={activePanel === 'toc'}
              aria-label={isEn ? 'Table of Contents and Bookmarks' : 'فهرست مطالب و نشانک‌ها'}
              title={isEn ? 'Table of Contents' : 'فهرست مطالب'}
              className="min-h-[38px] px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              style={
                activePanel === 'toc'
                  ? { backgroundColor: palette.accentSoft, borderColor: palette.accent, color: palette.accent }
                  : subtleSurfaceStyle
              }
            >
              <List className="w-4 h-4" />
              <span className="hidden xl:inline">{isEn ? 'Contents' : 'فهرست'}</span>
            </button>

            <button
              type="button"
              onClick={handleQuickBookmark}
              aria-label={isEn ? 'Bookmark current reading position' : 'نشان‌گذاری محل فعلی مطالعه'}
              title={isEn ? 'Bookmark this position' : 'نشان‌گذاری این بخش'}
              className="min-h-[38px] px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              style={
                bookmarkToast
                  ? { backgroundColor: palette.accentSoft, borderColor: palette.accent, color: palette.accent }
                  : subtleSurfaceStyle
              }
            >
              {bookmarkToast ? <Check className="w-4 h-4" /> : <BookmarkPlus className="w-4 h-4" />}
              <span className="hidden xl:inline">
                {bookmarkToast
                  ? isEn
                    ? 'Saved'
                    : 'ذخیره شد'
                  : isEn
                    ? 'Bookmark'
                    : 'نشانک'}
              </span>
            </button>

            <button
              type="button"
              data-reader-trigger="true"
              onClick={() => togglePanel('typography')}
              aria-expanded={activePanel === 'typography' || activePanel === 'appearance'}
              aria-label={isEn ? 'Typography and Appearance Settings' : 'تنظیمات فونت، اندازه و تم صفحه'}
              title={isEn ? 'Typography & Theme (Aa)' : 'تنظیمات تایپوگرافی و ظاهر (Aa)'}
              className="min-h-[38px] px-3 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              style={
                activePanel === 'typography' || activePanel === 'appearance'
                  ? { backgroundColor: palette.accent, borderColor: palette.accent, color: palette.isDark ? '#0B1722' : '#FFFFFF' }
                  : subtleSurfaceStyle
              }
            >
              <span className="font-serif text-sm leading-none">Aa</span>
              <span className="hidden xl:inline">{isEn ? 'Appearance' : 'تنظیمات متن'}</span>
            </button>

            <button
              type="button"
              onClick={toggleFocusMode}
              aria-label={isEn ? 'Enable Focus Mode (hide toolbar)' : 'حالت تمرکز کامل (مخفی‌سازی نوار ابزار)'}
              title={isEn ? 'Focus Mode' : 'حالت تمرکز'}
              className="min-h-[38px] w-[38px] rounded-lg border inline-flex items-center justify-center cursor-pointer transition-colors"
              style={subtleSurfaceStyle}
            >
              <EyeOff className="w-4 h-4" />
            </button>

            {fullscreenSupported && (
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={
                  isFullscreen
                    ? isEn
                      ? 'Exit fullscreen'
                      : 'خروج از تمام‌صفحه'
                    : isEn
                      ? 'Enter fullscreen'
                      : 'نمایش تمام‌صفحه'
                }
                title={isEn ? 'Toggle Fullscreen' : 'تمام‌صفحه'}
                className="min-h-[38px] w-[38px] rounded-lg border inline-flex items-center justify-center cursor-pointer transition-colors"
                style={subtleSurfaceStyle}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            )}
          </div>
        </header>
      )}

      {/* Mobile Slim Top Header (<= 44px) */}
      {!focusMode && (
        <header
          aria-label={isEn ? 'Mobile Reader Header' : 'سربرگ حالت مطالعه موبایل'}
          className="md:hidden fixed top-[3px] inset-x-0 z-40 h-11 border-b flex items-center justify-between px-3 gap-2"
          style={panelSurfaceStyle}
        >
          <span className="text-xs font-bold truncate flex-1" style={{ color: palette.ink }}>
            {docTitle}
          </span>
          <span className="text-[11px] font-mono-tabular shrink-0" style={{ color: palette.muted }}>
            {progressPct}%{remainingMinutes > 0 ? ` · ${remainingMinutes}m` : ''}
          </span>
        </header>
      )}

      {/* Mobile Compact Bottom Toolbar (56px — well under 15% viewport height) */}
      {!focusMode && (
        <nav
          aria-label={isEn ? 'Mobile Reader Controls' : 'ابزارک‌های حالت مطالعه موبایل'}
          className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 border-t px-2 flex items-center justify-around gap-1"
          style={panelSurfaceStyle}
        >
          <button
            type="button"
            onClick={exitReader}
            aria-label={isEn ? 'Exit Reader Mode' : 'خروج از حالت مطالعه'}
            className="min-h-[44px] min-w-[48px] px-2 rounded-lg flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer"
            style={{ color: palette.ink }}
          >
            {isEn ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            <span>{isEn ? 'Exit' : 'خروج'}</span>
          </button>

          <button
            type="button"
            data-reader-trigger="true"
            onClick={() => togglePanel('toc')}
            aria-expanded={activePanel === 'toc'}
            aria-label={isEn ? 'Table of Contents' : 'فهرست مطالب'}
            className="min-h-[44px] min-w-[48px] px-2 rounded-lg flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer"
            style={{ color: activePanel === 'toc' ? palette.accent : palette.ink }}
          >
            <List className="w-4 h-4" />
            <span>{isEn ? 'Contents' : 'فهرست'}</span>
          </button>

          <button
            type="button"
            onClick={handleQuickBookmark}
            aria-label={isEn ? 'Bookmark current position' : 'نشان‌گذاری محل فعلی'}
            className="min-h-[44px] min-w-[48px] px-2 rounded-lg flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer"
            style={{ color: bookmarkToast ? palette.accent : palette.ink }}
          >
            {bookmarkToast ? <Check className="w-4 h-4" /> : <BookmarkPlus className="w-4 h-4" />}
            <span>{bookmarkToast ? (isEn ? 'Saved' : 'ذخیره') : isEn ? 'Mark' : 'نشانک'}</span>
          </button>

          <button
            type="button"
            data-reader-trigger="true"
            onClick={() => togglePanel('typography')}
            aria-expanded={activePanel === 'typography' || activePanel === 'appearance'}
            aria-label={isEn ? 'Typography and Theme Settings' : 'تنظیمات فونت و ظاهر'}
            className="min-h-[44px] min-w-[48px] px-2 rounded-lg flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold cursor-pointer"
            style={{
              color:
                activePanel === 'typography' || activePanel === 'appearance'
                  ? palette.accent
                  : palette.ink,
            }}
          >
            <span className="font-serif text-[15px] leading-none">Aa</span>
            <span>{isEn ? 'Style' : 'ظاهر'}</span>
          </button>

          <button
            type="button"
            onClick={toggleFocusMode}
            aria-label={isEn ? 'Focus Mode' : 'حالت تمرکز'}
            className="min-h-[44px] min-w-[48px] px-2 rounded-lg flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer"
            style={{ color: palette.ink }}
          >
            <EyeOff className="w-4 h-4" />
            <span>{isEn ? 'Focus' : 'تمرکز'}</span>
          </button>
        </nav>
      )}

      {/* Continue Reading Position Restoration Banner */}
      {continueBanner && !focusMode && (
        <div
          role="region"
          aria-label={isEn ? 'Continue Reading' : 'ادامه مطالعه'}
          className="fixed top-[58px] md:top-[64px] inset-x-3 z-30 flex justify-center pointer-events-none"
        >
          <div
            className="pointer-events-auto max-w-lg w-full rounded-xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-sm"
            style={panelSurfaceStyle}
          >
            <div className="flex items-center gap-2 text-xs font-medium">
              <Bookmark className="w-4 h-4 shrink-0" style={{ color: palette.accent }} />
              <span>
                {isEn
                  ? `Resume reading from ${continueBanner.progressPct}%?`
                  : `ادامه مطالعه از ${continueBanner.progressPct}٪ این درس؟`}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={restoreSavedPosition}
                className="min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: palette.accent,
                  color: palette.isDark ? '#0B1722' : '#FFFFFF',
                }}
              >
                {isEn ? 'Resume' : 'ادامه مطالعه'}
              </button>
              <button
                type="button"
                onClick={dismissContinueBanner}
                aria-label={isEn ? 'Dismiss resume prompt' : 'بستن اعلان ادامه مطالعه'}
                className="min-h-[34px] min-w-[34px] rounded-lg inline-flex items-center justify-center cursor-pointer"
                style={{ color: palette.muted }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Expandable Settings Popover (Desktop) / Bottom Sheet (Mobile) */}
      {activePanel && (
        <div
          ref={panelRef}
          tabIndex={-1}
          role="dialog"
          aria-label={isEn ? 'Reader Settings Panel' : 'پنل تنظیمات حالت مطالعه'}
          className="fixed z-50 inset-x-2 bottom-16 md:bottom-auto md:top-16 md:inset-x-auto md:inset-inline-end-5 md:w-[390px] max-h-[76vh] rounded-2xl border flex flex-col overflow-hidden shadow-lg focus:outline-none"
          style={panelSurfaceStyle}
        >
          {/* Panel Tab Strip (fits cleanly down to 320px with always-visible Close button) */}
          <div
            className="flex items-center justify-between gap-1 p-1.5 sm:p-2 border-b shrink-0"
            style={{ borderColor: palette.border, backgroundColor: palette.surface }}
          >
            <div role="tablist" className="flex items-center gap-1 flex-1 min-w-0">
              {panelTabs.map((tab) => {
                const selected = activePanel === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActivePanel(tab.id)}
                    className="flex-1 min-w-0 min-h-[38px] px-1.5 sm:px-2 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                    style={
                      selected
                        ? {
                            backgroundColor: palette.surfaceRaised,
                            color: palette.accent,
                            border: `1px solid ${palette.border}`,
                          }
                        : { color: palette.muted }
                    }
                  >
                    <span className="hidden sm:inline-flex shrink-0">{tab.icon}</span>
                    <span className="truncate">{isEn ? tab.labelEn : tab.labelFa}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setActivePanel(null)}
              aria-label={isEn ? 'Close reader panel' : 'بستن پنل تنظیمات'}
              className="min-h-[36px] min-w-[36px] shrink-0 rounded-xl inline-flex items-center justify-center cursor-pointer"
              style={{ color: palette.muted }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Panel Scrollable Body */}
          <div className="overflow-y-auto p-4 space-y-5 text-xs">
            {/* ==================== TAB 1: TYPOGRAPHY ==================== */}
            {activePanel === 'typography' && (
              <>
                {/* Font Size Stepper + Presets + Fine Slider */}
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold" style={{ color: palette.ink }}>
                      {isEn ? 'Font Size' : 'اندازه فونت'}
                    </span>
                    <span dir="ltr" className="font-mono-tabular font-bold" style={{ color: palette.accent }}>
                      {settings.fontSizePx}px
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      dir="ltr"
                      onClick={() => updateSettings({ fontSizePx: clampFontSize(settings.fontSizePx - 1) })}
                      aria-label={isEn ? 'Decrease font size' : 'کوچک کردن فونت'}
                      disabled={settings.fontSizePx <= 14}
                      className="flex-1 min-h-[40px] rounded-xl border font-bold text-sm cursor-pointer disabled:opacity-40"
                      style={subtleSurfaceStyle}
                    >
                      A-
                    </button>
                    <button
                      type="button"
                      dir="ltr"
                      onClick={() => updateSettings({ fontSizePx: clampFontSize(settings.fontSizePx + 1) })}
                      aria-label={isEn ? 'Increase font size' : 'بزرگ کردن فونت'}
                      disabled={settings.fontSizePx >= 32}
                      className="flex-1 min-h-[40px] rounded-xl border font-bold text-base cursor-pointer disabled:opacity-40"
                      style={subtleSurfaceStyle}
                    >
                      A+
                    </button>
                  </div>

                  <div className="grid grid-cols-5 gap-1.5">
                    {READER_FONT_SIZE_PRESETS.map((px) => {
                      const active = settings.fontSizePx === px;
                      return (
                        <button
                          key={px}
                          type="button"
                          onClick={() => updateSettings({ fontSizePx: px })}
                          className="min-h-[34px] rounded-lg border font-mono-tabular font-semibold cursor-pointer transition-colors"
                          style={
                            active
                              ? { backgroundColor: palette.accentSoft, borderColor: palette.accent, color: palette.accent }
                              : subtleSurfaceStyle
                          }
                        >
                          {px}
                        </button>
                      );
                    })}
                  </div>

                  <input
                    type="range"
                    min={14}
                    max={32}
                    step={1}
                    value={settings.fontSizePx}
                    aria-label={isEn ? 'Custom font size in pixels' : 'تنظیم دقیق اندازه فونت'}
                    onChange={(e) => updateSettings({ fontSizePx: clampFontSize(Number(e.target.value)) })}
                    className="w-full accent-current cursor-pointer"
                    style={{ color: palette.accent }}
                  />
                </section>

                {/* Font Family Selector */}
                <section className="space-y-2.5 pt-3 border-t" style={{ borderColor: palette.border }}>
                  <div className="font-bold" style={{ color: palette.ink }}>
                    {isEn ? 'Typeface' : 'نوع قلم (فونت مطالعه)'}
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold" style={{ color: palette.muted }}>
                      {isEn ? 'Persian & Bilingual Academic' : 'فونت‌های فارسی و دوزبانه'}
                    </div>
                    {persianFonts.map((font) => {
                      const active = settings.fontFamily === font.id;
                      return (
                        <button
                          key={font.id}
                          type="button"
                          onClick={() => updateSettings({ fontFamily: font.id })}
                          className="w-full text-start px-3 py-2 rounded-xl border cursor-pointer transition-colors flex items-center justify-between gap-2"
                          style={
                            active
                              ? { backgroundColor: palette.accentSoft, borderColor: palette.accent, color: palette.ink }
                              : subtleSurfaceStyle
                          }
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-xs truncate" style={{ fontFamily: font.cssStack }}>
                              {isEn ? font.labelEn : font.labelFa}
                            </div>
                            <div className="text-[10px] truncate" style={{ color: palette.muted }}>
                              {isEn ? font.noteEn : font.noteFa}
                            </div>
                          </div>
                          {active && <Check className="w-4 h-4 shrink-0" style={{ color: palette.accent }} />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="text-[11px] font-semibold" style={{ color: palette.muted }}>
                      {isEn ? 'English Book Serifs & Sans' : 'فونت‌های انگلیسی کتابی و سیستمی'}
                    </div>
                    {englishFonts.map((font) => {
                      const active = settings.fontFamily === font.id;
                      return (
                        <button
                          key={font.id}
                          type="button"
                          onClick={() => updateSettings({ fontFamily: font.id })}
                          className="w-full text-start px-3 py-2 rounded-xl border cursor-pointer transition-colors flex items-center justify-between gap-2"
                          style={
                            active
                              ? { backgroundColor: palette.accentSoft, borderColor: palette.accent, color: palette.ink }
                              : subtleSurfaceStyle
                          }
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-xs truncate" style={{ fontFamily: font.cssStack }}>
                              {isEn ? font.labelEn : font.labelFa}
                            </div>
                            <div className="text-[10px] truncate" style={{ color: palette.muted }}>
                              {isEn ? font.noteEn : font.noteFa}
                            </div>
                          </div>
                          {active && <Check className="w-4 h-4 shrink-0" style={{ color: palette.accent }} />}
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Font Weight */}
                <section className="space-y-2 pt-3 border-t" style={{ borderColor: palette.border }}>
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{isEn ? 'Font Weight' : 'ضخامت قلم'}</span>
                    {!activeFont.supportsWeight500 && (
                      <span className="text-[10px]" style={{ color: palette.muted }}>
                        {isEn ? 'Regular only for this font' : 'این قلم فقط وزن معمولی دارد'}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {([400, 500] as const).map((w) => {
                      const disabled = w === 500 && !activeFont.supportsWeight500;
                      const active = settings.fontWeight === w && !disabled;
                      return (
                        <button
                          key={w}
                          type="button"
                          disabled={disabled}
                          onClick={() => updateSettings({ fontWeight: w })}
                          className="min-h-[36px] rounded-lg border font-semibold cursor-pointer disabled:opacity-40"
                          style={
                            active
                              ? { backgroundColor: palette.accentSoft, borderColor: palette.accent, color: palette.accent }
                              : subtleSurfaceStyle
                          }
                        >
                          {w === 400
                            ? isEn
                              ? 'Regular (400)'
                              : 'معمولی (۴۰۰)'
                            : isEn
                              ? 'Medium (500)'
                              : 'متوسط (۵۰۰)'}
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Line Height & Paragraph Spacing */}
                <section className="space-y-3 pt-3 border-t" style={{ borderColor: palette.border }}>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="reader-lh-range" className="font-bold">
                        {isEn ? 'Line Height' : 'فاصله خطوط'}
                      </label>
                      <span className="font-mono-tabular font-semibold" style={{ color: palette.accent }}>
                        {settings.lineHeight.toFixed(2)}
                      </span>
                    </div>
                    <input
                      id="reader-lh-range"
                      type="range"
                      min={1.45}
                      max={2.25}
                      step={0.05}
                      value={settings.lineHeight}
                      onChange={(e) => updateSettings({ lineHeight: clampLineHeight(Number(e.target.value)) })}
                      className="w-full accent-current cursor-pointer"
                      style={{ color: palette.accent }}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="reader-para-range" className="font-bold">
                        {isEn ? 'Paragraph Spacing' : 'فاصله پاراگراف‌ها'}
                      </label>
                      <span className="font-mono-tabular font-semibold" style={{ color: palette.accent }}>
                        {settings.paragraphSpacingEm.toFixed(2)}em
                      </span>
                    </div>
                    <input
                      id="reader-para-range"
                      type="range"
                      min={0.75}
                      max={2.5}
                      step={0.1}
                      value={settings.paragraphSpacingEm}
                      onChange={(e) =>
                        updateSettings({ paragraphSpacingEm: clampParagraphSpacing(Number(e.target.value)) })
                      }
                      className="w-full accent-current cursor-pointer"
                      style={{ color: palette.accent }}
                    />
                  </div>
                </section>

                {/* Reading Column Width */}
                <section className="space-y-2.5 pt-3 border-t" style={{ borderColor: palette.border }}>
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{isEn ? 'Reading Column Width' : 'عرض ستون مطالعه'}</span>
                    <span className="font-mono-tabular font-semibold" style={{ color: palette.accent }}>
                      {settings.columnWidthPx}px
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {READER_WIDTH_PRESETS.map((preset) => {
                      const active = Math.abs(settings.columnWidthPx - preset.px) <= 15;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => updateSettings({ columnWidthPx: preset.px })}
                          className="min-h-[34px] rounded-lg border text-[11px] font-semibold cursor-pointer"
                          style={
                            active
                              ? { backgroundColor: palette.accentSoft, borderColor: palette.accent, color: palette.accent }
                              : subtleSurfaceStyle
                          }
                        >
                          {isEn ? preset.labelEn : preset.labelFa}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="range"
                    min={580}
                    max={1080}
                    step={20}
                    value={settings.columnWidthPx}
                    aria-label={isEn ? 'Custom column width in pixels' : 'تنظیم دقیق عرض ستون متن'}
                    onChange={(e) => updateSettings({ columnWidthPx: clampColumnWidth(Number(e.target.value)) })}
                    className="w-full accent-current cursor-pointer"
                    style={{ color: palette.accent }}
                  />
                </section>

                {/* Text Direction Override & Reset */}
                <section className="space-y-3 pt-3 border-t" style={{ borderColor: palette.border }}>
                  <div className="space-y-1.5">
                    <span className="font-bold">{isEn ? 'Text Direction' : 'جهت متن'}</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'auto', fa: 'خودکار', en: 'Auto' },
                          { id: 'rtl', fa: 'راست‌به‌چپ', en: 'RTL' },
                          { id: 'ltr', fa: 'چپ‌به‌راست', en: 'LTR' },
                        ] as ReadonlyArray<{ id: ReaderDirectionOverride; fa: string; en: string }>
                      ).map((dirOpt) => {
                        const active = settings.direction === dirOpt.id;
                        return (
                          <button
                            key={dirOpt.id}
                            type="button"
                            onClick={() => updateSettings({ direction: dirOpt.id })}
                            className="min-h-[34px] rounded-lg border text-[11px] font-semibold cursor-pointer"
                            style={
                              active
                                ? { backgroundColor: palette.accentSoft, borderColor: palette.accent, color: palette.accent }
                                : subtleSurfaceStyle
                            }
                          >
                            {isEn ? dirOpt.en : dirOpt.fa}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={resetTypography}
                    className="w-full min-h-[38px] rounded-xl border font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                    style={subtleSurfaceStyle}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Reset Typography Defaults' : 'بازنشانی تنظیمات تایپوگرافی'}</span>
                  </button>
                </section>
              </>
            )}

            {/* ==================== TAB 2: APPEARANCE ==================== */}
            {activePanel === 'appearance' && (
              <>
                <section className="space-y-2.5">
                  <div className="font-bold">{isEn ? 'Reading Theme' : 'تم صفحه مطالعه'}</div>
                  <div className="grid grid-cols-2 gap-2">
                    {themeChoices.map((th) => {
                      const active = settings.theme === th.id;
                      return (
                        <button
                          key={th.id}
                          type="button"
                          onClick={() => updateSettings({ theme: th.id })}
                          className="p-3 rounded-xl border text-start cursor-pointer transition-colors flex items-center gap-2.5"
                          style={{
                            backgroundColor: active ? palette.accentSoft : palette.surface,
                            borderColor: active ? palette.accent : palette.border,
                            color: palette.ink,
                          }}
                        >
                          <span
                            className="w-8 h-8 rounded-lg border flex items-center justify-center font-serif font-bold text-xs shrink-0"
                            style={{
                              background: th.swatchBg,
                              color: th.swatchInk,
                              borderColor: th.swatchBorder,
                            }}
                          >
                            Aa
                          </span>
                          <span className="font-semibold text-xs leading-snug">
                            {isEn ? th.labelEn : th.labelFa}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Custom Background & Text Colors with Live WCAG 2.2 AA Validation */}
                <section className="space-y-3 pt-3 border-t" style={{ borderColor: palette.border }}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">{isEn ? 'Custom Paper & Ink Colors' : 'رنگ سفارشی صفحه و متن'}</span>
                    <button
                      type="button"
                      onClick={() => updateSettings({ theme: 'custom' })}
                      className="px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer"
                      style={
                        settings.theme === 'custom'
                          ? { backgroundColor: palette.accent, borderColor: palette.accent, color: palette.isDark ? '#0B1722' : '#FFFFFF' }
                          : subtleSurfaceStyle
                      }
                    >
                      {settings.theme === 'custom'
                        ? isEn
                          ? 'Active'
                          : 'فعال'
                        : isEn
                          ? 'Use Custom'
                          : 'فعال‌سازی'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <label
                      className="p-2.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer"
                      style={subtleSurfaceStyle}
                    >
                      <div>
                        <div className="font-semibold">{isEn ? 'Background' : 'پس‌زمینه'}</div>
                        <div dir="ltr" className="font-mono-tabular text-[10px] text-start" style={{ color: palette.muted }}>
                          {settings.customBg}
                        </div>
                      </div>
                      <input
                        type="color"
                        value={settings.customBg}
                        aria-label={isEn ? 'Custom background color' : 'رنگ پس‌زمینه سفارشی'}
                        onChange={(e) =>
                          updateSettings({ theme: 'custom', customBg: e.target.value.toUpperCase() })
                        }
                        className="w-8 h-8 rounded border-0 bg-transparent cursor-pointer"
                      />
                    </label>

                    <label
                      className="p-2.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer"
                      style={subtleSurfaceStyle}
                    >
                      <div>
                        <div className="font-semibold">{isEn ? 'Text Ink' : 'رنگ متن'}</div>
                        <div dir="ltr" className="font-mono-tabular text-[10px] text-start" style={{ color: palette.muted }}>
                          {settings.customText}
                        </div>
                      </div>
                      <input
                        type="color"
                        value={settings.customText}
                        aria-label={isEn ? 'Custom text color' : 'رنگ متن سفارشی'}
                        onChange={(e) =>
                          updateSettings({ theme: 'custom', customText: e.target.value.toUpperCase() })
                        }
                        className="w-8 h-8 rounded border-0 bg-transparent cursor-pointer"
                      />
                    </label>
                  </div>

                  {/* Live WCAG 2.2 Contrast Status Box */}
                  <div
                    role="status"
                    aria-live="polite"
                    className="rounded-xl border p-3 space-y-2"
                    style={{
                      backgroundColor: settings.customBg,
                      color: settings.customText,
                      borderColor: customContrast.passesAA ? palette.border : '#B91C1C',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span>{isEn ? 'Live Contrast Preview' : 'پیش‌نمایش زنده خوانایی'}</span>
                      <span dir="ltr" className="font-mono-tabular">
                        {customContrast.ratioFormatted} · WCAG {customContrast.level}
                      </span>
                    </div>
                    <p className="text-xs opacity-90">
                      {isEn
                        ? 'Structural dynamics equations and long academic paragraphs stay clear at high contrast.'
                        : 'متون درسی دانشگاهی، جداول فنی و روابط ریاضی با کنتراست استاندارد خوانایی بالایی دارند.'}
                    </p>
                  </div>

                  {!customContrast.passesAA && (
                    <div
                      className="rounded-xl border p-3 space-y-2"
                      style={{
                        borderColor: '#B91C1C',
                        backgroundColor: palette.surface,
                        color: palette.ink,
                      }}
                    >
                      <div className="flex items-start gap-2 text-[11px] font-semibold">
                        <AlertTriangle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400 mt-0.5" />
                        <span>
                          {isEn
                            ? `Contrast ratio (${customContrast.ratioFormatted}) is below WCAG 2.2 AA minimum (4.5:1) for body text.`
                            : `نسبت کنتراست (${customContrast.ratioFormatted}) کمتر از حداقل استاندارد WCAG 2.2 AA (4.5:1) برای متن است.`}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleAutoFixCustomContrast}
                        className="min-h-[34px] px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
                        style={{
                          backgroundColor: palette.accent,
                          color: palette.isDark ? '#0B1722' : '#FFFFFF',
                        }}
                      >
                        {isEn ? 'Apply Accessible Text Color' : 'تنظیم خودکار رنگ خوانای متن'}
                      </button>
                    </div>
                  )}
                </section>
              </>
            )}

            {/* ==================== TAB 3: TOC & BOOKMARKS ==================== */}
            {activePanel === 'toc' && (
              <>
                {/* Reading Session Summary */}
                <section
                  className="rounded-xl border p-3 grid grid-cols-3 gap-2 text-center"
                  style={subtleSurfaceStyle}
                >
                  <div>
                    <div className="text-[10px]" style={{ color: palette.muted }}>
                      {isEn ? 'Progress' : 'پیشرفت'}
                    </div>
                    <div className="font-mono-tabular font-bold text-sm" style={{ color: palette.accent }}>
                      {progressPct}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px]" style={{ color: palette.muted }}>
                      {isEn ? 'Remaining' : 'مانده'}
                    </div>
                    <div className="font-mono-tabular font-bold text-sm">
                      {remainingMinutes === 0 ? '0m' : `${remainingMinutes}m`}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px]" style={{ color: palette.muted }}>
                      {isEn ? 'Session' : 'زمان جلسه'}
                    </div>
                    <div className="font-mono-tabular font-bold text-sm">
                      <ReaderSessionClock startedAt={sessionStartedAt} active={isReaderActive} />
                    </div>
                  </div>
                </section>

                {/* Bookmarks for Current Document */}
                <section className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">
                      {isEn
                        ? `Bookmarks (${docBookmarks.length})`
                        : `نشانک‌های این درس (${docBookmarks.length})`}
                    </span>
                    <button
                      type="button"
                      onClick={handleQuickBookmark}
                      className="min-h-[32px] px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      style={{
                        backgroundColor: palette.accentSoft,
                        borderColor: palette.accent,
                        color: palette.accent,
                      }}
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Add Here' : 'افزودن اینجا'}</span>
                    </button>
                  </div>

                  {docBookmarks.length === 0 ? (
                    <p className="text-[11px] py-1" style={{ color: palette.muted }}>
                      {isEn
                        ? 'No bookmarks saved in this chapter yet. Save your place anytime.'
                        : 'هنوز نشانکی در این درس ثبت نشده است. هر بخش مهم را می‌توانید ذخیره کنید.'}
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {docBookmarks.map((bm) => (
                        <li
                          key={bm.id}
                          className="rounded-xl border px-2.5 py-2 flex items-center justify-between gap-2"
                          style={subtleSurfaceStyle}
                        >
                          <button
                            type="button"
                            onClick={() => jumpToBookmark(bm)}
                            className="flex-1 min-w-0 text-start cursor-pointer"
                          >
                            <div className="font-semibold text-xs truncate">{bm.label}</div>
                            <div className="text-[10px] font-mono-tabular" style={{ color: palette.muted }}>
                              {bm.progressPct}%
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeBookmark(bm.id)}
                            aria-label={
                              isEn ? `Delete bookmark ${bm.label}` : `حذف نشانک ${bm.label}`
                            }
                            className="min-h-[32px] min-w-[32px] rounded-lg inline-flex items-center justify-center cursor-pointer"
                            style={{ color: palette.muted }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                {/* Auto-Extracted Document Table of Contents */}
                <section className="space-y-2 pt-3 border-t" style={{ borderColor: palette.border }}>
                  <div className="font-bold">
                    {isEn ? 'Table of Contents' : 'فهرست بخش‌های این صفحه'}
                  </div>
                  {tocItems.length === 0 ? (
                    <p className="text-[11px]" style={{ color: palette.muted }}>
                      {isEn
                        ? 'Section headings will appear here automatically.'
                        : 'سرفصل‌های این متن به‌صورت خودکار در اینجا فهرست می‌شوند.'}
                    </p>
                  ) : (
                    <nav aria-label={isEn ? 'Document headings' : 'فهرست سرفصل‌های متن'}>
                      <ul className="space-y-1">
                        {tocItems.map((item) => {
                          const isCurrent = activeHeadingId === item.id;
                          const indentRem = (item.level - 1) * 0.65;
                          return (
                            <li key={item.id}>
                              <button
                                type="button"
                                aria-current={isCurrent ? 'location' : undefined}
                                onClick={() => jumpToHeading(item.id)}
                                className="w-full text-start py-1.5 px-2.5 rounded-lg text-xs cursor-pointer transition-colors truncate"
                                style={{
                                  paddingInlineStart: `${0.625 + indentRem}rem`,
                                  backgroundColor: isCurrent ? palette.accentSoft : 'transparent',
                                  color: isCurrent ? palette.accent : palette.ink,
                                  fontWeight: isCurrent || item.level <= 2 ? 600 : 400,
                                }}
                              >
                                {item.text}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </nav>
                  )}
                </section>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
