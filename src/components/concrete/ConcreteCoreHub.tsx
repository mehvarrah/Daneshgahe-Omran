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
  GitCompareArrows,
  GraduationCap,
  Library,
  Lightbulb,
  Map as MapIcon,
  RotateCcw,
  Search,
  ShieldAlert,
  Wrench,
  XCircle,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  getBalancedLgTwoColSpan,
  getBalancedMd2Lg3Span,
  getBalancedTwoColSpan,
  UniversityHubHeader,
  UniversityHubShell,
  UniversityTabBar,
} from '../ui/UniversityUiPrimitives';
import { UniversityGlassButton } from '../university-glass';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';
import type { StandardUniversityLesson } from '../../data/university_lessons_types';
import type { FacultyAssetTarget } from '../../data/university_faculties';
import type { ConcreteModeId } from '../../lib/concrete/concrete_calculator';
import {
  FAC05_BIBLIOGRAPHY,
  FAC05_CORE_ORIENTATION,
  FAC05_CURRICULUM_MODULES,
  FAC05_CURRICULUM_PARTS,
  FAC05_GLOSSARY,
  FAC05_LAST_SCIENTIFIC_REVIEW,
  FAC05_PRACTICAL_PROJECTS_PLAN,
  FAC05_PREREQ_REFRESHERS,
  FAC05_QUALITY_RUBRIC_SPEC,
  FAC05_SOFTWARE_ECOSYSTEM,
  FAC05_STANDARDS_FAMILIES,
  FAC05_TRACK_BRIDGES,
  FAC05_TRACKS,
  FAC05_VIRTUAL_LABS_PLAN,
  type ConcreteTrackId,
  type Fac05DifficultyLevel,
  type Fac05GlossaryTerm,
} from '../../data/faculties/fac05/fac05_core_curriculum';

// Options shuffled + correct positions balanced (authored keys cluster in slot 1/2).
const READINESS_QUIZ = balanceBilingualQuiz(FAC05_CORE_ORIENTATION.readinessQuestions);
import {
  computeConcreteDualTrackProgress,
  readCompletedLessonIds,
  readLastStudiedLesson,
  readLessonBookmarks,
  readLessonNotes,
  saveLessonNote,
  STUDY_PROGRESS_EVENT,
  toggleLessonBookmark,
  toggleLessonCompleted,
} from '../../lib/learning/study_progress';

type ConcreteHubTabId =
  | 'orientation'
  | 'roadmap'
  | 'bridges'
  | 'labs'
  | 'glossary'
  | 'library'
  | 'study';

interface ConcreteCoreHubProps {
  langMode: LangMode;
  lessonsMap: Record<string, StandardUniversityLesson>;
  onOpenLesson: (lessonId: string) => void;
  onOpenCalculatorMode: (
    calcId: 'concrete_lab' | 'frame_2d',
    concreteMode?: ConcreteModeId
  ) => void;
  onNavigateAsset?: (target: FacultyAssetTarget) => void;
  initialTab?: ConcreteHubTabId;
}

const GLOSSARY_CATEGORIES: {
  id: 'all' | Fac05GlossaryTerm['category'];
  fa: string;
  en: string;
}[] = [
  { id: 'all', fa: 'همه حوزه‌ها', en: 'All' },
  { id: 'materials', fa: 'مصالح و سیمان', en: 'Materials' },
  { id: 'fresh_mix', fa: 'بتن تازه و اختلاط', en: 'Fresh & Mix' },
  { id: 'hardened_lab', fa: 'سخت‌شده و آزمایشگاه', en: 'Hardened & Lab' },
  { id: 'durability_special', fa: 'دوام و بتن ویژه', en: 'Durability & Special' },
  { id: 'rc_members', fa: 'اعضای بتن‌آرمه', en: 'RC Members' },
  { id: 'rc_seismic_advanced', fa: 'لرزه‌ای و پیشرفته', en: 'Seismic & Advanced' },
];

export const ConcreteCoreHub: React.FC<ConcreteCoreHubProps> = ({
  langMode,
  lessonsMap,
  onOpenLesson,
  onOpenCalculatorMode,
  onNavigateAsset,
  initialTab = 'orientation',
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [activeTab, setActiveTab] = useState<ConcreteHubTabId>(initialTab);

  // Orientation interactive state
  const [activeRefresherId, setActiveRefresherId] = useState<string>(
    FAC05_PREREQ_REFRESHERS[0].id
  );
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizChecked, setQuizChecked] = useState<boolean>(false);

  // Roadmap interactive filters
  const [roadmapTrack, setRoadmapTrack] = useState<'all' | ConcreteTrackId>('all');
  const [roadmapLevel, setRoadmapLevel] = useState<'all' | Fac05DifficultyLevel>('all');
  const [roadmapQuery, setRoadmapQuery] = useState<string>('');

  // Virtual labs filters
  const [labTrackFilter, setLabTrackFilter] = useState<'all' | ConcreteTrackId>('all');
  const [labStatusFilter, setLabStatusFilter] = useState<'all' | 'active_now' | 'planned'>('all');

  // Glossary filters
  const [glossaryQuery, setGlossaryQuery] = useState<string>('');
  const [glossaryCategory, setGlossaryCategory] = useState<'all' | Fac05GlossaryTerm['category']>(
    'all'
  );

  // Library, Standards & Lesson-by-Lesson Reference Matrix filters
  const [stdTrackFilter, setStdTrackFilter] = useState<
    'all' | 'concrete_tech' | 'rc_design' | 'both'
  >('all');
  const [libQuery, setLibQuery] = useState<string>('');
  const [libTypeFilter, setLibTypeFilter] = useState<
    'all' | 'Textbook' | 'Design Code / Manual' | 'Official Agency Portal' | 'Open Courseware'
  >('all');
  const [libLangFilter, setLibLangFilter] = useState<'all' | 'FA' | 'EN'>('all');
  const [libAccessFilter, setLibAccessFilter] = useState<
    | 'all'
    | 'Official Free / Open Access'
    | 'Commercial Print/eBook'
    | 'Subscription / Standards Body'
  >('all');
  const [matrixTrackFilter, setMatrixTrackFilter] = useState<'all' | ConcreteTrackId>('all');
  const [matrixQuery, setMatrixQuery] = useState<string>('');

  // Study workspace & localStorage persistence (100% compatible with existing f5_* IDs)
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [completed, setCompleted] = useState<string[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [lastLessonId, setLastLessonId] = useState<string | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteDraft, setEditingNoteDraft] = useState<string>('');
  const [projectTrackFilter, setProjectTrackFilter] = useState<
    'all' | 'concrete_tech' | 'integrated'
  >('all');

  useEffect(() => {
    const hydrate = () => {
      setBookmarks(readLessonBookmarks().filter((id) => id.startsWith('f5_')));
      setCompleted(readCompletedLessonIds().filter((id) => id.startsWith('f5_')));
      const allNotes = readLessonNotes();
      const fac05Notes: Record<string, string> = {};
      for (const [k, v] of Object.entries(allNotes)) {
        if (k.startsWith('f5_')) fac05Notes[k] = v;
      }
      setNotes(fac05Notes);
      const last = readLastStudiedLesson();
      setLastLessonId(last && last.facultyId === 'fac05' ? last.lessonId : null);
    };
    hydrate();
    if (typeof window !== 'undefined') {
      window.addEventListener(STUDY_PROGRESS_EVENT, hydrate);
      return () => window.removeEventListener(STUDY_PROGRESS_EVENT, hydrate);
    }
    return undefined;
  }, []);

  const dualProgress = useMemo(
    () => computeConcreteDualTrackProgress(completed, lessonsMap),
    [completed, lessonsMap]
  );

  const fac05Lessons = useMemo(
    () =>
      Object.values(lessonsMap)
        .filter((l) => l.facultyId === 'fac05')
        .sort((a, b) => a.code.localeCompare(b.code)),
    [lessonsMap]
  );

  const nextRecommendedLesson = useMemo(() => {
    const completedSet = new Set(completed);
    const orderedIds = [
      ...dualProgress.concreteTech.lessonIds,
      ...dualProgress.rcDesign.lessonIds,
    ];
    for (const id of orderedIds) {
      if (!completedSet.has(id) && lessonsMap[id]) return lessonsMap[id];
    }
    return lessonsMap.f5_cement_agg || fac05Lessons[0];
  }, [completed, dualProgress, lessonsMap, fac05Lessons]);

  const lastLessonObj = lastLessonId ? lessonsMap[lastLessonId] : undefined;

  const activeRefresher =
    FAC05_PREREQ_REFRESHERS.find((r) => r.id === activeRefresherId) ||
    FAC05_PREREQ_REFRESHERS[0];

  const quizScore = useMemo(() => {
    let correct = 0;
    for (const q of READINESS_QUIZ) {
      if (quizAnswers[q.id] === q.correctIndex) correct += 1;
    }
    return correct;
  }, [quizAnswers]);

  const filteredModules = useMemo(() => {
    const q = roadmapQuery.trim().toLowerCase();
    return FAC05_CURRICULUM_MODULES.filter((mod) => {
      if (roadmapTrack !== 'all' && mod.track !== roadmapTrack) return false;
      if (roadmapLevel !== 'all' && mod.level !== roadmapLevel) return false;
      if (!q) return true;
      return (
        mod.code.toLowerCase().includes(q) ||
        mod.titleFa.toLowerCase().includes(q) ||
        mod.titleEn.toLowerCase().includes(q) ||
        mod.summaryFa.toLowerCase().includes(q) ||
        mod.partLabelFa.toLowerCase().includes(q) ||
        mod.partLabelEn.toLowerCase().includes(q)
      );
    });
  }, [roadmapTrack, roadmapLevel, roadmapQuery]);

  const groupedParts = useMemo(() => {
    const modByPart = new Map<string, typeof filteredModules>();
    for (const mod of filteredModules) {
      const list = modByPart.get(mod.partId) || [];
      list.push(mod);
      modByPart.set(mod.partId, list);
    }
    return FAC05_CURRICULUM_PARTS.filter((p) => modByPart.has(p.id)).map((part) => ({
      part,
      modules: modByPart.get(part.id) || [],
    }));
  }, [filteredModules]);

  const filteredLabs = useMemo(() => {
    return FAC05_VIRTUAL_LABS_PLAN.filter((lab) => {
      if (labTrackFilter !== 'all' && lab.track !== labTrackFilter) return false;
      if (labStatusFilter === 'active_now' && lab.status === 'planned') return false;
      if (labStatusFilter === 'planned' && lab.status !== 'planned') return false;
      return true;
    });
  }, [labTrackFilter, labStatusFilter]);

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    return FAC05_GLOSSARY.filter((item) => {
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

  const bibById = useMemo(() => {
    const map = new Map<string, (typeof FAC05_BIBLIOGRAPHY)[number]>();
    for (const entry of FAC05_BIBLIOGRAPHY) {
      map.set(entry.id, entry);
    }
    return map;
  }, []);

  const lessonsByBibId = useMemo(() => {
    const map = new Map<string, StandardUniversityLesson[]>();
    for (const lesson of fac05Lessons) {
      const ids = lesson.academicExt?.bibliographyIds || [];
      for (const bid of ids) {
        const list = map.get(bid) || [];
        list.push(lesson);
        map.set(bid, list);
      }
    }
    return map;
  }, [fac05Lessons]);

  const filteredStandards = useMemo(() => {
    if (stdTrackFilter === 'all') return FAC05_STANDARDS_FAMILIES;
    return FAC05_STANDARDS_FAMILIES.filter((std) => std.track === stdTrackFilter);
  }, [stdTrackFilter]);

  const filteredLibrary = useMemo(() => {
    const q = libQuery.trim().toLowerCase();
    return FAC05_BIBLIOGRAPHY.filter((entry) => {
      if (libTypeFilter !== 'all' && entry.sourceType !== libTypeFilter) return false;
      if (libLangFilter !== 'all' && entry.language !== libLangFilter) return false;
      if (libAccessFilter !== 'all' && entry.accessType !== libAccessFilter) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.authorsOrOrg.toLowerCase().includes(q) ||
        entry.publisher.toLowerCase().includes(q) ||
        entry.topicsFa.toLowerCase().includes(q) ||
        entry.topicsEn.toLowerCase().includes(q)
      );
    });
  }, [libQuery, libTypeFilter, libLangFilter, libAccessFilter]);

  const filteredLessonMatrix = useMemo(() => {
    const q = matrixQuery.trim().toLowerCase();
    return fac05Lessons.filter((lesson) => {
      const isTech = dualProgress.concreteTech.lessonIds.includes(lesson.subtopicId);
      if (matrixTrackFilter === 'concrete_tech' && !isTech) return false;
      if (matrixTrackFilter === 'rc_design' && isTech) return false;
      if (!q) return true;
      const bibTitles = (lesson.academicExt?.bibliographyIds || [])
        .map((id) => bibById.get(id)?.title || '')
        .join(' ')
        .toLowerCase();
      return (
        lesson.code.toLowerCase().includes(q) ||
        lesson.titleFa.toLowerCase().includes(q) ||
        lesson.titleEn.toLowerCase().includes(q) ||
        bibTitles.includes(q)
      );
    });
  }, [fac05Lessons, dualProgress, matrixTrackFilter, matrixQuery, bibById]);

  const libraryAuditSummary = useMemo(() => {
    const mappedLessonsCount = fac05Lessons.filter(
      (l) => (l.academicExt?.bibliographyIds?.length || 0) >= 3
    ).length;
    const citedBibCount = FAC05_BIBLIOGRAPHY.filter(
      (b) => (lessonsByBibId.get(b.id)?.length || 0) >= 1
    ).length;
    const totalCitations = fac05Lessons.reduce(
      (sum, l) => sum + (l.academicExt?.bibliographyIds?.length || 0),
      0
    );
    return { mappedLessonsCount, citedBibCount, totalCitations };
  }, [fac05Lessons, lessonsByBibId]);

  const filteredProjects = useMemo(() => {
    if (projectTrackFilter === 'all') return FAC05_PRACTICAL_PROJECTS_PLAN;
    return FAC05_PRACTICAL_PROJECTS_PLAN.filter((p) => p.track === projectTrackFilter);
  }, [projectTrackFilter]);

  const facultyQualityAudit = useMemo(() => {
    let minScore = 100;
    let maxScore = 0;
    let sumScore = 0;
    let passingCount = 0;
    let workedExamplesCount = 0;
    let practiceCount = 0;
    let walkthroughCount = 0;
    let caseStudyCount = 0;
    let formulasCount = 0;

    for (const lesson of fac05Lessons) {
      const r = lesson.academicExt?.qualityRubric;
      const score = r
        ? r.depth25 + r.fromZero20 + r.examples15 + r.practical15 + r.refs10 + r.practice10 + r.ux5
        : 0;
      if (score < minScore) minScore = score;
      if (score > maxScore) maxScore = score;
      sumScore += score;
      if (score >= FAC05_QUALITY_RUBRIC_SPEC.passingScore) passingCount += 1;
      workedExamplesCount += 1 + (lesson.academicExt?.tieredExamples?.length || 0);
      practiceCount +=
        (lesson.exercises?.length || 0) + (lesson.academicExt?.tieredExercises?.length || 0);
      walkthroughCount += lesson.academicExt?.interactiveWalkthroughs?.length || 0;
      caseStudyCount += lesson.academicExt?.caseStudies?.length || 0;
      formulasCount += lesson.formulas?.length || 0;
    }

    const avgScore = fac05Lessons.length > 0 ? sumScore / fac05Lessons.length : 0;
    const upgradedModules = FAC05_CURRICULUM_MODULES.filter((m) => m.status === 'upgraded').length;
    const activeLabs = FAC05_VIRTUAL_LABS_PLAN.filter((l) => l.status === 'existing_core').length;

    return {
      minScore: fac05Lessons.length > 0 ? minScore : 0,
      maxScore,
      avgScore: Number(avgScore.toFixed(1)),
      passingCount,
      workedExamplesCount,
      practiceCount,
      walkthroughCount,
      caseStudyCount,
      formulasCount,
      upgradedModules,
      activeLabs,
    };
  }, [fac05Lessons]);

  const jumpToModule = (code: string) => {
    const target = FAC05_CURRICULUM_MODULES.find((m) => m.code === code);
    setRoadmapTrack(target ? target.track : 'all');
    setRoadmapLevel('all');
    setRoadmapQuery(code);
    setActiveTab('roadmap');
  };

  const levelLabel = (lvl: Fac05DifficultyLevel) => {
    if (lvl === 'beginner') return uiLang === 'fa' ? 'مقدماتی' : 'Beginner';
    if (lvl === 'intermediate') return uiLang === 'fa' ? 'متوسط' : 'Intermediate';
    return uiLang === 'fa' ? 'پیشرفته' : 'Advanced';
  };

  const tabs: { id: ConcreteHubTabId; fa: string; en: string; icon: React.ReactNode }[] = [
    {
      id: 'orientation',
      fa: 'شروع از صفر و آمادگی',
      en: 'Zero-Prereq & Quiz',
      icon: <GraduationCap className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'roadmap',
      fa: 'نقشه دو مسیره (۴۵)',
      en: 'Dual-Track Map (45)',
      icon: <MapIcon className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'bridges',
      fa: 'پیوند دو مسیر',
      en: 'Track Bridges',
      icon: <GitCompareArrows className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'labs',
      fa: 'آزمایشگاه‌ها (۱۹)',
      en: '19 Virtual Labs',
      icon: <FlaskConical className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'glossary',
      fa: 'واژه‌نامه',
      en: 'Glossary',
      icon: <BookMarked className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'library',
      fa: 'منابع و آیین‌نامه',
      en: 'Refs & Codes',
      icon: <Library className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'study',
      fa: 'مطالعه و پروژه‌ها',
      en: 'Study & Projects',
      icon: <FileText className="w-4 h-4 shrink-0" />,
    },
  ];

  const ArrowNext = isRtl ? ArrowLeft : ArrowRight;

  return (
    <UniversityHubShell
      id="concrete-core-hub"
      dir={isRtl ? 'rtl' : 'ltr'}
      ariaLabel={t('مرکز جامع آموزش دانشگاهی بتن', 'Concrete Academic Hub')}
    >
      {/* =================================================================== */}
      {/* HEADER & DUAL-TRACK OVERVIEW (TWO STRICTLY INDEPENDENT TRACKS)      */}
      {/* =================================================================== */}
      <UniversityHubHeader
        code="CE-500"
        kickerLabel={t('دانشکده بتن · دو مسیر مستقل و هم‌پیوند', 'Concrete Faculty · Two Independent Linked Tracks')}
        reviewDate={FAC05_LAST_SCIENTIFIC_REVIEW}
        reviewLabel={t('بازبینی علمی', 'Reviewed')}
        metaSummary={t('۴۵ سرفصل · ۱۹ آزمایشگاه', '45 Modules · 19 Labs')}
        title={t(
          'مرکز جامع آموزش دانشگاهی بتن: تفکیک «تکنولوژی بتن» از «تحلیل و طراحی بتن‌آرمه»',
          'Concrete Academic Hub: Separating Concrete Technology from RC Analysis & Design'
        )}
        description={t(
          'این دو حوزه به‌هم‌پیوسته‌اند اما یک درس واحد نیستند: طراحی سازه جایگزین کنترل کیفیت مصالح و عمل‌آوری نیست، و آزمایش بتن نیز جایگزین تحلیل و طراحی سازه‌ای نمی‌شود. پیشرفت، دروس، آزمایشگاه‌ها و منابع هر مسیر مستقل دنبال می‌شود.',
          'These two disciplines are coupled yet distinct: structural design never replaces material QC and curing, and lab testing never replaces structural analysis. Track lessons, labs, references, and progress independently.'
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
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>
                  {uiLang === 'fa'
                    ? `ادامه مطالعه (${lastLessonObj.code})`
                    : `Resume (${lastLessonObj.code})`}
                </span>
                <ArrowNext className="w-3.5 h-3.5 shrink-0" />
              </UniversityGlassButton>
            ) : nextRecommendedLesson ? (
              <UniversityGlassButton
 size="md"
 material="tinted"
 onClick={() => onOpenLesson(nextRecommendedLesson.subtopicId)}
 className="bg-[#173B59] hover:bg-[#1F4E75] text-white font-bold"
 >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>
                  {uiLang === 'fa'
                    ? `شروع درس پیشنهادی (${nextRecommendedLesson.code})`
                    : `Start Lesson (${nextRecommendedLesson.code})`}
                </span>
                <ArrowNext className="w-3.5 h-3.5 shrink-0" />
              </UniversityGlassButton>
            ) : null}

            <UniversityGlassButton
 size="md"
 material="tinted"
 onClick={() => onOpenCalculatorMode('concrete_lab', 'mix_design')}
 className="bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0284C7] dark:hover:bg-[#0369A1]"
 >
              <Calculator className="w-4 h-4 shrink-0 text-white" />
              <span>{uiLang === 'fa' ? 'آزمایشگاه مهندسی بتن' : 'Concrete Engineering Lab'}</span>
            </UniversityGlassButton>
          </>
        }
      />

      {/* TWO INDEPENDENT TRACK CARDS (EQUAL HEIGHT, SEPARATE PROGRESS BARS) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        {/* TRACK A: CONCRETE TECHNOLOGY */}
        <div className="uni-inset p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 uni-kicker">
              <span className="font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                {uiLang === 'fa' ? 'مسیر الف · علوم و فناوری مصالح' : 'Track A · Material Science'}
              </span>
              <span className="font-mono-tabular">
                {uiLang === 'fa' ? '۲۴ سرفصل · ۹ بخش · ۱۰ آزمایشگاه' : '24 Modules · 9 Parts · 10 Labs'}
              </span>
            </div>
            <h3 className="uni-h3">
              {langMode === 'en'
                ? FAC05_TRACKS.concrete_tech.titleEn
                : FAC05_TRACKS.concrete_tech.titleFa}
            </h3>
            <p className="uni-body">
              {langMode === 'en'
                ? FAC05_TRACKS.concrete_tech.missionEn
                : FAC05_TRACKS.concrete_tech.missionFa}
            </p>
          </div>

          <div className="space-y-3 pt-3 border-t uni-divider">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="uni-muted font-medium">
                  {uiLang === 'fa'
                    ? 'پیشرفت دروس فعال تکنولوژی بتن'
                    : 'Active Concrete Tech Progress'}
                </span>
                <span dir="ltr" className="font-mono-tabular font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                  {dualProgress.concreteTech.completedCount} / {dualProgress.concreteTech.totalActiveLessons} ({dualProgress.concreteTech.percentActiveLessons}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#647783]/18 dark:bg-[#243B4E] overflow-hidden">
                <div
                  className="h-full bg-[#007AFF] transition-[width] duration-300"
                  style={{ width: `${dualProgress.concreteTech.percentActiveLessons}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <UniversityGlassButton
 size="md"
 material="tinted"
 onClick={() => {
 setRoadmapTrack('concrete_tech');
 setRoadmapQuery('');
 setActiveTab('roadmap');
 }}
 className="bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0284C7] dark:hover:bg-[#0369A1]"
 >
                <span>{uiLang === 'fa' ? 'مسیر ۲۴ سرفصل تکنولوژی' : '24 Tech Modules'}</span>
                <ArrowNext className="w-3.5 h-3.5 shrink-0" />
              </UniversityGlassButton>
              <UniversityGlassButton
 size="md"
 material="clear"
 tint={0.35}
 onClick={() => {
 setLabTrackFilter('concrete_tech');
 setActiveTab('labs');
 }}
 >
                {uiLang === 'fa' ? '۱۰ آزمایشگاه تکنولوژی' : '10 Tech Labs'}
              </UniversityGlassButton>
              {lessonsMap.f5_cement_agg && (
                <button
 type="button"
 onClick={() => onOpenLesson('f5_cement_agg')}
 className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
 >
                  {uiLang === 'fa' ? 'شروع درس CE-501' : 'Open CE-501'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* TRACK B: REINFORCED CONCRETE ANALYSIS & DESIGN */}
        <div className="uni-inset p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 uni-kicker">
              <span className="font-semibold text-[#173B59] dark:text-[#64B5FF]">
                {uiLang === 'fa' ? 'مسیر ب · مهندسی و طراحی سازه' : 'Track B · Structural Design'}
              </span>
              <span className="font-mono-tabular">
                {uiLang === 'fa' ? '۲۱ سرفصل · ۵ بخش · ۹ آزمایشگاه' : '21 Modules · 5 Stages · 9 Labs'}
              </span>
            </div>
            <h3 className="uni-h3">
              {langMode === 'en'
                ? FAC05_TRACKS.rc_design.titleEn
                : FAC05_TRACKS.rc_design.titleFa}
            </h3>
            <p className="uni-body">
              {langMode === 'en'
                ? FAC05_TRACKS.rc_design.missionEn
                : FAC05_TRACKS.rc_design.missionFa}
            </p>
          </div>

          <div className="space-y-3 pt-3 border-t uni-divider">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="uni-muted font-medium">
                  {uiLang === 'fa'
                    ? 'پیشرفت دروس فعال طراحی بتن‌آرمه'
                    : 'Active RC Design Progress'}
                </span>
                <span dir="ltr" className="font-mono-tabular font-semibold text-[#173B59] dark:text-[#64B5FF]">
                  {dualProgress.rcDesign.completedCount} / {dualProgress.rcDesign.totalActiveLessons} ({dualProgress.rcDesign.percentActiveLessons}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#647783]/18 dark:bg-[#243B4E] overflow-hidden">
                <div
                  className="h-full bg-[#173B59] dark:bg-[#0A84FF] transition-[width] duration-300"
                  style={{ width: `${dualProgress.rcDesign.percentActiveLessons}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <UniversityGlassButton
 size="md"
 material="tinted"
 onClick={() => {
 setRoadmapTrack('rc_design');
 setRoadmapQuery('');
 setActiveTab('roadmap');
 }}
 className="bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0284C7] dark:hover:bg-[#0369A1]"
 >
                <span>{uiLang === 'fa' ? 'مسیر ۲۱ سرفصل بتن‌آرمه' : '21 RC Modules'}</span>
                <ArrowNext className="w-3.5 h-3.5 shrink-0" />
              </UniversityGlassButton>
              <UniversityGlassButton
 size="md"
 material="clear"
 tint={0.35}
 onClick={() => {
 setLabTrackFilter('rc_design');
 setActiveTab('labs');
 }}
 >
                {uiLang === 'fa' ? '۹ آزمایشگاه بتن‌آرمه' : '9 RC Labs'}
              </UniversityGlassButton>
              {lessonsMap.f5_rc_behavior && (
                <button
 type="button"
 onClick={() => onOpenLesson('f5_rc_behavior')}
 className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
 >
                  {uiLang === 'fa' ? 'شروع درس CE-503' : 'Open CE-503'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* SEGMENTED HUB NAVIGATION TABS */}
      <UniversityTabBar
        tabs={tabs.map((tab) => ({
          id: tab.id,
          label: uiLang === 'fa' ? tab.fa : tab.en,
          icon: tab.icon,
        }))}
        activeId={activeTab}
        onChange={setActiveTab}
        ariaLabel={uiLang === 'fa' ? 'بخش‌های دانشکده بتن' : 'Concrete Faculty Sections'}
        isRtl={isRtl}
        idPrefix="fac05-tab"
      />

      {/* =================================================================== */}
      {/* TAB 1: ZERO-PREREQ ORIENTATION, REFRESHERS & DIAGNOSTIC QUIZ        */}
      {/* =================================================================== */}
      {activeTab === 'orientation' && (
        <div className="space-y-8">
          {/* 1A. Core Beginner Narrative */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-lg font-bold text-[#173B59] dark:text-white">
                {t('شروع از صفر: بتن چیست و مهندس بتن چه می‌کند؟', 'Starting From Zero: What Is Concrete?')}
              </h3>
              <p className="text-[15px] text-slate-700 dark:text-slate-300 leading-[1.9]">
                <RichMathText
                  text={
                    langMode === 'en'
                      ? FAC05_CORE_ORIENTATION.whatAndWhyEn
                      : FAC05_CORE_ORIENTATION.whatAndWhyFa
                  }
                />
              </p>
              <p className="text-[15px] text-slate-700 dark:text-slate-300 leading-[1.9]">
                <RichMathText
                  text={
                    langMode === 'en'
                      ? FAC05_CORE_ORIENTATION.whatEngineerDoesEn
                      : FAC05_CORE_ORIENTATION.whatEngineerDoesFa
                  }
                />
              </p>

              <div className="pt-2 space-y-2.5">
                <h4 className="text-sm font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>{t('تشبیه‌های ملموس و پاسخ پرسش‌های پایه مبتدی', 'Everyday Analogies & Beginner Answers')}</span>
                </h4>
                <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {(langMode === 'en'
                    ? FAC05_CORE_ORIENTATION.everydayExamplesEn
                    : FAC05_CORE_ORIENTATION.everydayExamplesFa
                  ).map((item, idx) => (
                    <li
                      key={idx}
                      className="rounded-lg bg-slate-50 dark:bg-[#0B1722] border border-slate-200/70 dark:border-slate-800 px-4 py-3"
                    >
                      <RichMathText text={item} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Side Column: Foundational Vocabulary & Real Applications */}
            <div className="space-y-5">
              <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-3">
                <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                  {t('۶ مفهوم کلیدی پیش از شروع', '6 Foundational Terms')}
                </h4>
                <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
                  {FAC05_CORE_ORIENTATION.foundationalTerms.map((term, idx) => (
                    <div key={idx} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                      <div className="text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
                        <RichMathText text={langMode === 'en' ? term.termEn : term.termFa} />
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        <RichMathText text={langMode === 'en' ? term.defEn : term.defFa} />
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2.5">
                <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                  {t('ارتباط با سایر دانشکده‌های عمران', 'Links Across Civil Engineering')}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <RichMathText
                    text={
                      langMode === 'en'
                        ? FAC05_CORE_ORIENTATION.civilBranchesConnectionEn
                        : FAC05_CORE_ORIENTATION.civilBranchesConnectionFa
                    }
                  />
                </p>
              </div>
            </div>
          </div>

          {/* 1B. Prerequisite Refreshers (P1..P4) */}
          <div className="pt-6 border-t border-[#647783]/22 dark:border-[#243B4E] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <h3 className="text-base font-bold text-[#173B59] dark:text-white">
                  {t(
                    'مرور سریع پیش‌نیازهای دبیرستان (شیمی، یکاهای SI، استاتیک و آمار)',
                    'High-School Prerequisite Refreshers (Chemistry, SI Units, Statics & Stats)'
                  )}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t(
                    'اگر هر مفهومی از شیمی، فیزیک یا آمار را فراموش کرده‌اید، پیش از ورود به دروس از همین‌جا مرور کنید.',
                    'Review high-school chemistry, units, equilibrium, or statistics before entering the modules.'
                  )}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {FAC05_PREREQ_REFRESHERS.map((ref) => (
                  <button
 key={ref.id}
 type="button"
 onClick={() => setActiveRefresherId(ref.id)}
 className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
 activeRefresher.id === ref.id
 ? 'bg-[#173B59] text-white'
 : 'bg-slate-100 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
 }`}
 >
                    {ref.num} · {uiLang === 'fa' ? ref.titleFa.split(':')[0] : ref.titleEn.split(':')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="space-y-3">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  <span>{activeRefresher.num}</span>
                  <span aria-hidden="true"> · </span>
                  <span>
                    {langMode === 'en'
                      ? activeRefresher.highSchoolSourceEn
                      : activeRefresher.highSchoolSourceFa}
                  </span>
                </div>
                <h4 className="text-base font-bold text-[#173B59] dark:text-white">
                  {langMode === 'en' ? activeRefresher.titleEn : activeRefresher.titleFa}
                </h4>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  <RichMathText
                    text={langMode === 'en' ? activeRefresher.whyNeededEn : activeRefresher.whyNeededFa}
                  />
                </p>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed list-disc ps-5">
                  {(langMode === 'en'
                    ? activeRefresher.conceptsEn
                    : activeRefresher.conceptsFa
                  ).map((c, i) => (
                    <li key={i}>
                      <RichMathText text={c} />
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <div className="rounded-lg border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 space-y-2">
                  <div className="text-xs font-semibold text-[#173B59] dark:text-[#64B5FF]">
                    {t('رابطه کلیدی', 'Key Formula')}
                  </div>
                  <div dir="ltr" className="overflow-x-auto py-1 text-center text-slate-900 dark:text-slate-100">
                    <TextbookMath expr={activeRefresher.keyFormulaLatex} displayMode size="sm" />
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {langMode === 'en'
                      ? activeRefresher.formulaMeaningEn
                      : activeRefresher.formulaMeaningFa}
                  </p>
                </div>

                <div className="rounded-lg border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 space-y-2">
                  <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                    {t('مثال عددی سریع', 'Quick Worked Check')}
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    <RichMathText
                      text={
                        langMode === 'en'
                          ? activeRefresher.miniExampleEn
                          : activeRefresher.miniExampleFa
                      }
                    />
                  </p>
                  <div dir="ltr" className="overflow-x-auto py-1 text-center text-slate-900 dark:text-slate-100">
                    <TextbookMath expr={activeRefresher.miniExampleLatex} displayMode size="sm" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 1C. Interactive Readiness Quiz */}
          <div className="pt-6 border-t border-[#647783]/22 dark:border-[#243B4E] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <h3 className="text-base font-bold text-[#173B59] dark:text-white">
                  {t('آزمون کوتاه سنجش آمادگی ورود به دانشکده بتن', 'Diagnostic Readiness Check')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t(
                    '۵ پرسش مفهومی برای بررسی درک تفاوت هیدراتاسیون، نسبت w/cm، اسلامپ و تفکیک دو مسیر.',
                    '5 conceptual questions checking hydration, w/cm, slump limits, and the dual-track boundary.'
                  )}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {quizChecked && (
                  <span className="text-sm font-bold font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">
                    {uiLang === 'fa'
                      ? `امتیاز: ${quizScore} از ${READINESS_QUIZ.length}`
                      : `Score: ${quizScore} / ${READINESS_QUIZ.length}`}
                  </span>
                )}
                <button
 type="button"
 onClick={() => setQuizChecked(true)}
 className="min-h-[38px] px-4 py-2 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#1F4E75] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
 >
                  {uiLang === 'fa' ? 'بررسی پاسخ‌ها' : 'Check Answers'}
                </button>
                <button
 type="button"
 onClick={() => {
 setQuizAnswers({});
 setQuizChecked(false);
 }}
 className="min-h-[38px] px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-600 transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
 >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>{uiLang === 'fa' ? 'پاک‌سازی' : 'Reset'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {READINESS_QUIZ.map((q, qIdx) => {
                const chosen = quizAnswers[q.id];
                const isCorrect = quizChecked && chosen === q.correctIndex;
                const isWrong = quizChecked && chosen !== undefined && chosen !== q.correctIndex;
                const opts = langMode === 'en' ? q.optionsEn : q.optionsFa;

                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-sm font-semibold text-[#173B59] dark:text-white leading-relaxed">
                        <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF] me-2">
                          {String(qIdx + 1).padStart(2, '0')}.
                        </span>
                        <RichMathText text={langMode === 'en' ? q.qEn : q.qFa} />
                      </div>
                      {quizChecked && chosen !== undefined && (
                        <span
                          className={`text-xs font-semibold inline-flex items-center gap-1 shrink-0 ${
                            isCorrect
                              ? 'text-[#173B59] dark:text-[#64B5FF]'
                              : 'text-rose-700 dark:text-rose-400'
                          }`}
                        >
                          {isCorrect ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <XCircle className="w-4 h-4" />
                          )}
                          <span>
                            {isCorrect
                              ? uiLang === 'fa' ? 'درست' : 'Correct'
                              : uiLang === 'fa' ? 'نادرست' : 'Incorrect'}
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {opts.map((opt, oIdx) => {
                        const selected = chosen === oIdx;
                        const highlightRight = quizChecked && oIdx === q.correctIndex;
                        const highlightWrong = isWrong && selected;

                        return (
                          <button
 key={oIdx}
 type="button"
 onClick={() =>
 setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
 }
 className={`text-start px-3.5 py-2.5 rounded-lg border text-xs leading-relaxed transition-colors cursor-pointer ${
 highlightRight
 ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 font-semibold'
 : highlightWrong
 ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
 : selected
 ? 'border-emerald-600 bg-white dark:bg-[#122333] text-[#173B59] dark:text-white font-semibold'
 : 'border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 hover:border-slate-400'
 }`}
 >
                            <RichMathText text={opt} />
                          </button>
                        );
                      })}
                    </div>

                    {quizChecked && (
                      <div className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] rounded-lg px-3.5 py-2.5 leading-relaxed">
                        <span className="font-semibold text-[#173B59] dark:text-[#64B5FF] me-1.5">
                          {uiLang === 'fa' ? 'توضیح علمی:' : 'Explanation:'}
                        </span>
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
      {/* TAB 2: DUAL-TRACK ROADMAP (24 CONCRETE TECH + 21 RC DESIGN = 45)    */}
      {/* =================================================================== */}
      {activeTab === 'roadmap' && (
        <div className="space-y-5">
          {/* Filters Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', fa: 'همه (۴۵)', en: 'All (45)' },
                  { id: 'concrete_tech', fa: 'مسیر الف · تکنولوژی بتن (۲۴)', en: 'Track A · Concrete Tech (24)' },
                  { id: 'rc_design', fa: 'مسیر ب · بتن‌آرمه (۲۱)', en: 'Track B · RC Design (21)' },
                ] as const
              ).map((f) => (
                <button
 key={f.id}
 type="button"
 onClick={() => setRoadmapTrack(f.id)}
 className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
 roadmapTrack === f.id
 ? 'bg-[#173B59] text-white'
 : 'bg-slate-100 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
 }`}
 >
                  {uiLang === 'fa' ? f.fa : f.en}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#0B1722] p-1 rounded-lg">
                {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
                  <button
 key={lvl}
 type="button"
 onClick={() => setRoadmapLevel(lvl)}
 className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
 roadmapLevel === lvl
 ? 'bg-white dark:bg-[#122333] text-[#173B59] dark:text-white shadow-sm'
 : 'text-slate-600 dark:text-slate-400'
 }`}
 >
                    {lvl === 'all' ? (uiLang === 'fa' ? 'همه سطوح' : 'All Levels') : levelLabel(lvl)}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                <input
                  type="search"
                  value={roadmapQuery}
                  onChange={(e) => setRoadmapQuery(e.target.value)}
                  placeholder={uiLang === 'fa' ? 'جست‌وجوی کد یا سرفصل...' : 'Search code or topic...'}
                  className="min-h-[36px] ps-8 pe-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1722] text-xs text-[#173B59] dark:text-white w-52 focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>
          </div>

          {groupedParts.length === 0 ? (
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] p-8 text-center space-y-2">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {uiLang === 'fa'
                  ? 'هیچ سرفصلی با فیلتر انتخاب‌شده مطابقت ندارد.'
                  : 'No curriculum modules match your active filter.'}
              </p>
              <button
 type="button"
 onClick={() => {
 setRoadmapTrack('all');
 setRoadmapLevel('all');
 setRoadmapQuery('');
 }}
 className="text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline cursor-pointer"
 >
                {uiLang === 'fa' ? 'نمایش همه ۴۵ سرفصل' : 'Show all 45 modules'}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {groupedParts.map(({ part, modules }) => (
                <div key={part.id} className="space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-[#647783]/22 dark:border-[#243B4E]">
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold text-[#173B59] dark:text-[#64B5FF]">
                        {part.track === 'concrete_tech'
                          ? t('مسیر الف · تکنولوژی بتن', 'Track A · Concrete Technology')
                          : t('مسیر ب · تحلیل و طراحی بتن‌آرمه', 'Track B · RC Analysis & Design')}
                      </div>
                      <h3 className="text-base font-bold text-[#173B59] dark:text-white">
                        {langMode === 'en' ? part.titleEn : part.titleFa}
                      </h3>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {modules.length} {uiLang === 'fa' ? 'سرفصل' : 'modules'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {modules.map((mod, idx) => {
                      const primaryLessonId = mod.existingLessonIds[0];
                      const hasActiveLesson = Boolean(
                        primaryLessonId && lessonsMap[primaryLessonId]
                      );
                      const isDone = Boolean(
                        primaryLessonId && completed.includes(primaryLessonId)
                      );

                      return (
                        <article
                          key={mod.code}
                          className={`rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-4 flex flex-col justify-between gap-3 ${getBalancedTwoColSpan(idx, modules.length)}`}
                        >
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <div className="flex items-center gap-2 font-mono tabular-nums">
                                <span className="font-bold text-[#173B59] dark:text-white">
                                  {mod.code}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{levelLabel(mod.level)}</span>
                                <span aria-hidden="true">·</span>
                                <span>
                                  {uiLang === 'fa'
                                    ? `فاز ${mod.targetPhase}`
                                    : `Phase ${mod.targetPhase}`}
                                </span>
                              </div>
                              <span
                                className={`font-semibold ${
                                  isDone
                                    ? 'text-[#173B59] dark:text-[#64B5FF]'
                                    : mod.status === 'upgraded'
                                    ? 'text-[#173B59] dark:text-[#64B5FF]'
                                    : mod.status === 'existing_basic'
                                    ? 'text-teal-700 dark:text-teal-400'
                                    : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {isDone
                                  ? uiLang === 'fa' ? 'تکمیل‌شده' : 'Completed'
                                  : mod.status === 'upgraded'
                                  ? uiLang === 'fa' ? 'درس جامع فعال' : 'Upgraded Active'
                                  : mod.status === 'existing_basic'
                                  ? uiLang === 'fa' ? 'درس پایه فعال' : 'Basic Lesson Live'
                                  : uiLang === 'fa' ? `توسعه در فاز ${mod.targetPhase}` : `Scheduled Ph.${mod.targetPhase}`}
                              </span>
                            </div>

                            <h4 className="text-sm font-bold text-[#173B59] dark:text-white leading-snug">
                              <RichMathText text={langMode === 'en' ? mod.titleEn : mod.titleFa} />
                            </h4>
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              <RichMathText
                                text={langMode === 'en' ? mod.summaryEn : mod.summaryFa}
                              />
                            </p>

                            {/* Prereqs & Cross-Track Links */}
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                              {mod.prereqModuleCodes.length > 0 && (
                                <span>
                                  {uiLang === 'fa' ? 'پیش‌نیاز:' : 'Prereq:'}{' '}
                                  <span className="font-mono text-slate-700 dark:text-slate-300">
                                    {mod.prereqModuleCodes.join(', ')}
                                  </span>
                                </span>
                              )}
                              {mod.crossTrackLinks.length > 0 && (
                                <span className="inline-flex flex-wrap items-center gap-1">
                                  <span>{uiLang === 'fa' ? 'پیوند با مسیر مقابل:' : 'Cross-track:'}</span>
                                  {mod.crossTrackLinks.map((code) => (
                                    <button
 key={code}
 type="button"
 onClick={() => jumpToModule(code)}
 className="font-mono font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline cursor-pointer"
 >
                                      {code}
                                    </button>
                                  ))}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                            <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[60%]">
                              {mod.standardRefs.slice(0, 2).join(' · ')}
                            </span>
                            {hasActiveLesson ? (
                              <button
 type="button"
 onClick={() => onOpenLesson(primaryLessonId)}
 className="min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#1F4E75] text-white transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
 >
                                <span>
                                  {uiLang === 'fa'
                                    ? `باز کردن درس (${lessonsMap[primaryLessonId].code})`
                                    : `Open (${lessonsMap[primaryLessonId].code})`}
                                </span>
                                <ArrowNext className="w-3.5 h-3.5 shrink-0" />
                              </button>
                            ) : (
                              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                {uiLang === 'fa'
                                  ? `درس ۲۴بخشی در فاز ${mod.targetPhase}`
                                  : `24-block lesson in Phase ${mod.targetPhase}`}
                              </span>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: EXPLICIT DUAL-TRACK BRIDGES (NO DUPLICATE CONTENT)           */}
      {/* =================================================================== */}
      {activeTab === 'bridges' && (
        <div className="space-y-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#173B59] dark:text-white">
              {t(
                '۶ پل علمی رسمی بین «تکنولوژی بتن» و «تحلیل و طراحی بتن‌آرمه»',
                '6 Official Scientific Bridges Between Concrete Technology & RC Design'
              )}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {t(
                'مطالب مشترک به‌جای تکرار، در مسیر مرجع خود آموزش داده می‌شوند و در مسیر مقابل با پیوند مستقیم به کار می‌روند.',
                'Shared concepts live once in their home discipline and connect explicitly across tracks without duplicating lessons.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FAC05_TRACK_BRIDGES.map((br) => (
              <div
                key={br.id}
                className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3 border-b border-slate-200/70 dark:border-slate-800 pb-2.5">
                  <div>
                    <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                      {langMode === 'en' ? br.parameterEn : br.parameterFa}
                    </h4>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-2">
                      <button
 type="button"
 onClick={() => jumpToModule(br.fromTechCode)}
 className="font-mono font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline cursor-pointer"
 >
                        {br.fromTechCode}
                      </button>
                      <span aria-hidden="true">↔</span>
                      <button
 type="button"
 onClick={() => jumpToModule(br.toRcCode)}
 className="font-mono font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
 >
                        {br.toRcCode}
                      </button>
                    </div>
                  </div>
                  <div dir="ltr" className="text-[#173B59] dark:text-[#64B5FF] shrink-0">
                    <TextbookMath expr={br.symbolLatex} size="sm" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                  <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 p-3 space-y-1">
                    <div className="font-semibold text-[#173B59] dark:text-[#64B5FF]">
                      {t('در تکنولوژی بتن', 'In Concrete Technology')}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">
                      <RichMathText text={langMode === 'en' ? br.techRoleEn : br.techRoleFa} />
                    </p>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 p-3 space-y-1">
                    <div className="font-semibold text-teal-700 dark:text-teal-400">
                      {t('در طراحی بتن‌آرمه', 'In RC Structural Design')}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">
                      <RichMathText text={langMode === 'en' ? br.rcRoleEn : br.rcRoleFa} />
                    </p>
                  </div>
                </div>

                <p className="text-xs text-amber-900 dark:text-amber-300 bg-amber-50/70 dark:bg-amber-950/25 rounded-lg px-3 py-2 leading-relaxed">
                  <RichMathText
                    text={langMode === 'en' ? br.boundaryNoteEn : br.boundaryNoteFa}
                  />
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: 19 INDEPENDENT VIRTUAL LABS (10 TECH + 9 RC DESIGN)          */}
      {/* =================================================================== */}
      {activeTab === 'labs' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', fa: 'همه آزمایشگاه‌ها (۱۹)', en: 'All Labs (19)' },
                  { id: 'concrete_tech', fa: 'تکنولوژی بتن (۱۰)', en: 'Concrete Tech (10)' },
                  { id: 'rc_design', fa: 'طراحی بتن‌آرمه (۹)', en: 'RC Design (9)' },
                ] as const
              ).map((f) => (
                <button
 key={f.id}
 type="button"
 onClick={() => setLabTrackFilter(f.id)}
 className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
 labTrackFilter === f.id
 ? 'bg-[#173B59] text-white'
 : 'bg-slate-100 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300'
 }`}
 >
                  {uiLang === 'fa' ? f.fa : f.en}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#0B1722] p-1 rounded-lg">
              {(
                [
                  { id: 'all', fa: 'همه وضعیت‌ها', en: 'All' },
                  { id: 'active_now', fa: 'فعال اکنون', en: 'Live Now' },
                  { id: 'planned', fa: 'توسعه فازهای ۴–۹', en: 'Planned Ph.4–9' },
                ] as const
              ).map((s) => (
                <button
 key={s.id}
 type="button"
 onClick={() => setLabStatusFilter(s.id)}
 className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
 labStatusFilter === s.id
 ? 'bg-white dark:bg-[#122333] text-[#173B59] dark:text-white shadow-sm'
 : 'text-slate-600 dark:text-slate-400'
 }`}
 >
                  {uiLang === 'fa' ? s.fa : s.en}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 px-4 py-3 text-xs text-amber-950 dark:text-amber-200 leading-relaxed flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
            <span>
              {t(
                'هشدار علمی و ایمنی: خروجی شبیه‌سازهای آموزشی جایگزین بچ آزمایشی واقعی، آزمایش‌های کنترل کیفیت استاندارد یا تأییدیه مهندس محاسب دارای صلاحیت در پروژه‌های اجرایی نیست.',
                'Scientific & Safety Notice: Educational simulator outputs do not replace laboratory trial batches, certified QC testing, or licensed structural engineer sign-off.'
              )}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredLabs.map((lab, idx) => {
              const isLaunchable = Boolean(lab.linkedCalcId && lab.status !== 'planned');
              return (
                <article
                  key={lab.id}
                  className={`rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-4 flex flex-col justify-between gap-3 ${getBalancedLgTwoColSpan(idx, filteredLabs.length)}`}
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span
                        className={`font-semibold ${
                          lab.track === 'concrete_tech'
                            ? 'text-[#173B59] dark:text-[#64B5FF]'
                            : 'text-teal-700 dark:text-teal-400'
                        }`}
                      >
                        {lab.track === 'concrete_tech'
                          ? uiLang === 'fa' ? 'مسیر الف · تکنولوژی بتن' : 'Track A · Concrete Tech'
                          : uiLang === 'fa' ? 'مسیر ب · بتن‌آرمه' : 'Track B · RC Design'}
                      </span>
                      <span className="font-mono tabular-nums">
                        {lab.status === 'existing_partial'
                          ? uiLang === 'fa' ? 'مد پایه فعال در ابزار ۲۱' : 'Initial Mode Live'
                          : lab.status === 'existing_core'
                          ? uiLang === 'fa' ? 'آزمایشگاه کامل فعال' : 'Full Lab Live'
                          : uiLang === 'fa' ? `توسعه در فاز ${lab.targetPhase}` : `Planned Phase ${lab.targetPhase}`}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                      <RichMathText text={langMode === 'en' ? lab.titleEn : lab.titleFa} />
                    </h4>

                    <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {uiLang === 'fa' ? 'ورودی‌ها: ' : 'Inputs: '}
                        </span>
                        <RichMathText
                          text={(langMode === 'en' ? lab.inputsEn : lab.inputsFa).join(' · ')}
                        />
                      </div>
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {uiLang === 'fa' ? 'خروجی‌ها: ' : 'Outputs: '}
                        </span>
                        <RichMathText
                          text={(langMode === 'en' ? lab.outputsEn : lab.outputsFa).join(' · ')}
                        />
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-semibold">{uiLang === 'fa' ? 'یکاها: ' : 'Units: '}</span>
                        {lab.unitsFa}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-semibold">{uiLang === 'fa' ? 'محدودیت: ' : 'Limitation: '}</span>
                        <RichMathText
                          text={langMode === 'en' ? lab.limitationsEn : lab.limitationsFa}
                        />
                      </div>
                      <div className="text-[11px] text-amber-800 dark:text-amber-300">
                        <span className="font-semibold">{uiLang === 'fa' ? 'ایمنی: ' : 'Safety: '}</span>
                        <RichMathText
                          text={langMode === 'en' ? lab.safetyNoteEn : lab.safetyNoteFa}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-200/70 dark:border-slate-800">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-slate-500">
                      {lab.moduleCodes.map((c) => (
                        <button
 key={c}
 type="button"
 onClick={() => jumpToModule(c)}
 className="text-[#173B59] dark:text-[#64B5FF] hover:underline cursor-pointer"
 >
                          {c}
                        </button>
                      ))}
                    </div>

                    {lab.status === 'existing_core' && lab.hostLessonId ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
 type="button"
 onClick={() => onOpenLesson(lab.hostLessonId!)}
 className="min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#1F4E75] text-white transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
 >
                          <FlaskConical className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {uiLang === 'fa' ? 'اجرا در آزمایشگاه تعاملی درس' : 'Launch Interactive Lab'}
                          </span>
                        </button>
                        {lab.linkedCalcId && (
                          <button
 type="button"
 onClick={() =>
 onOpenCalculatorMode(lab.linkedCalcId!, lab.linkedConcreteMode)
 }
 className="min-h-[34px] px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[#647783]/30 dark:border-[#243B4E] text-[#173B59] dark:text-[#64B5FF] hover:border-[#007AFF]/65 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
 >
                            <Calculator className="w-3.5 h-3.5 shrink-0" />
                            <span>{uiLang === 'fa' ? 'آزمایشگاه بتن' : 'Concrete Lab'}</span>
                          </button>
                        )}
                      </div>
                    ) : isLaunchable && lab.linkedCalcId ? (
                      <button
 type="button"
 onClick={() =>
 onOpenCalculatorMode(lab.linkedCalcId!, lab.linkedConcreteMode)
 }
 className="min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#1F4E75] text-white transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
 >
                        <Calculator className="w-3.5 h-3.5 shrink-0" />
                        <span>{uiLang === 'fa' ? 'باز کردن در آزمایشگاه بتن' : 'Open in Concrete Lab'}</span>
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {uiLang === 'fa'
                          ? `شبیه‌ساز اختصاصی در فاز ${lab.targetPhase}`
                          : `Dedicated simulator in Phase ${lab.targetPhase}`}
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 5: BILINGUAL GLOSSARY                                           */}
      {/* =================================================================== */}
      {activeTab === 'glossary' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {GLOSSARY_CATEGORIES.map((cat) => (
                <button
 key={cat.id}
 type="button"
 onClick={() => setGlossaryCategory(cat.id)}
 className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
 glossaryCategory === cat.id
 ? 'bg-[#173B59] text-white'
 : 'bg-slate-100 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300'
 }`}
 >
                  {uiLang === 'fa' ? cat.fa : cat.en}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder={uiLang === 'fa' ? 'جست‌وجوی واژه فارسی یا انگلیسی...' : 'Search term...'}
                className="min-h-[36px] ps-8 pe-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1722] text-xs text-[#173B59] dark:text-white w-56 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-3.5">
            {filteredGlossary.map((term, idx) => (
              <div
                key={term.id}
                className={`rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-2 ${getBalancedMd2Lg3Span(idx, filteredGlossary.length)}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[#173B59] dark:text-white">
                      {langMode === 'en' ? term.termEn : term.termFa}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400" dir="ltr">
                      {langMode === 'en' ? term.termFa : term.termEn}
                    </div>
                  </div>
                  {term.symbol && (
                    <span className="font-mono text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] shrink-0" dir="ltr">
                      <RichMathText text={`$${term.symbol}$`} />
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <RichMathText text={langMode === 'en' ? term.defEn : term.defFa} />
                </p>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                  {term.track === 'concrete_tech'
                    ? uiLang === 'fa' ? 'مسیر الف · تکنولوژی بتن' : 'Track A · Concrete Tech'
                    : term.track === 'rc_design'
                    ? uiLang === 'fa' ? 'مسیر ب · بتن‌آرمه' : 'Track B · RC Design'
                    : uiLang === 'fa' ? 'مشترک هر دو مسیر' : 'Shared Both Tracks'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 6: BIBLIOGRAPHY, STANDARDS MATRIX & SOFTWARE ECOSYSTEM          */}
      {/* =================================================================== */}
      {activeTab === 'library' && (
        <div className="space-y-8">
          {/* 6.0 Scientific Library Integrity & Coverage Strip */}
          <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#173B59] dark:text-white">
                <Library className="w-4 h-4 text-[#173B59] dark:text-[#64B5FF] shrink-0" />
                <span>
                  {t(
                    'کتابخانه علمی و منابع درس‌به‌درس دانشکده بتن و بتن‌آرمه',
                    'Concrete & RC Scientific Library & Lesson-by-Lesson Reference Explorer'
                  )}
                </span>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400" dir="ltr">
                {uiLang === 'fa'
                  ? `آخرین ممیزی علمی: ${FAC05_LAST_SCIENTIFIC_REVIEW}`
                  : `Last Scientific Review: ${FAC05_LAST_SCIENTIFIC_REVIEW}`}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#122333] px-3 py-2">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'مراجع علمی ممیزی‌شده' : 'Audited References'}
                </div>
                <div className="text-base font-bold font-mono tabular-nums text-[#173B59] dark:text-white">
                  {FAC05_BIBLIOGRAPHY.length}
                  <span className="text-xs font-normal text-[#173B59] dark:text-[#64B5FF] ms-1.5">
                    ({libraryAuditSummary.citedBibCount}/{FAC05_BIBLIOGRAPHY.length}{' '}
                    {uiLang === 'fa' ? 'ارجاع‌شده' : 'cited'})
                  </span>
                </div>
              </div>
              <div className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#122333] px-3 py-2">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'خانواده‌های آیین‌نامه‌ای' : 'Standard Families'}
                </div>
                <div className="text-base font-bold font-mono tabular-nums text-[#173B59] dark:text-white">
                  {FAC05_STANDARDS_FAMILIES.length}
                  <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ms-1.5">
                    ACI · ASTM · EN · fib · ایران
                  </span>
                </div>
              </div>
              <div className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#122333] px-3 py-2">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'پوشش منابع درس‌به‌درس' : 'Lesson-Level Mapping'}
                </div>
                <div className="text-base font-bold font-mono tabular-nums text-[#173B59] dark:text-white">
                  {libraryAuditSummary.mappedLessonsCount}/{fac05Lessons.length}
                  <span className="text-xs font-normal text-teal-700 dark:text-teal-400 ms-1.5">
                    ({libraryAuditSummary.totalCitations}{' '}
                    {uiLang === 'fa' ? 'ارجاع' : 'links'})
                  </span>
                </div>
              </div>
              <div className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#122333] px-3 py-2">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'سیاست صداقت علمی' : 'Integrity Standard'}
                </div>
                <div className="text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] pt-1">
                  {uiLang === 'fa'
                    ? 'صفر ISBN/URL ساختگی · درگاه رسمی'
                    : 'Zero Fabricated ISBNs/URLs'}
                </div>
              </div>
            </div>
          </div>

          {/* 6A. Standards & Codes Matrix */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#173B59] dark:text-white">
                {t(
                  'ماتریس استانداردها و آیین‌نامه‌ها (با مقایسه ضوابط ایران و وضعیت نسخه)',
                  'Standards & Building Codes Matrix (With Iranian Code Comparison)'
                )}
              </h3>
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', fa: `همه (${FAC05_STANDARDS_FAMILIES.length})`, en: `All (${FAC05_STANDARDS_FAMILIES.length})` },
                    { id: 'concrete_tech', fa: 'مسیر الف · تکنولوژی بتن', en: 'Track A · Concrete Tech' },
                    { id: 'rc_design', fa: 'مسیر ب · بتن‌آرمه', en: 'Track B · RC Design' },
                    { id: 'both', fa: 'مشترک دو مسیر', en: 'Dual-Track' },
                  ] as const
                ).map((st) => (
                  <button
 key={st.id}
 type="button"
 onClick={() => setStdTrackFilter(st.id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
 stdTrackFilter === st.id
 ? 'bg-[#173B59] text-white'
 : 'bg-slate-100 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300'
 }`}
 >
                    {uiLang === 'fa' ? st.fa : st.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filteredStandards.map((std) => (
                <div
                  key={std.id}
                  className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-bold text-[#173B59] dark:text-white">
                      {std.standardCode}
                    </div>
                    <a
                      href={std.officialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline inline-flex items-center gap-1"
                    >
                      <span>{uiLang === 'fa' ? 'پایگاه رسمی' : 'Official Portal'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap gap-x-2 gap-y-1">
                    <span>{langMode === 'en' ? std.jurisdictionEn : std.jurisdictionFa}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {std.track === 'concrete_tech'
                        ? uiLang === 'fa' ? 'تکنولوژی بتن' : 'Concrete Tech'
                        : std.track === 'rc_design'
                        ? uiLang === 'fa' ? 'بتن‌آرمه' : 'RC Design'
                        : uiLang === 'fa' ? 'مشترک هر دو مسیر' : 'Both Tracks'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{langMode === 'en' ? std.accessTypeEn : std.accessTypeFa}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-700 dark:text-amber-400">
                      {langMode === 'en' ? std.editionStatusEn : std.editionStatusFa}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    <RichMathText text={langMode === 'en' ? std.topicEn : std.topicFa} />
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-lg px-3 py-2 leading-relaxed">
                    <span className="font-semibold text-teal-700 dark:text-teal-400 me-1">
                      {uiLang === 'fa' ? 'تطبیق با ضوابط ایران:' : 'Iran Code Note:'}
                    </span>
                    <RichMathText
                      text={langMode === 'en' ? std.iranComparisonEn : std.iranComparisonFa}
                    />
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 6B. Academic Bibliography (25 Curated References with Reverse Lesson Links) */}
          <div className="pt-6 border-t border-[#647783]/22 dark:border-[#243B4E] space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-[#173B59] dark:text-white">
                  {t('کتابخانه علمی و مراجع دانشگاهی', 'Academic Textbooks, Journals & Official Portals')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa'
                    ? `نمایش ${filteredLibrary.length} از ${FAC05_BIBLIOGRAPHY.length} منبع · کلیک روی کد هر درس شما را مستقیم به همان درسنامه می‌برد.`
                    : `Showing ${filteredLibrary.length} of ${FAC05_BIBLIOGRAPHY.length} audited sources · Click any citing lesson code to jump straight to that lesson.`}
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                <input
                  type="text"
                  value={libQuery}
                  onChange={(e) => setLibQuery(e.target.value)}
                  placeholder={uiLang === 'fa' ? 'جستجوی نویسنده، کتاب یا موضوع...' : 'Search author, book, or topic...'}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1722] ps-8 pe-3 py-1.5 text-xs text-[#173B59] dark:text-white focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', fa: 'همه انواع', en: 'All Types' },
                    { id: 'Textbook', fa: 'کتاب درسی', en: 'Textbooks' },
                    { id: 'Design Code / Manual', fa: 'آیین‌نامه', en: 'Codes' },
                    { id: 'Official Agency Portal', fa: 'پایگاه / نشریه', en: 'Portals & Journals' },
                    { id: 'Open Courseware', fa: 'دوره آزاد', en: 'Open Courseware' },
                  ] as const
                ).map((tOpt) => (
                  <button
 key={tOpt.id}
 type="button"
 onClick={() => setLibTypeFilter(tOpt.id)}
 className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
 libTypeFilter === tOpt.id
 ? 'bg-[#173B59] text-white'
 : 'bg-slate-100 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300'
 }`}
 >
                    {uiLang === 'fa' ? tOpt.fa : tOpt.en}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'all', fa: 'همه زبان‌ها', en: 'All Lang' },
                    { id: 'FA', fa: 'فارسی', en: 'Persian (FA)' },
                    { id: 'EN', fa: 'انگلیسی', en: 'English (EN)' },
                  ] as const
                ).map((lOpt) => (
                  <button
 key={lOpt.id}
 type="button"
 onClick={() => setLibLangFilter(lOpt.id)}
 className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
 libLangFilter === lOpt.id
 ? 'bg-teal-700 text-white'
 : 'bg-slate-100 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300'
 }`}
 >
                    {uiLang === 'fa' ? lOpt.fa : lOpt.en}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', fa: 'همه دسترسی‌ها', en: 'All Access' },
                    { id: 'Official Free / Open Access', fa: 'دسترسی آزاد رسمی', en: 'Free / Open' },
                    { id: 'Commercial Print/eBook', fa: 'چاپی/تجاری', en: 'Commercial' },
                    { id: 'Subscription / Standards Body', fa: 'اشتراکی/انجمن', en: 'Standards / Sub' },
                  ] as const
                ).map((aOpt) => (
                  <button
 key={aOpt.id}
 type="button"
 onClick={() => setLibAccessFilter(aOpt.id)}
 className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
 libAccessFilter === aOpt.id
 ? 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900'
 : 'bg-slate-100 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300'
 }`}
 >
                    {uiLang === 'fa' ? aOpt.fa : aOpt.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredLibrary.map((entry, idx) => {
                const citingLessons = lessonsByBibId.get(entry.id) || [];
                return (
                  <div
                    key={entry.id}
                    className={`rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-4 flex flex-col justify-between gap-2.5 ${getBalancedTwoColSpan(idx, filteredLibrary.length)}`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-bold text-[#173B59] dark:text-white leading-snug">
                          {entry.title}
                        </h4>
                        <a
                          href={entry.officialUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#173B59] dark:text-[#64B5FF] hover:underline shrink-0 inline-flex items-center gap-1 text-xs font-semibold"
                          aria-label={entry.title}
                        >
                          <span>{uiLang === 'fa' ? 'رسمی' : 'Portal'}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300">
                        {entry.authorsOrOrg} · {entry.publisher}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap gap-x-2 gap-y-0.5">
                        <span className="font-mono tabular-nums">{entry.year}</span>
                        <span aria-hidden="true">·</span>
                        <span>{entry.language === 'FA' ? (uiLang === 'fa' ? 'فارسی' : 'Persian') : (uiLang === 'fa' ? 'انگلیسی' : 'English')}</span>
                        <span aria-hidden="true">·</span>
                        <span>{entry.level}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-teal-700 dark:text-teal-400">{entry.accessType}</span>
                      </div>
                      <div className="text-[11px] text-amber-800 dark:text-amber-300/90">
                        {entry.edition} · {entry.isbnOrDoi}
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed pt-0.5">
                        {langMode === 'en' ? entry.topicsEn : entry.topicsFa}
                      </p>
                    </div>

                    {citingLessons.length > 0 && (
                      <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]">
                        <span className="font-semibold text-slate-500 dark:text-slate-400">
                          {uiLang === 'fa'
                            ? `ارجاع در ${citingLessons.length} درس:`
                            : `Cited in ${citingLessons.length} lessons:`}
                        </span>
                        {citingLessons.map((les) => (
                          <button
 key={les.subtopicId}
 type="button"
 onClick={() => onOpenLesson(les.subtopicId)}
 title={langMode === 'en' ? les.titleEn : les.titleFa}
 className="font-mono font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline cursor-pointer"
 >
                            {les.code}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 6C. Lesson-by-Lesson Reference Matrix (All 30 Active Lessons) */}
          <div className="pt-6 border-t border-[#647783]/22 dark:border-[#243B4E] space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h3 className="text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                  <BookMarked className="w-4 h-4 text-[#173B59] dark:text-[#64B5FF] shrink-0" />
                  <span>
                    {t(
                      'ماتریس منابع درس‌به‌درس (تمام ۳۰ درس فعال دو مسیر)',
                      'Lesson-by-Lesson Curated Reference Matrix (All 30 Active Lessons)'
                    )}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t(
                    'هر درس بین ۵ تا ۷ منبع کاملاً مرتبط و ممیزی‌شده دارد (مطابق قاعده ۳ تا ۸ منبع در هر درس بدون پرکردن صوری).',
                    'Every lesson carries 5–7 strictly relevant audited references (honoring the 3–8 curated references per lesson policy).'
                  )}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'all', fa: `همه (${fac05Lessons.length})`, en: `All (${fac05Lessons.length})` },
                      { id: 'concrete_tech', fa: 'مسیر الف (۱۶)', en: 'Track A (16)' },
                      { id: 'rc_design', fa: 'مسیر ب (۱۴)', en: 'Track B (14)' },
                    ] as const
                  ).map((mt) => (
                    <button
 key={mt.id}
 type="button"
 onClick={() => setMatrixTrackFilter(mt.id)}
 className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
 matrixTrackFilter === mt.id
 ? 'bg-[#173B59] text-white'
 : 'bg-slate-100 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300'
 }`}
 >
                      {uiLang === 'fa' ? mt.fa : mt.en}
                    </button>
                  ))}
                </div>
                <div className="relative w-full sm:w-52">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                  <input
                    type="text"
                    value={matrixQuery}
                    onChange={(e) => setMatrixQuery(e.target.value)}
                    placeholder={uiLang === 'fa' ? 'فیلتر درس یا مرجع...' : 'Filter lesson or ref...'}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1722] ps-8 pe-3 py-1.5 text-xs text-[#173B59] dark:text-white focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/40 dark:bg-[#0B1722] overflow-hidden">
              {filteredLessonMatrix.map((lesson) => {
                const isTech = dualProgress.concreteTech.lessonIds.includes(lesson.subtopicId);
                const bibEntries = (lesson.academicExt?.bibliographyIds || [])
                  .map((id) => bibById.get(id))
                  .filter((x): x is (typeof FAC05_BIBLIOGRAPHY)[number] => Boolean(x));

                return (
                  <div key={lesson.subtopicId} className="p-3.5 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span className="font-mono text-xs font-bold text-[#173B59] dark:text-white">
                          {lesson.code}
                        </span>
                        <span aria-hidden="true" className="text-slate-400">·</span>
                        <span
                          className={`text-[11px] font-semibold ${
                            isTech
                              ? 'text-[#173B59] dark:text-[#64B5FF]'
                              : 'text-teal-700 dark:text-teal-400'
                          }`}
                        >
                          {isTech
                            ? uiLang === 'fa' ? 'مسیر الف' : 'Track A'
                            : uiLang === 'fa' ? 'مسیر ب' : 'Track B'}
                        </span>
                        <span aria-hidden="true" className="text-slate-400">·</span>
                        <button
 type="button"
 onClick={() => onOpenLesson(lesson.subtopicId)}
 className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-white hover:text-[#0066D6] dark:hover:text-[#64B5FF] text-start cursor-pointer"
 >
                          {langMode === 'en' ? lesson.titleEn : lesson.titleFa}
                        </button>
                      </div>
                      <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                        {uiLang === 'fa'
                          ? `${bibEntries.length} منبع`
                          : `${bibEntries.length} refs`}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed flex flex-wrap items-center gap-x-2 gap-y-1">
                      {bibEntries.map((bib, idx) => (
                        <React.Fragment key={bib.id}>
                          {idx > 0 && <span aria-hidden="true" className="text-slate-400">·</span>}
                          <a
                            href={bib.officialUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:text-[#0066D6] dark:hover:text-[#64B5FF] hover:underline"
                          >
                            {bib.title}
                          </a>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 6D. Engineering Software Ecosystem */}
          <div className="pt-6 border-t border-[#647783]/22 dark:border-[#243B4E] space-y-3">
            <div className="space-y-0.5">
              <h3 className="text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                <Wrench className="w-4 h-4 text-[#173B59] dark:text-[#64B5FF] shrink-0" />
                <span>{t('نرم‌افزارها و ابزارهای تخصصی بتن و بتن‌آرمه', 'Concrete & RC Software Ecosystem')}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t(
                  'نرم‌افزار هرگز جایگزین درک مهندسی و کنترل‌های دستی تعادل نیست؛ نوع مجوز و محدودیت هر ابزار شفاف ذکر شده است.',
                  'Software never replaces engineering judgment and manual equilibrium checks; licenses and limits are stated transparently.'
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {FAC05_SOFTWARE_ECOSYSTEM.map((sw, idx) => (
                <div
                  key={sw.id}
                  className={`rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-1.5 ${getBalancedTwoColSpan(idx, FAC05_SOFTWARE_ECOSYSTEM.length)}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-[#173B59] dark:text-white">{sw.name}</h4>
                    <a
                      href={sw.officialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-[#173B59] dark:text-[#64B5FF] hover:underline inline-flex items-center gap-1"
                    >
                      <span>{uiLang === 'fa' ? 'سایت رسمی' : 'Official'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {langMode === 'en' ? sw.licenseTypeEn : sw.licenseTypeFa} · {levelLabel(sw.level)}
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    <RichMathText text={langMode === 'en' ? sw.roleEn : sw.roleFa} />
                  </p>
                  <p className="text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
                    {uiLang === 'fa' ? 'محدودیت: ' : 'Limitation: '}
                    <RichMathText text={langMode === 'en' ? sw.limitationEn : sw.limitationFa} />
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 7: MY STUDY WORKSPACE (BOOKMARKS, NOTES, PROGRESS) + 10 PROJECTS */}
      {/* =================================================================== */}
      {activeTab === 'study' && (
        <div className="space-y-8">
          {/* 7A. Active Lessons Progress, Bookmarks & Notes */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#173B59] dark:text-white">
                {t(
                  'پیگیری مطالعه، نشانک‌ها و یادداشت‌های شخصی در دانشکده بتن',
                  'Personal Progress, Bookmarks & Study Notes (fac05)'
                )}
              </h3>
              <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                {uiLang === 'fa'
                  ? `تکمیل‌شده: ${dualProgress.overallCompletedCount}/${dualProgress.overallActiveLessons} · نشانک‌ها: ${bookmarks.length} · یادداشت‌ها: ${Object.keys(notes).length}`
                  : `Done: ${dualProgress.overallCompletedCount}/${dualProgress.overallActiveLessons} · Bookmarks: ${bookmarks.length} · Notes: ${Object.keys(notes).length}`}
              </div>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/40 dark:bg-[#0B1722] overflow-hidden">
              {fac05Lessons.map((lesson) => {
                const isDone = completed.includes(lesson.subtopicId);
                const isMarked = bookmarks.includes(lesson.subtopicId);
                const isTech = dualProgress.concreteTech.lessonIds.includes(lesson.subtopicId);
                const existingNote = notes[lesson.subtopicId] || '';
                const isEditing = editingNoteId === lesson.subtopicId;

                return (
                  <div key={lesson.subtopicId} className="p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-[#173B59] dark:text-white">
                            {lesson.code}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              isTech
                                ? 'text-[#173B59] dark:text-[#64B5FF] font-medium'
                                : 'text-teal-700 dark:text-teal-400 font-medium'
                            }
                          >
                            {isTech
                              ? uiLang === 'fa' ? 'مسیر الف · تکنولوژی بتن' : 'Track A · Concrete Tech'
                              : uiLang === 'fa' ? 'مسیر ب · بتن‌آرمه' : 'Track B · RC Design'}
                          </span>
                        </div>
                        <button
 type="button"
 onClick={() => onOpenLesson(lesson.subtopicId)}
 className="text-sm font-bold text-[#173B59] dark:text-white hover:text-[#0066D6] dark:hover:text-[#64B5FF] text-start cursor-pointer"
 >
                          {langMode === 'en' ? lesson.titleEn : lesson.titleFa}
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
 type="button"
 onClick={() => {
 toggleLessonCompleted(lesson.subtopicId);
 setCompleted(
 readCompletedLessonIds().filter((id) => id.startsWith('f5_'))
 );
 }}
 className={`min-h-[34px] px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1 cursor-pointer ${
 isDone
 ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
 : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-600 dark:text-slate-300'
 }`}
 >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isDone ? (uiLang === 'fa' ? 'تکمیل شد' : 'Done') : (uiLang === 'fa' ? 'تکمیل' : 'Mark Done')}</span>
                        </button>

                        <button
 type="button"
 onClick={() => {
 toggleLessonBookmark(lesson.subtopicId);
 setBookmarks(
 readLessonBookmarks().filter((id) => id.startsWith('f5_'))
 );
 }}
 aria-label={uiLang === 'fa' ? 'نشانک‌گذاری' : 'Toggle Bookmark'}
 className={`min-h-[34px] px-2.5 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
 isMarked
 ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300'
 : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-500'
 }`}
 >
                          <Bookmark className="w-3.5 h-3.5" />
                        </button>

                        <button
 type="button"
 onClick={() => {
 if (isEditing) {
 setEditingNoteId(null);
 } else {
 setEditingNoteId(lesson.subtopicId);
 setEditingNoteDraft(existingNote);
 }
 }}
 className="min-h-[34px] px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 hover:border-emerald-600 cursor-pointer"
 >
                          {uiLang === 'fa'
                            ? existingNote ? 'ویرایش یادداشت' : 'یادداشت'
                            : existingNote ? 'Edit Note' : 'Add Note'}
                        </button>
                      </div>
                    </div>

                    {existingNote && !isEditing && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-lg px-3 py-2">
                        {existingNote}
                      </p>
                    )}

                    {isEditing && (
                      <div className="space-y-2">
                        <textarea
                          rows={2}
                          value={editingNoteDraft}
                          onChange={(e) => setEditingNoteDraft(e.target.value)}
                          placeholder={uiLang === 'fa' ? 'یادداشت شخصی برای این درس...' : 'Personal note for this lesson...'}
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] p-2.5 text-xs text-[#173B59] dark:text-white focus:outline-none focus:border-emerald-600"
                        />
                        <div className="flex items-center gap-2">
                          <button
 type="button"
 onClick={() => {
 saveLessonNote(lesson.subtopicId, editingNoteDraft);
 const allNotes = readLessonNotes();
 const fac05Notes: Record<string, string> = {};
 for (const [k, v] of Object.entries(allNotes)) {
 if (k.startsWith('f5_')) fac05Notes[k] = v;
 }
 setNotes(fac05Notes);
 setEditingNoteId(null);
 }}
 className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-700 text-white cursor-pointer"
 >
                            {uiLang === 'fa' ? 'ذخیره یادداشت' : 'Save Note'}
                          </button>
                          <button
 type="button"
 onClick={() => setEditingNoteId(null)}
 className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
 >
                            {uiLang === 'fa' ? 'انصراف' : 'Cancel'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 7B. 10 Staged Practical Projects & Quality Rubric */}
          <div className="pt-6 border-t border-[#647783]/22 dark:border-[#243B4E] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h3 className="text-base font-bold text-[#173B59] dark:text-white">
                  {t('۱۰ پروژه عملی و مطالعه موردی مرحله‌ای', '10 Staged Practical Projects & Capstones')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t(
                    `استاندارد کیفیت دروس این دانشکده: حداقل ${FAC05_QUALITY_RUBRIC_SPEC.passingScore} از ${FAC05_QUALITY_RUBRIC_SPEC.totalScore} امتیاز بدون نقص علمی/محاسباتی.`,
                    `Faculty quality standard: minimum ${FAC05_QUALITY_RUBRIC_SPEC.passingScore}/${FAC05_QUALITY_RUBRIC_SPEC.totalScore} with zero critical scientific errors.`
                  )}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'all', fa: 'همه (۱۰)', en: 'All (10)' },
                    { id: 'concrete_tech', fa: 'تکنولوژی بتن (۸)', en: 'Concrete Tech (8)' },
                    { id: 'integrated', fa: 'تلفیقی دو مسیره (۲)', en: 'Integrated (2)' },
                  ] as const
                ).map((pf) => (
                  <button
 key={pf.id}
 type="button"
 onClick={() => setProjectTrackFilter(pf.id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
 projectTrackFilter === pf.id
 ? 'bg-[#173B59] text-white'
 : 'bg-slate-100 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300'
 }`}
 >
                    {uiLang === 'fa' ? pf.fa : pf.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredProjects.map((proj, idx) => (
                <div
                  key={proj.id}
                  className={`rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-2 ${getBalancedTwoColSpan(idx, filteredProjects.length)}`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-[#173B59] dark:text-[#64B5FF]">
                      {proj.track === 'concrete_tech'
                        ? uiLang === 'fa' ? 'مسیر الف · تکنولوژی بتن' : 'Track A · Concrete Tech'
                        : uiLang === 'fa' ? 'تلفیقی دو مسیره' : 'Integrated Dual-Track'}
                    </span>
                    <span className="font-mono tabular-nums">
                      {uiLang === 'fa' ? `فاز ${proj.targetPhase}` : `Phase ${proj.targetPhase}`}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                    <RichMathText text={langMode === 'en' ? proj.titleEn : proj.titleFa} />
                  </h4>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    <span className="font-semibold">{uiLang === 'fa' ? 'خروجی: ' : 'Deliverable: '}</span>
                    <RichMathText
                      text={langMode === 'en' ? proj.deliverableEn : proj.deliverableFa}
                    />
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    <span className="font-semibold">{uiLang === 'fa' ? 'معیار ارزیابی: ' : 'Evaluation: '}</span>
                    <RichMathText
                      text={
                        langMode === 'en'
                          ? proj.evaluationCriteriaEn
                          : proj.evaluationCriteriaFa
                      }
                    />
                  </p>
                </div>
              ))}
            </div>

            {onNavigateAsset && (
              <div className="pt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <Compass className="w-4 h-4 text-[#173B59] dark:text-[#64B5FF] shrink-0" />
                <span>{uiLang === 'fa' ? 'ابزارهای مشترک پیشنهادی:' : 'Shared cross-faculty tools:'}</span>
                <button
 type="button"
 onClick={() => onNavigateAsset({ kind: 'chapter', chapterId: 'ch03' })}
 className="font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline cursor-pointer"
 >
                  {uiLang === 'fa' ? 'آزمایشگاه تنش–کرنش (فصل ۳)' : 'Stress-Strain Lab (Ch.3)'}
                </button>
                <span aria-hidden="true">·</span>
                <button
 type="button"
 onClick={() => onNavigateAsset({ kind: 'appendix', tab: 'materials' })}
 className="font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline cursor-pointer"
 >
                  {uiLang === 'fa' ? 'جدول مصالح (ضمیمه D)' : 'Materials Table (App. D)'}
                </button>
                <span aria-hidden="true">·</span>
                <button
 type="button"
 onClick={() => onNavigateAsset({ kind: 'animation', sceneId: 'cantilever' })}
 className="font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline cursor-pointer"
 >
                  {uiLang === 'fa' ? 'استودیو سه‌بعدی خمش' : '3D Bending Studio'}
                </button>
              </div>
            )}
          </div>

          {/* 7C. Phase 12 Final Faculty Quality Audit & Scientific Safety Charter */}
          <div className="pt-6 border-t border-[#647783]/22 dark:border-[#243B4E] space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h3 className="text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-[#173B59] dark:text-[#64B5FF] shrink-0" />
                  <span>
                    {t(
                      'کارنامه نهایی ارزیابی کیفیت و منشور ایمنی مهندسی دانشکده بتن (فاز ۱۲/۱۲)',
                      'Final Quality Audit Scorecard & Engineering Safety Charter (Phase 12/12)'
                    )}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t(
                    'تمامی شاخص‌ها به‌صورت زنده از ساختار داده‌های واقعی دانشکده محاسبه می‌شوند (حداقل امتیاز قبولی روبرک: ۸۵ از ۱۰۰).',
                    'All metrics below are computed live from the faculty dataset (minimum passing rubric threshold: 85/100).'
                  )}
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF] font-semibold" dir="ltr">
                {FAC05_LAST_SCIENTIFIC_REVIEW}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'ماژول‌ها و آزمایشگاه‌ها' : 'Modules & Virtual Labs'}
                </div>
                <div className="text-base font-bold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                  {facultyQualityAudit.upgradedModules}/{FAC05_CURRICULUM_MODULES.length}
                  <span className="text-xs font-normal text-[#173B59] dark:text-[#64B5FF] ms-1.5">
                    · {facultyQualityAudit.activeLabs}/{FAC05_VIRTUAL_LABS_PLAN.length}{' '}
                    {uiLang === 'fa' ? 'آزمایشگاه' : 'labs'}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'میانگین کیفیت روبرک (۳۰ درس)' : 'Rubric Average (30 Lessons)'}
                </div>
                <div className="text-base font-bold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                  {facultyQualityAudit.avgScore}/100
                  <span className="text-xs font-normal text-teal-700 dark:text-teal-400 ms-1.5">
                    ({facultyQualityAudit.minScore}–{facultyQualityAudit.maxScore})
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'مثال‌های حل‌شده و تمرین‌ها' : 'Worked Examples & Practice'}
                </div>
                <div className="text-base font-bold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                  {facultyQualityAudit.workedExamplesCount}
                  <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ms-1.5">
                    · {facultyQualityAudit.practiceCount} {uiLang === 'fa' ? 'تمرین' : 'ex.'} ·{' '}
                    {facultyQualityAudit.walkthroughCount} {uiLang === 'fa' ? 'تعاملی' : 'guided'}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'فرمول‌ها، مراجع و قبولی روبرک' : 'Formulas, Refs & Pass Rate'}
                </div>
                <div className="text-base font-bold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                  {facultyQualityAudit.passingCount}/{fac05Lessons.length}
                  <span className="text-xs font-normal text-[#173B59] dark:text-[#64B5FF] ms-1.5">
                    · {facultyQualityAudit.formulasCount} {uiLang === 'fa' ? 'فرمول' : 'eq.'} ·{' '}
                    {FAC05_BIBLIOGRAPHY.length} {uiLang === 'fa' ? 'مرجع' : 'refs'}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20 p-4 text-xs text-slate-700 dark:text-slate-300 leading-relaxed space-y-1.5">
              <div className="font-bold text-amber-900 dark:text-amber-300">
                {t(
                  'تذکر علمی، آزمایشگاهی و مسئولیت حرفه‌ای مهندسی',
                  'Scientific, Laboratory & Professional Engineering Notice'
                )}
              </div>
              <p>
                {t(
                  'مقاومت نمونه استاندارد آزمایشگاهی (استوانه‌ای یا مکعبی عمل‌آوری‌شده در ۲۳ درجه) با مقاومت بتن درجای سازه یکسان نیست؛ اسلامپ به‌تنهایی شاخص کامل کیفیت بتن نیست؛ هر طرح اختلاط نیازمند بچ آزمایشی واقعی است؛ و آزمون‌های غیرمخرب (NDT) صرفاً ارزیابی تخمینی‌اند و جایگزین آزمایش مخرب معتبر نمی‌شوند.',
                  'Standard laboratory cylinder/cube strengths differ from in-situ structural concrete; slump alone never defines concrete quality; every mix design requires physical trial-batch verification; and NDT provides comparative estimates rather than replacing qualified destructive tests.'
                )}
              </p>
              <p>
                {t(
                  'خروجی محاسبات و شبیه‌سازهای این دانشکده صرفاً برای آموزش دانشگاهی و درک مهندسی است و در پروژه‌های اجرایی واقعی، رعایت آخرین ویرایش آیین‌نامه‌های ملی (مبحث ۹، آیین‌نامه ۲۸۰۰، آبا) و تأیید مهندس دارای صلاحیت الزامی است.',
                  'All calculators and virtual labs are strictly for academic study and engineering intuition; real structural designs and site operations require verification against current governing codes and sign-off by a licensed engineer.'
                )}
              </p>
            </div>
          </div>
        </div>
      )}
    </UniversityHubShell>
  );
};
