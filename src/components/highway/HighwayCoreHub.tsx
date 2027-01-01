import { AsphaltLabLauncher } from '../asphalt-lab/AsphaltLabLauncher';
import { PlantLauncher } from '../asphalt-lab/PlantLauncher';
import { RoadLabLauncher } from '../road-lab/RoadLabLauncher';
import React, { useEffect, useMemo, useState } from 'react';
import { balanceBilingualQuiz } from '../../lib/learning/quiz_options';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookMarked,
  BookOpen,
  Bookmark,
  Calculator,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileText,
  GraduationCap,
  HardHat,
  Layers,
  Library,
  Lightbulb,
  Map as MapIcon,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Wrench,
  XCircle,
} from 'lucide-react';
import { HighwayVisualStudio } from './HighwayVisualStudio';
import type { LangMode } from '../views/ChapterSandbox';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';
import {
  getBalancedMd2Xl3Span,
  getBalancedTwoColSpan,
  UniversityHubHeader,
  UniversityHubShell,
  UniversityTabBar,
} from '../ui/UniversityUiPrimitives';
import { UniversityGlassButton } from '../university-glass';
import type { StandardUniversityLesson } from '../../data/university_lessons_types';
import type { HighwayModeId } from '../../lib/civil_calculators/highway_calculator';
import {
  FAC04_BIBLIOGRAPHY,
  FAC04_CORE_ORIENTATION,
  FAC04_COURSE_TEMPLATE_SPEC,
  FAC04_GLOSSARY,
  FAC04_GLOSSARY_CATEGORY_LABELS,
  FAC04_LAST_SCIENTIFIC_REVIEW,
  FAC04_PREREQ_REFRESHERS,
  FAC04_ROADMAP_15,
  type GlossaryCategory,
} from '../../data/faculties/fac04/fac04_core_curriculum';

// Options shuffled + correct positions balanced (authored keys cluster in slot 1/2).
const READINESS_QUIZ = balanceBilingualQuiz(FAC04_CORE_ORIENTATION.readinessQuestions);

export const FAC04_STORAGE_KEYS = {
  bookmarks: 'daneshkade_fac04_bookmarks',
  notes: 'daneshkade_fac04_notes',
  lastLesson: 'daneshkade_fac04_last_lesson',
} as const;

const STUDY_SYNC_EVENT = 'fac04-study-updated';

function emitStudySync() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(STUDY_SYNC_EVENT));
  }
}

export function readFac04Bookmarks(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FAC04_STORAGE_KEYS.bookmarks);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function toggleFac04Bookmark(lessonId: string): string[] {
  if (typeof window === 'undefined') return [];
  const current = readFac04Bookmarks();
  const next = current.includes(lessonId)
    ? current.filter((id) => id !== lessonId)
    : [...current, lessonId];
  try {
    window.localStorage.setItem(FAC04_STORAGE_KEYS.bookmarks, JSON.stringify(next));
    emitStudySync();
  } catch {
    // Ignore quota or storage restriction errors
  }
  return next;
}

export function readFac04Notes(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(FAC04_STORAGE_KEYS.notes);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'string') out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

export function saveFac04Note(lessonId: string, note: string): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const current = readFac04Notes();
  const trimmed = note.trim();
  const next = { ...current };
  if (trimmed.length === 0) {
    delete next[lessonId];
  } else {
    next[lessonId] = trimmed;
  }
  try {
    window.localStorage.setItem(FAC04_STORAGE_KEYS.notes, JSON.stringify(next));
    emitStudySync();
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function deleteFac04Note(lessonId: string): Record<string, string> {
  return saveFac04Note(lessonId, '');
}

export function readFac04LastLesson(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(FAC04_STORAGE_KEYS.lastLesson);
    return val && val.trim() ? val : null;
  } catch {
    return null;
  }
}

export function writeFac04LastLesson(lessonId: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FAC04_STORAGE_KEYS.lastLesson, lessonId);
    emitStudySync();
  } catch {
    // Ignore storage errors
  }
}

type HubTabId = 'orientation' | 'visual_studio' | 'roadmap' | 'glossary' | 'library' | 'study';

interface HighwayCoreHubProps {
  langMode: LangMode;
  onOpenLesson: (lessonId: string) => void;
  onOpenCalculatorMode: (mode: HighwayModeId) => void;
  lessonsMap: Record<string, StandardUniversityLesson>;
}

export const HighwayCoreHub: React.FC<HighwayCoreHubProps> = ({
  langMode,
  onOpenLesson,
  onOpenCalculatorMode,
  lessonsMap,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [activeTab, setActiveTab] = useState<HubTabId>('orientation');

  // Readiness quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizChecked, setQuizChecked] = useState<boolean>(false);

  // Roadmap filter
  const [roadmapFilter, setRoadmapFilter] = useState<
    'all' | 'completed_core' | 'existing_core' | 'stage12_active'
  >('all');

  // Glossary search & category filter
  const [glossaryQuery, setGlossaryQuery] = useState<string>('');
  const [glossaryCategory, setGlossaryCategory] = useState<'all' | GlossaryCategory>('all');

  // Bibliography filter
  const [libTypeFilter, setLibTypeFilter] = useState<
    'all' | 'Textbook' | 'Design Code / Manual' | 'Official Agency Portal' | 'Open Courseware'
  >('all');
  const [libAccessFilter, setLibAccessFilter] = useState<'all' | 'free'>('all');

  // Bookmarks, notes & last studied lesson (hydrated strictly on client)
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [lastLessonId, setLastLessonId] = useState<string | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteDraft, setEditingNoteDraft] = useState<string>('');

  useEffect(() => {
    const hydrate = () => {
      setBookmarks(readFac04Bookmarks());
      setNotes(readFac04Notes());
      setLastLessonId(readFac04LastLesson());
    };
    hydrate();
    if (typeof window !== 'undefined') {
      window.addEventListener(STUDY_SYNC_EVENT, hydrate);
      return () => window.removeEventListener(STUDY_SYNC_EVENT, hydrate);
    }
    return undefined;
  }, []);

  const quizScore = useMemo(() => {
    let correct = 0;
    for (const q of READINESS_QUIZ) {
      if (quizAnswers[q.id] === q.correctIndex) correct += 1;
    }
    return correct;
  }, [quizAnswers]);

  const filteredRoadmap = useMemo(() => {
    if (roadmapFilter === 'all') return FAC04_ROADMAP_15;
    if (roadmapFilter === 'completed_core') {
      return FAC04_ROADMAP_15.filter(
        (m) =>
          m.status === 'stage1_active' ||
          m.status === 'stage2_active' ||
          m.status === 'stage3_active' ||
          m.status === 'stage4_active' ||
          m.status === 'stage5_active' ||
          m.status === 'stage6_active' ||
          m.status === 'stage7_active' ||
          m.status === 'stage8_active' ||
          m.status === 'stage9_active' ||
          m.status === 'stage10_active' ||
          m.status === 'stage11_active' ||
          m.status === 'stage12_active'
      );
    }
    if (roadmapFilter === 'existing_core') {
      return FAC04_ROADMAP_15.filter(
        (m) =>
          m.status === 'existing_core' ||
          m.status === 'shared_faculty' ||
          m.status === 'stage1_active' ||
          m.status === 'stage2_active' ||
          m.status === 'stage3_active' ||
          m.status === 'stage4_active' ||
          m.status === 'stage5_active' ||
          m.status === 'stage6_active' ||
          m.status === 'stage7_active' ||
          m.status === 'stage8_active' ||
          m.status === 'stage9_active' ||
          m.status === 'stage10_active' ||
          m.status === 'stage11_active' ||
          m.status === 'stage12_active'
      );
    }
    return FAC04_ROADMAP_15.filter((m) => m.status === roadmapFilter);
  }, [roadmapFilter]);

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    return FAC04_GLOSSARY.filter((item) => {
      if (glossaryCategory !== 'all' && item.category !== glossaryCategory) return false;
      if (!q) return true;
      return (
        item.termFa.toLowerCase().includes(q) ||
        item.termEn.toLowerCase().includes(q) ||
        (item.symbol && item.symbol.toLowerCase().includes(q)) ||
        item.defFa.toLowerCase().includes(q) ||
        item.defEn.toLowerCase().includes(q)
      );
    });
  }, [glossaryQuery, glossaryCategory]);

  const filteredLibrary = useMemo(() => {
    return FAC04_BIBLIOGRAPHY.filter((entry) => {
      if (libTypeFilter !== 'all' && entry.sourceType !== libTypeFilter) return false;
      if (libAccessFilter === 'free' && entry.accessType !== 'Official Free / Open Access') {
        return false;
      }
      return true;
    });
  }, [libTypeFilter, libAccessFilter]);

  const lastLessonObj = lastLessonId ? lessonsMap[lastLessonId] : undefined;
  const starterLesson = lessonsMap.f4_intro;

  const tabs: { id: HubTabId; fa: string; en: string; icon: React.ReactNode }[] = [
    {
      id: 'orientation',
      fa: 'مقدمه دانشکده و آمادگی از صفر',
      en: 'Zero-Prereq Intro & Readiness',
      icon: <GraduationCap className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'visual_studio',
      fa: 'کارگاه انیمیشن (ماشین‌آلات، لایه‌ها، مصالح، ۱۳ پروژه)',
      en: 'Visual Studio (Machines, Layers, Materials & 13 Projects)',
      icon: <HardHat className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'roadmap',
      fa: 'نقشه راه ۱۵ حوزه تخصصی',
      en: '15-Section Curriculum Map',
      icon: <MapIcon className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'glossary',
      fa: `واژه‌نامه پایه (${FAC04_GLOSSARY.length})`,
      en: `Core Glossary (${FAC04_GLOSSARY.length})`,
      icon: <BookOpen className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'library',
      fa: `کتابخانه و آیین‌نامه‌ها (${FAC04_BIBLIOGRAPHY.length})`,
      en: `Library & Standards (${FAC04_BIBLIOGRAPHY.length})`,
      icon: <Library className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'study',
      fa: `نشانک‌ها و یادداشت‌ها (${bookmarks.length + Object.keys(notes).length})`,
      en: `Bookmarks & Notes (${bookmarks.length + Object.keys(notes).length})`,
      icon: <BookMarked className="w-4 h-4 shrink-0" />,
    },
  ];

  const handleSaveInlineNote = (id: string) => {
    const next = saveFac04Note(id, editingNoteDraft);
    setNotes(next);
    setEditingNoteId(null);
    setEditingNoteDraft('');
  };

  return (
    <UniversityHubShell
      id="fac04-core-hub"
      dir={isRtl ? 'rtl' : 'ltr'}
      ariaLabel={t('هسته آموزشی دانشکده راهسازی و مهندسی حمل‌ونقل', 'Highway & Transportation Educational Core')}
    >
      {/* Clean Academic Header & Study Continuation CTA */}
      <UniversityHubHeader
        code="CE-400"
        kickerLabel={uiLang === 'fa' ? 'چارچوب جامع دانشکده راهسازی و حمل‌ونقل' : 'Highway & Transportation Hub'}
        reviewDate={FAC04_LAST_SCIENTIFIC_REVIEW}
        reviewLabel={uiLang === 'fa' ? 'بازبینی علمی' : 'Reviewed'}
        metaSummary={
          uiLang === 'fa'
            ? `${FAC04_ROADMAP_15.length} حوزه · ${FAC04_GLOSSARY.length} واژه · ${FAC04_BIBLIOGRAPHY.length} مرجع رسمی`
            : `${FAC04_ROADMAP_15.length} Tracks · ${FAC04_GLOSSARY.length} Terms · ${FAC04_BIBLIOGRAPHY.length} Sources`
        }
        title={t(
          'هسته آموزشی دانشکده راهسازی و مهندسی حمل‌ونقل (ورود از صفر تا مرجع دانشگاهی)',
          'Highway & Transportation Educational Core (Zero-Prerequisite to University Reference)'
        )}
        description={t(
          'پیش از ورود به فرمول‌های تخصصی، نقشه راه کامل دانشکده، پل دروس دبیرستان، آزمونک آمادگی، واژه‌نامه دوزبانه و کتابخانه مراجع معتبر را اینجا مرور کنید.',
          'Explore the 15-track roadmap, high-school physics/math refreshers, readiness check, bilingual glossary, and verified academic references.'
        )}
        actions={
          <>
            {lastLessonObj ? (
              <UniversityGlassButton
 size="md"
 material="tinted"
 onClick={() => onOpenLesson(lastLessonObj.subtopicId)}
 className="bg-[#173B59] hover:bg-[#1F4E75] text-white font-bold"
 >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {uiLang === 'fa'
                    ? `ادامه آخرین درس: ${lastLessonObj.code}`
                    : `Continue Last Study: ${lastLessonObj.code}`}
                </span>
                {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
              </UniversityGlassButton>
            ) : starterLesson ? (
              <UniversityGlassButton
 size="md"
 material="tinted"
 onClick={() => onOpenLesson('f4_intro')}
 className="bg-[#173B59] hover:bg-[#1F4E75] text-white font-bold"
 >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {uiLang === 'fa' ? 'شروع درس اول (CE-401)' : 'Start Lesson 1 (CE-401)'}
                </span>
                {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
              </UniversityGlassButton>
            ) : null}
            <AsphaltLabLauncher lang={langMode} onOpenLesson={onOpenLesson} />
            <PlantLauncher lang={langMode} compact />
            {activeTab !== 'visual_studio' && <RoadLabLauncher lang={langMode} />}

            <UniversityGlassButton
 size="md"
 material="tinted"
 onClick={() => setActiveTab('visual_studio')}
 className="bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0284C7] dark:hover:bg-[#0369A1]"
 >
              <HardHat className="w-3.5 h-3.5 text-white" />
              <span>{uiLang === 'fa' ? 'انیمیشن ماشین‌آلات و لایه‌ها' : 'Machinery & Layers Studio'}</span>
            </UniversityGlassButton>

            <UniversityGlassButton
 size="md"
 material="clear"
 tint={0.35}
 onClick={() => onOpenCalculatorMode('horizontal_curve')}
 >
              <Calculator className="w-3.5 h-3.5 text-[#173B59] dark:text-[#64B5FF]" />
              <span>{uiLang === 'fa' ? 'آزمایشگاه راهسازی' : 'Highway Engineering Lab'}</span>
            </UniversityGlassButton>
          </>
        }
      />

      {/* Single-Line Scrollable Navigation Tabs */}
      <UniversityTabBar
        tabs={tabs.map((tab) => ({
          id: tab.id,
          label: uiLang === 'fa' ? tab.fa : tab.en,
          icon: tab.icon,
        }))}
        activeId={activeTab}
        onChange={setActiveTab}
        ariaLabel={uiLang === 'fa' ? 'بخش‌های دانشکده راهسازی' : 'Highway Faculty Sections'}
        isRtl={isRtl}
        idPrefix="fac04-tab"
      />

      {/* =================================================================== */}
      {/* TAB 2: INTERACTIVE ANIMATED VISUAL STUDIO                           */}
      {/* =================================================================== */}
      {activeTab === 'visual_studio' && (
        <HighwayVisualStudio
          langMode={langMode}
          onOpenLesson={onOpenLesson}
          onOpenCalculatorMode={onOpenCalculatorMode}
        />
      )}

      {/* =================================================================== */}
      {/* TAB 1: ZERO-PREREQUISITE ORIENTATION, REFRESHERS & READINESS QUIZ   */}
      {/* =================================================================== */}
      {activeTab === 'orientation' && (
        <div className="space-y-6">
          {/* 11-Point Structured Orientation */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <article className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-[#64B5FF]">
                {t('۱. این علم چیست و چرا به وجود آمد؟', '1. What Is It & Why Did It Evolve?')}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText
                  text={
                    langMode === 'en'
                      ? FAC04_CORE_ORIENTATION.whatAndWhyEn
                      : FAC04_CORE_ORIENTATION.whatAndWhyFa
                  }
                />
              </p>
            </article>

            <article className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-[#64B5FF]">
                {t('۲. مهندس راه در پروژه‌های واقعی چه می‌کند؟', '2. What Does a Highway Engineer Actually Do?')}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText
                  text={
                    langMode === 'en'
                      ? FAC04_CORE_ORIENTATION.whatEngineerDoesEn
                      : FAC04_CORE_ORIENTATION.whatEngineerDoesFa
                  }
                />
              </p>
            </article>

            <article className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-[#64B5FF]">
                {t('۳. چه مسئله انسانی و اجتماعی را حل می‌کند؟', '3. What Human Problems Does It Solve?')}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText
                  text={
                    langMode === 'en'
                      ? FAC04_CORE_ORIENTATION.humanProblemSolvedEn
                      : FAC04_CORE_ORIENTATION.humanProblemSolvedFa
                  }
                />
              </p>
            </article>
          </div>

          {/* Real Projects + Everyday Examples */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-2.5">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                <span>{t('۴. کاربردهای کلیدی در پروژه‌های واقعی', '4. Real Engineering Project Applications')}</span>
              </h3>
              <ul className="list-disc ps-5 space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {(langMode === 'en'
                  ? FAC04_CORE_ORIENTATION.realProjectAppsEn
                  : FAC04_CORE_ORIENTATION.realProjectAppsFa
                ).map((item, idx) => (
                  <li key={idx}>
                    <RichMathText text={item} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/15 p-4 space-y-2.5">
              <h3 className="text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-300 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>{t('۵. درک فیزیکی با مثال‌های ملموس روزمره', '5. Everyday Physical Examples')}</span>
              </h3>
              <ul className="list-disc ps-5 space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {(langMode === 'en'
                  ? FAC04_CORE_ORIENTATION.everydayExamplesEn
                  : FAC04_CORE_ORIENTATION.everydayExamplesFa
                ).map((item, idx) => (
                  <li key={idx}>
                    <RichMathText text={item} />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 4 Foundational Terms */}
          <div className="space-y-2.5">
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              {t('۶. چهار اصطلاح بنیادین پیش از شروع فصل اول', '6. Four Foundational Concepts Before Starting')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {FAC04_CORE_ORIENTATION.foundationalTerms.map((term, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-3.5 space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
                    <RichMathText text={langMode === 'en' ? term.termEn : term.termFa} />
                    {langMode === 'bi' && (
                      <span dir="ltr" className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        <RichMathText text={term.termEn} />
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <RichMathText text={langMode === 'en' ? term.defEn : term.defFa} />
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 7-10: Civil Connection, Software Tools, Roadmap */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-4 space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                <span>{t('۷ و ۸. پیوند با شاخه‌های عمران و ریاضی پایه', '7 & 8. Branch Links & Math Core')}</span>
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText
                  text={
                    langMode === 'en'
                      ? FAC04_CORE_ORIENTATION.civilBranchesConnectionEn
                      : FAC04_CORE_ORIENTATION.civilBranchesConnectionFa
                  }
                />
              </p>
            </div>

            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-4 space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Wrench className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                <span>{t('۹. تجهیزات، نرم‌افزارهای تجاری و آزاد', '9. Field Lab, Commercial & Open Software')}</span>
              </h3>
              <ul className="list-disc ps-4 space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {(langMode === 'en'
                  ? FAC04_CORE_ORIENTATION.toolsAndSoftwareEn
                  : FAC04_CORE_ORIENTATION.toolsAndSoftwareFa
                ).map((item, idx) => (
                  <li key={idx}>
                    <RichMathText text={item} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-4 space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{t('۱۰. مسیر یادگیری گام‌به‌گام در ۱۲ فاز', '10. Step-by-Step 12-Stage Path')}</span>
              </h3>
              <ul className="list-disc ps-4 space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {(langMode === 'en'
                  ? FAC04_CORE_ORIENTATION.lessonRoadmapEn
                  : FAC04_CORE_ORIENTATION.lessonRoadmapFa
                ).map((step, idx) => (
                  <li key={idx}>
                    <RichMathText text={step} />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 3 High-School Math/Physics Refresher Modules */}
          <div className="space-y-3 pt-2 border-t border-[#647783]/22 dark:border-[#243B4E]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {t(
                  'بسته مرور پیش‌نیازهای دبیرستانی (بدون نیاز به جزوه جداگانه)',
                  'Self-Contained High-School Physics & Math Refreshers'
                )}
              </h3>
              <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                {uiLang === 'fa' ? '۳ ماژول تقویتی' : '3 Bridge Modules'}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {FAC04_PREREQ_REFRESHERS.map((mod) => (
                <article
                  key={mod.id}
                  className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-4 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tabular text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
                        {uiLang === 'fa' ? `ماژول ${mod.num}` : `Bridge ${mod.num}`}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {langMode === 'en' ? mod.highSchoolSourceEn : mod.highSchoolSourceFa}
                      </span>
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      <RichMathText text={langMode === 'en' ? mod.titleEn : mod.titleFa} />
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <RichMathText text={langMode === 'en' ? mod.whyNeededEn : mod.whyNeededFa} />
                    </p>
                    <ul className="list-disc ps-4 space-y-1 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {(langMode === 'en' ? mod.conceptsEn : mod.conceptsFa).map((c, idx) => (
                        <li key={idx}>
                          <RichMathText text={c} />
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[#647783]/22 dark:border-[#243B4E]">
                    <div
                      dir="ltr"
                      className="bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] rounded-lg px-2.5 py-2 formula-scroll-box text-[#173B59] dark:text-[#64B5FF]"
                    >
                      <TextbookMath expr={mod.keyFormulaLatex} displayMode size="sm" />
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      <RichMathText text={langMode === 'en' ? mod.formulaMeaningEn : mod.formulaMeaningFa} />
                    </p>
                    <div className="rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] p-2.5 space-y-1.5">
                      <p className="text-[11px] text-slate-700 dark:text-slate-300">
                        <RichMathText text={langMode === 'en' ? mod.miniExampleEn : mod.miniExampleFa} />
                      </p>
                      <div dir="ltr" className="text-center overflow-x-auto text-emerald-700 dark:text-emerald-300">
                        <TextbookMath expr={mod.miniExampleLatex} size="sm" />
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* 11. Interactive Readiness Self-Check Quiz */}
          <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>
                    {t(
                      '۱۱. آزمونک سنجش آمادگی ورود به دانشکده (۵ پرسش پایه‌ای)',
                      '11. Interactive Faculty Readiness Self-Check (5 Questions)'
                    )}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t(
                    'پیش از مطالعه دروس تخصصی، سرعت تبدیل واحد، ترمز، شیب، قوس و ظرفیت را محک بزنید.',
                    'Test unit conversion, braking scaling, slope, arc radians, and traffic equilibrium before diving in.'
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {quizChecked && (
                  <span className="font-mono-tabular text-xs font-bold px-3 py-1.5 rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-teal-700 dark:text-teal-300">
                    {uiLang === 'fa' ? `امتیاز: ${quizScore}/۵` : `Score: ${quizScore}/5`}
                  </span>
                )}
                <button
 type="button"
 onClick={() => setQuizChecked(true)}
 className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#1F4E75] text-white transition-colors cursor-pointer whitespace-nowrap"
 >
                  {uiLang === 'fa' ? 'بررسی پاسخ‌ها' : 'Check Answers'}
                </button>
                <button
 type="button"
 onClick={() => {
 setQuizAnswers({});
 setQuizChecked(false);
 }}
 className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-200 hover:border-teal-600 cursor-pointer whitespace-nowrap"
 >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{uiLang === 'fa' ? 'شروع مجدد' : 'Reset'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {READINESS_QUIZ.map((q, idx) => {
                const selected = quizAnswers[q.id];
                const opts = langMode === 'en' ? q.optionsEn : q.optionsFa;
                const isCorrect = selected === q.correctIndex;
                const qSpan = getBalancedTwoColSpan(idx, READINESS_QUIZ.length);
                return (
                  <div
                    key={q.id}
                    className={`rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 space-y-2.5 ${qSpan}`}
                  >
                    <div className="text-xs font-semibold text-slate-900 dark:text-white leading-relaxed">
                      <span className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF] me-1.5">
                        Q{idx + 1}.
                      </span>
                      <RichMathText text={langMode === 'en' ? q.qEn : q.qFa} />
                    </div>
                    <div className={qSpan ? 'grid grid-cols-1 sm:grid-cols-2 gap-1.5' : 'space-y-1.5'}>
                      {opts.map((opt, optIdx) => {
                        const chosen = selected === optIdx;
                        let cls =
                          'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300 hover:border-teal-500';
                        if (quizChecked) {
                          if (optIdx === q.correctIndex) {
                            cls =
                              'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200';
                          } else if (chosen && optIdx !== q.correctIndex) {
                            cls =
                              'border-rose-400 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200';
                          }
                        } else if (chosen) {
                          cls =
                            'border-teal-600 bg-teal-50 dark:bg-teal-950/40 text-teal-900 dark:text-teal-200';
                        }
                        return (
                          <button
 key={optIdx}
 type="button"
 onClick={() =>
 setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
 }
 className={`w-full text-start px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${cls}`}
 >
                            <RichMathText text={opt} />
                            {quizChecked && optIdx === q.correctIndex && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            )}
                            {quizChecked && chosen && optIdx !== q.correctIndex && (
                              <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {quizChecked && (
                      <div
                        className={`rounded-lg px-3 py-2 text-[11px] leading-relaxed border ${
                          isCorrect
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50 text-emerald-900 dark:text-emerald-200'
                            : 'bg-slate-50 dark:bg-[#0B1722] border-[#647783]/22 dark:border-[#243B4E] text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <RichMathText
                          text={langMode === 'en' ? q.explanationEn : q.explanationFa}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: 15-SECTION FACULTY ROADMAP                                   */}
      {/* =================================================================== */}
      {activeTab === 'roadmap' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {t(
                'ساختار ۱۵گانه دانشکده راهسازی و حمل‌ونقل شامل دروس فعال فعلی، ابزارهای آزمایشگاهی و حوزه‌های مراحل بعدی توسعه (فازهای ۲ تا ۱۲).',
                'Complete 15-track curriculum matrix showing active core lessons, linked solver modes, and Stages 2–12 schedule.'
              )}
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', fa: 'همه (۱۵)', en: 'All (15)' },
                  { id: 'completed_core', fa: 'تکمیل فاز ۱ تا ۱۲', en: 'Stages 1–12 Complete' },
                  { id: 'existing_core', fa: 'فعال پایه + مشترک', en: 'Existing Active' },
                  { id: 'stage12_active', fa: 'فاز ۱۲: نرم‌افزار و پروژه‌ها', en: 'Stage 12: BIM & Projects' },
                ] as const
              ).map((f) => (
                <button
 key={f.id}
 type="button"
 onClick={() => setRoadmapFilter(f.id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
 roadmapFilter === f.id
 ? 'bg-[#173B59] border-[#173B59] text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-[#647783]/22 dark:border-[#243B4E] text-slate-700 dark:text-slate-300 hover:border-teal-500'
 }`}
 >
                  {uiLang === 'fa' ? f.fa : f.en}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            {filteredRoadmap.map((mod, idx) => {
              const isCompletedFlagship =
                mod.status === 'stage1_active' ||
                mod.status === 'stage2_active' ||
                mod.status === 'stage3_active' ||
                mod.status === 'stage4_active' ||
                mod.status === 'stage5_active' ||
                mod.status === 'stage6_active' ||
                mod.status === 'stage7_active' ||
                mod.status === 'stage8_active' ||
                mod.status === 'stage9_active' ||
                mod.status === 'stage10_active' ||
                mod.status === 'stage11_active' ||
                mod.status === 'stage12_active';
              const statusLabel =
                mod.status === 'stage1_active'
                  ? uiLang === 'fa'
                    ? 'استاندارد کامل (فاز ۱)'
                    : 'Stage 1 Flagship'
                  : mod.status === 'stage2_active'
                  ? uiLang === 'fa'
                    ? 'استاندارد کامل (فاز ۲)'
                    : 'Stage 2 Flagship'
                  : mod.status === 'stage3_active'
                  ? uiLang === 'fa'
                    ? 'استاندارد کامل (فاز ۳)'
                    : 'Stage 3 Flagship'
                  : mod.status === 'stage4_active'
                  ? uiLang === 'fa'
                    ? 'استاندارد کامل (فاز ۴)'
                    : 'Stage 4 Flagship'
                  : mod.status === 'stage5_active'
                  ? uiLang === 'fa'
                    ? 'استاندارد کامل (فاز ۵)'
                    : 'Stage 5 Flagship'
                  : mod.status === 'stage6_active'
                  ? uiLang === 'fa'
                    ? 'استاندارد کامل (فاز ۶)'
                    : 'Stage 6 Flagship'
                  : mod.status === 'stage7_active'
                  ? uiLang === 'fa'
                    ? 'استاندارد کامل (فاز ۷)'
                    : 'Stage 7 Flagship'
                  : mod.status === 'stage8_active'
                  ? uiLang === 'fa'
                    ? 'استاندارد کامل (فاز ۸)'
                    : 'Stage 8 Flagship'
                  : mod.status === 'stage9_active'
                  ? uiLang === 'fa'
                    ? 'استاندارد کامل (فاز ۹)'
                    : 'Stage 9 Flagship'
                  : mod.status === 'stage10_active'
                  ? uiLang === 'fa'
                    ? 'استاندارد کامل (فاز ۱۰)'
                    : 'Stage 10 Flagship'
                  : mod.status === 'stage11_active'
                  ? uiLang === 'fa'
                    ? 'استاندارد کامل (فاز ۱۱)'
                    : 'Stage 11 Flagship'
                  : mod.status === 'stage12_active'
                  ? uiLang === 'fa'
                    ? 'استاندارد کامل (فاز ۱۲)'
                    : 'Stage 12 Flagship'
                  : mod.status === 'existing_core'
                  ? uiLang === 'fa'
                    ? `درس پایه موجود · ارتقا فاز ${mod.stageTarget}`
                    : `Existing Core · Upgrade Stage ${mod.stageTarget}`
                  : mod.status === 'shared_faculty'
                  ? uiLang === 'fa'
                    ? `پیوند با دانشکده ۹ · ارتقا فاز ${mod.stageTarget}`
                    : `Cross-Faculty · Stage ${mod.stageTarget}`
                  : uiLang === 'fa'
                  ? `برنامه فاز ${mod.stageTarget}`
                  : `Stage ${mod.stageTarget}`;

              const topics = (langMode === 'en' ? mod.keyTopicsEn : mod.keyTopicsFa).join(' · ');
              const prereqs = (langMode === 'en' ? mod.prereqsEn : mod.prereqsFa).join(' · ');
              const outcomes = (langMode === 'en' ? mod.outcomesEn : mod.outcomesFa).join(' · ');

              return (
                <article
                  key={mod.order}
                  className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${getBalancedMd2Xl3Span(idx, filteredRoadmap.length)} ${
                    isCompletedFlagship
                      ? 'border-teal-300 dark:border-teal-800 bg-teal-50/30 dark:bg-teal-950/15'
                      : 'border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                        {String(mod.order).padStart(2, '0')} · {mod.code}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 font-medium">
                        {statusLabel}
                      </span>
                    </div>

                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {langMode === 'en' ? mod.titleEn : mod.titleFa}
                    </h3>
                    {langMode === 'bi' && (
                      <div dir="ltr" className="text-[11px] font-medium text-[#173B59] dark:text-[#64B5FF]">
                        {mod.titleEn}
                      </div>
                    )}

                    <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed space-y-1">
                      <div>
                        <strong className="text-slate-800 dark:text-slate-200">
                          {uiLang === 'fa' ? 'پیش‌نیاز: ' : 'Prereqs: '}
                        </strong>
                        {prereqs}
                      </div>
                      <div>
                        <strong className="text-slate-800 dark:text-slate-200">
                          {uiLang === 'fa' ? 'سرفصل‌ها: ' : 'Topics: '}
                        </strong>
                        {topics}
                      </div>
                      <div>
                        <strong className="text-slate-800 dark:text-slate-200">
                          {uiLang === 'fa' ? 'خروجی: ' : 'Outcomes: '}
                        </strong>
                        {outcomes}
                      </div>
                    </div>
                  </div>

                  {(mod.linkedLessonIds.length > 0 || mod.linkedCalcMode) && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#647783]/22 dark:border-[#243B4E]">
                      {mod.linkedLessonIds.slice(0, 2).map((lid) => {
                        const l = lessonsMap[lid];
                        if (!l) return null;
                        return (
                          <button
 key={lid}
 type="button"
 onClick={() => onOpenLesson(lid)}
 className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#173B59] hover:bg-[#1F4E75] text-white cursor-pointer"
 >
                            <BookOpen className="w-3 h-3" />
                            <span>{l.code}</span>
                          </button>
                        );
                      })}
                      {mod.linkedCalcMode && (
                        <button
 type="button"
 onClick={() => onOpenCalculatorMode(mod.linkedCalcMode!)}
 className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-teal-700 dark:text-teal-300 hover:border-teal-500 cursor-pointer"
 >
                          <Calculator className="w-3 h-3" />
                          <span>{uiLang === 'fa' ? 'ماشین‌حساب' : 'Solver'}</span>
                        </button>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: 36-TERM SEARCHABLE BILINGUAL GLOSSARY                        */}
      {/* =================================================================== */}
      {activeTab === 'glossary' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="text"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder={
                  uiLang === 'fa'
                    ? 'جستجو در ۳۶ اصطلاح، نماد یا تعریف (مثلاً ESAL، دوربرگرد، LOS، کلوتوئید)...'
                    : 'Search 36 terms, symbols, or definitions (e.g., ESAL, SSD, LOS, Clothoid)...'
                }
                className="w-full ps-9 pe-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
 type="button"
 onClick={() => setGlossaryCategory('all')}
 className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
 glossaryCategory === 'all'
 ? 'bg-[#173B59] border-[#173B59] text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-[#647783]/22 dark:border-[#243B4E] text-slate-700 dark:text-slate-300 hover:border-teal-500'
 }`}
 >
                {uiLang === 'fa' ? `همه (${FAC04_GLOSSARY.length})` : `All (${FAC04_GLOSSARY.length})`}
              </button>
              {(Object.keys(FAC04_GLOSSARY_CATEGORY_LABELS) as GlossaryCategory[]).map((cat) => (
                <button
 key={cat}
 type="button"
 onClick={() => setGlossaryCategory(cat)}
 className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
 glossaryCategory === cat
 ? 'bg-[#173B59] border-[#173B59] text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-[#647783]/22 dark:border-[#243B4E] text-slate-700 dark:text-slate-300 hover:border-teal-500'
 }`}
 >
                  {uiLang === 'fa'
                    ? FAC04_GLOSSARY_CATEGORY_LABELS[cat].fa
                    : FAC04_GLOSSARY_CATEGORY_LABELS[cat].en}
                </button>
              ))}
            </div>
          </div>

          {filteredGlossary.length === 0 ? (
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              {uiLang === 'fa'
                ? 'اصطلاحی مطابق جستجوی شما یافت نشد.'
                : 'No glossary terms match your filter.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredGlossary.map((item, idx) => {
                const catLabel = FAC04_GLOSSARY_CATEGORY_LABELS[item.category];
                return (
                  <article
                    key={item.id}
                    className={`rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-4 space-y-2 ${getBalancedTwoColSpan(idx, filteredGlossary.length)}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {uiLang === 'fa' ? catLabel.fa : catLabel.en}
                      </span>
                      {(item.symbol || item.unit) && (
                        <span
                          dir="ltr"
                          className="font-mono-tabular text-[11px] font-semibold text-teal-700 dark:text-teal-300"
                        >
                          {[item.symbol, item.unit].filter(Boolean).join(' · ')}
                        </span>
                      )}
                    </div>

                    <div className="space-y-0.5">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        {langMode === 'en' ? item.termEn : item.termFa}
                      </h4>
                      {langMode !== 'en' && (
                        <div dir="ltr" className="text-[11px] font-medium text-[#173B59] dark:text-[#64B5FF]">
                          {item.termEn}
                        </div>
                      )}
                    </div>

                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      <RichMathText text={langMode === 'en' ? item.defEn : item.defFa} />
                    </p>

                    <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 px-3 py-2 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong className="text-slate-800 dark:text-slate-200">
                        {uiLang === 'fa' ? 'کاربرد: ' : 'Example: '}
                      </strong>
                      <RichMathText
                        text={langMode === 'en' ? item.usageExampleEn : item.usageExampleFa}
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: VERIFIED BIBLIOGRAPHY, CODES & 7-BLOCK COURSE TEMPLATE       */}
      {/* =================================================================== */}
      {activeTab === 'library' && (
        <div className="space-y-5">
          {/* Code separation & accuracy notice */}
          <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-1.5">
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              {t(
                'تفکیک شفاف استانداردهای بین‌المللی و ملی در دانشگاه عمران',
                'Transparent Separation of International & National Design Standards'
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {t(
                'در تمام دروس دانشکده، مبانی آمریکای شمالی (AASHTO Green Book 2018، AASHTO 1993، HCM 7th، HSM 1st)، ضوابط استرالیا/نیوزیلند (Austroads)، استاندارد بریتانیا (UK DMRB) و آیین‌نامه‌های ملی ایران (نشریات ۴۱۵ و ۲۳۴ سازمان برنامه و بودجه و مرکز تحقیقات BHRC) هرگز با یکدیگر مخلوط نمی‌شوند و هر فرمول با ذکر مرجع دقیق ارائه می‌گردد.',
                'All modules keep AASHTO/TRB/FHWA frameworks, Austroads guides, UK DMRB standards, and Iranian national publications (Pub. 415 & Pub. 234) strictly separated and explicitly attributed.'
              )}
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', fa: 'همه منابع', en: 'All Sources' },
                  { id: 'Textbook', fa: 'کتاب درسی', en: 'Textbooks' },
                  { id: 'Design Code / Manual', fa: 'آیین‌نامه / استاندارد', en: 'Codes & Manuals' },
                  { id: 'Official Agency Portal', fa: 'درگاه رسمی', en: 'Agency Portals' },
                  { id: 'Open Courseware', fa: 'دروس آزاد', en: 'Open Courseware' },
                ] as const
              ).map((btn) => (
                <button
 key={btn.id}
 type="button"
 onClick={() => setLibTypeFilter(btn.id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
 libTypeFilter === btn.id
 ? 'bg-[#173B59] border-[#173B59] text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-[#647783]/22 dark:border-[#243B4E] text-slate-700 dark:text-slate-300 hover:border-teal-500'
 }`}
 >
                  {uiLang === 'fa' ? btn.fa : btn.en}
                </button>
              ))}
            </div>

            <button
 type="button"
 onClick={() => setLibAccessFilter((p) => (p === 'all' ? 'free' : 'all'))}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
 libAccessFilter === 'free'
 ? 'bg-emerald-700 border-emerald-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-[#647783]/22 dark:border-[#243B4E] text-slate-700 dark:text-slate-300 hover:border-emerald-600'
 }`}
 >
              {uiLang === 'fa' ? 'فقط دسترسی آزاد / رایگان' : 'Free / Open Access Only'}
            </button>
          </div>

          {/* Bibliography Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredLibrary.map((entry, idx) => (
              <article
                key={entry.id}
                className={`rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-4 flex flex-col justify-between gap-3 ${getBalancedTwoColSpan(idx, filteredLibrary.length)}`}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>
                      {entry.sourceType} · {entry.level} · {entry.language}
                    </span>
                    <span dir="ltr" className="font-mono-tabular">
                      {entry.year} · {entry.edition}
                    </span>
                  </div>
                  <h4
                    dir={entry.language === 'FA' ? 'rtl' : 'ltr'}
                    className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug"
                  >
                    {entry.title}
                  </h4>
                  <div className="text-[11px] text-[#173B59] dark:text-[#64B5FF] font-medium">
                    {entry.authorsOrOrg} — {entry.publisher}
                  </div>
                  <div
                    dir="ltr"
                    className="font-mono-tabular text-[11px] text-slate-600 dark:text-slate-300"
                  >
                    {entry.isbnOrDoi}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                    {langMode === 'en' ? entry.topicsEn : entry.topicsFa}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#647783]/22 dark:border-[#243B4E] text-[11px]">
                  <span className="text-slate-500 dark:text-slate-400">
                    {entry.accessType} · {uiLang === 'fa' ? 'بازبینی:' : 'Verified:'}{' '}
                    <span dir="ltr" className="font-mono-tabular">{entry.verifiedDate}</span>
                  </span>
                  <a
                    href={entry.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline"
                  >
                    <span>{uiLang === 'fa' ? 'درگاه رسمی' : 'Official Portal'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </article>
            ))}
          </div>

          {/* Standard 7-Block Course Blueprint & 100-Point Rubric */}
          <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>
                  {t(
                    'الگوی ۷بخشی استاندارد دروس و معیار ارزیابی ۱۰۰ امتیازی (حدنصاب ≥ ۸۵)',
                    '7-Block Standard Course Architecture & 100-Point Quality Rubric (Pass ≥ 85)'
                  )}
                </span>
              </h3>
              <span className="font-mono-tabular text-xs font-bold text-emerald-700 dark:text-emerald-400">
                CE-401 Rubric: 95/100
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700 dark:text-slate-300">
              <ul className="list-disc ps-4 space-y-1 leading-relaxed">
                {(langMode === 'en'
                  ? FAC04_COURSE_TEMPLATE_SPEC.mandatorySectionsEn
                  : FAC04_COURSE_TEMPLATE_SPEC.mandatorySectionsFa
                ).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] p-3.5 grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  {uiLang === 'fa' ? 'عمق و دقت علمی:' : 'Scientific Depth:'}{' '}
                  <strong className="font-mono-tabular text-teal-700 dark:text-teal-300">
                    {FAC04_COURSE_TEMPLATE_SPEC.rubricMax.depth25}
                  </strong>
                </div>
                <div>
                  {uiLang === 'fa' ? 'آموزش از صفر:' : 'Zero-to-Hero:'}{' '}
                  <strong className="font-mono-tabular text-teal-700 dark:text-teal-300">
                    {FAC04_COURSE_TEMPLATE_SPEC.rubricMax.fromZero20}
                  </strong>
                </div>
                <div>
                  {uiLang === 'fa' ? '۳ مثال حل‌شده:' : '3 Worked Examples:'}{' '}
                  <strong className="font-mono-tabular text-teal-700 dark:text-teal-300">
                    {FAC04_COURSE_TEMPLATE_SPEC.rubricMax.examples15}
                  </strong>
                </div>
                <div>
                  {uiLang === 'fa' ? 'کاربرد و پروژه:' : 'Practical/Case:'}{' '}
                  <strong className="font-mono-tabular text-teal-700 dark:text-teal-300">
                    {FAC04_COURSE_TEMPLATE_SPEC.rubricMax.practical15}
                  </strong>
                </div>
                <div>
                  {uiLang === 'fa' ? 'مراجع معتبر:' : 'Verified Refs:'}{' '}
                  <strong className="font-mono-tabular text-teal-700 dark:text-teal-300">
                    {FAC04_COURSE_TEMPLATE_SPEC.rubricMax.refs10}
                  </strong>
                </div>
                <div>
                  {uiLang === 'fa' ? 'تمرین و آزمون:' : '4-Tier Practice:'}{' '}
                  <strong className="font-mono-tabular text-teal-700 dark:text-teal-300">
                    {FAC04_COURSE_TEMPLATE_SPEC.rubricMax.practice10}
                  </strong>
                </div>
                <div>
                  {uiLang === 'fa' ? 'تجربه و جستجو:' : 'UI & Searchability:'}{' '}
                  <strong className="font-mono-tabular text-teal-700 dark:text-teal-300">
                    {FAC04_COURSE_TEMPLATE_SPEC.rubricMax.ux5}
                  </strong>
                </div>
                <div>
                  {uiLang === 'fa' ? 'حداقل قبولی:' : 'Pass Threshold:'}{' '}
                  <strong className="font-mono-tabular text-emerald-700 dark:text-emerald-400">
                    ≥ {FAC04_COURSE_TEMPLATE_SPEC.rubricMax.minPassTotal}/100
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 5: BOOKMARKS, PERSONAL NOTES & CONTINUE STUDY                   */}
      {/* =================================================================== */}
      {activeTab === 'study' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Bookmarks List */}
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>{t('درس‌های نشانک‌گذاری‌شده', 'Bookmarked Lessons')}</span>
                </h3>
                <span className="font-mono-tabular text-xs text-slate-500">
                  {bookmarks.length}
                </span>
              </div>

              {bookmarks.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] p-4 text-xs text-slate-500 dark:text-slate-400 space-y-2">
                  <p>
                    {t(
                      'هنوز درسی را نشانک نکرده‌اید. درون هر درس با دکمه «نشانک درس» می‌توانید آن را برای مرور سریع اینجا ذخیره کنید.',
                      'No bookmarked lessons yet. Open any lesson and click Bookmark to pin it here.'
                    )}
                  </p>
                  {starterLesson && (
                    <button
 type="button"
 onClick={() => onOpenLesson('f4_intro')}
 className="inline-flex items-center gap-1.5 text-[#173B59] dark:text-[#64B5FF] font-semibold hover:underline cursor-pointer"
 >
                      <span>{uiLang === 'fa' ? 'باز کردن درس CE-401' : 'Open CE-401 Lesson'}</span>
                      {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  {bookmarks.map((lid) => {
                    const l = lessonsMap[lid];
                    if (!l) return null;
                    return (
                      <div
                        key={lid}
                        className="rounded-lg border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3 flex items-center justify-between gap-2"
                      >
                        <button
 type="button"
 onClick={() => onOpenLesson(lid)}
 className="text-start flex-1 min-w-0 cursor-pointer group"
 >
                          <div className="font-mono-tabular text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF]">
                            {l.code}
                          </div>
                          <div className="text-xs font-semibold text-slate-900 dark:text-white truncate group-hover:text-teal-700 dark:group-hover:text-teal-300">
                            {langMode === 'en' ? l.titleEn : l.titleFa}
                          </div>
                        </button>
                        <button
 type="button"
 onClick={() => setBookmarks(toggleFac04Bookmark(lid))}
 title={uiLang === 'fa' ? 'حذف نشانک' : 'Remove bookmark'}
 className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
 >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Study Notes List */}
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>{t('یادداشت‌های مطالعه من', 'My Lesson Study Notes')}</span>
                </h3>
                <span className="font-mono-tabular text-xs text-slate-500">
                  {Object.keys(notes).length}
                </span>
              </div>

              {Object.keys(notes).length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] p-4 text-xs text-slate-500 dark:text-slate-400">
                  {t(
                    'درون هر درسنامه می‌توانید نکات مهم امتحانی یا پروژه‌ای را در باکس «یادداشت شخصی» بنویسید تا در مرورگر ذخیره بماند.',
                    'Add personal exam or design reminders inside any lesson to keep them saved in your browser.'
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {Object.entries(notes).map(([lid, content]) => {
                    const l = lessonsMap[lid];
                    const isEditing = editingNoteId === lid;
                    return (
                      <div
                        key={lid}
                        className="rounded-lg border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <button
 type="button"
 onClick={() => onOpenLesson(lid)}
 className="text-xs font-bold text-[#173B59] dark:text-[#64B5FF] hover:underline cursor-pointer text-start truncate"
 >
                            {l ? `${l.code} · ${langMode === 'en' ? l.titleEn : l.titleFa}` : lid}
                          </button>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {!isEditing && (
                              <button
 type="button"
 onClick={() => {
 setEditingNoteId(lid);
 setEditingNoteDraft(content);
 }}
 className="text-[11px] font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline cursor-pointer"
 >
                                {uiLang === 'fa' ? 'ویرایش' : 'Edit'}
                              </button>
                            )}
                            <button
 type="button"
 onClick={() => setNotes(deleteFac04Note(lid))}
 className="p-1 rounded text-slate-400 hover:text-rose-600 cursor-pointer"
 title={uiLang === 'fa' ? 'حذف یادداشت' : 'Delete note'}
 >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {isEditing ? (
                          <div className="space-y-2">
                            <textarea
                              rows={3}
                              value={editingNoteDraft}
                              onChange={(e) => setEditingNoteDraft(e.target.value)}
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] p-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
                            />
                            <div className="flex items-center gap-2">
                              <button
 type="button"
 onClick={() => handleSaveInlineNote(lid)}
 className="px-2.5 py-1 rounded text-[11px] font-semibold bg-teal-700 text-white cursor-pointer"
 >
                                {uiLang === 'fa' ? 'ذخیره' : 'Save'}
                              </button>
                              <button
 type="button"
 onClick={() => setEditingNoteId(null)}
 className="px-2.5 py-1 rounded text-[11px] font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
 >
                                {uiLang === 'fa' ? 'انصراف' : 'Cancel'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                            {content}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </UniversityHubShell>
  );
};
