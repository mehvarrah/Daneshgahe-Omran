import React, { memo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  Headphones,
  Play,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import type { ChopraChapterRegistryItem } from '../../data/faculties/fac07/chopra_tracking_matrix';
import { RichMathText } from '../lesson/TextbookMath';
import {
  CHOPRA_CHAPTER_VISUAL_META,
  formatChapterFolio,
  getChapterAudioBadgeInfo,
  getConciseCrossLinks,
  getFacultyShortLabel,
  stripChapterPrefix,
  toPersianDigits,
  type ChopraPartMeta,
  type ChopraPhysicsMotif,
} from '../../lib/chopra/chopra_chapter_cards';

/**
 * Minimalist Architectural Blueprint Vector Motifs (36×36 viewport)
 * Each Chopra chapter carries an authentic structural-dynamics visual cue —
 * crisp vector drafting linework with zero noise, zero gradients-slop, instant Light/Dark legibility.
 */
export const ChopraChapterMotifSvg: React.FC<{
  motif: ChopraPhysicsMotif;
  className?: string;
}> = memo(({ motif, className = 'w-9 h-9' }) => {
  const commonProps = {
    viewBox: '0 0 40 40',
    fill: 'none',
    'aria-hidden': true as const,
    className,
  };

  switch (motif) {
    case 'sdof_frame':
      return (
        <svg {...commonProps}>
          <path d="M7 33H33" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.45" />
          <path d="M12 33V13H28V33" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="11" y="10" width="18" height="4.5" rx="1.5" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="1.5" />
          <path d="M6 12.2H10.5M8.5 10L10.7 12.2L8.5 14.4" stroke="#007AFF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'damped_decay':
      return (
        <svg {...commonProps}>
          <path d="M5 21H35" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2.5" opacity="0.4" />
          <path d="M6 9C14 11 22 15.5 34 18.5" stroke="#007AFF" strokeWidth="1.2" strokeDasharray="2 2" opacity="0.65" />
          <path d="M6 21C8.5 9 11.5 9 14 21C16.5 30 19.5 30 22 21C24.5 14.5 27.5 14.5 30 21C31.5 24.5 33 24.5 34.5 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'resonance_peak':
      return (
        <svg {...commonProps}>
          <path d="M6 32H34M7 32V8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.45" />
          <path d="M20 32V9" stroke="#007AFF" strokeWidth="1.2" strokeDasharray="2 2" opacity="0.65" />
          <path d="M7 27C13 26.5 17 22 20 9.5C23 22 26 28.5 34 30.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="20" cy="9.5" r="2.2" fill="#007AFF" />
        </svg>
      );
    case 'pulse_duhamel':
      return (
        <svg {...commonProps}>
          <path d="M5 31H35" stroke="currentColor" strokeWidth="1.3" opacity="0.45" />
          <path d="M8 31V14H18V31" fill="#007AFF" fillOpacity="0.14" stroke="#007AFF" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M18 22C21 15 24 27 27 21C29.5 17 32 23 34.5 20" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case 'newmark_steps':
      return (
        <svg {...commonProps}>
          <path d="M6 31H34" stroke="currentColor" strokeWidth="1.3" opacity="0.45" />
          <path d="M8 26L14 14L20 18L26 11L32 22" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14 14V31M20 18V31M26 11V31" stroke="#007AFF" strokeWidth="1.1" strokeDasharray="2 2" opacity="0.6" />
          <circle cx="14" cy="14" r="2" fill="#007AFF" />
          <circle cx="20" cy="18" r="2" fill="#007AFF" />
          <circle cx="26" cy="11" r="2" fill="#007AFF" />
        </svg>
      );
    case 'response_spectrum':
      return (
        <svg {...commonProps}>
          <path d="M6 32H34M7 32V8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.45" />
          <path d="M7 28L12 12H20C23.5 12 26 24 34 28.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7 29.5L13 18H21C25 18 27 26.5 34 29.8" stroke="#007AFF" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case 'hysteresis_loop':
      return (
        <svg {...commonProps}>
          <path d="M5 20H35M20 6V34" stroke="currentColor" strokeWidth="1.2" opacity="0.38" />
          <path d="M11 28L16 12H29L24 28H11Z" fill="#007AFF" fillOpacity="0.14" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="16" cy="12" r="2" fill="#007AFF" />
          <circle cx="24" cy="28" r="2" fill="#007AFF" />
        </svg>
      );
    case 'rayleigh_beam':
      return (
        <svg {...commonProps}>
          <path d="M9 33H27" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" opacity="0.5" />
          <path d="M18 33V8" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2.5 2.5" opacity="0.45" />
          <path d="M18 33C18 22 22 14 29 8.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="29" cy="8.5" r="2.2" fill="#007AFF" />
        </svg>
      );
    case 'mdof_frame':
      return (
        <svg {...commonProps}>
          <path d="M9 34H31" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />
          <path d="M13 34V8H27V34M13 25H27M13 16.5H27" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="27" cy="8" r="2" fill="#007AFF" />
          <circle cx="27" cy="16.5" r="2" fill="#007AFF" />
          <circle cx="27" cy="25" r="2" fill="#007AFF" />
        </svg>
      );
    case 'eigen_modes':
      return (
        <svg {...commonProps}>
          <path d="M13 34V7M27 34V7" stroke="currentColor" strokeWidth="1.1" strokeDasharray="2 2.5" opacity="0.4" />
          <path d="M13 34C13 22 16 14 19 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M27 34C21 26 33 17 24 8" stroke="#007AFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'damping_matrix':
      return (
        <svg {...commonProps}>
          <path d="M6 31H34M7 31V9" stroke="currentColor" strokeWidth="1.3" opacity="0.45" />
          <path d="M9 12C13 26 22 27 33 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="15.5" cy="22.8" r="2" fill="#007AFF" />
          <circle cx="25.5" cy="21" r="2" fill="#007AFF" />
        </svg>
      );
    case 'tmd_modal':
      return (
        <svg {...commonProps}>
          <path d="M9 33H31M13 33V15H27V33" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="16" y="7" width="8" height="5" rx="1.5" fill="#007AFF" fillOpacity="0.22" stroke="#007AFF" strokeWidth="1.6" />
          <path d="M20 12V15" stroke="#007AFF" strokeWidth="1.6" />
        </svg>
      );
    case 'cqc_spectrum':
      return (
        <svg {...commonProps}>
          <path d="M6 31H34" stroke="currentColor" strokeWidth="1.3" opacity="0.45" />
          <path d="M8 29C12 10 17 10 21 29" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M17 29C21 13 27 13 32 29" stroke="#007AFF" strokeWidth="1.9" strokeLinecap="round" opacity="0.85" />
        </svg>
      );
    case 'nonclassical_damping':
      return (
        <svg {...commonProps}>
          <circle cx="20" cy="20" r="11" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2.5" opacity="0.55" />
          <path d="M7 20H33M20 7V33" stroke="currentColor" strokeWidth="1.2" opacity="0.38" />
          <circle cx="15" cy="13.5" r="2.2" fill="#007AFF" />
          <circle cx="15" cy="26.5" r="2.2" fill="#007AFF" />
        </svg>
      );
    case 'ritz_reduction':
      return (
        <svg {...commonProps}>
          <rect x="7" y="10" width="12" height="20" rx="2" stroke="currentColor" strokeWidth="1.7" opacity="0.6" />
          <path d="M21 20H26M24 17.5L26.5 20L24 22.5" stroke="#007AFF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="28" y="14" width="6" height="12" rx="1.5" fill="#007AFF" fillOpacity="0.18" stroke="#007AFF" strokeWidth="1.7" />
        </svg>
      );
    case 'mdof_nonlinear':
      return (
        <svg {...commonProps}>
          <path d="M10 33H30" stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
          <path d="M13 33L16 21L21 10H30L25 21L22 33" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="13" cy="33" r="2.2" fill="#007AFF" />
          <circle cx="22" cy="33" r="2.2" fill="#007AFF" />
        </svg>
      );
    case 'continuous_beam':
      return (
        <svg {...commonProps}>
          <path d="M6 21H34" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2.5 2.5" opacity="0.42" />
          <path d="M6 21C13 9 20 33 34 21" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M6 24L4 28H8L6 24ZM34 24L32 28H36L34 24Z" fill="#007AFF" />
        </svg>
      );
    case 'fem_mesh':
      return (
        <svg {...commonProps}>
          <path d="M8 10H32V30H8V10ZM20 10V30M8 20H32M8 10L20 20L32 10M8 30L20 20L32 30" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" opacity="0.82" />
          <circle cx="20" cy="20" r="2.2" fill="#007AFF" />
          <circle cx="8" cy="10" r="1.6" fill="currentColor" />
          <circle cx="32" cy="30" r="1.6" fill="currentColor" />
        </svg>
      );
    case 'tall_building':
      return (
        <svg {...commonProps}>
          <path d="M8 34H32" stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
          <path d="M14 34V7H26V34M14 14H26M14 21H26M14 28H26" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M29 33C31 24 31 15 29 8" stroke="#007AFF" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'pushover_curve':
      return (
        <svg {...commonProps}>
          <path d="M6 32H34M7 32V8" stroke="currentColor" strokeWidth="1.3" opacity="0.45" />
          <path d="M7 32L15 16L24 12.5L33 14" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="15" cy="16" r="2.1" fill="#007AFF" />
          <circle cx="24" cy="12.5" r="2.1" fill="#007AFF" />
        </svg>
      );
    case 'base_isolation':
      return (
        <svg {...commonProps}>
          <path d="M7 34H33" stroke="currentColor" strokeWidth="1.6" opacity="0.45" />
          <rect x="11" y="27.5" width="6" height="4.5" rx="1" fill="#007AFF" fillOpacity="0.28" stroke="#007AFF" strokeWidth="1.5" />
          <rect x="23" y="27.5" width="6" height="4.5" rx="1" fill="#007AFF" fillOpacity="0.28" stroke="#007AFF" strokeWidth="1.5" />
          <path d="M10 27V10H30V27M10 18.5H30" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
    case 'code_spectrum':
      return (
        <svg {...commonProps}>
          <path d="M6 32H34M7 32V8" stroke="currentColor" strokeWidth="1.3" opacity="0.45" />
          <path d="M7 22L12 13H21C25 13 28 22 34 26" stroke="#007AFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 13V32M21 13V32" stroke="currentColor" strokeWidth="1.1" strokeDasharray="2 2" opacity="0.45" />
        </svg>
      );
    case 'retrofit_curve':
      return (
        <svg {...commonProps}>
          <path d="M6 32H34M7 32V8" stroke="currentColor" strokeWidth="1.3" opacity="0.45" />
          <path d="M7 32C12 19 20 14 33 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M11 9C16 18 22 25 32 30" stroke="#007AFF" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="17.5" cy="18.2" r="2.4" fill="#007AFF" />
        </svg>
      );
    case 'fourier_freq':
      return (
        <svg {...commonProps}>
          <path d="M6 31H34" stroke="currentColor" strokeWidth="1.3" opacity="0.45" />
          <path d="M10 31V22M15 31V11M20 31V17M25 31V14M30 31V24" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="15" cy="11" r="2" fill="#007AFF" />
          <circle cx="25" cy="14" r="2" fill="#007AFF" />
        </svg>
      );
    case 'notation_alpha':
      return (
        <svg {...commonProps}>
          <path d="M11 28L20 10L29 28M14 23H26" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="30.5" cy="11.5" r="2.5" stroke="#007AFF" strokeWidth="1.8" />
        </svg>
      );
    case 'index_pages':
    default:
      return (
        <svg {...commonProps}>
          <rect x="8" y="8" width="24" height="24" rx="3" stroke="currentColor" strokeWidth="1.6" opacity="0.65" />
          <path d="M13 15H27M13 20H24M13 25H21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="26.5" cy="25" r="1.8" fill="#007AFF" />
        </svg>
      );
  }
});
ChopraChapterMotifSvg.displayName = 'ChopraChapterMotifSvg';

export interface ChopraPartHeaderProps {
  meta: ChopraPartMeta;
  chapterCount: number;
  completedCount: number;
  audioCount: number;
  langMode: LangMode;
}

/**
 * Editorial Monograph Book-Part Divider Header (Part I, II, III, Appendices)
 * Clean hairline separation, zero nested cards, tabular page spans & progress ratio.
 */
export const ChopraPartHeader: React.FC<ChopraPartHeaderProps> = memo(
  ({ meta, chapterCount, completedCount, audioCount, langMode }) => {
    const uiLang = langMode === 'en' ? 'en' : 'fa';
    const pct = chapterCount > 0 ? Math.round((completedCount / chapterCount) * 100) : 0;

    return (
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-[#173B59]/14 dark:border-[#2A4256]">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-[#647783] dark:text-[#94A8B6]">
            <span dir="ltr" className="font-mono-tabular font-bold text-[#0066D6] dark:text-[#64B5FF]">
              PART {meta.roman}
            </span>
            <span aria-hidden="true" className="opacity-50">·</span>
            <span className="font-mono-tabular">
              {uiLang === 'fa' ? `ص ${toPersianDigits(meta.pages)}` : `pp. ${meta.pages}`}
            </span>
            <span aria-hidden="true" className="opacity-50">·</span>
            <span className="font-mono-tabular">
              {uiLang === 'fa'
                ? `${toPersianDigits(chapterCount)} فصل`
                : `${chapterCount} ${chapterCount === 1 ? 'node' : 'nodes'}`}
            </span>
            {audioCount > 0 && (
              <>
                <span aria-hidden="true" className="opacity-50">·</span>
                <span className="inline-flex items-center gap-1 text-[#0066D6] dark:text-[#7CC4FF]">
                  <Headphones className="w-3 h-3 shrink-0" />
                  <span>
                    {uiLang === 'fa'
                      ? `${toPersianDigits(audioCount)} پادکست صوتی`
                      : `${audioCount} Audio Podcasts`}
                  </span>
                </span>
              </>
            )}
          </div>
          <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-[#0F273B] dark:text-white leading-snug">
            {langMode === 'en' ? meta.titleEn : meta.titleFa}
          </h3>
          <p className="text-xs text-[#647783] dark:text-[#94A8B6] leading-relaxed">
            {langMode === 'en' ? meta.subtitleEn : meta.subtitleFa}
          </p>
        </div>

        <div className="shrink-0 flex items-center gap-2.5 self-start sm:self-end">
          <span className="text-[11px] font-mono-tabular font-semibold text-[#46555F] dark:text-[#CBD6DF] whitespace-nowrap">
            {uiLang === 'fa'
              ? `${toPersianDigits(completedCount)} از ${toPersianDigits(chapterCount)}`
              : `${completedCount}/${chapterCount}`}
          </span>
          <div
            aria-hidden="true"
            className="w-20 h-1.5 rounded-full bg-[#E3EBF1] dark:bg-[#1E3549] overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-[#007AFF] dark:bg-[#3291FF] transition-[width] duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>
    );
  }
);
ChopraPartHeader.displayName = 'ChopraPartHeader';

export interface ChopraResumeStripProps {
  chapter: ChopraChapterRegistryItem;
  isResuming: boolean;
  langMode: LangMode;
  onOpenLesson: (lessonId: string) => void;
}

/**
 * Contextual "Jump Back In" / "Start From Chapter 1" Editorial Strip
 * Follows Apple Books & Brilliant.org UX research: 1 clear next logical action above the syllabus.
 */
export const ChopraResumeStrip: React.FC<ChopraResumeStripProps> = memo(
  ({ chapter, isResuming, langMode, onOpenLesson }) => {
    const uiLang = langMode === 'en' ? 'en' : 'fa';
    const isRtl = langMode !== 'en';
    const visual = CHOPRA_CHAPTER_VISUAL_META[chapter.lessonId];
    const audioInfo = getChapterAudioBadgeInfo(chapter.lessonId, uiLang);
    const folio = formatChapterFolio(chapter.chapterNumber, uiLang === 'fa');
    const cleanTitle = stripChapterPrefix(langMode === 'en' ? chapter.titleEn : chapter.titleFa);

    return (
      <div className="rounded-2xl border border-[#007AFF]/25 dark:border-[#64B5FF]/25 bg-[#F2F8FF]/85 dark:bg-[#112438]/90 px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="shrink-0 w-11 h-11 rounded-xl bg-white dark:bg-[#0D1C2B] border border-[#007AFF]/20 dark:border-[#64B5FF]/25 flex items-center justify-center text-[#173B59] dark:text-[#7CC4FF]">
            <ChopraChapterMotifSvg motif={visual?.motif ?? 'sdof_frame'} className="w-7 h-7" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-[#0066D6] dark:text-[#7CC4FF]">
              <span>
                {isResuming
                  ? uiLang === 'fa'
                    ? 'ادامه مطالعه از آخرین فصل'
                    : 'Continue where you left off'
                  : uiLang === 'fa'
                    ? 'پیشنهاد شروع مسیر چوپرا'
                    : 'Recommended starting point'}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono-tabular whitespace-nowrap">
                <span aria-hidden="true" className="opacity-50">·</span>
                <span>
                  {typeof chapter.chapterNumber === 'number'
                    ? uiLang === 'fa'
                      ? `فصل ${folio}`
                      : `Chapter ${folio}`
                    : chapter.code}
                </span>
              </span>
              {audioInfo && (
                <span className="inline-flex items-center gap-1 font-mono-tabular whitespace-nowrap">
                  <span aria-hidden="true" className="opacity-50">·</span>
                  <Headphones className="w-3 h-3 shrink-0" />
                  <span>{audioInfo.durationText}</span>
                </span>
              )}
            </div>
            <div className="text-sm sm:text-[15px] font-bold text-[#0F273B] dark:text-white truncate">
              {cleanTitle}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenLesson(chapter.lessonId)}
          className="shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] rounded-full bg-[#0066D6] hover:bg-[#0055B3] dark:bg-[#0062CC] dark:hover:bg-[#0052AD] text-white px-4 py-2 text-xs font-bold whitespace-nowrap cursor-pointer transition-colors duration-150"
        >
          <Play className="w-3.5 h-3.5 fill-current shrink-0" />
          <span>
            {isResuming
              ? uiLang === 'fa'
                ? 'ادامه فصل'
                : 'Resume Chapter'
              : uiLang === 'fa'
                ? 'شروع فصل اول'
                : 'Start Chapter 1'}
          </span>
          {isRtl ? <ArrowLeft className="w-3.5 h-3.5 shrink-0" /> : <ArrowRight className="w-3.5 h-3.5 shrink-0" />}
        </button>
      </div>
    );
  }
);
ChopraResumeStrip.displayName = 'ChopraResumeStrip';

export interface ChopraChapterCardProps {
  chapter: ChopraChapterRegistryItem;
  subCount: number;
  isDone: boolean;
  isFull: boolean;
  isCurrent: boolean;
  langMode: LangMode;
  spanClassName?: string;
  onOpenLesson: (lessonId: string) => void;
  onOpenCrossFacultyLesson: (facultyId: string, lessonId: string) => void;
}

/**
 * Redesigned Chopra Textbook Chapter Entry Card
 * - Architectural Monograph aesthetic: clean hairline borders, zero pill-sandwiches,
 *   bespoke structural-dynamics SVG motif tile, tabular folio numeral, KaTeX governing formula,
 *   live audio podcast duration & interactive lab scent, humanized cross-faculty links,
 *   and full-card click target with accessible stretched-button semantics.
 */
export const ChopraChapterCard: React.FC<ChopraChapterCardProps> = memo(
  ({
    chapter,
    subCount,
    isDone,
    isFull,
    isCurrent,
    langMode,
    spanClassName = '',
    onOpenLesson,
    onOpenCrossFacultyLesson,
  }) => {
    const uiLang = langMode === 'en' ? 'en' : 'fa';
    const isRtl = langMode !== 'en';
    const visual = CHOPRA_CHAPTER_VISUAL_META[chapter.lessonId];
    const audioInfo = getChapterAudioBadgeInfo(chapter.lessonId, uiLang);
    const folio = formatChapterFolio(chapter.chapterNumber, uiLang === 'fa');
    const cleanTitle = stripChapterPrefix(langMode === 'en' ? chapter.titleEn : chapter.titleFa);
    const crossLinks = getConciseCrossLinks(chapter.crossFacultyLinks, 2);

    const isAppendix = typeof chapter.chapterNumber !== 'number';
    const kickerChapterLabel = isAppendix
      ? uiLang === 'fa'
        ? `ضمیمه ${folio}`
        : `Appendix ${folio}`
      : uiLang === 'fa'
        ? `فصل ${folio}`
        : `Chapter ${folio}`;

    const appendixText =
      uiLang === 'fa'
        ? visual?.appendixFa
        : visual?.appendixEn ?? chapter.chapterAppendix;

    const cardSurfaceClass = isDone
      ? 'bg-emerald-50/35 dark:bg-emerald-950/15 border-emerald-300/75 dark:border-emerald-800/70 hover:border-emerald-500/80 dark:hover:border-emerald-500/70'
      : isCurrent
        ? 'bg-[#F5FAFF] dark:bg-[#12263A] border-[#007AFF]/45 dark:border-[#64B5FF]/50 hover:border-[#007AFF] dark:hover:border-[#64B5FF]'
        : 'bg-white dark:bg-[#112232] border-[#173B59]/14 dark:border-[#243B4E] hover:border-[#007AFF]/60 dark:hover:border-[#64B5FF]/55';

    return (
      <article
        data-testid={`chopra-chapter-card-${chapter.lessonId}`}
        className={`group relative rounded-2xl border overflow-hidden flex flex-col justify-between transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgba(12,33,51,0.28)] dark:hover:shadow-[0_16px_34px_-18px_rgba(0,0,0,0.65)] ${cardSurfaceClass} ${spanClassName}`}
      >
        <div className="p-4 sm:p-5 space-y-3.5">
          {/* Top Row: Editorial Physics Tile + Chapter Folio Kicker & Completion Status */}
          <div className="flex items-start gap-3.5">
            {/* Architectural Drafting Physics Tile + Editorial Folio Index */}
            <div
              className={`shrink-0 w-14 h-14 rounded-xl border flex flex-col items-center justify-center relative transition-colors duration-200 ${
                isDone
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-300'
                  : isCurrent
                    ? 'bg-[#E8F3FF] dark:bg-[#0C2136] border-[#007AFF]/30 dark:border-[#64B5FF]/35 text-[#0F273B] dark:text-[#93D5FF]'
                    : 'bg-[#F4F7FA] dark:bg-[#0D1B29] border-[#173B59]/12 dark:border-white/10 text-[#173B59] dark:text-[#9AC0DC] group-hover:border-[#007AFF]/35 dark:group-hover:border-[#64B5FF]/40'
              }`}
            >
              <ChopraChapterMotifSvg motif={visual?.motif ?? 'sdof_frame'} className="w-8 h-8" />
              <span
                aria-hidden="true"
                className="font-mono-tabular text-[9.5px] font-extrabold leading-none tracking-tight text-[#46555F] dark:text-[#9AC0DC] mt-0.5"
              >
                {folio}
              </span>
            </div>

            {/* Kicker + Title + Optional Bilingual Subtitle */}
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#647783] dark:text-[#94A8B6]">
                  <span className="font-bold text-[#173B59] dark:text-[#E6EDF3]">
                    {kickerChapterLabel}
                  </span>
                  <span aria-hidden="true" className="opacity-45">·</span>
                  <span dir="ltr" className="font-mono-tabular text-[10.5px]">
                    {chapter.code}
                  </span>
                </div>

                {/* Unboxed Status Indicator (Color + Icon + Explicit Text — WCAG 1.4.1) */}
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap ${
                    isDone
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : isCurrent
                        ? 'text-[#0066D6] dark:text-[#64B5FF]'
                        : isFull
                          ? 'text-[#173B59] dark:text-[#9AC0DC]'
                          : 'text-[#647783] dark:text-[#94A8B6]'
                  }`}
                >
                  {isDone && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                  <span>
                    {isDone
                      ? uiLang === 'fa'
                        ? 'تکمیل‌شده'
                        : 'Completed'
                      : isCurrent
                        ? uiLang === 'fa'
                          ? 'در حال مطالعه'
                          : 'In Progress'
                        : isFull
                          ? uiLang === 'fa'
                            ? 'درس کامل'
                            : 'Full Lesson'
                          : uiLang === 'fa'
                            ? `فاز ${toPersianDigits(chapter.targetPhase)}`
                            : `Phase ${chapter.targetPhase}`}
                  </span>
                </span>
              </div>

              {/* Primary Stretched Clickable Headline — makes the entire card tactile & keyboard accessible */}
              <h4 className="text-[15px] sm:text-base font-extrabold text-[#0F273B] dark:text-white leading-snug group-hover:text-[#0066D6] dark:group-hover:text-[#7CC4FF] transition-colors duration-150">
                <button
                  type="button"
                  onClick={() => onOpenLesson(chapter.lessonId)}
                  className="text-start cursor-pointer focus:outline-none after:absolute after:inset-0 after:content-['']"
                >
                  {cleanTitle}
                </button>
              </h4>

              {langMode === 'bi' && (
                <div
                  dir="ltr"
                  className="text-[11.5px] font-medium text-[#647783] dark:text-[#94A8B6] leading-snug truncate"
                >
                  {stripChapterPrefix(chapter.titleEn)}
                </div>
              )}
            </div>
          </div>

          {/* Concise 1–2 Line Intuitive Hook */}
          {visual && (
            <p className="text-xs sm:text-[13px] text-[#46555F] dark:text-[#B4C4D0] leading-relaxed line-clamp-2">
              <RichMathText text={langMode === 'en' ? visual.hookEn : visual.hookFa} />
            </p>
          )}

          {/* Governing Equation Signature Strip (Clean Hairline Inset, Zero Pill Clutter) */}
          {visual?.formulaTex && (
            <div className="flex items-center justify-between gap-2.5 pt-2 border-t border-[#173B59]/8 dark:border-white/[0.07]">
              <div
                dir="ltr"
                className="text-xs sm:text-[13px] text-[#173B59] dark:text-[#D9E8F5] overflow-x-auto no-scrollbar max-w-full"
              >
                <RichMathText text={visual.formulaTex} />
              </div>

              {/* Live Audio / Lab Affordance Scent (Clean Unboxed Text + Icon) */}
              <div className="shrink-0 flex items-center gap-2.5 text-[11px] font-semibold">
                {audioInfo && (
                  <span
                    data-testid={`chapter-audio-cue-${chapter.lessonId}`}
                    className="inline-flex items-center gap-1 text-[#0066D6] dark:text-[#7CC4FF] whitespace-nowrap font-mono-tabular"
                    title={
                      uiLang === 'fa'
                        ? `پادکست صوتی جامع (${audioInfo.durationText})`
                        : `Audio podcast (${audioInfo.durationText})`
                    }
                  >
                    <Headphones className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {uiLang === 'fa' ? `پادکست ${audioInfo.durationText}` : audioInfo.durationText}
                    </span>
                  </span>
                )}
                {visual.hasEmbeddedLab && (
                  <span className="inline-flex items-center gap-1 text-[#173B59] dark:text-[#9AC0DC] whitespace-nowrap">
                    <FlaskConical className="w-3.5 h-3.5 shrink-0 text-[#007AFF] dark:text-[#64B5FF]" />
                    <span className="hidden sm:inline">
                      {uiLang === 'fa' ? 'آزمایشگاه' : 'Lab'}
                    </span>
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Optional Localized Chapter Appendix Line */}
          {appendixText && (
            <div className="text-[11px] font-medium text-[#0066D6] dark:text-[#7CC4FF] flex items-center gap-1.5 leading-snug">
              <BookOpen className="w-3 h-3 shrink-0 opacity-80" />
              <span className="truncate">{appendixText}</span>
            </div>
          )}
        </div>

        {/* Quiet Editorial Footer: Unboxed Pages · Subsections · Humanized Cross-Faculty Links + Directional Cue */}
        <div className="px-4 sm:px-5 py-2.5 border-t border-[#173B59]/10 dark:border-white/[0.08] bg-[#F8FAFC]/80 dark:bg-[#0D1B29]/55 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#647783] dark:text-[#94A8B6] min-w-0">
            <span className="font-mono-tabular whitespace-nowrap">
              {uiLang === 'fa' ? `ص ${toPersianDigits(chapter.pages)}` : `pp. ${chapter.pages}`}
            </span>
            <span aria-hidden="true" className="opacity-45">·</span>
            <span className="font-mono-tabular whitespace-nowrap">
              {uiLang === 'fa' ? `${toPersianDigits(subCount)} زیربخش` : `${subCount} sec.`}
            </span>

            {crossLinks.length > 0 && (
              <>
                <span aria-hidden="true" className="opacity-45 hidden sm:inline">·</span>
                <div className="relative z-10 hidden sm:inline-flex items-center gap-2 min-w-0">
                  {crossLinks.map((lnk) => (
                    <button
                      key={`${chapter.lessonId}-${lnk.facultyId}-${lnk.lessonId}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenCrossFacultyLesson(lnk.facultyId, lnk.lessonId);
                      }}
                      title={lnk.relationFa}
                      className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#46555F] dark:text-[#9AC0DC] hover:text-[#0066D6] dark:hover:text-[#7CC4FF] hover:underline cursor-pointer whitespace-nowrap transition-colors duration-150"
                    >
                      <span>{getFacultyShortLabel(lnk.facultyId, uiLang)}</span>
                      {isRtl ? (
                        <ArrowUpLeft className="w-3 h-3 opacity-70 shrink-0" />
                      ) : (
                        <ArrowUpRight className="w-3 h-3 opacity-70 shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <span
            aria-hidden="true"
            className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-[#0066D6] dark:text-[#64B5FF] transition-transform duration-200 group-hover:-translate-x-0.5 rtl:group-hover:-translate-x-0.5 ltr:group-hover:translate-x-0.5 whitespace-nowrap"
          >
            <span>{uiLang === 'fa' ? 'مطالعه' : 'Read'}</span>
            {isRtl ? (
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            )}
          </span>
        </div>

        {/* Flush 2px Bottom Progress Hairline (Embedded Progress Indicator for Done / In-Progress) */}
        {(isDone || isCurrent) && (
          <div
            aria-hidden="true"
            className={`h-[2.5px] w-full ${
              isDone
                ? 'bg-emerald-500 dark:bg-emerald-400'
                : 'bg-gradient-to-l from-[#007AFF] to-[#64B5FF]'
            }`}
          />
        )}
      </article>
    );
  }
);
ChopraChapterCard.displayName = 'ChopraChapterCard';

export interface ChopraChapterCompactRowProps {
  chapter: ChopraChapterRegistryItem;
  subCount: number;
  isDone: boolean;
  isCurrent: boolean;
  langMode: LangMode;
  onOpenLesson: (lessonId: string) => void;
}

/**
 * Editorial Table-of-Contents Compact Row (Inspired by classic MIT Press / Literary Journals)
 * Clean horizontal rule dividers, bold folio numeral, title, equation & audio cue in one scannable row.
 */
export const ChopraChapterCompactRow: React.FC<ChopraChapterCompactRowProps> = memo(
  ({ chapter, subCount, isDone, isCurrent, langMode, onOpenLesson }) => {
    const uiLang = langMode === 'en' ? 'en' : 'fa';
    const isRtl = langMode !== 'en';
    const visual = CHOPRA_CHAPTER_VISUAL_META[chapter.lessonId];
    const audioInfo = getChapterAudioBadgeInfo(chapter.lessonId, uiLang);
    const folio = formatChapterFolio(chapter.chapterNumber, uiLang === 'fa');
    const cleanTitle = stripChapterPrefix(langMode === 'en' ? chapter.titleEn : chapter.titleFa);

    return (
      <button
        type="button"
        data-testid={`chopra-chapter-row-${chapter.lessonId}`}
        onClick={() => onOpenLesson(chapter.lessonId)}
        className={`group w-full text-start px-3 py-3 flex items-center gap-2 sm:gap-4 transition-colors duration-150 cursor-pointer hover:bg-[#F2F7FC] dark:hover:bg-[#162B40]/75 ${
          isCurrent ? 'bg-[#F2F8FF]/90 dark:bg-[#13293F]/80' : ''
        }`}
      >
        <span
          className={`shrink-0 size-9 rounded-xl grid place-items-center bg-[#007aff]/8 text-base font-bold ${
            isDone
              ? 'text-emerald-600 dark:text-emerald-400'
              : isCurrent
                ? 'text-[#007AFF] dark:text-[#64B5FF]'
                : 'text-[#005abb] dark:text-[#93ccff] group-hover:text-[#007AFF] dark:group-hover:text-[#64B5FF]'
          }`}
        >
          {folio}
        </span>

        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="text-base leading-7 font-semibold text-[#0F273B] dark:text-white group-hover:text-[#0066D6] dark:group-hover:text-[#7CC4FF] transition-colors duration-150">
            {cleanTitle}
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-[#476177] dark:text-[#b4ccdf]">
            <span dir="ltr" className="hidden sm:inline font-mono-tabular">
              {chapter.code}
            </span>
            <span aria-hidden="true" className="hidden sm:inline opacity-45">·</span>
            <span className="font-mono-tabular">
              {uiLang === 'fa' ? `ص ${toPersianDigits(chapter.pages)}` : `pp. ${chapter.pages}`}
            </span>
            <span aria-hidden="true" className="hidden sm:inline opacity-45">·</span>
            <span className="hidden sm:inline font-mono-tabular">
              {uiLang === 'fa' ? `${toPersianDigits(subCount)} زیربخش` : `${subCount} sec.`}
            </span>
            {audioInfo && (
              <>
                <span aria-hidden="true" className="opacity-45">·</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#0066D6] dark:text-[#7CC4FF] font-mono-tabular">
                  <Headphones className="w-4 h-4 shrink-0" />
                  <span className="sr-only">{isRtl ? 'پادکست' : 'Podcast'}</span><span dir="ltr">{audioInfo.durationText}</span>
                </span>
              </>
            )}
          </div>
        </div>

        {visual?.formulaTex && (
          <div
            dir="ltr"
            className="hidden lg:block shrink-0 text-xs text-[#46555F] dark:text-[#9AC0DC] max-w-[200px] truncate"
          >
            <RichMathText text={visual.formulaTex} />
          </div>
        )}

        <div className="shrink-0 flex items-center gap-2">
          {isDone && (
            <CheckCircle2
              aria-label={uiLang === 'fa' ? 'تکمیل‌شده' : 'Completed'}
              className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
            />
          )}
          {isRtl ? (
            <ArrowLeft className="w-4 h-4 text-[#647783] group-hover:text-[#007AFF] dark:group-hover:text-[#64B5FF] shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5" />
          ) : (
            <ArrowRight className="w-4 h-4 text-[#647783] group-hover:text-[#007AFF] dark:group-hover:text-[#64B5FF] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
          )}
        </div>
      </button>
    );
  }
);
ChopraChapterCompactRow.displayName = 'ChopraChapterCompactRow';
