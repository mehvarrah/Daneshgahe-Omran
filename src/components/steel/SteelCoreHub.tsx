import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { balanceBilingualQuiz } from '../../lib/learning/quiz_options';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  Bookmark,
  Box,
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
  Search,
  ShieldAlert,
  Sparkles,
  Table2,
  Trash2,
  Wrench,
  XCircle,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';
import {
  getBalancedLgTwoColSpan,
  getBalancedMd2Lg3Span,
  getBalancedTwoColSpan,
  UniversityHubHeader,
  UniversityHubShell,
  UniversityTabBar,
} from '../ui/UniversityUiPrimitives';
import { UniversityGlassButton } from '../university-glass';
import type { StandardUniversityLesson } from '../../data/university_lessons_types';
import type { FacultyAssetTarget } from '../../data/university_faculties';
import type { SteelModeId } from '../../lib/steel/steel_calculator';
import {
  FAC06_BIBLIOGRAPHY,
  FAC06_CORE_ORIENTATION,
  FAC06_COURSE_ASSESSMENT_SPEC,
  FAC06_CURRICULUM_MODULES,
  FAC06_GLOSSARY,
  FAC06_LAST_SCIENTIFIC_REVIEW,
  FAC06_PREREQ_REFRESHERS,
  FAC06_STANDARDS_FAMILIES,
  FAC06_VIRTUAL_LABS_PLAN,
  type Fac06GlossaryTerm,
} from '../../data/faculties/fac06/fac06_core_curriculum';

// Options shuffled + correct positions balanced (authored keys cluster in slot 1/2).
const READINESS_QUIZ = balanceBilingualQuiz(FAC06_CORE_ORIENTATION.readinessQuestions);
import {
  readCompletedLessonIds,
  readLastStudiedLesson,
  readLessonBookmarks,
  readLessonNotes,
  saveLessonNote,
  STUDY_PROGRESS_EVENT,
  toggleLessonBookmark,
  toggleLessonCompleted,
} from '../../lib/learning/study_progress';

import { prefersReducedMotion } from '../../platform/webgl/motion_preferences';

const SteelConnections3DLab = lazy(() => import('./SteelConnections3DLab'));

type SteelHubTabId =
  | 'orientation'
  | 'roadmap'
  | 'connections_3d'
  | 'labs'
  | 'glossary'
  | 'library'
  | 'study';

const LAB_TO_3D_CONNECTION: Record<string, string> = {
  st_lab_12_bolt_group: 'extended-end-plate',
  st_lab_13_bolt_shear_tension: 'extended-end-plate-4-8',
  st_lab_14_weld_throat: 'direct-welded',
  st_lab_15_beam_col_joint: 'rbs-dogbone',
  st_lab_16_panel_zone: 'doubler-plate',
};

interface SteelCoreHubProps {
  connectionsRequest?: number;
  langMode: LangMode;
  lessonsMap: Record<string, StandardUniversityLesson>;
  onOpenLesson: (lessonId: string) => void;
  onOpenCalculatorMode: (
    calcId: 'steel_lab' | 'frame_2d' | 'column_buckling' | 'axial_stress',
    steelMode?: SteelModeId
  ) => void;
  onNavigateAsset?: (target: FacultyAssetTarget) => void;
}

const REMEDIAL_ASSET_TARGETS: Record<string, FacultyAssetTarget> = {
  f6_frame2d: { kind: 'calculator', calcId: 'frame_2d' },
  f6_calc_axial: { kind: 'calculator', calcId: 'axial_stress' },
  f6_shapes: { kind: 'appendix', tab: 'steel_shapes' },
  f6_calc_buckling: { kind: 'calculator', calcId: 'column_buckling' },
};

const GLOSSARY_CATEGORIES: { id: 'all' | Fac06GlossaryTerm['category']; fa: string; en: string }[] = [
  { id: 'all', fa: 'همه حوزه‌ها', en: 'All' },
  { id: 'materials', fa: 'مصالح', en: 'Materials' },
  { id: 'sections', fa: 'مقاطع', en: 'Sections' },
  { id: 'members', fa: 'اعضا', en: 'Members' },
  { id: 'connections', fa: 'اتصالات', en: 'Connections' },
  { id: 'seismic', fa: 'لرزه‌ای', en: 'Seismic' },
  { id: 'execution', fa: 'اجرا و بازرسی', en: 'Fabrication/QA' },
];

export const SteelCoreHub: React.FC<SteelCoreHubProps> = ({
  connectionsRequest,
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

  const [activeTab, setActiveTab] = useState<SteelHubTabId>('orientation');
  const [selected3DConnId, setSelected3DConnId] = useState<string>('extended-end-plate');

  const open3DConnectionsLab = (connId?: string) => {
    if (connId) setSelected3DConnId(connId);
    setActiveTab('connections_3d');
    if (activeTab === 'connections_3d') focusConnections();
  };

  function focusConnections() {
    const panel = document.getElementById('fac06-connections-3d-panel');
    panel?.focus({ preventScroll: true });
    panel?.scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth', block: 'start' });
  }

  useEffect(() => {
    if (connectionsRequest) open3DConnectionsLab();
  }, [connectionsRequest]);

  useEffect(() => {
    if (activeTab === 'connections_3d') focusConnections();
  }, [activeTab]);

  // Interactive readiness quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizChecked, setQuizChecked] = useState<boolean>(false);

  // Remedial bridge state
  const [activeRefresherId, setActiveRefresherId] = useState<string>(FAC06_PREREQ_REFRESHERS[0].id);

  // Roadmap filters
  const [roadmapStage, setRoadmapStage] = useState<'all' | 'stage1_2' | 'stage3' | 'stage4'>('all');
  const [roadmapQuery, setRoadmapQuery] = useState<string>('');

  // Labs filter
  const [labFilter, setLabFilter] = useState<'all' | 'active_now' | 'planned'>('all');

  // Glossary filters
  const [glossaryQuery, setGlossaryQuery] = useState<string>('');
  const [glossaryCategory, setGlossaryCategory] = useState<'all' | Fac06GlossaryTerm['category']>('all');

  // Library filters
  const [libTypeFilter, setLibTypeFilter] = useState<
    'all' | 'Textbook' | 'Design Code / Manual' | 'Official Agency Portal'
  >('all');
  const [libAccessFilter, setLibAccessFilter] = useState<'all' | 'free'>('all');

  // Study persistence (unified study_progress.ts filtered to f6_*)
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [completed, setCompleted] = useState<string[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [lastLessonId, setLastLessonId] = useState<string | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteDraft, setEditingNoteDraft] = useState<string>('');

  useEffect(() => {
    const hydrate = () => {
      setBookmarks(readLessonBookmarks().filter((id) => id.startsWith('f6_')));
      setCompleted(readCompletedLessonIds().filter((id) => id.startsWith('f6_')));
      const allNotes = readLessonNotes();
      const fac06Notes: Record<string, string> = {};
      for (const [k, v] of Object.entries(allNotes)) {
        if (k.startsWith('f6_')) fac06Notes[k] = v;
      }
      setNotes(fac06Notes);
      const last = readLastStudiedLesson();
      setLastLessonId(last && last.facultyId === 'fac06' ? last.lessonId : null);
    };
    hydrate();
    if (typeof window !== 'undefined') {
      window.addEventListener(STUDY_PROGRESS_EVENT, hydrate);
      return () => window.removeEventListener(STUDY_PROGRESS_EVENT, hydrate);
    }
    return undefined;
  }, []);

  const fac06Lessons = useMemo(
    () =>
      Object.values(lessonsMap)
        .filter((l) => l.facultyId === 'fac06')
        .sort((a, b) => a.code.localeCompare(b.code)),
    [lessonsMap]
  );

  const quizScore = useMemo(() => {
    let correct = 0;
    for (const q of READINESS_QUIZ) {
      if (quizAnswers[q.id] === q.correctIndex) correct += 1;
    }
    return correct;
  }, [quizAnswers]);

  const filteredModules = useMemo(() => {
    const q = roadmapQuery.trim().toLowerCase();
    return FAC06_CURRICULUM_MODULES.filter((mod) => {
      if (roadmapStage === 'stage1_2' && mod.order > 8) return false;
      if (roadmapStage === 'stage3' && (mod.order < 9 || mod.order > 13)) return false;
      if (roadmapStage === 'stage4' && mod.order < 14) return false;
      if (!q) return true;
      return (
        mod.code.toLowerCase().includes(q) ||
        mod.titleFa.toLowerCase().includes(q) ||
        mod.titleEn.toLowerCase().includes(q) ||
        mod.groupLabelFa.toLowerCase().includes(q) ||
        mod.groupLabelEn.toLowerCase().includes(q)
      );
    });
  }, [roadmapStage, roadmapQuery]);

  const filteredLabs = useMemo(() => {
    if (labFilter === 'active_now') {
      return FAC06_VIRTUAL_LABS_PLAN.filter((l) => l.status !== 'planned');
    }
    if (labFilter === 'planned') {
      return FAC06_VIRTUAL_LABS_PLAN.filter((l) => l.status === 'planned');
    }
    return FAC06_VIRTUAL_LABS_PLAN;
  }, [labFilter]);

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    return FAC06_GLOSSARY.filter((item) => {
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
    return FAC06_BIBLIOGRAPHY.filter((entry) => {
      if (libTypeFilter !== 'all' && entry.sourceType !== libTypeFilter) return false;
      if (libAccessFilter === 'free' && entry.accessType !== 'Official Free / Open Access') {
        return false;
      }
      return true;
    });
  }, [libTypeFilter, libAccessFilter]);

  const lastLessonObj = lastLessonId ? lessonsMap[lastLessonId] : undefined;
  const starterLesson = lessonsMap.f6_intro_fundamentals || lessonsMap.f6_properties;
  const activeRefresher =
    FAC06_PREREQ_REFRESHERS.find((r) => r.id === activeRefresherId) || FAC06_PREREQ_REFRESHERS[0];

  const tabs: { id: SteelHubTabId; fa: string; en: string; icon: React.ReactNode }[] = [
    {
      id: 'orientation',
      fa: 'آشنایی',
      en: 'Readiness',
      icon: <GraduationCap className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'roadmap',
      fa: 'نقشه راه (۲۲۸)',
      en: 'Roadmap (228)',
      icon: <MapIcon className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'connections_3d',
      fa: 'اتصالات ۳بعدی (۱۹)',
      en: '3D Connections (19)',
      icon: <Box className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'labs',
      fa: 'آزمایشگاه (۲۳)',
      en: 'Labs (23)',
      icon: <FlaskConical className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'glossary',
      fa: `واژه‌نامه (${FAC06_GLOSSARY.length})`,
      en: `Glossary (${FAC06_GLOSSARY.length})`,
      icon: <BookOpen className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'library',
      fa: `منابع (${FAC06_BIBLIOGRAPHY.length})`,
      en: `Library (${FAC06_BIBLIOGRAPHY.length})`,
      icon: <Library className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'study',
      fa: `پیشرفت (${bookmarks.length + Object.keys(notes).length})`,
      en: `Progress (${bookmarks.length + Object.keys(notes).length})`,
      icon: <BookMarked className="w-4 h-4 shrink-0" />,
    },
  ];

  const handleToggleBookmark = (lessonId: string) => {
    const next = toggleLessonBookmark(lessonId);
    setBookmarks(next.filter((id) => id.startsWith('f6_')));
  };

  const handleToggleComplete = (lessonId: string) => {
    const next = toggleLessonCompleted(lessonId);
    setCompleted(next.filter((id) => id.startsWith('f6_')));
  };

  const handleSaveInlineNote = (id: string) => {
    const next = saveLessonNote(id, editingNoteDraft);
    const fac06Notes: Record<string, string> = {};
    for (const [k, v] of Object.entries(next)) {
      if (k.startsWith('f6_')) fac06Notes[k] = v;
    }
    setNotes(fac06Notes);
    setEditingNoteId(null);
    setEditingNoteDraft('');
  };

  const handleDeleteInlineNote = (id: string) => {
    const next = saveLessonNote(id, '');
    const fac06Notes: Record<string, string> = {};
    for (const [k, v] of Object.entries(next)) {
      if (k.startsWith('f6_')) fac06Notes[k] = v;
    }
    setNotes(fac06Notes);
  };

  const jumpToRemedial = (refresherId?: string) => {
    setActiveTab('orientation');
    if (refresherId) setActiveRefresherId(refresherId);
    if (typeof document !== 'undefined') {
      setTimeout(() => {
        document.getElementById('fac06-remedial-station')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  return (
    <UniversityHubShell
      id="fac06-core-hub"
      dir={isRtl ? 'rtl' : 'ltr'}
      ariaLabel={t('هسته آموزشی دانشکده مهندسی فولاد', 'Structural Steel Academic Core')}
    >
      {/* Academic Header & Quick Resume / Lab Launch */}
      <UniversityHubHeader
        code="CE-600"
        kickerLabel={uiLang === 'fa' ? 'چارچوب جامع دانشکده مهندسی فولاد' : 'Structural Steel Engineering Hub'}
        reviewDate={FAC06_LAST_SCIENTIFIC_REVIEW}
        reviewLabel={uiLang === 'fa' ? 'بازبینی علمی' : 'Reviewed'}
        metaSummary={
          uiLang === 'fa'
            ? '۱۹ واحد (۲۲۸ سرفصل) · ۲۳ آزمایشگاه · ۱۶ منبع'
            : '19 Units (228 Topics) · 23 Labs · 16 Sources'
        }
        title={t(
          'هسته آموزشی دانشکده مهندسی فولاد (از صفر تا طراحی اعضا، اتصالات، لرزه‌ای و اجرا)',
          'Structural Steel Academic Core (Zero-Prerequisite to Members, Connections, Seismic & Erection)'
        )}
        description={t(
          'از آشنایی با رفتار فولاد و ایستگاه جبرانی استاتیک و مقاطع شروع کنید، نقشه کامل ۲۲۸ سرفصل را دنبال کنید و طراحی LRFD/ASD اعضا و اتصالات را با آزمایشگاه فولاد و جداول مقاطع تمرین نمایید.',
          'Begin with zero-prerequisite steel intuition and remedial refreshers, follow the 228-topic roadmap, and verify member and connection limit states in the Steel Lab.'
        )}
        actions={
          <>
            {lastLessonObj ? (
              <UniversityGlassButton
                cssOnly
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
                cssOnly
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
              cssOnly
              size="md"
              material="tinted"
              onClick={() => open3DConnectionsLab()}
              className="bg-[#0F2C45] hover:bg-[#173B59] text-white border border-sky-400/30 font-bold"
            >
              <Box className="w-3.5 h-3.5 text-sky-300" />
              <span>{uiLang === 'fa' ? 'آزمایشگاه سه‌بعدی اتصالات' : '3D Connections Lab'}</span>
            </UniversityGlassButton>

            <UniversityGlassButton
              cssOnly
              size="md"
              material="tinted"
              onClick={() => onOpenCalculatorMode('steel_lab', 'tension_member')}
              className="bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0284C7] dark:hover:bg-[#0369A1]"
            >
              <Calculator className="w-3.5 h-3.5 text-white" />
              <span>{uiLang === 'fa' ? 'آزمایشگاه مهندسی فولاد' : 'Steel Engineering Lab'}</span>
            </UniversityGlassButton>

            {onNavigateAsset && (
              <UniversityGlassButton
                cssOnly
                size="md"
                material="clear"
                tint={0.35}
                onClick={() => onNavigateAsset({ kind: 'appendix', tab: 'steel_shapes' })}
              >
                <Table2 className="w-3.5 h-3.5 text-[#173B59] dark:text-[#64B5FF]" />
                <span>{uiLang === 'fa' ? 'جدول مقاطع فولادی' : 'Steel Shapes Table'}</span>
              </UniversityGlassButton>
            )}
          </>
        }
      />

      {/* Single-Row Functional Navigation Tabs */}
      <UniversityTabBar
        cssOnly={activeTab === 'connections_3d'}
        tabs={tabs.map((tab) => ({
          id: tab.id,
          label: uiLang === 'fa' ? tab.fa : tab.en,
          icon: tab.icon,
        }))}
        activeId={activeTab}
        onChange={setActiveTab}
        ariaLabel={uiLang === 'fa' ? 'بخش‌های دانشکده فولاد' : 'Steel Faculty Sections'}
        isRtl={isRtl}
        idPrefix="fac06-tab"
      />

      {/* =================================================================== */}
      {/* TAB 1: ZERO-PREREQ ORIENTATION, REMEDIAL BRIDGE & READINESS CHECK   */}
      {/* =================================================================== */}
      {activeTab === 'orientation' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <article className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-[#64B5FF]">
                {t('۱. مهندسی فولاد چیست و چرا مهم است؟', '1. What Is Structural Steel Design?')}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText
                  text={langMode === 'en' ? FAC06_CORE_ORIENTATION.whatAndWhyEn : FAC06_CORE_ORIENTATION.whatAndWhyFa}
                />
              </p>
            </article>

            <article className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-[#64B5FF]">
                {t('۲. چرخه ۷ مرحله‌ای تحلیل تا بازرسی', '2. 7-Stage Analysis-to-Inspection Cycle')}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText
                  text={
                    langMode === 'en'
                      ? FAC06_CORE_ORIENTATION.whatEngineerDoesEn
                      : FAC06_CORE_ORIENTATION.whatEngineerDoesFa
                  }
                />
              </p>
            </article>

            <article className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-amber-800 dark:text-amber-300">
                {t('۳. چه مسئله‌ای را حل می‌کند؟', '3. Real Engineering Problem Solved')}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText
                  text={
                    langMode === 'en'
                      ? FAC06_CORE_ORIENTATION.humanProblemSolvedEn
                      : FAC06_CORE_ORIENTATION.humanProblemSolvedFa
                  }
                />
              </p>
            </article>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 space-y-2.5">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                <span>{t('۴. کاربردهای واقعی در پروژه‌های عمرانی', '4. Real-World Steel Applications')}</span>
              </h3>
              <ul className="list-disc ps-4 space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {(langMode === 'en'
                  ? FAC06_CORE_ORIENTATION.realProjectAppsEn
                  : FAC06_CORE_ORIENTATION.realProjectAppsFa
                ).map((item, idx) => (
                  <li key={idx}>
                    <RichMathText text={item} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 space-y-2.5">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>{t('۵. تشبیه‌های روزمره و ملموس', '5. Intuitive Everyday Analogies')}</span>
              </h3>
              <ul className="list-disc ps-4 space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {(langMode === 'en'
                  ? FAC06_CORE_ORIENTATION.everydayExamplesEn
                  : FAC06_CORE_ORIENTATION.everydayExamplesFa
                ).map((item, idx) => (
                  <li key={idx}>
                    <RichMathText text={item} />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Foundational Terms */}
          <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-3">
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              {t('۶. پنج مفهوم کلیدی که از روز اول باید بشناسید', '6. Five Foundational Concepts From Day One')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
              {FAC06_CORE_ORIENTATION.foundationalTerms.map((term, idx) => (
                <div
                  key={idx}
                  className={`rounded-lg border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3 space-y-1 ${getBalancedMd2Lg3Span(idx, FAC06_CORE_ORIENTATION.foundationalTerms.length)}`}
                >
                  <div className="text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
                    <RichMathText text={langMode === 'en' ? term.termEn : term.termFa} />
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    <RichMathText text={langMode === 'en' ? term.defEn : term.defFa} />
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Connections & 4-Stage Path */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-4 space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                <span>{t('۷. پیوند با سایر دانشکده‌های عمران', '7. Integration Across Civil Faculties')}</span>
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText
                  text={
                    langMode === 'en'
                      ? FAC06_CORE_ORIENTATION.civilBranchesConnectionEn
                      : FAC06_CORE_ORIENTATION.civilBranchesConnectionFa
                  }
                />
              </p>
            </div>

            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-4 space-y-2">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Wrench className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                <span>{t('۸. نقشه ۴ مرحله‌ای یادگیری فولاد', '8. 4-Stage Steel Learning Path')}</span>
              </h3>
              <ul className="list-disc ps-4 space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {(langMode === 'en'
                  ? FAC06_CORE_ORIENTATION.lessonRoadmapEn
                  : FAC06_CORE_ORIENTATION.lessonRoadmapFa
                ).map((step, idx) => (
                  <li key={idx}>
                    <RichMathText text={step} />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interactive Remedial Prerequisite Bridge (P1..P4) — Zero Mobile Overflow */}
          <div
            id="fac06-remedial-station"
            className="min-w-0 overflow-x-clip rounded-2xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 sm:p-5 space-y-4"
          >
            <div className="space-y-0.5 min-w-0">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                {t(
                  '۹. ایستگاه جبرانی پیش‌نیازها (مرور سریع استاتیک، مقاومت مصالح، مقاطع و کمانش)',
                  '9. Remedial Prerequisite Station (Statics, Mechanics, Sections & Buckling Bridge)'
                )}
              </h3>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                {t(
                  'اگر هر پیش‌نیازی برایتان ناآشناست، بدون نگرانی کارت جبرانی مربوطه را اینجا مرور کنید.',
                  'Need a quick refresher on any prerequisite? Select a remedial card below without pressure.'
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FAC06_PREREQ_REFRESHERS.map((ref) => {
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
                    <RichMathText
                      text={langMode === 'en' ? activeRefresher.formulaMeaningEn : activeRefresher.formulaMeaningFa}
                    />
                  </p>
                </div>

                <div className="min-w-0 rounded-lg border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50 dark:bg-[#0B1722] p-3 space-y-1.5">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {t('مثال عددی سریع', 'Quick Numerical Check')}
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    <RichMathText
                      text={langMode === 'en' ? activeRefresher.miniExampleEn : activeRefresher.miniExampleFa}
                    />
                  </p>
                  <TextbookMath expr={activeRefresher.miniExampleLatex} displayMode size="sm" />
                </div>
              </div>

              {activeRefresher.relatedAssetId &&
                onNavigateAsset &&
                REMEDIAL_ASSET_TARGETS[activeRefresher.relatedAssetId] && (
                  <div className="pt-1 flex justify-end">
                    <button
 type="button"
 onClick={() => onNavigateAsset(REMEDIAL_ASSET_TARGETS[activeRefresher.relatedAssetId!])}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/25 text-[#173B59] dark:text-[#64B5FF] hover:border-teal-500 transition-colors cursor-pointer"
 >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{t('باز کردن ابزار مرتبط برای تمرین عمیق‌تر', 'Open Related Tool for Deeper Practice')}</span>
                    </button>
                  </div>
                )}
            </div>
          </div>

          {/* Interactive 5-Question Readiness Diagnostic */}
          <div className="rounded-2xl border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  {t('۱۰. آزمونک تشخیص آمادگی پیش از شروع دانشکده فولاد (۵ پرسش)', '10. Pre-Course Readiness Diagnostic (5 Questions)')}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t(
                    'پاسخ دهید تا نقاط قوت و نیازهای مرور جبرانی شما پیش از فصل اول مشخص شود.',
                    'Check your intuition on steel stiffness, buckling, LTB, analysis vs. design, and code consistency.'
                  )}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {quizChecked && (
                  <span className="font-mono-tabular text-xs font-bold px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                    {quizScore}/{READINESS_QUIZ.length}
                  </span>
                )}
                <button
 type="button"
 onClick={() => setQuizChecked(true)}
 className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#1F4E75] text-white transition-colors cursor-pointer"
 >
                  {t('بررسی پاسخ‌ها', 'Check Answers')}
                </button>
                <button
 type="button"
 onClick={() => {
 setQuizAnswers({});
 setQuizChecked(false);
 }}
 className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-teal-500 cursor-pointer"
 >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('شروع مجدد', 'Reset')}</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {READINESS_QUIZ.map((q, qIdx) => {
                const chosen = quizAnswers[q.id];
                const isRight = quizChecked && chosen === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-3.5 space-y-2.5"
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-white leading-relaxed">
                      <span className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF] me-1.5">
                        {qIdx + 1}.
                      </span>
                      <RichMathText text={langMode === 'en' ? q.qEn : q.qFa} />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(langMode === 'en' ? q.optionsEn : q.optionsFa).map((opt, optIdx) => {
                        const selected = chosen === optIdx;
                        const correctOpt = quizChecked && optIdx === q.correctIndex;
                        const wrongSelected = quizChecked && selected && optIdx !== q.correctIndex;
                        return (
                          <button
 key={optIdx}
 type="button"
 onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
 className={`text-start px-3 py-2 rounded-lg text-xs border transition-colors cursor-pointer leading-snug ${
 correctOpt
 ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold'
 : wrongSelected
 ? 'bg-rose-50 dark:bg-rose-950/35 border-rose-500 text-rose-900 dark:text-rose-200'
 : selected
 ? 'bg-teal-50 dark:bg-teal-950/35 border-teal-600 text-teal-900 dark:text-teal-200 font-semibold'
 : 'bg-white dark:bg-[#122333] border-[#647783]/22 dark:border-[#243B4E] text-slate-700 dark:text-slate-300 hover:border-teal-400'
 }`}
 >
                            <RichMathText text={opt} />
                          </button>
                        );
                      })}
                    </div>
                    {quizChecked && (
                      <div
                        className={`flex items-start gap-2 text-[11px] rounded-lg p-2.5 border leading-relaxed ${
                          isRight
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-900 text-emerald-900 dark:text-emerald-200'
                            : 'bg-amber-50/70 dark:bg-amber-950/25 border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200'
                        }`}
                      >
                        {isRight ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                        ) : (
                          <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                        )}
                        <span>
                          <RichMathText text={langMode === 'en' ? q.explanationEn : q.explanationFa} />
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {quizChecked && quizScore < 4 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/25 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200">
                <span>
                  {t(
                    'پیشنهاد آموزشی: پیش از ورود به طراحی اعضا، کارت‌های ایستگاه جبرانی (P1 تا P4) را در بالا مرور کنید تا پایه‌های استاتیک، مقاطع و کمانش تثبیت شوند.',
                    'Recommended next step: review Remedial Cards P1–P4 above before starting member design.'
                  )}
                </span>
                <button
 type="button"
 onClick={() => jumpToRemedial('f6_pre_mechanics')}
 className="px-3 py-1 rounded-lg bg-[#173B59] hover:bg-[#1F4E75] text-white font-semibold cursor-pointer"
 >
                  {t('رفتن به ایستگاه جبرانی', 'Jump to Remedial Station')}
                </button>
              </div>
            )}
          </div>

          {/* Professional Engineering Boundary Banner */}
          <div className="rounded-xl border border-amber-200 dark:border-amber-900/70 bg-amber-50/60 dark:bg-amber-950/20 p-4 flex items-start gap-2.5 text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
            <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold me-1">
                {t('مرز آموزش با طراحی حرفه‌ای و ایمنی:', 'Educational vs. Professional Design Boundary:')}
              </span>
              {langMode === 'en'
                ? FAC06_COURSE_ASSESSMENT_SPEC.engineeringSafetyBoundaryEn
                : FAC06_COURSE_ASSESSMENT_SPEC.engineeringSafetyBoundaryFa}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: 19-UNIT ROADMAP COVERING ALL 228 TOPICS                      */}
      {/* =================================================================== */}
      {activeTab === 'roadmap' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', fa: 'همه ۱۹ واحد (۲۲۸ سرفصل)', en: 'All 19 Units (228)' },
                  { id: 'stage1_2', fa: 'مبانی، مقاطع و اعضا (ST-01..08)', en: 'Basics & Members (1–8)' },
                  { id: 'stage3', fa: 'اتصالات و لرزه‌ای (ST-09..13)', en: 'Connections & Seismic (9–13)' },
                  { id: 'stage4', fa: 'صنعتی، اجرا، FEM و پروژه (ST-14..19)', en: 'Industrial, QA, FEM & Capstones (14–19)' },
                ] as const
              ).map((f) => (
                <button
 key={f.id}
 type="button"
 onClick={() => setRoadmapStage(f.id)}
 className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
 roadmapStage === f.id
 ? 'bg-[#173B59] border-[#173B59] text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-[#647783]/22 dark:border-[#243B4E] text-slate-700 dark:text-slate-300 hover:border-teal-500'
 }`}
 >
                  {uiLang === 'fa' ? f.fa : f.en}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={roadmapQuery}
                onChange={(e) => setRoadmapQuery(e.target.value)}
                placeholder={t('جست‌وجو در واحدها و سرفصل‌ها...', 'Search units & topics...')}
                className="w-full ps-8 pe-3 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1722] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-teal-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredModules.map((mod, idx) => {
              const firstTopic = mod.coveredTopicNumbers[0];
              const lastTopic = mod.coveredTopicNumbers[mod.coveredTopicNumbers.length - 1];
              const hasActiveLesson = mod.existingLessonIds.length > 0;
              return (
                <article
                  key={mod.code}
                  className={`rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-3 flex flex-col justify-between ${getBalancedLgTwoColSpan(idx, filteredModules.length)}`}
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular font-bold px-2 py-0.5 rounded bg-[#173B59]/10 dark:bg-[#1B466A]/60 text-[#173B59] dark:text-[#64B5FF]">
                          {mod.code}
                        </span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {uiLang === 'fa' ? mod.groupLabelFa : mod.groupLabelEn}
                        </span>
                      </div>
                      <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
                        {uiLang === 'fa'
                          ? `سرفصل ${firstTopic} تا ${lastTopic} (${mod.coveredTopicNumbers.length}) · فاز ${mod.targetPhase}`
                          : `Topics ${firstTopic}–${lastTopic} (${mod.coveredTopicNumbers.length}) · Phase ${mod.targetPhase}`}
                      </span>
                    </div>

                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      <RichMathText text={langMode === 'en' ? mod.titleEn : mod.titleFa} />
                    </h3>

                    <ul className="list-disc ps-4 space-y-1 text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed">
                      {(langMode === 'en' ? mod.learningObjectivesEn : mod.learningObjectivesFa).map((obj, idx) => (
                        <li key={idx}>
                          <RichMathText text={obj} />
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                      <span>
                        {uiLang === 'fa' ? 'پیش‌نیازها: ' : 'Prereqs: '}
                        <span className="font-mono-tabular font-semibold text-slate-700 dark:text-slate-300">
                          {mod.prereqModuleCodes.length > 0 ? mod.prereqModuleCodes.join(', ') : uiLang === 'fa' ? 'شروع از صفر' : 'None'}
                        </span>
                      </span>
                      <span
                        className={`font-semibold ${
                          hasActiveLesson
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {hasActiveLesson
                          ? uiLang === 'fa'
                            ? '● دارای درس فعال (قابل ارتقا در فاز هدف)'
                            : '● Active Core Lesson (Upgrade Scheduled)'
                          : uiLang === 'fa'
                            ? `○ برنامه‌ریزی‌شده برای فاز ${mod.targetPhase}`
                            : `○ Planned for Phase ${mod.targetPhase}`}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#647783]/22 dark:border-[#243B4E]">
                    {mod.existingLessonIds.map((lid) => {
                      const lesson = lessonsMap[lid];
                      if (!lesson) return null;
                      return (
                        <button
 key={lid}
 type="button"
 onClick={() => onOpenLesson(lid)}
 className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#1F4E75] text-white transition-colors cursor-pointer"
 >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>
                            {uiLang === 'fa' ? `مطالعه ${lesson.code}` : `Open ${lesson.code}`}
                          </span>
                        </button>
                      );
                    })}

                    {mod.linkedCalcId && (
                      <button
 type="button"
 onClick={() => onOpenCalculatorMode(mod.linkedCalcId!, mod.linkedSteelMode)}
 className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-200 hover:border-teal-500 transition-colors cursor-pointer"
 >
                        <Calculator className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                        <span>{uiLang === 'fa' ? 'باز کردن حل‌گر' : 'Open Solver'}</span>
                      </button>
                    )}

                    {mod.remedialRefresherIds.length > 0 && (
                      <button
 type="button"
 onClick={() => jumpToRemedial(mod.remedialRefresherIds[0])}
 className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer"
 >
                        {uiLang === 'fa' ? 'مرور پیش‌نیاز' : 'Remedial'}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2.5: INTERACTIVE 3D STEEL CONNECTIONS STUDIO (19 AISC MODELS)   */}
      {/* =================================================================== */}
      {activeTab === 'connections_3d' && (
        <div id="fac06-connections-3d-panel" tabIndex={-1} className="scroll-mt-20 space-y-4">
          <Suspense
            fallback={
              <div className="h-[440px] sm:h-[580px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] flex flex-col items-center justify-center gap-3 text-slate-600 dark:text-slate-300">
                <Box className="w-8 h-8 text-[#007AFF] animate-pulse" />
                <p className="text-sm font-bold text-center px-4">
                  {t(
                    'در حال بارگذاری استودیوی سه‌بعدی اتصالات فولادی...',
                    'Loading Interactive 3D Steel Connections Studio...'
                  )}
                </p>
              </div>
            }
          >
            <SteelConnections3DLab
              langMode={langMode}
              initialConnectionId={selected3DConnId}
              onSelectConnection={setSelected3DConnId}
            />
          </Suspense>

          {/* Direct Bridge to Analytical Steel Connection Lessons */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-600 dark:text-slate-300">
              <strong className="text-[#173B59] dark:text-[#64B5FF]">
                {t('پیوند با درس‌های محاسباتی اتصالات: ', 'Linked Analytical Design Lessons: ')}
              </strong>
              {t(
                'برای محاسبات عددی گروه پیچ، گلویی جوش، چشمه اتصال و ضخامت صفحه‌ستون طبق AISC 360-22 وارد درس‌های زیر شوید.',
                'Jump straight to the quantitative AISC 360-22 design lessons for bolt groups, fillet welds, panel zones, and base plates.'
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(['f6_bolted', 'f6_welded', 'f6_detailing'] as const).map((lid) => {
                const lesson = lessonsMap[lid];
                if (!lesson) return null;
                return (
                  <button
                    key={lid}
                    type="button"
                    onClick={() => onOpenLesson(lid)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-[#173B59] dark:text-[#E6F2FF] hover:border-[#007AFF] transition cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#007AFF] dark:text-[#64B5FF]" />
                    <span>{lesson.code}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: 23 INTERACTIVE VIRTUAL LABS DIRECTORY                        */}
      {/* =================================================================== */}
      {activeTab === 'labs' && (
        <div className="space-y-4">
          {/* Featured 3D Steel Connections Studio Banner */}
          <div className="rounded-xl border border-[#0284C7]/35 bg-gradient-to-l from-[#173B59] to-[#0F2C45] text-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
            <div className="space-y-1 max-w-2xl">
              <div className="flex items-center gap-2 text-[11px] font-bold text-sky-300">
                <Box className="w-4 h-4" />
                <span>{t('استودیوی تعاملی سه‌بعدی WebGL · AISC 360 / 341 / 358 / DG1', 'Interactive 3D WebGL Studio · AISC 360 / 341 / 358 / DG1')}</span>
              </div>
              <h3 className="text-sm sm:text-base font-extrabold">
                {t(
                  'آزمایشگاه سه‌بعدی اتصالات فولادی (۱۹ مدل پارامتریک با مونتاژ مرحله‌ای، نمای انفجاری CAD و مسیر نیرو)',
                  '3D Steel Connections Lab (19 Parametric Models with Step Assembly, CAD Explode & Force Paths)'
                )}
              </h3>
              <p className="text-xs text-sky-100/85 leading-relaxed">
                {t(
                  'شامل اتصالات خمشی (4E، 8ES، RBS Dogbone، BFP، WUF-W، ورق پیوستگی و ورق مضاعف)، اتصالات ساده، مهاربندی‌ها، وصله‌های تیر و ستون و صفحه ستون با میل‌مهار.',
                  'Covers moment joints (4E, 8ES, RBS Dogbone, BFP, WUF-W, continuity & doubler plates), shear joints, braced gussets, beam/column splices, and column base plates.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => open3DConnectionsLab('extended-end-plate')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-sky-500 text-white text-xs sm:text-sm font-extrabold shadow-sm transition cursor-pointer shrink-0"
            >
              <Box className="w-4 h-4" />
              <span>{t('ورود به آزمایشگاه سه‌بعدی', 'Open 3D Connections Lab')}</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', fa: 'همه ۲۳ آزمایشگاه', en: 'All 23 Labs' },
                  { id: 'active_now', fa: 'فعال / متصل به ابزار موجود', en: 'Active / Linked Now' },
                  { id: 'planned', fa: 'برنامه‌ریزی‌شده فازهای آینده', en: 'Planned Upcoming Phases' },
                ] as const
              ).map((f) => (
                <button
 key={f.id}
 type="button"
 onClick={() => setLabFilter(f.id)}
 className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
 labFilter === f.id
 ? 'bg-[#173B59] border-[#173B59] text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-[#647783]/22 dark:border-[#243B4E] text-slate-700 dark:text-slate-300 hover:border-teal-500'
 }`}
 >
                  {uiLang === 'fa' ? f.fa : f.en}
                </button>
              ))}
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {t(
                'تمامی آزمایشگاه‌ها صرفاً محاسبات آموزشی واقعی دارند و جایگزین تأییدیه ایمنی نیستند.',
                'All labs run real educational physics/code math and never replace stamped engineering design.'
              )}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-3.5">
            {filteredLabs.map((lab, idx) => {
              const isActive = lab.status !== 'planned';
              return (
                <article
                  key={lab.id}
                  className={`rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-2.5 flex flex-col justify-between ${getBalancedMd2Lg3Span(idx, filteredLabs.length)}`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                        LAB #{String(lab.labNum).padStart(2, '0')}
                      </span>
                      <span
                        className={`font-semibold ${
                          isActive
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {lab.status === 'existing_core'
                          ? uiLang === 'fa'
                            ? '● فعال در ابزار ۲۲'
                            : '● Active in Tool 22'
                          : lab.status === 'existing_partial'
                            ? uiLang === 'fa'
                              ? `◐ پایه فعال · تکمیل فاز ${lab.targetPhase}`
                              : `◐ Partial · Phase ${lab.targetPhase}`
                            : uiLang === 'fa'
                              ? `○ برنامه‌ریزی فاز ${lab.targetPhase}`
                              : `○ Planned Phase ${lab.targetPhase}`}
                      </span>
                    </div>

                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {langMode === 'en' ? lab.titleEn : lab.titleFa}
                    </h3>

                    <div className="text-[11px] text-slate-600 dark:text-slate-300 space-y-1 leading-relaxed">
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {uiLang === 'fa' ? 'ورودی‌ها: ' : 'Inputs: '}
                        </span>
                        {lab.inputsFa.join('، ')}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {uiLang === 'fa' ? 'خروجی‌ها: ' : 'Outputs: '}
                        </span>
                        {lab.outputsFa.join('، ')}
                      </div>
                      <p className="text-[10.5px] text-amber-800 dark:text-amber-300 pt-0.5">
                        {langMode === 'en' ? lab.scientificLimitationEn : lab.scientificLimitationFa}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#647783]/22 dark:border-[#243B4E]">
                    {LAB_TO_3D_CONNECTION[lab.id] && (
                      <button
                        type="button"
                        onClick={() => open3DConnectionsLab(LAB_TO_3D_CONNECTION[lab.id])}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0284C7] hover:bg-sky-700 text-white transition-colors cursor-pointer"
                      >
                        <Box className="w-3.5 h-3.5" />
                        <span>{uiLang === 'fa' ? 'مدل سه‌بعدی' : '3D Model'}</span>
                      </button>
                    )}
                    {lab.calcId && (
                      <button
 type="button"
 onClick={() => onOpenCalculatorMode(lab.calcId!, lab.steelMode)}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#1F4E75] text-white transition-colors cursor-pointer"
 >
                        <FlaskConical className="w-3.5 h-3.5" />
                        <span>{uiLang === 'fa' ? 'اجرای آزمایشگاه' : 'Launch Lab'}</span>
                      </button>
                    )}
                    {lessonsMap[lab.lessonId] && (
                      <button
 type="button"
 onClick={() => onOpenLesson(lab.lessonId)}
 className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-200 hover:border-teal-500 transition-colors cursor-pointer"
 >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{lessonsMap[lab.lessonId].code}</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: SEARCHABLE BILINGUAL GLOSSARY                                */}
      {/* =================================================================== */}
      {activeTab === 'glossary' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {GLOSSARY_CATEGORIES.map((cat) => (
                <button
 key={cat.id}
 type="button"
 onClick={() => setGlossaryCategory(cat.id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
 glossaryCategory === cat.id
 ? 'bg-[#173B59] border-[#173B59] text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-[#647783]/22 dark:border-[#243B4E] text-slate-700 dark:text-slate-300 hover:border-teal-500'
 }`}
 >
                  {uiLang === 'fa' ? cat.fa : cat.en}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder={t('جست‌وجو در واژه‌ها یا نمادها...', 'Search terms or symbols...')}
                className="w-full ps-8 pe-3 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1722] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-teal-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
            {filteredGlossary.map((item, idx) => (
              <div
                key={item.id}
                className={`rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-3.5 space-y-1.5 ${getBalancedMd2Lg3Span(idx, filteredGlossary.length)}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                    {uiLang === 'fa' ? item.termFa : item.termEn}
                  </div>
                  {item.symbol && (
                    <span
                      dir="ltr"
                      className="font-mono-tabular text-[11px] font-bold px-2 py-0.5 rounded bg-[#173B59]/10 dark:bg-[#1B466A]/60 text-[#173B59] dark:text-[#64B5FF] shrink-0"
                    >
                      <RichMathText text={`$${item.symbol}$`} />
                    </span>
                  )}
                </div>
                <div dir="ltr" className="text-[11px] font-medium text-slate-500 dark:text-slate-400 text-start">
                  {uiLang === 'fa' ? item.termEn : item.termFa}
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed pt-0.5">
                  <RichMathText text={langMode === 'en' ? item.defEn : item.defFa} />
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 5: CODE FAMILIES, VERIFIED BIBLIOGRAPHY & QUALITY RUBRIC        */}
      {/* =================================================================== */}
      {activeTab === 'library' && (
        <div className="space-y-5">
          {/* 3 Non-Mixed Standards Families */}
          <div className="space-y-2.5">
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              {t(
                'تفکیک نظام‌های آیین‌نامه‌ای (عدم اختلاط ضوابط آمریکا، ایران و اروپا)',
                'Strictly Separated Design Code Families (No Cross-Code Mixing)'
              )}
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              {FAC06_STANDARDS_FAMILIES.map((fam) => (
                <div
                  key={fam.id}
                  className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-3.5 space-y-1.5"
                >
                  <div className="text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">{fam.codeFamily}</div>
                  <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                    {langMode === 'en' ? fam.jurisdictionEn : fam.jurisdictionFa}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {langMode === 'en' ? fam.scopeEn : fam.scopeFa}
                  </p>
                  <p className="text-[10.5px] text-amber-800 dark:text-amber-300 leading-relaxed pt-1 border-t border-[#647783]/22 dark:border-[#243B4E]">
                    {langMode === 'en' ? fam.verificationNoteEn : fam.verificationNoteFa}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Filterable Bibliography */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', fa: 'همه منابع (۱۶)', en: 'All (16)' },
                    { id: 'Design Code / Manual', fa: 'آیین‌نامه و استاندارد', en: 'Codes & Standards' },
                    { id: 'Textbook', fa: 'کتاب‌های مرجع دانشگاهی', en: 'Textbooks' },
                    { id: 'Official Agency Portal', fa: 'درگاه‌های رسمی', en: 'Official Portals' },
                  ] as const
                ).map((f) => (
                  <button
 key={f.id}
 type="button"
 onClick={() => setLibTypeFilter(f.id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
 libTypeFilter === f.id
 ? 'bg-[#173B59] border-[#173B59] text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-[#647783]/22 dark:border-[#243B4E] text-slate-700 dark:text-slate-300 hover:border-teal-500'
 }`}
 >
                    {uiLang === 'fa' ? f.fa : f.en}
                  </button>
                ))}
              </div>

              <button
 type="button"
 onClick={() => setLibAccessFilter((prev) => (prev === 'all' ? 'free' : 'all'))}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
 libAccessFilter === 'free'
 ? 'bg-emerald-700 border-emerald-700 text-white'
 : 'bg-white dark:bg-[#0B1722] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-500'
 }`}
 >
                {uiLang === 'fa' ? 'فقط دسترسی آزاد / رسمی رایگان' : 'Official Free / Open Only'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredLibrary.map((ref, idx) => (
                <article
                  key={ref.id}
                  className={`rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-2 flex flex-col justify-between ${getBalancedTwoColSpan(idx, filteredLibrary.length)}`}
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-[#173B59] dark:text-[#64B5FF]">
                        {ref.sourceType} · {ref.level}
                      </span>
                      <span
                        className={`font-semibold ${
                          ref.accessType === 'Official Free / Open Access'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {ref.accessType}
                      </span>
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {ref.title}
                    </h4>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">
                      {ref.authorsOrOrg} · {ref.publisher} ({ref.year}) · {ref.edition}
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {langMode === 'en' ? ref.topicsEn : ref.topicsFa}
                    </p>
                    <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                      {ref.isbnOrDoi} · {uiLang === 'fa' ? 'تاریخ بررسی:' : 'Checked:'}{' '}
                      <span dir="ltr" className="font-mono-tabular">
                        {ref.verifiedDate}
                      </span>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                    <a
                      href={ref.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline"
                    >
                      <span>{uiLang === 'fa' ? 'وبگاه رسمی ناشر / سازمان' : 'Official Source Portal'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* 100-Point Quality Rubric Transparency */}
          <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2.5">
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              {t(
                'معیار ارزیابی ۱۰۰ امتیازی کیفیت دانشکده فولاد (حدنصاب تکمیل: ۸۵ از ۱۰۰)',
                '100-Point Academic Quality Rubric (Completion Threshold: 85/100)'
              )}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
              {[
                { fa: 'صحت علمی و آیین‌نامه‌ای', en: 'Scientific/Code Accuracy', pts: FAC06_COURSE_ASSESSMENT_SPEC.qualityRubric100.scientificCodeAccuracy },
                { fa: 'عمق آموزش', en: 'Teaching Depth', pts: FAC06_COURSE_ASSESSMENT_SPEC.qualityRubric100.teachingDepth },
                { fa: 'مثال‌ها و حل مرحله‌ای', en: 'Stepped Examples', pts: FAC06_COURSE_ASSESSMENT_SPEC.qualityRubric100.workedExamplesStepped },
                { fa: 'تصاویر، مقاطع و جزئیات', en: 'Visuals & Details', pts: FAC06_COURSE_ASSESSMENT_SPEC.qualityRubric100.visualsSectionsDetails },
                { fa: 'تعامل و بازخورد', en: 'Interaction & Feedback', pts: FAC06_COURSE_ASSESSMENT_SPEC.qualityRubric100.interactionFeedback },
                { fa: 'شبیه‌سازها و محاسبات', en: 'Simulators & Math', pts: FAC06_COURSE_ASSESSMENT_SPEC.qualityRubric100.simulatorsComputations },
                { fa: 'منابع معتبر', en: 'Verified Sources', pts: FAC06_COURSE_ASSESSMENT_SPEC.qualityRubric100.verifiedReferences },
                { fa: 'تجربه کاربری و دسترس‌پذیری', en: 'UX & Accessibility', pts: FAC06_COURSE_ASSESSMENT_SPEC.qualityRubric100.uxAccessibility },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-2.5 flex items-center justify-between gap-2"
                >
                  <span className="text-slate-700 dark:text-slate-300">
                    {uiLang === 'fa' ? item.fa : item.en}
                  </span>
                  <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                    {item.pts}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 6: PERSISTENT PROGRESS, BOOKMARKS & NOTES (study_progress.ts)   */}
      {/* =================================================================== */}
      {activeTab === 'study' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-3.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('دروس تکمیل‌شده فولاد', 'Completed Steel Lessons')}
              </div>
              <div className="font-mono-tabular text-lg font-bold text-[#173B59] dark:text-[#64B5FF] mt-0.5">
                {completed.length} / {fac06Lessons.length}
              </div>
            </div>
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-3.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('دروس نشانک‌شده', 'Bookmarked Lessons')}
              </div>
              <div className="font-mono-tabular text-lg font-bold text-[#173B59] dark:text-[#64B5FF] mt-0.5">
                {bookmarks.length}
              </div>
            </div>
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-3.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('یادداشت‌های ذخیره‌شده', 'Saved Study Notes')}
              </div>
              <div className="font-mono-tabular text-lg font-bold text-amber-700 dark:text-amber-400 mt-0.5">
                {Object.keys(notes).length}
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {fac06Lessons.map((lesson) => {
              const isBookmarked = bookmarks.includes(lesson.subtopicId);
              const isDone = completed.includes(lesson.subtopicId);
              const noteText = notes[lesson.subtopicId] || '';
              const isEditing = editingNoteId === lesson.subtopicId;
              return (
                <div
                  key={lesson.subtopicId}
                  className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-3.5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono-tabular text-xs font-bold text-[#173B59] dark:text-[#64B5FF] me-2">
                        {lesson.code}
                      </span>
                      <button
 type="button"
 onClick={() => onOpenLesson(lesson.subtopicId)}
 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white hover:text-teal-700 dark:hover:text-teal-300 text-start cursor-pointer"
 >
                        {langMode === 'en' ? lesson.titleEn : lesson.titleFa}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
 type="button"
 onClick={() => handleToggleComplete(lesson.subtopicId)}
 className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
 isDone
 ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-300'
 : 'bg-slate-50 dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-500'
 }`}
 >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isDone ? t('تکمیل شد', 'Done') : t('علامت تکمیل', 'Mark Done')}</span>
                      </button>

                      <button
 type="button"
 onClick={() => handleToggleBookmark(lesson.subtopicId)}
 className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
 isBookmarked
 ? 'bg-teal-50 dark:bg-teal-950/40 border-teal-500 text-[#173B59] dark:text-[#64B5FF]'
 : 'bg-slate-50 dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-teal-500'
 }`}
 >
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>{isBookmarked ? t('نشانک‌شده', 'Saved') : t('نشانک', 'Save')}</span>
                      </button>

                      <button
 type="button"
 onClick={() => {
 setEditingNoteId(lesson.subtopicId);
 setEditingNoteDraft(noteText);
 }}
 className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#122333] text-slate-600 dark:text-slate-300 hover:border-amber-500 cursor-pointer"
 >
                        <FileText className="w-3.5 h-3.5" />
                        <span>{noteText ? t('ویرایش یادداشت', 'Edit Note') : t('افزودن یادداشت', 'Add Note')}</span>
                      </button>
                    </div>
                  </div>

                  {noteText && !isEditing && (
                    <div className="flex items-start justify-between gap-2 rounded-lg bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60 px-3 py-2 text-xs text-slate-700 dark:text-slate-200">
                      <p className="leading-relaxed whitespace-pre-wrap">{noteText}</p>
                      <button
 type="button"
 onClick={() => handleDeleteInlineNote(lesson.subtopicId)}
 aria-label={t('حذف یادداشت', 'Delete note')}
 className="text-rose-600 hover:text-rose-700 p-1 cursor-pointer shrink-0"
 >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {isEditing && (
                    <div className="space-y-2">
                      <textarea
                        rows={2}
                        value={editingNoteDraft}
                        onChange={(e) => setEditingNoteDraft(e.target.value)}
                        placeholder={t('یادداشت شخصی شما برای این درس...', 'Your personal note for this lesson...')}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] p-2.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-teal-600"
                      />
                      <div className="flex items-center gap-2">
                        <button
 type="button"
 onClick={() => handleSaveInlineNote(lesson.subtopicId)}
 className="px-3 py-1 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#1F4E75] text-white cursor-pointer"
 >
                          {t('ذخیره یادداشت', 'Save Note')}
                        </button>
                        <button
 type="button"
 onClick={() => {
 setEditingNoteId(null);
 setEditingNoteDraft('');
 }}
 className="px-3 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
 >
                          {t('انصراف', 'Cancel')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </UniversityHubShell>
  );
};
