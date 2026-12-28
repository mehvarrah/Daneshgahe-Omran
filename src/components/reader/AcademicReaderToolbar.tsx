import React, { useEffect, useRef, useState } from 'react';
import {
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
  Trash2,
  Type,
  X,
} from 'lucide-react';
import { READER_PALETTES, formatSessionTimer } from '../../lib/reader/reader_mode_engine';
import { ReaderPreferences } from './ReaderPreferences';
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
    palette: paper,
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
  const opener = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!activePanel || typeof document === 'undefined') return;
    panelRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus({ preventScroll: true });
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
  // Custom ink may be unreadable. Keep the controls on a calibrated surface.
  const palette = settings.theme === 'custom' ? READER_PALETTES[paper.isDark ? 'dark' : 'light'] : paper;

  const handleQuickBookmark = () => {
    addBookmarkHere();
    setBookmarkToast(true);
    if (typeof window !== 'undefined') {
      window.setTimeout(() => setBookmarkToast(false), 1800);
    }
  };

  const panelTabs: ReadonlyArray<{
    id: ReaderPanelTab;
    labelFa: string;
    labelEn: string;
    icon: React.ReactNode;
  }> = [
    { id: 'typography', labelFa: 'مطالعه', labelEn: 'Reading', icon: <Type className="w-3.5 h-3.5" /> },
    { id: 'appearance', labelFa: 'بیشتر', labelEn: 'More', icon: <Palette className="w-3.5 h-3.5" /> },
    {
      id: 'toc',
      labelFa: 'فهرست',
      labelEn: 'Contents',
      icon: <List className="w-3.5 h-3.5" />,
    },
  ];

  function closePanel() {
    setActivePanel(null);
    opener.current?.focus({ preventScroll: true });
  }

  function switchTab(event: React.KeyboardEvent) {
    const current = panelTabs.findIndex(tab => tab.id === activePanel);
    const step = isEn ? 1 : -1;
    const offsets: Record<string, number> = {
      ArrowRight: step, ArrowLeft: -step, Home: -current, End: panelTabs.length - 1 - current,
    };
    if (!(event.key in offsets)) return;
    event.preventDefault();
    setActivePanel(panelTabs[(current + offsets[event.key] + panelTabs.length) % panelTabs.length].id);
  }

  const panelSurfaceStyle: React.CSSProperties = {
    backgroundColor: `color-mix(in srgb, ${palette.surfaceRaised} 94%, transparent)`,
    backdropFilter: 'blur(22px) saturate(135%)',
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
        <div className="fixed top-3 end-3 z-50 flex items-center gap-2">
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
              <span className="text-sm font-bold truncate" style={{ color: palette.ink }}>
                {docTitle}
              </span>
              {activeHeadingText && activeHeadingText !== docTitle && (
                <span className="text-xs truncate" style={{ color: palette.muted }}>
                  {activeHeadingText}
                </span>
              )}
            </div>
          </div>

          {/* Center/End: Progress Metrics + Focused Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div
              className="hidden lg:flex items-center gap-2 text-xs font-mono-tabular px-2.5 py-1 rounded-lg border me-1"
              style={{ borderColor: palette.border, color: palette.muted }}
              aria-live="polite"
            >
              <span>{isEn ? `${progressPct}%` : `${progressPct.toLocaleString('fa-IR')}٪`}</span>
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
                        : `حدود ${remainingMinutes.toLocaleString('fa-IR')} دقیقه مانده`}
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
              onClick={e => { opener.current = e.currentTarget; togglePanel('toc'); }}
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
              onClick={e => { opener.current = e.currentTarget; activePanel === 'appearance' ? closePanel() : togglePanel('typography'); }}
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
          className="md:hidden fixed top-[3px] inset-x-0 z-40 h-11 border-b flex items-center justify-between px-3.5 gap-3"
          style={panelSurfaceStyle}
        >
          <span className="text-sm font-bold truncate flex-1 min-w-0" style={{ color: palette.ink }}>
            {docTitle}
          </span>
          <span
            className="text-xs font-mono-tabular shrink-0 ps-2.5 border-s whitespace-nowrap"
            style={{ color: palette.muted, borderColor: palette.border }}
          >
            {isEn
              ? `${progressPct}% · ${remainingMinutes}m`
              : `${progressPct.toLocaleString('fa-IR')}٪ · ${remainingMinutes.toLocaleString('fa-IR')} دقیقه`}
          </span>
        </header>
      )}

      {/* Mobile Compact Bottom Toolbar (56px — well under 15% viewport height) */}
      {!focusMode && (
        <nav
          aria-label={isEn ? 'Mobile Reader Controls' : 'ابزارک‌های حالت مطالعه موبایل'}
          className="md:hidden fixed bottom-0 inset-x-0 z-40 min-h-16 border-t px-1 flex items-center justify-around pb-[env(safe-area-inset-bottom)]"
          style={panelSurfaceStyle}
        >
          <button
            type="button"
            onClick={exitReader}
            aria-label={isEn ? 'Exit Reader Mode' : 'خروج از حالت مطالعه'}
            className="min-h-12 flex-1 min-w-0 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[13px] font-semibold cursor-pointer"
            style={{ color: palette.ink }}
          >
            {isEn ? <ArrowLeft className="size-[19px]" /> : <ArrowRight className="size-[19px]" />}
            <span>{isEn ? 'Exit' : 'خروج'}</span>
          </button>

          <button
            type="button"
            data-reader-trigger="true"
            onClick={e => { opener.current = e.currentTarget; togglePanel('toc'); }}
            aria-expanded={activePanel === 'toc'}
            aria-label={isEn ? 'Table of Contents' : 'فهرست مطالب'}
            className="min-h-12 flex-1 min-w-0 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[13px] font-semibold cursor-pointer"
            style={{ color: activePanel === 'toc' ? palette.accent : palette.ink, backgroundColor: activePanel === 'toc' ? palette.accentSoft : undefined }}
          >
            <List className="size-[19px]" />
            <span>{isEn ? 'Index' : 'فهرست'}</span>
          </button>

          <button
            type="button"
            onClick={handleQuickBookmark}
            aria-label={isEn ? 'Bookmark current position' : 'نشان‌گذاری محل فعلی'}
            className="min-h-12 flex-1 min-w-0 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[13px] font-semibold cursor-pointer"
            style={{ color: bookmarkToast ? palette.accent : palette.ink }}
          >
            {bookmarkToast ? <Check className="size-[19px]" /> : <BookmarkPlus className="size-[19px]" />}
            <span>{bookmarkToast ? (isEn ? 'Saved' : 'ذخیره') : isEn ? 'Mark' : 'نشانک'}</span>
          </button>

          <button
            type="button"
            data-reader-trigger="true"
            onClick={e => { opener.current = e.currentTarget; activePanel === 'appearance' ? closePanel() : togglePanel('typography'); }}
            aria-expanded={activePanel === 'typography' || activePanel === 'appearance'}
            aria-label={isEn ? 'Typography and Theme Settings' : 'تنظیمات فونت و ظاهر'}
            className="min-h-12 flex-1 min-w-0 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[13px] font-bold cursor-pointer"
            style={{
              backgroundColor: activePanel && activePanel !== 'toc' ? palette.accentSoft : undefined,
              color:
                activePanel === 'typography' || activePanel === 'appearance'
                  ? palette.accent
                  : palette.ink,
            }}
          >
            <span className="font-serif text-[15px] leading-none">Aa</span>
            <span>{isEn ? 'Style' : 'متن'}</span>
          </button>

          <button
            type="button"
            onClick={toggleFocusMode}
            aria-label={isEn ? 'Focus Mode' : 'حالت تمرکز'}
            className="min-h-12 flex-1 min-w-0 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[13px] font-semibold cursor-pointer"
            style={{ color: palette.ink }}
          >
            <EyeOff className="size-[19px]" />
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
                  : `ادامه مطالعه از ${continueBanner.progressPct.toLocaleString('fa-IR')}٪ این درس؟`}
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
          onKeyDown={e => {
            if (e.key === 'Escape') {
              e.preventDefault();
              e.stopPropagation();
              closePanel();
            }
          }}
          aria-label={isEn ? 'Reader Settings Panel' : 'پنل تنظیمات حالت مطالعه'}
          className="fixed z-50 inset-x-2 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] md:bottom-auto md:top-16 md:inset-x-auto md:end-5 md:w-[410px] max-h-[calc(100dvh-5.5rem-env(safe-area-inset-bottom))] rounded-[26px] border flex flex-col overflow-hidden shadow-lg focus:outline-none"
          style={panelSurfaceStyle}
        >
          {/* Panel Tab Strip (fits cleanly down to 320px with always-visible Close button) */}
          <div
            className="flex items-center justify-between gap-1 p-1.5 sm:p-2 border-b shrink-0"
            style={{ borderColor: palette.border, backgroundColor: palette.surface }}
          >
            <div role="tablist" onKeyDown={switchTab} aria-label={isEn ? 'Reading tools' : 'ابزار مطالعه'} className="flex items-center gap-1 flex-1 min-w-0">
              {panelTabs.map((tab) => {
                const selected = activePanel === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`reader-tab-${tab.id}`}
                    aria-controls="reader-panel-content"
                    tabIndex={selected ? 0 : -1}
                    aria-selected={selected}
                    onClick={() => setActivePanel(tab.id)}
                    className="flex-1 min-w-0 min-h-11 px-1 py-1.5 rounded-2xl text-sm font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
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
              onClick={closePanel}
              aria-label={isEn ? 'Close reader panel' : 'بستن پنل تنظیمات'}
              className="min-h-11 min-w-11 shrink-0 rounded-xl inline-flex items-center justify-center cursor-pointer"
              style={{ color: palette.muted }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div key={activePanel} role="tabpanel" aria-labelledby={`reader-tab-${activePanel}`}
            id="reader-panel-content" className="min-h-0 overflow-y-auto overscroll-contain p-3 sm:p-4 space-y-4 text-base">
            {activePanel !== 'toc' && (
              <ReaderPreferences en={isEn} palette={palette} advanced={activePanel === 'appearance'} close={closePanel} />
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
                    <div className="text-sm" style={{ color: palette.muted }}>
                      {isEn ? 'Progress' : 'پیشرفت'}
                    </div>
                    <div className="font-mono-tabular font-bold text-sm" style={{ color: palette.accent }}>
                      {isEn ? `${progressPct}%` : `${progressPct.toLocaleString('fa-IR')}٪`}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm" style={{ color: palette.muted }}>
                      {isEn ? 'Remaining' : 'مانده'}
                    </div>
                    <div className="font-mono-tabular font-bold text-sm">
                      {isEn
                        ? remainingMinutes === 0
                          ? '0m'
                          : `${remainingMinutes}m`
                        : `${remainingMinutes.toLocaleString('fa-IR')} دقیقه`}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm" style={{ color: palette.muted }}>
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
                        : `نشانک‌های این درس (${docBookmarks.length.toLocaleString('fa-IR')})`}
                    </span>
                    <button
                      type="button"
                      onClick={handleQuickBookmark}
                      className="min-h-11 px-2.5 py-1 rounded-lg border text-sm font-semibold inline-flex items-center gap-1 cursor-pointer"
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
                    <p className="text-sm py-1" style={{ color: palette.muted }}>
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
                            <div className="font-semibold text-base">{bm.label}</div>
                            <div className="text-sm font-mono-tabular" style={{ color: palette.muted }}>
                              {bm.progressPct}%
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeBookmark(bm.id)}
                            aria-label={
                              isEn ? `Delete bookmark ${bm.label}` : `حذف نشانک ${bm.label}`
                            }
                            className="min-h-11 min-w-11 rounded-lg inline-flex items-center justify-center cursor-pointer"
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
                    <p className="text-sm" style={{ color: palette.muted }}>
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
                                className="w-full text-start py-1.5 px-2.5 rounded-lg text-base leading-7 cursor-pointer transition-colors [overflow-wrap:anywhere]"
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
