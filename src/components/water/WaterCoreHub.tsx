import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { balanceBilingualQuiz } from '../../lib/learning/quiz_options';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  Bookmark,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Droplets,
  ExternalLink,
  FileText,
  FlaskConical,
  GitCompareArrows,
  GraduationCap,
  Library,
  Lightbulb,
  Map as MapIcon,
  RotateCcw,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Wrench,
  XCircle,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  getBalancedLgTwoColSpan,
  getBalancedMd2Lg3Span,
  getBalancedTwoColSpan,
  UniversityFilterStrip,
  UniversityHubHeader,
  UniversityHubShell,
  UniversityTabBar,
} from '../ui/UniversityUiPrimitives';
import { UniversityGlassButton } from '../university-glass';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';
import { WaterEnvDiagram } from './WaterEnvDiagram';
const FluidMechanicsStudio = lazy(() =>
  import('./FluidMechanicsStudio').then((m) => ({ default: m.FluidMechanicsStudio }))
);
const FluidMechanicsCourseHub = lazy(() =>
  import('./FluidMechanicsCourseHub').then((m) => ({ default: m.FluidMechanicsCourseHub }))
);
import type { StandardUniversityLesson } from '../../data/university_lessons_types';
import type { FacultyAssetTarget } from '../../data/university_faculties';
import type { FluidWorkbenchTabId } from '../../data/fluids_course/types';
import {
  solveHardyCrossTwoLoop,
  solveSpecificEnergyAndGvf,
  type WaterEnvModeId,
} from '../../lib/fluids/water_env_calculator';
import {
  FAC08_BIBLIOGRAPHY,
  FAC08_CAPSTONE_CASES,
  FAC08_CORE_ORIENTATION,
  FAC08_CROSS_FACULTY_BRIDGES,
  FAC08_CURRICULUM_MODULES,
  FAC08_EDITORIAL_DISCLAIMER,
  FAC08_GLOSSARY,
  FAC08_GROUPS,
  FAC08_IRAN_STANDARDS_AUDIT,
  FAC08_LAST_SCIENTIFIC_REVIEW,
  FAC08_PRACTICAL_LAB_PROTOCOLS,
  FAC08_PREREQ_REFRESHERS,
  FAC08_SOFTWARE_ECOSYSTEM,
  FAC08_TRACKS,
  FAC08_VIRTUAL_LABS_PLAN,
  type Fac08DifficultyLevel,
  type Fac08GlossaryTerm,
  type Fac08PracticalLabProtocol,
  type WaterGroupId,
  type WaterReviewStatus,
  type WaterTrackId,
} from '../../data/faculties/fac08/fac08_core_curriculum';

// Options shuffled + correct positions balanced (authored keys cluster in slot 1/2).
const READINESS_QUIZ = balanceBilingualQuiz(FAC08_CORE_ORIENTATION.readinessQuestions);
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

export type WaterHubTabId =
  | 'orientation'
  | 'fluids_course'
  | 'roadmap'
  | 'bridges'
  | 'labs'
  | 'glossary'
  | 'library'
  | 'study';

interface WaterCoreHubProps {
  langMode: LangMode;
  lessonsMap: Record<string, StandardUniversityLesson>;
  onOpenLesson: (lessonId: string) => void;
  onOpenCrossFacultyLesson?: (facultyId: string, lessonId?: string) => void;
  onOpenCalculatorMode: (
    calcId: 'water_env_lab' | 'pressure_vessel',
    waterMode?: WaterEnvModeId
  ) => void;
  onNavigateAsset?: (target: FacultyAssetTarget) => void;
  initialTab?: WaterHubTabId;
}

const GLOSSARY_CATEGORIES: {
  id: 'all' | Fac08GlossaryTerm['category'];
  fa: string;
  en: string;
}[] = [
  { id: 'all', fa: 'همه حوزه‌ها', en: 'All' },
  { id: 'fluids', fa: 'مکانیک سیالات', en: 'Fluids' },
  { id: 'hydraulics', fa: 'هیدرولیک و کانال', en: 'Hydraulics' },
  { id: 'hydrology', fa: 'هیدرولوژی و حوضه', en: 'Hydrology' },
  { id: 'treatment', fa: 'تصفیه آب', en: 'Treatment' },
  { id: 'environment', fa: 'محیط‌زیست و فاضلاب', en: 'Environment' },
];

const REVIEW_STATUS_LABELS: Record<WaterReviewStatus, { fa: string; en: string }> = {
  published: { fa: 'منتشرشده (فعال)', en: 'Published (Active)' },
  in_review: { fa: 'در حال بازبینی', en: 'In Review' },
  draft: { fa: 'پیش‌نویس برنامه', en: 'Planned Draft' },
};

const LEVEL_LABELS = {
  intro_zero: { fa: 'از صفر', en: 'From Zero' },
  undergraduate: { fa: 'کارشناسی', en: 'Undergraduate' },
  graduate_software: { fa: 'ارشد و نرم‌افزار', en: 'Graduate & Modeling' },
  capstone: { fa: 'پروژه جامع', en: 'Capstone' },
} as const;

export const WaterCoreHub: React.FC<WaterCoreHubProps> = ({
  langMode,
  lessonsMap,
  onOpenLesson,
  onOpenCrossFacultyLesson,
  onOpenCalculatorMode,
  initialTab = 'orientation',
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [activeTab, setActiveTab] = useState<WaterHubTabId>(initialTab);

  // Orientation state
  const [activeRefresherId, setActiveRefresherId] = useState<string>(
    FAC08_PREREQ_REFRESHERS[0].id
  );
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizChecked, setQuizChecked] = useState<boolean>(false);

  // Roadmap filters
  const [groupFilter, setGroupFilter] = useState<'all' | WaterGroupId>('all');
  const [trackFilter, setTrackFilter] = useState<'all' | WaterTrackId>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | Fac08DifficultyLevel>('all');
  const [roadmapQuery, setRoadmapQuery] = useState<string>('');

  // Labs, Quick Hydraulics Simulator & Practical Protocols state
  const [labGroupFilter, setLabGroupFilter] = useState<'all' | WaterGroupId>('all');
  const [quickSimMode, setQuickSimMode] = useState<'fluids' | 'gvf' | 'hardy'>('fluids');
  const [fluidStudioTab, setFluidStudioTab] = useState<FluidWorkbenchTabId | undefined>(undefined);
  const [fluidStudioTick, setFluidStudioTick] = useState<number>(0);
  const [simQ, setSimQ] = useState<number>(12);
  const [simB, setSimB] = useState<number>(3.5);
  const [simS0, setSimS0] = useState<number>(0.0012);
  const [simYCtrl, setSimYCtrl] = useState<number>(2.1);
  const [hcQin, setHcQin] = useState<number>(160);
  const [hcDMain, setHcDMain] = useState<number>(300);
  const [hcCWave, setHcCWave] = useState<number>(1050);
  const [hcTClose, setHcTClose] = useState<number>(1.2);
  const [protocolCategory, setProtocolCategory] = useState<
    'all' | Fac08PracticalLabProtocol['category']
  >('all');

  // Glossary state
  const [glossaryQuery, setGlossaryQuery] = useState<string>('');
  const [glossaryCategory, setGlossaryCategory] = useState<'all' | Fac08GlossaryTerm['category']>(
    'all'
  );

  // Library filters
  const [libQuery, setLibQuery] = useState<string>('');
  const [libTypeFilter, setLibTypeFilter] = useState<
    'all' | 'Open Courseware' | 'Official Agency Portal' | 'Design Code / Manual'
  >('all');
  const [libLangFilter, setLibLangFilter] = useState<'all' | 'FA' | 'EN'>('all');

  // Study workspace state (f8_*)
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [completed, setCompleted] = useState<string[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [lastLessonId, setLastLessonId] = useState<string | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteDraft, setEditingNoteDraft] = useState<string>('');

  useEffect(() => {
    const hydrate = () => {
      setBookmarks(readLessonBookmarks().filter((id) => id.startsWith('f8_')));
      setCompleted(readCompletedLessonIds().filter((id) => id.startsWith('f8_')));
      const allNotes = readLessonNotes();
      const fac08Notes: Record<string, string> = {};
      for (const [k, v] of Object.entries(allNotes)) {
        if (k.startsWith('f8_')) fac08Notes[k] = v;
      }
      setNotes(fac08Notes);
      const last = readLastStudiedLesson();
      setLastLessonId(last && last.facultyId === 'fac08' ? last.lessonId : null);
    };
    hydrate();
    if (typeof window !== 'undefined') {
      window.addEventListener(STUDY_PROGRESS_EVENT, hydrate);
      return () => window.removeEventListener(STUDY_PROGRESS_EVENT, hydrate);
    }
    return undefined;
  }, []);

  const fac08Lessons = useMemo(
    () =>
      Object.values(lessonsMap)
        .filter((l) => l.facultyId === 'fac08')
        .sort((a, b) => a.code.localeCompare(b.code)),
    [lessonsMap]
  );

  const activeLessonCount = fac08Lessons.length;
  const completedCount = useMemo(
    () => fac08Lessons.filter((l) => completed.includes(l.subtopicId)).length,
    [fac08Lessons, completed]
  );
  const completionPct =
    activeLessonCount > 0 ? Math.round((completedCount / activeLessonCount) * 100) : 0;

  const activeRefresher =
    FAC08_PREREQ_REFRESHERS.find((r) => r.id === activeRefresherId) ||
    FAC08_PREREQ_REFRESHERS[0];

  const quizScore = useMemo(() => {
    let correct = 0;
    for (const q of READINESS_QUIZ) {
      if (quizAnswers[q.id] === q.correctIndex) correct += 1;
    }
    return correct;
  }, [quizAnswers]);

  const filteredModules = useMemo(() => {
    const q = roadmapQuery.trim().toLowerCase();
    return FAC08_CURRICULUM_MODULES.filter((mod) => {
      if (groupFilter !== 'all' && mod.groupId !== groupFilter) return false;
      if (trackFilter !== 'all' && mod.trackId !== trackFilter) return false;
      if (levelFilter !== 'all' && mod.level !== levelFilter) return false;
      if (!q) return true;
      return (
        mod.code.toLowerCase().includes(q) ||
        mod.titleFa.toLowerCase().includes(q) ||
        mod.titleEn.toLowerCase().includes(q) ||
        mod.summaryFa.toLowerCase().includes(q) ||
        mod.softwareTools.some((sw) => sw.toLowerCase().includes(q))
      );
    });
  }, [groupFilter, trackFilter, levelFilter, roadmapQuery]);

  const groupedModules = useMemo(() => {
    const byGroup = new Map<WaterGroupId, typeof filteredModules>();
    for (const mod of filteredModules) {
      const list = byGroup.get(mod.groupId) || [];
      list.push(mod);
      byGroup.set(mod.groupId, list);
    }
    return FAC08_GROUPS.filter((g) => byGroup.has(g.id)).map((group) => ({
      group,
      modules: byGroup.get(group.id) || [],
    }));
  }, [filteredModules]);

  const filteredLabs = useMemo(() => {
    if (labGroupFilter === 'all') return FAC08_VIRTUAL_LABS_PLAN;
    return FAC08_VIRTUAL_LABS_PLAN.filter((l) => l.groupId === labGroupFilter);
  }, [labGroupFilter]);

  const filteredProtocols = useMemo(() => {
    if (protocolCategory === 'all') return FAC08_PRACTICAL_LAB_PROTOCOLS;
    return FAC08_PRACTICAL_LAB_PROTOCOLS.filter((p) => p.category === protocolCategory);
  }, [protocolCategory]);

  const quickGvfResult = useMemo(
    () =>
      solveSpecificEnergyAndGvf({
        Q_m3s: simQ,
        b_m: simB,
        z_side: 1.5,
        S0_slope: simS0,
        n_manning: 0.015,
        y_ctrl_m: simYCtrl,
      }),
    [simQ, simB, simS0, simYCtrl]
  );

  const quickHcResult = useMemo(
    () =>
      solveHardyCrossTwoLoop({
        Q_in_Ls: hcQin,
        D_main_mm: hcDMain,
        D_branch_mm: Math.max(100, Math.round(hcDMain * 0.68)),
        L_loop_m: 400,
        C_hw: 120,
        c_wave_mps: hcCWave,
        t_close_s: hcTClose,
      }),
    [hcQin, hcDMain, hcCWave, hcTClose]
  );

  const recommendedNextModules = useMemo(() => {
    const doneCodes = new Set(
      FAC08_CURRICULUM_MODULES.filter(
        (m) => m.activeLessonId && completed.includes(m.activeLessonId)
      ).map((m) => m.code)
    );
    return FAC08_CURRICULUM_MODULES.filter((m) => {
      if (!m.activeLessonId || completed.includes(m.activeLessonId)) return false;
      return m.prereqCodes.every((p) => doneCodes.has(p));
    }).slice(0, 3);
  }, [completed]);

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    return FAC08_GLOSSARY.filter((term) => {
      if (glossaryCategory !== 'all' && term.category !== glossaryCategory) return false;
      if (!q) return true;
      return (
        term.termFa.toLowerCase().includes(q) ||
        term.termEn.toLowerCase().includes(q) ||
        term.definitionFa.toLowerCase().includes(q) ||
        term.definitionEn.toLowerCase().includes(q)
      );
    });
  }, [glossaryQuery, glossaryCategory]);

  const filteredBibliography = useMemo(() => {
    const q = libQuery.trim().toLowerCase();
    return FAC08_BIBLIOGRAPHY.filter((bib) => {
      if (libTypeFilter !== 'all' && bib.sourceType !== libTypeFilter) return false;
      if (libLangFilter !== 'all' && bib.language !== libLangFilter) return false;
      if (!q) return true;
      return (
        bib.title.toLowerCase().includes(q) ||
        bib.authorsOrOrg.toLowerCase().includes(q) ||
        bib.topicsFa.toLowerCase().includes(q) ||
        bib.topicsEn.toLowerCase().includes(q)
      );
    });
  }, [libQuery, libTypeFilter, libLangFilter]);

  const tabs: { id: WaterHubTabId; label: string; icon: React.ReactNode; badge?: string }[] = [
    {
      id: 'orientation',
      label: t('شروع و مسیرها', 'Orientation'),
      icon: <Compass className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'fluids_course',
      label: t('مکانیک سیالات', 'Fluid Mechanics'),
      icon: <Droplets className="w-4 h-4 shrink-0" />,
      badge: '14',
    },
    {
      id: 'roadmap',
      label: t('نقشه ۷ گروه', 'Roadmap'),
      icon: <MapIcon className="w-4 h-4 shrink-0" />,
      badge: `${FAC08_CURRICULUM_MODULES.length}`,
    },
    {
      id: 'bridges',
      label: t('پیوندها', 'Bridges'),
      icon: <GitCompareArrows className="w-4 h-4 shrink-0" />,
      badge: `${FAC08_CROSS_FACULTY_BRIDGES.length}`,
    },
    {
      id: 'labs',
      label: t('آزمایشگاه‌ها', 'Labs'),
      icon: <FlaskConical className="w-4 h-4 shrink-0" />,
      badge: `${FAC08_VIRTUAL_LABS_PLAN.length}`,
    },
    {
      id: 'glossary',
      label: t('واژه‌نامه', 'Glossary'),
      icon: <BookMarked className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'library',
      label: t('منابع و ضوابط', 'Sources'),
      icon: <Library className="w-4 h-4 shrink-0" />,
      badge: `${FAC08_BIBLIOGRAPHY.length}`,
    },
    {
      id: 'study',
      label: t('میز مطالعه', 'Study'),
      icon: <GraduationCap className="w-4 h-4 shrink-0" />,
      badge: `${completedCount}/${activeLessonCount}`,
    },
  ];

  const resumeLesson =
    (lastLessonId && lessonsMap[lastLessonId]) ||
    lessonsMap.f8_fluids ||
    fac08Lessons[0];

  return (
    <UniversityHubShell
      id="water-core-hub"
      dir={isRtl ? 'rtl' : 'ltr'}
      ariaLabel={t(
        'مرکز جامع دانشکده مهندسی آب و محیط‌زیست',
        'Water & Environmental Engineering Core Hub'
      )}
    >
      <UniversityHubHeader
        code="CE-800"
        kickerLabel={t('دانشکده آب و محیط‌زیست', 'Water & Environment Faculty')}
        reviewDate={FAC08_LAST_SCIENTIFIC_REVIEW}
        reviewLabel={t('آخرین ممیزی علمی', 'Audited')}
        metaSummary={t(
          `${FAC08_GROUPS.length} گروه علمی · ${activeLessonCount} درس کامل منتشرشده · ${FAC08_VIRTUAL_LABS_PLAN.length} آزمایشگاه زنده`,
          `${FAC08_GROUPS.length} Groups · ${activeLessonCount} Published Lessons · ${FAC08_VIRTUAL_LABS_PLAN.length} Live Labs`
        )}
        title={t(
          'نقشه جامع مهندسی آب، هیدرولیک، هیدرولوژی، آبرسانی و محیط‌زیست',
          'Integrated Water Resources, Hydraulics, Treatment & Environmental Hub'
        )}
        description={t(FAC08_CORE_ORIENTATION.introFa, FAC08_CORE_ORIENTATION.introEn)}
        actions={
          <>
            {resumeLesson && (
              <UniversityGlassButton
                material="tinted"
                className="bg-[#007AFF] text-white"
                size="md"
                onClick={() => onOpenLesson(resumeLesson.subtopicId)}
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {lastLessonId
                    ? t(`ادامه: ${resumeLesson.code}`, `Resume: ${resumeLesson.code}`)
                    : t('شروع اولین درس (CE-801)', 'Start First Lesson (CE-801)')}
                </span>
              </UniversityGlassButton>
            )}
            <UniversityGlassButton
              material="clear"
              size="md"
              onClick={() => onOpenCalculatorMode('water_env_lab', 'pipe_hydraulics')}
            >
              <Calculator className="w-4 h-4 shrink-0" />
              <span>{t('ابزار ۲۵: آزمایشگاه آب و محیط‌زیست', 'Tool #25: Water & Env Lab')}</span>
            </UniversityGlassButton>
          </>
        }
        sideSlot={
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/80 dark:bg-[#0B1722]/70 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs text-[#4A6170] dark:text-[#B9C8D3]">
              <span className="font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                {t('پیشرفت درس‌های فعال', 'Active Lesson Progress')}
              </span>
              <span dir="ltr" className="font-mono-tabular font-bold text-[#007AFF]">
                {completedCount}/{activeLessonCount} ({completionPct}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#007AFF] transition-[width] duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <p className="text-[11px] leading-relaxed text-[#4A6170] dark:text-[#B9C8D3]">
              {t(
                'ساختار مدولار ۷گانه با ممیزی استانداردهای ۱۰۵۳، ۳-۱۱۷، ۱۱۸ و ۲۸۲.',
                '7-group modular architecture audited against INSO 1053, Pub. 3-117, Code 118 & Pub. 282.'
              )}
            </p>
          </div>
        }
      />

      <UniversityTabBar
        tabs={tabs}
        activeId={activeTab}
        onChange={setActiveTab}
        ariaLabel={t('ناوبری دانشکده آب و محیط‌زیست', 'Water & Environment hub tabs')}
        isRtl={isRtl}
        idPrefix="fac08-hub"
      />

      {/* =================================================================== */}
      {/* TAB 1B: CIVIL ENGINEERING FLUID MECHANICS 14-CHAPTER COURSE SHELL   */}
      {/* =================================================================== */}
      {activeTab === 'fluids_course' && (
        <Suspense fallback={<div className="h-96 rounded-2xl bg-slate-100 dark:bg-slate-800/60 animate-pulse" />}>
          <FluidMechanicsCourseHub
            langMode={langMode}
            onOpenLesson={onOpenLesson}
            onOpenCrossFacultyLesson={onOpenCrossFacultyLesson}
            onOpenLiveWorkbench={(tab) => {
              if (tab) {
                setFluidStudioTab(tab);
                setFluidStudioTick((n) => n + 1);
              }
              setQuickSimMode('fluids');
              setActiveTab('labs');
            }}
          />
        </Suspense>
      )}

      {/* =================================================================== */}
      {/* TAB 1: ORIENTATION, TRACKS, REFRESHERS & READINESS QUIZ             */}
      {/* =================================================================== */}
      {activeTab === 'orientation' && (
        <div className="space-y-6">
          {/* Legal & Scientific Audit Notice */}
          <div className="rounded-xl border border-[#D97706]/35 bg-[#FEF3C7]/55 dark:bg-[#78350F]/20 p-4 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-[#D97706] dark:text-[#F59E0B] shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <p className="font-semibold text-[#92400E] dark:text-[#FCD34D]">
                {t('یادداشت مرجعیت علمی و استانداردها', 'Academic & Code Reference Notice')}
              </p>
              <p>{t(FAC08_EDITORIAL_DISCLAIMER.fa, FAC08_EDITORIAL_DISCLAIMER.en)}</p>
            </div>
          </div>

          {/* 4 Learning Tracks */}
          <div className="space-y-3">
            <h3 className="uni-h3">
              {t('مسیرهای یادگیری چهارگانه دانشکده', 'Four Structured Learning Tracks')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FAC08_TRACKS.map((track, idx) => (
                <div
                  key={track.id}
                  className={`rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 space-y-2.5 ${getBalancedTwoColSpan(idx, FAC08_TRACKS.length)}`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                    <span dir="ltr" className="font-mono-tabular font-semibold text-[#007AFF] shrink-0 whitespace-nowrap">
                      {track.badgeCode}
                    </span>
                    <span aria-hidden="true" className="shrink-0">·</span>
                    <span className="truncate">{t(track.audienceFa, track.audienceEn)}</span>
                  </div>
                  <h4 className="font-bold text-sm sm:text-base text-[#173B59] dark:text-[#E6EDF3]">
                    {t(track.titleFa, track.titleEn)}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                    {t(track.summaryFa, track.summaryEn)}
                  </p>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setTrackFilter(track.id);
                        setGroupFilter('all');
                        setActiveTab('roadmap');
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007AFF] hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>{t('مشاهده درس‌های این مسیر', 'View Track Modules')}</span>
                      {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Prerequisite Refreshers (Interactive Switcher) */}
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="uni-h3 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-[#007AFF] shrink-0" />
                  <span>{t('مرور سریع پیش‌نیازها (از سطح دبیرستان)', 'From-Zero Prerequisite Refreshers')}</span>
                </h3>
                <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] mt-1">
                  {t(
                    'پیش از ورود به معادلات هیدرولیک، ۳ مفهوم بنیادی فشار، دبی و غلظت را مرور کنید.',
                    'Master hydrostatic pressure, volumetric continuity, and mg/L chemistry in 3 minutes.'
                  )}
                </p>
              </div>
              <UniversityFilterStrip
                options={FAC08_PREREQ_REFRESHERS.map((r) => ({
                  id: r.id,
                  label: t(r.titleFa.split('،')[0], r.titleEn.split(',')[0]),
                }))}
                activeId={activeRefresherId}
                onChange={setActiveRefresherId}
                ariaLabel={t('انتخاب پیش‌نیاز', 'Select prerequisite refresher')}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t uni-divider">
              <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-[#4A6170] dark:text-[#B9C8D3]">
                <h4 className="font-bold text-[#173B59] dark:text-[#E6EDF3]">
                  {t(activeRefresher.titleFa, activeRefresher.titleEn)}
                </h4>
                <p>
                  <strong className="text-[#173B59] dark:text-[#E6EDF3]">
                    {t('چرا مهم است؟ ', 'Why it matters: ')}
                  </strong>
                  {t(activeRefresher.whyNeededFa, activeRefresher.whyNeededEn)}
                </p>
                <p>
                  <RichMathText text={t(activeRefresher.explanationFa, activeRefresher.explanationEn)} />
                </p>
                {activeRefresher.crossFacultyTarget && onOpenCrossFacultyLesson && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenCrossFacultyLesson(
                        activeRefresher.crossFacultyTarget!.facultyId,
                        activeRefresher.crossFacultyTarget!.lessonId
                      )
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007AFF] hover:underline"
                  >
                    <span>
                      {t(
                        activeRefresher.crossFacultyTarget.labelFa,
                        activeRefresher.crossFacultyTarget.labelEn
                      )}
                    </span>
                    {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                  </button>
                )}
              </div>

              <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] p-4 space-y-3">
                <div className="text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                  {t('رابطه کلیدی', 'Key Relationship')}
                </div>
                <div className="overflow-x-auto">
                  <TextbookMath expr={activeRefresher.keyFormulaLatex} displayMode size="sm" />
                </div>
                <div className="pt-2 border-t uni-divider text-xs text-[#4A6170] dark:text-[#B9C8D3]">
                  <RichMathText text={t(activeRefresher.miniExampleFa, activeRefresher.miniExampleEn)} />
                  <div className="mt-2 overflow-x-auto">
                    <TextbookMath expr={activeRefresher.miniExampleLatex} displayMode size="sm" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Question Readiness Diagnostic */}
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="uni-h3">
                  {t('آزمونک آمادگی ورود به دانشکده آب (۴ سؤال)', '4-Question Water Engineering Readiness Check')}
                </h3>
                <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] mt-1">
                  {t(
                    'درک خود از فشار آب، رژیم جریان، غلظت و ته‌نشینی را بسنجید.',
                    'Verify core intuition on hydrostatics, Froude regime, mg/L units, and Hazen settling.'
                  )}
                </p>
              </div>
              {quizChecked && (
                <div className="text-xs font-mono-tabular font-bold text-[#007AFF]">
                  {t(
                    `امتیاز: ${quizScore} از ${READINESS_QUIZ.length}`,
                    `Score: ${quizScore}/${READINESS_QUIZ.length}`
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {READINESS_QUIZ.map((q, qIdx) => {
                const chosen = quizAnswers[q.id];
                const isCorrect = quizChecked && chosen === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className={`rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722]/60 p-4 space-y-2.5 ${getBalancedTwoColSpan(qIdx, READINESS_QUIZ.length)}`}
                  >
                    <p className="text-xs sm:text-sm font-semibold text-[#173B59] dark:text-[#E6EDF3] leading-relaxed">
                      <span dir="ltr" className="font-mono-tabular text-[#007AFF] me-1.5">
                        Q{qIdx + 1}.
                      </span>
                      <RichMathText text={t(q.qFa, q.qEn)} />
                    </p>
                    <div className="space-y-1.5">
                      {q.optionsFa.map((optFa, oIdx) => {
                        const optLabel = t(optFa, q.optionsEn[oIdx]);
                        const selected = chosen === oIdx;
                        const highlightClass = quizChecked
                          ? oIdx === q.correctIndex
                            ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                            : selected
                              ? 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
                              : 'border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333]'
                          : selected
                            ? 'border-[#007AFF] bg-[#007AFF]/10 text-[#173B59] dark:text-white'
                            : 'border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] hover:border-[#007AFF]/50';
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => {
                              setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }));
                              setQuizChecked(false);
                            }}
                            className={`w-full text-start px-3 py-2 rounded-lg border text-xs transition-colors flex items-center justify-between gap-2 ${highlightClass}`}
                          >
                            <span>
                              <RichMathText text={optLabel} />
                            </span>
                            {quizChecked && oIdx === q.correctIndex && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            )}
                            {quizChecked && selected && oIdx !== q.correctIndex && (
                              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {quizChecked && (
                      <p
                        className={`text-[11px] leading-relaxed pt-1 ${
                          isCorrect
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-[#4A6170] dark:text-[#B9C8D3]'
                        }`}
                      >
                        <RichMathText text={t(q.explanationFa, q.explanationEn)} />
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <UniversityGlassButton
                material="tinted"
                className="bg-[#007AFF] text-white"
                size="sm"
                onClick={() => setQuizChecked(true)}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{t('بررسی پاسخ‌ها', 'Check Answers')}</span>
              </UniversityGlassButton>
              <UniversityGlassButton
                material="clear"
                size="sm"
                onClick={() => {
                  setQuizAnswers({});
                  setQuizChecked(false);
                }}
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>{t('شروع مجدد', 'Reset')}</span>
              </UniversityGlassButton>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: 7-GROUP CURRICULUM ROADMAP                                   */}
      {/* =================================================================== */}
      {activeTab === 'roadmap' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                <input
                  type="search"
                  value={roadmapQuery}
                  onChange={(e) => setRoadmapQuery(e.target.value)}
                  placeholder={t(
                    'جستجو در کد درس، موضوع یا نرم‌افزار (مثلاً EPANET، مانینگ، ۱۰۵۳)...',
                    'Search module code, topic or software (e.g., EPANET, Manning, 1053)...'
                  )}
                  className="w-full ps-9 pe-3 py-2 text-xs sm:text-sm rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-[#E6EDF3]"
                />
              </div>
              <UniversityFilterStrip
                options={[
                  { id: 'all', label: t('همه سطوح', 'All Levels') },
                  { id: 'intro_zero', label: t('از صفر', 'From Zero') },
                  { id: 'undergraduate', label: t('کارشناسی', 'B.Sc.') },
                  { id: 'graduate_software', label: t('ارشد و مدل‌سازی', 'M.Sc.') },
                  { id: 'capstone', label: t('پروژه جامع', 'Capstone') },
                ]}
                activeId={levelFilter}
                onChange={setLevelFilter}
                ariaLabel={t('فیلتر سطح درس', 'Filter curriculum level')}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <UniversityFilterStrip
                options={[
                  { id: 'all', label: t('همه گروه‌های الف تا چ', 'All Groups (A–G)') },
                  ...FAC08_GROUPS.map((g) => ({
                    id: g.id,
                    label: t(g.letterFa, g.code),
                  })),
                ]}
                activeId={groupFilter}
                onChange={setGroupFilter}
                ariaLabel={t('فیلتر گروه علمی', 'Filter group')}
              />
            </div>

            {trackFilter !== 'all' && (
              <div className="flex items-center justify-between gap-2 text-xs text-[#4A6170] dark:text-[#B9C8D3] pt-1">
                <span>
                  {t(
                    `فیلتر مسیر فعال: ${FAC08_TRACKS.find((x) => x.id === trackFilter)?.titleFa || ''}`,
                    `Active track filter: ${FAC08_TRACKS.find((x) => x.id === trackFilter)?.titleEn || ''}`
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setTrackFilter('all')}
                  className="text-[#007AFF] hover:underline font-semibold"
                >
                  {t('پاک کردن فیلتر مسیر', 'Clear Track Filter')}
                </button>
              </div>
            )}
          </div>

          {groupedModules.length === 0 ? (
            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-8 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3]">
              {t('هیچ ماژولی با فیلتر فعلی یافت نشد.', 'No modules match the active filters.')}
            </div>
          ) : (
            <div className="space-y-6">
              {groupedModules.map(({ group, modules }) => (
                <section key={group.id} className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2 border-b uni-divider">
                    <div>
                      <div className="text-xs text-[#4A6170] dark:text-[#9CB0BF] flex items-center gap-2">
                        <span dir="ltr" className="font-mono-tabular font-bold text-[#007AFF]">
                          {group.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{t(group.letterFa, group.code)}</span>
                      </div>
                      <h3 className="uni-h3 mt-0.5">{t(group.titleFa, group.titleEn)}</h3>
                    </div>
                    <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] max-w-xl">
                      {t(group.summaryFa, group.summaryEn)}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {modules.map((mod, idx) => {
                      const hasLiveLesson = Boolean(mod.activeLessonId && lessonsMap[mod.activeLessonId]);
                      const isDone = Boolean(mod.activeLessonId && completed.includes(mod.activeLessonId));
                      return (
                        <article
                          key={mod.code}
                          className={`rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 flex flex-col justify-between gap-3 ${getBalancedMd2Lg3Span(idx, modules.length)}`}
                        >
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
                              <span dir="ltr" className="font-mono-tabular font-bold text-[#007AFF]">
                                {mod.code}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{t(LEVEL_LABELS[mod.level].fa, LEVEL_LABELS[mod.level].en)}</span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  mod.reviewStatus === 'published'
                                    ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                                    : 'text-slate-500 dark:text-slate-400'
                                }
                              >
                                {t(
                                  REVIEW_STATUS_LABELS[mod.reviewStatus].fa,
                                  REVIEW_STATUS_LABELS[mod.reviewStatus].en
                                )}
                              </span>
                            </div>

                            <h4 className="font-bold text-sm text-[#173B59] dark:text-[#E6EDF3] leading-snug">
                              {t(mod.titleFa, mod.titleEn)}
                            </h4>

                            <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                              {t(mod.summaryFa, mod.summaryEn)}
                            </p>

                            {mod.softwareTools.length > 0 && (
                              <div className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
                                <span className="font-semibold">{t('ابزارها: ', 'Tools: ')}</span>
                                <span dir="ltr" className="font-mono-tabular">
                                  {mod.softwareTools.join(' · ')}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t uni-divider">
                            {hasLiveLesson && mod.activeLessonId ? (
                              <button
                                type="button"
                                onClick={() => onOpenLesson(mod.activeLessonId!)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#007AFF] text-white text-xs font-semibold hover:bg-[#0066D6] transition-colors whitespace-nowrap shrink-0"
                              >
                                <BookOpen className="w-3.5 h-3.5" />
                                <span>
                                  {isDone
                                    ? t('مرور مجدد درس', 'Review Lesson')
                                    : t('مطالعه درسنامه', 'Open Lesson')}
                                </span>
                              </button>
                            ) : (
                              <span className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
                                {mod.authorNoteFa}
                              </span>
                            )}

                            {mod.recommendedWaterMode && (
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenCalculatorMode('water_env_lab', mod.recommendedWaterMode)
                                }
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#173B59] dark:text-[#7DB4DD] hover:text-[#007AFF] whitespace-nowrap shrink-0"
                              >
                                <Calculator className="w-3.5 h-3.5" />
                                <span>{t('ابزار ۲۵', 'Tool #25')}</span>
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: CROSS-FACULTY MATRIX (ZERO DUPLICATION)                      */}
      {/* =================================================================== */}
      {activeTab === 'bridges' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] p-4 text-xs sm:text-sm text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
            {t(
              'برای جلوگیری کامل از تکرار دروس پایه و تداخل محتوا، مباحث مشترک مکانیک مصالح، تحلیل سازه، ژئوتکنیک، زهکشی راه، GIS، ریاضیات و زبان تخصصی در دانشکده مرجع خود باقی می‌مانند و این ماتریس مرز دقیق آن‌ها با دانشکده آب را مشخص می‌کند.',
              'To eliminate syllabus duplication, shared topics in mechanics, structures, geotech seepage, highway drainage, GIS, math, and technical English stay in their home faculties with explicit bidirectional boundaries.'
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FAC08_CROSS_FACULTY_BRIDGES.map((br, idx) => (
              <div
                key={br.id}
                className={`rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 flex flex-col justify-between gap-3 ${getBalancedTwoColSpan(idx, FAC08_CROSS_FACULTY_BRIDGES.length)}`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                    <span dir="ltr" className="font-mono-tabular font-bold text-[#007AFF]">
                      {br.targetFacultyCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                      {t(br.targetFacultyFa, br.targetFacultyEn)}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-[#173B59] dark:text-[#E6EDF3]">
                    {t(br.sharedConceptFa, br.sharedConceptEn)}
                  </h4>
                  <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                    <RichMathText text={t(br.boundaryRuleFa, br.boundaryRuleEn)} />
                  </p>
                </div>

                {onOpenCrossFacultyLesson && (
                  <div className="pt-2 border-t uni-divider">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenCrossFacultyLesson(br.targetFacultyId, br.targetLessonId)
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007AFF] hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>
                        {t(`رفتن به دانشکده ${br.targetFacultyCode}`, `Open ${br.targetFacultyCode}`)}
                      </span>
                      {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: VIRTUAL LABS & OPEN ENGINEERING SOFTWARE ECOSYSTEM           */}
      {/* =================================================================== */}
      {activeTab === 'labs' && (
        <div className="space-y-7">
          {/* Embedded Live Hydraulics Quick-Simulator (GVF + Hardy-Cross) */}
          <section className="rounded-xl border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h3 className="uni-h3 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#007AFF] shrink-0" />
                  <span>
                    {t(
                      'شبیه‌ساز زنده هیدرولیک (انرژی مخصوص / GVF و شبکه حلقوی هاردی‌کراس)',
                      'Live Hydraulics Quick-Simulator (Specific Energy/GVF & Hardy-Cross Network)'
                    )}
                  </span>
                </h3>
                <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] mt-1">
                  {t(
                    'پارامترهای هیدرولیکی را زنده تغییر دهید و پاسخ نمودار، رژیم جریان و ضربه قوچ را همان‌جا ببینید.',
                    'Adjust hydraulic parameters live to inspect E(y), GVF classification, balanced loop flows, and water hammer.'
                  )}
                </p>
              </div>
              <UniversityFilterStrip
                options={[
                  { id: 'fluids', label: t('مکانیک سیالات (CE-801)', 'Fluid Mechanics (CE-801)') },
                  { id: 'gvf', label: t('انرژی مخصوص و GVF', 'Specific Energy & GVF') },
                  { id: 'hardy', label: t('هاردی‌کراس و ضربه قوچ', 'Hardy-Cross & Surge') },
                ]}
                activeId={quickSimMode}
                onChange={setQuickSimMode}
                ariaLabel={t('انتخاب حالت شبیه‌ساز سریع هیدرولیک', 'Select quick hydraulics simulator mode')}
              />
            </div>

            {quickSimMode === 'fluids' ? (
              <Suspense fallback={<div className="h-80 rounded-2xl bg-slate-100 dark:bg-slate-800/50 animate-pulse" />}>
                <FluidMechanicsStudio
                  langMode={langMode}
                  requestedTab={fluidStudioTab}
                  requestedTabTick={fluidStudioTick}
                />
              </Suspense>
            ) : quickSimMode === 'gvf' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5 space-y-3 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/70 dark:bg-[#0B1722]/70 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#007AFF]" />
                    <span>{t('پارامترهای کانال ذوزنقه‌ای (z = 1.5, n = 0.015)', 'Trapezoidal Channel Controls (z = 1.5, n = 0.015)')}</span>
                  </div>

                  <label className="block space-y-1 text-xs">
                    <div className="flex justify-between text-[#4A6170] dark:text-[#B9C8D3]">
                      <span>{t('دبی جریان (Q)', 'Discharge (Q)')}</span>
                      <span dir="ltr" className="font-mono-tabular font-bold text-[#173B59] dark:text-white">{simQ.toFixed(1)} m³/s</span>
                    </div>
                    <input type="range" min={2} max={35} step={0.5} value={simQ} onChange={(e) => setSimQ(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                  </label>

                  <label className="block space-y-1 text-xs">
                    <div className="flex justify-between text-[#4A6170] dark:text-[#B9C8D3]">
                      <span>{t('عرض کف کانال (b)', 'Bottom Width (b)')}</span>
                      <span dir="ltr" className="font-mono-tabular font-bold text-[#173B59] dark:text-white">{simB.toFixed(1)} m</span>
                    </div>
                    <input type="range" min={1.0} max={8.0} step={0.25} value={simB} onChange={(e) => setSimB(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                  </label>

                  <label className="block space-y-1 text-xs">
                    <div className="flex justify-between text-[#4A6170] dark:text-[#B9C8D3]">
                      <span>{t('شیب بستر (S₀)', 'Bed Slope (S₀)')}</span>
                      <span dir="ltr" className="font-mono-tabular font-bold text-[#173B59] dark:text-white">{simS0.toFixed(4)}</span>
                    </div>
                    <input type="range" min={0.0003} max={0.015} step={0.0003} value={simS0} onChange={(e) => setSimS0(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                  </label>

                  <label className="block space-y-1 text-xs">
                    <div className="flex justify-between text-[#4A6170] dark:text-[#B9C8D3]">
                      <span>{t('عمق کنترل مرزی (y)', 'Control Depth (y)')}</span>
                      <span dir="ltr" className="font-mono-tabular font-bold text-[#173B59] dark:text-white">{simYCtrl.toFixed(2)} m</span>
                    </div>
                    <input type="range" min={0.35} max={4.0} step={0.05} value={simYCtrl} onChange={(e) => setSimYCtrl(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                  </label>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t uni-divider text-xs">
                    <div>
                      <div className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">{t('پروفیل GVF', 'GVF Profile')}</div>
                      <div dir="ltr" className="font-mono-tabular font-bold text-[#007AFF]">{quickGvfResult.profileCode}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">{t('عدد فرود (Fr)', 'Froude (Fr)')}</div>
                      <div dir="ltr" className="font-mono-tabular font-bold text-[#173B59] dark:text-white">{quickGvfResult.Fr_curr.toFixed(3)}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">{t('عمق بحرانی / نرمال', 'y_c / y_n')}</div>
                      <div dir="ltr" className="font-mono-tabular font-semibold text-[#173B59] dark:text-white">
                        {quickGvfResult.yc.toFixed(2)} / {quickGvfResult.yn !== null ? quickGvfResult.yn.toFixed(2) : '—'} m
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">{t('انرژی مخصوص (E)', 'Specific Energy')}</div>
                      <div dir="ltr" className="font-mono-tabular font-semibold text-[#173B59] dark:text-white">{quickGvfResult.E_curr.toFixed(2)} m</div>
                    </div>
                  </div>

                  <div className="pt-1 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenCalculatorMode('water_env_lab', 'gvf_specific_energy')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#007AFF] text-white text-xs font-semibold hover:bg-[#0066D6] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Calculator className="w-3.5 h-3.5" />
                      <span>{t('باز کردن در ابزار ۲۵ (حالت ۶)', 'Open Full Tool #25 (Mode 6)')}</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <WaterEnvDiagram
                    type="water_gvf_profile"
                    lang={uiLang}
                    params={{
                      Q_gvf_m3s: simQ,
                      b_m: simB,
                      z_side: 1.5,
                      S0_slope: simS0,
                      n_manning: 0.015,
                      y_ctrl_m: simYCtrl,
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5 space-y-3 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/70 dark:bg-[#0B1722]/70 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#007AFF]" />
                    <span>{t('پارامترهای شبکه دوحلقه‌ای و ضربه قوچ', '2-Loop Network & Water Hammer Controls')}</span>
                  </div>

                  <label className="block space-y-1 text-xs">
                    <div className="flex justify-between text-[#4A6170] dark:text-[#B9C8D3]">
                      <span>{t('دبی ورودی گره A (Q_in)', 'Node A Inflow (Q_in)')}</span>
                      <span dir="ltr" className="font-mono-tabular font-bold text-[#173B59] dark:text-white">{hcQin} L/s</span>
                    </div>
                    <input type="range" min={60} max={350} step={10} value={hcQin} onChange={(e) => setHcQin(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                  </label>

                  <label className="block space-y-1 text-xs">
                    <div className="flex justify-between text-[#4A6170] dark:text-[#B9C8D3]">
                      <span>{t('قطر لوله اصلی (D_main)', 'Main Pipe Diameter (D)')}</span>
                      <span dir="ltr" className="font-mono-tabular font-bold text-[#173B59] dark:text-white">{hcDMain} mm</span>
                    </div>
                    <input type="range" min={150} max={500} step={25} value={hcDMain} onChange={(e) => setHcDMain(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                  </label>

                  <label className="block space-y-1 text-xs">
                    <div className="flex justify-between text-[#4A6170] dark:text-[#B9C8D3]">
                      <span>{t('سرعت موج فشار (c)', 'Wave Celerity (c)')}</span>
                      <span dir="ltr" className="font-mono-tabular font-bold text-[#173B59] dark:text-white">{hcCWave} m/s</span>
                    </div>
                    <input type="range" min={350} max={1350} step={50} value={hcCWave} onChange={(e) => setHcCWave(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                  </label>

                  <label className="block space-y-1 text-xs">
                    <div className="flex justify-between text-[#4A6170] dark:text-[#B9C8D3]">
                      <span>{t('زمان بستن شیر (t_close)', 'Valve Closure Time (t_c)')}</span>
                      <span dir="ltr" className="font-mono-tabular font-bold text-[#173B59] dark:text-white">{hcTClose.toFixed(1)} s</span>
                    </div>
                    <input type="range" min={0.2} max={5.0} step={0.1} value={hcTClose} onChange={(e) => setHcTClose(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                  </label>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t uni-divider text-xs">
                    <div>
                      <div className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">{t('تکرار همگرایی', 'Iterations')}</div>
                      <div dir="ltr" className="font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">{quickHcResult.iterations} ({quickHcResult.converged ? 'OK' : 'Check'})</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">{t('بیشینه سرعت', 'Max Velocity')}</div>
                      <div dir="ltr" className="font-mono-tabular font-bold text-[#173B59] dark:text-white">{quickHcResult.maxVelocityMps.toFixed(2)} m/s</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">{t('موج ضربه قوچ (ΔH)', 'Surge Head (ΔH)')}</div>
                      <div dir="ltr" className="font-mono-tabular font-bold text-[#DC2626] dark:text-rose-400">{quickHcResult.deltaH_surge_m.toFixed(1)} m</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">{t('زمان بحرانی (2L/c)', 'Critical Time')}</div>
                      <div dir="ltr" className="font-mono-tabular font-semibold text-[#173B59] dark:text-white">{quickHcResult.tCritS.toFixed(2)} s</div>
                    </div>
                  </div>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenCalculatorMode('water_env_lab', 'hardy_cross_network')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#007AFF] text-white text-xs font-semibold hover:bg-[#0066D6] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Calculator className="w-3.5 h-3.5" />
                      <span>{t('باز کردن در ابزار ۲۵ (حالت ۷)', 'Open Full Tool #25 (Mode 7)')}</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <WaterEnvDiagram
                    type="water_hardy_cross"
                    lang={uiLang}
                    params={{
                      Q_in_Ls: hcQin,
                      D_main_mm: hcDMain,
                      D_branch_mm: Math.max(100, Math.round(hcDMain * 0.68)),
                      L_loop_m: 400,
                      C_hw: 120,
                      c_wave_mps: hcCWave,
                      t_close_s: hcTClose,
                    }}
                  />
                </div>
              </div>
            )}
          </section>

          {/* All 8 Live Virtual Labs */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="uni-h3">
                  {t('آزمایشگاه‌های محاسباتی و شبیه‌سازهای آب', 'Water & Environmental Virtual Labs')}
                </h3>
                <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] mt-1">
                  {t(
                    '۷ حالت فعال در ابزار ۲۵ (`water_env_lab`) به‌علاوه ابزار مشترک ۱۲ (`pressure_vessel`).',
                    'Seven interactive modes in Tool #25 (`water_env_lab`) plus shared Tool #12 (`pressure_vessel`).'
                  )}
                </p>
              </div>
              <UniversityFilterStrip
                options={[
                  { id: 'all', label: t('همه (۸)', 'All (8)') },
                  { id: 'group_b', label: t('هیدرولیک', 'Hydraulics') },
                  { id: 'group_c', label: t('هیدرولوژی', 'Hydrology') },
                  { id: 'group_d', label: t('تصفیه آب', 'Treatment') },
                  { id: 'group_f', label: t('محیط‌زیست', 'Environment') },
                  { id: 'group_g', label: t('شبکه', 'Networks') },
                ]}
                activeId={labGroupFilter}
                onChange={setLabGroupFilter}
                ariaLabel={t('فیلتر گروه آزمایشگاه', 'Filter lab group')}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredLabs.map((lab, idx) => (
                <div
                  key={lab.id}
                  className={`rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 flex flex-col justify-between gap-3 ${getBalancedMd2Lg3Span(idx, filteredLabs.length)}`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                      <span dir="ltr" className="font-mono-tabular font-bold text-[#007AFF]">
                        LAB-{String(lab.labNum).padStart(2, '0')}
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        {t('فعال و آماده محاسبه', 'Live Solver')}
                      </span>
                    </div>
                    <h4 className="font-bold text-sm text-[#173B59] dark:text-[#E6EDF3]">
                      {t(lab.titleFa, lab.titleEn)}
                    </h4>
                    <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                      <RichMathText text={t(lab.goalFa, lab.goalEn)} />
                    </p>
                    <p className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
                      <RichMathText text={t(`ورودی‌ها: ${lab.parametersFa}`, `Inputs: ${lab.parametersEn}`)} />
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t uni-divider">
                    <button
                      type="button"
                      onClick={() => onOpenCalculatorMode(lab.calcId, lab.waterMode)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#007AFF] text-white text-xs font-semibold hover:bg-[#0066D6] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Calculator className="w-3.5 h-3.5" />
                      <span>{t('اجرای آزمایشگاه', 'Launch Lab')}</span>
                    </button>
                    {lessonsMap[lab.hostLessonId] && (
                      <button
                        type="button"
                        onClick={() => onOpenLesson(lab.hostLessonId)}
                        className="text-xs font-semibold text-[#173B59] dark:text-[#7DB4DD] hover:underline whitespace-nowrap shrink-0"
                      >
                        {t('درس مرتبط', 'Related Lesson')}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Practical Lab & Field Measurement Protocols */}
          <div className="space-y-4 pt-3 border-t uni-divider">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="uni-h3 flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-[#007AFF] shrink-0" />
                  <span>{t('راهنمای آزمایش‌های عملی، هیدرومتری و ایمنی آزمایشگاه', 'Practical Lab, Hydrometry & QA/Safety Protocols')}</span>
                </h3>
                <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] mt-1">
                  {t(
                    'دستورالعمل استاندارد اندازه‌گیری در آزمایشگاه هیدرولیک، رودخانه و شیمی آب (همراه با نکات کالیبراسیون و ایمنی).',
                    'Standard procedures for hydraulics flume/pipe labs, field river gauging, and water-quality jar/BOD tests.'
                  )}
                </p>
              </div>
              <UniversityFilterStrip
                options={[
                  { id: 'all', label: t('همه (۵)', 'All (5)') },
                  { id: 'hydraulics', label: t('هیدرولیک', 'Hydraulics') },
                  { id: 'hydrometry', label: t('هیدرومتری', 'Hydrometry') },
                  { id: 'water_quality', label: t('کیفیت آب', 'Water Quality') },
                ]}
                activeId={protocolCategory}
                onChange={setProtocolCategory}
                ariaLabel={t('فیلتر دستورالعمل آزمایشگاهی', 'Filter practical lab protocols')}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredProtocols.map((proto, idx) => (
                <article
                  key={proto.id}
                  className={`rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 flex flex-col justify-between gap-3 ${getBalancedTwoColSpan(idx, filteredProtocols.length)}`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                      <span dir="ltr" className="font-mono-tabular font-bold text-[#007AFF]">{proto.code}</span>
                      <span className="truncate">{t(proto.instrumentsFa.split('،')[0], proto.instrumentsEn.split(',')[0])}</span>
                    </div>
                    <h4 className="font-bold text-sm text-[#173B59] dark:text-[#E6EDF3]">
                      {t(proto.titleFa, proto.titleEn)}
                    </h4>
                    <p className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
                      <strong className="text-[#173B59] dark:text-[#E6EDF3]">{t('تجهیزات: ', 'Equipment: ')}</strong>
                      {t(proto.instrumentsFa, proto.instrumentsEn)}
                    </p>
                    <ol className="space-y-1 text-xs text-[#4A6170] dark:text-[#B9C8D3] list-decimal ps-4 leading-relaxed">
                      {(langMode === 'en' ? proto.procedureEn : proto.procedureFa).map((step, sIdx) => (
                        <li key={sIdx}>
                          <RichMathText text={step} />
                        </li>
                      ))}
                    </ol>
                    <div className="rounded-lg bg-[#FEF3C7]/55 dark:bg-[#78350F]/20 border border-[#D97706]/30 p-2.5 text-[11px] text-[#92400E] dark:text-[#FCD34D] leading-relaxed">
                      <strong>{t('کنترل کیفیت و ایمنی: ', 'QA & Safety: ')}</strong>
                      <RichMathText text={t(proto.qaSafetyFa, proto.qaSafetyEn)} />
                    </div>
                  </div>
                  {lessonsMap[proto.hostLessonId] && (
                    <div className="pt-2 border-t uni-divider">
                      <button
                        type="button"
                        onClick={() => onOpenLesson(proto.hostLessonId)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007AFF] hover:underline"
                      >
                        <span>{t('مطالعه مبانی نظری در درس مرتبط', 'Review Theory in Linked Lesson')}</span>
                        {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>

          {/* Integrated Capstone Case Studies */}
          <div className="space-y-4 pt-3 border-t uni-divider">
            <div>
              <h3 className="uni-h3">
                {t('پروژه‌های جامع طراحی و ممیزی مهندسی (داده‌های آموزشی فرضی)', 'Integrated Engineering Capstones (Synthetic Educational Datasets)')}
              </h3>
              <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] mt-1">
                {t(
                  'هر پروژه جامع، ضوابط رسمی ایران را با گردش‌کار نرم‌افزاری و کنترل دستی ابزار ۲۵ پیوند می‌دهد (داده‌های عددی جهت آموزش فرضی هستند).',
                  'Each capstone combines official design criteria, open-source workflows, and Tool #25 verification using explicitly labeled synthetic datasets.'
                )}
              </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {FAC08_CAPSTONE_CASES.map((cap, idx) => (
                <article
                  key={cap.id}
                  className={`rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 flex flex-col justify-between gap-3 ${getBalancedMd2Lg3Span(idx, FAC08_CAPSTONE_CASES.length)}`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
                      <span dir="ltr" className="font-mono-tabular font-bold text-[#007AFF]">{cap.code}</span>
                      <span className="font-semibold text-[#B45309] dark:text-[#F59E0B]">
                        {t('داده آموزشی فرضی', 'Synthetic Dataset')}
                      </span>
                    </div>
                    <h4 className="font-bold text-sm text-[#173B59] dark:text-[#E6EDF3] leading-snug">
                      {t(cap.titleFa, cap.titleEn)}
                    </h4>
                    <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                      {t(cap.scenarioFa, cap.scenarioEn)}
                    </p>
                    <p className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
                      <strong className="text-[#173B59] dark:text-[#E6EDF3]">{t('مرجع ضوابط: ', 'Code Basis: ')}</strong>
                      {t(cap.standardsCitedFa, cap.standardsCitedEn)}
                    </p>
                    <ul className="space-y-1 text-xs text-[#4A6170] dark:text-[#B9C8D3] list-disc ps-4 leading-relaxed">
                      {(langMode === 'en' ? cap.deliverablesEn : cap.deliverablesFa).map((del, dIdx) => (
                        <li key={dIdx}>
                          <RichMathText text={del} />
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t uni-divider">
                    <button
                      type="button"
                      onClick={() => onOpenCalculatorMode('water_env_lab', cap.recommendedWaterMode)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#007AFF] text-white text-xs font-semibold hover:bg-[#0066D6] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Calculator className="w-3.5 h-3.5" />
                      <span>{t('شروع محاسبه در ابزار ۲۵', 'Run in Tool #25')}</span>
                    </button>
                    {cap.linkedLessonIds[0] && lessonsMap[cap.linkedLessonIds[0]] && (
                      <button
                        type="button"
                        onClick={() => onOpenLesson(cap.linkedLessonIds[0])}
                        className="text-xs font-semibold text-[#173B59] dark:text-[#7DB4DD] hover:underline whitespace-nowrap shrink-0"
                      >
                        {t('درسنامه مرجع', 'Reference Lesson')}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t uni-divider">
            <h3 className="uni-h3 flex items-center gap-2">
              <Wrench className="w-4 h-4 text-[#007AFF] shrink-0" />
              <span>{t('اکوسیستم نرم‌افزارهای آزاد مهندسی آب', 'Open Water Engineering Software Stack')}</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {FAC08_SOFTWARE_ECOSYSTEM.map((sw, idx) => (
                <div
                  key={sw.id}
                  className={`rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/70 dark:bg-[#0B1722]/70 p-4 flex flex-col justify-between gap-2.5 ${getBalancedMd2Lg3Span(idx, FAC08_SOFTWARE_ECOSYSTEM.length)}`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
                      <span>{sw.licenseType}</span>
                      <span dir="ltr" className="truncate">{sw.vendorOrOrg}</span>
                    </div>
                    <h4 dir="ltr" className="font-bold text-sm text-[#173B59] dark:text-[#E6EDF3]">
                      {sw.name}
                    </h4>
                    <p className="text-xs font-medium text-[#007AFF]">
                      {t(sw.domainFa, sw.domainEn)}
                    </p>
                    <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                      {t(sw.roleInFac08Fa, sw.roleInFac08En)}
                    </p>
                  </div>
                  <a
                    href={sw.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#007AFF] hover:underline pt-1"
                  >
                    <span>{t('مستندات رسمی', 'Official Documentation')}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 5: TECHNICAL GLOSSARY                                           */}
      {/* =================================================================== */}
      {activeTab === 'glossary' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder={t(
                  'جستجو در اصطلاحات فارسی یا انگلیسی (مثلاً مانینگ، SOR، فرود)...',
                  'Search glossary terms (e.g., Manning, SOR, Froude)...'
                )}
                className="w-full ps-9 pe-3 py-2 text-xs sm:text-sm rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-[#E6EDF3]"
              />
            </div>
            <UniversityFilterStrip
              options={GLOSSARY_CATEGORIES.map((c) => ({
                id: c.id,
                label: t(c.fa, c.en),
              }))}
              activeId={glossaryCategory}
              onChange={setGlossaryCategory}
              ariaLabel={t('دسته‌بندی واژه‌نامه', 'Glossary category filter')}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredGlossary.map((term, idx) => (
              <div
                key={term.id}
                className={`rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 space-y-2.5 ${getBalancedMd2Lg3Span(idx, filteredGlossary.length)}`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
                  <span>
                    {t(
                      GLOSSARY_CATEGORIES.find((c) => c.id === term.category)?.fa || '',
                      GLOSSARY_CATEGORIES.find((c) => c.id === term.category)?.en || ''
                    )}
                  </span>
                  {term.unit && (
                    <span dir="ltr" className="font-mono-tabular">
                      {term.unit}
                    </span>
                  )}
                </div>
                <h4 className="font-bold text-sm text-[#173B59] dark:text-[#E6EDF3]">
                  {t(term.termFa, term.termEn)}
                </h4>
                <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                  <RichMathText text={t(term.definitionFa, term.definitionEn)} />
                </p>
                {term.formulaLatex && (
                  <div className="pt-2 border-t uni-divider overflow-x-auto">
                    <TextbookMath expr={term.formulaLatex} displayMode size="sm" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 6: VERIFIED SOURCES & IRANIAN STANDARDS AUDIT                   */}
      {/* =================================================================== */}
      {activeTab === 'library' && (
        <div className="space-y-6">
          {/* Iranian Codes Audit Matrix */}
          <div className="space-y-3">
            <div>
              <h3 className="uni-h3">
                {t('ممیزی ضوابط و استانداردهای رسمی ایران (با اصلاح نشریات منسوخ)', 'Iranian Codes & Source Hygiene Audit')}
              </h3>
              <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] mt-1">
                {t(
                  'تفکیک ضوابط معتبر (۳-۱۱۷، ضابطه ۱۱۸، نشریه ۲۸۲، ۱۰۵۳/۱۰۱۱) و حذف ارجاعات نادرست به ۵۲۵ (روانگرایی خاک) و ۱۲۲.',
                  'Distinguishes active enforceable codes (Pub. 3-117, Code 118, Pub. 282, INSO 1053/1011) and prevents misattribution of Pub. 525/122.'
                )}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {FAC08_IRAN_STANDARDS_AUDIT.map((std, idx) => (
                <div
                  key={std.id}
                  className={`rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 space-y-2 ${getBalancedMd2Lg3Span(idx, FAC08_IRAN_STANDARDS_AUDIT.length)}`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#007AFF]">{std.code}</span>
                    <span className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF] truncate">
                      {t(std.authorityFa, std.authorityEn)}
                    </span>
                  </div>
                  <h4 className="font-bold text-xs sm:text-sm text-[#173B59] dark:text-[#E6EDF3]">
                    {t(std.titleFa, std.titleEn)}
                  </h4>
                  <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                    {t(std.statusNoteFa, std.statusNoteEn)}
                  </p>
                  <p className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF] pt-1 border-t uni-divider">
                    {t(std.scopeFa, std.scopeEn)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Searchable Audited Bibliography */}
          <div className="space-y-3 pt-2 border-t uni-divider">
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                <input
                  type="search"
                  value={libQuery}
                  onChange={(e) => setLibQuery(e.target.value)}
                  placeholder={t(
                    'جستجو در منابع بین‌المللی و ملی (WHO, MIT, TU Delft, EPANET, ۱۱۸)...',
                    'Search bibliography (WHO, MIT, TU Delft, EPANET, Code 118)...'
                  )}
                  className="w-full ps-9 pe-3 py-2 text-xs sm:text-sm rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-[#E6EDF3]"
                />
              </div>
              <UniversityFilterStrip
                options={[
                  { id: 'all', label: t('همه انواع', 'All Types') },
                  { id: 'Open Courseware', label: t('دوره آزاد (OCW)', 'OCW') },
                  { id: 'Official Agency Portal', label: t('نهاد رسمی/داده', 'Agency Portal') },
                  { id: 'Design Code / Manual', label: t('آیین‌نامه/ضابطه', 'Design Code') },
                ]}
                activeId={libTypeFilter}
                onChange={setLibTypeFilter}
                ariaLabel={t('فیلتر نوع منبع', 'Filter source type')}
              />
              <UniversityFilterStrip
                options={[
                  { id: 'all', label: t('همه زبان‌ها', 'All') },
                  { id: 'FA', label: 'فارسی' },
                  { id: 'EN', label: 'EN' },
                ]}
                activeId={libLangFilter}
                onChange={setLibLangFilter}
                ariaLabel={t('فیلتر زبان منبع', 'Filter source language')}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredBibliography.map((bib, idx) => (
                <div
                  key={bib.id}
                  className={`rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 flex flex-col justify-between gap-2.5 ${getBalancedLgTwoColSpan(idx, filteredBibliography.length)}`}
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
                      <span className="font-semibold text-[#173B59] dark:text-[#7DB4DD]">
                        {bib.sourceType}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{bib.accessType}</span>
                      <span aria-hidden="true">·</span>
                      <span dir="ltr" className="font-mono-tabular">
                        {bib.verifiedDate}
                      </span>
                    </div>
                    <h4 className="font-bold text-sm text-[#173B59] dark:text-[#E6EDF3] leading-snug">
                      {bib.title}
                    </h4>
                    <p className="text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                      {bib.authorsOrOrg} · {bib.edition}
                    </p>
                    <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                      {t(bib.topicsFa, bib.topicsEn)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t uni-divider text-xs">
                    <span dir="ltr" className="font-mono-tabular text-[11px] text-[#4A6170] dark:text-[#9CB0BF] truncate">
                      {bib.isbnOrDoi}
                    </span>
                    <a
                      href={bib.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#007AFF] hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>{t('درگاه رسمی', 'Official Site')}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 7: STUDY WORKSPACE (BOOKMARKS, NOTES & COMPLETION)              */}
      {/* =================================================================== */}
      {activeTab === 'study' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Droplets className="w-5 h-5 text-[#007AFF] shrink-0" />
              <div className="text-xs sm:text-sm">
                <div className="font-bold text-[#173B59] dark:text-[#E6EDF3]">
                  {t(
                    `${completedCount} از ${activeLessonCount} درس فعال تکمیل شده (${bookmarks.length} نشانک · ${Object.keys(notes).length} یادداشت)`,
                    `${completedCount}/${activeLessonCount} active lessons completed (${bookmarks.length} bookmarks · ${Object.keys(notes).length} notes)`
                  )}
                </div>
                <div className="text-[11px] text-[#4A6170] dark:text-[#B9C8D3]">
                  {t(
                    'پیشرفت شما به‌صورت محلی در مرورگر ذخیره می‌شود و با خروجی JSON صفحه اصلی همگام است.',
                    'Progress persists locally in your browser and exports cleanly with JSON backup.'
                  )}
                </div>
              </div>
            </div>
          </div>

          {recommendedNextModules.length > 0 && (
            <div className="rounded-xl border border-[#007AFF]/25 bg-white dark:bg-[#122333] p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#173B59] dark:text-[#E6EDF3]">
                <Sparkles className="w-4 h-4 text-[#007AFF] shrink-0" />
                <span>{t('گام بعدی پیشنهادی بر اساس پیش‌نیازهای گذرانده‌شده', 'Recommended Next Lessons (Prerequisites Satisfied)')}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {recommendedNextModules.map((mod) => (
                  <div
                    key={mod.code}
                    className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/70 dark:bg-[#0B1722]/70 p-3 flex flex-col justify-between gap-2"
                  >
                    <div className="space-y-1">
                      <div dir="ltr" className="font-mono-tabular text-[11px] font-bold text-[#007AFF]">{mod.code}</div>
                      <div className="text-xs font-bold text-[#173B59] dark:text-[#E6EDF3] leading-snug">
                        {t(mod.titleFa, mod.titleEn)}
                      </div>
                    </div>
                    {mod.activeLessonId && (
                      <button
                        type="button"
                        onClick={() => onOpenLesson(mod.activeLessonId!)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#007AFF] hover:underline self-start"
                      >
                        <span>{t('شروع این درس', 'Start Lesson')}</span>
                        {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fac08Lessons.map((les, idx) => {
              const isDone = completed.includes(les.subtopicId);
              const isSaved = bookmarks.includes(les.subtopicId);
              const currentNote = notes[les.subtopicId] || '';
              const isEditing = editingNoteId === les.subtopicId;
              return (
                <div
                  key={les.subtopicId}
                  className={`rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 flex flex-col justify-between gap-3 ${getBalancedTwoColSpan(idx, fac08Lessons.length)}`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span dir="ltr" className="font-mono-tabular text-xs font-bold text-[#007AFF]">
                        {les.code}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setBookmarks(toggleLessonBookmark(les.subtopicId).filter((x) => x.startsWith('f8_')))}
                          className={`inline-flex items-center gap-1 text-xs font-medium ${
                            isSaved ? 'text-[#B45309] dark:text-[#F59E0B]' : 'text-slate-400 hover:text-slate-600'
                          }`}
                          aria-label={t('نشانک درس', 'Toggle bookmark')}
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setCompleted(toggleLessonCompleted(les.subtopicId).filter((x) => x.startsWith('f8_')))}
                          className={`inline-flex items-center gap-1 text-xs font-semibold ${
                            isDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 hover:text-slate-600'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{isDone ? t('تکمیل شد', 'Done') : t('ثبت تکمیل', 'Mark Done')}</span>
                        </button>
                      </div>
                    </div>

                    <h4 className="font-bold text-sm text-[#173B59] dark:text-[#E6EDF3]">
                      {t(les.titleFa, les.titleEn)}
                    </h4>

                    {isEditing ? (
                      <div className="space-y-2">
                        <textarea
                          rows={3}
                          value={editingNoteDraft}
                          onChange={(e) => setEditingNoteDraft(e.target.value)}
                          placeholder={t('یادداشت مهندسی خود را بنویسید...', 'Write your study note...')}
                          className="w-full p-2 text-xs rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-[#E6EDF3]"
                        />
                        <div className="flex items-center gap-2">
                          <UniversityGlassButton
                            material="tinted"
                            className="bg-[#007AFF] text-white"
                            size="sm"
                            onClick={() => {
                              const next = saveLessonNote(les.subtopicId, editingNoteDraft);
                              const filtered: Record<string, string> = {};
                              for (const [k, v] of Object.entries(next)) {
                                if (k.startsWith('f8_')) filtered[k] = v;
                              }
                              setNotes(filtered);
                              setEditingNoteId(null);
                            }}
                          >
                            {t('ذخیره یادداشت', 'Save Note')}
                          </UniversityGlassButton>
                          <UniversityGlassButton
                            material="clear"
                            size="sm"
                            onClick={() => setEditingNoteId(null)}
                          >
                            {t('انصراف', 'Cancel')}
                          </UniversityGlassButton>
                        </div>
                      </div>
                    ) : currentNote ? (
                      <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] bg-[#F4F6F8] dark:bg-[#0B1722] rounded-lg p-2.5">
                        {currentNote}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t uni-divider">
                    <button
                      type="button"
                      onClick={() => onOpenLesson(les.subtopicId)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007AFF] hover:underline"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{t('باز کردن درس', 'Open Lesson')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNoteId(les.subtopicId);
                        setEditingNoteDraft(currentNote);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#4A6170] dark:text-[#B9C8D3] hover:text-[#007AFF]"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{currentNote ? t('ویرایش یادداشت', 'Edit Note') : t('افزودن یادداشت', 'Add Note')}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </UniversityHubShell>
  );
};
