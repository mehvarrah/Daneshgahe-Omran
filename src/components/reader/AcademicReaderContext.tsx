import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  DEFAULT_READER_SETTINGS,
  READER_FONTS,
  buildFluidFontSizeCss,
  countAcademicWords,
  createReaderBookmark,
  deleteReaderBookmark,
  estimateReadingMetrics,
  evaluateContrast,
  getDefaultSettingsForLang,
  getFontOption,
  loadAllDocumentProgress,
  loadReaderBookmarks,
  loadReaderSettings,
  resolveReaderPalette,
  saveDocumentProgress,
  saveReaderBookmarks,
  saveReaderSettings,
  type ContrastEvaluation,
  type ReaderBookmark,
  type ReaderDocumentProgress,
  type ReaderPalette,
  type ReaderSettings,
  type ResolvedReaderTheme,
} from '../../lib/reader_mode_engine';
import type { LangMode } from '../ChapterSandbox';

export interface ReaderDocumentMeta {
  id: string;
  titleFa: string;
  titleEn: string;
  subtitleFa?: string;
  subtitleEn?: string;
  langMode: LangMode;
}

export interface TocHeadingItem {
  id: string;
  text: string;
  level: 1 | 2 | 3 | 4;
}

export type ReaderPanelTab = 'typography' | 'appearance' | 'toc';

export interface AcademicReaderContextValue {
  isReaderActive: boolean;
  activeDoc: ReaderDocumentMeta | null;
  settings: ReaderSettings;
  resolvedTheme: ResolvedReaderTheme;
  palette: ReaderPalette;
  customContrast: ContrastEvaluation;
  progressPct: number;
  remainingMinutes: number;
  totalMinutes: number;
  totalWords: number;
  tocItems: TocHeadingItem[];
  activeHeadingId: string | null;
  activeHeadingText: string | null;
  bookmarks: ReaderBookmark[];
  docBookmarks: ReaderBookmark[];
  continueBanner: ReaderDocumentProgress | null;
  focusMode: boolean;
  isFullscreen: boolean;
  fullscreenSupported: boolean;
  sessionStartedAt: number | null;
  activePanel: ReaderPanelTab | null;
  enterReader: (doc: ReaderDocumentMeta, triggerEl?: HTMLElement | null) => void;
  exitReader: () => void;
  syncActiveDoc: (doc: ReaderDocumentMeta) => void;
  updateSettings: (partial: Partial<ReaderSettings>) => void;
  resetTypography: () => void;
  setActivePanel: (panel: ReaderPanelTab | null) => void;
  togglePanel: (panel: ReaderPanelTab) => void;
  toggleFocusMode: () => void;
  toggleFullscreen: () => void;
  addBookmarkHere: (customLabel?: string) => void;
  removeBookmark: (bookmarkId: string) => void;
  jumpToBookmark: (bookmark: ReaderBookmark) => void;
  jumpToHeading: (headingId: string) => void;
  restoreSavedPosition: () => void;
  dismissContinueBanner: () => void;
  refreshDocumentOutline: () => void;
}

const GOOGLE_FONTS_LINK_ID = 'omran-reader-extra-fonts';

function injectOptionalReaderFontsOnce(): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById(GOOGLE_FONTS_LINK_ID)) return;
  const families = READER_FONTS.map((f) => f.googleFontQuery)
    .filter((q): q is string => Boolean(q))
    .map((q) => `family=${q}`)
    .join('&');
  if (!families) return;

  const link = document.createElement('link');
  link.id = GOOGLE_FONTS_LINK_ID;
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?${families}&display=swap`;
  document.head.appendChild(link);
}

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const NOOP = () => {};

const FALLBACK_CONTEXT_VALUE: AcademicReaderContextValue = {
  isReaderActive: false,
  activeDoc: null,
  settings: DEFAULT_READER_SETTINGS,
  resolvedTheme: 'light',
  palette: resolveReaderPalette(DEFAULT_READER_SETTINGS, false).palette,
  customContrast: evaluateContrast(DEFAULT_READER_SETTINGS.customText, DEFAULT_READER_SETTINGS.customBg),
  progressPct: 0,
  remainingMinutes: 0,
  totalMinutes: 0,
  totalWords: 0,
  tocItems: [],
  activeHeadingId: null,
  activeHeadingText: null,
  bookmarks: [],
  docBookmarks: [],
  continueBanner: null,
  focusMode: false,
  isFullscreen: false,
  fullscreenSupported: false,
  sessionStartedAt: null,
  activePanel: null,
  enterReader: NOOP,
  exitReader: NOOP,
  syncActiveDoc: NOOP,
  updateSettings: NOOP,
  resetTypography: NOOP,
  setActivePanel: NOOP,
  togglePanel: NOOP,
  toggleFocusMode: NOOP,
  toggleFullscreen: NOOP,
  addBookmarkHere: NOOP,
  removeBookmark: NOOP,
  jumpToBookmark: NOOP,
  jumpToHeading: NOOP,
  restoreSavedPosition: NOOP,
  dismissContinueBanner: NOOP,
  refreshDocumentOutline: NOOP,
};

const AcademicReaderContext = createContext<AcademicReaderContextValue>(FALLBACK_CONTEXT_VALUE);

export function useAcademicReader(): AcademicReaderContextValue {
  return useContext(AcademicReaderContext);
}

interface AcademicReaderProviderProps {
  children: React.ReactNode;
  siteLangMode: LangMode;
}

export const AcademicReaderProvider: React.FC<AcademicReaderProviderProps> = ({
  children,
  siteLangMode,
}) => {
  const [isReaderActive, setIsReaderActive] = useState(false);
  const [activeDoc, setActiveDoc] = useState<ReaderDocumentMeta | null>(null);
  const [settings, setSettings] = useState<ReaderSettings>(() =>
    loadReaderSettings(getDefaultSettingsForLang(siteLangMode))
  );
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => getSystemPrefersDark());
  const [bookmarks, setBookmarks] = useState<ReaderBookmark[]>(() => loadReaderBookmarks());
  const [continueBanner, setContinueBanner] = useState<ReaderDocumentProgress | null>(null);
  const [focusMode, setFocusMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sessionStartedAt, setSessionStartedAt] = useState<number | null>(null);
  const [activePanel, setActivePanel] = useState<ReaderPanelTab | null>(null);

  const [tocItems, setTocItems] = useState<TocHeadingItem[]>([]);
  const [activeHeadingId, setActiveHeadingId] = useState<string | null>(null);
  const [totalWords, setTotalWords] = useState(0);
  const [progressPctState, setProgressPctState] = useState(0);

  const triggerElRef = useRef<HTMLElement | null>(null);
  const saveProgressTimerRef = useRef<number | null>(null);
  const headingElementsRef = useRef<HTMLElement[]>([]);
  const lastProgressPctRef = useRef<number>(-1);
  const lastActiveHeadingRef = useRef<string | null>(null);

  const fullscreenSupported = useMemo(() => {
    if (typeof document === 'undefined') return false;
    return Boolean(document.fullscreenEnabled || (document as unknown as Record<string, unknown>).webkitFullscreenEnabled);
  }, []);

  // Listen for OS prefers-color-scheme changes
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Listen for browser Fullscreen API changes
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const { resolvedTheme, palette } = useMemo(
    () => resolveReaderPalette(settings, systemPrefersDark),
    [settings, systemPrefersDark]
  );

  const customContrast = useMemo(
    () => evaluateContrast(settings.customText, settings.customBg),
    [settings.customText, settings.customBg]
  );

  const metrics = useMemo(
    () => estimateReadingMetrics(totalWords, progressPctState / 100, activeDoc?.langMode ?? siteLangMode),
    [totalWords, progressPctState, activeDoc?.langMode, siteLangMode]
  );

  const activeHeadingText = useMemo(() => {
    if (!activeHeadingId) return null;
    return tocItems.find((item) => item.id === activeHeadingId)?.text ?? null;
  }, [activeHeadingId, tocItems]);

  const docBookmarks = useMemo(() => {
    if (!activeDoc) return [];
    return bookmarks.filter((b) => b.docId === activeDoc.id);
  }, [bookmarks, activeDoc]);

  const scanDocumentOutline = useCallback(() => {
    if (typeof document === 'undefined') return;
    const mainEl = document.querySelector('main');
    if (!mainEl) return;

    const rawHeadings = Array.from(mainEl.querySelectorAll<HTMLElement>('h1, h2, h3, h4'));
    const items: TocHeadingItem[] = [];
    const trackedEls: HTMLElement[] = [];

    rawHeadings.forEach((el, idx) => {
      if (el.closest('[data-reader-chrome="hide"]') || el.closest('[data-reader-ui="true"]')) {
        return;
      }
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') return;
      const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!text || text.length < 2) return;

      let id = el.id;
      if (!id) {
        id = `reader-sec-${idx + 1}`;
        el.id = id;
      }
      const tagLevel = Number(el.tagName.charAt(1));
      const level = (tagLevel >= 1 && tagLevel <= 4 ? tagLevel : 2) as 1 | 2 | 3 | 4;
      items.push({ id, text: text.slice(0, 120), level });
      trackedEls.push(el);
    });

    headingElementsRef.current = trackedEls;
    setTocItems((prev) => {
      if (
        prev.length === items.length &&
        prev.every((p, i) => p.id === items[i].id && p.text === items[i].text && p.level === items[i].level)
      ) {
        return prev;
      }
      return items;
    });
    if (items.length > 0 && !lastActiveHeadingRef.current) {
      lastActiveHeadingRef.current = items[0].id;
      setActiveHeadingId(items[0].id);
    }

    const fullText = (mainEl.innerText || mainEl.textContent || '').trim();
    const nextWords = countAcademicWords(fullText);
    setTotalWords((prev) => (prev === nextWords ? prev : nextWords));
  }, []);

  const computeScrollState = useCallback(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const docEl = document.documentElement;
    const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
    const currentY = Math.max(0, window.scrollY);
    const frac = Math.min(1, Math.max(0, currentY / maxScroll));
    const pct = Math.round(frac * 100);

    if (pct !== lastProgressPctRef.current) {
      lastProgressPctRef.current = pct;
      setProgressPctState(pct);
    }

    const els = headingElementsRef.current;
    if (els.length > 0) {
      const threshold = 132;
      let currentId = els[0].id;
      for (const el of els) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= threshold) {
          currentId = el.id;
        } else {
          break;
        }
      }
      if (currentId !== lastActiveHeadingRef.current) {
        lastActiveHeadingRef.current = currentId;
        setActiveHeadingId(currentId);
      }
    }

    if (activeDoc) {
      if (saveProgressTimerRef.current !== null) {
        window.clearTimeout(saveProgressTimerRef.current);
      }
      const docId = activeDoc.id;
      saveProgressTimerRef.current = window.setTimeout(() => {
        saveDocumentProgress({
          docId,
          scrollY: currentY,
          progressPct: pct,
          updatedAt: new Date().toISOString(),
        });
      }, 800);
    }
  }, [activeDoc]);

  // Apply scoped CSS variables & data attributes to <html> strictly while Reader Mode is active
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;

    if (!isReaderActive) {
      if (!root.dataset.readerMode) return;
      delete root.dataset.readerMode;
      delete root.dataset.readerTheme;
      delete root.dataset.readerDark;
      delete root.dataset.readerDir;
      delete root.dataset.readerFocus;
      delete root.dataset.readerResume;
      const vars = [
        '--reader-bg',
        '--reader-surface',
        '--reader-surface-raised',
        '--reader-ink',
        '--reader-muted',
        '--reader-border',
        '--reader-accent',
        '--reader-accent-soft',
        '--reader-code-bg',
        '--reader-font-family',
        '--reader-font-size',
        '--reader-font-weight',
        '--reader-line-height',
        '--reader-para-spacing',
        '--reader-max-width',
      ];
      for (const v of vars) root.style.removeProperty(v);
      return;
    }

    const fontOpt = getFontOption(settings.fontFamily);
    const effectiveWeight = fontOpt.supportsWeight500 ? settings.fontWeight : 400;
    const effectiveDir =
      settings.direction === 'auto'
        ? (activeDoc?.langMode ?? siteLangMode) === 'en'
          ? 'ltr'
          : 'rtl'
        : settings.direction;

    root.dataset.readerMode = 'true';
    root.dataset.readerTheme = resolvedTheme;
    root.dataset.readerDark = palette.isDark ? 'true' : 'false';
    root.dataset.readerDir = effectiveDir;
    root.dataset.readerFocus = focusMode ? 'true' : 'false';
    root.dataset.readerResume = continueBanner && !focusMode ? 'true' : 'false';

    root.style.setProperty('--reader-bg', palette.bg);
    root.style.setProperty('--reader-surface', palette.surface);
    root.style.setProperty('--reader-surface-raised', palette.surfaceRaised);
    root.style.setProperty('--reader-ink', palette.ink);
    root.style.setProperty('--reader-muted', palette.muted);
    root.style.setProperty('--reader-border', palette.border);
    root.style.setProperty('--reader-accent', palette.accent);
    root.style.setProperty('--reader-accent-soft', palette.accentSoft);
    root.style.setProperty('--reader-code-bg', palette.codeBg);
    root.style.setProperty('--reader-font-family', fontOpt.cssStack);
    root.style.setProperty('--reader-font-size', buildFluidFontSizeCss(settings.fontSizePx));
    root.style.setProperty('--reader-font-weight', String(effectiveWeight));
    root.style.setProperty('--reader-line-height', String(settings.lineHeight));
    root.style.setProperty('--reader-para-spacing', `${settings.paragraphSpacingEm}em`);
    root.style.setProperty('--reader-max-width', `${settings.columnWidthPx}px`);
  }, [isReaderActive, settings, resolvedTheme, palette, focusMode, continueBanner, activeDoc?.langMode, siteLangMode]);

  // Passive RAF-throttled scroll tracker & TOC/word-count scanner while active
  useEffect(() => {
    if (!isReaderActive || typeof window === 'undefined') return;

    const scanTimer = window.setTimeout(() => {
      scanDocumentOutline();
      computeScrollState();
    }, 120);

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        computeScrollState();
      });
    };

    const onResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        computeScrollState();
      });
    };

    let mutationTimer: number | null = null;
    const mainEl = document.querySelector('main');
    const observer =
      mainEl && typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            if (mutationTimer !== null) window.clearTimeout(mutationTimer);
            mutationTimer = window.setTimeout(() => {
              scanDocumentOutline();
              computeScrollState();
            }, 420);
          })
        : null;
    if (observer && mainEl) {
      observer.observe(mainEl, { childList: true, subtree: true });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.clearTimeout(scanTimer);
      if (mutationTimer !== null) window.clearTimeout(mutationTimer);
      observer?.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      if (saveProgressTimerRef.current !== null) {
        window.clearTimeout(saveProgressTimerRef.current);
        saveProgressTimerRef.current = null;
      }
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [isReaderActive, activeDoc?.id, scanDocumentOutline, computeScrollState]);

  const exitReader = useCallback(() => {
    if (typeof window !== 'undefined' && activeDoc) {
      const docEl = document.documentElement;
      const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
      const pct = Math.round(Math.min(1, Math.max(0, window.scrollY / maxScroll)) * 100);
      saveDocumentProgress({
        docId: activeDoc.id,
        scrollY: window.scrollY,
        progressPct: pct,
        updatedAt: new Date().toISOString(),
      });
    }
    if (typeof document !== 'undefined' && document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    setActivePanel(null);
    setFocusMode(false);
    setContinueBanner(null);
    setSessionStartedAt(null);
    setIsReaderActive(false);

    const trigger = triggerElRef.current;
    if (trigger && typeof window !== 'undefined') {
      window.requestAnimationFrame(() => {
        if (document.contains(trigger)) {
          trigger.focus();
        }
      });
    }
  }, [activeDoc]);

  const enterReader = useCallback(
    (doc: ReaderDocumentMeta, triggerEl?: HTMLElement | null) => {
      if (triggerEl) {
        triggerElRef.current = triggerEl;
      }
      injectOptionalReaderFontsOnce();
      lastProgressPctRef.current = -1;
      lastActiveHeadingRef.current = null;
      setActiveDoc(doc);
      setActivePanel(null);
      setFocusMode(false);
      setSessionStartedAt(Date.now());
      setIsReaderActive(true);

      const allProgress = loadAllDocumentProgress();
      const saved = allProgress[doc.id];
      if (
        saved &&
        saved.progressPct >= 6 &&
        saved.progressPct <= 96 &&
        typeof window !== 'undefined' &&
        window.scrollY < 160
      ) {
        setContinueBanner(saved);
      } else {
        setContinueBanner(null);
      }
    },
    []
  );

  const syncActiveDoc = useCallback((doc: ReaderDocumentMeta) => {
    setActiveDoc((prev) => {
      if (
        prev &&
        prev.id === doc.id &&
        prev.titleFa === doc.titleFa &&
        prev.titleEn === doc.titleEn &&
        prev.langMode === doc.langMode
      ) {
        return prev;
      }
      return doc;
    });
  }, []);

  // Keyboard navigation: Escape closes panels -> focus mode -> Reader Mode
  useEffect(() => {
    if (!isReaderActive || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (activePanel !== null) {
        e.preventDefault();
        setActivePanel(null);
        return;
      }
      if (focusMode) {
        e.preventDefault();
        setFocusMode(false);
        return;
      }
      e.preventDefault();
      exitReader();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isReaderActive, activePanel, focusMode, exitReader]);

  const updateSettings = useCallback((partial: Partial<ReaderSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      saveReaderSettings(next);
      return next;
    });
  }, []);

  const resetTypography = useCallback(() => {
    const lang = activeDoc?.langMode ?? siteLangMode;
    const defaults = getDefaultSettingsForLang(lang);
    setSettings((prev) => {
      const next: ReaderSettings = {
        ...defaults,
        theme: prev.theme,
        customBg: prev.customBg,
        customText: prev.customText,
      };
      saveReaderSettings(next);
      return next;
    });
  }, [activeDoc?.langMode, siteLangMode]);

  const togglePanel = useCallback((panel: ReaderPanelTab) => {
    setActivePanel((prev) => (prev === panel ? null : panel));
  }, []);

  const toggleFocusMode = useCallback(() => {
    setActivePanel(null);
    setFocusMode((prev) => !prev);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  }, []);

  const addBookmarkHere = useCallback(
    (customLabel?: string) => {
      if (!activeDoc || typeof window === 'undefined') return;
      const defaultLabel =
        activeHeadingText ||
        (activeDoc.langMode === 'en' ? activeDoc.titleEn : activeDoc.titleFa);
      setBookmarks((prev) => {
        const next = createReaderBookmark(prev, {
          docId: activeDoc.id,
          label: customLabel?.trim() || defaultLabel,
          scrollY: window.scrollY,
          progressPct: metrics.progressPct,
          headingId: activeHeadingId ?? undefined,
        });
        saveReaderBookmarks(next);
        return next;
      });
    },
    [activeDoc, activeHeadingText, activeHeadingId, metrics.progressPct]
  );

  const removeBookmark = useCallback((bookmarkId: string) => {
    setBookmarks((prev) => {
      const next = deleteReaderBookmark(prev, bookmarkId);
      saveReaderBookmarks(next);
      return next;
    });
  }, []);

  const jumpToHeading = useCallback((headingId: string) => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    const target = document.getElementById(headingId);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - 76;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: getPrefersReducedMotion() ? 'auto' : 'smooth',
    });
    setActiveHeadingId(headingId);
    setActivePanel(null);
  }, []);

  const jumpToBookmark = useCallback(
    (bookmark: ReaderBookmark) => {
      if (typeof window === 'undefined') return;
      if (bookmark.headingId && document.getElementById(bookmark.headingId)) {
        jumpToHeading(bookmark.headingId);
        return;
      }
      window.scrollTo({
        top: Math.max(0, bookmark.scrollY),
        behavior: getPrefersReducedMotion() ? 'auto' : 'smooth',
      });
      setActivePanel(null);
    },
    [jumpToHeading]
  );

  const restoreSavedPosition = useCallback(() => {
    if (!continueBanner || typeof window === 'undefined') return;
    window.scrollTo({
      top: Math.max(0, continueBanner.scrollY),
      behavior: getPrefersReducedMotion() ? 'auto' : 'smooth',
    });
    setContinueBanner(null);
  }, [continueBanner]);

  const dismissContinueBanner = useCallback(() => {
    setContinueBanner(null);
  }, []);

  const value = useMemo<AcademicReaderContextValue>(
    () => ({
      isReaderActive,
      activeDoc,
      settings,
      resolvedTheme,
      palette,
      customContrast,
      progressPct: metrics.progressPct,
      remainingMinutes: metrics.remainingMinutes,
      totalMinutes: metrics.totalMinutes,
      totalWords: metrics.totalWords,
      tocItems,
      activeHeadingId,
      activeHeadingText,
      bookmarks,
      docBookmarks,
      continueBanner,
      focusMode,
      isFullscreen,
      fullscreenSupported,
      sessionStartedAt,
      activePanel,
      enterReader,
      exitReader,
      syncActiveDoc,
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
      refreshDocumentOutline: scanDocumentOutline,
    }),
    [
      isReaderActive,
      activeDoc,
      settings,
      resolvedTheme,
      palette,
      customContrast,
      metrics.progressPct,
      metrics.remainingMinutes,
      metrics.totalMinutes,
      metrics.totalWords,
      tocItems,
      activeHeadingId,
      activeHeadingText,
      bookmarks,
      docBookmarks,
      continueBanner,
      focusMode,
      isFullscreen,
      fullscreenSupported,
      sessionStartedAt,
      activePanel,
      enterReader,
      exitReader,
      syncActiveDoc,
      updateSettings,
      resetTypography,
      togglePanel,
      toggleFocusMode,
      toggleFullscreen,
      addBookmarkHere,
      removeBookmark,
      jumpToBookmark,
      jumpToHeading,
      restoreSavedPosition,
      dismissContinueBanner,
      scanDocumentOutline,
    ]
  );

  return (
    <AcademicReaderContext.Provider value={value}>
      {children}
    </AcademicReaderContext.Provider>
  );
};
