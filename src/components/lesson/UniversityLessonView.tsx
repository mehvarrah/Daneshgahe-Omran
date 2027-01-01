import { AsphaltLabLauncher } from '../asphalt-lab/AsphaltLabLauncher';
import { ConceptPlate } from '../mechanics/study/figures/ConceptPlate';
import { CourseTitle } from '../mechanics/study/CourseTitle';
import { Headphones } from 'lucide-react';
import { PlantLauncher } from '../asphalt-lab/PlantLauncher';
import React, { Suspense, lazy, memo, useEffect, useState } from 'react';
import {
  HighwayVisualStudio,
  StaticsLessonDiagram,
  TrussCourse,
  VectorCourse,
  MomentCourse,
  StructuralDiagram,
  StructuralIntroSandbox,
  DeterminateStructuresLab,
  IndeterminateStructuresLab,
  EnergyMethodsLab,
  MatrixStiffnessLab,
  MovingLoadSpecialLab,
  BridgeSystemsInteractiveLab,
  BridgeGirderDesignLab,
  TunnelRockSupportLab,
  UndergroundStationExcavationLab,
  TallBuildingWindLab,
  CraneRunwayGirderLab,
  OffshoreWaveMorisonLab,
  CoastalBreakwaterScourLab,
  ShellCableSpatialLab,
  StabilityNonlinearLab,
  DynamicsSeismicLab,
  FemSoftwareLab,
  ChopraMultimediaStudio,
  ChopraCh01MasteryStudio,
  ChopraCh01TextbookStudio,
  ChopraCh02MasteryStudio,
  ChopraCh03TextbookStudio,
  ChopraCh04TextbookStudio,
  PeriodComparison,
  ChopraCh05TextbookStudio,
  ChopraCh01AudioPlayer,
  ChopraCh02AudioPlayer,
  ChopraCh03AudioPlayer,
  ChopraCh04AudioPlayer,
  ChopraCh06AudioPlayer,
  ChopraCh06TextbookStudio,
  ChopraCh07AudioPlayer,
  ChopraCh07TextbookStudio,
  ChopraCh08AudioPlayer,
  ChopraCh08TextbookStudio,
  studyChapters,
  ChopraStudyPackStudio,
  CapstoneProjectsLab,
  SteelMaterialsIntroLab,
  SteelSectionsDesignLab,
  SteelConnectionsDesignLab,
  SteelMembersDesignLab,
  SteelSeismicFramesLab,
  SteelIndustrialStructuresLab,
  SteelFabricationDurabilityLab,
  SteelAdvancedAnalysisLab,
  SteelSoftwareWorkflowLab,
  SteelCapstoneProjectsLab,
  ConcreteMaterialsLab,
  ConcreteMixFreshLab,
  ConcreteHardenedLab,
  ConcreteExecutionQcLab,
  ConcreteDurabilitySpecialLab,
  ConcreteRcMembersLab,
  ConcreteRcAdvancedLab,
  ConcreteAdvancedStudio,
  GeotechDiagram,
  HighwayDiagram,
  ConcreteDiagram,
  SteelDiagram,
  SeismicDiagram,
  WaterEnvDiagram,
  FluidMechanicsStudio,
  FluidMechanicsCourseHub,
  SurveyingDiagram,
  ConstructionDiagram,
  SpecialStructuresDiagram,
  MathLessonDiagram,
  MathCalculusLab,
  MathLinearAlgebraLab,
  MathOdeFourierLab,
  MathNumericalLab,
  MathStatsLab,
  MathOptimizationLab,
  MathCivilModelingLab,
  ConstructionFoundationsLab,
  ConstructionTakeoffLab,
  ConstructionEstimatingLab,
  ConstructionPriceListLab,
  ConstructionEscalationLab,
  ConstructionBillingLab,
  ConstructionContractsLab,
  ConstructionPlanningControlLab,
  ConstructionSiteExecutionLab,
  ConstructionCostRiskSafetyLab,
  ConstructionBimInfoLab,
  AutoPresentationPlayer,
} from './lesson_lab_registry';
import {
  getAutoPresentationForLesson,
  getRelatedAutoPresentationLink,
} from '../../lib/presentation/auto_presentation';
import { AutoPresentationCrossLinkCard } from '../presentation/AutoPresentationCrossLink';
import { metacognitionPrompts, retrievalPrompts } from '../../lib/learning/learning_science';
import { estimateLessonSessionFromLesson } from '../../lib/learning/lesson_session_estimate';
import InteractiveConceptLab, { LessonHeroImage, conceptLabForLesson } from './InteractiveConceptLab';
import {
  AlertTriangle,
  ArrowUp,
  ZoomIn,
  ZoomOut,
  Award,
  BookOpen,
  Bookmark,
  Calculator,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  FileText,
  GraduationCap,
  HardHat,
  HelpCircle,
  ImageOff,
  Lightbulb,
  Link2,
  ListChecks,
  Maximize2,
  Menu,
  Ellipsis,
  RotateCw,
  Sigma,
  X,
} from 'lucide-react';
import type { VisualStudioTabId } from '../highway/HighwayVisualStudio';
import type { LangMode } from '../views/ChapterSandbox';
import type { LessonVisualFigure, StandardUniversityLesson } from '../../data/university_lessons_types';
import type { FluidWorkbenchTabId } from '../../data/fluids_course/types';
import { getBidirectionalLinksForLesson } from '../../data/faculties/fac07/chopra_tracking_matrix';
import { TextbookMath, RichMathText } from './TextbookMath';
import { TrussExampleSchematic } from './TrussExampleSchematic';
import {
  getBalancedLgTwoColSpan,
  getBalancedTwoColSpan,
} from '../ui/UniversityUiPrimitives';
import { UniversityGlassButton } from '../university-glass';
import { useAcademicReader } from '../reader/AcademicReaderContext';
import { ReaderModeToggleButton } from '../reader/ReaderModeToggleButton';
import { useOptionalAccountSession } from '../account/AccountSessionContext';
import { MobileStudyDetails, MobileStudyNav, useStudySection } from '../ui/MobileStudyNav';
import { LessonNavigation } from './LessonNavigation';
import { BeforeYouStartDiagnostics, InteractiveStepTutor } from './InteractiveStepTutor';
import type { CalculatorId } from '../calculators/EngineeringCalculatorsView';
import type { MathDiagramType } from '../math/MathLessonDiagram';
import { LessonPractice } from './LessonPractice';
import { LessonEquation } from './LessonEquation';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { ViewportSection } from '../ui/ViewportSection';
import { getImageDeliveryAttrs } from '../../platform/media/image_asset_policy';
import { FAC01_BIBLIOGRAPHY } from '../../data/faculties/fac01/fac01_core_curriculum';
import { FAC02_BIBLIOGRAPHY } from '../../data/faculties/fac02/fac02_core_curriculum';
import { FAC03_BIBLIOGRAPHY } from '../../data/faculties/fac03/fac03_core_curriculum';
import { FAC04_BIBLIOGRAPHY } from '../../data/faculties/fac04/fac04_core_curriculum';
import { FAC05_BIBLIOGRAPHY } from '../../data/faculties/fac05/fac05_core_curriculum';
import { FAC06_BIBLIOGRAPHY } from '../../data/faculties/fac06/fac06_core_curriculum';
import { FAC08_BIBLIOGRAPHY } from '../../data/faculties/fac08/fac08_core_curriculum';
import { FAC12_BIBLIOGRAPHY } from '../../data/faculties/fac12/fac12_core_curriculum';
import {
  STUDY_WRITE_OK,
  clearLessonNoteDraft,
  readCompletedLessonIds,
  readLessonBookmarks,
  readLessonNoteDraft,
  readLessonNotes,
  saveLessonNote,
  saveLessonNoteDraft,
  toggleLessonBookmark,
  toggleLessonCompleted,
  writeLastStudiedLesson,
  type FacultyCurriculumNode,
} from '../../lib/learning/study_progress';
import { jalaliDateFa } from '../../lib/journey/today';

function LessonSupplement({ label, children }: { label?: string; children: React.ReactNode }) {
  if (!label) return <>{children}</>;
  return (
    <details className="space-y-3">
      <summary className="lg-btn-clear rounded-2xl cursor-pointer min-h-12 px-4 py-3 text-base font-semibold">
        {label}
      </summary>
      <ViewportSection className="space-y-4">{children}</ViewportSection>
    </details>
  );
}

function ChapterResources({ label, children }: { label?: string; children: React.ReactNode }) {
  const { isReaderActive } = useAcademicReader();
  if (!label || isReaderActive) return <>{children}</>;
  return (
    <details className="space-y-3">
      <summary className="lg-btn-clear rounded-2xl cursor-pointer min-h-12 px-4 py-3 text-base font-semibold">
        {label}
      </summary>
      {children}
    </details>
  );
}

const ChopraCh05AudioPlayer = lazy(() =>
  import('../chopra/ChopraCh01AudioPlayer').then((m) => ({ default: m.ChopraCh05AudioPlayer }))
);
const ChopraLessonAudioPlayer = lazy(() =>
  import('../chopra/ChopraCh01AudioPlayer').then((m) => ({ default: m.ChopraLessonAudioPlayer }))
);
const FacultyLessonPodcastPlayer = lazy(() =>
  import('./FacultyPodcastPlayer').then((m) => ({ default: m.FacultyLessonPodcastPlayer }))
);
import type { StaticsModeId } from '../../lib/mechanics/statics_calculator';
import { facultyPodcastForLesson } from '../../lib/podcasts/faculty_podcasts';
import type { StructuralLabModeId } from '../../lib/structural/structural_analysis_calculator';
import type { GeotechModeId } from '../../lib/civil_calculators/geotech_calculator';
import type { HighwayModeId } from '../../lib/civil_calculators/highway_calculator';
import type { ConcreteModeId } from '../../lib/concrete/concrete_calculator';
import type { SteelModeId } from '../../lib/steel/steel_calculator';
import type { SeismicModeId } from '../../lib/chopra/seismic_calculator';
import type { WaterEnvModeId } from '../../lib/fluids/water_env_calculator';
import type { SurveyingModeId } from '../../lib/civil_calculators/surveying_calculator';
import type { ConstructionModeId } from '../../lib/construction/construction_calculator';
import type { SpecialStructuresModeId } from '../../lib/civil_calculators/special_structures_calculator';

interface UniversityLessonViewProps {
  lesson: StandardUniversityLesson;
  langMode: LangMode;
  onBackToFaculty: () => void;
  facultyTitleFa?: string;
  facultyTitleEn?: string;
  curriculumPositionLabel?: string;
  prevNode?: FacultyCurriculumNode | null;
  nextNode?: FacultyCurriculumNode | null;
  onNavigateNode?: (node: FacultyCurriculumNode) => void;
  onNavigateCrossFacultyLesson?: (facultyId: string, lessonId: string) => void;
  allLessonsMeta?: Record<string, { code: string; titleFa: string; titleEn: string }>;
  onOpenMobileOutline?: () => void;
  onOpenCalculator?: (
    calcId: CalculatorId,
    staticsMode?: StaticsModeId,
    structuralMode?: StructuralLabModeId,
    geotechMode?: GeotechModeId,
    highwayMode?: HighwayModeId,
    concreteMode?: ConcreteModeId,
    steelMode?: SteelModeId,
    seismicMode?: SeismicModeId,
    waterMode?: WaterEnvModeId,
    surveyingMode?: SurveyingModeId,
    constructionMode?: ConstructionModeId,
    specialMode?: SpecialStructuresModeId
  ) => void;
}

const GUIDED_LESSONS = {
  f1_trusses: { Course: TrussCourse, topic: 'truss_joint_section',
    activity: ['اثر ارتفاع خرپا بر نیروی اعضا', 'How truss height affects member forces'],
    application: ['از مدل مفصلی تا خرپای واقعی', 'From ideal pins to real trusses'] },
  f1_vectors: { Course: VectorCourse, topic: 'vector_parallelogram',
    activity: ['اثر زاویهٔ بین دو نیرو بر برآیند', 'How the angle between forces affects the resultant'],
    application: ['از کابل تا گره اتصال', 'From cable to joint'] },
  f1_moments: { Course: MomentCourse, topic: 'moment_varignon_couple',
    activity: ['اثر فاصلهٔ بار از محور', 'How load position affects the moment'],
    application: ['بار طره در محل اتصال به ستون', 'Cantilever load at the column connection'] },
} as const;

export const UniversityLessonView: React.FC<UniversityLessonViewProps> = memo(({
  lesson,
  langMode,
  onBackToFaculty,
  facultyTitleFa,
  facultyTitleEn,
  curriculumPositionLabel,
  prevNode = null,
  nextNode = null,
  onNavigateNode,
  onNavigateCrossFacultyLesson,
  allLessonsMeta,
  onOpenMobileOutline,
  onOpenCalculator,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const mechanics = lesson.facultyId === 'fac01';
  const guided = Object.hasOwn(GUIDED_LESSONS, lesson.subtopicId)
    ? GUIDED_LESSONS[lesson.subtopicId as keyof typeof GUIDED_LESSONS] : null;
  const GuidedLesson = guided?.Course;
  const sharedStaticsHero = mechanics && !!lesson.diagramType;
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [enlarged, setEnlarged] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState<boolean>(false);
  const [noteDraft, setNoteDraft] = useState<string>('');
  const [noteSavedToast, setNoteSavedToast] = useState<boolean>(false);
  const defaultVisualTab: VisualStudioTabId | null =
    lesson.subtopicId === 'f4_machinery' || lesson.subtopicId === 'f4_earthwork' || lesson.subtopicId === 'f4_maintenance'
      ? 'machinery'
      : lesson.subtopicId === 'f4_flex_pave' || lesson.subtopicId === 'f4_rigid_pave' || lesson.subtopicId === 'f4_pave_eval'
      ? 'layers'
      : lesson.subtopicId === 'f4_materials' || lesson.subtopicId === 'f4_mix_lab'
      ? 'materials'
      : lesson.subtopicId === 'f4_software_bim' || lesson.subtopicId === 'f4_capstone_labs'
      ? 'stage12_capstone'
      : null;
  const [showVisualStudio, setShowVisualStudio] = useState<boolean>(defaultVisualTab !== null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [lightboxFigure, setLightboxFigure] = useState<LessonVisualFigure | null>(null);
  const [flashcardIdx, setFlashcardIdx] = useState<number>(0);
  const [flashcardFlipped, setFlashcardFlipped] = useState<boolean>(false);
  const [fluidStudioTab, setFluidStudioTab] = useState<FluidWorkbenchTabId | undefined>(undefined);
  const [fluidStudioTick, setFluidStudioTick] = useState<number>(0);

  const account = useOptionalAccountSession();
  const isSignedIn = account?.status === 'signed_in';
  const noteDraftOwner = isSignedIn ? (account?.summary?.user.id ?? null) : 'guest';
  const saveStudyPosition = account?.saveStudyPosition;
  const serverCompletedForLesson = Boolean(
    isSignedIn && account?.serverCompletedSet.has(lesson.subtopicId)
  );
  const serverBookmarkedForLesson = Boolean(
    isSignedIn && account?.serverBookmarksSet.has(lesson.subtopicId)
  );
  const serverNoteForLesson = isSignedIn
    ? account?.serverNotesMap.get(lesson.subtopicId) ?? null
    : null;
  const [completionSaving, setCompletionSaving] = useState<boolean>(false);
  const [bookmarkSaving, setBookmarkSaving] = useState<boolean>(false);
  const [noteSaving, setNoteSaving] = useState<boolean>(false);
  const [noteQueuedOffline, setNoteQueuedOffline] = useState<boolean>(false);
  const [syncFeedbackError, setSyncFeedbackError] = useState<string | null>(null);
  const lastSyncedPositionKeyRef = React.useRef<string>('');
  // Last persisted note text; anything different is an unsaved draft.
  const savedNoteBaselineRef = React.useRef<string>('');

  useEffect(() => {
    if (!isSignedIn) {
      writeLastStudiedLesson(lesson.facultyId, lesson.subtopicId, {
        titleFa: lesson.titleFa,
        titleEn: lesson.titleEn,
      });
    }
    setIsBookmarked(
      isSignedIn
        ? serverBookmarkedForLesson
        : readLessonBookmarks().includes(lesson.subtopicId)
    );
    setIsCompleted(
      isSignedIn
        ? serverCompletedForLesson
        : readCompletedLessonIds().includes(lesson.subtopicId)
    );
    setSyncFeedbackError(null);
    setNoteSavedToast(false);
    const savedNote = isSignedIn
      ? serverNoteForLesson?.body ?? ''
      : readLessonNotes()[lesson.subtopicId] || '';
    savedNoteBaselineRef.current = savedNote;
    const unsavedDraft = noteDraftOwner
      ? readLessonNoteDraft(lesson.subtopicId, noteDraftOwner)
      : null;
    if (unsavedDraft !== null && unsavedDraft !== savedNote) {
      // Restore the unsaved draft from a previous visit to this lesson.
      setNoteDraft(unsavedDraft);
    } else {
      if (unsavedDraft !== null && noteDraftOwner) {
        clearLessonNoteDraft(lesson.subtopicId, noteDraftOwner);
      }
      setNoteDraft(savedNote);
    }
    setNoteOpen(false);
    setToolsOpen(false);
    setLightboxFigure(null);
    setShowVisualStudio(defaultVisualTab !== null);
    setFailedImages({});
    setFlashcardIdx(0);
    setFlashcardFlipped(false);
  }, [lesson.facultyId, lesson.subtopicId, defaultVisualTab, isSignedIn, noteDraftOwner]);

  // Reflect confirmed server completion & bookmark status without resetting open UI panels/notes.
  useEffect(() => {
    if (isSignedIn) {
      setIsCompleted(serverCompletedForLesson);
    }
  }, [isSignedIn, serverCompletedForLesson]);

  useEffect(() => {
    if (isSignedIn) {
      setIsBookmarked(serverBookmarkedForLesson);
    }
  }, [isSignedIn, serverBookmarkedForLesson]);

  useEffect(() => {
    if (isSignedIn && !noteOpen) {
      const serverNote = serverNoteForLesson?.body ?? '';
      savedNoteBaselineRef.current = serverNote;
      const unsavedDraft = noteDraftOwner
        ? readLessonNoteDraft(lesson.subtopicId, noteDraftOwner)
        : null;
      // Never clobber an unsaved local draft with the server copy.
      if (unsavedDraft === null || unsavedDraft === serverNote) {
        setNoteDraft(serverNote);
      }
    }
  }, [isSignedIn, noteDraftOwner, noteOpen, lesson.subtopicId, serverNoteForLesson?.id, serverNoteForLesson?.version, serverNoteForLesson?.body]);

  useEffect(() => {
    if (!lightboxFigure || typeof window === 'undefined') return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setLightboxFigure(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxFigure]);

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const handleToggleBookmark = async () => {
    if (isSignedIn && account) {
      if (bookmarkSaving) return;
      const nextSaved = !isBookmarked;
      setBookmarkSaving(true);
      setSyncFeedbackError(null);
      const result = await account.saveBookmark(lesson.subtopicId, nextSaved, {
        contentKind: 'lesson',
        label: lesson.titleFa,
      });
      setBookmarkSaving(false);
      if (result.ok) {
        setIsBookmarked(nextSaved);
      } else {
        setSyncFeedbackError(
          result.message ||
            (isRtl
              ? 'ذخیرهٔ نشانک در سرور ناموفق بود. وضعیت تغییری نکرد.'
              : 'Could not save bookmark to the server. Status was not changed.')
        );
      }
      return;
    }

    const next = toggleLessonBookmark(lesson.subtopicId);
    if (next[STUDY_WRITE_OK]) {
      setSyncFeedbackError(null);
      setIsBookmarked(next.includes(lesson.subtopicId));
    } else {
      setIsBookmarked(readLessonBookmarks().includes(lesson.subtopicId));
      setSyncFeedbackError(
        isRtl
          ? 'ذخیرهٔ نشانک در این مرورگر ناموفق بود و وضعیت نشانک ذخیره نشده است. فضای ذخیره‌سازی مرورگر را آزاد کنید و دوباره تلاش کنید.'
          : 'Could not save the bookmark in this browser, so it is not saved yet. Free up browser storage and try again.'
      );
    }
  };

  const handleToggleCompleted = async () => {
    if (isSignedIn && account) {
      if (completionSaving) return;
      const nextCompleted = !isCompleted;
      setCompletionSaving(true);
      setSyncFeedbackError(null);
      const result = await account.saveExplicitLessonProgress(
        lesson.facultyId,
        lesson.subtopicId,
        nextCompleted
      );
      setCompletionSaving(false);
      if (result.ok) {
        setIsCompleted(nextCompleted);
      } else {
        setSyncFeedbackError(
          result.message ||
            (isRtl
              ? 'ذخیرهٔ وضعیت تکمیل در سرور ناموفق بود. وضعیت تغییری نکرد.'
              : 'Could not save completion to the server. Status was not changed.')
        );
      }
      return;
    }

    const next = toggleLessonCompleted(lesson.subtopicId);
    if (next[STUDY_WRITE_OK]) {
      setSyncFeedbackError(null);
      setIsCompleted(next.includes(lesson.subtopicId));
    } else {
      setIsCompleted(readCompletedLessonIds().includes(lesson.subtopicId));
      setSyncFeedbackError(
        isRtl
          ? 'ذخیرهٔ وضعیت تکمیل در این مرورگر ناموفق بود و وضعیت درس ذخیره نشده است. فضای ذخیره‌سازی مرورگر را آزاد کنید و دوباره تلاش کنید.'
          : 'Could not save the completion status in this browser, so it is not saved yet. Free up browser storage and try again.'
      );
    }
  };

  // Auto-save the unsaved note draft (scoped per owner and lesson) on every edit,
  // so leaving the lesson or closing the tab does not lose the text while
  // preventing cross-account leakage on shared browsers.
  const handleNoteDraftChange = (value: string) => {
    setNoteDraft(value);
    setNoteSavedToast(false);
    if (!noteDraftOwner) return;
    if (value === savedNoteBaselineRef.current) {
      clearLessonNoteDraft(lesson.subtopicId, noteDraftOwner);
    } else {
      saveLessonNoteDraft(lesson.subtopicId, value, noteDraftOwner);
    }
  };

  const handleSaveNote = async () => {
    if (isSignedIn && account) {
      if (noteSaving) return;
      setNoteSaving(true);
      setSyncFeedbackError(null);
      const trimmed = noteDraft.trim();
      const result = await account.saveNote(lesson.subtopicId, noteDraft, {
        isDeleted: trimmed.length === 0,
        expectedVersion: serverNoteForLesson?.version,
      });
      setNoteSaving(false);
      if (result.ok) {
        setNoteQueuedOffline(Boolean(result.queuedOffline));
        if (!result.queuedOffline) {
          savedNoteBaselineRef.current = noteDraft;
          if (noteDraftOwner) clearLessonNoteDraft(lesson.subtopicId, noteDraftOwner);
        }
        setNoteSavedToast(true);
        if (typeof window !== 'undefined') {
          window.setTimeout(() => setNoteSavedToast(false), 2200);
        }
      } else {
        setSyncFeedbackError(
          result.message ||
            (isRtl
              ? 'ذخیرهٔ یادداشت در سرور ناموفق بود.'
              : 'Could not save private note to the server.')
        );
      }
      return;
    }

    const result = saveLessonNote(lesson.subtopicId, noteDraft);
    if (result[STUDY_WRITE_OK]) {
      savedNoteBaselineRef.current = noteDraft;
      clearLessonNoteDraft(lesson.subtopicId, 'guest');
      setSyncFeedbackError(null);
      setNoteQueuedOffline(false);
      setNoteSavedToast(true);
      if (typeof window !== 'undefined') {
        window.setTimeout(() => setNoteSavedToast(false), 1800);
      }
    } else {
      setNoteSavedToast(false);
      setSyncFeedbackError(
        isRtl
          ? 'ذخیرهٔ یادداشت در این مرورگر ناموفق بود و یادداشت ذخیره نشده است؛ متن شما هنوز در کادر یادداشت هست. فضای ذخیره‌سازی مرورگر را آزاد کنید و دوباره «ذخیره یادداشت» را بزنید.'
          : 'Could not save the note in this browser, so it is not saved yet; your text is still in the note box. Free up browser storage and press “Save Note” again.'
      );
    }
  };

  const studyChapter = Object.hasOwn(studyChapters, lesson.subtopicId)
    ? studyChapters[lesson.subtopicId as keyof typeof studyChapters] : undefined;
  const timeStepping = lesson.subtopicId === 'f7_ch05';
  const hasCompactChopraPodcast =
    !studyChapter && !timeStepping && /^f7_ch(09|1[0-9]|2[0-3])$/.test(lesson.subtopicId);
  const relatedLab = lesson.recommendedCalcId && onOpenCalculator && (
    <button type="button" onClick={() => onOpenCalculator(
      lesson.recommendedCalcId!, lesson.recommendedStaticsMode, lesson.recommendedStructuralMode,
      lesson.recommendedGeotechMode, lesson.recommendedHighwayMode, lesson.recommendedConcreteMode,
      lesson.recommendedSteelMode, lesson.recommendedSeismicMode, lesson.recommendedWaterMode,
      lesson.recommendedSurveyingMode, lesson.recommendedConstructionMode, lesson.recommendedSpecialMode
    )}
      className="flex-1 min-w-0 min-h-11 flex flex-row items-center justify-center gap-1 sm:gap-2 py-2 px-1 rounded-2xl cursor-pointer text-xs font-bold bg-[#007aff]/10 hover:bg-[#007aff]/15 text-[#0056b8] dark:text-[#8dcaff]">
      <Calculator size={17} aria-hidden="true" />
      {isRtl ? 'آزمایشگاه مرتبط' : 'Related lab'}
    </button>
  );
  const standardSections = lesson.subtopicId !== 'f7_ch03' && lesson.subtopicId !== 'f7_ch04';
  const jumpTarget = 'scroll-mt-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007aff]';
  const navigation = { fa: isRtl, prevNode, nextNode, onNavigateNode, onBackToFaculty };
  const jumps = [
    { id: 'lesson-formulas', icon: Sigma, label: isRtl ? 'فرمول‌ها' : 'Formulas' },
    { id: 'lesson-example', icon: ListChecks, label: isRtl ? 'مثال حل‌شده' : 'Example' },
    { id: 'lesson-exercises', icon: HelpCircle, label: isRtl ? 'تمرین‌ها' : 'Practice' },
  ];

  const { active: lessonPane, select: selectPane } = useStudySection(lesson.subtopicId, 'lesson-reading');

  // Persist active study resume position to PostgreSQL when signed in.
  // Never marks a lesson completed (strict visit vs explicit completion separation).
  useEffect(() => {
    if (!isSignedIn || !saveStudyPosition) {
      lastSyncedPositionKeyRef.current = '';
      return;
    }
    const positionKey = `${lesson.facultyId}:${lesson.subtopicId}:${lessonPane}`;
    if (lastSyncedPositionKeyRef.current === positionKey) return;
    lastSyncedPositionKeyRef.current = positionKey;
    const existing =
      (account?.summary?.resume?.contentId === lesson.subtopicId ? account.summary.resume : null) ??
      account?.summary?.recentPositions.find((p) => p.contentId === lesson.subtopicId) ??
      null;
    const preserveFineSection =
      lessonPane === 'lesson-reading' &&
      existing != null &&
      (existing.sectionIndex != null || existing.mediaPositionSec > 0);
    void saveStudyPosition(
      lesson.facultyId,
      lesson.subtopicId,
      preserveFineSection ? {} : { sectionKey: lessonPane }
    );
  }, [isSignedIn, saveStudyPosition, lesson.facultyId, lesson.subtopicId, lessonPane, account?.summary]);
  const sections = [
    { id: 'lesson-reading', label: isRtl ? 'درس' : 'Read' },
    { id: 'lesson-formulas', label: isRtl ? 'فرمول' : 'Formula' },
    { id: 'lesson-example', label: isRtl ? 'مثال' : 'Example' },
    { id: 'lesson-exercises', label: isRtl ? 'تمرین' : 'Quiz' },
    { id: 'lesson-review', label: isRtl ? 'مرور' : 'Review' },
  ];
  const shortcuts = (standardSections || (lesson.recommendedCalcId && onOpenCalculator)) && (
    <nav aria-label={isRtl ? 'دسترسی سریع در این درس' : 'Lesson shortcuts'}
      data-reader-chrome="hide" className={`items-stretch gap-1.5 pt-1 ${!timeStepping && lesson.recommendedCalcId && onOpenCalculator ? 'flex' : 'hidden lg:flex'}`}>
      {standardSections && jumps.map(({ id, icon: Icon, label }) => (
        <button key={id} type="button" aria-controls={id} onClick={() => jumpTo(id)}
          className="flex-1 lg-btn-clear min-w-0 min-h-11 hidden lg:flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 px-1 rounded-2xl cursor-pointer text-xs font-semibold">
          <Icon size={17} className="text-[#0065cf] dark:text-[#8dcaff]" aria-hidden="true" />
          {label}
        </button>
      ))}
      {!studyChapter && relatedLab}
    </nav>
  );
  const nextSection = sections[sections.findIndex(section => section.id === lessonPane) + 1];

  const stopJump = React.useRef<(() => void) | null>(null);
  useEffect(() => () => stopJump.current?.(), [lesson.subtopicId]);

  function jumpTo(id: string) {
    stopJump.current?.();
    const section = document.getElementById(id);
    if (!section) return;
    section.focus({ preventScroll: true });
    // Avoid mounting all intervening lazy labs during a long animated scroll.
    const align = () => section.scrollIntoView({ block: 'start', behavior: 'instant' });
    align();
    if (id === 'lesson-top' || !section.parentElement || typeof ResizeObserver === 'undefined') return;

    // Lazy sections above the target may grow. Keep it in view until the reader takes over.
    const controller = new AbortController();
    const margin = parseFloat(getComputedStyle(section).scrollMarginTop);
    const observer = new ResizeObserver(() => {
      if (Math.abs(section.getBoundingClientRect().top - margin) > 1) align();
    });
    observer.observe(section.closest('.faculty-study') ?? section.parentElement);
    const release = () => {
      observer.disconnect();
      controller.abort();
      stopJump.current = null;
    };
    stopJump.current = release;
    section.addEventListener('blur', release, { signal: controller.signal });
    for (const event of ['pointerdown', 'touchstart', 'wheel', 'keydown']) {
      window.addEventListener(event, release, { signal: controller.signal, passive: true });
    }
  }

  const ext = lesson.academicExt;
  const reviewDate = (date: string) => uiLang === 'fa'
    ? /^\d{4}-\d{2}-\d{2}$/.test(date)
      ? jalaliDateFa(`${date}T12:00:00Z`)
      : date.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)])
    : date;
  const allBibliographies = [
    ...FAC01_BIBLIOGRAPHY,
    ...FAC02_BIBLIOGRAPHY,
    ...FAC03_BIBLIOGRAPHY,
    ...FAC04_BIBLIOGRAPHY,
    ...FAC05_BIBLIOGRAPHY,
    ...FAC06_BIBLIOGRAPHY,
    ...FAC08_BIBLIOGRAPHY,
    ...FAC12_BIBLIOGRAPHY,
  ];
  const resolvedBibliography = ext?.bibliographyIds
    ? allBibliographies.filter((b) => ext.bibliographyIds!.includes(b.id))
    : [];
  const rubricTotal = ext?.qualityRubric
    ? ext.qualityRubric.depth25 +
      ext.qualityRubric.fromZero20 +
      ext.qualityRubric.examples15 +
      ext.qualityRubric.practical15 +
      ext.qualityRubric.refs10 +
      ext.qualityRubric.practice10 +
      ext.qualityRubric.ux5
    : null;

  return (
    <div data-school={lesson.facultyId} className={`faculty-study space-y-3 lg:space-y-5 ${mechanics ? "ce-study ce-statics" : ""}`}>
      <section id="lesson-top" tabIndex={-1} data-reader-chrome="hide"
        aria-label={isRtl ? 'ابزار و ناوبری درس' : 'Lesson tools and navigation'}
        className={`lg-card ${jumpTarget} rounded-[24px] p-3 max-[350px]:px-2 sm:p-4 space-y-3 text-[#102b42] dark:text-[#eff7ff]`}>
        <div className="flex items-center justify-between gap-2">
          <button type="button" onClick={onBackToFaculty}
            className="flex items-center gap-1 min-w-0 text-start text-sm font-bold min-h-10 cursor-pointer hover:underline text-[#0056b8] dark:text-[#8dcaff]">
            {isRtl ? <ChevronRight className="size-4 shrink-0" /> : <ChevronLeft className="size-4 shrink-0" />}
            <span className="md:hidden">{isRtl ? 'بازگشت به دانشکده' : 'Back to faculty'}</span>
            <span className="hidden md:inline">{isRtl ? facultyTitleFa || 'سرفصل‌های دانشکده' : facultyTitleEn || 'Faculty syllabus'}</span>
          </button>
          <div className="flex gap-2 items-center shrink-0">
            {onOpenMobileOutline && (
              <button type="button" onClick={onOpenMobileOutline}
                aria-label={isRtl ? 'فهرست دروس' : 'Lesson outline'}
                className="lg:hidden rounded-full inline-flex items-center gap-1.5 min-h-11 px-3.5 text-sm font-bold bg-[#007aff]/8 hover:bg-[#007aff]/14 text-[#102b42] dark:text-[#eff7ff] transition-colors cursor-pointer">
                <Menu size={17} aria-hidden="true" />
                <span className="hidden min-[370px]:inline">{isRtl ? 'فهرست' : 'Outline'}</span>
              </button>
            )}
            <button type="button" className="md:hidden size-11 rounded-full grid place-items-center bg-[#007aff]/8 aria-expanded:bg-[#007aff]/20"
              aria-expanded={toolsOpen} aria-controls="lesson-tools"
              aria-label={isRtl ? 'ابزار درس، نشانک و یادداشت' : 'Lesson tools, bookmark and note'}
              onClick={() => setToolsOpen(open => !open)}>
              <Ellipsis size={21} />
            </button>
            <ReaderModeToggleButton compact className="min-h-11! min-w-11!" doc={{
              id: `lesson:${lesson.subtopicId}`,
              titleFa: lesson.titleFa, titleEn: lesson.titleEn,
              subtitleFa: facultyTitleFa, subtitleEn: facultyTitleEn, langMode,
            }} />
          </div>
        </div>

        <div id="lesson-tools" data-expanded={toolsOpen}
          className="flex flex-wrap gap-1 sm:gap-2 items-center justify-between pt-3 border-t uni-divider">
          <div className="flex items-center min-[370px]:gap-0.5 sm:gap-1.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => void handleToggleCompleted()}
              disabled={completionSaving}
              aria-pressed={isCompleted}
              data-testid="lesson-complete-toggle"
              className="flex gap-1 items-center px-1 min-[370px]:px-2 sm:px-3 min-h-11 rounded-full bg-[#007aff]/10 text-[#0056b8] dark:text-[#8dcaff] aria-pressed:bg-emerald-700 aria-pressed:text-white dark:aria-pressed:text-white disabled:opacity-60 cursor-pointer"
            >
              <CheckCircle2 size={16} aria-hidden="true" />
              {completionSaving
                ? (isRtl ? 'در حال ذخیره...' : 'Saving...')
                : isCompleted
                  ? (isRtl ? 'تکمیل شد' : 'Done')
                  : (isRtl ? 'تکمیل درس' : 'Complete')}
            </button>
            <button type="button" onClick={handleToggleBookmark} aria-pressed={isBookmarked}
              aria-label={isRtl ? 'نشان‌گذاری درس' : 'Bookmark lesson'}
              className="min-h-11 min-w-11 rounded-full flex items-center justify-center gap-1.5 sm:px-3 hover:bg-[#007aff]/8 aria-pressed:bg-[#007aff]/12 aria-pressed:text-[#0056b8] dark:aria-pressed:text-[#8dcaff] cursor-pointer">
              <Bookmark size={17} fill={isBookmarked ? 'currentColor' : 'none'} aria-hidden="true" />
              <span className="hidden sm:inline">{isRtl ? 'نشانک' : 'Bookmark'}</span>
            </button>
            <button type="button" onClick={() => setNoteOpen(prev => !prev)}
              aria-label={isRtl ? 'یادداشت شخصی' : 'Personal note'} aria-expanded={noteOpen}
              aria-controls={noteOpen ? 'lesson-note' : undefined}
              className="relative min-h-11 min-w-11 rounded-full flex items-center justify-center gap-1.5 sm:px-3 hover:bg-[#007aff]/8 aria-expanded:bg-[#007aff]/12 cursor-pointer">
              <FileText size={17} aria-hidden="true" />
              <span className="hidden sm:inline">{isRtl ? 'یادداشت' : 'Note'}</span>
              {noteDraft.trim() && <span className="absolute top-2 end-2 size-1.5 rounded-full bg-[#007aff]" />}
            </button>
          </div>
          <LessonNavigation {...navigation} compact />
        </div>
        {syncFeedbackError && (
          <div
            role="alert"
            data-testid="lesson-sync-error"
            className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-800 dark:text-rose-200"
          >
            <AlertTriangle size={15} className="shrink-0 mt-0.5" aria-hidden="true" />
            <span>{syncFeedbackError}</span>
          </div>
        )}
        {isSignedIn && account && account.syncState === 'pending_sync' && (
          <div
            role="status"
            data-testid="lesson-pending-sync-notice"
            className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-900 dark:text-amber-200"
          >
            <span>
              {isRtl
                ? `در انتظار ارسال به حساب (${account.pendingCount.toLocaleString('fa-IR')} تغییر آفلاین)`
                : `Pending upload to account (${account.pendingCount} offline change${account.pendingCount > 1 ? 's' : ''})`}
            </span>
          </div>
        )}
      </section>

      {/* Personal lesson note */}
      {noteOpen && (
        <section id="lesson-note" className="bg-white dark:bg-[#122333] border border-[#173B59]/30 dark:border-[#243B4E] rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#173B59] dark:text-slate-100 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[#007AFF]" />
              <span>{t('یادداشت شخصی برای این درس', 'Personal Lesson Note')}</span>
            </span>
            {noteSavedToast && (
              <span className={`text-xs font-semibold ${noteQueuedOffline ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-emerald-400'}`}>
                {noteQueuedOffline
                  ? uiLang === 'fa'
                    ? 'در انتظار ارسال به حساب'
                    : 'Queued for sync'
                  : uiLang === 'fa'
                    ? 'ذخیره شد ✓'
                    : 'Saved ✓'}
              </span>
            )}
          </div>
          <textarea
            rows={3}
            aria-label={isRtl ? 'متن یادداشت شخصی' : 'Personal note text'}
            value={noteDraft}
            onChange={(e) => handleNoteDraftChange(e.target.value)}
            placeholder={
              uiLang === 'fa'
                ? 'نکات کلیدی، فرمول‌ها یا یادآوری‌های خود را اینجا بنویسید...'
                : 'Write key takeaways, formula notes, or reminders here...'
            }
            className="w-full rounded-xl border border-[#647783]/30 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] p-3 text-base sm:text-sm text-[#1A242D] dark:text-slate-100 focus:outline-none focus:border-[#007AFF]"
          />
          <div className="flex items-center justify-end gap-2">
            <button
 type="button"
 onClick={handleSaveNote}
 className="lg-btn-tinted min-h-[44px] px-4 py-2 rounded-full text-xs font-bold bg-[#0066D6] hover:bg-[#0055B3] text-white dark:bg-[#0062CC] dark:hover:bg-[#0052AD] cursor-pointer"
 >
              {uiLang === 'fa' ? 'ذخیره یادداشت' : 'Save Note'}
            </button>
          </div>
        </section>
      )}

      {/* 1. عنوان درس + 2. پیش‌نیازها + 3. اهداف یادگیری (آرام و بدون جعبه‌های تودرتو) */}
      {mechanics ? (
        <CourseTitle lang={langMode} subject={isRtl ? 'استاتیک' : 'Statics'} code={lesson.code}
          position={curriculumPositionLabel}
          title={<RichMathText text={isRtl ? lesson.titleFa : lesson.titleEn} />}
          secondary={<RichMathText text={lesson.titleEn} />}>
          <div className="ce-facts">
            <span data-testid="lesson-session-estimate">{isRtl
              ? estimateLessonSessionFromLesson(lesson).labelFa
              : estimateLessonSessionFromLesson(lesson).labelEn}</span>
            {relatedLab && <div data-reader-chrome="hide">{relatedLab}</div>}
          </div>
          {ext && ext.reviewStatus && ext.reviewStatus !== 'published' && (
            <small>{ext.reviewStatus === 'in_review'
              ? t('در حال بازبینی علمی', 'In scientific review')
              : t('پیش‌نویس ساختاریافته', 'Structured draft')}</small>
          )}
          <div className="hidden lg:block">{standardSections && jumps.map(({id, icon: Icon, label}) => (
            <button type="button" key={id} onClick={() => jumpTo(id)} className="ce-shortcut">
              <Icon size={16} aria-hidden />{label}
            </button>
          ))}</div>
        </CourseTitle>
      ) : (
      <section className="uni-panel p-4 sm:p-6 lg:p-7 space-y-6">
        <div className="space-y-2.5 max-w-3xl">
          {studyChapter || timeStepping ? (
            <div className="space-y-1">
              <div className="text-sm font-bold text-[#005abb] dark:text-sky-300">
                {isRtl ? 'چوپرا · فصل ' : 'Chopra · Chapter '}
                {Number(ext?.chopraMeta?.chapterNumber ?? lesson.subtopicId.slice(-2)).toLocaleString(isRtl ? 'fa-IR' : 'en')}
                {ext?.chopraMeta?.pages && <>
                  <span className="mx-2 opacity-60">/</span>
                  {isRtl ? 'صفحات ' : 'pp. '}
                  <bdi dir="ltr">{isRtl ? ext.chopraMeta.pages.replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]) : ext.chopraMeta.pages}</bdi>
                </>}
              </div>
              <h1 className="uni-h1">{studyChapter ? studyChapter[uiLang] : (isRtl ? 'ارزیابی عددی پاسخ دینامیکی' : 'Numerical evaluation of dynamic response')}</h1>
            </div>
          ) : <>
          <div className="flex flex-wrap items-center gap-2 uni-kicker">
            <span className="uni-kicker-code">
              {lesson.code}
            </span>
            <span aria-hidden="true" className="opacity-50">·</span>
            <span>{curriculumPositionLabel ?? t('درسنامه دانشگاهی', 'University Lesson')}</span>
            {ext && (
              <>
                <span aria-hidden="true" className="opacity-50">·</span>
                <bdi dir="ltr" className="font-mono-tabular">
                  {reviewDate(ext.lastReviewedDate)}
                </bdi>
                {ext.version && (
                  <>
                    <span aria-hidden="true" className="opacity-50">·</span>
                    <bdi dir="ltr" className="font-mono-tabular">
                      {uiLang === 'fa'
                        ? ext.version.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)])
                        : ext.version}
                    </bdi>
                  </>
                )}
                {ext.reviewStatus && ext.reviewStatus !== 'published' && (
                  <>
                    <span aria-hidden="true" className="opacity-50">·</span>
                    <span className="text-amber-700 dark:text-amber-300 font-semibold">
                      {ext.reviewStatus === 'in_review'
                        ? t('در حال بازبینی علمی', 'In Scientific Review')
                        : t('پیش‌نویس ساختاریافته', 'Structured Draft')}
                    </span>
                  </>
                )}
              </>
            )}
          </div>
          <h1 className="uni-h1">
            <RichMathText text={langMode === 'en' ? lesson.titleEn : lesson.titleFa} />
          </h1>
          </>}
          {langMode === 'bi' && (
            <div className="text-sm font-medium text-[#647783] dark:text-[#94A8B6]" dir="ltr">
              <RichMathText text={lesson.titleEn} />
            </div>
          )}
          {!studyChapter && (
            <div className="text-xs font-semibold text-[#647783] dark:text-[#94A8B6]" data-testid="lesson-session-estimate">
              {langMode === 'en'
                ? estimateLessonSessionFromLesson(lesson).labelEn
                : estimateLessonSessionFromLesson(lesson).labelFa}
            </div>
          )}
          {timeStepping && (
            <Suspense fallback={<div className="h-[60px] rounded-3xl lg-card animate-pulse" />}>
              <ChopraCh05AudioPlayer isFa={isRtl} />
            </Suspense>
          )}
          {['f4_mix_lab', 'f4_materials', 'f4_flex_pave'].includes(lesson.subtopicId) && (
            <div className="grid gap-3">
              <AsphaltLabLauncher lang={langMode} onOpenLesson={onNavigateCrossFacultyLesson
                ? id => onNavigateCrossFacultyLesson('fac04', id) : undefined} />
              <PlantLauncher lang={langMode} />
            </div>
          )}
          {!studyChapter && shortcuts}
        </div>
      </section>)}

      {hasCompactChopraPodcast && (
        <Suspense fallback={<div className="h-72 rounded-3xl lg-card animate-pulse" />}>
          <ChopraLessonAudioPlayer lessonId={lesson.subtopicId} isFa={isRtl} compact={false} studyLayout={false} />
        </Suspense>
      )}


      {!mechanics && facultyPodcastForLesson(lesson.subtopicId) && (
        <Suspense fallback={<div className="h-72 rounded-3xl lg-card animate-pulse" />}>
          <FacultyLessonPodcastPlayer lessonId={lesson.subtopicId} isFa={isRtl} />
        </Suspense>
      )}

      {studyChapter && (
        <>
          <Suspense fallback={<div className="h-72 rounded-3xl lg-card animate-pulse" />}>
            <studyChapter.Player isFa={isRtl} />
          </Suspense>
          <Suspense fallback={<div className="h-96 rounded-3xl lg-card animate-pulse" />}>
            <studyChapter.Studio langMode={langMode} />
          </Suspense>
          {lesson.subtopicId === 'f7_ch01' && (
            <details id="ch01-preserved-lab" className="scroll-mt-24 space-y-3">
              <summary data-testid="ch01-jump-to-lab" className="lg-btn-clear rounded-2xl min-h-12 p-4 cursor-pointer font-bold">
                {isRtl ? 'آزمایشگاه ال‌سنترو و تحلیل پوش‌آور' : 'El Centro and pushover lab'}
              </summary>
              <ViewportSection>
                <Suspense fallback={<div className="h-64 rounded-3xl lg-card animate-pulse" />}>
                  <ChopraCh01MasteryStudio langMode={langMode} hideAudioPlayer />
                </Suspense>
              </ViewportSection>
            </details>
          )}
          {relatedLab && <div className="flex" data-reader-chrome="hide">{relatedLab}</div>}
        </>
      )}

      <ChapterResources key={studyChapter ? lesson.subtopicId : undefined} label={studyChapter ? (isRtl ? 'منابع تکمیلی، فلش‌کارت و آزمون' : 'Further study, flashcards and exam') : undefined}>
      {studyChapter && standardSections && <div className="hidden lg:block">{shortcuts}</div>}
      {standardSections && (
        <MobileStudyNav label={isRtl ? 'بخش‌های درس' : 'Lesson sections'}
          items={sections} active={lessonPane} select={selectPane} />
      )}
      <div id="lesson-reading" tabIndex={-1} className="study-pane space-y-4 lg:space-y-5"
        data-study-inactive={standardSections && lessonPane !== 'lesson-reading'}>
        {getAutoPresentationForLesson(lesson.subtopicId) ? (
          <ErrorBoundary
            langMode={langMode}
            fallbackTitleFa="خطا در بارگذاری ارائهٔ تعاملی"
            fallbackTitleEn="Interactive presentation could not load"
          >
            <Suspense
              fallback={
                <div role="status" className="h-64 rounded-2xl border border-slate-200 dark:border-slate-800 animate-pulse" />
              }
            >
              <AutoPresentationPlayer lessonId={lesson.subtopicId} langMode={langMode} />
            </Suspense>
          </ErrorBoundary>
        ) : (() => {
          const relatedLink = getRelatedAutoPresentationLink('lesson', lesson.subtopicId);
          if (!relatedLink) return null;
          return (
            <AutoPresentationCrossLinkCard
              link={relatedLink}
              langMode={langMode}
              onOpen={(link) => {
                if (link.targetKind === 'lesson' && link.targetFacultyId && onNavigateCrossFacultyLesson) {
                  onNavigateCrossFacultyLesson(link.targetFacultyId, link.targetId);
                  return;
                }
                if (link.targetKind === 'chapter' && onNavigateNode) {
                  onNavigateNode({
                    key: `chapter:${link.targetId}`,
                    kind: 'chapter',
                    targetId: link.targetId,
                    code: 'MOM',
                    titleFa: link.titleFa,
                    titleEn: link.titleEn,
                    groupFa: 'مقاومت مصالح',
                    groupEn: 'Mechanics of Materials',
                  });
                  return;
                }
                window.location.assign(link.targetRoute);
              }}
            />
          );
        })()}
        {timeStepping && (
          <Suspense fallback={<div className="h-96 rounded-3xl lg-card animate-pulse" />}>
            <ChopraCh05TextbookStudio fa={isRtl} />
          </Suspense>
        )}
        {guided && GuidedLesson ? (
          <div>
            <ErrorBoundary langMode={langMode} fallbackTitleFa="خطا در نمایش درس" fallbackTitleEn="Lesson could not load">
              <Suspense fallback={<div role="status" className="min-h-72">{isRtl ? 'آماده‌سازی درس…' : 'Loading lesson…'}</div>}>
                <GuidedLesson lang={langMode} onPractice={() => {
                  if (window.matchMedia('(width < 64rem)').matches) selectPane('lesson-exercises');
                  else jumpTo('lesson-exercises');
                }} />
              </Suspense>
            </ErrorBoundary>
            <details className="ce-prerequisites">
              <summary>{t(guided.activity[0], guided.activity[1])}</summary>
              <ConceptPlate topic={guided.topic} lang={langMode} />
            </details>
          </div>
        ) : mechanics && lesson.diagramType && (
          <ConceptPlate key={lesson.subtopicId} topic={lesson.diagramType} lang={langMode} />
        )}
        {mechanics && facultyPodcastForLesson(lesson.subtopicId) && (
          <details className="ce-podcast" key={`podcast-${lesson.subtopicId}`}>
            <summary><Headphones size={18} aria-hidden/>{isRtl ? 'پادکست این درس' : 'Lesson podcast'}</summary>
            <Suspense fallback={<div role="status">{isRtl ? 'آماده‌سازی پادکست…' : 'Loading podcast…'}</div>}>
              <FacultyLessonPodcastPlayer lessonId={lesson.subtopicId} isFa={isRtl} />
            </Suspense>
          </details>
        )}
        <MobileStudyDetails key={`preparation-${lesson.subtopicId}`} id="lesson-preparation"
          label={isRtl ? 'پیش‌نیازها و اهداف درس' : 'Prerequisites and goals'}>
        <section className="uni-panel p-4 sm:p-6 lg:p-7 space-y-4">
          {mechanics && ext && <div className="ce-secondary">
            {isRtl ? 'آخرین بازبینی' : 'Last review'} <bdi dir="ltr">{reviewDate(ext.lastReviewedDate)}</bdi>
            {ext.version && <> · <bdi dir="ltr">{ext.version}</bdi></>}
          </div>}
          {ext && (
            <p className="uni-muted pt-1">
              <RichMathText text={langMode === 'en' ? ext.standardDisclaimerEn : ext.standardDisclaimerFa} />
            </p>
          )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-[#173B59] dark:text-slate-200 flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-[#007AFF] shrink-0" />
              <span>{t('۲. پیش‌نیازها', '2. Prerequisites')}</span>
            </div>
            <ul className="list-disc ps-5 space-y-1.5 text-[13.5px] sm:text-sm text-[#1A242D]/85 dark:text-slate-300 leading-[1.8]">
              {(langMode === 'en' ? lesson.prerequisitesEn : lesson.prerequisitesFa).map((p, i) => (
                <li key={i} className="text-start"><RichMathText text={p} /></li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-bold text-[#173B59] dark:text-slate-200 flex items-center gap-1.5">
              <ListChecks className="w-4 h-4 text-[#007AFF] shrink-0" />
              <span>{t('۳. اهداف یادگیری', '3. Learning Objectives')}</span>
            </div>
            <ul className="list-disc ps-5 space-y-1.5 text-[13.5px] sm:text-sm text-[#1A242D]/85 dark:text-slate-300 leading-[1.8]">
              {(langMode === 'en' ? lesson.learningObjectivesEn : lesson.learningObjectivesFa).map((o, i) => (
                <li key={i} className="text-start"><RichMathText text={o} /></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

          {sharedStaticsHero && <LessonHeroImage subtopicId={lesson.subtopicId} fa={isRtl} />}
        </MobileStudyDetails>

      {!sharedStaticsHero && <LessonHeroImage subtopicId={lesson.subtopicId} fa={isRtl} />}

      {/* Mental map / advance organizer (Ausubel; Novak concept maps):
          where you came from, where you are, where this leads, and why. */}
      <MobileStudyDetails
        key={`path-${lesson.subtopicId}`}
        id="lesson-path-map"
        label={isRtl ? 'نقشه مسیر این درس' : 'Path map for this lesson'}
      >
      <section
        aria-label={uiLang === 'fa' ? 'نقشه مسیر این درس' : 'Path map for this lesson'}
        className="cv-auto bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] rounded-2xl p-4 sm:p-6 space-y-3"
      >
        <h2 className="text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
          <Compass className="w-4 h-4 text-[#007AFF] shrink-0" />
          <span>{t('نقشه مسیر: کجایی، از کجا آمدی، به کجا می‌روی؟', 'Path Map: Where You Are, Where You Came From, Where This Leads')}</span>
        </h2>
        <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[13.5px] sm:text-sm leading-[1.8]">
          <li className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-3.5 space-y-1">
            <div className="text-xs font-bold text-teal-800 dark:text-teal-300">{t('از کجا آمدی', 'Where you came from')}</div>
            <div className="text-slate-700 dark:text-slate-300">
              {prevNode
                ? <>{prevNode.code} · {langMode === 'en' ? prevNode.titleEn : prevNode.titleFa}</>
                : t('شروع این مسیر؛ پیش‌نیازها را در بخش ۲ ببین.', 'Start of this path; see the prerequisites in section 2.')}
            </div>
          </li>
          <li className="rounded-xl border-2 border-teal-600/50 dark:border-teal-500/50 bg-teal-50/60 dark:bg-teal-950/30 p-3.5 space-y-1" aria-current="step">
            <div className="text-xs font-bold text-teal-800 dark:text-teal-300">{t('الان اینجایی', 'You are here')}</div>
            <div className="font-bold text-[#173B59] dark:text-white">{lesson.code} · {langMode === 'en' ? lesson.titleEn : lesson.titleFa}</div>
          </li>
          <li className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0B1722] p-3.5 space-y-1">
            <div className="text-xs font-bold text-teal-800 dark:text-teal-300">{t('به کجا می‌روی', 'Where this leads')}</div>
            <div className="text-slate-700 dark:text-slate-300">
              {nextNode
                ? <>{nextNode.code} · {langMode === 'en' ? nextNode.titleEn : nextNode.titleFa}</>
                : t('پایان این مسیر؛ کاربردهای بعدی را در پیوندهای این درس ببین.', 'End of this path; see this lesson’s links for what it unlocks.')}
            </div>
          </li>
        </ol>
        {ext?.crossFacultyLinks && ext.crossFacultyLinks.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-slate-600 dark:text-slate-300">{t('این درس در حرفه به کجا وصل می‌شود:', 'Where this connects in the profession:')}</span>
            {ext.crossFacultyLinks.slice(0, 4).map((lnk) => (
              <button
                key={`${lnk.facultyId}:${lnk.lessonId}`}
                type="button"
                disabled={!onNavigateCrossFacultyLesson}
                onClick={() => onNavigateCrossFacultyLesson?.(lnk.facultyId, lnk.lessonId)}
                className="px-3 py-1.5 rounded-full border border-teal-600/40 text-teal-800 dark:text-teal-300 font-semibold hover:bg-teal-50 dark:hover:bg-teal-950/40 disabled:opacity-50 cursor-pointer disabled:cursor-default"
              >
                {langMode === 'en' ? lnk.labelEn : lnk.labelFa}
              </button>
            ))}
          </div>
        )}
      </section>
      </MobileStudyDetails>


      {/* Integrated 14-Chapter Fluid Mechanics Course Shell + 7-Tab Live SI Workbench for CE-801 (f8_fluids) */}
      {lesson.subtopicId === 'f8_fluids' && (
        <div className="space-y-6">
          <Suspense fallback={<div className="h-80 rounded-2xl bg-slate-100 dark:bg-slate-800/60 animate-pulse" />}>
            <FluidMechanicsCourseHub
              langMode={langMode}
              embeddedInLesson
              onOpenLesson={
                onNavigateCrossFacultyLesson
                  ? (lessonId) => onNavigateCrossFacultyLesson('fac08', lessonId)
                  : undefined
              }
              onOpenCrossFacultyLesson={
                onNavigateCrossFacultyLesson
                  ? (fid, lid) => {
                      if (lid) onNavigateCrossFacultyLesson(fid, lid);
                    }
                  : undefined
              }
              onOpenLiveWorkbench={(tab) => {
                if (tab) {
                  setFluidStudioTab(tab);
                  setFluidStudioTick((n) => n + 1);
                }
                document
                  .getElementById('fluid-mechanics-studio')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />
          </Suspense>
          <div className="scroll-mt-24">
            <Suspense fallback={<div className="h-96 rounded-2xl bg-slate-100 dark:bg-slate-800/60 animate-pulse" />}>
              <FluidMechanicsStudio
                langMode={langMode}
                requestedTab={fluidStudioTab}
                requestedTabTick={fluidStudioTick}
              />
            </Suspense>
          </div>
        </div>
      )}

      {/* Sleek Fluid Mechanics Chapter Navigation Strip for published FM-01..FM-04 chapters */}
      {lesson.subtopicId.startsWith('fm_ch') && onNavigateCrossFacultyLesson && (
        <nav
          aria-label={t('ناوبری فصول منتشرشده مکانیک سیالات', 'Fluid Mechanics Published Chapters Navigation')}
          className="rounded-2xl border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3.5 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'fm_ch01', code: 'FM-01', fa: 'فصل ۱: مبانی و SI', en: 'Ch. 1: Fundamentals' },
              { id: 'fm_ch02', code: 'FM-02', fa: 'فصل ۲: خواص سیالات', en: 'Ch. 2: Properties' },
              { id: 'fm_ch03', code: 'FM-03', fa: 'فصل ۳: استاتیک سیالات', en: 'Ch. 3: Statics' },
              { id: 'fm_ch04', code: 'FM-04', fa: 'فصل ۴: سینماتیک', en: 'Ch. 4: Kinematics' },
            ].map((item) => {
              const active = lesson.subtopicId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigateCrossFacultyLesson('fac08', item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#007AFF] text-white'
                      : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-[#C8D6E2] hover:bg-slate-200/80 dark:hover:bg-[#173046]'
                  }`}
                >
                  <span dir="ltr" className="font-mono-tabular text-[11px] opacity-85">
                    {item.code}
                  </span>
                  <span>{uiLang === 'en' ? item.en : item.fa}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => onNavigateCrossFacultyLesson('fac08', 'f8_fluids')}
            className="text-xs font-semibold text-[#007AFF] hover:underline"
          >
            {t('بازگشت به نقشه ۱۴ فصل و استودیوی CE-801', 'Back to 14-Chapter Course Hub (CE-801)')}
          </button>
        </nav>
      )}

      {/* Legacy lesson sections 0, 4–14 are superseded on f7_ch03 & f7_ch04 by their dedicated TextbookStudios */}
      {standardSections && (
        <>
      {(!!ext?.beforeYouStartPrereqs?.length || ext?.beginnerOrientation) && (
      <MobileStudyDetails key={`beginner-${lesson.subtopicId}`} id="lesson-beginner"
        label={isRtl ? 'راهنمای شروع از صفر' : 'Beginner’s guide'}>
      {/* قبل از شروع این فصل چه چیزهایی باید بدانم؟ (تشخیص و آموزش جبرانی بدون سرزنش) */}
      {ext?.beforeYouStartPrereqs && ext.beforeYouStartPrereqs.length > 0 && (
        <BeforeYouStartDiagnostics items={ext.beforeYouStartPrereqs} langMode={langMode} />
      )}

      {/* 11-Point Beginner Onboarding Section (when academicExt.beginnerOrientation exists) */}
      {ext?.beginnerOrientation && (
        <section className="bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#647783]/18 dark:border-[#243B4E] pb-3">
            <h2 className="text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span>{t('۰. راهنمای ۱۱موردی ورود از صفر به این درس', '0. 11-Point Zero-Prerequisite Course Guide')}</span>
            </h2>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {uiLang === 'fa' ? 'ویژه دانشجوی مبتدی و مرور پایه' : 'Beginner Friendly Guide'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/75 dark:bg-[#0B1722] p-3.5 space-y-1">
              <div className="font-bold text-teal-800 dark:text-teal-300">
                {uiLang === 'fa' ? 'چرایی و موضوع درس' : 'What & Why'}
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText text={langMode === 'en' ? ext.beginnerOrientation.whatAndWhyEn : ext.beginnerOrientation.whatAndWhyFa} />
              </p>
            </div>
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/75 dark:bg-[#0B1722] p-3.5 space-y-1">
              <div className="font-bold text-teal-800 dark:text-teal-300">
                {uiLang === 'fa' ? 'نقش مهندس در این گام' : 'Engineer Role'}
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText text={langMode === 'en' ? ext.beginnerOrientation.whatEngineerDoesEn : ext.beginnerOrientation.whatEngineerDoesFa} />
              </p>
            </div>
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/75 dark:bg-[#0B1722] p-3.5 space-y-1">
              <div className="font-bold text-teal-800 dark:text-teal-300">
                {uiLang === 'fa' ? 'مسئله انسانی حل‌شده' : 'Human Problem Solved'}
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText text={langMode === 'en' ? ext.beginnerOrientation.humanProblemSolvedEn : ext.beginnerOrientation.humanProblemSolvedFa} />
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/15 p-3.5 space-y-1.5">
              <div className="font-bold text-amber-900 dark:text-amber-300">
                {uiLang === 'fa' ? 'مثال‌های ملموس روزمره' : 'Everyday Physical Examples'}
              </div>
              <ul className="list-disc ps-4 space-y-1 text-slate-700 dark:text-slate-300">
                {(langMode === 'en' ? ext.beginnerOrientation.everydayExamplesEn : ext.beginnerOrientation.everydayExamplesFa).map((ex, i) => (
                  <li key={i}><RichMathText text={ex} /></li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/75 dark:bg-[#0B1722] p-3.5 space-y-1.5">
              <div className="font-bold text-[#173B59] dark:text-white">
                {uiLang === 'fa' ? 'نرم‌افزارها و نقشه مطالعه درس' : 'Tools & Lesson Roadmap'}
              </div>
              <ul className="list-disc ps-4 space-y-1 text-slate-700 dark:text-slate-300">
                {(langMode === 'en' ? ext.beginnerOrientation.toolsAndSoftwareEn : ext.beginnerOrientation.toolsAndSoftwareFa).map((tItem, i) => (
                  <li key={`t-${i}`}><RichMathText text={tItem} /></li>
                ))}
                {(langMode === 'en' ? ext.beginnerOrientation.lessonRoadmapEn : ext.beginnerOrientation.lessonRoadmapFa).map((rItem, i) => (
                  <li key={`r-${i}`}><RichMathText text={rItem} /></li>
                ))}
              </ul>
            </div>
          </div>

          <LessonPractice key={lesson.subtopicId} fa={isRtl}
            source={{ readiness: ext.beginnerOrientation.readinessQuestions }} />
        </section>
      )}

      </MobileStudyDetails>
      )}

      <LessonSupplement label={timeStepping ? (isRtl ? 'متن تکمیلی و واژه‌نامه' : 'Further reading and glossary') : undefined}>
      {/* 4. مقدمه و کاربرد مهندسی + 5. آموزش مفهومی + 6. تعاریف */}
      <section className="lesson-prose cv-auto bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] rounded-2xl p-5 sm:p-7 space-y-7">
        {lesson.visualFigures && lesson.visualFigures.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3">
              <h2 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                <span>{guided ? t(guided.application[0], guided.application[1]) : t('۴. مقدمه و کاربرد مهندسی', '4. Introduction & Engineering Application')}</span>
              </h2>
              <p className="text-[15px] text-slate-700 dark:text-slate-300 leading-[1.9] max-w-[68ch]">
                <RichMathText text={langMode === 'en' ? lesson.introductionEn : lesson.introductionFa} />
              </p>
            </div>
            {(() => {
              const primaryFig = lesson.visualFigures[0];
              const isBroken = !!failedImages[primaryFig.src];
              return (
                <figure className="lg:col-span-5 study-figure">
                  <div className="study-plate study-preview">
                    {!isBroken ? (
                      <button
 type="button"
 onClick={() => setLightboxFigure(primaryFig)}
 aria-label={uiLang === 'fa' ? `بزرگ‌نمایی: ${primaryFig.titleFa}` : `Zoom: ${primaryFig.titleEn}`}
 className="block w-full cursor-zoom-in"
 >
                        <img
                          src={primaryFig.src}
                          alt={langMode === 'en' ? primaryFig.titleEn : primaryFig.titleFa}
                          {...getImageDeliveryAttrs('above_fold_figure', 'engineering_4_3')}
                          referrerPolicy="no-referrer"
                          onError={() => setFailedImages((p) => ({ ...p, [primaryFig.src]: true }))}
                          className="w-full aspect-[4/3] object-contain"
                        />
                        <span className="plate-inspect">
                          <Maximize2 className="w-3 h-3" />
                          <span>{uiLang === 'fa' ? 'بزرگ‌نمایی' : 'Inspect'}</span>
                        </span>
                      </button>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 text-center text-slate-500 dark:text-slate-400">
                        <ImageOff className="w-6 h-6 text-slate-400" />
                        <span className="text-xs font-semibold">
                          <RichMathText text={langMode === 'en' ? primaryFig.titleEn : primaryFig.titleFa} />
                        </span>
                      </div>
                    )}
                  </div>
                  <figcaption className="p-3.5 space-y-1 border-t border-slate-200/70 dark:border-slate-800">
                    <div className="text-xs font-bold text-[#173B59] dark:text-white">
                      <RichMathText text={langMode === 'en' ? primaryFig.titleEn : primaryFig.titleFa} />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-[1.7]">
                      <RichMathText text={langMode === 'en' ? primaryFig.captionEn : primaryFig.captionFa} />
                    </p>
                  </figcaption>
                </figure>
              );
            })()}
          </div>
        ) : (
          <div className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
              <span>{t('۴. مقدمه و کاربرد مهندسی', '4. Introduction & Engineering Application')}</span>
            </h2>
            <p className="text-[15px] text-slate-700 dark:text-slate-300 leading-[1.9]">
              <RichMathText text={langMode === 'en' ? lesson.introductionEn : lesson.introductionFa} />
            </p>
          </div>
        )}

        {!GuidedLesson && (
        <div className="space-y-3 pt-5 border-t border-[#647783]/18 dark:border-[#243B4E]/80">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-white">
              {t('۵. آموزش مفهومی (به زبان ساده پیش از فرمول)', '5. Plain-Language Conceptual Intuition')}
            </h2>
            {lesson.facultyId === 'fac04' && (
              <button
 type="button"
 onClick={() => setShowVisualStudio((p) => !p)}
 className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-teal-300 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/30 text-teal-800 dark:text-teal-300 hover:border-teal-600 cursor-pointer"
 >
                <HardHat className="w-3.5 h-3.5" />
                <span>
                  {showVisualStudio
                    ? uiLang === 'fa' ? 'بستن کارگاه انیمیشن' : 'Hide Animated Lab'
                    : uiLang === 'fa' ? 'انیمیشن ماشین‌آلات و لایه‌ها' : 'Open Animated Lab'}
                </span>
              </button>
            )}
          </div>
          <div className="space-y-3.5 text-slate-700 dark:text-slate-300">
            {(langMode === 'en' ? lesson.conceptualExplanationEn : lesson.conceptualExplanationFa).map((para, i) => (
              <p key={i}><RichMathText text={para} /></p>
            ))}
          </div>
          {lesson.facultyId === 'fac04' && showVisualStudio && (
            <div className="pt-3">
              <Suspense
                fallback={
                  <div className="bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-6 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3]">
                    {langMode === 'en' ? 'Loading highway visual studio...' : 'در حال بارگذاری کارگاه انیمیشن راهسازی...'}
                  </div>
                }
              >
                <HighwayVisualStudio
                  langMode={langMode}
                  initialTab={defaultVisualTab ?? 'machinery'}
                  compactMode
                  onOpenCalculatorMode={
                    onOpenCalculator
                      ? (m) => onOpenCalculator('highway_lab', undefined, undefined, undefined, m)
                      : undefined
                  }
                />
              </Suspense>
            </div>
          )}
        </div>
        )}

        <MobileStudyDetails key={`definitions-${lesson.subtopicId}`} id="lesson-definitions"
          label={isRtl ? 'تعاریف و اصطلاحات کلیدی' : 'Key definitions'}>
          <h2 data-study-inactive="true" className="text-base sm:text-lg font-bold text-[#173B59] dark:text-white">
            {t('۶. تعاریف و اصطلاحات کلیدی', '6. Key Definitions & Terminology')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lesson.definitions.map((d, i) => (
              <div key={i} className={`rounded-xl bg-slate-50/80 dark:bg-[#0B1722]/90 p-4 space-y-1.5 ${getBalancedTwoColSpan(i, lesson.definitions.length)}`}>
                <div className="text-sm font-bold text-teal-800 dark:text-teal-300">
                  <RichMathText text={langMode === 'en' ? d.termEn : d.termFa} />
                </div>
                <p className="text-[13.5px] sm:text-sm text-slate-600 dark:text-slate-300 leading-[1.8]">
                  <RichMathText text={langMode === 'en' ? d.defEn : d.defFa} />
                </p>
              </div>
            ))}
          </div>
        </MobileStudyDetails>
      </section>

      </LessonSupplement>

      {timeStepping && relatedLab && <div data-reader-chrome="hide" className="flex lg:hidden">{relatedLab}</div>}
      {/* Chopra Phase 7 Interactive 3D / 2D / Live Charts / Studio Plates (Fac07 chapters 5..23 & appendices) */}
      {!studyChapter && (lesson.facultyId === 'fac07' || lesson.subtopicId.startsWith('f7_')) && (
        <Suspense fallback={<div className="h-48 rounded-2xl bg-slate-100/70 dark:bg-slate-800/40 animate-pulse" />}>
          <LessonSupplement label={timeStepping ? (isRtl ? 'شبیه‌ساز سه‌بعدی و نمودارها' : '3D simulation and charts') : undefined}>
            <ChopraMultimediaStudio lessonId={lesson.subtopicId} langMode={langMode} />
          </LessonSupplement>
        </Suspense>
      )}

        </>
      )}
      </div>

      {standardSections && (
        <>
      {/* 7. فرمول‌ها و تعریف نمادها + 8. واحدهای اندازه‌گیری */}
      <section id="lesson-formulas" tabIndex={-1} data-study-inactive={lessonPane !== 'lesson-formulas'} className={`study-pane ${jumpTarget} lg-card rounded-[24px] p-3 sm:p-5 space-y-5`}>
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
              <Sigma className="size-5 shrink-0 text-[#0065cf] dark:text-[#8dcaff]" />
              <span>{t('۷. فرمول‌ها و تعریف نمادها', '7. Formulas & symbols')}</span>
            </h2>
            {lesson.formulas.length > 0 && (
              <button type="button" aria-pressed={enlarged} onClick={() => setEnlarged(v => !v)}
                aria-label={isRtl ? 'بزرگ‌نمایی فرمول‌ها' : 'Enlarge equations'}
                className="lg-btn-clear min-h-10 min-w-10 px-2.5 rounded-full flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer aria-pressed:ring-2 aria-pressed:ring-[#007aff]">
                {enlarged ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
                <span className="hidden sm:inline">{enlarged ? (isRtl ? 'اندازهٔ اصلی' : 'Reset size') : (isRtl ? 'بزرگ‌نمایی' : 'Enlarge')}</span>
              </button>
            )}
          </div>
          {lesson.formulas.length > 0 && (
            <p className="text-sm leading-6 text-[#476177] dark:text-[#b4ccdf]">
              {isRtl ? 'برای بررسی نمادها، روی فرمول بزن.' : 'Select a formula to explore its symbols.'}
            </p>
          )}
          <div className={`grid grid-cols-1 gap-3 ${enlarged ? '' : 'lg:grid-cols-2'}`}>
            {lesson.formulas.map((f, i) => {
              const deep = ext?.formulaDetails?.find((fd) => fd.formulaIndex === i);
              return (
                <div key={i} className={`min-w-0 rounded-2xl border border-[#173b59]/10 dark:border-white/10 bg-[#007aff]/[0.045] dark:bg-[#3291ff]/8 p-3 sm:p-4 space-y-3 ${enlarged ? '' : getBalancedLgTwoColSpan(i, lesson.formulas.length)}`}>
                  <div className="text-sm leading-6 font-bold text-[#173B59] dark:text-white">
                    <RichMathText text={langMode === 'en' ? f.nameEn : f.nameFa} />
                  </div>
                  <LessonEquation expr={f.latex} fa={isRtl} enlarged={enlarged} />
                  <p className="text-sm leading-7 text-[#39536a] dark:text-[#c0d3e2] [overflow-wrap:anywhere]">
                    <RichMathText text={langMode === 'en' ? f.symbolsEn : f.symbolsFa} />
                  </p>
                  {deep && (
                    <MobileStudyDetails key={lesson.subtopicId} id={`lesson-derivation-${i}`}
                      label={isRtl ? 'استخراج، فرضیات و محدودیت‌ها' : 'Derivation, assumptions & limits'}>
                    <div className="pt-2 border-t border-[#647783]/22 dark:border-[#243B4E] space-y-1.5 text-base lg:text-xs leading-7 lg:leading-6 text-slate-600 dark:text-slate-300">
                      <div>
                        <strong className="text-teal-800 dark:text-teal-300">
                          {uiLang === 'fa' ? 'منطق و استخراج: ' : 'Derivation: '}
                        </strong>
                        <RichMathText text={langMode === 'en' ? deep.derivationEn : deep.derivationFa} />
                      </div>
                      <div>
                        <strong className="text-slate-800 dark:text-slate-200">
                          {uiLang === 'fa' ? 'فرضیات: ' : 'Assumptions: '}
                        </strong>
                        <RichMathText text={(langMode === 'en' ? deep.assumptionsEn : deep.assumptionsFa).join(' · ')} />
                      </div>
                      <div>
                        <strong className="text-amber-800 dark:text-amber-300">
                          {uiLang === 'fa' ? 'محدودیت: ' : 'Limits: '}
                        </strong>
                        <RichMathText text={(langMode === 'en' ? deep.limitationsEn : deep.limitationsFa).join(' · ')} />
                      </div>
                      <div dir="ltr" className="text-[10px] font-mono-tabular text-slate-500">
                        <RichMathText text={deep.standardBasis} />
                      </div>
                    </div>
                    </MobileStudyDetails>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5 pt-3 border-t border-[#647783]/18 dark:border-[#243B4E]">
          <h2 className="text-base font-bold text-[#173B59] dark:text-white">
            {t('۸. واحدهای اندازه‌گیری (SI)', '8. Consistent Engineering Units (SI)')}
          </h2>
          <div className="table-scroll-box">
            <table className="w-full text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#647783]/22 dark:border-[#243B4E] text-slate-500 dark:text-slate-400">
                  <th className="text-start py-2 pe-2 sm:pe-3">{uiLang === 'fa' ? 'کمیت' : 'Quantity'}</th>
                  <th className="text-start py-2 px-2 sm:px-3 whitespace-nowrap">{uiLang === 'fa' ? 'واحد SI' : 'SI Unit'}</th>
                  <th className="text-start py-2 ps-2 sm:ps-3">{uiLang === 'fa' ? 'توضیح تبدیل' : 'Notes'}</th>
                </tr>
              </thead>
              <tbody>
                {lesson.units.map((u, i) => {
                  const noteText = langMode === 'en' ? u.noteEn : u.noteFa;
                  const isPureLtrNote = !/[\u0600-\u06FF]/.test(noteText);
                  return (
                    <tr key={i} className="border-b border-[#647783]/18 dark:border-[#243B4E]/60 align-top">
                      <td className="py-2.5 pe-2 sm:pe-3 font-semibold text-slate-800 dark:text-slate-200">
                        <RichMathText text={langMode === 'en' ? u.quantityEn : u.quantityFa} />
                      </td>
                      <td dir="ltr" className="py-2.5 px-2 sm:px-3 font-mono-tabular whitespace-nowrap text-teal-700 dark:text-teal-400 font-bold text-end sm:text-left">
                        {u.siUnit}
                      </td>
                      <td
                        dir={isPureLtrNote ? 'ltr' : undefined}
                        className={`py-2.5 ps-2 sm:ps-3 text-slate-600 dark:text-slate-300 ${isPureLtrNote ? 'font-mono-tabular text-left' : ''}`}
                      >
                        <RichMathText text={noteText} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <div data-study-inactive={lessonPane !== 'lesson-example'} className="space-y-5">
      {/* 9. مثال حل‌شده مرحله‌به‌مرحله + 10. شکل و نمودار آموزشی */}
      <ViewportSection id="lesson-example" className={`study-pane ${jumpTarget}`} resetKey={`${lesson.facultyId}:${lesson.subtopicId}:s9`} minHeight={360}>
      <section className="cv-auto bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] rounded-2xl p-4 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 min-w-0 space-y-3">
          <h2 className="text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{t('۹. مثال حل‌شده مرحله‌به‌مرحله', '9. Step-by-Step Worked Example')}</span>
          </h2>
          <div className="text-sm font-bold text-teal-800 dark:text-teal-300">
            <RichMathText text={langMode === 'en' ? lesson.workedExample.titleEn : lesson.workedExample.titleFa} />
          </div>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-[#0B1722] border border-[#647783]/22 dark:border-[#243B4E] rounded-xl p-3">
            <RichMathText text={langMode === 'en' ? lesson.workedExample.givenEn : lesson.workedExample.givenFa} />
          </p>
          <TrussExampleSchematic subtopicId={lesson.subtopicId} fa={langMode !== 'en'} />
          <div className="space-y-2.5">
            {lesson.workedExample.steps.map((st, idx) => (
              <div key={idx} className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#0B1722] p-3 space-y-1.5">
                <div className="text-sm leading-6 font-medium text-slate-800 dark:text-slate-200">
                  <RichMathText text={langMode === 'en' ? st.en : st.fa} />
                </div>
                {st.latex && <LessonEquation expr={st.latex} fa={isRtl} />}
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/30 p-3 text-xs sm:text-sm font-semibold text-emerald-900 dark:text-emerald-200">
            <RichMathText text={langMode === 'en' ? lesson.workedExample.answerEn : lesson.workedExample.answerFa} />
          </div>
        </div>

        <div className="xl:col-span-5 space-y-2.5">
          <h2 className="text-base font-bold text-[#173B59] dark:text-white">
            {timeStepping ? (isRtl ? 'مقایسهٔ روش‌ها' : 'Compare methods') : t('۱۰. شکل و نمودار آموزشی', '10. Educational Engineering Diagram')}
          </h2>
          <Suspense fallback={<div className="h-56 rounded-xl bg-slate-100/70 dark:bg-slate-800/40 animate-pulse" />}>
            {timeStepping ? (
              <PeriodComparison fa={isRtl} />
            ) : lesson.diagramType.startsWith('struct_') ? (
              <StructuralDiagram type={lesson.diagramType} lang={uiLang} />
            ) : lesson.diagramType.startsWith('geo_') ? (
              <GeotechDiagram type={lesson.diagramType} lang={uiLang} />
            ) : lesson.diagramType.startsWith('hwy_') ? (
              <HighwayDiagram type={lesson.diagramType} lang={uiLang} />
            ) : lesson.diagramType.startsWith('conc_') ? (
              <ConcreteDiagram type={lesson.diagramType} lang={uiLang} />
            ) : lesson.diagramType.startsWith('steel_') ? (
              <SteelDiagram type={lesson.diagramType} lang={uiLang} />
            ) : lesson.diagramType.startsWith('seis_') ? (
              <SeismicDiagram type={lesson.diagramType} lang={uiLang} />
            ) : lesson.diagramType.startsWith('water_') ? (
              <WaterEnvDiagram type={lesson.diagramType} lang={uiLang} />
            ) : lesson.diagramType.startsWith('surv_') ? (
              <SurveyingDiagram type={lesson.diagramType} lang={uiLang} />
            ) : lesson.diagramType.startsWith('const_') ? (
              <ConstructionDiagram type={lesson.diagramType} lang={uiLang} />
            ) : lesson.diagramType.startsWith('spec_') ? (
              <SpecialStructuresDiagram type={lesson.diagramType} lang={uiLang} />
            ) : lesson.diagramType.startsWith('math_') ? (
              <MathLessonDiagram type={lesson.diagramType as MathDiagramType} lang={uiLang} />
            ) : (
              <StaticsLessonDiagram type={lesson.diagramType} lang={uiLang} />
            )}
          </Suspense>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            <RichMathText text={langMode === 'en' ? lesson.diagramCaptionEn : lesson.diagramCaptionFa} />
          </p>
          {lesson.visualFigures && lesson.visualFigures.length > 1 && (
            <div className="grid grid-cols-1 gap-3 pt-2">
              {lesson.visualFigures.slice(1).map((fig) => {
                const isBroken = !!failedImages[fig.src];
                return (
                  <figure
                    key={fig.src}
                    className="study-figure"
                  >
                    <div className="study-plate study-preview">
                      {!isBroken ? (
                        <button
 type="button"
 onClick={() => setLightboxFigure(fig)}
 className="block w-full cursor-zoom-in"
 >
                          <img
                            src={fig.src}
                            alt={langMode === 'en' ? fig.titleEn : fig.titleFa}
                            {...getImageDeliveryAttrs('below_fold_figure', 'engineering_4_3')}
                            referrerPolicy="no-referrer"
                            onError={() => setFailedImages((p) => ({ ...p, [fig.src]: true }))}
                            className="w-full aspect-[4/3] object-contain"
                          />
                          <span className="plate-inspect">
                            <Maximize2 className="w-3 h-3" />
                            <span>{uiLang === 'fa' ? 'بزرگ‌نمایی' : 'Inspect'}</span>
                          </span>
                        </button>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          <ImageOff className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                    <figcaption className="p-2.5 text-[11px] text-slate-600 dark:text-slate-300 space-y-0.5">
                      <div className="font-bold text-[#173B59] dark:text-white">
                        <RichMathText text={langMode === 'en' ? fig.titleEn : fig.titleFa} />
                      </div>
                      <div>
                        <RichMathText text={langMode === 'en' ? fig.captionEn : fig.captionFa} />
                      </div>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          )}
        </div>
      </section>
      </ViewportSection>

      {/* 11. اشتباهات رایج + 12. نکات کاربردی */}
      <ViewportSection resetKey={`${lesson.facultyId}:${lesson.subtopicId}:s11`} minHeight={220} className="space-y-5">
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-[#122333] border border-rose-200 dark:border-rose-900/50 rounded-2xl p-5 space-y-2.5">
          <h2 className="text-sm sm:text-base font-bold text-rose-800 dark:text-rose-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{t('۱۱. اشتباهات رایج', '11. Common Mistakes')}</span>
          </h2>
          <ul className="list-disc ps-5 space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            {(langMode === 'en' ? lesson.commonMistakesEn : lesson.commonMistakesFa).map((m, i) => (
              <li key={i}><RichMathText text={m} /></li>
            ))}
          </ul>
        </div>

        <div className="bg-white dark:bg-[#122333] border border-amber-200 dark:border-amber-900/50 rounded-2xl p-5 space-y-2.5">
          <h2 className="text-sm sm:text-base font-bold text-amber-800 dark:text-amber-300 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 shrink-0" />
            <span>{t('۱۲. نکات کاربردی و محدودیت‌ها', '12. Practical Engineering Notes')}</span>
          </h2>
          <ul className="list-disc ps-5 space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            {(langMode === 'en' ? lesson.practicalNotesEn : lesson.practicalNotesFa).map((n, i) => (
              <li key={i}><RichMathText text={n} /></li>
            ))}
          </ul>
        </div>
      </section>

      {/* Physical Interpretation (Block 14) & Method Comparison (Block 16) when provided */}
      {ext && (ext.physicalInterpretationFa || ext.methodComparisonFa) && (
        <section className={`grid grid-cols-1 ${ext.physicalInterpretationFa && ext.methodComparisonFa ? 'md:grid-cols-2' : ''} gap-4`}>
          {ext.physicalInterpretationFa && (
            <div className="bg-white dark:bg-[#122333] border border-teal-200 dark:border-teal-900/50 rounded-2xl p-5 space-y-2">
              <h2 className="text-sm sm:text-base font-bold text-teal-800 dark:text-teal-300">
                {t('۱۴ب. تفسیر فیزیکی و رفتار سازه‌ای', '14B. Physical Meaning & Structural Behavior')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText text={langMode === 'en' ? ext.physicalInterpretationEn || ext.physicalInterpretationFa : ext.physicalInterpretationFa} />
              </p>
            </div>
          )}
          {ext.methodComparisonFa && (
            <div className="bg-white dark:bg-[#122333] border border-teal-200 dark:border-teal-900/50 rounded-2xl p-5 space-y-2">
              <h2 className="text-sm sm:text-base font-bold text-teal-800 dark:text-teal-300">
                {t('۱۶ب. مقایسه روش‌ها و موارد کاربرد', '16B. Method Comparison & Applicability')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText text={langMode === 'en' ? ext.methodComparisonEn || ext.methodComparisonFa : ext.methodComparisonFa} />
              </p>
            </div>
          )}
        </section>
      )}
      </ViewportSection>

      {/* Embedded Phase 3 / 4 / 5 Interactive Lab Sandboxes */}
      {ext?.interactiveSandboxType && (
        <ViewportSection resetKey={`${lesson.facultyId}:${lesson.subtopicId}:lab`} minHeight={360}>
      {ext?.interactiveSandboxType && !ext.interactiveSandboxType.startsWith('construction_') && (
        <Suspense
          fallback={
            <div className="bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-6 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3]">
              {langMode === 'en'
                ? 'Loading interactive engineering lab...'
                : 'در حال بارگذاری آزمایشگاه تعاملی مهندسی...'}
            </div>
          }
        >
      {ext?.interactiveSandboxType === 'support_dof_load' && (
        <StructuralIntroSandbox langMode={langMode} />
      )}
      {ext?.interactiveSandboxType === 'determinate_beams_trusses' && (
        <DeterminateStructuresLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'truss_2d' ||
            ext.interactiveSandboxDefaultTab === 'frame_arch'
              ? ext.interactiveSandboxDefaultTab
              : 'beam_nvm'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'indeterminate_classical' && (
        <IndeterminateStructuresLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'slope_deflection_sway' ||
            ext.interactiveSandboxDefaultTab === 'hardy_cross_table'
              ? ext.interactiveSandboxDefaultTab
              : 'force_method'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'energy_methods_lab' && (
        <EnergyMethodsLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'truss_unit_load_least_work' ||
            ext.interactiveSandboxDefaultTab === 'potential_energy_spring_beam'
              ? ext.interactiveSandboxDefaultTab
              : 'unit_load_beam_frame'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'matrix_stiffness_lab' && (
        <MatrixStiffnessLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'global_assembly_solve' ||
            ext.interactiveSandboxDefaultTab === 'conditioning_ill_diag'
              ? ext.interactiveSandboxDefaultTab
              : 'element_transform'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'moving_special_lab' && (
        <MovingLoadSpecialLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'truss_bridge_il' ||
            ext.interactiveSandboxDefaultTab === 'arch_cable_3d'
              ? ext.interactiveSandboxDefaultTab
              : 'moving_load_il'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'stability_nonlinear_lab' && (
        <StabilityNonlinearLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'p_delta_frame' ||
            ext.interactiveSandboxDefaultTab === 'nonlinear_pushover'
              ? ext.interactiveSandboxDefaultTab
              : 'buckling_euler'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'dynamics_seismic_lab' && (
        <DynamicsSeismicLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'mdof_modal_rayleigh' ||
            ext.interactiveSandboxDefaultTab === 'spectrum_newmark'
              ? ext.interactiveSandboxDefaultTab
              : 'sdof_freq_damping'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'fem_software_lab' && (
        <FemSoftwareLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'fem_beam_convergence' ||
            ext.interactiveSandboxDefaultTab === 'software_workflow_audit'
              ? ext.interactiveSandboxDefaultTab
              : 'fem_bar_shapes'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'capstone_projects_lab' && (
        <CapstoneProjectsLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'eleven_capstones_studio' ||
            ext.interactiveSandboxDefaultTab === 'qa_report_builder'
              ? ext.interactiveSandboxDefaultTab
              : 'hand_vs_matrix_audit'
          }
          onOpenCalculator={
            onOpenCalculator
              ? (cid, sm) => onOpenCalculator(cid, undefined, sm)
              : undefined
          }
        />
      )}
      {ext?.interactiveSandboxType === 'steel_materials_intro_lab' && (
        <SteelMaterialsIntroLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'temp_weldability' ||
            ext.interactiveSandboxDefaultTab === 'frame_anatomy_lifecycle'
              ? ext.interactiveSandboxDefaultTab
              : 'stress_strain_grades'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'steel_sections_design_lab' && (
        <SteelSectionsDesignLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'compactness_classifier' ||
            ext.interactiveSandboxDefaultTab === 'lrfd_asd_philosophy'
              ? ext.interactiveSandboxDefaultTab
              : 'section_geometry'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'steel_members_design_lab' && (
        <SteelMembersDesignLab
          lang={langMode === 'en' ? 'en' : 'fa'}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'column_buckling_modes' ||
            ext.interactiveSandboxDefaultTab === 'beam_ltb_shear' ||
            ext.interactiveSandboxDefaultTab === 'beam_column_pm'
              ? ext.interactiveSandboxDefaultTab
              : 'tension_net_block'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'steel_connections_design_lab' && (
        <SteelConnectionsDesignLab
          lang={langMode === 'en' ? 'en' : 'fa'}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'weld_throat_eccentric' ||
            ext.interactiveSandboxDefaultTab === 'beam_col_panel_zone' ||
            ext.interactiveSandboxDefaultTab === 'base_plate_details'
              ? ext.interactiveSandboxDefaultTab
              : 'bolt_group_shear'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'steel_seismic_frames_lab' && (
        <SteelSeismicFramesLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'cyclic_hysteresis' ||
            ext.interactiveSandboxDefaultTab === 'ebf_link_scwb' ||
            ext.interactiveSandboxDefaultTab === 'stability_bracing_torsion'
              ? ext.interactiveSandboxDefaultTab
              : 'mrf_cbf_ebf_compare'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'steel_industrial_structures_lab' && (
        <SteelIndustrialStructuresLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'shed_snow_wind_purlin' ||
            ext.interactiveSandboxDefaultTab === 'crane_runway_girder' ||
            ext.interactiveSandboxDefaultTab === 'special_cfs_bridge'
              ? ext.interactiveSandboxDefaultTab
              : 'plate_girder_tfa'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'steel_fabrication_durability_lab' && (
        <SteelFabricationDurabilityLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'corrosion_decay' ||
            ext.interactiveSandboxDefaultTab === 'fatigue_sn' ||
            ext.interactiveSandboxDefaultTab === 'fire_ndt'
              ? ext.interactiveSandboxDefaultTab
              : 'erection_stability'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'steel_advanced_analysis_lab' && (
        <SteelAdvancedAnalysisLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'plastic_pushover' ||
            ext.interactiveSandboxDefaultTab === 'connection_fem' ||
            ext.interactiveSandboxDefaultTab === 'analysis_hierarchy'
              ? ext.interactiveSandboxDefaultTab
              : 'pdelta_imperfection'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'steel_software_workflow_lab' && (
        <SteelSoftwareWorkflowLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'global_model_audit' ||
            ext.interactiveSandboxDefaultTab === 'software_ecosystem' ||
            ext.interactiveSandboxDefaultTab === 'qa_checklist_report'
              ? ext.interactiveSandboxDefaultTab
              : 'hand_vs_software'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'steel_capstone_projects_lab' && (
        <SteelCapstoneProjectsLab
          lang={langMode === 'en' ? 'en' : 'fa'}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'integrated_frame_shed' ||
            ext.interactiveSandboxDefaultTab === 'triple_verification' ||
            ext.interactiveSandboxDefaultTab === 'capstone_report_rubric'
              ? ext.interactiveSandboxDefaultTab
              : 'fourteen_capstones'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'concrete_materials_lab' && (
        <ConcreteMaterialsLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'sg_moisture' ||
            ext.interactiveSandboxDefaultTab === 'bogue_hydration'
              ? ext.interactiveSandboxDefaultTab
              : 'gradation'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'concrete_mix_fresh_lab' && (
        <ConcreteMixFreshLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'slump_workability' ||
            ext.interactiveSandboxDefaultTab === 'admixture_scm'
              ? ext.interactiveSandboxDefaultTab
              : 'mix_design_aci211'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'concrete_hardened_lab' && (
        <ConcreteHardenedLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'stress_strain' ||
            ext.interactiveSandboxDefaultTab === 'creep_ndt'
              ? ext.interactiveSandboxDefaultTab
              : 'compression_c39'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'concrete_execution_qc_lab' && (
        <ConcreteExecutionQcLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'weather_evap' ||
            ext.interactiveSandboxDefaultTab === 'qc_aci214'
              ? ext.interactiveSandboxDefaultTab
              : 'curing_maturity'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'concrete_durability_special_lab' && (
        <ConcreteDurabilitySpecialLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'scc_flow_lab9' ||
            ext.interactiveSandboxDefaultTab === 'special_carbon_mass'
              ? ext.interactiveSandboxDefaultTab
              : 'durability_service_life'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'concrete_rc_members_lab' && (
        <ConcreteRcMembersLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'rc_shear_torsion_lab12' ||
            ext.interactiveSandboxDefaultTab === 'rc_column_pm_lab13' ||
            ext.interactiveSandboxDefaultTab === 'rc_slab_punching_lab14' ||
            ext.interactiveSandboxDefaultTab === 'rc_anchorage_lab15' ||
            ext.interactiveSandboxDefaultTab === 'rc_serviceability_lab16' ||
            ext.interactiveSandboxDefaultTab === 'rc_footing_lab17'
              ? ext.interactiveSandboxDefaultTab
              : 'rc_flexure_lab11'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'concrete_rc_advanced_lab' && (
        <ConcreteRcAdvancedLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'rc_wall_boundary_lab18' ||
            ext.interactiveSandboxDefaultTab === 'rc_corbel_precast_lab18' ||
            ext.interactiveSandboxDefaultTab === 'rc_prestress_bridge_lab19'
              ? ext.interactiveSandboxDefaultTab
              : 'rc_smf_joint_lab18'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'concrete_advanced_studio' && (
        <ConcreteAdvancedStudio
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'rc_retrofit_frp_jacketing' ||
            ext.interactiveSandboxDefaultTab === 'rc_software_audit' ||
            ext.interactiveSandboxDefaultTab === 'rc_capstone_projects'
              ? ext.interactiveSandboxDefaultTab
              : 'rc_nonlinear_pushover'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'math_calculus_lab' && (
        <MathCalculusLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'integral_lab' ||
            ext.interactiveSandboxDefaultTab === 'multivar_lab'
              ? ext.interactiveSandboxDefaultTab
              : 'deriv_lab'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'math_linalg_lab' && (
        <MathLinearAlgebraLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'eigen_modal_lab'
              ? 'eigen_modal_lab'
              : 'matrix_transform_lab'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'math_ode_fourier_lab' && (
        <MathOdeFourierLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'vibration_ode_lab' ||
            ext.interactiveSandboxDefaultTab === 'fourier_lab'
              ? ext.interactiveSandboxDefaultTab
              : 'ode_slope_lab'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'math_numerical_lab' && (
        <MathNumericalLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'numeric_error_lab'
              ? 'numeric_error_lab'
              : 'ode_numeric_lab'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'math_stats_lab' && (
        <MathStatsLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'montecarlo_lab' ||
            ext.interactiveSandboxDefaultTab === 'regression_lab'
              ? ext.interactiveSandboxDefaultTab
              : 'stats_dist_lab'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'math_optimization_lab' && (
        <MathOptimizationLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'lp_simplex_lab'
              ? 'lp_simplex_lab'
              : 'gd_contour_lab'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'math_civil_modeling_lab' && (
        <MathCivilModelingLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'channel_modeling' ||
            ext.interactiveSandboxDefaultTab === 'consolidation_modeling'
              ? ext.interactiveSandboxDefaultTab
              : 'beam_modeling'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'special_bridge_lab' && (
        <BridgeSystemsInteractiveLab
          langMode={langMode}
          onOpenSpecialStructuresLab={
            onOpenCalculator
              ? () =>
                  onOpenCalculator(
                    'special_structures_lab',
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    'bridge_girder'
                  )
              : undefined
          }
        />
      )}
      {ext?.interactiveSandboxType === 'special_bridge_design_lab' && (
        <BridgeGirderDesignLab
          langMode={langMode}
          onOpenSpecialStructuresLab={
            onOpenCalculator
              ? () =>
                  onOpenCalculator(
                    'special_structures_lab',
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    'bridge_girder'
                  )
              : undefined
          }
          onOpenFrame2D={
            onOpenCalculator ? () => onOpenCalculator('frame_2d') : undefined
          }
        />
      )}
      {ext?.interactiveSandboxType === 'special_tunnel_q_lab' && (
        <TunnelRockSupportLab
          langMode={langMode}
          onOpenTunnelCalculator={
            onOpenCalculator
              ? () =>
                  onOpenCalculator(
                    'special_structures_lab',
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    'tunnel_rock_support'
                  )
              : undefined
          }
        />
      )}
      {ext?.interactiveSandboxType === 'special_underground_station_lab' && (
        <UndergroundStationExcavationLab langMode={langMode} />
      )}
      {ext?.interactiveSandboxType === 'special_tall_wind_lab' && (
        <TallBuildingWindLab
          langMode={langMode}
          onOpenTallCalculator={
            onOpenCalculator
              ? () =>
                  onOpenCalculator(
                    'special_structures_lab',
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    'tall_building_wind'
                  )
              : undefined
          }
        />
      )}
      {ext?.interactiveSandboxType === 'special_crane_runway_lab' && (
        <CraneRunwayGirderLab
          langMode={langMode}
          onOpenFrame2D={
            onOpenCalculator ? () => onOpenCalculator('frame_2d') : undefined
          }
        />
      )}
      {ext?.interactiveSandboxType === 'special_offshore_morison_lab' && (
        <OffshoreWaveMorisonLab
          lang={langMode}
          onOpenOffshoreCalculator={
            onOpenCalculator
              ? () =>
                  onOpenCalculator(
                    'special_structures_lab',
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    'offshore_coastal'
                  )
              : undefined
          }
        />
      )}
      {ext?.interactiveSandboxType === 'special_coastal_shoreline_lab' && (
        <CoastalBreakwaterScourLab lang={langMode} />
      )}
      {ext?.interactiveSandboxType === 'special_shell_cable_lab' && (
        <ShellCableSpatialLab
          lang={langMode}
          onOpenShellCableCalculator={
            onOpenCalculator
              ? () =>
                  onOpenCalculator(
                    'special_structures_lab',
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    'shell_cable_spatial'
                  )
              : undefined
          }
        />
      )}
        </Suspense>
      )}
      {ext?.interactiveSandboxType?.startsWith('construction_') && (
        <Suspense
          fallback={
            <div className="bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-6 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3]">
              {langMode === 'en'
                ? 'Loading interactive construction engineering lab...'
                : 'در حال بارگذاری آزمایشگاه تعاملی مدیریت ساخت...'}
            </div>
          }
        >
          {ext.interactiveSandboxType === 'construction_foundations_lab' && (
            <ConstructionFoundationsLab
              langMode={langMode}
              defaultTab={
                ext.interactiveSandboxDefaultTab === 'wbs_raci_studio' ||
                ext.interactiveSandboxDefaultTab === 'site_docs_typology'
                  ? ext.interactiveSandboxDefaultTab
                  : 'lifecycle_actors'
              }
            />
          )}
          {ext.interactiveSandboxType === 'construction_takeoff_lab' && (
            <ConstructionTakeoffLab
              langMode={langMode}
              defaultTab={
                ext.interactiveSandboxDefaultTab === 'concrete_bbs_qto' ||
                ext.interactiveSandboxDefaultTab === 'steel_arch_deductions' ||
                ext.interactiveSandboxDefaultTab === 'infra_mep_qto'
                  ? ext.interactiveSandboxDefaultTab
                  : 'blueprint_grid'
              }
              onOpenCalculatorMode={
                onOpenCalculator
                  ? () =>
                      onOpenCalculator(
                        'construction_lab',
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        'takeoff_concrete'
                      )
                  : undefined
              }
            />
          )}
          {ext.interactiveSandboxType === 'construction_estimating_lab' && (
            <ConstructionEstimatingLab
              langMode={langMode}
              defaultTab={
                ext.interactiveSandboxDefaultTab === 'unit_rate_96' ||
                ext.interactiveSandboxDefaultTab === 'overhead_cap' ||
                ext.interactiveSandboxDefaultTab === 'sensitivity_tornado'
                  ? ext.interactiveSandboxDefaultTab
                  : 'aace_classes'
              }
              onOpenCalculatorMode={
                onOpenCalculator
                  ? () =>
                      onOpenCalculator(
                        'construction_lab',
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        lesson.recommendedConstructionMode || 'earned_value'
                      )
                  : undefined
              }
            />
          )}
          {ext.interactiveSandboxType === 'construction_pricelist_lab' && (
            <ConstructionPriceListLab
              langMode={langMode}
              defaultTab={
                ext.interactiveSandboxDefaultTab === 'pl_workshop2_boq' ||
                ext.interactiveSandboxDefaultTab === 'pl_mismatch_audit' ||
                ext.interactiveSandboxDefaultTab === 'pl_version_diff'
                  ? ext.interactiveSandboxDefaultTab
                  : 'pl_explorer_1404'
              }
              onOpenCalculatorMode={
                onOpenCalculator
                  ? () =>
                      onOpenCalculator(
                        'construction_lab',
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        lesson.recommendedConstructionMode || 'takeoff_concrete'
                      )
                  : undefined
              }
            />
          )}
          {ext.interactiveSandboxType === 'construction_escalation_lab' && (
            <ConstructionEscalationLab
              langMode={langMode}
              defaultTab={
                ext.interactiveSandboxDefaultTab === 'esc_workshop4_sheet' ||
                ext.interactiveSandboxDefaultTab === 'esc_audit_traps' ||
                ext.interactiveSandboxDefaultTab === 'esc_provisional_final'
                  ? ext.interactiveSandboxDefaultTab
                  : 'esc_rules_scope'
              }
              onOpenCalculatorMode={
                onOpenCalculator
                  ? () =>
                      onOpenCalculator(
                        'construction_lab',
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        lesson.recommendedConstructionMode || 'earned_value'
                      )
                  : undefined
              }
            />
          )}
          {ext.interactiveSandboxType === 'construction_billing_lab' && (
            <ConstructionBillingLab
              langMode={langMode}
              defaultTab={
                ext.interactiveSandboxDefaultTab === 'bill_workshop5_sheet' ||
                ext.interactiveSandboxDefaultTab === 'bill_materials_retention' ||
                ext.interactiveSandboxDefaultTab === 'bill_error_hunt'
                  ? ext.interactiveSandboxDefaultTab
                  : 'bill_ipc_audit'
              }
              onOpenCalculatorMode={
                onOpenCalculator
                  ? () =>
                      onOpenCalculator(
                        'construction_lab',
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        lesson.recommendedConstructionMode || 'earned_value'
                      )
                  : undefined
              }
            />
          )}
          {ext.interactiveSandboxType === 'construction_contracts_lab' && (
            <ConstructionContractsLab
              langMode={langMode}
              defaultTab={
                ext.interactiveSandboxDefaultTab === 'con_4311_epc' ||
                ext.interactiveSandboxDefaultTab === 'con_fidic_notices' ||
                ext.interactiveSandboxDefaultTab === 'con_workshop8_claims'
                  ? ext.interactiveSandboxDefaultTab
                  : 'con_delivery_tender'
              }
              onOpenCalculatorMode={
                onOpenCalculator
                  ? () =>
                      onOpenCalculator(
                        'construction_lab',
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        lesson.recommendedConstructionMode || 'earned_value'
                      )
                  : undefined
              }
            />
          )}
          {ext.interactiveSandboxType === 'construction_planning_control_lab' && (
            <ConstructionPlanningControlLab
              langMode={langMode}
              defaultTab={
                ext.interactiveSandboxDefaultTab === 'plan_baseline_level' ||
                ext.interactiveSandboxDefaultTab === 'plan_workshop6_evm' ||
                ext.interactiveSandboxDefaultTab === 'plan_audit_traps'
                  ? ext.interactiveSandboxDefaultTab
                  : 'plan_cpm_pert'
              }
              onOpenCalculatorMode={
                onOpenCalculator
                  ? (mode) =>
                      onOpenCalculator(
                        'construction_lab',
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        mode || lesson.recommendedConstructionMode || 'cpm_pert'
                      )
                  : undefined
              }
            />
          )}
          {ext.interactiveSandboxType === 'construction_site_execution_lab' && (
            <ConstructionSiteExecutionLab
              langMode={langMode}
              defaultTab={
                ext.interactiveSandboxDefaultTab === 'site_methods_pub55' ||
                ext.interactiveSandboxDefaultTab === 'site_workshop9_lean' ||
                ext.interactiveSandboxDefaultTab === 'site_commissioning_handover'
                  ? ext.interactiveSandboxDefaultTab
                  : 'site_layout_fleet'
              }
              onOpenCalculatorMode={
                onOpenCalculator
                  ? (mode) =>
                      onOpenCalculator(
                        'construction_lab',
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        mode || lesson.recommendedConstructionMode || 'equipment_prod'
                      )
                  : undefined
              }
            />
          )}
          {ext.interactiveSandboxType === 'construction_cost_risk_safety_lab' && (
            <ConstructionCostRiskSafetyLab
              langMode={langMode}
              defaultTab={
                ext.interactiveSandboxDefaultTab === 'risk_iso31000_mc' ||
                ext.interactiveSandboxDefaultTab === 'quality_iso9001_aci214' ||
                ext.interactiveSandboxDefaultTab === 'hse_code12_osha'
                  ? ext.interactiveSandboxDefaultTab
                  : 'cost_cashflow_lcca'
              }
              onOpenCalculatorMode={
                onOpenCalculator
                  ? (mode) =>
                      onOpenCalculator(
                        'construction_lab',
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        mode || lesson.recommendedConstructionMode || 'safety_qc'
                      )
                  : undefined
              }
            />
          )}
          {ext.interactiveSandboxType === 'construction_bim_info_lab' && (
            <ConstructionBimInfoLab
              langMode={langMode}
              defaultTab={
                ext.interactiveSandboxDefaultTab === 'bim_clash_4d' ||
                ext.interactiveSandboxDefaultTab === 'bim_5d_audit_ws10' ||
                ext.interactiveSandboxDefaultTab === 'bim_tools_matrix'
                  ? ext.interactiveSandboxDefaultTab
                  : 'bim_cde_iso19650'
              }
              onOpenCalculatorMode={
                onOpenCalculator
                  ? (mode) =>
                      onOpenCalculator(
                        'construction_lab',
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        mode || lesson.recommendedConstructionMode || 'takeoff_concrete'
                      )
                  : undefined
              }
            />
          )}
        </Suspense>
      )}
        </ViewportSection>
      )}

      {/* Tiered Worked Examples (Basic -> Intermediate -> Advanced) + Case Studies */}
      {ext && (ext.tieredExamples?.length || ext.caseStudies?.length) ? (
        <ViewportSection resetKey={`${lesson.facultyId}:${lesson.subtopicId}:s9b`} minHeight={340}>
        <section className="cv-auto bg-transparent border-0 p-0 sm:bg-white sm:dark:bg-[#122333] sm:border sm:border-[#647783]/22 sm:dark:border-[#243B4E] sm:rounded-2xl sm:p-6 space-y-5">
          {ext.tieredExamples && ext.tieredExamples.length > 0 && (
            <div className="space-y-4">
              <h2 className="uni-h2 text-[#173B59] dark:text-white">
                {t('۹ب. مثال‌های حل‌شده سه‌سطحی (مقدماتی، متوسط، پیشرفته)', '9B. 3-Level Solved Examples (Basic, Intermediate, Advanced)')}
              </h2>
              <div className="space-y-4">
                {ext.tieredExamples.map((ex, idx) => (
                  <article
                    key={idx}
                    className="rounded-2xl border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-3.5 sm:p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-teal-800 dark:text-teal-300">
                        <RichMathText text={langMode === 'en' ? ex.levelEn : ex.levelFa} />
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        <RichMathText text={langMode === 'en' ? ex.standardBasisEn : ex.standardBasisFa} />
                      </span>
                    </div>
                    <h3 className="uni-h3 font-bold text-[#173B59] dark:text-white">
                      <RichMathText text={langMode === 'en' ? ex.titleEn : ex.titleFa} />
                    </h3>
                    <p className="text-slate-700 dark:text-slate-300 bg-slate-50/70 dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] rounded-xl p-3">
                      <RichMathText text={langMode === 'en' ? ex.givenEn : ex.givenFa} />
                    </p>
                    <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                      <strong>{uiLang === 'fa' ? 'فرضیات: ' : 'Assumptions: '}</strong>
                      <RichMathText text={(langMode === 'en' ? ex.assumptionsEn : ex.assumptionsFa).join(' · ')} />
                    </div>
                    <div className="space-y-2">
                      {ex.steps.map((st, sIdx) => (
                        <div key={sIdx} className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/50 dark:bg-[#122333] p-3 space-y-1.5">
                          <div className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                            <RichMathText text={langMode === 'en' ? st.en : st.fa} />
                          </div>
                          {st.latex && <LessonEquation expr={st.latex} fa={isRtl} />}
                        </div>
                      ))}
                    </div>
                    <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-3 text-sm font-semibold text-emerald-900 dark:text-emerald-200 leading-relaxed">
                      <RichMathText text={langMode === 'en' ? ex.answerEn : ex.answerFa} />
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {ext.caseStudies && ext.caseStudies.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-[#647783]/22 dark:border-[#243B4E]">
              <h2 className="uni-h2 text-[#173B59] dark:text-white">
                {t('۱۰ب. مطالعه موردی مهندسی و درس‌آموخته‌ها', '10B. Engineering Case Study & Lessons Learned')}
              </h2>
              {ext.caseStudies.map((cs) => (
                <article
                  key={cs.id}
                  className="rounded-2xl border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-3.5 sm:p-5 space-y-3"
                >
                  <div className="space-y-1.5">
                    <h3 className="uni-h3 font-bold text-[#173B59] dark:text-white">
                      <RichMathText text={langMode === 'en' ? cs.titleEn : cs.titleFa} />
                    </h3>
                    <div className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                      {cs.isHypothetical
                        ? uiLang === 'fa' ? 'مطالعه آموزشی فرضی (شفاف)' : 'Hypothetical Educational Case'
                        : uiLang === 'fa' ? 'پروژه مستند' : 'Documented Project'}
                    </div>
                  </div>
                  <div className="space-y-1 text-sm text-slate-600 dark:text-slate-400 border-b border-[#647783]/15 dark:border-[#243B4E] pb-2.5">
                    <div className="leading-relaxed">
                      <RichMathText text={langMode === 'en' ? cs.contextEn : cs.contextFa} />
                    </div>
                    {cs.standardBasis && (
                      <div
                        dir={/[\u0600-\u06FF]/.test(cs.standardBasis) ? undefined : 'ltr'}
                        className={`text-xs text-slate-500 dark:text-slate-400 leading-relaxed ${
                          /[\u0600-\u06FF]/.test(cs.standardBasis) ? '' : 'text-left'
                        }`}
                      >
                        <RichMathText text={cs.standardBasis} />
                      </div>
                    )}
                  </div>
                  <p className="text-slate-700 dark:text-slate-300">
                    <strong>{uiLang === 'fa' ? 'صورت مسئله: ' : 'Challenge: '}</strong>
                    <RichMathText text={langMode === 'en' ? cs.problemEn : cs.problemFa} />
                  </p>
                  <p className="text-slate-700 dark:text-slate-300">
                    <strong>{uiLang === 'fa' ? 'راه‌حل مهندسی: ' : 'Engineering Solution: '}</strong>
                    <RichMathText text={langMode === 'en' ? cs.solutionSummaryEn : cs.solutionSummaryFa} />
                  </p>
                  <ul className="list-disc ps-5 space-y-1.5 text-slate-700 dark:text-slate-300">
                    {(langMode === 'en' ? cs.lessonsLearnedEn : cs.lessonsLearnedFa).map((lItem, i) => (
                      <li key={i}><RichMathText text={lItem} /></li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          )}
        </section>
        </ViewportSection>
      ) : null}

      {/* Interactive Step-by-Step Tutor (Solve-First vs Walkthrough + Misconception Feedback) */}
      {ext?.interactiveWalkthroughs && ext.interactiveWalkthroughs.length > 0 && (
        <ViewportSection resetKey={`${lesson.facultyId}:${lesson.subtopicId}:tutor`} minHeight={260}>
          <InteractiveStepTutor problems={ext.interactiveWalkthroughs} langMode={langMode} />
        </ViewportSection>
      )}

      </div>
      <div data-study-inactive={lessonPane !== 'lesson-exercises'}>
      {/* 13. تمرین‌های آموزشی + 14. پاسخ تشریحی */}
      <ViewportSection id="lesson-exercises" className={`study-pane ${jumpTarget}`} resetKey={`${lesson.facultyId}:${lesson.subtopicId}:s13`} minHeight={300}>
        <LessonPractice key={lesson.subtopicId} fa={isRtl}
          source={{ exercises: lesson.exercises, tiered: ext?.tieredExercises, flashcards: ext?.flashcards }} />
      </ViewportSection>
      </div>
        </>
      )}

      <div id="lesson-review" tabIndex={-1} className="study-pane space-y-5"
        data-study-inactive={standardSections && lessonPane !== 'lesson-review'}>
      {/* Interactive Quick-Review Flashcard Deck (when lesson defines ext.flashcards) */}
      {ext?.flashcards && ext.flashcards.length > 0 && (() => {
        const cards = ext.flashcards!;
        const safeIdx = Math.min(flashcardIdx, cards.length - 1);
        const card = cards[safeIdx];
        const catLabels: Record<string, { fa: string; en: string }> = {
          conceptual: { fa: 'مفهومی', en: 'Conceptual' },
          formula: { fa: 'فرمول کلیدی', en: 'Key Formula' },
          definition: { fa: 'تعریف', en: 'Definition' },
          comparison: { fa: 'مقایسه مهندسی', en: 'Comparison' },
        };
        const cat = catLabels[card.category] || { fa: 'مرور', en: 'Review' };
        return (
          <ViewportSection resetKey={`${lesson.facultyId}:${lesson.subtopicId}:flashcards`} minHeight={200}>
            <section
              aria-label={uiLang === 'fa' ? 'کارت‌های مرور سریع درس' : 'Lesson quick-review flashcards'}
              className="cv-auto bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] rounded-2xl p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <img
                    src="/images/omran-c/review.webp"
                    alt=""
                    width={320}
                    height={240}
                    loading="lazy"
                    decoding="async"
                    className="w-20 sm:w-28 h-auto shrink-0"
                  />
                  <h2 className="text-base font-bold text-[#173B59] dark:text-white">
                    {t('فلش‌کارت‌های مرور فعال', 'Active-Recall Flashcards')}
                  </h2>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
                  <span className="font-semibold text-teal-700 dark:text-teal-300">
                    {langMode === 'en' ? cat.en : cat.fa}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular font-semibold">
                    {safeIdx + 1} / {cards.length}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8]/80 dark:bg-[#0B1722] p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <span>
                    {flashcardFlipped
                      ? uiLang === 'fa' ? 'پاسخ و نکته کلیدی' : 'Answer & Engineering Takeaway'
                      : uiLang === 'fa' ? 'پرسش مرور' : 'Prompt'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFlashcardFlipped((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-teal-300 dark:border-teal-800 bg-white dark:bg-[#122333] text-teal-700 dark:text-teal-300 font-semibold hover:bg-teal-50 dark:hover:bg-teal-950/30 cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>
                      {flashcardFlipped
                        ? uiLang === 'fa' ? 'برگشت به پرسش' : 'Show Question'
                        : uiLang === 'fa' ? 'نمایش پاسخ' : 'Reveal Answer'}
                    </span>
                  </button>
                </div>

                <div className="text-sm sm:text-[15px] font-medium text-[#173B59] dark:text-slate-100 leading-[1.85]">
                  <RichMathText
                    text={
                      flashcardFlipped
                        ? langMode === 'en' ? card.backEn : card.backFa
                        : langMode === 'en' ? card.frontEn : card.frontFa
                    }
                  />
                </div>

                {flashcardFlipped && card.latex && (
                  <div
                    dir="ltr"
                    className="bg-white dark:bg-[#122333] border border-teal-200/80 dark:border-teal-900/60 rounded-lg px-3 py-2 formula-scroll-box text-[#173B59] dark:text-teal-200"
                  >
                    <TextbookMath expr={card.latex} displayMode size="sm" />
                  </div>
                )}
              </div>

              {cards.length > 1 && (
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={safeIdx === 0}
                    onClick={() => {
                      setFlashcardIdx((i) => Math.max(0, i - 1));
                      setFlashcardFlipped(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer disabled:cursor-default"
                  >
                    {isRtl ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
                    <span>{uiLang === 'fa' ? 'کارت قبلی' : 'Previous Card'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={safeIdx >= cards.length - 1}
                    onClick={() => {
                      setFlashcardIdx((i) => Math.min(cards.length - 1, i + 1));
                      setFlashcardFlipped(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-teal-600/40 bg-teal-600 text-white hover:bg-teal-700 disabled:opacity-40 cursor-pointer disabled:cursor-default"
                  >
                    <span>{uiLang === 'fa' ? 'کارت بعدی' : 'Next Card'}</span>
                    {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}
            </section>
          </ViewportSection>
        );
      })()}

      {conceptLabForLesson(lesson.subtopicId) && (
        <InteractiveConceptLab kind={conceptLabForLesson(lesson.subtopicId)!} fa={uiLang === 'fa'} />
      )}

      {/* Retrieval practice + metacognition (Make It Stick; Zimmerman SRL) */}
      <ViewportSection resetKey={`${lesson.facultyId}:${lesson.subtopicId}:retrieval`} minHeight={200}>
        <section
          aria-label={uiLang === 'fa' ? 'بازیابی فعال و خودارزیابی پایان درس' : 'End-of-lesson retrieval practice and self-assessment'}
          className="cv-auto bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] rounded-2xl p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-[#173B59] dark:text-white">
            {t('بازیابی فعال: بدون نگاه به متن پاسخ بده', 'Retrieval Practice: Answer Without Looking')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {t('تلاش برای به‌یادآوردن، حتی اگر سخت باشد، حافظه را قوی‌تر از دوباره‌خواندن می‌کند. اول پاسخ بده، بعد خلاصه درس را برای کنترل باز کن.', 'Trying to recall, even when it feels hard, strengthens memory more than rereading. Answer first, then open the summary to check.')}
          </p>
          <ol className="list-decimal ps-5 space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {retrievalPrompts(langMode === 'en' ? lesson.learningObjectivesEn : lesson.learningObjectivesFa, uiLang === 'fa').map((prompt, i) => (
              <li key={i}><RichMathText text={prompt} /></li>
            ))}
          </ol>
          <div className="pt-3 border-t border-[#647783]/18 dark:border-[#243B4E] space-y-2">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {t('خودارزیابی و برنامه مرور بعدی', 'Self-Assessment & Next Review Plan')}
            </h3>
            <ul className="list-disc ps-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {metacognitionPrompts(uiLang === 'fa').map((prompt, i) => (
                <li key={i}>{prompt}</li>
              ))}
            </ul>
          </div>
        </section>
      </ViewportSection>

      {/* 15. خلاصه درس + 16. منابع معتبر */}
      <ViewportSection resetKey={`${lesson.facultyId}:${lesson.subtopicId}:s15`} minHeight={280} className="space-y-5">
      {standardSections && (
      <section className="cv-auto bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] rounded-2xl p-6 space-y-4">
        <div className="space-y-1.5">
          <h2 className="text-base font-bold text-[#173B59] dark:text-white">
            {t('۱۵. خلاصه درس', '15. Lesson Summary')}
          </h2>
          <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.85]">
            <RichMathText text={langMode === 'en' ? lesson.summaryEn : lesson.summaryFa} />
          </p>
        </div>
        {ext?.glossaryAdditions && ext.glossaryAdditions.length > 0 && (
          <div className="pt-3 border-t border-[#647783]/18 dark:border-[#243B4E] space-y-2.5">
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {t('۲۱. واژه‌نامه دوزبانه تخصصی این فصل', '21. Bilingual Technical Glossary')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {ext.glossaryAdditions.map((g, gIdx, glossaryArr) => (
                <div key={gIdx} className={`rounded-lg border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/75 dark:bg-[#0B1722] p-3 text-xs space-y-1 ${getBalancedTwoColSpan(gIdx, glossaryArr.length)}`}>
                  <div className="flex items-center justify-between gap-2 font-bold text-teal-800 dark:text-teal-300">
                    <span>{langMode === 'en' ? g.termEn : `${g.termFa} (${g.termEn})`}</span>
                    {g.symbol && (
                      <span dir="ltr" className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                        {g.symbol}
                      </span>
                    )}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    <RichMathText text={langMode === 'en' ? g.noteEn : g.noteFa} />
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="pt-3 border-t border-[#647783]/18 dark:border-[#243B4E] space-y-2.5">
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            {t('۱۶. منابع معتبر دانشگاهی', '16. Academic References')}
          </h2>
          <ul className="list-disc ps-5 space-y-1 text-xs text-slate-600 dark:text-slate-400" dir="ltr">
            {lesson.references.map((ref, i) => (
              <li key={i}><RichMathText text={ref} /></li>
            ))}
          </ul>

          {resolvedBibliography.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-2">
              {resolvedBibliography.map((bib, bIdx) => (
                <div
                  key={bib.id}
                  className={`rounded-lg border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/75 dark:bg-[#0B1722] p-3 text-[11px] space-y-1 ${getBalancedTwoColSpan(bIdx, resolvedBibliography.length)}`}
                >
                  <div className="font-bold text-[#173B59] dark:text-white">{bib.title}</div>
                  <div className="text-slate-600 dark:text-slate-300">
                    {bib.authorsOrOrg} · {bib.publisher} ({bib.edition}, {bib.year})
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 flex flex-wrap gap-x-1.5 gap-y-0.5">
                    <span>{bib.sourceType}</span>
                    <span aria-hidden="true">·</span>
                    <span>{bib.language}</span>
                    <span aria-hidden="true">·</span>
                    <span>{bib.level}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-teal-700 dark:text-teal-400">{bib.accessType}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-slate-500 dark:text-slate-400 pt-0.5">
                    <span dir="ltr" className="font-mono-tabular truncate">
                      {bib.isbnOrDoi} · {bib.verifiedDate}
                    </span>
                    <a
                      href={bib.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-400 font-semibold hover:underline shrink-0"
                    >
                      <span>{uiLang === 'fa' ? 'لینک رسمی' : 'Portal'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
            {uiLang === 'fa'
              ? 'تذکر آموزشی: مطالب این درسنامه صرفاً جهت یادگیری مفاهیم مهندسی است و در پروژه‌های اجرایی رعایت آیین‌نامه‌های معتبر و تأیید مهندس مسئول الزامی است.'
              : 'Educational notice: Concepts and examples are for academic study; real structural designs require qualified engineering verification under applicable codes.'}
          </p>
        </div>
      </section>
      )}

      {/* Bidirectional Cross-Faculty & Canonical Chopra Links */}
      {(() => {
        const FACULTY_META: Record<string, { code: string; fa: string; en: string }> = {
          fac01: { code: 'CE-100', fa: 'استاتیک و مقاومت مصالح', en: 'Statics & Mechanics of Materials' },
          fac02: { code: 'CE-200', fa: 'تحلیل سازه', en: 'Structural Analysis' },
          fac03: { code: 'CE-300', fa: 'مکانیک خاک و مهندسی پی', en: 'Geotechnical Engineering' },
          fac04: { code: 'CE-400', fa: 'راهسازی و حمل‌ونقل', en: 'Highway & Transportation' },
          fac05: { code: 'CE-500', fa: 'مهندسی بتن و بتن‌آرمه', en: 'Concrete & RC Structures' },
          fac06: { code: 'CE-600', fa: 'مهندسی فولاد', en: 'Structural Steel Design' },
          fac07: { code: 'CE-700', fa: 'مهندسی زلزله و دینامیک سازه', en: 'Earthquake & Structural Dynamics' },
          fac08: { code: 'CE-800', fa: 'مهندسی آب و محیط‌زیست', en: 'Water & Environmental Engineering' },
          fac09: { code: 'CE-900', fa: 'نقشه‌برداری و ژئوماتیک', en: 'Surveying & Geomatics' },
          fac10: { code: 'CE-950', fa: 'مدیریت ساخت و اجرا', en: 'Construction Management' },
          fac11: { code: 'CE-990', fa: 'سازه‌های خاص', en: 'Special Structures' },
          fac12: { code: 'CE-000', fa: 'ریاضیات مهندسی عمران', en: 'Engineering Mathematics' },
          fac13: { code: 'ENG-000', fa: 'زبان تخصصی مهندسی عمران', en: 'Civil Engineering English' },
        };
        const matrixLinks = getBidirectionalLinksForLesson(
          lesson.facultyId,
          lesson.subtopicId,
          allLessonsMeta
        );
        const mergedMap = new Map<string, {
          facultyId: string;
          facultyCode: string;
          facultyTitleFa: string;
          facultyTitleEn: string;
          lessonId: string;
          lessonCode: string;
          lessonTitleFa: string;
          lessonTitleEn: string;
          relationFa: string;
          relationEn?: string;
          direction: 'prerequisite' | 'bidirectional' | 'application' | 'canonical_chopra';
        }>();
        for (const ml of matrixLinks) {
          mergedMap.set(`${ml.facultyId}:${ml.lessonId}`, ml);
        }
        for (const extLnk of ext?.crossFacultyLinks || []) {
          const key = `${extLnk.facultyId}:${extLnk.lessonId}`;
          if (mergedMap.has(key) || (extLnk.facultyId === lesson.facultyId && extLnk.lessonId === lesson.subtopicId)) continue;
          const fMeta = FACULTY_META[extLnk.facultyId] || {
            code: extLnk.facultyId.toUpperCase(),
            fa: extLnk.facultyId,
            en: extLnk.facultyId,
          };
          const lessonMeta = allLessonsMeta?.[extLnk.lessonId];
          mergedMap.set(key, {
            facultyId: extLnk.facultyId,
            facultyCode: fMeta.code,
            facultyTitleFa: fMeta.fa,
            facultyTitleEn: fMeta.en,
            lessonId: extLnk.lessonId,
            lessonCode: lessonMeta?.code || extLnk.lessonId.toUpperCase(),
            lessonTitleFa: lessonMeta?.titleFa || extLnk.labelFa,
            lessonTitleEn: lessonMeta?.titleEn || extLnk.labelEn,
            relationFa: extLnk.relationFa,
            relationEn: extLnk.relationEn,
            direction: extLnk.direction,
          });
        }
        const crossLinks = Array.from(mergedMap.values());
        if (crossLinks.length === 0) return null;
        return (
          <section
            aria-label={
              uiLang === 'fa'
                ? 'پیوندهای علمی دوطرفه میان دانشکده‌ها'
                : 'Bidirectional cross-faculty links'
            }
            className="bg-gradient-to-br from-slate-50 to-teal-50/40 dark:from-[#0f2030] dark:to-[#102636] border border-teal-200/80 dark:border-teal-900/60 rounded-2xl p-5 space-y-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-teal-600/10 dark:bg-teal-500/20 text-teal-700 dark:text-teal-300 flex items-center justify-center">
                  <Link2 className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#173B59] dark:text-white">
                    {uiLang === 'fa'
                      ? 'پیوندهای علمی دوطرفه میان دانشکده‌ها (بدون تکرار محتوا)'
                      : 'Bidirectional Cross-Faculty Links (Single Source of Truth)'}
                  </h3>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">
                    {uiLang === 'fa'
                      ? 'مالکیت هر مبحث در یک دانشکده متمرکز است؛ برای مطالعه پیش‌نیازها، کاربردها یا فصل مرجع چوپرا مستقیماً جابه‌جا شوید.'
                      : 'Each topic is owned canonically by one faculty; jump directly to prerequisites, applications, or the canonical Chopra chapter.'}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-teal-700 dark:text-teal-300 bg-white/80 dark:bg-slate-900/60 border border-teal-200 dark:border-teal-800 px-2.5 py-1 rounded-lg">
                {uiLang === 'fa'
                  ? `${crossLinks.length} پیوند فعال`
                  : `${crossLinks.length} linked topics`}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {crossLinks.map((lnk, lnkIdx) => {
                const dirLabelFa =
                  lnk.direction === 'canonical_chopra'
                    ? 'مرجع جامع چوپرا (CE-700)'
                    : lnk.direction === 'prerequisite'
                      ? 'پیش‌نیاز علمی'
                      : lnk.direction === 'application'
                        ? 'کاربرد در طراحی'
                        : 'پیوند دوطرفه';
                const dirLabelEn =
                  lnk.direction === 'canonical_chopra'
                    ? 'Canonical Chopra (CE-700)'
                    : lnk.direction === 'prerequisite'
                      ? 'Prerequisite'
                      : lnk.direction === 'application'
                        ? 'Design Application'
                        : 'Bidirectional';

                return (
                  <button
                    key={`${lnk.facultyId}:${lnk.lessonId}`}
                    type="button"
                    disabled={!onNavigateCrossFacultyLesson}
                    onClick={() =>
                      onNavigateCrossFacultyLesson?.(lnk.facultyId, lnk.lessonId)
                    }
                    className={`min-h-[44px] text-start p-3.5 rounded-xl border transition-[background-color,border-color,box-shadow] flex flex-col justify-between gap-2 ${getBalancedTwoColSpan(lnkIdx, crossLinks.length)} ${
                      onNavigateCrossFacultyLesson
                        ? 'bg-white dark:bg-[#122333] border-[#647783]/22 dark:border-[#243B4E] hover:border-teal-400 dark:hover:border-teal-600 hover:shadow-sm cursor-pointer'
                        : 'bg-white/70 dark:bg-[#122333]/70 border-[#647783]/22 dark:border-[#243B4E] cursor-default'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 w-full">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                          <span className="font-mono-tabular px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {lnk.facultyCode} · {lnk.lessonCode}
                          </span>
                          <span className="text-teal-700 dark:text-teal-300">
                            {uiLang === 'fa' ? dirLabelFa : dirLabelEn}
                          </span>
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-white mt-1 leading-snug">
                          <RichMathText text={uiLang === 'fa' ? lnk.lessonTitleFa : lnk.lessonTitleEn} />
                        </div>
                      </div>
                      <span className="text-teal-600 dark:text-teal-400 shrink-0 mt-1">
                        {isRtl ? (
                          <ChevronLeft className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {uiLang === 'fa' ? lnk.facultyTitleFa : lnk.facultyTitleEn}:{' '}
                      </span>
                      <RichMathText text={uiLang === 'en' ? lnk.relationEn || lnk.relationFa : lnk.relationFa} />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })()}

      {/* Phase 8 Complete Study Pack & Exam Studio (Fac07 Seismic & Dynamics only) */}
      {(lesson.facultyId === 'fac07' || lesson.subtopicId.startsWith('f7_')) && (
        <Suspense fallback={<div className="h-36 rounded-2xl bg-slate-100/70 dark:bg-slate-800/40 animate-pulse" />}>
          <ChopraStudyPackStudio lessonId={lesson.subtopicId} langMode={langMode} />
        </Suspense>
      )}
      </ViewportSection>

      </div>

      {standardSections && nextSection && (
        <button type="button" data-reader-chrome="hide" onClick={() => selectPane(nextSection.id)}
          className="lg:hidden print:hidden min-h-12 rounded-2xl flex items-center justify-center gap-2 w-full bg-[#0062cb] text-white text-base font-bold cursor-pointer">
          {isRtl ? 'ادامه به بخش ' : 'Continue to '}{nextSection.label}
          {isRtl ? <ChevronLeft size={18} aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />}
        </button>
      )}

      </ChapterResources>
      <nav aria-label={isRtl ? 'ناوبری پایان درس' : 'End of lesson navigation'}
        className="lg-card rounded-[24px] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b uni-divider">
          <button type="button" onClick={() => jumpTo('lesson-top')} data-reader-chrome="hide"
            className="min-h-11 flex items-center gap-1.5 font-semibold text-sm text-[#0056b8] dark:text-[#8dcaff] cursor-pointer">
            <ArrowUp size={16} aria-hidden="true" />{isRtl ? 'ابتدای درس' : 'Back to top'}
          </button>
          <button
            type="button"
            onClick={() => void handleToggleCompleted()}
            disabled={completionSaving}
            aria-pressed={isCompleted}
            className="lg-btn-clear inline-flex items-center gap-2 rounded-full px-4 min-h-11 text-sm font-bold disabled:opacity-60 cursor-pointer"
          >
            <CheckCircle2 size={18} className="text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            {completionSaving
              ? (isRtl ? 'در حال ذخیره...' : 'Saving...')
              : isCompleted
                ? (isRtl ? 'تکمیل شد' : 'Completed')
                : (isRtl ? 'تکمیل درس' : 'Mark complete')}
          </button>
        </div>
        <LessonNavigation {...navigation} />
      </nav>

      {lightboxFigure && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={langMode === 'en' ? lightboxFigure.titleEn : lightboxFigure.titleFa}
          onClick={() => setLightboxFigure(null)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full rounded-2xl border border-slate-700 bg-[#0B1722] overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-800 text-white">
              <div className="text-sm font-bold truncate">
                <RichMathText text={langMode === 'en' ? lightboxFigure.titleEn : lightboxFigure.titleFa} />
              </div>
              <UniversityGlassButton
 size="sm"
 material="clear"
 cssOnly
 tint={0.35}
 onClick={() => setLightboxFigure(null)}
 aria-label={uiLang === 'fa' ? 'بستن تصویر' : 'Close image'}
 className="text-slate-100"
 >
                <X className="w-4 h-4" />
                <span>{uiLang === 'fa' ? 'بستن' : 'Close'}</span>
              </UniversityGlassButton>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[75vh]">
              <img
                src={lightboxFigure.src}
                alt={langMode === 'en' ? lightboxFigure.titleEn : lightboxFigure.titleFa}
                {...getImageDeliveryAttrs('lightbox', 'engineering_4_3')}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
            <div className="px-4 py-3 text-xs text-slate-300 leading-relaxed border-t border-slate-800">
              <RichMathText text={langMode === 'en' ? lightboxFigure.captionEn : lightboxFigure.captionFa} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
UniversityLessonView.displayName = 'UniversityLessonView';
