import { SoilLabLauncher } from '../soil-lab/SoilLabLauncher';
import { balanceBilingualQuiz } from '../../lib/learning/quiz_options';
import React, { useEffect, useMemo, useState } from 'react';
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
import type { GeotechModeId } from '../../lib/civil_calculators/geotech_calculator';
import {
  FAC03_BIBLIOGRAPHY,
  FAC03_CORE_ORIENTATION,
  FAC03_COURSE_TEMPLATE_SPEC,
  FAC03_GLOSSARY,
  FAC03_GLOSSARY_CATEGORY_LABELS,
  FAC03_LAST_SCIENTIFIC_REVIEW,
  FAC03_PREREQ_REFRESHERS,
  FAC03_ROADMAP_15,
  type GeotechGlossaryCategory,
} from '../../data/faculties/fac03/fac03_core_curriculum';

// Options shuffled + correct positions balanced (authored keys cluster in slot 1/2).
const READINESS_QUIZ = balanceBilingualQuiz(FAC03_CORE_ORIENTATION.readinessQuestions);
import {
  readLastStudiedLesson,
  readLessonBookmarks,
  readLessonNotes,
  saveLessonNote,
  STUDY_PROGRESS_EVENT,
  toggleLessonBookmark,
} from '../../lib/learning/study_progress';

type GeotechHubTabId = 'orientation' | 'roadmap' | 'glossary' | 'library' | 'study';

interface GeotechCoreHubProps {
  langMode: LangMode;
  onOpenLesson: (lessonId: string) => void;
  onOpenCalculatorMode: (mode: GeotechModeId) => void;
  lessonsMap: Record<string, StandardUniversityLesson>;
}

export const GeotechCoreHub: React.FC<GeotechCoreHubProps> = ({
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

  const [activeTab, setActiveTab] = useState<GeotechHubTabId>('orientation');

  // Interactive readiness quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizChecked, setQuizChecked] = useState<boolean>(false);

  // 15-chapter roadmap filter
  const [roadmapFilter, setRoadmapFilter] = useState<
    'all' | 'upgraded_flagship' | 'existing_core' | 'planned_stage'
  >('all');

  // Glossary search & category filter
  const [glossaryQuery, setGlossaryQuery] = useState<string>('');
  const [glossaryCategory, setGlossaryCategory] = useState<'all' | GeotechGlossaryCategory>('all');

  // Bibliography filter
  const [libTypeFilter, setLibTypeFilter] = useState<
    'all' | 'Textbook' | 'Design Code / Manual' | 'Official Agency Portal' | 'Open Courseware'
  >('all');
  const [libAccessFilter, setLibAccessFilter] = useState<'all' | 'free'>('all');

  // Bookmarks, personal notes & last studied lesson in fac03
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [lastLessonId, setLastLessonId] = useState<string | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteDraft, setEditingNoteDraft] = useState<string>('');

  useEffect(() => {
    const hydrate = () => {
      const allBm = readLessonBookmarks();
      setBookmarks(allBm.filter((id) => id.startsWith('f3_')));

      const allNotes = readLessonNotes();
      const fac03Notes: Record<string, string> = {};
      for (const [k, v] of Object.entries(allNotes)) {
        if (k.startsWith('f3_')) fac03Notes[k] = v;
      }
      setNotes(fac03Notes);

      const last = readLastStudiedLesson();
      if (last && last.facultyId === 'fac03') {
        setLastLessonId(last.lessonId);
      } else if (typeof window !== 'undefined') {
        const leg = window.localStorage.getItem('daneshkade_fac03_last_lesson');
        setLastLessonId(leg && leg.trim() ? leg : null);
      }
    };
    hydrate();
    if (typeof window !== 'undefined') {
      window.addEventListener(STUDY_PROGRESS_EVENT, hydrate);
      window.addEventListener('fac03-study-updated', hydrate);
      return () => {
        window.removeEventListener(STUDY_PROGRESS_EVENT, hydrate);
        window.removeEventListener('fac03-study-updated', hydrate);
      };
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
    const isUpgraded = (s: string) => s.startsWith('stage') && s.endsWith('_active');
    if (roadmapFilter === 'all') return FAC03_ROADMAP_15;
    if (roadmapFilter === 'upgraded_flagship') {
      return FAC03_ROADMAP_15.filter((m) => isUpgraded(m.status));
    }
    if (roadmapFilter === 'existing_core') {
      return FAC03_ROADMAP_15.filter(
        (m) => m.status === 'existing_core' || isUpgraded(m.status)
      );
    }
    return FAC03_ROADMAP_15.filter((m) => m.status === 'planned_stage');
  }, [roadmapFilter]);

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    return FAC03_GLOSSARY.filter((item) => {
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
    return FAC03_BIBLIOGRAPHY.filter((entry) => {
      if (libTypeFilter !== 'all' && entry.sourceType !== libTypeFilter) return false;
      if (libAccessFilter === 'free' && entry.accessType !== 'Official Free / Open Access') {
        return false;
      }
      return true;
    });
  }, [libTypeFilter, libAccessFilter]);

  const lastLessonObj = lastLessonId ? lessonsMap[lastLessonId] : undefined;
  const starterLesson = lessonsMap.f3_phase;

  const tabs: { id: GeotechHubTabId; fa: string; en: string; icon: React.ReactNode }[] = [
    {
      id: 'orientation',
      fa: 'مقدمه دانشکده و آمادگی از صفر',
      en: 'Zero-Prereq Intro & Readiness',
      icon: <GraduationCap className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'roadmap',
      fa: 'نقشه راه ۱۵ فصل مکانیک خاک و پی',
      en: '15-Chapter Geotech Map',
      icon: <MapIcon className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'glossary',
      fa: `واژه‌نامه پایه (${FAC03_GLOSSARY.length})`,
      en: `Core Glossary (${FAC03_GLOSSARY.length})`,
      icon: <BookOpen className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'library',
      fa: `کتابخانه، مبحث ۷ و الگو (${FAC03_BIBLIOGRAPHY.length})`,
      en: `Library & Codes (${FAC03_BIBLIOGRAPHY.length})`,
      icon: <Library className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'study',
      fa: `نشانک‌ها و یادداشت‌ها (${bookmarks.length + Object.keys(notes).length})`,
      en: `Bookmarks & Notes (${bookmarks.length + Object.keys(notes).length})`,
      icon: <BookMarked className="w-4 h-4 shrink-0" />,
    },
  ];

  const handleToggleBookmark = (lessonId: string) => {
    const next = toggleLessonBookmark(lessonId);
    setBookmarks(next.filter((id) => id.startsWith('f3_')));
  };

  const handleSaveInlineNote = (id: string) => {
    const next = saveLessonNote(id, editingNoteDraft);
    const fac03Notes: Record<string, string> = {};
    for (const [k, v] of Object.entries(next)) {
      if (k.startsWith('f3_')) fac03Notes[k] = v;
    }
    setNotes(fac03Notes);
    setEditingNoteId(null);
    setEditingNoteDraft('');
  };

  const handleDeleteInlineNote = (id: string) => {
    const next = saveLessonNote(id, '');
    const fac03Notes: Record<string, string> = {};
    for (const [k, v] of Object.entries(next)) {
      if (k.startsWith('f3_')) fac03Notes[k] = v;
    }
    setNotes(fac03Notes);
  };

  return (
    <UniversityHubShell
      id="fac03-core-hub"
      dir={isRtl ? 'rtl' : 'ltr'}
      ariaLabel={t('هسته آموزشی دانشکده مکانیک خاک و مهندسی پی', 'Geotechnical & Foundation Engineering Core')}
    >
      {/* Clean Typographic Academic Header & Continue Study CTA */}
      <UniversityHubHeader
        code="GT-300"
        kickerLabel={uiLang === 'fa' ? 'چارچوب جامع دانشکده مکانیک خاک و پی' : 'Geotechnical & Foundation Hub'}
        reviewDate={FAC03_LAST_SCIENTIFIC_REVIEW}
        reviewLabel={uiLang === 'fa' ? 'بازبینی علمی' : 'Reviewed'}
        metaSummary={
          uiLang === 'fa'
            ? `${FAC03_ROADMAP_15.length} فصل · ${FAC03_GLOSSARY.length} واژه · ${FAC03_BIBLIOGRAPHY.length} مرجع رسمی`
            : `${FAC03_ROADMAP_15.length} Chapters · ${FAC03_GLOSSARY.length} Terms · ${FAC03_BIBLIOGRAPHY.length} Sources`
        }
        title={t(
          'هسته آموزشی دانشکده مکانیک خاک و مهندسی پی (از صفر تا طراحی ژئوتکنیکی)',
          'Geotechnical & Foundation Engineering Core (Zero-Prerequisite to Design)'
        )}
        description={t(
          'پیش از ورود به روابط سه‌فازی و طراحی شالوده، نقشه راه ۱۵ فصل این دانشکده، مرور فیزیک و ریاضی پایه، آزمونک آمادگی، واژه‌نامه دوزبانه و مراجع مبحث هفتم را اینجا ببینید.',
          'Review the 15-chapter geotechnical roadmap, high-school physics/math bridge, readiness quiz, 36-term glossary, and verified bibliography before starting.'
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
 onClick={() => onOpenLesson('f3_phase')}
 className="bg-[#173B59] hover:bg-[#1F4E75] text-white font-bold"
 >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {uiLang === 'fa' ? 'شروع فصل ۱ (GT-301)' : 'Start Ch. 1 (GT-301)'}
                </span>
                {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
              </UniversityGlassButton>
            ) : null}

            <SoilLabLauncher uiLang={uiLang} onOpenLesson={onOpenLesson} />
            <UniversityGlassButton
 size="md"
 material="tinted"
 onClick={() => onOpenCalculatorMode('phase_uscs')}
 className="bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0284C7] dark:hover:bg-[#0369A1]"
 >
              <Calculator className="w-3.5 h-3.5 text-white" />
              <span>{uiLang === 'fa' ? 'محاسبات مکانیک خاک' : 'Geotech calculations'}</span>
            </UniversityGlassButton>
          </>
        }
      />

      {/* Single-Line Scrollable Functional Tabs */}
      <UniversityTabBar
        tabs={tabs.map((tab) => ({
          id: tab.id,
          label: uiLang === 'fa' ? tab.fa : tab.en,
          icon: tab.icon,
        }))}
        activeId={activeTab}
        onChange={setActiveTab}
        ariaLabel={uiLang === 'fa' ? 'بخش‌های دانشکده مکانیک خاک' : 'Geotechnical Sections'}
        isRtl={isRtl}
        idPrefix="fac03-tab"
      />

      {/* =================================================================== */}
      {/* TAB 1: ZERO-PREREQUISITE ORIENTATION, REFRESHERS & READINESS QUIZ   */}
      {/* =================================================================== */}
      {activeTab === 'orientation' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <article className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-[#64B5FF]">
                {t('۱. مکانیک خاک چیست و چرا به وجود آمد؟', '1. What Is Soil Mechanics & Why Did It Evolve?')}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText
                  text={
                    langMode === 'en'
                      ? FAC03_CORE_ORIENTATION.whatAndWhyEn
                      : FAC03_CORE_ORIENTATION.whatAndWhyFa
                  }
                />
              </p>
            </article>

            <article className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-[#64B5FF]">
                {t('۲. مهندس ژئوتکنیک در پروژه چه می‌کند؟', '2. What Does a Geotech Engineer Do?')}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText
                  text={
                    langMode === 'en'
                      ? FAC03_CORE_ORIENTATION.whatEngineerDoesEn
                      : FAC03_CORE_ORIENTATION.whatEngineerDoesFa
                  }
                />
              </p>
            </article>

            <article className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-[#64B5FF]">
                {t('۳. چه مسئله انسانی و شهری را حل می‌کند؟', '3. What Human Problems Does It Solve?')}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText
                  text={
                    langMode === 'en'
                      ? FAC03_CORE_ORIENTATION.humanProblemSolvedEn
                      : FAC03_CORE_ORIENTATION.humanProblemSolvedFa
                  }
                />
              </p>
            </article>
          </div>

          {/* 4 & 5: Real Applications + Everyday Examples */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-2.5">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                <span>{t('۴. کاربردهای کلیدی در پروژه‌های واقعی', '4. Real Engineering Applications')}</span>
              </h3>
              <ul className="list-disc ps-5 space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {(langMode === 'en'
                  ? FAC03_CORE_ORIENTATION.realProjectAppsEn
                  : FAC03_CORE_ORIENTATION.realProjectAppsFa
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
                <span>{t('۵. درک فیزیکی با مثال‌های ملموس روزمره', '5. Everyday Physical Analogies')}</span>
              </h3>
              <ul className="list-disc ps-5 space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {(langMode === 'en'
                  ? FAC03_CORE_ORIENTATION.everydayExamplesEn
                  : FAC03_CORE_ORIENTATION.everydayExamplesFa
                ).map((item, idx) => (
                  <li key={idx}>
                    <RichMathText text={item} />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 6: Four Foundational Concepts */}
          <div className="space-y-2.5">
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              {t('۶. چهار اصطلاح بنیادین پیش از شروع فصل اول', '6. Four Core Concepts Before Chapter 1')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {FAC03_CORE_ORIENTATION.foundationalTerms.map((term, i) => (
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

          {/* 7-10: Civil Connections, Tools & 12-Stage Roadmap Summary */}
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
                      ? FAC03_CORE_ORIENTATION.civilBranchesConnectionEn
                      : FAC03_CORE_ORIENTATION.civilBranchesConnectionFa
                  }
                />
              </p>
              <ul className="list-disc ps-4 space-y-1 text-[11px] text-slate-600 dark:text-slate-300 pt-1">
                {(langMode === 'en'
                  ? FAC03_CORE_ORIENTATION.mathPhysicsPrereqsEn
                  : FAC03_CORE_ORIENTATION.mathPhysicsPrereqsFa
                ).map((item, idx) => (
                  <li key={idx}>
                    <RichMathText text={item} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-4 space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Wrench className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                <span>{t('۹. تجهیزات، آزمایشگاه و نرم‌افزارها', '9. Lab, Field & Software Stack')}</span>
              </h3>
              <ul className="list-disc ps-4 space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {(langMode === 'en'
                  ? FAC03_CORE_ORIENTATION.toolsAndSoftwareEn
                  : FAC03_CORE_ORIENTATION.toolsAndSoftwareFa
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
                <span>{t('۱۰. مسیر یادگیری گام‌به‌گام ۱۵ فصل', '10. Step-by-Step 15-Chapter Path')}</span>
              </h3>
              <ul className="list-disc ps-4 space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {(langMode === 'en'
                  ? FAC03_CORE_ORIENTATION.lessonRoadmapEn
                  : FAC03_CORE_ORIENTATION.lessonRoadmapFa
                ).map((step, idx) => (
                  <li key={idx}>
                    <RichMathText text={step} />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Self-Contained High-School Math & Physics Refreshers */}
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
              {FAC03_PREREQ_REFRESHERS.map((mod) => (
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
                      '11. Interactive Geotech Readiness Self-Check (5 Questions)'
                    )}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t(
                    'پیش از ورود به روابط فازی و طراحی پی، وزن مخصوص، تنش مؤثر، فشار آب، اصطکاک و مساحت پی را محک بزنید.',
                    'Test unit weight, effective stress, hydrostatics, soil friction, and footing area sizing.'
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
      {/* TAB 2: 15-CHAPTER GEOTECHNICAL CURRICULUM ROADMAP                    */}
      {/* =================================================================== */}
      {activeTab === 'roadmap' && (() => {
        const isUpgradedStatus = (s: string) => s.startsWith('stage') && s.endsWith('_active');
        const upgradedCount = FAC03_ROADMAP_15.filter((m) => isUpgradedStatus(m.status)).length;
        const activeCoreCount = FAC03_ROADMAP_15.filter(
          (m) => m.status === 'existing_core' || isUpgradedStatus(m.status)
        ).length;
        const plannedCount = FAC03_ROADMAP_15.filter((m) => m.status === 'planned_stage').length;
        return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {plannedCount === 0
                ? t(
                    `ساختار کامل ${FAC03_ROADMAP_15.length} فصل دانشکده مکانیک خاک و پی (۱۰۰٪ تکمیل‌شده: تمام ${upgradedCount} فصل ارتقایافته به استاندارد جامع ۷بخشی).`,
                    `Complete ${FAC03_ROADMAP_15.length}-chapter Faculty 3 curriculum (100% complete: all ${upgradedCount} chapters upgraded to full 7-block standard).`
                  )
                : t(
                    `ساختار ${FAC03_ROADMAP_15.length} فصل جامع زیرمجموعه دانشکده مکانیک خاک و پی (${activeCoreCount} فصل فعال شامل ${upgradedCount} فصل ارتقایافته ۷بخشی و ${plannedCount} فصل تکمیلی مراحل آتی).`,
                    `Complete ${FAC03_ROADMAP_15.length}-chapter geotechnical roadmap within Faculty 3: ${activeCoreCount} active chapters (${upgradedCount} upgraded to 7-block standard) plus ${plannedCount} planned chapters.`
                  )}
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', fa: `همه (${FAC03_ROADMAP_15.length} فصل)`, en: `All (${FAC03_ROADMAP_15.length})` },
                  {
                    id: 'upgraded_flagship',
                    fa: `ارتقایافته ۷بخشی (${upgradedCount})`,
                    en: `Upgraded 7-Block (${upgradedCount})`,
                  },
                  { id: 'existing_core', fa: `دروس پایه فعال (${activeCoreCount})`, en: `Active Core (${activeCoreCount})` },
                  ...(plannedCount > 0
                    ? [{ id: 'planned_stage', fa: `فصل‌های آتی (${plannedCount})`, en: `Planned (${plannedCount})` }]
                    : []),
                ] as {
                  id: 'all' | 'upgraded_flagship' | 'existing_core' | 'planned_stage';
                  fa: string;
                  en: string;
                }[]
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
              const isFlagship = mod.status.startsWith('stage') && mod.status.endsWith('_active');
              const statusLabel = isFlagship
                ? uiLang === 'fa'
                  ? `استاندارد کامل ۷بخشی (فاز ${mod.stageTarget})`
                  : `Full 7-Block Standard (Stage ${mod.stageTarget})`
                : mod.status === 'existing_core'
                ? uiLang === 'fa'
                  ? `درس پایه موجود · ارتقا فاز ${mod.stageTarget}`
                  : `Existing Core · Stage ${mod.stageTarget} Upgrade`
                : uiLang === 'fa'
                ? `فصل جدید · برنامه فاز ${mod.stageTarget}`
                : `New Chapter · Stage ${mod.stageTarget}`;

              const topics = (langMode === 'en' ? mod.keyTopicsEn : mod.keyTopicsFa).join(' · ');
              const prereqs = (langMode === 'en' ? mod.prereqsEn : mod.prereqsFa).join(' · ');
              const outcomes = (langMode === 'en' ? mod.outcomesEn : mod.outcomesFa).join(' · ');

              return (
                <article
                  key={mod.order}
                  className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${getBalancedMd2Xl3Span(idx, filteredRoadmap.length)} ${
                    isFlagship
                      ? 'border-teal-300 dark:border-teal-800 bg-teal-50/30 dark:bg-teal-950/15'
                      : mod.status === 'existing_core'
                      ? 'border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722]'
                      : 'border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/40 dark:bg-[#0B1722]'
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
                        <RichMathText text={prereqs} />
                      </div>
                      <div>
                        <strong className="text-slate-800 dark:text-slate-200">
                          {uiLang === 'fa' ? 'سرفصل‌ها: ' : 'Topics: '}
                        </strong>
                        <RichMathText text={topics} />
                      </div>
                      <div>
                        <strong className="text-slate-800 dark:text-slate-200">
                          {uiLang === 'fa' ? 'خروجی: ' : 'Outcomes: '}
                        </strong>
                        <RichMathText text={outcomes} />
                      </div>
                    </div>
                  </div>

                  {(mod.linkedLessonIds.length > 0 || mod.linkedCalcMode) && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#647783]/22 dark:border-[#243B4E]">
                      {mod.linkedLessonIds.map((lid) => {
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
                          <span>{uiLang === 'fa' ? 'آزمایشگاه ۱۹' : 'Lab 19'}</span>
                        </button>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
        );
      })()}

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
                    ? 'جستجو در ۳۶ اصطلاح، نماد یا تعریف (مثلاً USCS، تنش مؤثر، OCR، SPT، روانگرایی)...'
                    : 'Search 36 terms, symbols, or definitions (e.g., USCS, OCR, SPT, Consolidation)...'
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
                {uiLang === 'fa' ? `همه (${FAC03_GLOSSARY.length})` : `All (${FAC03_GLOSSARY.length})`}
              </button>
              {(Object.keys(FAC03_GLOSSARY_CATEGORY_LABELS) as GeotechGlossaryCategory[]).map(
                (cat) => (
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
                      ? FAC03_GLOSSARY_CATEGORY_LABELS[cat].fa
                      : FAC03_GLOSSARY_CATEGORY_LABELS[cat].en}
                  </button>
                )
              )}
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
                const catLabel = FAC03_GLOSSARY_CATEGORY_LABELS[item.category];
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
                        <RichMathText text={langMode === 'en' ? item.termEn : item.termFa} />
                      </h4>
                      {langMode !== 'en' && (
                        <div dir="ltr" className="text-[11px] font-medium text-[#173B59] dark:text-[#64B5FF]">
                          <RichMathText text={item.termEn} />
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
      {/* TAB 4: VERIFIED BIBLIOGRAPHY, CODES & 7-BLOCK COURSE ARCHITECTURE   */}
      {/* =================================================================== */}
      {activeTab === 'library' && (
        <div className="space-y-5">
          {/* Code separation & accuracy notice */}
          <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-1.5">
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              {t(
                'تفکیک شفاف استانداردهای ملی و بین‌المللی در دانشکده مکانیک خاک و پی',
                'Transparent Separation of Iranian National Codes & International Geotech Standards'
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {t(
                'در تمام فصل‌های این دانشکده، ضوابط ملی ایران (مبحث هفتم مقررات ملی ساختمان ویرایش ۱۴۰۰ و استاندارد ۲۸۰۰)، دستورالعمل‌های آمریکا (FHWA GEC / ASTM / ASD-LRFD) و استاندارد اروپا (Eurocode 7 EN 1997) به‌صورت صریح تفکیک شده و بدون اختلاط عددی ارائه می‌شوند.',
                'All chapters keep Iranian national standards (Mabhath 7, 4th Ed. & Std. 2800), US FHWA GEC / ASTM procedures, and Eurocode 7 (EN 1997) explicitly attributed and separated.'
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
                    <RichMathText text={langMode === 'en' ? entry.topicsEn : entry.topicsFa} />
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
                GT-300 Pass ≥ 85/100
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700 dark:text-slate-300">
              <ul className="list-disc ps-4 space-y-1 leading-relaxed">
                {(langMode === 'en'
                  ? FAC03_COURSE_TEMPLATE_SPEC.mandatorySectionsEn
                  : FAC03_COURSE_TEMPLATE_SPEC.mandatorySectionsFa
                ).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] p-3.5 grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  {uiLang === 'fa' ? 'عمق و دقت علمی:' : 'Scientific Depth:'}{' '}
                  <strong className="font-mono-tabular text-teal-700 dark:text-teal-300">
                    {FAC03_COURSE_TEMPLATE_SPEC.rubricMax.depth25}
                  </strong>
                </div>
                <div>
                  {uiLang === 'fa' ? 'آموزش از صفر:' : 'Zero-to-Hero:'}{' '}
                  <strong className="font-mono-tabular text-teal-700 dark:text-teal-300">
                    {FAC03_COURSE_TEMPLATE_SPEC.rubricMax.fromZero20}
                  </strong>
                </div>
                <div>
                  {uiLang === 'fa' ? '۳ مثال حل‌شده:' : '3 Worked Examples:'}{' '}
                  <strong className="font-mono-tabular text-teal-700 dark:text-teal-300">
                    {FAC03_COURSE_TEMPLATE_SPEC.rubricMax.examples15}
                  </strong>
                </div>
                <div>
                  {uiLang === 'fa' ? 'کاربرد و پروژه:' : 'Practical/Case:'}{' '}
                  <strong className="font-mono-tabular text-teal-700 dark:text-teal-300">
                    {FAC03_COURSE_TEMPLATE_SPEC.rubricMax.practical15}
                  </strong>
                </div>
                <div>
                  {uiLang === 'fa' ? 'مراجع معتبر:' : 'Verified Refs:'}{' '}
                  <strong className="font-mono-tabular text-teal-700 dark:text-teal-300">
                    {FAC03_COURSE_TEMPLATE_SPEC.rubricMax.refs10}
                  </strong>
                </div>
                <div>
                  {uiLang === 'fa' ? 'تمرین و آزمون:' : '4-Tier Practice:'}{' '}
                  <strong className="font-mono-tabular text-teal-700 dark:text-teal-300">
                    {FAC03_COURSE_TEMPLATE_SPEC.rubricMax.practice10}
                  </strong>
                </div>
                <div>
                  {uiLang === 'fa' ? 'تجربه و جستجو:' : 'UI & Searchability:'}{' '}
                  <strong className="font-mono-tabular text-teal-700 dark:text-teal-300">
                    {FAC03_COURSE_TEMPLATE_SPEC.rubricMax.ux5}
                  </strong>
                </div>
                <div>
                  {uiLang === 'fa' ? 'حداقل قبولی:' : 'Pass Threshold:'}{' '}
                  <strong className="font-mono-tabular text-emerald-700 dark:text-emerald-400">
                    ≥ {FAC03_COURSE_TEMPLATE_SPEC.rubricMax.minPassTotal}/100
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
                  <span>{t('درس‌های نشانک‌گذاری‌شده', 'Bookmarked Geotech Lessons')}</span>
                </h3>
                <span className="font-mono-tabular text-xs text-slate-500">
                  {bookmarks.length}
                </span>
              </div>

              {bookmarks.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] p-4 text-xs text-slate-500 dark:text-slate-400 space-y-2">
                  <p>
                    {t(
                      'هنوز درسی از مکانیک خاک را نشانک نکرده‌اید. درون هر درس با دکمه «نشانک درس» می‌توانید آن را برای مرور سریع اینجا ذخیره کنید.',
                      'No geotechnical lessons bookmarked yet. Open any lesson and click Bookmark to pin it here.'
                    )}
                  </p>
                  {starterLesson && (
                    <button
 type="button"
 onClick={() => onOpenLesson('f3_phase')}
 className="inline-flex items-center gap-1.5 text-[#173B59] dark:text-[#64B5FF] font-semibold hover:underline cursor-pointer"
 >
                      <span>{uiLang === 'fa' ? 'باز کردن فصل ۱ (GT-301)' : 'Open GT-301 Lesson'}</span>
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
 onClick={() => handleToggleBookmark(lid)}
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
                  <span>{t('یادداشت‌های مطالعه من', 'My Geotech Study Notes')}</span>
                </h3>
                <span className="font-mono-tabular text-xs text-slate-500">
                  {Object.keys(notes).length}
                </span>
              </div>

              {Object.keys(notes).length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] p-4 text-xs text-slate-500 dark:text-slate-400">
                  {t(
                    'درون هر درسنامه می‌توانید نکات مهم آزمایشگاهی، امتحانی یا پروژه را در باکس «یادداشت شخصی» بنویسید تا در مرورگر ذخیره بماند.',
                    'Add personal exam, lab, or design reminders inside any lesson to keep them saved in your browser.'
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
 onClick={() => handleDeleteInlineNote(lid)}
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
