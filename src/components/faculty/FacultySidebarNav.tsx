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
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { UNIVERSITY_FACULTIES, type UniversityFaculty } from '../../data/university_faculties';
import { sortFacultiesForDisplay } from '../../lib/faculty/faculty_display_order';
import type { FacultyCurriculumNode } from '../../lib/learning/study_progress';
import { matchesSearchTokens, tokenizeSearchQuery } from '../../platform/i18n/search_normalize';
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
  const [mobileQuery, setMobileQuery] = useState('');
  const desktopListRef = useRef<HTMLDivElement | null>(null);
  const mobileListRef = useRef<HTMLDivElement | null>(null);
  const desktopSwitcherRef = useRef<HTMLDivElement | null>(null);
  const mobileSwitcherRef = useRef<HTMLDivElement | null>(null);
  const mobileDrawerRef = useRef<HTMLDivElement | null>(null);
  const [drawerMounted, setDrawerMounted] = useState(false);

  useEffect(() => {
    setDrawerMounted(true);
  }, []);

  // Reset faculty dropdown & search query when mobile drawer closes or faculty changes
  useEffect(() => {
    if (!mobileOpen) {
      setFacultyDropdownOpen(false);
      setMobileQuery('');
    }
  }, [mobileOpen, activeFaculty.id]);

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

  const filteredMobileGroups = useMemo(() => {
    const tokens = tokenizeSearchQuery(mobileQuery);
    if (!tokens.length) return groupedNodes;
    return groupedNodes
      .map((grp) => ({
        ...grp,
        items: grp.items.filter((n) =>
          matchesSearchTokens(tokens, [n.code, n.titleFa, n.titleEn, n.groupFa, n.groupEn])
        ),
      }))
      .filter((grp) => grp.items.length > 0);
  }, [groupedNodes, mobileQuery]);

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
  const fmtNum = (n: number) => (uiLang === 'fa' ? n.toLocaleString('fa-IR') : String(n));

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
              <div className="text-[11.5px] font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                <bdi dir="ltr">{activeFaculty.code}</bdi> · {uiLang === 'fa' ? `دانشکده ${fmtNum(activeFaculty.num)}` : `Faculty ${activeFaculty.num}`}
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
 ? 'lg-btn-tinted bg-[#0066D6] hover:bg-[#0055B3] text-white dark:bg-[#0062CC] dark:hover:bg-[#0052AD] font-semibold'
 : 'text-[#1A242D] dark:text-[#E6EDF3] hover:bg-[#007AFF]/[0.06] dark:hover:bg-white/[0.07]'
 }`}
 >
                    <span className="lg:truncate">
                      {fmtNum(fac.num)}. {langMode === 'en' ? fac.titleEn : fac.titleFa}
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
              {uiLang === 'fa'
                ? `${fmtNum(doneCount)}/${fmtNum(nodes.length)} (${fmtNum(pct)}٪)`
                : `${doneCount}/${nodes.length} (${pct}%)`}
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
 ? 'bg-[#0066D6] hover:bg-[#0055B3] text-white dark:bg-[#0062CC] dark:hover:bg-[#0052AD] font-semibold shadow-xs'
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
                            className={`inline-block font-mono-tabular text-[11px] font-semibold me-1.5 opacity-80 ${isActive ? 'text-white/90' : 'text-[#647783]'}`}
                          >
                            {uiLang === 'fa'
                              ? String(nIdx + 1).padStart(2, '0').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)])
                              : String(nIdx + 1).padStart(2, '0')}
                          </span>
                          {' '}
                          <RichMathText text={langMode === 'en' ? node.titleEn : node.titleFa} />
                        </div>
                        {node.moduleCount !== undefined && (
                          <div className={`text-[11px] font-mono-tabular ${isActive ? 'text-white/80' : 'text-[#647783]'}`}>
                            {fmtNum(node.moduleCount)} {uiLang === 'fa' ? 'ماژول تعاملی' : 'interactive modules'}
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

  const renderMobileDrawerBody = () => (
    <>
      {/* Compact Native-Style Mobile Drawer Header */}
      <div className="shrink-0 relative z-20 px-4 pt-3.5 pb-3 border-b border-[#173B59]/10 dark:border-white/10 bg-white/95 dark:bg-[#0F2032]/95 space-y-2.5">
        <div className="flex items-center gap-2">
          <div ref={mobileSwitcherRef} className="relative flex-1 min-w-0">
            <button
              type="button"
              aria-expanded={facultyDropdownOpen}
              aria-haspopup="listbox"
              onClick={() => setFacultyDropdownOpen((o) => !o)}
              className="w-full min-h-[46px] px-3 py-2 rounded-2xl bg-[#F2F6FA] dark:bg-[#162C42] border border-[#173B59]/10 dark:border-white/10 text-start flex items-center justify-between gap-2 cursor-pointer transition-colors hover:border-[#007AFF]/45"
            >
              <div className="min-w-0">
                <div className="text-[11.5px] font-mono-tabular font-bold text-[#005BBF] dark:text-[#7CC4FF] leading-tight">
                  <bdi dir="ltr">{activeFaculty.code}</bdi>
                  <span className="mx-1.5 opacity-45">·</span>
                  <span className="font-sans">
                    {uiLang === 'fa' ? `دانشکده ${fmtNum(activeFaculty.num)}` : `Faculty ${activeFaculty.num}`}
                  </span>
                </div>
                <div className="text-[14px] font-extrabold text-[#102B42] dark:text-white truncate mt-0.5">
                  {langMode === 'en' ? activeFaculty.titleEn : activeFaculty.titleFa}
                </div>
              </div>
              <ChevronDown className={`w-4 h-4 text-[#526D82] dark:text-[#9FC2DF] shrink-0 transition-transform ${facultyDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {facultyDropdownOpen && (
              <div className="absolute start-0 end-0 top-full mt-2 z-30 rounded-2xl bg-white dark:bg-[#112436] border border-[#173B59]/14 dark:border-white/14 shadow-xl max-h-[min(20rem,55dvh)] overflow-y-auto overscroll-contain sidebar-scroll p-1.5 space-y-0.5">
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
                      className={`w-full min-h-[44px] text-start px-3 py-2 rounded-xl text-[13.5px] flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        isCurr
                          ? 'bg-[#007AFF] text-white font-bold'
                          : 'text-[#102B42] dark:text-[#E6EDF3] hover:bg-[#007AFF]/[0.07] dark:hover:bg-white/[0.07] font-medium'
                      }`}
                    >
                      <span className="truncate">
                        {fmtNum(fac.num)}. {langMode === 'en' ? fac.titleEn : fac.titleFa}
                      </span>
                      <span dir="ltr" className={`font-mono-tabular text-[11px] shrink-0 ${isCurr ? 'text-white/90' : 'text-[#526D82] dark:text-[#8FB0CA]'}`}>
                        {fac.code}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label={uiLang === 'fa' ? 'بستن فهرست' : 'Close menu'}
              className="size-11 shrink-0 flex items-center justify-center rounded-full bg-[#173B59]/[0.07] dark:bg-white/10 text-[#102B42] dark:text-[#EAF2FA] hover:bg-[#173B59]/12 dark:hover:bg-white/16 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Slim progress + inline search */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[12px] text-[#4B6478] dark:text-[#9CB6CB]">
            <span>{uiLang === 'fa' ? 'پیشرفت دانشکده' : 'Faculty progress'}</span>
            <span className="font-semibold text-[#102B42] dark:text-[#7CC4FF]">
              {uiLang === 'fa'
                ? `${fmtNum(doneCount)} از ${fmtNum(nodes.length)} (${fmtNum(pct)}٪)`
                : `${doneCount}/${nodes.length} (${pct}%)`}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#E5EDF4] dark:bg-[#1C3348] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#007AFF] dark:bg-[#5BB3FF] transition-[width] duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {nodes.length > 5 && (
          <label className="relative block">
            <Search size={16} aria-hidden="true" className="absolute start-3.5 top-1/2 -translate-y-1/2 text-[#52718C] dark:text-[#9FC2DF]" />
            <input
              type="search"
              value={mobileQuery}
              onChange={(e) => setMobileQuery(e.target.value)}
              placeholder={uiLang === 'fa' ? 'جست‌وجوی درس در این دانشکده...' : 'Filter lessons...'}
              aria-label={uiLang === 'fa' ? 'جست‌وجوی درس در فهرست' : 'Filter course outline'}
              className="w-full min-h-[40px] ps-9 pe-3 py-1.5 rounded-xl bg-[#F2F6FA] dark:bg-[#162C42] border border-[#173B59]/10 dark:border-white/10 text-[14px] text-[#102B42] dark:text-white placeholder:text-[#688399] focus:outline-none focus:border-[#007AFF]"
            />
          </label>
        )}
      </div>

      {/* Scrollable Outline Tree — full remaining height, zero dead gap */}
      <div
        ref={mobileListRef}
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain sidebar-scroll px-3.5 py-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4"
      >
        {/* Overview Shortcut Row */}
        <button
          type="button"
          onClick={() => {
            onSelectOverview();
            onCloseMobile?.();
          }}
          className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-2xl text-[14px] font-bold flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
            activeNodeKey === 'overview' || !activeNodeKey
              ? 'bg-[#0C2944] text-white dark:bg-[#0062CC] dark:text-white'
              : 'bg-white dark:bg-[#112538] border border-[#173B59]/10 dark:border-white/10 text-[#102B42] dark:text-[#EAF2FA] hover:border-[#007AFF]/45'
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Building2 className={`w-4 h-4 shrink-0 ${activeNodeKey === 'overview' || !activeNodeKey ? 'text-[#7CC4FF] dark:text-white' : 'text-[#007AFF] dark:text-[#7CC4FF]'}`} />
            <span className="truncate">
              {uiLang === 'fa' ? 'نمای کلی و درسنامه دانشکده' : 'Faculty Overview & Theory'}
            </span>
          </span>
          {isRtl ? (
            <ChevronLeft className="w-4 h-4 shrink-0 opacity-70" />
          ) : (
            <ChevronRight className="w-4 h-4 shrink-0 opacity-70" />
          )}
        </button>

        {filteredMobileGroups.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#112538] border border-[#173B59]/10 dark:border-white/10 p-5 text-center space-y-2">
            <p className="text-[14px] text-[#4B6478] dark:text-[#9CB6CB]">
              {uiLang === 'fa' ? 'درسی با این عبارت پیدا نشد.' : 'No matching lessons found.'}
            </p>
            <button
              type="button"
              onClick={() => setMobileQuery('')}
              className="min-h-10 px-4 rounded-full text-[13.5px] font-bold text-[#005BBF] dark:text-[#7CC4FF] cursor-pointer"
            >
              {uiLang === 'fa' ? 'نمایش همه درس‌ها' : 'Show all lessons'}
            </button>
          </div>
        ) : (
          filteredMobileGroups.map((grp, gIdx) => (
            <div key={gIdx} className="space-y-2">
              <div className="px-1 text-[12.5px] font-bold text-[#526D82] dark:text-[#9FC2DF]">
                {uiLang === 'fa' ? grp.titleFa : grp.titleEn}
              </div>
              <div className="rounded-2xl bg-white dark:bg-[#112538] border border-[#173B59]/10 dark:border-white/10 overflow-hidden divide-y divide-[#173B59]/8 dark:divide-white/8">
                {grp.items.map((node, nIdx) => {
                  const isActive = activeNodeKey === node.key;
                  const done = isNodeDone(node);
                  const idxBadge = uiLang === 'fa'
                    ? String(nIdx + 1).padStart(2, '0').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)])
                    : String(nIdx + 1).padStart(2, '0');
                  return (
                    <button
                      key={node.key}
                      type="button"
                      data-active-node={isActive ? 'true' : undefined}
                      onClick={() => {
                        onSelectNode(node);
                        onCloseMobile?.();
                      }}
                      className={`w-full min-h-[56px] text-start px-3.5 py-3 flex items-center gap-3 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#007AFF] text-white'
                          : 'text-[#102B42] dark:text-[#EAF2FA] hover:bg-[#007AFF]/[0.05] active:bg-[#007AFF]/[0.1] dark:hover:bg-white/[0.05]'
                      }`}
                    >
                      <span
                        className={`size-8 rounded-xl shrink-0 grid place-items-center text-[12px] font-bold ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : done
                            ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                            : 'bg-[#EEF4FA] dark:bg-[#193047] text-[#173B59] dark:text-[#8EC8FF]'
                        }`}
                      >
                        {done ? <CheckCircle2 className="w-4 h-4" /> : idxBadge}
                      </span>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className={`text-[14.5px] leading-[1.55] ${isActive ? 'font-bold text-white' : 'font-semibold text-[#102B42] dark:text-[#F0F7FF]'}`}>
                          <RichMathText text={langMode === 'en' ? node.titleEn : node.titleFa} />
                        </div>
                        {node.moduleCount !== undefined && (
                          <div className={`text-[12px] ${isActive ? 'text-white/85' : 'text-[#526D82] dark:text-[#9FC2DF]'}`}>
                            {fmtNum(node.moduleCount)} {uiLang === 'fa' ? 'ماژول تعاملی' : 'interactive modules'}
                          </div>
                        )}
                      </div>
                      {isRtl ? (
                        <ChevronLeft className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#7A94A8] dark:text-[#789AB5]'}`} />
                      ) : (
                        <ChevronRight className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#7A94A8] dark:text-[#789AB5]'}`} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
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
          className="uni-drawer-backdrop fixed inset-0 z-[70] lg:hidden bg-[#081929]/55 backdrop-blur-xs flex justify-start"
          onClick={onCloseMobile}
        >
          <div
            ref={mobileDrawerRef}
            role="dialog"
            aria-modal="true"
            aria-label={uiLang === 'fa' ? 'فهرست دروس دانشکده' : 'Faculty course outline'}
            tabIndex={-1}
            className="w-[min(360px,88vw)] h-dvh max-h-dvh flex flex-col overflow-hidden bg-[#F4F8FC] dark:bg-[#0B1A29] rounded-e-[24px] border-e border-[#173B59]/12 dark:border-white/12 pt-[env(safe-area-inset-top)] outline-none shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderMobileDrawerBody()}
          </div>
        </div>,
        document.body
      )}
    </>
  );
});
FacultySidebarNav.displayName = 'FacultySidebarNav';
