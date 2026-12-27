import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  X,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { UNIVERSITY_FACULTIES, type UniversityFaculty } from '../../data/university_faculties';
import { sortFacultiesForDisplay } from '../../lib/faculty/faculty_display_order';
import type { FacultyCurriculumNode } from '../../lib/learning/study_progress';
import { RichMathText } from '../lesson/TextbookMath';

interface FacultySidebarNavProps {
  langMode: LangMode;
  activeFaculty: UniversityFaculty;
  nodes: FacultyCurriculumNode[];
  activeNodeKey: string | null; // e.g. 'overview' | 'lesson:f4_intro' | 'chapter:ch01'
  completedLessonIds: string[];
  completedModuleKeys: string[];
  chapterModuleKeysMap?: Record<string, string[]>;
  onSelectFaculty: (facId: string) => void;
  onSelectOverview: () => void;
  onSelectNode: (node: FacultyCurriculumNode) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const FacultySidebarNav: React.FC<FacultySidebarNavProps> = memo(({
  langMode,
  activeFaculty,
  nodes,
  activeNodeKey,
  completedLessonIds,
  completedModuleKeys,
  chapterModuleKeysMap = {},
  onSelectFaculty,
  onSelectOverview,
  onSelectNode,
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const [facultyDropdownOpen, setFacultyDropdownOpen] = useState(false);
  const desktopListRef = useRef<HTMLDivElement | null>(null);
  const mobileListRef = useRef<HTMLDivElement | null>(null);
  const desktopSwitcherRef = useRef<HTMLDivElement | null>(null);
  const mobileSwitcherRef = useRef<HTMLDivElement | null>(null);
  const mobileDrawerRef = useRef<HTMLDivElement | null>(null);
  const [drawerMounted, setDrawerMounted] = useState(false);

  useEffect(() => {
    setDrawerMounted(true);
  }, []);

  // Reset faculty dropdown when mobile drawer closes
  useEffect(() => {
    if (!mobileOpen) {
      setFacultyDropdownOpen(false);
    }
  }, [mobileOpen]);

  // Close faculty switcher dropdown on Escape or outside click
  useEffect(() => {
    if (!facultyDropdownOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      const inDesktop = desktopSwitcherRef.current?.contains(target) ?? false;
      const inMobile = mobileSwitcherRef.current?.contains(target) ?? false;
      if (!inDesktop && !inMobile) {
        setFacultyDropdownOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFacultyDropdownOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [facultyDropdownOpen]);

  // Close mobile drawer on Escape when the faculty dropdown is closed
  useEffect(() => {
    if (!mobileOpen || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !facultyDropdownOpen) {
        onCloseMobile?.();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, facultyDropdownOpen, onCloseMobile]);

  // Lock body scroll below lg, focus drawer, and auto-scroll active item when drawer opens
  useEffect(() => {
    if (!mobileOpen || typeof window === 'undefined') return;

    const mq = window.matchMedia('(min-width: 1024px)');
    const previousOverflow = document.body.style.overflow;
    const applyLock = () => {
      document.body.style.overflow = mq.matches ? previousOverflow : 'hidden';
    };
    applyLock();
    mq.addEventListener('change', applyLock);

    const rafId = window.requestAnimationFrame(() => {
      const container = mobileListRef.current;
      if (!container || !activeNodeKey || activeNodeKey === 'overview') return;
      const activeEl = container.querySelector<HTMLElement>('[data-active-node="true"]');
      if (!activeEl) return;
      const containerRect = container.getBoundingClientRect();
      const itemRect = activeEl.getBoundingClientRect();
      if (itemRect.top < containerRect.top || itemRect.bottom > containerRect.bottom) {
        const targetTop =
          container.scrollTop +
          (itemRect.top - containerRect.top) -
          container.clientHeight / 2 +
          itemRect.height / 2;
        container.scrollTo({ top: Math.max(0, targetTop), behavior: 'auto' });
      }
    });

    mobileDrawerRef.current?.focus({ preventScroll: true });

    return () => {
      mq.removeEventListener('change', applyLock);
      document.body.style.overflow = previousOverflow;
      window.cancelAnimationFrame(rafId);
    };
  }, [mobileOpen, activeNodeKey, activeFaculty.id]);

  // Keep the active lesson visible inside the sidebar without hijacking window scroll
  useEffect(() => {
    const container = desktopListRef.current;
    if (!container || !activeNodeKey || activeNodeKey === 'overview') return;
    const activeEl = container.querySelector<HTMLElement>('[data-active-node="true"]');
    if (!activeEl) return;
    const containerRect = container.getBoundingClientRect();
    const itemRect = activeEl.getBoundingClientRect();
    if (itemRect.top < containerRect.top || itemRect.bottom > containerRect.bottom) {
      const targetTop =
        container.scrollTop +
        (itemRect.top - containerRect.top) -
        container.clientHeight / 2 +
        itemRect.height / 2;
      container.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
    }
  }, [activeNodeKey, activeFaculty.id]);

  const groupedNodes = useMemo(() => {
    const groups: { titleFa: string; titleEn: string; items: FacultyCurriculumNode[] }[] = [];
    for (const node of nodes) {
      const last = groups[groups.length - 1];
      if (!last || last.titleFa !== node.groupFa) {
        groups.push({ titleFa: node.groupFa, titleEn: node.groupEn, items: [node] });
      } else {
        last.items.push(node);
      }
    }
    return groups;
  }, [nodes]);

  const completedLessonSet = useMemo(() => new Set(completedLessonIds), [completedLessonIds]);
  const completedModuleSet = useMemo(() => new Set(completedModuleKeys), [completedModuleKeys]);

  const isNodeDone = (node: FacultyCurriculumNode): boolean => {
    if (node.kind === 'lesson' || node.kind === 'english_studio') {
      return completedLessonSet.has(node.targetId);
    }
    if (node.kind === 'chapter') {
      const keys = chapterModuleKeysMap[node.targetId] || [];
      return keys.length > 0 && keys.every((k) => completedModuleSet.has(k));
    }
    return false;
  };

  const doneCount = useMemo(
    () => nodes.filter((n) => isNodeDone(n)).length,
    [nodes, completedLessonSet, completedModuleSet, chapterModuleKeysMap]
  );

  const pct = nodes.length > 0 ? Math.round((doneCount / nodes.length) * 100) : 0;

  const renderBody = (isMobileDrawer = false) => (
    <>
      {/* Faculty Quick Switcher */}
      <div className="shrink-0 relative z-20 p-3.5 border-b border-[#647783]/20 dark:border-[#243B4E] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-[#647783] dark:text-[#94A8B6]">
            {uiLang === 'fa'
              ? `ناوبری دانشکده‌ها (۱ تا ${UNIVERSITY_FACULTIES.length.toLocaleString('fa-IR')})`
              : `Switch Faculty (1–${UNIVERSITY_FACULTIES.length})`}
          </span>
          {!isMobileDrawer && onToggleCollapse && (
            <button
 type="button"
 onClick={onToggleCollapse}
 title={uiLang === 'fa' ? 'جمع‌کردن فهرست' : 'Collapse sidebar'}
 aria-label={uiLang === 'fa' ? 'جمع‌کردن فهرست' : 'Collapse sidebar'}
 className="lg-btn-clear w-8 h-8 rounded-full flex items-center justify-center text-[#4B6170] hover:text-[#0F273B] dark:text-[#A8BDCC] dark:hover:text-white cursor-pointer"
 >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
          {isMobileDrawer && onCloseMobile && (
            <button
 type="button"
 onClick={onCloseMobile}
 aria-label={uiLang === 'fa' ? 'بستن فهرست' : 'Close menu'}
 className="lg-btn-clear min-h-11 min-w-11 -me-1 flex items-center justify-center rounded-full text-[#4B6170] hover:text-[#0F273B] dark:text-[#A8BDCC] dark:hover:text-white cursor-pointer"
 >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div ref={isMobileDrawer ? mobileSwitcherRef : desktopSwitcherRef} className="relative">
          <button
 type="button"
 aria-expanded={facultyDropdownOpen}
 aria-haspopup="listbox"
 onClick={() => setFacultyDropdownOpen((o) => !o)}
 className="lg-btn-clear w-full min-h-[48px] px-3.5 py-2 rounded-2xl text-start flex items-center justify-between gap-2 cursor-pointer"
 >
            <div className="min-w-0">
              <div className="text-[11px] font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                {activeFaculty.code} · {uiLang === 'fa' ? `دانشکده ${activeFaculty.num}` : `Faculty ${activeFaculty.num}`}
              </div>
              <div className="text-xs font-bold text-[#1A242D] dark:text-white lg:truncate">
                {langMode === 'en' ? activeFaculty.titleEn : activeFaculty.titleFa}
              </div>
            </div>
            <ChevronDown className={`w-4 h-4 text-[#647783] shrink-0 transition-transform ${facultyDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {facultyDropdownOpen && (
            <div className="absolute start-0 end-0 top-full mt-2 z-30 rounded-[22px] lg-surface-elevated [--lg-surface-elevated-bg:rgb(255_255_255/0.98)] dark:[--lg-surface-elevated-bg:rgb(18_33_48/0.98)] max-h-[min(18rem,55dvh)] overflow-y-auto overscroll-contain sidebar-scroll p-1.5 space-y-0.5">
              {sortFacultiesForDisplay(UNIVERSITY_FACULTIES).map((fac) => {
                const isCurr = fac.id === activeFaculty.id;
                return (
                  <button
 key={fac.id}
 type="button"
 onClick={() => {
 setFacultyDropdownOpen(false);
 onSelectFaculty(fac.id);
 onCloseMobile?.();
 }}
 className={`w-full min-h-[42px] text-start px-3 py-2 rounded-xl text-[13px] flex items-center justify-between gap-2 cursor-pointer transition-colors ${
 isCurr
 ? 'lg-btn-tinted bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] font-semibold'
 : 'text-[#1A242D] dark:text-[#E6EDF3] hover:bg-[#007AFF]/[0.06] dark:hover:bg-white/[0.07]'
 }`}
 >
                    <span className="lg:truncate">
                      {fac.num}. {langMode === 'en' ? fac.titleEn : fac.titleFa}
                    </span>
                    <span className={`font-mono-tabular text-[11px] shrink-0 ${isCurr ? 'text-white/90' : 'text-[#647783]'}`}>
                      {fac.code}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Faculty Progress Meter */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] text-[#647783] dark:text-[#94A8B6]">
            <span>{uiLang === 'fa' ? 'پیشرفت این دانشکده' : 'Faculty Progress'}</span>
            <span className="font-mono-tabular font-semibold text-[#173B59] dark:text-[#64B5FF]">
              {doneCount}/{nodes.length} ({pct}%)
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#E8EEF2] dark:bg-[#1E3549] overflow-hidden">
            <div
              className="h-full bg-[#007AFF] transition-[width] duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Overview Shortcut */}
      <div className="shrink-0 p-2.5 border-b border-[#647783]/15 dark:border-[#243B4E]">
        <button
 type="button"
 onClick={() => {
 onSelectOverview();
 onCloseMobile?.();
 }}
 className={`w-full min-h-[42px] px-3.5 py-2 rounded-2xl text-[13px] font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
 activeNodeKey === 'overview' || !activeNodeKey
 ? 'lg-btn-clear text-[#173B59] dark:text-[#7CC4FF]'
 : 'text-[#1A242D] dark:text-[#CBD6DF] hover:bg-black/[0.04] dark:hover:bg-white/[0.07]'
 }`}
 >
          <Building2 className="w-4 h-4 text-[#173B59] dark:text-[#64B5FF] shrink-0" />
          <span className="lg:truncate">
            {uiLang === 'fa' ? 'نمای کلی و درسنامه دانشکده' : 'Faculty Overview & Theory'}
          </span>
        </button>
      </div>

      {/* Curriculum Tree */}
      <div
        ref={isMobileDrawer ? mobileListRef : desktopListRef}
        className="flex-auto min-h-0 overflow-y-auto overscroll-contain sidebar-scroll p-3 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-4"
      >
        {groupedNodes.map((grp, gIdx) => (
          <div key={gIdx} className="space-y-1.5">
            <div className="px-2 py-1 text-xs font-bold text-[#647783] dark:text-[#94A8B6]">
              {uiLang === 'fa' ? grp.titleFa : grp.titleEn}
            </div>
            <div className="space-y-1">
              {grp.items.map((node, nIdx) => {
                const isActive = activeNodeKey === node.key;
                const done = isNodeDone(node);
                return (
                  <button
 key={node.key}
 type="button"
 data-active-node={isActive ? 'true' : undefined}
 onClick={() => {
 onSelectNode(node);
 onCloseMobile?.();
 }}
 className={`w-full min-h-[44px] text-start px-3 py-2.5 rounded-xl text-[13px] transition-colors flex items-start justify-between gap-2 cursor-pointer ${
 isActive
 ? 'bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] font-semibold shadow-xs'
 : 'text-[#1A242D] dark:text-[#CBD6DF] hover:bg-[#007AFF]/[0.06] dark:hover:bg-[#182C3F]'
 }`}
 >
                    <div className="flex items-start gap-2 min-w-0">
                      <span className="mt-0.5 shrink-0">
                        {done ? (
                          <CheckCircle2 className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'}`} />
                        ) : node.kind === 'chapter' ? (
                          <Layers className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-[#0284C7] dark:text-[#38BDF8]'}`} />
                        ) : node.kind === 'advanced' || (node.kind === 'english_studio' && !node.englishLessonId) ? (
                          <Sparkles className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-[#173B59] dark:text-[#64B5FF]'}`} />
                        ) : (
                          <BookOpen className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-[#647783]'}`} />
                        )}
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-base leading-7 lg:text-[13px] lg:leading-snug lg:line-clamp-2">
                          <span
                            dir="ltr"
                            className={`inline-block font-mono-tabular text-[10px] font-semibold me-2 opacity-80 ${isActive ? 'text-white/90' : 'text-[#647783]'}`}
                          >
                            {String(nIdx + 1).padStart(2, '0')}
                          </span>
                          {' '}
                          <RichMathText text={langMode === 'en' ? node.titleEn : node.titleFa} />
                        </div>
                        {node.moduleCount !== undefined && (
                          <div className={`text-[10px] font-mono-tabular ${isActive ? 'text-white/80' : 'text-[#647783]'}`}>
                            {node.moduleCount} {uiLang === 'fa' ? 'ماژول تعاملی' : 'interactive modules'}
                          </div>
                        )}
                      </div>
                    </div>
                    {isRtl ? (
                      <ChevronLeft className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${isActive ? 'text-white' : 'opacity-40'}`} />
                    ) : (
                      <ChevronRight className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${isActive ? 'text-white' : 'opacity-40'}`} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sticky Collapsible Sidebar */}
      {collapsed ? (
        <div data-reader-chrome="hide" className="hidden lg:flex flex-col items-center shrink-0 sticky top-20">
          <button
 type="button"
 onClick={onToggleCollapse}
 aria-label={uiLang === 'fa' ? 'باز کردن فهرست دروس دانشکده' : 'Expand course outline'}
 title={uiLang === 'fa' ? 'باز کردن فهرست دروس دانشکده' : 'Expand course outline'}
 className="lg-btn-clear p-2.5 rounded-2xl text-[#0F273B] dark:text-[#E6EDF3] cursor-pointer flex flex-col items-center gap-1.5"
 >
            <PanelLeftOpen className="w-4 h-4 text-[#173B59] dark:text-[#64B5FF]" />
            <span className="text-[10px] font-semibold">
              {uiLang === 'fa' ? 'فهرست' : 'Menu'}
            </span>
          </button>
        </div>
      ) : (
        <aside data-reader-chrome="hide" className="hidden lg:flex lg:flex-col w-72 xl:w-80 shrink-0 sticky top-20 max-h-[calc(100vh-6rem)] lg-card rounded-[24px] overflow-visible">
          {renderBody(false)}
        </aside>
      )}

      {/* Mobile / Tablet Slide-over Drawer (portaled to body so view transforms never trap position:fixed) */}
      {drawerMounted && mobileOpen && createPortal(
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          lang={uiLang}
          data-reader-chrome="hide"
          className="uni-drawer-backdrop fixed inset-0 z-[70] lg:hidden bg-[#0C2133]/55 backdrop-blur-xs flex justify-start"
          onClick={onCloseMobile}
        >
          <div
            ref={mobileDrawerRef}
            role="dialog"
            aria-modal="true"
            aria-label={uiLang === 'fa' ? 'فهرست دروس دانشکده' : 'Faculty course outline'}
            tabIndex={-1}
            className="faculty-study w-[390px] max-w-[92vw] h-dvh max-h-dvh flex flex-col overflow-hidden lg-surface-elevated [--lg-surface-elevated-bg:rgb(255_255_255/0.97)] dark:[--lg-surface-elevated-bg:rgb(15_29_42/0.97)] rounded-none pt-[env(safe-area-inset-top)] outline-none shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderBody(true)}
          </div>
        </div>,
        document.body
      )}
    </>
  );
});
FacultySidebarNav.displayName = 'FacultySidebarNav';
