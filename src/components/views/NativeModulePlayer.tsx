import React, { Suspense, lazy, useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Box,
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  HelpCircle,
  Play,
  Pause,
  RotateCcw,
  RefreshCw,
  Sigma,
  SlidersHorizontal,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import { EngineeringDiagram } from '../diagrams/EngineeringDiagram';
import { AnimatedLessonCanvas } from '../lesson/AnimatedLessonCanvas';
import { mapDiagramTo3DMode } from '../../lib/mechanics/mechanics_3d_mode';
const Mechanics3DViewer = lazy(() =>
  import('../mechanics/Mechanics3DViewer').then((m) => ({ default: m.Mechanics3DViewer }))
);
import { ChapterStudyGuide } from './ChapterStudyGuide';
import { StressStrainLab } from '../mechanics/StressStrainLab';
import { Beam48Explorer } from '../mechanics/Beam48Explorer';
import { TextbookMath, RichMathText } from '../lesson/TextbookMath';
import { CHAPTERS_RICH } from '../../data/chapters/chapters_rich';
import { CHAPTER_FULL_LESSONS } from '../../data/chapters/chapter_lessons_full';
import { GameType, NativeModuleSpec, getModuleSpec } from '../../data/module_specs';
import { buildStoryboardForModule } from '../../data/lesson_storyboards';

const PARAM_SYMBOL_TEX: Record<string, string> = {
  A: 'A',
  E: 'E',
  EI: 'EI',
  FS: 'FS',
  Fn: 'F_n',
  I: 'I',
  Ix: 'I_x',
  Ixy: 'I_{xy}',
  Iy: 'I_y',
  L: 'L',
  M: 'M',
  P: 'P',
  Q: 'Q',
  T: 'T',
  T1: 'T_1',
  V: 'V',
  a: 'a',
  b: 'b',
  bf: 'b_f',
  c: 'c',
  d: 'd',
  d2: 'd_2',
  dT: '\\Delta T',
  delta: '\\delta',
  dx: '\\Delta x',
  ex: '\\varepsilon_x',
  ey: '\\varepsilon_y',
  gxy: '\\gamma_{xy}',
  h: 'h',
  hw: 'h_w',
  nu: '\\nu',
  p: 'p',
  r: 'r',
  ratio: 'n',
  sigma: '\\sigma',
  sigmaY: '\\sigma_Y',
  sx: '\\sigma_x',
  sy: '\\sigma_y',
  t: 't',
  tf: 't_f',
  theta: '\\theta',
  txy: '\\tau_{xy}',
  w: 'w',
};

export interface PlayerMovieMeta {
  file: string;
  title: string;
  category: string;
  comment: string;
}

interface NativeModulePlayerProps {
  chapterTitleFa: string;
  chapterTitleEn: string;
  modKey: string;
  titleFa: string;
  titleEn: string;
  commentFa: string;
  commentEn: string;
  categoryFa: string;
  categoryEn: string;
  langMode: LangMode;
  onLangModeChange: (m: LangMode) => void;
  isCompleted: boolean;
  onToggleCompleted: () => void;
  onMarkCompleted: () => void;
  isSaved: boolean;
  onToggleSaved: () => void;
  onBackToChapter: () => void;
  onOpenChapters: () => void;
  onSelectAdjacentModule?: (delta: -1 | 1) => void;
  hasPrevModule?: boolean;
  hasNextModule?: boolean;
  initialScene?: number;
  initialPracticeTab?: PracticeSubTab;
  theme?: 'light' | 'dark';
  facultyTitleFa?: string;
  facultyTitleEn?: string;
  onOpenFaculty?: () => void;
  moduleIndex?: number;
  totalModulesInChapter?: number;
  onNextChapter?: () => void;
  nextChapterLabel?: string;
}

type PracticeSubTab = 'tryone' | 'checkpoint' | 'game';

function randomizeParams(spec: NativeModuleSpec): Record<string, number> {
  const out: Record<string, number> = {};
  spec.params.forEach((p) => {
    const stepsCount = Math.max(1, Math.round((p.max - p.min) / p.step));
    const pick = Math.floor(Math.random() * (stepsCount + 1));
    const raw = p.min + pick * p.step;
    out[p.key] = Number(Math.min(p.max, Math.max(p.min, raw)).toFixed(3));
  });
  return out;
}

export const NativeModulePlayer: React.FC<NativeModulePlayerProps> = ({
  chapterTitleFa,
  chapterTitleEn,
  modKey,
  titleFa,
  titleEn,
  commentFa,
  commentEn,
  categoryFa,
  categoryEn,
  langMode,
  onLangModeChange,
  isCompleted,
  onToggleCompleted,
  onMarkCompleted,
  isSaved,
  onToggleSaved,
  onBackToChapter,
  onOpenChapters,
  onSelectAdjacentModule,
  hasPrevModule,
  hasNextModule,
  initialScene,
  initialPracticeTab,
  theme = 'light',
  facultyTitleFa,
  facultyTitleEn,
  onOpenFaculty,
  moduleIndex,
  totalModulesInChapter,
  onNextChapter,
  nextChapterLabel,
}) => {
  const spec = useMemo(() => getModuleSpec(modKey), [modKey]);
  const storyboard = useMemo(() => buildStoryboardForModule(spec), [spec]);
  const chapterMeta = useMemo(() => {
    const chId = modKey.split('/')[0];
    return CHAPTERS_RICH[chId];
  }, [modKey]);

  const isRtl = langMode !== 'en';
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  // Default to Animated Teaching Lesson (scene 0) unless explicitly jumping to Practice (scene 2 / >=3)
  const resolvedInitialScene = useMemo(() => {
    if (typeof initialScene === 'number') {
      if (initialScene >= 2) return 2;
      return initialScene;
    }
    return 0;
  }, [initialScene]);

  const defaultPracticeTab = useMemo<PracticeSubTab>(() => {
    if (initialPracticeTab) return initialPracticeTab;
    if (spec.gameType) return 'game';
    if (categoryEn.toLowerCase().includes('checkpoint')) return 'checkpoint';
    return 'tryone';
  }, [initialPracticeTab, spec.gameType, categoryEn]);

  const [sceneIdx, setSceneIdx] = useState<number>(resolvedInitialScene);
  const [practiceTab, setPracticeTab] = useState<PracticeSubTab>(defaultPracticeTab);

  // Storyboard slide state (manual step progression by default; user can opt-in to Auto-Advance)
  const [slideIdx, setSlideIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [autoAdvance, setAutoAdvance] = useState<boolean>(false);
  const [stageView, setStageView] = useState<'2d' | '3d'>('2d');
  const [animSpeed, setAnimSpeed] = useState<number>(1);
  const [slideProgress, setSlideProgress] = useState<number>(0); // 0..1
  const slideProgressRef = useRef<number>(0);

  // Live interactive parameters
  const [simParams, setSimParams] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    spec.params.forEach((p) => {
      init[p.key] = p.defaultVal;
    });
    return init;
  });

  // Try-One Solver state
  const [tryParams, setTryParams] = useState<Record<string, number>>(() => randomizeParams(spec));
  const [tryInputs, setTryInputs] = useState<Record<string, string>>({});
  const [tryAttempts, setTryAttempts] = useState<number>(0);
  const [tryFieldStatus, setTryFieldStatus] = useState<Record<string, 'idle' | 'correct' | 'wrong'>>({});
  const [showTrySolution, setShowTrySolution] = useState<boolean>(false);

  // Concept Checkpoint state
  const [cpAnswers, setCpAnswers] = useState<Record<number, number>>({});

  // Game state
  const [gameIndex, setGameIndex] = useState<number>(0);
  const [gameScore, setGameScore] = useState<number>(0);
  const [gameStreak, setGameStreak] = useState<number>(0);
  const [gameFeedback, setGameFeedback] = useState<{ ok: boolean; fa: string; en: string } | null>(null);

  // Reset per-module states when modKey changes
  useEffect(() => {
    setSceneIdx(resolvedInitialScene);
    setPracticeTab(defaultPracticeTab);
    setSlideIdx(0);
    setSlideProgress(0);
    setIsPlaying(true);

    const init: Record<string, number> = {};
    spec.params.forEach((p) => {
      init[p.key] = p.defaultVal;
    });
    setSimParams(init);
    setTryParams(randomizeParams(spec));
    setTryInputs({});
    setTryAttempts(0);
    setTryFieldStatus({});
    setShowTrySolution(false);
    setCpAnswers({});
    setGameIndex(0);
    setGameFeedback(null);
  }, [modKey, spec, resolvedInitialScene, defaultPracticeTab]);

  useEffect(() => {
    slideProgressRef.current = slideProgress;
  }, [slideProgress]);

  // Smooth slide animation runner (plays 0 -> 1 over ~4.2s at 1x speed; stays on current step unless user enables Auto-Advance)
  const activeSlide = storyboard[slideIdx] || storyboard[0];
  const shouldLoopSlide = activeSlide?.animScene === 'overview' || activeSlide?.animScene === 'live_lab' || activeSlide?.animScene === 'beam_sweep' || activeSlide?.animScene === 'torsion_twist' || activeSlide?.animScene === 'curve_trace';

  useEffect(() => {
    if (!isPlaying || sceneIdx !== 0) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.08, (now - lastTime) / 1000);
      lastTime = now;
      const next = slideProgressRef.current + dt * 0.24 * animSpeed;
      if (next >= 1) {
        if (autoAdvance && slideIdx < storyboard.length - 1) {
          slideProgressRef.current = 0;
          setSlideProgress(0);
          setSlideIdx((s) => Math.min(storyboard.length - 1, s + 1));
          return;
        }
        if (shouldLoopSlide) {
          const wrapped = next - Math.floor(next);
          slideProgressRef.current = wrapped;
          setSlideProgress(wrapped);
        } else {
          slideProgressRef.current = 1;
          setSlideProgress(1);
          setIsPlaying(false);
          return;
        }
      } else {
        slideProgressRef.current = next;
        setSlideProgress(next);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, animSpeed, sceneIdx, shouldLoopSlide, autoAdvance, slideIdx, storyboard.length]);

  const goToSlide = (targetIdx: number) => {
    const bounded = Math.max(0, Math.min(storyboard.length - 1, targetIdx));
    slideProgressRef.current = 0;
    setSlideIdx(bounded);
    setSlideProgress(0);
    setIsPlaying(true);
  };

  const handleCheckTryOne = (e: React.FormEvent) => {
    e.preventDefault();
    const nextStatus: Record<string, 'idle' | 'correct' | 'wrong'> = {};
    let allCorrect = true;

    spec.fields.forEach((f) => {
      const expected = f.compute(tryParams);
      const parsed = parseFloat((tryInputs[f.id] || '').trim());
      if (Number.isNaN(parsed)) {
        nextStatus[f.id] = 'wrong';
        allCorrect = false;
        return;
      }
      const absExp = Math.abs(expected);
      const tol = absExp < 2 ? Math.max(absExp * 0.03, 0.03) : Math.max(absExp * 0.025, 0.15);
      if (Math.abs(parsed - expected) <= tol) {
        nextStatus[f.id] = 'correct';
      } else {
        nextStatus[f.id] = 'wrong';
        allCorrect = false;
      }
    });

    const nextAttempts = tryAttempts + 1;
    setTryAttempts(nextAttempts);
    setTryFieldStatus(nextStatus);

    if (allCorrect) {
      onMarkCompleted();
    } else if (nextAttempts >= 3) {
      setShowTrySolution(true);
    }
  };

  const handleNewTryOne = () => {
    setTryParams(randomizeParams(spec));
    setTryInputs({});
    setTryAttempts(0);
    setTryFieldStatus({});
    setShowTrySolution(false);
  };

  const scenes = [
    { id: 0, fa: '۱. آموزش انیمیشنی گام‌به‌گام', en: '1. Animated Lesson' },
    { id: 1, fa: '۲. مثال حل‌شده', en: '2. Worked Example' },
    { id: 2, fa: '۳. حل تمرین و آزمون', en: '3. Practice & Quiz' },
    { id: 3, fa: '۴. فرمول‌ها و مبانی', en: '4. Theory & Formulas' },
  ];

  const primaryTitle = langMode === 'en' ? titleEn : titleFa;
  const primaryComment = langMode === 'en' ? commentEn : commentFa;

  // Live computed field values for Stress Comparison Bars on Live Lab slide
  const computedLiveValues = useMemo(() => {
    const vals = spec.fields.map((f) => ({
      id: f.id,
      label: langMode === 'en' ? f.labelEn : f.labelFa,
      unit: f.unit,
      formula: f.formulaStr,
      value: f.compute(simParams),
    }));
    const maxAbs = Math.max(1, ...vals.map((v) => Math.abs(v.value)));
    return vals.map((v) => ({ ...v, pct: Math.min(100, Math.round((Math.abs(v.value) / maxAbs) * 100)) }));
  }, [spec.fields, simParams, langMode]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F8] dark:bg-[#0B1722] text-slate-800 dark:text-slate-100">
      {/* Control Deck Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-[#101A1F]/95 backdrop-blur-md px-4 py-2">
        <div className="max-w-[1400px] mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            {onOpenFaculty && (facultyTitleFa || facultyTitleEn) && (
              <>
                <button
 type="button"
 onClick={onOpenFaculty}
 className="hidden sm:inline-flex min-h-[38px] items-center px-2.5 py-1.5 rounded-xl text-xs font-semibold text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
 >
                  {langMode === 'en' ? facultyTitleEn : facultyTitleFa}
                </button>
                <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">/</span>
              </>
            )}

            <button
 type="button"
 onClick={onBackToChapter}
 className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
 >
              {isRtl ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
              <span className="max-w-[160px] sm:max-w-none truncate">{uiLang === 'fa' ? chapterTitleFa : chapterTitleEn}</span>
            </button>

            <button
 type="button"
 onClick={onOpenChapters}
 className="hidden md:inline-flex min-h-[38px] items-center px-2.5 py-1.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
 >
              {uiLang === 'fa' ? 'فهرست فصول' : 'Chapters'}
            </button>

            <span className="hidden lg:inline-block text-xs font-bold text-slate-800 dark:text-slate-100 truncate max-w-md px-2">
              {primaryTitle}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {onSelectAdjacentModule && (
              <div className="flex items-center gap-1">
                <button
 type="button"
 disabled={!hasPrevModule}
 onClick={() => onSelectAdjacentModule(-1)}
 className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-35 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
 title={uiLang === 'fa' ? 'ماژول قبلی' : 'Previous module'}
 aria-label={uiLang === 'fa' ? 'ماژول قبلی' : 'Previous module'}
 >
                  {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                </button>
                <button
 type="button"
 disabled={!hasNextModule}
 onClick={() => onSelectAdjacentModule(1)}
 className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-35 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
 title={uiLang === 'fa' ? 'ماژول بعدی' : 'Next module'}
 aria-label={uiLang === 'fa' ? 'ماژول بعدی' : 'Next module'}
 >
                  {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
              </div>
            )}

            <button
 type="button"
 onClick={onToggleCompleted}
 aria-label={isCompleted ? t('تکمیل شد', 'Completed') : t('تکمیل ماژول', 'Mark Done')}
 className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
 isCompleted
 ? 'bg-emerald-600 text-white'
 : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
 }`}
 >
              {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
              <span className="hidden sm:inline">{isCompleted ? t('تکمیل شد', 'Completed') : t('تکمیل ماژول', 'Mark Done')}</span>
            </button>

            <button
 type="button"
 onClick={onToggleSaved}
 className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
 isSaved
 ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400'
 : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-white'
 }`}
 title={uiLang === 'fa' ? 'نشان‌گذاری' : 'Bookmark'}
 aria-label={uiLang === 'fa' ? 'نشان‌گذاری' : 'Bookmark'}
 >
              <Bookmark className="w-4 h-4" />
            </button>

            <div className="hidden sm:flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
              {(
                [
                  { id: 'fa', label: 'فارسی' },
                  { id: 'bi', label: 'دوزبانه' },
                  { id: 'en', label: 'EN' },
                ] as const
              ).map((opt) => (
                <button
 key={opt.id}
 type="button"
 onClick={() => onLangModeChange(opt.id)}
 className={`px-2 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
 langMode === opt.id
 ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 font-semibold shadow-xs'
 : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
 }`}
 >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Top Interactive Mode Stepper (Single-Row Smooth Scroll on Mobile) */}
      <div className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-100/60 dark:bg-[#0F191E] px-4 py-2">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full py-0.5">
            {scenes.map((sc) => (
              <button
 key={sc.id}
 type="button"
 onClick={() => setSceneIdx(sc.id)}
 className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
 sceneIdx === sc.id
 ? 'bg-teal-700 text-white'
 : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
 }`}
 >
                {langMode === 'bi' ? `${sc.fa} · ${sc.en}` : langMode === 'fa' ? sc.fa : sc.en}
              </button>
            ))}
          </div>

          <div className="hidden md:block text-xs text-slate-500 dark:text-slate-400 shrink-0">
            {langMode === 'bi' ? `${categoryFa} · ${categoryEn}` : langMode === 'fa' ? categoryFa : categoryEn}
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Module Header Summary */}
        <section className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-1.5">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{primaryTitle}</h1>
          {langMode === 'bi' && (
            <div className="text-sm font-medium text-teal-700 dark:text-teal-400" dir="ltr">
              {titleEn}
            </div>
          )}
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{primaryComment}</p>
        </section>

        {/* SCENE 0: AUTHENTIC MULTI-SLIDE ANIMATED TEACHING LESSON (like m01_01_s000.html!) */}
        {sceneIdx === 0 && activeSlide && (
          <div className="space-y-5">
            {/* M7.3 Dedicated 48-Beam Dynamic V & M Generator & Step-by-Step Explorer */}
            {modKey.includes('m07_03') && <Beam48Explorer langMode={langMode} />}

            {/* Slide Strip Navigation */}
            <div className="flex flex-wrap items-center gap-1.5">
              {storyboard.map((sl, idx) => (
                <button
 key={sl.id}
 type="button"
 onClick={() => goToSlide(idx)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
 idx === slideIdx
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white font-bold'
 : 'bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-teal-600'
 }`}
 >
                  <span className="font-mono-tabular">{idx + 1}.</span>
                  <span className="truncate max-w-[160px] sm:max-w-[210px]">
                    {langMode === 'en' ? sl.titleEn.replace(/^Step \d+:\s*/, '') : sl.titleFa.replace(/^گام [\d۰-۹]+:\s*/, '')}
                  </span>
                </button>
              ))}
            </div>

            {/* Two-Zone Synchronized Movie Stage + Narration Blackboard */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Interactive Animated Visual Canvas (7 cols) */}
              <div className="lg:col-span-7 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between">
                {/* 2D Animation vs 3D Three.js Stage Switcher */}
                <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-200/75 dark:bg-slate-800">
                    <button
 type="button"
 onClick={() => setStageView('2d')}
 className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
 stageView === '2d'
 ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs'
 : 'text-slate-600 dark:text-slate-300'
 }`}
 >
                      {uiLang === 'fa' ? 'انیمیشن ۲بعدی گام‌به‌گام' : '2D Step Animation'}
                    </button>
                    <button
 type="button"
 onClick={() => setStageView('3d')}
 className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
 stageView === '3d'
 ? 'bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-300 shadow-xs'
 : 'text-slate-600 dark:text-slate-300'
 }`}
 >
                      <Box className="w-3.5 h-3.5" />
                      <span>{uiLang === 'fa' ? 'مدل تعاملی سه‌بعدی (3D)' : '3D Stress Model'}</span>
                    </button>
                  </div>

                  <button
 type="button"
 onClick={() => setAutoAdvance((a) => !a)}
 className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
 autoAdvance
 ? 'border-teal-600/60 bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300'
 : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
 }`}
 >
                    {autoAdvance
                      ? uiLang === 'fa'
                        ? 'پخش زنجیره‌ای گام‌ها: روشن'
                        : 'Auto-Advance: ON'
                      : uiLang === 'fa'
                      ? 'پخش زنجیره‌ای: خاموش'
                      : 'Auto-Advance: OFF'}
                  </button>
                </div>

                <div className="aspect-[460/250] w-full">
                  {stageView === '2d' ? (
                    <AnimatedLessonCanvas
                      diagram={spec.diagram}
                      modKey={modKey}
                      animScene={activeSlide.animScene}
                      params={simParams}
                      t={slideProgress}
                      langMode={langMode}
                    />
                  ) : (
                    <Suspense
                      fallback={
                        <div className="h-[360px] rounded-xl bg-slate-100/80 dark:bg-slate-900/60 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                          {langMode === 'en' ? 'Loading 3D interactive model...' : 'در حال بارگذاری مدل سه‌بعدی...'}
                        </div>
                      }
                    >
                      <Mechanics3DViewer
                        mode={mapDiagramTo3DMode(spec.diagram, modKey)}
                        diagram={spec.diagram}
                        modKey={modKey}
                        params={simParams}
                        langMode={langMode}
                        externalPhase={slideProgress}
                        isDarkTheme={theme === 'dark'}
                      />
                    </Suspense>
                  )}
                </div>

                {/* Movie Playback Control Deck */}
                <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E181D] flex flex-wrap items-center gap-3">
                  <button
 type="button"
 onClick={() => {
 if (!isPlaying && slideProgress >= 0.99) {
 setSlideProgress(0);
 }
 setIsPlaying((p) => !p);
 }}
 className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white flex items-center gap-1.5 cursor-pointer"
 >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>
                      {isPlaying
                        ? uiLang === 'fa'
                          ? 'توقف'
                          : 'Pause'
                        : slideProgress >= 0.99
                        ? uiLang === 'fa'
                          ? 'پخش مجدد'
                          : 'Replay'
                        : uiLang === 'fa'
                        ? 'پخش'
                        : 'Play'}
                    </span>
                  </button>

                  <button
 type="button"
 onClick={() => {
 setSlideProgress(0);
 setIsPlaying(true);
 }}
 className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 cursor-pointer"
 title={uiLang === 'fa' ? 'شروع مجدد اسلاید' : 'Restart slide animation'}
 >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>

                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={slideProgress}
                    onChange={(e) => {
                      setIsPlaying(false);
                      setSlideProgress(parseFloat(e.target.value));
                    }}
                    aria-label="Slide animation timeline"
                    className="flex-1 accent-teal-700 h-1.5 cursor-pointer"
                  />

                  <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400 w-10 text-end">
                    {Math.round(slideProgress * 100)}%
                  </span>

                  <div className="flex items-center gap-1 text-[11px] font-mono-tabular">
                    {[0.75, 1, 1.5].map((spd) => (
                      <button
 key={spd}
 type="button"
 onClick={() => setAnimSpeed(spd)}
 className={`px-2 py-1 rounded cursor-pointer ${
 animSpeed === spd
 ? 'bg-teal-700 text-white font-bold'
 : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
 }`}
 >
                        {spd}×
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Teaching Narration Blackboard (5 cols) */}
              <div className="lg:col-span-5 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-mono-tabular text-teal-700 dark:text-teal-400 font-bold">
                    <span>
                      {uiLang === 'fa'
                        ? `اسلاید ${slideIdx + 1} از ${storyboard.length}`
                        : `Slide ${slideIdx + 1} of ${storyboard.length}`}
                    </span>
                    <button
 type="button"
 onClick={() => {
 setSlideProgress(0);
 setIsPlaying(true);
 }}
 className="hover:underline cursor-pointer"
 >
                      {uiLang === 'fa' ? 'اجرای دوباره انیمیشن' : 'Replay step'}
                    </button>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                    <RichMathText
                      text={
                        langMode === 'bi'
                          ? `${activeSlide.titleFa}`
                          : langMode === 'fa'
                          ? activeSlide.titleFa
                          : activeSlide.titleEn
                      }
                    />
                  </h2>

                  {langMode === 'bi' && (
                    <div className="text-xs font-semibold text-teal-700 dark:text-teal-400" dir="ltr">
                      <RichMathText text={activeSlide.titleEn} />
                    </div>
                  )}

                  {langMode !== 'en' && (
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      <RichMathText text={activeSlide.narrationFa} />
                    </p>
                  )}

                  {langMode !== 'fa' && (
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed" dir="ltr">
                      <RichMathText text={activeSlide.narrationEn} />
                    </p>
                  )}

                  {/* Concept Callout */}
                  <div className="bg-amber-50/75 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-xl p-3.5 space-y-1">
                    <div className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 shrink-0" />
                      <span>{langMode === 'en' ? 'Key Concept' : 'نکته کلیدی آموزشی'}</span>
                    </div>
                    {langMode !== 'en' && (
                      <div className="text-xs text-slate-800 dark:text-slate-200 font-medium">
                        <RichMathText text={activeSlide.calloutFa} />
                      </div>
                    )}
                    {langMode !== 'fa' && (
                      <div className="text-xs text-slate-600 dark:text-slate-400" dir="ltr">
                        <RichMathText text={activeSlide.calloutEn} />
                      </div>
                    )}
                  </div>

                  {/* Governing Equation Box */}
                  {activeSlide.eq && (
                    <div
                      dir="ltr"
                      className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 flex items-center justify-center text-teal-800 dark:text-teal-300 overflow-x-auto"
                    >
                      <TextbookMath expr={activeSlide.eq} displayMode size="md" />
                    </div>
                  )}
                </div>

                {/* Slide Prev / Next Stepping Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
 type="button"
 disabled={slideIdx === 0}
 onClick={() => goToSlide(slideIdx - 1)}
 className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 disabled:opacity-35 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-1.5 cursor-pointer"
 >
                    {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                    <span>{uiLang === 'fa' ? 'گام قبلی' : 'Previous'}</span>
                  </button>

                  {slideIdx < storyboard.length - 1 ? (
                    <button
 type="button"
 onClick={() => goToSlide(slideIdx + 1)}
 className="px-5 py-2 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white flex items-center gap-1.5 cursor-pointer"
 >
                      <span>{uiLang === 'fa' ? 'گام بعدی انیمیشن' : 'Next Slide'}</span>
                      {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                  ) : (
                    <button
 type="button"
 onClick={() => setSceneIdx(1)}
 className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#1F4E75] text-white flex items-center gap-1.5 cursor-pointer"
 >
                      <span>{t('شروع مثال عددی و تمرین', 'Go to Worked Example')}</span>
                      {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Deep Interactive Stress-Strain Laboratory for Chapter 3 */}
            {(spec.diagram === 'tension_test' || spec.diagram === 'hooke_poisson' || modKey.startsWith('ch03/')) && (
              <StressStrainLab langMode={langMode} />
            )}

            {/* Live Sliders + Comparative Stress Readout Bars (always accessible cleanly beneath the lesson!) */}
            <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <SlidersHorizontal className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                  <span>{t('تغییر زنده پارامترها روی انیمیشن و نمودار مقایسه‌ای', 'Live Parameter Sliders & Stress Comparison')}</span>
                </div>
                <button
 type="button"
 onClick={() => {
 const reset: Record<string, number> = {};
 spec.params.forEach((p) => {
 reset[p.key] = p.defaultVal;
 });
 setSimParams(reset);
 }}
 className="text-xs text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
 >
                  {uiLang === 'fa' ? 'بازنشانی مقادیر' : 'Reset Defaults'}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {spec.params.map((pm) => (
                    <div key={pm.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          <RichMathText
                            text={
                              langMode === 'bi'
                                ? `${pm.labelFa} · ${pm.labelEn}`
                                : langMode === 'fa'
                                ? pm.labelFa
                                : pm.labelEn
                            }
                          />
                        </span>
                        <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                          {simParams[pm.key]} {pm.unit}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={pm.min}
                        max={pm.max}
                        step={pm.step}
                        value={simParams[pm.key] ?? pm.defaultVal}
                        onChange={(e) =>
                          setSimParams((prev) => ({
                            ...prev,
                            [pm.key]: parseFloat(e.target.value),
                          }))
                        }
                        className="w-full accent-teal-700 h-1.5 cursor-pointer"
                      />
                    </div>
                  ))}
                </div>

                {/* Live Comparative Bars */}
                <div className="lg:col-span-6 space-y-2.5">
                  {computedLiveValues.map((item) => (
                    <div key={item.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          <RichMathText text={item.label} />
                        </span>
                        <span dir="ltr" className="font-mono-tabular font-bold text-amber-600 dark:text-amber-400">
                          {item.value.toFixed(2)} {item.unit}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-teal-600 dark:bg-teal-400 transition-[width] duration-200"
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SCENE 1: WORKED EXAMPLE WALKTHROUGH */}
        {sceneIdx === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="aspect-[380/220] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                <EngineeringDiagram diagram={spec.diagram} modKey={modKey} params={simParams} animPhase={0.65} mode="stage" langMode={langMode} />
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {t('تغییر مقادیر مثال (اختیاری)', 'Adjust Example Numbers')}
                </div>
                {spec.params.map((pm) => (
                  <div key={pm.key} className="flex items-center justify-between gap-3 text-xs">
                    <span className="truncate">{langMode === 'en' ? pm.labelEn : pm.labelFa}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <input
                        type="range"
                        min={pm.min}
                        max={pm.max}
                        step={pm.step}
                        value={simParams[pm.key] ?? pm.defaultVal}
                        onChange={(e) =>
                          setSimParams((prev) => ({
                            ...prev,
                            [pm.key]: parseFloat(e.target.value),
                          }))
                        }
                        className="w-28 accent-teal-700 cursor-pointer"
                      />
                      <span dir="ltr" className="font-mono-tabular font-bold w-16 text-end">
                        {simParams[pm.key]} {pm.unit}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {t('حل گام‌به‌گام مثال عددی', 'Step-by-Step Worked Solution')}
                </h2>
                <button
 type="button"
 onClick={() => setSceneIdx(2)}
 className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#1F4E75] text-white cursor-pointer"
 >
                  {t('شروع تمرین تعاملی مرحله‌ای', 'Start Guided Practice')}
                </button>
              </div>

              <div className="space-y-3">
                {spec.fields.map((f, idx) => {
                  const ans = f.compute(simParams);
                  return (
                    <div key={f.id} className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                          <span className="font-mono-tabular text-teal-700 dark:text-teal-400 me-2">
                            {uiLang === 'fa' ? `گام ${idx + 1}:` : `Step ${idx + 1}:`}
                          </span>
                          <RichMathText
                            text={
                              langMode === 'bi' ? `${f.labelFa} · ${f.labelEn}` : langMode === 'fa' ? f.labelFa : f.labelEn
                            }
                          />
                        </span>
                      </div>

                      <div
                        dir="ltr"
                        className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-lg px-3 py-2.5 flex items-center justify-center text-slate-800 dark:text-slate-100 overflow-x-auto"
                      >
                        <TextbookMath expr={f.formulaStr} displayMode size="sm" />
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {uiLang === 'fa' ? 'نتیجه نهایی محاسبه‌شده:' : 'Computed Result:'}
                        </span>
                        <span dir="ltr" className="font-mono-tabular text-base font-bold text-teal-700 dark:text-teal-400">
                          {ans.toFixed(2)} {f.unit}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* SCENE 2: INTERACTIVE PRACTICE (TRY ONE + CONCEPT CHECKPOINTS + 7 GAMES) */}
        {sceneIdx === 2 && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-slate-800/80 w-fit">
              {spec.gameType && (
                <button
 type="button"
 onClick={() => setPracticeTab('game')}
 className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
 practiceTab === 'game'
 ? 'bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-300 shadow-xs'
 : 'text-slate-600 dark:text-slate-300'
 }`}
 >
                  <Gamepad2 className="w-3.5 h-3.5" />
                  <span>{t('بازی آموزشی تعاملی', 'Engineering Game')}</span>
                </button>
              )}
              <button
 type="button"
 onClick={() => setPracticeTab('tryone')}
 className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
 practiceTab === 'tryone'
 ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs'
 : 'text-slate-600 dark:text-slate-300'
 }`}
 >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{t('تمرین عددی ۳ مرحله‌ای', '3-Step Guided Practice')}</span>
              </button>
              <button
 type="button"
 onClick={() => setPracticeTab('checkpoint')}
 className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
 practiceTab === 'checkpoint'
 ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs'
 : 'text-slate-600 dark:text-slate-300'
 }`}
 >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{t('چک‌پوینت مفهومی', 'Concept Checkpoints')}</span>
              </button>
            </div>

            {practiceTab === 'tryone' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-teal-700 dark:text-teal-400">
                      {t('مسئله تصادفی فعلی', 'Randomized Problem Instance')}
                    </span>
                    <button
 type="button"
 onClick={handleNewTryOne}
 className="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-1 cursor-pointer"
 >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{uiLang === 'fa' ? 'مسئله جدید' : 'New Problem'}</span>
                    </button>
                  </div>

                  <div className="aspect-[380/220] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                    <EngineeringDiagram diagram={spec.diagram} modKey={modKey} params={tryParams} animPhase={0.5} mode="stage" langMode={langMode} />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {spec.params.map((pm) => (
                      <div key={pm.key} className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-xs">
                        <div className="text-slate-500 dark:text-slate-400 text-[11px]">
                          {langMode === 'en' ? pm.labelEn : pm.labelFa}
                        </div>
                        <div dir="ltr" className="font-mono-tabular font-bold text-slate-900 dark:text-white mt-0.5">
                          {tryParams[pm.key]} {pm.unit}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <form
                  onSubmit={handleCheckTryOne}
                  className="lg:col-span-7 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      {t('پاسخ خود را وارد و بررسی کنید', 'Enter & Grade Your Answers')}
                    </h2>
                    <div className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                      {uiLang === 'fa' ? `تلاش: ${tryAttempts} / 3` : `Attempts: ${tryAttempts} / 3`}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {spec.fields.map((f) => {
                      const st = tryFieldStatus[f.id] || 'idle';
                      const expected = f.compute(tryParams);
                      return (
                        <div key={f.id} className="space-y-1.5">
                          <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                            <RichMathText
                              text={
                                langMode === 'bi' ? `${f.labelFa} · ${f.labelEn}` : langMode === 'fa' ? f.labelFa : f.labelEn
                              }
                            />
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              step="any"
                              dir="ltr"
                              value={tryInputs[f.id] || ''}
                              onChange={(e) => setTryInputs((prev) => ({ ...prev, [f.id]: e.target.value }))}
                              placeholder={uiLang === 'fa' ? 'عدد را وارد کنید...' : 'Enter value...'}
                              className={`flex-1 px-3 py-2 rounded-lg border font-mono-tabular text-sm bg-slate-50 dark:bg-[#0B1722] focus:outline-none ${
                                st === 'correct'
                                  ? 'border-emerald-500 text-emerald-700 dark:text-emerald-300'
                                  : st === 'wrong'
                                  ? 'border-rose-500 text-rose-700 dark:text-rose-300'
                                  : 'border-slate-200 dark:border-slate-700 focus:border-teal-600'
                              }`}
                            />
                            <span dir="ltr" className="font-mono-tabular text-xs font-semibold text-slate-500 w-16 shrink-0">
                              {f.unit}
                            </span>
                            {st === 'correct' && <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />}
                            {st === 'wrong' && <XCircle className="w-5 h-5 text-rose-500 shrink-0" />}
                          </div>
                          {showTrySolution && (
                            <div
                              className="bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200/80 dark:border-teal-800/60 rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-teal-800 dark:text-teal-200"
                              dir="ltr"
                            >
                              <TextbookMath expr={f.formulaStr} displayMode={false} size="sm" />
                              <span className="font-mono-tabular text-xs font-bold">
                                = {expected.toFixed(2)} {f.unit}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
 type="submit"
 className="px-5 py-2.5 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#1F4E75] text-white cursor-pointer"
 >
                      {t('بررسی پاسخ', 'Check Answers')}
                    </button>
                    <button
 type="button"
 onClick={() => setShowTrySolution((p) => !p)}
 className="px-4 py-2.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
 >
                      {showTrySolution ? t('مخفی کردن حل', 'Hide Solution') : t('نمایش راه‌حل', 'Show Solution')}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {practiceTab === 'checkpoint' && (
              <div className="space-y-4">
                {spec.checkpoints.map((cp, idx) => {
                  const chosen = cpAnswers[idx];
                  const answered = typeof chosen === 'number';
                  const isOk = chosen === cp.answerIdx;

                  return (
                    <div key={idx} className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
                      <div className="space-y-1">
                        <div className="text-xs font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                          {uiLang === 'fa' ? `پرسش مفهومی ${idx + 1}` : `Concept Question ${idx + 1}`}
                        </div>
                        {langMode !== 'en' && (
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            <RichMathText text={cp.qFa} />
                          </h3>
                        )}
                        {langMode !== 'fa' && (
                          <p className="text-sm font-medium text-slate-600 dark:text-slate-300" dir="ltr">
                            <RichMathText text={cp.qEn} />
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-2.5">
                        {cp.options.map((opt, optIdx) => {
                          const isSelected = chosen === optIdx;
                          const isAnswer = optIdx === cp.answerIdx;
                          return (
                            <button
 key={optIdx}
 type="button"
 onClick={() => {
 setCpAnswers((prev) => ({ ...prev, [idx]: optIdx }));
 if (optIdx === cp.answerIdx) onMarkCompleted();
 }}
 className={`text-start p-3.5 rounded-xl border text-sm transition-colors cursor-pointer flex items-center justify-between gap-3 ${
 answered && isAnswer
 ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 font-semibold'
 : answered && isSelected && !isAnswer
 ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
 : 'border-slate-200 dark:border-slate-700 hover:border-teal-600 bg-slate-50 dark:bg-[#0B1722]'
 }`}
 >
                              <span>
                                <RichMathText
                                  text={langMode === 'bi' ? `${opt.fa} · ${opt.en}` : langMode === 'fa' ? opt.fa : opt.en}
                                />
                              </span>
                              {answered && isAnswer && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                              {answered && isSelected && !isAnswer && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>

                      {answered && (
                        <div className={`rounded-xl p-3.5 text-xs leading-relaxed ${isOk ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200' : 'bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200'}`}>
                          {langMode !== 'en' && (
                            <p>
                              <RichMathText text={cp.explainFa} />
                            </p>
                          )}
                          {langMode !== 'fa' && (
                            <p dir="ltr" className="mt-1 opacity-85">
                              <RichMathText text={cp.explainEn} />
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {practiceTab === 'game' && spec.gameType && (
              <EngineeringGameStage
                gameType={spec.gameType}
                langMode={langMode}
                gameIndex={gameIndex}
                gameScore={gameScore}
                gameStreak={gameStreak}
                gameFeedback={gameFeedback}
                onAnswer={(ok, fa, en) => {
                  setGameFeedback({ ok, fa, en });
                  if (ok) {
                    setGameScore((s) => s + 10);
                    setGameStreak((st) => {
                      const next = st + 1;
                      if (next >= 2) onMarkCompleted();
                      return next;
                    });
                  } else {
                    setGameStreak(0);
                  }
                }}
                onNextRound={() => {
                  setGameIndex((i) => i + 1);
                  setGameFeedback(null);
                }}
              />
            )}
          </div>
        )}

        {/* SCENE 3: THEORY, FORMULAS & COMPLETE CHAPTER STUDY GUIDE */}
        {sceneIdx === 3 && (
          <div className="space-y-6">
            {/* FIRST: Module Parameters & Target Outputs Explained */}
            {(() => {
              const chId = modKey.split('/')[0];
              const fullLesson = CHAPTER_FULL_LESSONS[chId];
              const findParamRole = (key: string, labelFa: string, labelEn: string) => {
                if (!fullLesson) return null;
                const keyAliasMap: Record<string, string[]> = {
                  sx: ['sigma_x', 'sigma'],
                  sy: ['sigma_y', 'sigma'],
                  txy: ['tau_xy', 'tau'],
                  ex: ['varepsilon_x', 'varepsilon'],
                  ey: ['varepsilon_y', 'varepsilon'],
                  gxy: ['gamma_xy', 'gamma'],
                  dT: ['Delta T', 'dT'],
                  dx: ['Delta x', 'dx'],
                  ratio: ['n'],
                  sigmaY: ['sigma_Y', 'sigma_fail'],
                  EI: ['EI'],
                  Ixy: ['I_{xy}', 'Ixy'],
                  Ix: ['I_x', 'I'],
                  Iy: ['I_y', 'I'],
                  T1: ['T', 'T_1'],
                  d2: ['d'],
                  bf: ['b'],
                  tf: ['t'],
                  hw: ['h'],
                };
                const targetTokens = new Set<string>([key, ...(keyAliasMap[key] || [])]);
                const extractSymbolTokens = (sym: string): string[] => {
                  const cleaned = sym
                    .replace(/\\text\{[^}]*\}/g, ' ')
                    .replace(/\\(quad|qquad|,|;|:|!|max|min|avg|net|req|allow|fail|in|abs|lat|long|hoop|axial|combined|rows|settle|load|gap|eff)/g, ' ')
                    .replace(/\\/g, '')
                    .replace(/\{([^}]*)\}/g, '$1');
                  return cleaned
                    .split(/[,;=\s()\/]+/)
                    .map((t) => t.trim())
                    .filter(Boolean);
                };
                return fullLesson.parameters.find((cp) => {
                  const tokens = extractSymbolTokens(cp.symbol);
                  if (tokens.some((tok) => targetTokens.has(tok))) return true;
                  const cleanEn = labelEn.replace(/\([^)]*\)/g, '').trim().toLowerCase();
                  if (cleanEn.length >= 5 && cp.nameEn.toLowerCase().includes(cleanEn)) return true;
                  const cleanFa = labelFa.replace(/\([^)]*\)/g, '').trim();
                  if (cleanFa.length >= 5 && cp.nameFa.includes(cleanFa)) return true;
                  return false;
                });
              };

              return (
                <section className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                    <div className="flex items-center gap-2 text-sm font-bold text-teal-800 dark:text-teal-300">
                      <Sigma className="w-4 h-4 shrink-0" />
                      <span>
                        {uiLang === 'fa'
                          ? '۰. معرفی و توضیح کامل پارامترهای این درس (ورودی‌ها و مجهولات)'
                          : '0. Lesson Parameters & Target Quantities Explained First'}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {uiLang === 'fa'
                        ? 'ابتدا معنای هر نماد و واحد آن را بشناسید، سپس سراغ مفاهیم و حل تمرین بروید'
                        : 'Understand each symbol & unit first before applying the formulas'}
                    </span>
                  </div>

                  {/* Input Parameters */}
                  {spec.params.length > 0 && (
                    <div className="space-y-2.5">
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        {uiLang === 'fa' ? 'پارامترهای ورودی و داده‌های مسئله:' : 'Given Input Parameters:'}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {spec.params.map((p) => {
                          const matched = findParamRole(p.key, p.labelFa, p.labelEn);
                          const displaySym = PARAM_SYMBOL_TEX[p.key] || p.key;
                          return (
                            <div
                              key={p.key}
                              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B1722] p-3.5 space-y-1.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span
                                    dir="ltr"
                                    className="px-2 py-0.5 rounded-md bg-white dark:bg-[#122333] border border-teal-200 dark:border-teal-800/70 text-teal-800 dark:text-teal-300 font-semibold text-xs shrink-0"
                                  >
                                    <TextbookMath expr={displaySym} displayMode={false} size="xs" />
                                  </span>
                                  <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                                    <RichMathText text={langMode === 'en' ? p.labelEn : p.labelFa} />
                                  </span>
                                </div>
                                <span
                                  dir="ltr"
                                  className="text-[11px] font-mono-tabular px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60"
                                >
                                  {p.unit || '—'} · ({p.min}–{p.max})
                                </span>
                              </div>

                              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                {matched ? (
                                  <RichMathText text={langMode === 'en' ? matched.roleEn : matched.roleFa} />
                                ) : langMode === 'en' ? (
                                  `Controls "${p.labelEn}" (${p.unit}) inside the live interactive solver and directly scales the internal response.`
                                ) : (
                                  `مقدار «${p.labelFa}» بر حسب واحد ${p.unit || 'استاندارد'} که به‌صورت مستقیم در آزمایشگاه تعاملی قابل تغییر است و مقدار تنش، تغییرشکل یا ایمنی را تعیین می‌کند.`
                                )}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Output Fields */}
                  {spec.fields.length > 0 && (
                    <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        {uiLang === 'fa' ? 'کمیت‌های محاسبه‌شده (خروجی‌ها و هدف مسئله):' : 'Calculated Outputs (What We Solve For):'}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {spec.fields.map((f) => (
                          <div
                            key={f.id}
                            className="rounded-xl border border-emerald-200/80 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/15 p-3.5 space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                                <RichMathText text={langMode === 'en' ? f.labelEn : f.labelFa} />
                              </span>
                              <span
                                dir="ltr"
                                className="text-[11px] font-mono-tabular px-2 py-0.5 rounded bg-white dark:bg-[#122333] text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60"
                              >
                                {f.unit || '—'}
                              </span>
                            </div>
                            <div
                              dir="ltr"
                              className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 flex items-center justify-center text-teal-800 dark:text-teal-300 overflow-x-auto"
                            >
                              <TextbookMath expr={f.formulaStr} displayMode={false} size="xs" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              );
            })()}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {spec.theorySteps.map((step, i) => (
                <div key={i} className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2.5">
                  <div className="text-xs font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                    {uiLang === 'fa' ? `مفهوم اختصاصی ماژول ${i + 1}` : `Module Concept ${i + 1}`}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {langMode === 'bi' ? `${step.titleFa} · ${step.titleEn}` : langMode === 'fa' ? step.titleFa : step.titleEn}
                  </h3>
                  {langMode !== 'en' && (
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      <RichMathText text={step.bodyFa} />
                    </p>
                  )}
                  {langMode !== 'fa' && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed" dir="ltr">
                      <RichMathText text={step.bodyEn} />
                    </p>
                  )}
                  {step.eq && (
                    <div
                      dir="ltr"
                      className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 flex items-center justify-center text-teal-800 dark:text-teal-300 overflow-x-auto"
                    >
                      <TextbookMath expr={step.eq} displayMode size="md" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {chapterMeta && (
              <>
                <ChapterStudyGuide chapterMeta={chapterMeta} langMode={langMode} compactHeader />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {chapterMeta.formulas.map((f, idx) => (
                    <div
                      key={idx}
                      className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2"
                    >
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        <RichMathText
                          text={
                            langMode === 'bi'
                              ? `${f.labelFa} · ${f.labelEn}`
                              : langMode === 'fa'
                              ? f.labelFa
                              : f.labelEn
                          }
                        />
                      </div>
                      <div
                        dir="ltr"
                        className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 flex items-center justify-center text-teal-800 dark:text-teal-300 overflow-x-auto"
                      >
                        <TextbookMath expr={f.eq} displayMode size="md" />
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                        <RichMathText text={langMode === 'en' ? f.varsEn : f.varsFa} />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Bottom Module Progression & Next / Prev Footer */}
        <nav
          aria-label={uiLang === 'fa' ? 'ناوبری پایان ماژول' : 'Bottom module progression'}
          className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="flex flex-wrap items-center gap-3">
            {onSelectAdjacentModule && hasPrevModule ? (
              <button
 type="button"
 onClick={() => onSelectAdjacentModule(-1)}
 className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] hover:border-teal-600 text-slate-800 dark:text-slate-100 cursor-pointer"
 >
                {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                <span>{uiLang === 'fa' ? 'ماژول قبلی' : 'Previous Module'}</span>
              </button>
            ) : (
              <button
 type="button"
 onClick={onBackToChapter}
 className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] hover:border-teal-600 text-slate-800 dark:text-slate-100 cursor-pointer"
 >
                {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                <span>{uiLang === 'fa' ? 'بازگشت به فصل' : 'Back to Chapter'}</span>
              </button>
            )}

            <button
 type="button"
 onClick={onToggleCompleted}
 className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
 isCompleted
 ? 'bg-emerald-600 border-emerald-600 text-white'
 : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white'
 }`}
 >
              {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
              <span>
                {isCompleted
                  ? uiLang === 'fa' ? 'تکمیل شد ✓' : 'Completed ✓'
                  : uiLang === 'fa' ? 'ثبت تکمیل ماژول' : 'Mark Completed'}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {typeof moduleIndex === 'number' && typeof totalModulesInChapter === 'number' && totalModulesInChapter > 0 && (
              <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                {uiLang === 'fa'
                  ? `ماژول ${moduleIndex + 1} از ${totalModulesInChapter}`
                  : `Module ${moduleIndex + 1} of ${totalModulesInChapter}`}
              </span>
            )}

            {onSelectAdjacentModule && hasNextModule ? (
              <button
 type="button"
 onClick={() => {
 onMarkCompleted();
 onSelectAdjacentModule(1);
 }}
 className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-teal-700 hover:bg-teal-800 text-white transition-colors cursor-pointer"
 >
                <span>{uiLang === 'fa' ? 'تکمیل و ماژول بعدی' : 'Complete & Next Module'}</span>
                {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            ) : onNextChapter ? (
              <button
 type="button"
 onClick={() => {
 onMarkCompleted();
 onNextChapter();
 }}
 className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-teal-700 hover:bg-teal-800 text-white transition-colors cursor-pointer"
 >
                <span>
                  {nextChapterLabel
                    ? nextChapterLabel
                    : uiLang === 'fa' ? 'تکمیل و رفتن به فصل بعدی' : 'Complete & Next Chapter'}
                </span>
                {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            ) : (
              <button
 type="button"
 onClick={() => {
 onMarkCompleted();
 onBackToChapter();
 }}
 className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-teal-700 hover:bg-teal-800 text-white transition-colors cursor-pointer"
 >
                <span>{uiLang === 'fa' ? 'پایان فصل و بازگشت به سرفصل' : 'Finish & Return to Chapter'}</span>
              </button>
            )}
          </div>
        </nav>
      </main>
    </div>
  );
};

// -----------------------------------------------------------------------------
// Interactive Playable Engine for all 7 Classic MecMovies Games
// -----------------------------------------------------------------------------
interface GameStageProps {
  gameType: GameType;
  langMode: LangMode;
  gameIndex: number;
  gameScore: number;
  gameStreak: number;
  gameFeedback: { ok: boolean; fa: string; en: string } | null;
  onAnswer: (ok: boolean, explainFa: string, explainEn: string) => void;
  onNextRound: () => void;
}

const GAME_BANK: Record<
  GameType,
  {
    promptFa: string;
    promptEn: string;
    choices: { fa: string; en: string }[];
    answerIdx: number;
    explainFa: string;
    explainEn: string;
  }[]
> = {
  stress_sign: [
    {
      promptFa: 'تنش نرمال وارد بر وجه راست المان به سمت بیرون (راست) است و تنش برشی روی وجه راست به سمت بالا می‌باشد. علامت (σ_x, τ_xy) چیست؟',
      promptEn: 'Normal stress pulls outward on the +x face, and shear arrow on +x face points upward (+y). Identify signs of (σ_x, τ_xy).',
      choices: [
        { fa: 'σ_x مثبت (+) · τ_xy مثبت (+)', en: 'σ_x Positive (+) · τ_xy Positive (+)' },
        { fa: 'σ_x منفی (−) · τ_xy مثبت (+)', en: 'σ_x Negative (−) · τ_xy Positive (+)' },
        { fa: 'σ_x مثبت (+) · τ_xy منفی (−)', en: 'σ_x Positive (+) · τ_xy Negative (−)' },
      ],
      answerIdx: 0,
      explainFa: 'کشش رو به بیرون همواره مثبت و برش رو به +y روی وجه +x مثبت است.',
      explainEn: 'Tension outward is +σ_x, and +y shear on the +x face is positive +τ_xy.',
    },
    {
      promptFa: 'روی وجه بالای المان (+y)، تنش نرمال به سمت داخل المان (فشاری) و تنش برشی به سمت چپ (−x) است. علامت (σ_y, τ_xy) چیست؟',
      promptEn: 'On top (+y) face, normal stress pushes inward and shear arrow points left (−x). Identify (σ_y, τ_xy).',
      choices: [
        { fa: 'σ_y منفی (−) · τ_xy منفی (−)', en: 'σ_y Negative (−) · τ_xy Negative (−)' },
        { fa: 'σ_y مثبت (+) · τ_xy منفی (−)', en: 'σ_y Positive (+) · τ_xy Negative (−)' },
        { fa: 'σ_y منفی (−) · τ_xy مثبت (+)', en: 'σ_y Negative (−) · τ_xy Positive (+)' },
      ],
      answerIdx: 0,
      explainFa: 'فشار رو به داخل منفی است و برش جهت −x روی وجه +y برابر τ_xy منفی است.',
      explainEn: 'Compression is negative −σ_y, and shear in −x direction on +y face is −τ_xy.',
    },
  ],
  mohr_circle: [
    {
      promptFa: 'اگر σ_x = +100 MPa، σ_y = +20 MPa و τ_xy = +30 MPa باشد، مرکز دایره مور C و شعاع R کدام است؟',
      promptEn: 'Given σ_x = +100 MPa, σ_y = +20 MPa, τ_xy = +30 MPa, find Mohr Circle Center C and Radius R.',
      choices: [
        { fa: 'C = 60 MPa  ·  R = 50 MPa', en: 'C = 60 MPa  ·  R = 50 MPa' },
        { fa: 'C = 40 MPa  ·  R = 50 MPa', en: 'C = 40 MPa  ·  R = 50 MPa' },
        { fa: 'C = 60 MPa  ·  R = 30 MPa', en: 'C = 60 MPa  ·  R = 30 MPa' },
      ],
      answerIdx: 0,
      explainFa: 'C = (100+20)/2 = 60 و R = √(40² + 30²) = 50 MPa (مثلث ۳-۴-۵).',
      explainEn: 'C = (100+20)/2 = 60 MPa and R = √(40² + 30²) = 50 MPa.',
    },
    {
      promptFa: 'تنش‌های اصلی یک المان σ₁ = +110 MPa و σ₂ = +10 MPa به دست آمده است. بیشینه تنش برشی داخل صفحه چقدر است؟',
      promptEn: 'Principal stresses are σ₁ = +110 MPa and σ₂ = +10 MPa. What is maximum in-plane shear stress?',
      choices: [
        { fa: 'τ_max,in = 50 MPa', en: 'τ_max,in = 50 MPa' },
        { fa: 'τ_max,in = 60 MPa', en: 'τ_max,in = 60 MPa' },
        { fa: 'τ_max,in = 100 MPa', en: 'τ_max,in = 100 MPa' },
      ],
      answerIdx: 0,
      explainFa: 'شعاع دایره مور برابر (σ₁ − σ₂)/2 = (110 − 10)/2 = 50 MPa است.',
      explainEn: 'Radius R = (σ₁ − σ₂)/2 = (110 − 10)/2 = 50 MPa.',
    },
  ],
  centroid: [
    {
      promptFa: 'در یک مقطع سپری (T-شکل) متشکل از بال بالا و جان عمودی هم‌جنس، مرکز سطح مقطع کجا قرار دارد؟',
      promptEn: 'In a symmetric T-section with a wide top flange and thin vertical web, where does the centroid ȳ lie?',
      choices: [
        { fa: 'نزدیک‌تر به بال بالایی (بالاتر از نیمه ارتفاع کل)', en: 'Closer to the top flange (above mid-height)' },
        { fa: 'دقیقاً در نصف ارتفاع کل', en: 'Exactly at mid-height' },
        { fa: 'نزدیک‌تر به لبه پایینی جان', en: 'Closer to the bottom of the web' },
      ],
      answerIdx: 0,
      explainFa: 'بال بالایی مساحت متمرکز بیشتری دارد و مرکز سطح را به سمت خود می‌کشد.',
      explainEn: 'The wide top flange concentrates area near the top, pulling ȳ upward.',
    },
    {
      promptFa: 'یک مستطیل توپر به عرض 100 و ارتفاع 80 دارای یک سوراخ دایره‌ای در نیمه بالایی است. مرکز سطح مقطع جدید نسبت به مرکز مستطیل اولیه کجا می‌رود؟',
      promptEn: 'A 100×80 solid rectangle has a circular hole cut in its upper half. How does centroid ȳ shift?',
      choices: [
        { fa: 'به سمت پایین جابجا می‌شود', en: 'Shifts downward away from the hole' },
        { fa: 'به سمت بالا جابجا می‌شود', en: 'Shifts upward toward the hole' },
        { fa: 'تغییری نمی‌کند', en: 'Stays unchanged' },
      ],
      answerIdx: 0,
      explainFa: 'حذف مساحت از نیمه بالایی جرم/مساحت باقی‌مانده را در نیمه پایینی متمرکز می‌کند.',
      explainEn: 'Removing area from the upper region shifts the remaining area centroid downward.',
    },
  ],
  inertia: [
    {
      promptFa: 'برای محاسبه ممان اینرسی I_x یک تیر I-شکل به صورت جمع بال بالا، جان و بال پایین، کدام قطعه دارای فاصله d=0 در قضیه محورهای موازی I + A·d² است؟',
      promptEn: 'When computing I_x of a doubly symmetric I-beam using Ī + Ad², which part has parallel-axis offset d = 0?',
      choices: [
        { fa: 'جان میانی (مرکز جان روی تار خنثی است)', en: 'Center web (its own centroid lies on the N.A.)' },
        { fa: 'بال بالایی', en: 'Top flange' },
        { fa: 'بال پایینی', en: 'Bottom flange' },
      ],
      answerIdx: 0,
      explainFa: 'در مقطع متقارن دوطرفه، مرکز سطح جان بر مرکز سطح کل منطبق است پس d_web = 0.',
      explainEn: 'The web centroid coincides with the symmetric cross-section centroid, so d = 0.',
    },
  ],
  qtile: [
    {
      promptFa: 'در فرمول تنش برشی عرضی τ = VQ/(It) روی یک مقطع T-شکل برای نقطه‌ای دقیقاً روی تار خنثی، در محاسبه Q کدام ناحیه در نظر گرفته می‌شود؟',
      promptEn: 'When evaluating τ = VQ/(It) at the Neutral Axis of a beam cross-section, what area defines Q = A′·ȳ′?',
      choices: [
        { fa: 'کل مساحت مقطع در یک سمت تار خنثی (بالا یا پایین)', en: 'The entire cross-sectional area above (or below) the N.A.' },
        { fa: 'کل مساحت کل مقطع', en: 'The full cross-sectional area' },
        { fa: 'تنها مساحت فیبر دورترین لبه', en: 'Only the extreme outer line' },
      ],
      answerIdx: 0,
      explainFa: 'Q گشتاور اول سطح قسمت بریده‌شده بین تراز مورد نظر تا لبه بیرونی آزاد است.',
      explainEn: 'Q is the first moment of area between the cut plane and the outer free boundary.',
    },
  ],
  boundary: [
    {
      promptFa: 'برای حل معادله دیفرانسیل خط الاستیک یک تیر طره‌ای که انتهای چپ (x = 0) آن گیردار است، کدام دو شرط مرزی همزمان برقرارند؟',
      promptEn: 'For a cantilever beam fixed at x = 0, which two boundary conditions must both hold at x = 0?',
      choices: [
        { fa: 'خیز صفر (v = 0) و شیب صفر (dv/dx = 0)', en: 'Zero deflection (v = 0) and zero slope (dv/dx = 0)' },
        { fa: 'تنها خیز صفر (v = 0)', en: 'Only v = 0' },
        { fa: 'لنگر صفر و برش صفر', en: 'M = 0 and V = 0' },
      ],
      answerIdx: 0,
      explainFa: 'تکیه‌گاه گیردار مانع جابجایی عمودی و دوران مقطع می‌شود: v(0)=0 و v′(0)=0.',
      explainEn: 'A fixed support prevents both vertical translation and rotation.',
    },
  ],
  vm_rules: [
    {
      promptFa: 'روی نمودار نیروی برشی V(x)، مقدار V در بازه‌ای برابر +40 kN ثابت است (طول بازه 3 متر). تغییر لنگر خمشی ΔM در این بازه چقدر است؟',
      promptEn: 'On a shear diagram, V(x) is constant at +40 kN over a 3 m segment. What is ΔM across this segment?',
      choices: [
        { fa: '+120 kN·m (افزایش خطی لنگر)', en: '+120 kN·m (linear moment increase)' },
        { fa: '+40 kN·m', en: '+40 kN·m' },
        { fa: '-120 kN·m', en: '-120 kN·m' },
      ],
      answerIdx: 0,
      explainFa: 'ΔM = سطح زیر نمودار برش = (+40 kN)(3 m) = +120 kN·m.',
      explainEn: 'ΔM equals the area under V(x): (+40 kN)(3 m) = +120 kN·m.',
    },
  ],
};

const EngineeringGameStage: React.FC<GameStageProps> = ({
  gameType,
  langMode,
  gameIndex,
  gameScore,
  gameStreak,
  gameFeedback,
  onAnswer,
  onNextRound,
}) => {
  const bank = GAME_BANK[gameType] || GAME_BANK.stress_sign;
  const item = bank[gameIndex % bank.length];
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';

  return (
    <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-sm">
          <Trophy className="w-4 h-4" />
          <span>{uiLang === 'fa' ? 'چالش تعاملی مهندسی' : 'Interactive Mechanics Challenge'}</span>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono-tabular">
          <span>
            {uiLang === 'fa' ? 'امتیاز:' : 'Score:'} <strong className="text-teal-700 dark:text-teal-400">{gameScore}</strong>
          </span>
          <span>
            {uiLang === 'fa' ? 'روند درست:' : 'Streak:'} <strong className="text-amber-600 dark:text-amber-400">{gameStreak}</strong>
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        {langMode !== 'en' && (
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            <RichMathText text={item.promptFa} />
          </h3>
        )}
        {langMode !== 'fa' && (
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300" dir="ltr">
            <RichMathText text={item.promptEn} />
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        {item.choices.map((ch, idx) => (
          <button
 key={idx}
 type="button"
 disabled={!!gameFeedback}
 onClick={() => onAnswer(idx === item.answerIdx, item.explainFa, item.explainEn)}
 className="text-start p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] hover:border-teal-600 transition-colors text-sm font-medium cursor-pointer disabled:cursor-default"
 >
            <RichMathText
              text={langMode === 'bi' ? `${ch.fa} · ${ch.en}` : langMode === 'fa' ? ch.fa : ch.en}
            />
          </button>
        ))}
      </div>

      {gameFeedback && (
        <div
          className={`rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            gameFeedback.ok
              ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200'
          }`}
        >
          <div className="text-xs leading-relaxed">
            {langMode !== 'en' && (
              <p className="font-semibold">
                <RichMathText text={gameFeedback.fa} />
              </p>
            )}
            {langMode !== 'fa' && (
              <p dir="ltr" className="opacity-85 mt-0.5">
                <RichMathText text={gameFeedback.en} />
              </p>
            )}
          </div>
          <button
 type="button"
 onClick={onNextRound}
 className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 text-white shrink-0 cursor-pointer"
 >
            {uiLang === 'fa' ? 'مرحله بعدی ←' : 'Next Challenge →'}
          </button>
        </div>
      )}
    </div>
  );
};
