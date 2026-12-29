import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calculator,
  CheckCircle2,
  Compass,
  Waves,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type { SpecialStructuresModeId } from '../../contracts/calculator_modes';
import { CALCULATORS } from '../../data/calculators_catalog';
import { FAC11_LEARNING_PATHS, type Fac11LearningPathId } from '../../data/faculties/fac11/fac11_learning_paths';
import { getFacultyById } from '../../data/university_faculties';
import type { StandardUniversityLesson } from '../../data/university_lessons_types';
import { BridgeMovingLoadWidget } from './BridgeMovingLoadWidget';
import { CoastalCrossingCapstoneStudio } from './CoastalCrossingCapstoneStudio';

const SPECIAL_LAB_MODES: ReadonlyArray<{
  id: SpecialStructuresModeId;
  labelFa: string;
  labelEn: string;
}> = [
  { id: 'bridge_girder', labelFa: 'پل و شاهتیر HL-93', labelEn: 'Bridge Girder' },
  { id: 'tunnel_rock_support', labelFa: 'تونل و Q-System', labelEn: 'Tunnel Rock Q' },
  { id: 'tall_building_wind', labelFa: 'ساختمان بلند و باد', labelEn: 'Tall Wind & P-Δ' },
  { id: 'offshore_coastal', labelFa: 'موج موریسون و ساحل', labelEn: 'Offshore & Wave' },
  { id: 'shell_cable_spatial', labelFa: 'پوسته و کابل فضایی', labelEn: 'Shell & Cable' },
];

interface SpecialStructuresCoreHubProps {
  langMode: LangMode;
  lessonsMap: Record<string, StandardUniversityLesson>;
  completedLessonIds: string[];
  lastLessonId?: string;
  onOpenLesson: (lessonId: string) => void;
  onOpenCalculatorMode: (specialMode: SpecialStructuresModeId) => void;
}

function getPathIcon(pathId: Fac11LearningPathId) {
  switch (pathId) {
    case 'bridges_underground':
      return <Compass className="w-4 h-4 text-violet-600 dark:text-violet-300 shrink-0" aria-hidden="true" />;
    case 'tall_long_span':
      return <Building2 className="w-4 h-4 text-[#0065CF] dark:text-[#8DCAFF] shrink-0" aria-hidden="true" />;
    case 'offshore_coastal':
      return <Waves className="w-4 h-4 text-sky-600 dark:text-sky-300 shrink-0" aria-hidden="true" />;
  }
}

export const SpecialStructuresCoreHub: React.FC<SpecialStructuresCoreHubProps> = ({
  langMode,
  lessonsMap,
  completedLessonIds,
  lastLessonId,
  onOpenLesson,
  onOpenCalculatorMode,
}) => {
  const isEn = langMode === 'en';
  const isBi = langMode === 'bi';
  const isRtl = langMode !== 'en';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const faculty = useMemo(() => getFacultyById('fac11'), []);
  const specialCalc = useMemo(
    () => CALCULATORS.find((c) => c.id === 'special_structures_lab'),
    []
  );

  const subtopicById = useMemo(() => {
    const map = new Map(faculty.subtopics.map((s) => [s.id, s]));
    return map;
  }, [faculty]);

  const completedSet = useMemo(() => new Set(completedLessonIds), [completedLessonIds]);

  // Determine real primary CTA target based on student progress
  const primaryStudyAction = useMemo(() => {
    const uniqueLessonIds = Array.from(
      new Set(faculty.subtopics.map((s) => s.lessonId || s.id))
    );
    const doneCount = uniqueLessonIds.filter((id) => completedSet.has(id)).length;
    if (doneCount === 0) {
      return {
        targetId: 'f11_bridges',
        labelFa: 'شروع با پل',
        labelEn: 'Start with Bridges',
        noteFa: 'پیشنهاد شروع: از مسئلهٔ بار متحرک روی پل (CE-991) وارد سازه‌های خاص شو.',
        noteEn: 'Recommended entry: begin with Bridge Systems & Moving Loads (CE-991).',
      };
    }
    if (lastLessonId && uniqueLessonIds.includes(lastLessonId) && !completedSet.has(lastLessonId)) {
      return {
        targetId: lastLessonId,
        labelFa: 'ادامهٔ یادگیری',
        labelEn: 'Continue Learning',
        noteFa: `${doneCount} از ${uniqueLessonIds.length} درس تکمیل شده است — از آخرین درس ادامه بده.`,
        noteEn: `${doneCount} of ${uniqueLessonIds.length} lessons completed — resume where you left off.`,
      };
    }
    const nextUnfinished = uniqueLessonIds.find((id) => !completedSet.has(id));
    if (nextUnfinished) {
      return {
        targetId: nextUnfinished,
        labelFa: 'ادامهٔ یادگیری',
        labelEn: 'Continue Learning',
        noteFa: `${doneCount} از ${uniqueLessonIds.length} درس تکمیل شده است — آمادهٔ گام بعدی هستی.`,
        noteEn: `${doneCount} of ${uniqueLessonIds.length} lessons completed — ready for your next lesson.`,
      };
    }
    return {
      targetId: 'f11_bridges',
      labelFa: 'مرور از ابتدا (پل‌ها)',
      labelEn: 'Review from Bridges',
      noteFa: 'همهٔ دروس این دانشکده تکمیل شده‌اند؛ می‌توانی هر زمان از پل‌ها مرور کنی.',
      noteEn: 'All lessons in this faculty are completed — revisit any track anytime.',
    };
  }, [faculty, completedSet, lastLessonId]);

  return (
    <section
      className="uni-panel p-4 sm:p-6 space-y-6"
      aria-label={isEn ? 'Special Structures Entry Studio' : 'استودیوی ورود به دانشکده سازه‌های خاص'}
    >
      {/* Top Entry Strip (single primary CTA lives in FacultyOverviewHeader directly above) */}
      <div className="space-y-1.5 border-b uni-divider pb-4">
        <div className="text-xs font-bold text-violet-700 dark:text-violet-300">
          {isEn
            ? 'CE-990 · Guided Entry into Special Structures'
            : 'CE-990 · نقشهٔ ورود به سازه‌های خاص'}
        </div>
        <h2 className="uni-h2">
          {isEn
            ? 'How Structures Behave Beyond Everyday Buildings'
            : 'وقتی بار حرکت می‌کند، زمین فشار می‌آورد یا باد و موج حاکم می‌شوند'}
        </h2>
        <p className="text-xs sm:text-sm text-[#476177] dark:text-[#B4CCDF] leading-relaxed">
          {isEn ? primaryStudyAction.noteEn : primaryStudyAction.noteFa}
        </p>
      </div>

      {/* Real-World Opening Hook: Interactive Moving Load Experiment */}
      <BridgeMovingLoadWidget
        langMode={langMode}
        variant="faculty_hook"
        onOpenSpecialCalc={() => onOpenCalculatorMode('bridge_girder')}
        calcCatalogNum={specialCalc?.num}
      />

      {/* 3 Clear Learning Paths covering all 9 subtopics */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm sm:text-base font-extrabold text-[#102B42] dark:text-white">
            {isEn
              ? 'Three Learning Paths (All 9 Subtopics)'
              : 'سه مسیر یادگیری دانشکده (همهٔ ۹ زیرموضوع)'}
          </h3>
          <span className="text-xs font-semibold text-[#476177] dark:text-[#9CB2C2]">
            {isEn
              ? `9 standalone courses · CE-991 to CE-999`
              : `۹ درس مستقل · CE-991 تا CE-999`}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          {FAC11_LEARNING_PATHS.map((path) => (
            <div
              key={path.id}
              className="rounded-2xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-sm font-extrabold text-[#102B42] dark:text-white">
                    {getPathIcon(path.id)}
                    <span>{isEn ? path.titleEn : path.titleFa}</span>
                  </div>
                  <span className="text-xs font-mono-tabular font-semibold text-[#476177] dark:text-[#9CB2C2]">
                    {isEn ? `${path.subtopicIds.length} topics` : `${path.subtopicIds.length.toLocaleString('fa-IR')} زیرموضوع`}
                  </span>
                </div>
                {isBi && (
                  <div dir="ltr" className="text-xs font-medium text-[#476177] dark:text-[#9CB2C2]">
                    {path.titleEn}
                  </div>
                )}
                <p className="text-xs text-[#476177] dark:text-[#B4CCDF] leading-relaxed">
                  {isEn ? path.summaryEn : path.summaryFa}
                </p>
              </div>

              <ul className="space-y-2 pt-2 border-t border-[#647783]/15 dark:border-[#243B4E]">
                {path.subtopicIds.map((subId) => {
                  const sub = subtopicById.get(subId);
                  if (!sub) return null;
                  const targetLessonId = sub.lessonId || sub.id;
                  const isAlias = Boolean(sub.lessonId && sub.lessonId !== sub.id);
                  const lesson = lessonsMap[targetLessonId];
                  const isDone = completedSet.has(targetLessonId);
                  const isBridgePrimary = sub.id === 'f11_bridges';

                  return (
                    <li key={sub.id}>
                      <button
                        type="button"
                        onClick={() => onOpenLesson(targetLessonId)}
                        className={`w-full min-h-11 rounded-xl border px-3 py-2 text-start flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          isDone
                            ? 'border-emerald-400/50 bg-emerald-50/70 dark:bg-emerald-950/25 text-emerald-950 dark:text-emerald-100'
                            : isBridgePrimary
                            ? 'border-violet-500/40 bg-violet-50/80 dark:bg-violet-950/30 text-[#102B42] dark:text-white hover:border-violet-600'
                            : 'border-[#647783]/18 dark:border-[#243B4E] bg-white dark:bg-[#122436] text-[#102B42] dark:text-[#EFF7FF] hover:border-[#0065CF]/50'
                        }`}
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="text-xs font-bold leading-snug flex items-center gap-1.5">
                            {isDone && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                            )}
                            <span className="truncate">
                              {isEn ? sub.titleEn : sub.titleFa}
                            </span>
                          </div>
                          <div className="text-xs text-[#476177] dark:text-[#9CB2C2] flex items-center gap-1.5 flex-wrap">
                            {lesson?.code && (
                              <span dir="ltr" className="font-mono-tabular font-semibold">
                                {lesson.code}
                              </span>
                            )}
                            {isAlias && (
                              <span>
                                ·{' '}
                                {isEn
                                  ? 'Covered in paired lesson'
                                  : 'در درس هم‌خانواده پوشش داده شده'}
                              </span>
                            )}
                          </div>
                        </div>
                        <ArrowIcon className="w-3.5 h-3.5 shrink-0 text-[#476177] dark:text-[#9CB2C2]" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Direct 5-Mode Special Structures Lab Strip (Tool #28) */}
        <div
          data-testid="fac11-lab-modes-strip"
          className="pt-3 border-t border-[#647783]/15 dark:border-[#243B4E] flex flex-wrap items-center gap-2"
        >
          <span className="text-xs font-bold text-[#476177] dark:text-[#9CB2C2] inline-flex items-center gap-1.5 me-1">
            <Calculator className="w-3.5 h-3.5 text-[#0065CF] dark:text-[#8DCAFF]" aria-hidden="true" />
            <span>
              {isEn
                ? `Tool #${specialCalc?.num ?? '28'} Direct Modes:`
                : `حالت‌های مستقیم ابزار ${specialCalc?.num ?? '۲۸'}:`}
            </span>
          </span>
          {SPECIAL_LAB_MODES.map((mode) => (
            <button
              key={mode.id}
              type="button"
              data-testid={`fac11-lab-mode-${mode.id}`}
              onClick={() => onOpenCalculatorMode(mode.id)}
              className="min-h-11 px-3 py-1.5 rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122436] hover:border-[#0065CF]/55 text-xs font-bold text-[#173B59] dark:text-[#D9E7F2] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isEn ? mode.labelEn : mode.labelFa}
            </button>
          ))}
        </div>
      </div>

      {/* Phase 7 Capstone Project: Coastal City Strait Crossing */}
      <CoastalCrossingCapstoneStudio
        langMode={langMode}
        onOpenLesson={onOpenLesson}
        onOpenCalculatorMode={onOpenCalculatorMode}
      />
    </section>
  );
};
