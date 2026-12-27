import React, { useEffect, useMemo, useState } from 'react';
import { balanceBilingualQuiz } from '../../lib/learning/quiz_options';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  Bookmark,
  Calculator,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileText,
  FlaskConical,
  GraduationCap,
  Layers,
  Library,
  Lightbulb,
  Map as MapIcon,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trash2,
  Wrench,
  XCircle,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';
import {
  getBalancedTwoColSpan,
  UniversityHubHeader,
  UniversityHubShell,
  UniversityTabBar,
} from '../ui/UniversityUiPrimitives';
import { UniversityGlassButton } from '../university-glass';
import type { StandardUniversityLesson } from '../../data/university_lessons_types';
import type { FacultyAssetTarget } from '../../data/university_faculties';
import type { StructuralLabModeId } from '../../lib/structural/structural_analysis_calculator';
import {
  FAC02_BIBLIOGRAPHY,
  FAC02_CORE_ORIENTATION,
  FAC02_COURSE_ASSESSMENT_SPEC,
  FAC02_CURRICULUM_MODULES,
  FAC02_LAST_SCIENTIFIC_REVIEW,
  FAC02_PREREQ_REFRESHERS,
  FAC02_STANDARDS_FAMILIES,
  FAC02_VIRTUAL_LABS_PLAN,
} from '../../data/faculties/fac02/fac02_core_curriculum';

// Options shuffled + correct positions balanced (authored keys cluster in slot 1/2).
const READINESS_QUIZ = balanceBilingualQuiz(FAC02_CORE_ORIENTATION.readinessQuestions);
import {
  readLastStudiedLesson,
  readLessonBookmarks,
  readLessonNotes,
  saveLessonNote,
  STUDY_PROGRESS_EVENT,
  toggleLessonBookmark,
} from '../../lib/learning/study_progress';

type StructuralHubTabId = 'orientation' | 'roadmap' | 'labs' | 'library' | 'study';

interface StructuralCoreHubProps {
  langMode: LangMode;
  lessonsMap: Record<string, StandardUniversityLesson>;
  onOpenLesson: (lessonId: string) => void;
  onOpenCalculatorMode: (
    calcId: 'frame_2d' | 'structural_lab' | 'beam_reactions' | 'seismic_lab' | 'special_structures_lab',
    structuralMode?: StructuralLabModeId
  ) => void;
  onNavigateAsset?: (target: FacultyAssetTarget) => void;
}

const REMEDIAL_ASSET_TARGETS: Record<string, FacultyAssetTarget> = {
  f1_calc_statics: { kind: 'calculator', calcId: 'statics_lab', staticsMode: 'resultant' },
  f1_ch03: { kind: 'chapter', chapterId: 'ch03' },
  f1_ch10: { kind: 'chapter', chapterId: 'ch10' },
};

export const StructuralCoreHub: React.FC<StructuralCoreHubProps> = ({
  langMode,
  lessonsMap,
  onOpenLesson,
  onOpenCalculatorMode,
  onNavigateAsset,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [activeTab, setActiveTab] = useState<StructuralHubTabId>('orientation');

  // Interactive readiness quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizChecked, setQuizChecked] = useState<boolean>(false);

  // Expanded remedial card state
  const [activeRefresherId, setActiveRefresherId] = useState<string>(FAC02_PREREQ_REFRESHERS[0].id);

  // Roadmap filter (Foundation vs Advanced — every filter populated)
  const [roadmapFilter, setRoadmapFilter] = useState<'all' | 'foundation' | 'advanced'>('all');

  // Labs filter (Core 1–11 vs Advanced 12–22 — every filter populated)
  const [labFilter, setLabFilter] = useState<'all' | 'core_1_11' | 'adv_12_22'>('all');

  // Library filters
  const [libTypeFilter, setLibTypeFilter] = useState<
    'all' | 'Textbook' | 'Official Agency Portal' | 'Open Courseware'
  >('all');
  const [libAccessFilter, setLibAccessFilter] = useState<'all' | 'free'>('all');

  // Bookmarks, notes & last studied lesson in fac02
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [lastLessonId, setLastLessonId] = useState<string | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteDraft, setEditingNoteDraft] = useState<string>('');

  useEffect(() => {
    const hydrate = () => {
      const allBm = readLessonBookmarks();
      setBookmarks(allBm.filter((id) => id.startsWith('f2_')));

      const allNotes = readLessonNotes();
      const fac02Notes: Record<string, string> = {};
      for (const [k, v] of Object.entries(allNotes)) {
        if (k.startsWith('f2_')) fac02Notes[k] = v;
      }
      setNotes(fac02Notes);

      const last = readLastStudiedLesson();
      if (last && last.facultyId === 'fac02') {
        setLastLessonId(last.lessonId);
      } else {
        setLastLessonId(null);
      }
    };

    hydrate();
    if (typeof window !== 'undefined') {
      window.addEventListener(STUDY_PROGRESS_EVENT, hydrate);
      return () => {
        window.removeEventListener(STUDY_PROGRESS_EVENT, hydrate);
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
    if (roadmapFilter === 'all') return FAC02_CURRICULUM_MODULES;
    if (roadmapFilter === 'foundation') {
      return FAC02_CURRICULUM_MODULES.filter((m) => m.order <= 8);
    }
    return FAC02_CURRICULUM_MODULES.filter((m) => m.order >= 9);
  }, [roadmapFilter]);

  const filteredLabs = useMemo(() => {
    if (labFilter === 'all') return FAC02_VIRTUAL_LABS_PLAN;
    if (labFilter === 'core_1_11') {
      return FAC02_VIRTUAL_LABS_PLAN.filter((l) => l.labNum <= 11);
    }
    return FAC02_VIRTUAL_LABS_PLAN.filter((l) => l.labNum >= 12);
  }, [labFilter]);

  const filteredLibrary = useMemo(() => {
    return FAC02_BIBLIOGRAPHY.filter((entry) => {
      if (libTypeFilter !== 'all' && entry.sourceType !== libTypeFilter) return false;
      if (libAccessFilter === 'free' && entry.accessType !== 'Official Free / Open Access') {
        return false;
      }
      return true;
    });
  }, [libTypeFilter, libAccessFilter]);

  const lastLessonObj = lastLessonId ? lessonsMap[lastLessonId] : undefined;
  const starterLesson = lessonsMap.f2_intro_foundations || lessonsMap.f2_det_indet;

  const tabs: { id: StructuralHubTabId; fa: string; en: string; icon: React.ReactNode }[] = [
    {
      id: 'orientation',
      fa: 'شروع از صفر و پیش‌نیازها',
      en: 'Zero-Prereq Intro & Bridge',
      icon: <GraduationCap className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'roadmap',
      fa: `نقشه راه ۱۵ بخشی (${FAC02_CURRICULUM_MODULES.length})`,
      en: `15-Unit Roadmap (${FAC02_CURRICULUM_MODULES.length})`,
      icon: <MapIcon className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'labs',
      fa: `آزمایشگاه‌ها و ارزیابی (${FAC02_VIRTUAL_LABS_PLAN.length})`,
      en: `Labs & Assessment (${FAC02_VIRTUAL_LABS_PLAN.length})`,
      icon: <FlaskConical className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'library',
      fa: `کتابخانه و آیین‌نامه‌ها (${FAC02_BIBLIOGRAPHY.length})`,
      en: `Library & Codes (${FAC02_BIBLIOGRAPHY.length})`,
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
    setBookmarks(next.filter((id) => id.startsWith('f2_')));
  };

  const handleSaveInlineNote = (id: string) => {
    const next = saveLessonNote(id, editingNoteDraft);
    const fac02Notes: Record<string, string> = {};
    for (const [k, v] of Object.entries(next)) {
      if (k.startsWith('f2_')) fac02Notes[k] = v;
    }
    setNotes(fac02Notes);
    setEditingNoteId(null);
    setEditingNoteDraft('');
  };

  const handleDeleteInlineNote = (id: string) => {
    const next = saveLessonNote(id, '');
    const fac02Notes: Record<string, string> = {};
    for (const [k, v] of Object.entries(next)) {
      if (k.startsWith('f2_')) fac02Notes[k] = v;
    }
    setNotes(fac02Notes);
  };

  const READY_REMEDIAL_MAP: Record<string, { id: string; num: string }> = {
    f2_ready_1: { id: 'pre_vectors_fbd', num: 'P1' },
    f2_ready_2: { id: 'pre_mech_materials', num: 'P2' },
    f2_ready_3: { id: 'pre_vectors_fbd', num: 'P1' },
  };

  const jumpToRefresher = (refId: string) => {
    setActiveRefresherId(refId);
    if (typeof document !== 'undefined') {
      document.getElementById('fac02-remedial-station')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const activeRefresher =
    FAC02_PREREQ_REFRESHERS.find((r) => r.id === activeRefresherId) || FAC02_PREREQ_REFRESHERS[0];

  return (
    <UniversityHubShell
      id="fac02-core-hub"
      dir={isRtl ? 'rtl' : 'ltr'}
      ariaLabel={t('هسته آموزشی دانشکده تحلیل سازه', 'Structural Analysis Academic Core')}
    >
      {/* Clean Typographic Academic Header & Quick Launchers */}
      <UniversityHubHeader
        code="CE-200"
        kickerLabel={uiLang === 'fa' ? 'چارچوب جامع دانشکده تحلیل سازه' : 'Structural Analysis Hub'}
        reviewDate={FAC02_LAST_SCIENTIFIC_REVIEW}
        reviewLabel={uiLang === 'fa' ? 'بازبینی علمی' : 'Reviewed'}
        metaSummary={
          uiLang === 'fa'
            ? '۱۵ بخش (۱۷۱ سرفصل) · ۲۲ آزمایشگاه · ۱۶ منبع'
            : '15 Units (171 Topics) · 22 Labs · 16 Sources'
        }
        title={t(
          'هسته آموزشی دانشکده تحلیل سازه (از استاتیک پایه تا دینامیک و اجزای محدود)',
          'Structural Analysis Academic Core (Zero-Prerequisite to Dynamics & FEM)'
        )}
        description={t(
          'از مبانی مسیر انتقال بار و مرور جبرانی ریاضی و استاتیک شروع کنید، نقشه راه کامل ۱۷۱ سرفصل را ببینید و نتایج حل دستی را با حل‌گر ماتریسی قاب و تیر مقایسه کنید.',
          'Start with load-path intuition and math/statics refreshers, track the 171-topic curriculum map, and verify hand solutions against matrix and classical solvers.'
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
                    ? `ادامه مطالعه: ${lastLessonObj.code}`
                    : `Continue: ${lastLessonObj.code}`}
                </span>
                {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
              </UniversityGlassButton>
            ) : starterLesson ? (
              <UniversityGlassButton
 size="md"
 material="tinted"
 onClick={() => onOpenLesson(starterLesson.subtopicId)}
 className="bg-[#173B59] hover:bg-[#1F4E75] text-white font-bold"
 >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {uiLang === 'fa'
                    ? `شروع از صفر (${starterLesson.code})`
                    : `Start from Zero (${starterLesson.code})`}
                </span>
                {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
              </UniversityGlassButton>
            ) : null}

            <UniversityGlassButton
 size="md"
 material="tinted"
 onClick={() => onOpenCalculatorMode('frame_2d')}
 className="bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0284C7] dark:hover:bg-[#0369A1]"
 >
              <Calculator className="w-3.5 h-3.5 text-white" />
              <span>{uiLang === 'fa' ? 'تحلیلگر قاب و خرپا' : '2D Frame FEM'}</span>
            </UniversityGlassButton>

            <UniversityGlassButton
 size="md"
 material="clear"
 tint={0.35}
 onClick={() => onOpenCalculatorMode('structural_lab', 'slope_deflection')}
 >
              <FlaskConical className="w-3.5 h-3.5 text-[#173B59] dark:text-[#64B5FF]" />
              <span>{uiLang === 'fa' ? 'آزمایشگاه کلاسیک سازه' : 'Classical Structural Lab'}</span>
            </UniversityGlassButton>
          </>
        }
      />

      {/* Single-Line Functional Navigation Tabs */}
      <UniversityTabBar
        tabs={tabs.map((tab) => ({
          id: tab.id,
          label: uiLang === 'fa' ? tab.fa : tab.en,
          icon: tab.icon,
        }))}
        activeId={activeTab}
        onChange={setActiveTab}
        ariaLabel={uiLang === 'fa' ? 'بخش‌های دانشکده تحلیل سازه' : 'Structural Analysis Sections'}
        isRtl={isRtl}
        idPrefix="fac02-tab"
      />

      {/* =================================================================== */}
      {/* TAB 1: ZERO-PREREQ INTRO, REMEDIAL REFRESHERS & READINESS CHECK     */}
      {/* =================================================================== */}
      {activeTab === 'orientation' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <article className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-[#64B5FF]">
                {t('۱. تحلیل سازه چیست و چرا به وجود آمد؟', '1. What Is Structural Analysis?')}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText
                  text={
                    langMode === 'en'
                      ? FAC02_CORE_ORIENTATION.whatAndWhyEn
                      : FAC02_CORE_ORIENTATION.whatAndWhyFa
                  }
                />
              </p>
            </article>

            <article className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-[#64B5FF]">
                {t('۲. مهندس تحلیل‌گر در پروژه چه می‌کند؟', '2. What Does the Analyst Do?')}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText
                  text={
                    langMode === 'en'
                      ? FAC02_CORE_ORIENTATION.whatEngineerDoesEn
                      : FAC02_CORE_ORIENTATION.whatEngineerDoesFa
                  }
                />
              </p>
            </article>

            <article className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-[#64B5FF]">
                {t('۳. تفاوت تحلیل با طراحی و استاتیک', '3. Analysis vs. Design & Statics')}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText
                  text={
                    langMode === 'en'
                      ? FAC02_CORE_ORIENTATION.humanProblemSolvedEn
                      : FAC02_CORE_ORIENTATION.humanProblemSolvedFa
                  }
                />
              </p>
            </article>
          </div>

          {/* 4 & 5: Real Applications + Everyday Intuition */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-2.5">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                <span>{t('۴. کاربرد در پل‌ها، ساختمان‌ها و سوله‌ها', '4. Real Structural Engineering Applications')}</span>
              </h3>
              <ul className="list-disc ps-5 space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {(langMode === 'en'
                  ? FAC02_CORE_ORIENTATION.realProjectAppsEn
                  : FAC02_CORE_ORIENTATION.realProjectAppsFa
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
                <span>{t('۵. درک شهودی قبل از فرمول‌ها', '5. Everyday Physical Intuition')}</span>
              </h3>
              <ul className="list-disc ps-5 space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {(langMode === 'en'
                  ? FAC02_CORE_ORIENTATION.everydayExamplesEn
                  : FAC02_CORE_ORIENTATION.everydayExamplesFa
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
              {t('۶. چهار مفهوم پایه و واژه‌سازی اولیه', '6. Four Foundational Concepts')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {FAC02_CORE_ORIENTATION.foundationalTerms.map((term, i) => (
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

          {/* 7-10: Cross-Discipline Links & Roadmap Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-4 space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                <span>{t('۷. پیوند تحلیل سازه با استاتیک، مقاومت مصالح، زلزله و طراحی', '7. Connection Across Civil Disciplines')}</span>
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText
                  text={
                    langMode === 'en'
                      ? FAC02_CORE_ORIENTATION.civilBranchesConnectionEn
                      : FAC02_CORE_ORIENTATION.civilBranchesConnectionFa
                  }
                />
              </p>
              <ul className="list-disc ps-4 space-y-1 text-[11px] text-slate-600 dark:text-slate-300 pt-1">
                {(langMode === 'en'
                  ? FAC02_CORE_ORIENTATION.mathPhysicsPrereqsEn
                  : FAC02_CORE_ORIENTATION.mathPhysicsPrereqsFa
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
                <span>{t('۸. ابزارها و نقشه ۴ مرحله‌ای یادگیری', '8. Tools & 4-Stage Learning Path')}</span>
              </h3>
              <ul className="list-disc ps-4 space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {(langMode === 'en'
                  ? FAC02_CORE_ORIENTATION.lessonRoadmapEn
                  : FAC02_CORE_ORIENTATION.lessonRoadmapFa
                ).map((step, idx) => (
                  <li key={idx}>
                    <RichMathText text={step} />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interactive Remedial Prerequisite Bridge (P1..P4) */}
          <div id="fac02-remedial-station" className="min-w-0 overflow-x-clip rounded-2xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5 min-w-0">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {t('۹. ایستگاه جبرانی پیش‌نیازها (مرور سریع ریاضی و مکانیک دبیرستان)', '9. Remedial Prerequisite Station (High-School Math & Mechanics)')}
                </h3>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t(
                    'اگر هر مفهومی برایتان ناآشناست، بدون نگرانی کارت جبرانی مربوطه را اینجا مرور کنید.',
                    'Unfamiliar with a concept? Select a quick remedial refresher card below.'
                  )}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FAC02_PREREQ_REFRESHERS.map((ref) => {
                const isSelected = ref.id === activeRefresher.id;
                const cleanTitle =
                  uiLang === 'fa'
                    ? ref.titleFa.replace(/^مرور جبرانی [\d۰-۹]+:\s*/, '')
                    : ref.titleEn.replace(/^Remedial \d+:\s*/, '');
                return (
                  <button
 key={ref.id}
 type="button"
 onClick={() => setActiveRefresherId(ref.id)}
 className={`w-full min-w-0 flex items-start gap-2 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer text-start whitespace-normal leading-snug ${
 isSelected
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-teal-500'
 }`}
 >
                    <span className="font-mono-tabular shrink-0 opacity-90">{ref.num}</span>
                    <span className="min-w-0 break-words">
                      <RichMathText text={cleanTitle} />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="min-w-0 rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  <RichMathText text={langMode === 'en' ? activeRefresher.titleEn : activeRefresher.titleFa} />
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {langMode === 'en' ? activeRefresher.highSchoolSourceEn : activeRefresher.highSchoolSourceFa}
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <RichMathText text={langMode === 'en' ? activeRefresher.whyNeededEn : activeRefresher.whyNeededFa} />
              </p>

              <ul className="list-disc ps-5 space-y-1 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {(langMode === 'en' ? activeRefresher.conceptsEn : activeRefresher.conceptsFa).map((c, idx) => (
                  <li key={idx}>
                    <RichMathText text={c} />
                  </li>
                ))}
              </ul>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                <div className="min-w-0 rounded-lg border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50 dark:bg-[#0B1722] p-3 space-y-1.5">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {t('رابطه کلیدی', 'Key Formula')}
                  </div>
                  <TextbookMath expr={activeRefresher.keyFormulaLatex} displayMode size="sm" />
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    <RichMathText text={langMode === 'en' ? activeRefresher.formulaMeaningEn : activeRefresher.formulaMeaningFa} />
                  </p>
                </div>

                <div className="rounded-lg border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50 dark:bg-[#0B1722] p-3 space-y-1.5">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {t('مثال عددی سریع', 'Quick Numerical Check')}
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    <RichMathText text={langMode === 'en' ? activeRefresher.miniExampleEn : activeRefresher.miniExampleFa} />
                  </p>
                  <TextbookMath expr={activeRefresher.miniExampleLatex} displayMode size="sm" />
                </div>
              </div>

              {activeRefresher.relatedFac01Asset && onNavigateAsset && REMEDIAL_ASSET_TARGETS[activeRefresher.relatedFac01Asset] && (
                <div className="pt-1 flex justify-end">
                  <button
 type="button"
 onClick={() => onNavigateAsset(REMEDIAL_ASSET_TARGETS[activeRefresher.relatedFac01Asset!])}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-teal-200 dark:border-teal-800 bg-teal-50/60 dark:bg-teal-950/25 text-[#173B59] dark:text-[#64B5FF] hover:border-teal-500 transition-colors cursor-pointer"
 >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{t('مرور عمیق‌تر در دانشکده ۱ (استاتیک و مقاومت)', 'Open Deep Refresher in Faculty 1')}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Interactive 3-Question Readiness Diagnostic */}
          <div className="rounded-2xl border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                {t('۱۰. آزمونک تشخیص آمادگی پیش از شروع فصل اول', '10. Pre-Course Readiness Self-Check')}
              </h3>
              <div className="flex items-center gap-2">
                {quizChecked && (
                  <span className="font-mono-tabular text-xs font-bold text-teal-700 dark:text-teal-300">
                    {quizScore}/{READINESS_QUIZ.length}
                  </span>
                )}
                <button
 type="button"
 onClick={() => setQuizChecked(true)}
 className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#1F4E75] text-white transition-colors cursor-pointer whitespace-nowrap"
 >
                  {uiLang === 'fa' ? 'بررسی پاسخ‌ها' : 'Check Answers'}
                </button>
                <button
 type="button"
 onClick={() => {
 setQuizAnswers({});
 setQuizChecked(false);
 }}
 className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-teal-500 cursor-pointer whitespace-nowrap"
 >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{uiLang === 'fa' ? 'پاک‌کردن' : 'Reset'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {READINESS_QUIZ.map((q, qIdx) => {
                const chosen = quizAnswers[q.id];
                const isCorrect = chosen === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-3.5 space-y-2.5"
                  >
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      <span className="font-mono-tabular me-1.5 text-[#173B59] dark:text-[#64B5FF]">
                        {qIdx + 1}.
                      </span>
                      <RichMathText text={langMode === 'en' ? q.qEn : q.qFa} />
                    </div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {(langMode === 'en' ? q.optionsEn : q.optionsFa).map((opt, optIdx) => {
                        const selected = chosen === optIdx;
                        const showState = quizChecked && selected;
                        return (
                          <button
 key={optIdx}
 type="button"
 onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
 className={`text-start px-3 py-2 rounded-lg text-xs border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
 showState
 ? isCorrect
 ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500 text-emerald-900 dark:text-emerald-200'
 : 'bg-rose-50 dark:bg-rose-950/30 border-rose-500 text-rose-900 dark:text-rose-200'
 : selected
 ? 'bg-teal-50 dark:bg-teal-950/30 border-teal-600 text-teal-900 dark:text-teal-200'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-teal-400'
 }`}
 >
                            <span><RichMathText text={opt} /></span>
                            {showState && (
                              isCorrect ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              ) : (
                                <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                              )
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {quizChecked && (
                      <div className="text-[11px] text-slate-700 dark:text-slate-300 bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] rounded-lg p-2.5 flex flex-wrap items-center justify-between gap-2">
                        <span>
                          <strong className={isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>
                            {isCorrect ? (uiLang === 'fa' ? 'صحیح: ' : 'Correct: ') : (uiLang === 'fa' ? 'راهنمایی جبرانی: ' : 'Review Tip: ')}
                          </strong>
                          <RichMathText text={langMode === 'en' ? q.explanationEn : q.explanationFa} />
                        </span>
                        {!isCorrect && (() => {
                          const rem = READY_REMEDIAL_MAP[q.id] || { id: 'pre_vectors_fbd', num: 'P1' };
                          return (
                            <button
 type="button"
 onClick={() => jumpToRefresher(rem.id)}
 className="text-[#173B59] dark:text-[#64B5FF] font-semibold hover:underline cursor-pointer shrink-0"
 >
                              {uiLang === 'fa' ? `مرور پیش‌نیاز ${rem.num} ↑` : `Open Remedial ${rem.num} ↑`}
                            </button>
                          );
                        })()}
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
      {/* TAB 2: 15-UNIT ROADMAP COVERING ALL 171 PROMPT TOPICS               */}
      {/* =================================================================== */}
      {activeTab === 'roadmap' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-[#0B1722] rounded-xl border border-[#647783]/22 dark:border-[#243B4E]">
              {(
                [
                  { id: 'all', fa: `همه (${FAC02_CURRICULUM_MODULES.length})`, en: `All (${FAC02_CURRICULUM_MODULES.length})` },
                  { id: 'foundation', fa: 'مبانی و کلاسیک (بخش ۱–۸)', en: 'Foundation & Classical (1–8)' },
                  { id: 'advanced', fa: 'ماتریسی، دینامیک، FEM و پروژه (۹–۱۵)', en: 'Matrix, Dynamics, FEM & Capstones (9–15)' },
                ] as const
              ).map((f) => (
                <button
 key={f.id}
 type="button"
 onClick={() => setRoadmapFilter(f.id)}
 className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
 roadmapFilter === f.id
 ? 'bg-white dark:bg-[#122333] text-slate-900 dark:text-white shadow-xs'
 : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
 }`}
 >
                  {uiLang === 'fa' ? f.fa : f.en}
                </button>
              ))}
            </div>

            <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              {uiLang === 'fa' ? 'پوشش سرفصل‌های نقشه جامع: ۱ تا ۱۷۱' : 'Syllabus Coverage: Topics 1–171'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5">
            {filteredRoadmap.map((mod) => {
              const hasLessons = mod.existingLessonIds.length > 0;
              const isExisting = mod.status === 'existing_core';
              return (
                <article
                  key={mod.code}
                  className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                          {String(mod.order).padStart(2, '0')} · {mod.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{langMode === 'en' ? mod.groupLabelEn : mod.groupLabelFa}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {uiLang === 'fa'
                            ? `سرفصل‌های ${mod.coveredTopicNumbers[0]}–${mod.coveredTopicNumbers[mod.coveredTopicNumbers.length - 1]}`
                            : `Topics ${mod.coveredTopicNumbers[0]}–${mod.coveredTopicNumbers[mod.coveredTopicNumbers.length - 1]}`}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        <RichMathText text={langMode === 'en' ? mod.titleEn : mod.titleFa} />
                      </h3>
                    </div>

                    <div className="text-xs font-semibold">
                      {isExisting ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{uiLang === 'fa' ? `فعال کامل (فاز ${mod.targetPhase})` : `Active Complete (Ph.${mod.targetPhase})`}</span>
                        </span>
                      ) : (
                        <span className="text-amber-700 dark:text-amber-400">
                          {uiLang === 'fa' ? `توسعه عمیق فاز ${mod.targetPhase}` : `Deep Build Phase ${mod.targetPhase}`}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700 dark:text-slate-300">
                    <div className="space-y-1">
                      <div className="font-semibold text-slate-900 dark:text-slate-200">
                        {t('اهداف یادگیری قابل سنجش:', 'Measurable Learning Objectives:')}
                      </div>
                      <ul className="list-disc ps-4 space-y-1">
                        {(langMode === 'en' ? mod.learningObjectivesEn : mod.learningObjectivesFa).map((obj, idx) => (
                          <li key={idx}>
                            <RichMathText text={obj} />
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-1.5">
                      <div className="font-semibold text-slate-900 dark:text-slate-200">
                        {t('تصویرسازی و تعامل برنامه‌ریزی‌شده:', 'Visual & Interactive Targets:')}
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                        <RichMathText text={(langMode === 'en' ? mod.visualTargetsEn : mod.visualTargetsFa).join(' · ')} />
                      </p>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                        <RichMathText text={(langMode === 'en' ? mod.interactiveTargetsEn : mod.interactiveTargetsFa).join(' · ')} />
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#647783]/22 dark:border-[#243B4E] text-xs">
                    <div className="text-slate-500 dark:text-slate-400 font-mono-tabular">
                      {mod.prereqModuleCodes.length > 0
                        ? `${uiLang === 'fa' ? 'پیش‌نیاز: ' : 'Prereqs: '}${mod.prereqModuleCodes.join(', ')}`
                        : uiLang === 'fa'
                        ? 'ورود مستقیم از صفر'
                        : 'Zero-prerequisite entry'}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {hasLessons &&
                        mod.existingLessonIds.map((lid) => {
                          const targetLesson = lessonsMap[lid];
                          if (!targetLesson) return null;
                          return (
                            <button
 key={lid}
 type="button"
 onClick={() => onOpenLesson(lid)}
 className="inline-flex items-center gap-1 px-3 py-1 rounded-lg font-semibold bg-[#173B59] hover:bg-[#1F4E75] text-white transition-colors cursor-pointer whitespace-nowrap"
 >
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>{targetLesson.code}</span>
                            </button>
                          );
                        })}

                      {mod.linkedCalcId && (
                        <button
 type="button"
 onClick={() => onOpenCalculatorMode(mod.linkedCalcId!, mod.linkedStructuralMode)}
 className="inline-flex items-center gap-1 px-3 py-1 rounded-lg font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-200 hover:border-teal-500 transition-colors cursor-pointer whitespace-nowrap"
 >
                          <Calculator className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                          <span>{uiLang === 'fa' ? 'ابزار محاسباتی مرتبط' : 'Linked Lab'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: 22 VIRTUAL LABS & 100-POINT ASSESSMENT SPEC                  */}
      {/* =================================================================== */}
      {activeTab === 'labs' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-[#0B1722] rounded-xl border border-[#647783]/22 dark:border-[#243B4E]">
              {(
                [
                  { id: 'all', fa: `همه (${FAC02_VIRTUAL_LABS_PLAN.length})`, en: `All (${FAC02_VIRTUAL_LABS_PLAN.length})` },
                  { id: 'core_1_11', fa: 'مبانی، معین و کلاسیک (۱–۱۱)', en: 'Core & Classical (1–11)' },
                  { id: 'adv_12_22', fa: 'خط تأثیر، کمانش، دینامیک، FEM و پروژه (۱۲–۲۲)', en: 'Advanced, Dynamics, FEM & Capstone (12–22)' },
                ] as const
              ).map((f) => (
                <button
 key={f.id}
 type="button"
 onClick={() => setLabFilter(f.id)}
 className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
 labFilter === f.id
 ? 'bg-white dark:bg-[#122333] text-slate-900 dark:text-white shadow-xs'
 : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
 }`}
 >
                  {uiLang === 'fa' ? f.fa : f.en}
                </button>
              ))}
            </div>

            <span className="text-xs text-amber-700 dark:text-amber-400 inline-flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>
                {uiLang === 'fa'
                  ? 'آزمایشگاه‌های آموزشی جایگزین تحلیل و تأیید مهندس دارای صلاحیت نیستند.'
                  : 'Educational simulators do not replace licensed professional engineering review.'}
              </span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredLabs.map((lab, idx) => {
              const targetLesson = lessonsMap[lab.lessonId];
              return (
                <div
                  key={lab.id}
                  className={`rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-4 flex flex-col justify-between gap-3 ${getBalancedTwoColSpan(idx, filteredLabs.length)}`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono-tabular font-bold text-slate-500 dark:text-slate-400">
                        {uiLang === 'fa' ? `آزمایشگاه ${lab.labNum}` : `Lab ${lab.labNum}`} · Ph.{lab.targetPhase}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{uiLang === 'fa' ? 'فعال کامل' : 'Active Core'}</span>
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {langMode === 'en' ? lab.titleEn : lab.titleFa}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      <strong>{uiLang === 'fa' ? 'ورودی‌ها: ' : 'Inputs: '}</strong>
                      {lab.inputsFa.join('، ')}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      <strong>{uiLang === 'fa' ? 'خروجی و نمایش: ' : 'Outputs & Visual: '}</strong>
                      {lab.outputsFa.join('، ')} — {lab.visualModeFa}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#647783]/22 dark:border-[#243B4E] text-[11px]">
                    <span className="text-slate-500 dark:text-slate-400">
                      {langMode === 'en' ? lab.scientificLimitationEn : lab.scientificLimitationFa}
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      {targetLesson && (
                        <button
 type="button"
 onClick={() => onOpenLesson(lab.lessonId)}
 className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#1F4E75] text-white transition-colors cursor-pointer whitespace-nowrap"
 >
                          <FlaskConical className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {uiLang === 'fa'
                              ? `اجرای آزمایشگاه (${targetLesson.code})`
                              : `Open Lab (${targetLesson.code})`}
                          </span>
                        </button>
                      )}
                      {lab.calcId && (
                        <button
 type="button"
 onClick={() => onOpenCalculatorMode(lab.calcId!, lab.structuralMode)}
 className="inline-flex items-center gap-1 min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-200 hover:border-teal-500 transition-colors cursor-pointer whitespace-nowrap"
 >
                          <Calculator className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                          <span>{uiLang === 'fa' ? 'حل‌گر مستقل' : 'Solver'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 100-Point Assessment Rubric & 22-Block Lesson Standard */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  {t('شاخص ارزیابی کیفیت دانشکده (۱۰۰ امتیاز · حدنصاب ۸۵)', 'Quality Audit Rubric (100 Points · Min 85)')}
                </h3>
                <span className="font-mono-tabular text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
                  ≥ {FAC02_COURSE_ASSESSMENT_SPEC.minimumReleaseThreshold}/100
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#647783]/22 dark:border-[#243B4E] text-slate-500 dark:text-slate-400">
                      <th className="py-1.5 text-start font-semibold">{uiLang === 'fa' ? 'معیار کیفیت' : 'Criterion'}</th>
                      <th className="py-1.5 text-end font-semibold font-mono-tabular">{uiLang === 'fa' ? 'سهم امتیاز' : 'Weight'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {FAC02_COURSE_ASSESSMENT_SPEC.qualityRubric100.map((r) => (
                      <tr key={r.key} className="border-b border-slate-200/70 dark:border-slate-800/70 last:border-b-0">
                        <td className="py-1.5 text-slate-700 dark:text-slate-300">
                          {langMode === 'en' ? r.labelEn : r.labelFa}
                        </td>
                        <td className="py-1.5 text-end font-mono-tabular font-bold text-slate-900 dark:text-white">
                          {r.weight}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-4 space-y-2.5">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                {t('ساختار ۲۲بخشی اجباری هر مبحث در فازهای ۳ تا ۱۲', 'Mandatory 22-Block Lesson Standard (Phases 3–12)')}
              </h3>
              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-slate-700 dark:text-slate-300">
                {FAC02_COURSE_ASSESSMENT_SPEC.lessonStructure22Fa.map((step, i) => (
                  <li key={i} className="leading-snug">
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: VERIFIED BIBLIOGRAPHY & STANDARDS BOUNDARIES                 */}
      {/* =================================================================== */}
      {activeTab === 'library' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-[#0B1722] rounded-xl border border-[#647783]/22 dark:border-[#243B4E]">
              {(
                [
                  { id: 'all', label: uiLang === 'fa' ? 'همه منابع' : 'All Sources' },
                  { id: 'Textbook', label: uiLang === 'fa' ? 'کتاب‌های مرجع' : 'Textbooks' },
                  { id: 'Open Courseware', label: uiLang === 'fa' ? 'دوره‌های آزاد' : 'Open Courseware' },
                  { id: 'Official Agency Portal', label: uiLang === 'fa' ? 'سازمان‌ها و مستندات' : 'Official Portals' },
                ] as const
              ).map((f) => (
                <button
 key={f.id}
 type="button"
 onClick={() => setLibTypeFilter(f.id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
 libTypeFilter === f.id
 ? 'bg-white dark:bg-[#122333] text-slate-900 dark:text-white shadow-xs'
 : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
 }`}
 >
                  {f.label}
                </button>
              ))}
            </div>

            <button
 type="button"
 onClick={() => setLibAccessFilter((prev) => (prev === 'all' ? 'free' : 'all'))}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
 libAccessFilter === 'free'
 ? 'bg-emerald-700 border-emerald-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-500'
 }`}
 >
              {uiLang === 'fa' ? 'فقط دسترسی آزاد / رایگان' : 'Free / Open Access Only'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredLibrary.map((bib, idx) => (
              <div
                key={bib.id}
                className={`rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-2 ${getBalancedTwoColSpan(idx, filteredLibrary.length)}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{bib.sourceType} · {bib.level}</span>
                  <span
                    className={
                      bib.accessType === 'Official Free / Open Access'
                        ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }
                  >
                    {bib.accessType}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{bib.title}</h3>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  {bib.authorsOrOrg} — {bib.publisher}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'نسخه/سال: ' : 'Edition/Year: '}{bib.edition} ({bib.year}) · {bib.isbnOrDoi}
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {langMode === 'en' ? bib.topicsEn : bib.topicsFa}
                </p>

                <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="font-mono-tabular">
                    {uiLang === 'fa' ? `ثبت: ${bib.verifiedDate}` : `Logged: ${bib.verifiedDate}`}
                  </span>
                  <a
                    href={bib.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline"
                  >
                    <span>{uiLang === 'fa' ? 'پورتال رسمی ناشر/مرجع' : 'Official Portal'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Code Families & Boundary Notice */}
          <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 sm:p-5 space-y-3">
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              {t('خانواده‌های استاندارد و مرز آموزش تحلیل با طراحی حرفه‌ای', 'Design Code Families & Analysis-vs-Design Boundaries')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {FAC02_STANDARDS_FAMILIES.map((std, idx) => (
                <div
                  key={std.id}
                  className={`rounded-lg border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3 space-y-1 ${getBalancedTwoColSpan(idx, FAC02_STANDARDS_FAMILIES.length)}`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-900 dark:text-white">
                    <span>{std.codeFamily}</span>
                    <span className="font-normal text-[11px] text-slate-500 dark:text-slate-400">
                      {langMode === 'en' ? std.jurisdictionEn : std.jurisdictionFa}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    <RichMathText text={langMode === 'en' ? std.scopeEn : std.scopeFa} />
                  </p>
                  <p className="text-[11px] text-amber-700 dark:text-amber-400">
                    {langMode === 'en' ? std.verificationNoteEn : std.verificationNoteFa}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 5: BOOKMARKS & STUDY NOTES                                      */}
      {/* =================================================================== */}
      {activeTab === 'study' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Bookmarks */}
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-3">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>{t('دروس نشان‌شده تحلیل سازه', 'Bookmarked Structural Lessons')}</span>
              </h3>
              {bookmarks.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t('هنوز درسی نشان نشده است. در صفحه هر درس می‌توانید دکمه «نشانک» را بزنید.', 'No lessons bookmarked yet. Use the Save button inside any lesson.')}
                </p>
              ) : (
                <div className="space-y-2">
                  {bookmarks.map((bmId) => {
                    const lsn = lessonsMap[bmId];
                    if (!lsn) return null;
                    return (
                      <div
                        key={bmId}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333] px-3 py-2 text-xs"
                      >
                        <button
 type="button"
 onClick={() => onOpenLesson(bmId)}
 className="font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline text-start cursor-pointer"
 >
                          <span className="font-mono-tabular me-1.5">{lsn.code}</span>
                          <span>{langMode === 'en' ? lsn.titleEn : lsn.titleFa}</span>
                        </button>
                        <button
 type="button"
 onClick={() => handleToggleBookmark(bmId)}
 aria-label={uiLang === 'fa' ? 'حذف نشانک' : 'Remove bookmark'}
 className="text-slate-400 hover:text-rose-600 cursor-pointer p-1"
 >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Study Notes */}
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-3">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>{t('یادداشت‌های شخصی دروس', 'Personal Lesson Notes')}</span>
              </h3>
              {Object.keys(notes).length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t('یادداشتی ثبت نشده است. یادداشت‌های هر درس در مرورگر شما ذخیره می‌شوند.', 'No study notes saved yet. Notes persist locally in your browser.')}
                </p>
              ) : (
                <div className="space-y-2">
                  {Object.entries(notes).map(([lid, noteText]) => {
                    const lsn = lessonsMap[lid];
                    const isEditing = editingNoteId === lid;
                    return (
                      <div
                        key={lid}
                        className="rounded-lg border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <button
 type="button"
 onClick={() => onOpenLesson(lid)}
 className="font-bold text-[#173B59] dark:text-[#64B5FF] hover:underline cursor-pointer"
 >
                            {lsn ? `${lsn.code}: ${langMode === 'en' ? lsn.titleEn : lsn.titleFa}` : lid}
                          </button>
                          <div className="flex items-center gap-2">
                            <button
 type="button"
 onClick={() => {
 setEditingNoteId(lid);
 setEditingNoteDraft(noteText);
 }}
 className="text-slate-500 hover:text-teal-600 cursor-pointer"
 >
                              {uiLang === 'fa' ? 'ویرایش' : 'Edit'}
                            </button>
                            <button
 type="button"
 onClick={() => handleDeleteInlineNote(lid)}
 className="text-slate-400 hover:text-rose-600 cursor-pointer"
 >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {isEditing ? (
                          <div className="space-y-2">
                            <textarea
                              value={editingNoteDraft}
                              onChange={(e) => setEditingNoteDraft(e.target.value)}
                              rows={3}
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] p-2 text-xs text-slate-800 dark:text-slate-200"
                            />
                            <div className="flex items-center gap-2">
                              <button
 type="button"
 onClick={() => handleSaveInlineNote(lid)}
 className="px-2.5 py-1 rounded-md bg-teal-700 text-white font-semibold cursor-pointer"
 >
                                {uiLang === 'fa' ? 'ذخیره' : 'Save'}
                              </button>
                              <button
 type="button"
 onClick={() => setEditingNoteId(null)}
 className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
 >
                                {uiLang === 'fa' ? 'انصراف' : 'Cancel'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                            {noteText}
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
