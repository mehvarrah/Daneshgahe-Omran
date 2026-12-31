import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookMarked,
  BookOpenCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Download,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  HelpCircle,
  Layers,
  Lightbulb,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  ALL_CHOPRA_EXAM_MCQS,
  ALL_CHOPRA_FLASHCARDS,
  CHOPRA_PART_EXAMS,
  getChopraStudyPack,
  getQuestionsForPartExam,
  type ChopraMcqQuestion,
  type FlashcardCategory,
  type QuestionDifficulty,
} from '../../data/faculties/fac07/chopra_study_pack';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';
import { balanceBilingualQuiz } from '../../lib/learning/quiz_options';
import { UniversityTabBar } from '../ui/UniversityUiPrimitives';

type StudyTabId = 'notes' | 'flashcards' | 'chapter_quiz' | 'exam_bank';
type FlashcardStatus = 'mastered' | 'review';
type ExamFilterId = 'part1' | 'part2' | 'part3' | 'comprehensive' | 'all_bank';

const FLASHCARD_STORAGE_KEY = 'civil_uni_chopra_flashcards_v1';
const EXAM_SCORES_STORAGE_KEY = 'civil_uni_chopra_exam_scores_v1';

interface StoredExamBest {
  bestPct: number;
  bestCorrect: number;
  total: number;
  attempts: number;
  updatedAt: string;
}

const CATEGORY_META: Record<FlashcardCategory, { fa: string; en: string; badge: string }> = {
  conceptual: {
    fa: 'مفهومی',
    en: 'Conceptual',
    badge: 'bg-[#F2F6FA] dark:bg-[#173B59]/40 text-[#173B59] dark:text-[#9AC0DC] border-[#173B59]/20 dark:border-[#9AC0DC]/30',
  },
  formula: {
    fa: 'فرمولی',
    en: 'Formula',
    badge: 'bg-[#F2F8FF] dark:bg-[#3291FF]/15 text-[#0066D6] dark:text-[#64B5FF] border-[#007AFF]/35 dark:border-[#64B5FF]/35',
  },
  definition: {
    fa: 'تعریفی',
    en: 'Definition',
    badge: 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#46555F] dark:text-[#CBD6DF] border-[#647783]/25 dark:border-[#243B4E]',
  },
  comparison: {
    fa: 'مقایسه‌ای',
    en: 'Comparison',
    badge: 'bg-[#E5F2FF] dark:bg-[#3291FF]/15 text-[#0066D6] dark:text-[#7CC4FF] border-[#007AFF]/35 dark:border-[#64B5FF]/35',
  },
};

const DIFFICULTY_META: Record<QuestionDifficulty, { fa: string; en: string; badge: string }> = {
  easy: {
    fa: 'آسان',
    en: 'Easy',
    badge: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  },
  medium: {
    fa: 'متوسط',
    en: 'Medium',
    badge: 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  },
  hard: {
    fa: 'دشوار',
    en: 'Hard',
    badge: 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  },
};

function readStorageJson<T>(key: string, fallback: T, sanitize: (raw: unknown) => T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return sanitize(JSON.parse(raw));
  } catch {
    return fallback;
  }
}

/** Corrupt/hand-edited storage must not crash the studio: keep valid entries only. */
function sanitizeFlashcardProgress(raw: unknown): Record<string, FlashcardStatus> {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return {};
  const out: Record<string, FlashcardStatus> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (value === 'mastered' || value === 'review') out[key] = value;
  }
  return out;
}

function sanitizeExamBestScores(raw: unknown): Record<string, StoredExamBest> {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return {};
  const out: Record<string, StoredExamBest> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value !== 'object' || value === null) continue;
    const v = value as Record<string, unknown>;
    const nums = [v.bestPct, v.bestCorrect, v.total, v.attempts];
    if (!nums.every((n) => typeof n === 'number' && Number.isFinite(n))) continue;
    out[key] = {
      bestPct: Math.max(0, Math.min(100, v.bestPct as number)),
      bestCorrect: Math.max(0, Math.floor(v.bestCorrect as number)),
      total: Math.max(0, Math.floor(v.total as number)),
      attempts: Math.max(0, Math.floor(v.attempts as number)),
      updatedAt: typeof v.updatedAt === 'string' ? v.updatedAt : '',
    };
  }
  return out;
}

function writeStorageJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event('omran:cloud-local-changed'));
  } catch {
    // Ignore storage quota or sandbox restrictions gracefully
  }
}

function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export interface ChopraStudyPackStudioProps {
  lessonId: string;
  langMode?: 'bi' | 'bilingual' | 'fa' | 'en';
}

export const ChopraStudyPackStudio: React.FC<ChopraStudyPackStudioProps> = ({
  lessonId,
  langMode = 'bi',
}) => {
  const pack = useMemo(() => getChopraStudyPack(lessonId), [lessonId]);
  const chapterMcqs = useMemo(
    () => (pack ? balanceBilingualQuiz(pack.mcqs) : []),
    [pack]
  );
  const showEn = langMode === 'bi' || langMode === 'bilingual' || langMode === 'en';
  const isEnOnly = langMode === 'en';

  const [activeTab, setActiveTab] = useState<StudyTabId>('notes');

  // --- Flashcards State ---
  const [flashcardScope, setFlashcardScope] = useState<'chapter' | 'all'>('chapter');
  const [flashcardCategory, setFlashcardCategory] = useState<'all' | FlashcardCategory>('all');
  const [flashcardIndex, setFlashcardIndex] = useState<number>(0);
  const [showCardHint, setShowCardHint] = useState<boolean>(false);
  const [isCardFlipped, setIsCardFlipped] = useState<boolean>(false);
  const [flashcardProgress, setFlashcardProgress] = useState<Record<string, FlashcardStatus>>(() =>
    typeof window !== 'undefined' ? readStorageJson(FLASHCARD_STORAGE_KEY, {}, sanitizeFlashcardProgress) : {},
  );

  // --- Chapter Quiz, Step Problem & Essay State ---
  const [chapterAnswers, setChapterAnswers] = useState<Record<string, number>>({});
  const [chapterHintsOpen, setChapterHintsOpen] = useState<Record<string, boolean>>({});
  const [revealedStepsCount, setRevealedStepsCount] = useState<number>(0);
  const [showFinalStepAnswer, setShowFinalStepAnswer] = useState<boolean>(false);
  const [showEssayKeyPoints, setShowEssayKeyPoints] = useState<boolean>(false);
  const [showEssayModel, setShowEssayModel] = useState<boolean>(false);

  // --- Exam Bank State ---
  const [selectedExamId, setSelectedExamId] = useState<ExamFilterId>('comprehensive');
  const [examDifficulty, setExamDifficulty] = useState<'all' | QuestionDifficulty>('all');
  const [examSelections, setExamSelections] = useState<Record<string, number>>({});
  const [examHintsOpen, setExamHintsOpen] = useState<Record<string, boolean>>({});
  const [examSubmitted, setExamSubmitted] = useState<boolean>(false);
  const [examBestScores, setExamBestScores] = useState<Record<string, StoredExamBest>>(() =>
    typeof window !== 'undefined' ? readStorageJson(EXAM_SCORES_STORAGE_KEY, {}, sanitizeExamBestScores) : {},
  );

  // Reset per-lesson transient UI state when lesson changes
  useEffect(() => {
    setFlashcardIndex(0);
    setShowCardHint(false);
    setIsCardFlipped(false);
    setChapterAnswers({});
    setChapterHintsOpen({});
    setRevealedStepsCount(0);
    setShowFinalStepAnswer(false);
    setShowEssayKeyPoints(false);
    setShowEssayModel(false);
  }, [lessonId]);

  useEffect(() => {
    const onCloudRestored = () => {
      setFlashcardProgress(readStorageJson(FLASHCARD_STORAGE_KEY, {}, sanitizeFlashcardProgress));
      setExamBestScores(readStorageJson(EXAM_SCORES_STORAGE_KEY, {}, sanitizeExamBestScores));
    };
    window.addEventListener('omran:cloud-state-restored', onCloudRestored);
    return () => window.removeEventListener('omran:cloud-state-restored', onCloudRestored);
  }, []);

  // Filtered flashcards deck
  const activeDeck = useMemo(() => {
    if (!pack) return [];
    const base =
      flashcardScope === 'chapter'
        ? pack.flashcards.map((fc) => ({ ...fc, chapterId: pack.lessonId, chapterLabelFa: pack.chapterLabelFa }))
        : ALL_CHOPRA_FLASHCARDS;
    if (flashcardCategory === 'all') return base;
    return base.filter((fc) => fc.category === flashcardCategory);
  }, [pack, flashcardScope, flashcardCategory]);

  const safeCardIndex = activeDeck.length > 0 ? Math.min(flashcardIndex, activeDeck.length - 1) : 0;
  const currentCard = activeDeck[safeCardIndex] ?? null;

  const deckMasteredCount = useMemo(
    () => activeDeck.filter((c) => flashcardProgress[c.id] === 'mastered').length,
    [activeDeck, flashcardProgress],
  );

  const totalBookMasteredCount = useMemo(
    () => ALL_CHOPRA_FLASHCARDS.filter((c) => flashcardProgress[c.id] === 'mastered').length,
    [flashcardProgress],
  );

  // Filtered exam bank questions
  const activeExamQuestions = useMemo(() => {
    let base: ChopraMcqQuestion[];
    if (selectedExamId === 'all_bank') {
      base = ALL_CHOPRA_EXAM_MCQS;
    } else {
      const spec = CHOPRA_PART_EXAMS.find((e) => e.id === selectedExamId);
      base = spec ? getQuestionsForPartExam(spec) : [];
    }
    const filtered =
      examDifficulty === 'all' ? base : base.filter((q) => q.difficulty === examDifficulty);
    return balanceBilingualQuiz(filtered);
  }, [selectedExamId, examDifficulty]);

  if (!pack) return null;

  const handleDownloadNotes = () => {
    const lines = [
      `دانشگاه عمران — بسته یادگیری و جمع‌بندی ${pack.chapterLabelFa} (${pack.chapterLabelEn})`,
      'تألیف محتوای آموزشی مستقل برای یادگیری عمیق دینامیک سازه‌ها (بدون تضمین نمره امتحانی)',
      '====================================================================',
      '',
      '۱. خلاصه درس‌نامه:',
      pack.summaryOverviewFa,
      '',
      '۲. فرمول‌های کلیدی و یکاها:',
      ...pack.keyFormulas.map((f, idx) => `  ${idx + 1}) ${f.formulaLatex}  |  ${f.meaningFa}  [${f.unitsFa}]`),
      '',
      '۳. دام‌ها و خطاهای پرتکرار امتحانی:',
      ...pack.examTrapsFa.map((t, idx) => `  ${idx + 1}) ${t}`),
      '',
      '۴. تمرین محاسباتی گام‌به‌گام:',
      pack.computationalProblem.titleFa,
      pack.computationalProblem.statementFa,
      ...pack.computationalProblem.stepsFa.map((s) => `  - ${s}`),
      `  پاسخ نهایی: ${pack.computationalProblem.finalAnswerFa}`,
      '',
      '۵. سؤال تشریحی و پاسخ نمونه:',
      pack.essayQuestion.questionFa,
      `پاسخ نمونه: ${pack.essayQuestion.modelAnswerFa}`,
    ];
    downloadTextFile(`daneshgahe_omran_${pack.lessonId}_summary.txt`, lines.join('\n'));
  };

  // --- Flashcards Handlers ---
  const markFlashcard = (cardId: string, status: FlashcardStatus) => {
    const updated = { ...flashcardProgress, [cardId]: status };
    setFlashcardProgress(updated);
    writeStorageJson(FLASHCARD_STORAGE_KEY, updated);
    if (safeCardIndex < activeDeck.length - 1) {
      setFlashcardIndex((i) => i + 1);
      setIsCardFlipped(false);
      setShowCardHint(false);
    }
  };

  const resetCurrentDeckProgress = () => {
    const updated = { ...flashcardProgress };
    for (const card of activeDeck) {
      delete updated[card.id];
    }
    setFlashcardProgress(updated);
    writeStorageJson(FLASHCARD_STORAGE_KEY, updated);
  };

  // --- Chapter Quiz Computed ---
  const chapterAnsweredCount = chapterMcqs.filter((q) => chapterAnswers[q.id] !== undefined).length;
  const chapterCorrectCount = chapterMcqs.filter((q) => chapterAnswers[q.id] === q.correctIndex).length;

  // --- Exam Bank Handlers ---
  const handleSelectExam = (id: ExamFilterId) => {
    setSelectedExamId(id);
    setExamSelections({});
    setExamHintsOpen({});
    setExamSubmitted(false);
  };

  const handleSubmitExam = () => {
    if (activeExamQuestions.length === 0) return;
    const correct = activeExamQuestions.filter((q) => examSelections[q.id] === q.correctIndex).length;
    const total = activeExamQuestions.length;
    const pct = Math.round((correct / total) * 100);
    setExamSubmitted(true);

    const scoreKey = `${selectedExamId}:${examDifficulty}`;
    const prev = examBestScores[scoreKey];
    const nextEntry: StoredExamBest = {
      bestPct: prev ? Math.max(prev.bestPct, pct) : pct,
      bestCorrect: prev && prev.bestPct > pct ? prev.bestCorrect : correct,
      total,
      attempts: (prev?.attempts ?? 0) + 1,
      updatedAt: new Date().toISOString(),
    };
    const nextMap = { ...examBestScores, [scoreKey]: nextEntry };
    setExamBestScores(nextMap);
    writeStorageJson(EXAM_SCORES_STORAGE_KEY, nextMap);
  };

  const examAnsweredCount = activeExamQuestions.filter((q) => examSelections[q.id] !== undefined).length;
  const examCorrectCount = activeExamQuestions.filter((q) => examSelections[q.id] === q.correctIndex).length;
  const examPct =
    activeExamQuestions.length > 0 ? Math.round((examCorrectCount / activeExamQuestions.length) * 100) : 0;

  const tabs: { id: StudyTabId; labelFa: string; labelEn: string; icon: React.ReactNode; count?: string }[] = [
    {
      id: 'notes',
      labelFa: 'جزوه خلاصه و دام‌ها',
      labelEn: 'Summary Notes',
      icon: <FileText className="w-4 h-4" />,
    },
    {
      id: 'flashcards',
      labelFa: 'فلش‌کارت هوشمند',
      labelEn: 'Flashcards',
      icon: <Layers className="w-4 h-4" />,
      count: `${pack.flashcards.length}/${ALL_CHOPRA_FLASHCARDS.length}`,
    },
    {
      id: 'chapter_quiz',
      labelFa: 'آزمون و تمرین فصل',
      labelEn: 'Chapter Practice',
      icon: <ClipboardCheck className="w-4 h-4" />,
      count: `${chapterMcqs.length}+2`,
    },
    {
      id: 'exam_bank',
      labelFa: 'بانک آزمون جامع',
      labelEn: 'Capstone Exams',
      icon: <GraduationCap className="w-4 h-4" />,
      count: `${ALL_CHOPRA_EXAM_MCQS.length}`,
    },
  ];

  return (
    <section
      aria-label={isEnOnly ? 'Chopra Study Pack and Exam Studio' : 'بسته یادگیری، فلش‌کارت و آزمون جامع چوپرا'}
      className="uni-panel p-4 sm:p-6 space-y-6"
    >
      {/* Unified Studio Header */}
      <div className="space-y-4 pb-5 border-b uni-divider">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0 max-w-3xl">
            <div className="uni-kicker flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="uni-kicker-code" dir="ltr">{pack.chapterLabelEn}</span>
              <span aria-hidden="true" className="opacity-50">·</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#173B59] dark:text-[#64B5FF]">
                <BookMarked className="w-3.5 h-3.5 text-[#007AFF]" />
                <span>{isEnOnly ? 'Complete Study Pack & Exam Studio' : 'بسته یادگیری کامل و آمادگی امتحان'}</span>
              </span>
              <span aria-hidden="true" className="opacity-50">·</span>
              <span>{pack.chapterLabelFa}</span>
            </div>
            <h3 className="uni-h2">
              {isEnOnly
                ? 'Summary Notes, Smart Flashcards, Step Practice & Graded Exam Bank'
                : 'جزوه جمع‌بندی، فلش‌کارت دسته‌بندی‌شده، تمرین مرحله‌ای و بانک آزمون جامع'}
            </h3>
          </div>

          <div className="uni-kpi shrink-0 text-end">
            <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
              {isEnOnly ? 'Book Flashcards Mastered' : 'تسلط کل فلش‌کارت‌ها'}
            </div>
            <div className="font-mono-tabular text-sm font-bold text-[#173B59] dark:text-[#64B5FF] mt-0.5" dir="ltr">
              {totalBookMasteredCount} / {ALL_CHOPRA_FLASHCARDS.length}
            </div>
          </div>
        </div>

        {/* Unified 4-Tab Bar */}
        <UniversityTabBar
          tabs={tabs.map((tab) => ({
            id: tab.id,
            icon: tab.icon,
            label: isEnOnly ? tab.labelEn : tab.labelFa,
            badge: tab.count,
          }))}
          activeId={activeTab}
          onChange={setActiveTab}
          ariaLabel={isEnOnly ? 'Chopra Study Pack tabs' : 'بخش‌های بسته یادگیری چوپرا'}
          isRtl={!isEnOnly}
          idPrefix="chopra-pack-tab"
        />
      </div>

      {/* Body Area */}
      <div className="space-y-6">
        {/* ================= TAB 1: SUMMARY NOTES & TRAPS ================= */}
        {activeTab === 'notes' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-2 max-w-3xl">
                <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <BookOpenCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>{isEnOnly ? 'Standalone Chapter Summary' : `جزوه خلاصه مستقل ${pack.chapterLabelFa}`}</span>
                </h4>
                <div className="text-sm text-slate-700 dark:text-slate-200 leading-8">
                  <RichMathText text={pack.summaryOverviewFa} />
                </div>
                {showEn && (
                  <p dir="ltr" className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed pt-1 border-t border-slate-100 dark:border-slate-800">
                    {pack.summaryOverviewEn}
                  </p>
                )}
              </div>

              <button
 type="button"
 onClick={handleDownloadNotes}
 className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white transition-colors cursor-pointer shrink-0"
 >
                <Download className="w-4 h-4" />
                <span>{isEnOnly ? 'Download Summary (.txt)' : 'دانلود جزوه خلاصه (.txt)'}</span>
              </button>
            </div>

            {/* Key Formulas & Units Table */}
            <div className="space-y-2.5">
              <div className="text-xs font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                {isEnOnly ? 'Key Governing Equations & SI Units' : 'فرمول‌های کلیدی و سازگاری یکاهای فصل'}
              </div>
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                <table className="w-full text-start border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      <th className="py-2.5 px-3.5 text-start">{isEnOnly ? 'Equation' : 'رابطه ریاضی'}</th>
                      <th className="py-2.5 px-3.5 text-start">{isEnOnly ? 'Engineering Meaning' : 'مفهوم مهندسی و کاربرد'}</th>
                      <th className="py-2.5 px-3.5 text-start whitespace-nowrap">{isEnOnly ? 'SI Units' : 'یکاها'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {pack.keyFormulas.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                        <td className="py-3 px-3.5 align-middle">
                          <div dir="ltr" className="overflow-x-auto py-0.5">
                            <TextbookMath expr={item.formulaLatex} displayMode={false} size="sm" />
                          </div>
                        </td>
                        <td className="py-3 px-3.5 text-slate-700 dark:text-slate-200 leading-relaxed">
                          <RichMathText text={item.meaningFa} />
                        </td>
                        <td className="py-3 px-3.5 font-mono-tabular text-[11px] font-semibold text-teal-700 dark:text-teal-300 whitespace-nowrap">
                          {item.unitsFa}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Frequent Exam Traps */}
            <div className="bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-amber-900 dark:text-amber-300">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{isEnOnly ? 'Frequent Exam Traps & Conceptual Pitfalls' : 'دام‌ها و خطاهای پرتکرار امتحانی این فصل'}</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-amber-950 dark:text-amber-100 leading-7">
                {pack.examTrapsFa.map((trap, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono-tabular text-[11px] font-bold w-5 h-5 rounded-md bg-amber-200/80 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 inline-flex items-center justify-center shrink-0 mt-1">
                      {idx + 1}
                    </span>
                    <span>
                      <RichMathText text={trap} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Academic Integrity & Scope Disclaimer */}
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <p>
                {isEnOnly
                  ? 'Academic Integrity Notice: This study pack is independently authored for deep engineering comprehension and structured self-assessment. It does not reproduce copyrighted textbook prose and makes no guarantee of specific exam scores.'
                  : 'یادداشت شفافیت علمی و آموزشی: این بسته یادگیری با تألیف مستقل برای فهم عمیق دینامیک سازه‌ها و خودارزیابی هدفمند آماده شده است، هیچ بازتولید کپی‌رایتی از متن کتاب ندارد و هیچ‌گونه تضمین غیرواقعی برای نمره امتحانی ارائه نمی‌دهد.'}
              </p>
            </div>
          </div>
        )}


        {/* ================= TAB 3: INTERACTIVE FLASHCARDS ================= */}
        {activeTab === 'flashcards' && (
          <div className="space-y-5">
            {/* Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {/* Scope Switch */}
                <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden text-xs font-bold">
                  <button
 type="button"
 onClick={() => {
 setFlashcardScope('chapter');
 setFlashcardIndex(0);
 setIsCardFlipped(false);
 setShowCardHint(false);
 }}
 className={`px-3 py-2 cursor-pointer transition-colors ${
 flashcardScope === 'chapter'
 ? 'bg-slate-900 dark:bg-teal-600 text-white'
 : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
 }`}
 >
                    همین فصل ({pack.flashcards.length})
                  </button>
                  <button
 type="button"
 onClick={() => {
 setFlashcardScope('all');
 setFlashcardIndex(0);
 setIsCardFlipped(false);
 setShowCardHint(false);
 }}
 className={`px-3 py-2 cursor-pointer transition-colors ${
 flashcardScope === 'all'
 ? 'bg-slate-900 dark:bg-teal-600 text-white'
 : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
 }`}
 >
                    کل کتاب چوپرا ({ALL_CHOPRA_FLASHCARDS.length})
                  </button>
                </div>

                {/* Category Filter */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['all', 'conceptual', 'formula', 'definition', 'comparison'] as const).map((cat) => {
                    const active = flashcardCategory === cat;
                    const label = cat === 'all' ? 'همه دسته‌ها' : CATEGORY_META[cat].fa;
                    return (
                      <button
 key={cat}
 type="button"
 onClick={() => {
 setFlashcardCategory(cat);
 setFlashcardIndex(0);
 setIsCardFlipped(false);
 setShowCardHint(false);
 }}
 className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
 active
 ? 'bg-teal-600 border-teal-600 text-white'
 : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-teal-400'
 }`}
 >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <span className="font-mono-tabular font-bold text-emerald-700 dark:text-emerald-300">
                  تسلط در این دسته: {deckMasteredCount} / {activeDeck.length}
                </span>
                <button
 type="button"
 onClick={resetCurrentDeckProgress}
 className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-rose-600 cursor-pointer"
 title="بازنشانی وضعیت مرور این دسته"
 >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>بازنشانی</span>
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-[width] duration-300"
                style={{
                  width: `${activeDeck.length > 0 ? Math.round((deckMasteredCount / activeDeck.length) * 100) : 0}%`,
                }}
              />
            </div>

            {/* Active Flashcard Stage */}
            {currentCard ? (
              <div className="border border-slate-200 dark:border-slate-700 rounded-2xl bg-gradient-to-b from-slate-50 to-white dark:from-[#0f2132] dark:to-[#0c1a27] p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-lg border font-bold text-[11px] ${CATEGORY_META[currentCard.category].badge}`}
                    >
                      {CATEGORY_META[currentCard.category].fa}
                    </span>
                    <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
                      {currentCard.chapterLabelFa}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 font-mono-tabular text-slate-600 dark:text-slate-300">
                    {flashcardProgress[currentCard.id] === 'mastered' && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">تسلط ثبت‌شده ✓</span>
                    )}
                    {flashcardProgress[currentCard.id] === 'review' && (
                      <span className="text-amber-600 dark:text-amber-400 font-bold">در صف مرور مجدد</span>
                    )}
                    <span className="font-bold">
                      کارت {safeCardIndex + 1} از {activeDeck.length}
                    </span>
                  </div>
                </div>

                {/* Front Side */}
                <div className="space-y-2 py-2">
                  <div className="text-[11px] font-bold text-teal-700 dark:text-teal-300 uppercase">
                    پرسش / مفهوم کلیدی
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-8">
                    <RichMathText text={currentCard.frontFa} />
                  </div>
                  {showEn && (
                    <div dir="ltr" className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      {currentCard.frontEn}
                    </div>
                  )}
                </div>

                {/* Hint before flip */}
                {!isCardFlipped && (
                  <div className="space-y-2">
                    <button
 type="button"
 onClick={() => setShowCardHint((v) => !v)}
 className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-300 hover:underline cursor-pointer"
 >
                      <Lightbulb className="w-4 h-4" />
                      <span>{showCardHint ? 'پنهان‌کردن راهنما' : 'نمایش راهنما پیش از دیدن پاسخ'}</span>
                    </button>
                    {showCardHint && (
                      <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs sm:text-sm text-amber-950 dark:text-amber-100 leading-7">
                        <RichMathText text={currentCard.hintFa} />
                      </div>
                    )}
                  </div>
                )}

                {/* Back Side (Revealed) */}
                {isCardFlipped && (
                  <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/60 space-y-2">
                    <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      پاسخ علمی و جمع‌بندی
                    </div>
                    <div className="text-sm sm:text-base text-slate-900 dark:text-slate-100 leading-8">
                      <RichMathText text={currentCard.backFa} />
                    </div>
                    {showEn && (
                      <div dir="ltr" className="text-xs text-slate-600 dark:text-slate-400 pt-1 border-t border-emerald-200/70 dark:border-emerald-800/50">
                        {currentCard.backEn}
                      </div>
                    )}
                  </div>
                )}

                {/* Card Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <button
 type="button"
 disabled={safeCardIndex === 0}
 onClick={() => {
 setFlashcardIndex((i) => Math.max(0, i - 1));
 setIsCardFlipped(false);
 setShowCardHint(false);
 }}
 className="min-h-[40px] inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
 >
                      <ChevronRight className="w-4 h-4" />
                      <span>قبلی</span>
                    </button>
                    <button
 type="button"
 disabled={safeCardIndex >= activeDeck.length - 1}
 onClick={() => {
 setFlashcardIndex((i) => Math.min(activeDeck.length - 1, i + 1));
 setIsCardFlipped(false);
 setShowCardHint(false);
 }}
 className="min-h-[40px] inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
 >
                      <span>بعدی</span>
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {!isCardFlipped ? (
                      <button
 type="button"
 onClick={() => setIsCardFlipped(true)}
 className="min-h-[40px] inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white cursor-pointer"
 >
                        <Eye className="w-4 h-4" />
                        <span>مشاهده پاسخ</span>
                      </button>
                    ) : (
                      <>
                        <button
 type="button"
 onClick={() => markFlashcard(currentCard.id, 'review')}
 className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-100 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 hover:bg-amber-200 cursor-pointer"
 >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>نیاز به مرور مجدد</span>
                        </button>
                        <button
 type="button"
 onClick={() => markFlashcard(currentCard.id, 'mastered')}
 className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
 >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>تسلط یافتم ✓</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-sm text-slate-500">
                کارتی با این فیلتر یافت نشد.
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 4: CHAPTER QUIZ, STEP PROBLEM & ESSAY ================= */}
        {activeTab === 'chapter_quiz' && (
          <div className="space-y-8">
            {/* Part A: 3 Graded Chapter MCQs */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>آزمون سه‌سطحی فصل ({pack.chapterLabelFa})</span>
                </h4>
                <div className="flex items-center gap-3 text-xs font-mono-tabular">
                  <span className="font-bold text-teal-700 dark:text-teal-300">
                    امتیاز فعلی: {chapterCorrectCount} از {chapterMcqs.length} (پاسخ داده‌شده: {chapterAnsweredCount})
                  </span>
                  {chapterAnsweredCount > 0 && (
                    <button
 type="button"
 onClick={() => {
 setChapterAnswers({});
 setChapterHintsOpen({});
 }}
 className="text-slate-500 hover:text-rose-600 cursor-pointer inline-flex items-center gap-1"
 >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>تلاش مجدد</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                {chapterMcqs.map((q, qIdx) => {
                  const chosen = chapterAnswers[q.id];
                  const isAnswered = chosen !== undefined;
                  const isCorrect = chosen === q.correctIndex;
                  const hintOpen = Boolean(chapterHintsOpen[q.id]);

                  return (
                    <div
                      key={q.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/30 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono-tabular font-extrabold text-slate-500">سؤال {qIdx + 1}</span>
                          <span className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${DIFFICULTY_META[q.difficulty].badge}`}>
                            سطح {DIFFICULTY_META[q.difficulty].fa}
                          </span>
                        </div>
                        {!isAnswered && (
                          <button
 type="button"
 onClick={() =>
 setChapterHintsOpen((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
 }
 className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 dark:text-amber-300 hover:underline cursor-pointer"
 >
                            <HelpCircle className="w-3.5 h-3.5" />
                            <span>{hintOpen ? 'بستن راهنما' : 'راهنمای حل'}</span>
                          </button>
                        )}
                      </div>

                      <div className="text-sm font-bold text-slate-900 dark:text-white leading-7">
                        <RichMathText text={q.questionFa} />
                      </div>

                      {hintOpen && !isAnswered && (
                        <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-950 dark:text-amber-100">
                          <span className="font-bold">راهنما: </span>
                          <RichMathText text={q.hintFa} />
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.optionsFa.map((opt, optIdx) => {
                          let optionCls =
                            'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0e1c2a] text-slate-800 dark:text-slate-200 hover:border-teal-400';
                          if (isAnswered) {
                            if (optIdx === q.correctIndex) {
                              optionCls =
                                'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 font-bold';
                            } else if (optIdx === chosen) {
                              optionCls =
                                'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100';
                            } else {
                              optionCls =
                                'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-[#0e1c2a]/60 text-slate-400';
                            }
                          }
                          return (
                            <button
 key={optIdx}
 type="button"
 disabled={isAnswered}
 onClick={() =>
 setChapterAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
 }
 className={`min-h-[44px] text-start p-3 rounded-xl border text-xs sm:text-sm leading-6 transition-[background-color,border-color,color,box-shadow] flex items-start gap-2.5 ${
 isAnswered ? 'cursor-default' : 'cursor-pointer'
 } ${optionCls}`}
 >
                              <span className="font-mono-tabular text-[11px] font-bold w-5 h-5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 inline-flex items-center justify-center shrink-0 mt-0.5">
                                {['الف', 'ب', 'ج', 'د'][optIdx]}
                              </span>
                              <span className="flex-1">
                                <RichMathText text={opt} />
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {isAnswered && (
                        <div
                          className={`p-3 rounded-xl border text-xs sm:text-sm leading-7 flex items-start gap-2.5 ${
                            isCorrect
                              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100'
                              : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-950 dark:text-rose-100'
                          }`}
                        >
                          {isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-1" />
                          )}
                          <div>
                            <span className="font-extrabold">
                              {isCorrect ? 'پاسخ درست است — ' : 'پاسخ نادرست — '}
                            </span>
                            <RichMathText text={q.explanationFa} />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Part B: Step-by-Step Progressive Computational Problem */}
            <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/40 dark:bg-indigo-950/20 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm sm:text-base font-extrabold text-indigo-950 dark:text-indigo-200 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>
                    تمرین محاسباتی مرحله‌به‌مرحله:{' '}
                    <RichMathText text={pack.computationalProblem.titleFa} />
                  </span>
                </h4>
                <div className="flex items-center gap-2">
                  <button
 type="button"
 onClick={() => {
 const totalSteps = pack.computationalProblem.stepsFa.length;
 if (revealedStepsCount < totalSteps) {
 setRevealedStepsCount((c) => c + 1);
 } else {
 setShowFinalStepAnswer(true);
 }
 }}
 disabled={showFinalStepAnswer}
 className="min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 cursor-pointer"
 >
                    {revealedStepsCount < pack.computationalProblem.stepsFa.length
                      ? `نمایش گام ${revealedStepsCount + 1} از ${pack.computationalProblem.stepsFa.length}`
                      : 'نمایش پاسخ نهایی'}
                  </button>
                  <button
 type="button"
 onClick={() => {
 const allShown =
 revealedStepsCount >= pack.computationalProblem.stepsFa.length &&
 showFinalStepAnswer;
 if (allShown) {
 setRevealedStepsCount(0);
 setShowFinalStepAnswer(false);
 } else {
 setRevealedStepsCount(pack.computationalProblem.stepsFa.length);
 setShowFinalStepAnswer(true);
 }
 }}
 className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold border border-indigo-300 dark:border-indigo-700 text-indigo-900 dark:text-indigo-200 hover:bg-indigo-100/70 dark:hover:bg-indigo-900/40 cursor-pointer"
 >
                    {revealedStepsCount >= pack.computationalProblem.stepsFa.length && showFinalStepAnswer
                      ? 'بستن حل'
                      : 'نمایش حل کامل'}
                  </button>
                </div>
              </div>

              <div className="text-sm text-slate-800 dark:text-slate-100 leading-8">
                <RichMathText text={pack.computationalProblem.statementFa} />
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-[#0e1c2a] border border-indigo-200/70 dark:border-indigo-900/50 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                <span className="font-bold text-indigo-800 dark:text-indigo-300">داده‌ها: </span>
                <RichMathText text={pack.computationalProblem.givenFa} />
              </div>

              {revealedStepsCount > 0 && (
                <div className="space-y-2.5">
                  {pack.computationalProblem.stepsFa.slice(0, revealedStepsCount).map((step, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-white dark:bg-[#0e1c2a] border border-indigo-200/60 dark:border-indigo-900/50 text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-7"
                    >
                      <RichMathText text={step} />
                    </div>
                  ))}
                </div>
              )}

              {showFinalStepAnswer && (
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 text-xs sm:text-sm font-bold text-emerald-950 dark:text-emerald-100 leading-7">
                  <span className="text-emerald-700 dark:text-emerald-300">پاسخ نهایی: </span>
                  <RichMathText text={pack.computationalProblem.finalAnswerFa} />
                </div>
              )}
            </div>

            {/* Part C: Conceptual Essay Question */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 p-5 space-y-4">
              <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>سؤال تشریحی مفهومی (آمادگی امتحان پایان‌ترم و مصاحبه دکتری)</span>
              </h4>
              <div className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-8">
                <RichMathText text={pack.essayQuestion.questionFa} />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
 type="button"
 onClick={() => setShowEssayKeyPoints((v) => !v)}
 className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 cursor-pointer"
 >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>{showEssayKeyPoints ? 'پنهان‌کردن نکات کلیدی' : 'نکات کلیدی نمره‌آور'}</span>
                </button>
                <button
 type="button"
 onClick={() => setShowEssayModel((v) => !v)}
 className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-900 dark:bg-teal-600 text-white cursor-pointer"
 >
                  {showEssayModel ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showEssayModel ? 'پنهان‌کردن پاسخ نمونه' : 'مشاهده پاسخ تشریحی نمونه'}</span>
                </button>
              </div>

              {showEssayKeyPoints && (
                <ul className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/60 space-y-1.5 text-xs sm:text-sm text-amber-950 dark:text-amber-100 leading-7 list-disc list-inside">
                  {pack.essayQuestion.keyPointsFa.map((kp, i) => (
                    <li key={i}>
                      <RichMathText text={kp} />
                    </li>
                  ))}
                </ul>
              )}

              {showEssayModel && (
                <div className="p-4 rounded-xl bg-white dark:bg-[#0e1c2a] border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-8">
                  <div className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300 mb-1">
                    پاسخ تشریحی نمونه:
                  </div>
                  <RichMathText text={pack.essayQuestion.modelAnswerFa} />
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 5: CAPSTONE PART EXAMS & FULL QUESTION BANK ================= */}
        {activeTab === 'exam_bank' && (
          <div className="space-y-6">
            {/* Exam Selector Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                ...CHOPRA_PART_EXAMS.map((spec) => ({
                  id: spec.id as ExamFilterId,
                  titleFa: spec.titleFa,
                  subtitleFa: spec.subtitleFa,
                  count: getQuestionsForPartExam(spec).length,
                })),
                {
                  id: 'all_bank' as ExamFilterId,
                  titleFa: 'کل بانک سؤالات کتاب چوپرا',
                  subtitleFa: 'تمامی ۷۸ سؤال ۲۶ فصل + ۱۲ سؤال ترکیبی بین‌فصلی با فیلتر سطح دشواری',
                  count: ALL_CHOPRA_EXAM_MCQS.length,
                },
              ].map((card) => {
                const isSelected = selectedExamId === card.id;
                const best = examBestScores[`${card.id}:${examDifficulty}`] ?? examBestScores[`${card.id}:all`];
                return (
                  <button
 key={card.id}
 type="button"
 onClick={() => handleSelectExam(card.id)}
 className={`text-start p-3.5 rounded-xl border transition-[background-color,border-color,color,box-shadow] cursor-pointer flex flex-col justify-between gap-2 ${
 isSelected
 ? 'border-teal-600 bg-teal-50/70 dark:bg-teal-950/35 ring-1 ring-teal-500'
 : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0e1c2a] hover:border-teal-400'
 }`}
 >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white leading-snug">
                          {card.titleFa}
                        </span>
                        <span className="font-mono-tabular text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
                          {card.count} سؤال
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                        {card.subtitleFa}
                      </p>
                    </div>
                    {best && (
                      <div className="text-[11px] font-mono-tabular font-bold text-emerald-700 dark:text-emerald-300 pt-1 border-t border-slate-100 dark:border-slate-800">
                        بهترین رکورد: {best.bestPct}% ({best.bestCorrect}/{best.total}) · {best.attempts} آزمون
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Difficulty Filter + Live Exam Status Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 me-1">فیلتر دشواری:</span>
                {(['all', 'easy', 'medium', 'hard'] as const).map((diff) => {
                  const active = examDifficulty === diff;
                  const label = diff === 'all' ? 'همه سطوح' : DIFFICULTY_META[diff].fa;
                  return (
                    <button
 key={diff}
 type="button"
 onClick={() => {
 setExamDifficulty(diff);
 setExamSelections({});
 setExamSubmitted(false);
 }}
 className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
 active
 ? 'bg-slate-900 dark:bg-teal-600 border-slate-900 dark:border-teal-600 text-white'
 : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
 }`}
 >
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono-tabular font-bold text-slate-700 dark:text-slate-200">
                  پاسخ داده‌شده: {examAnsweredCount} / {activeExamQuestions.length}
                </span>
                {!examSubmitted ? (
                  <button
 type="button"
 disabled={activeExamQuestions.length === 0 || examAnsweredCount === 0}
 onClick={handleSubmitExam}
 className="min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white disabled:opacity-40 cursor-pointer"
 >
                    ثبت و تصحیح آزمون
                  </button>
                ) : (
                  <button
 type="button"
 onClick={() => {
 setExamSelections({});
 setExamHintsOpen({});
 setExamSubmitted(false);
 }}
 className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold bg-slate-900 dark:bg-slate-700 text-white cursor-pointer"
 >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>آزمون مجدد</span>
                  </button>
                )}
              </div>
            </div>

            {/* Graded Result Banner */}
            {examSubmitted && (
              <div
                className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                  examPct >= 75
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100'
                    : examPct >= 50
                      ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-100'
                      : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 text-rose-950 dark:text-rose-100'
                }`}
              >
                <div className="space-y-0.5">
                  <div className="text-sm font-extrabold">
                    نتیجه آزمون ثبت شد: <span className="font-mono-tabular">{examPct}%</span> ({examCorrectCount} پاسخ صحیح از {activeExamQuestions.length} سؤال)
                  </div>
                  <div className="text-xs opacity-90">
                    پاسخ‌نامه تشریحی تمام سؤالات در زیر نمایش داده شده است تا نقاط ضعف خود را دقیق مرور کنید.
                  </div>
                </div>
                <div className="font-mono-tabular text-2xl font-black">{examPct}%</div>
              </div>
            )}

            {/* Questions List */}
            {activeExamQuestions.length === 0 ? (
              <div className="text-center py-8 text-sm text-slate-500">
                سؤالی در این ترکیب فیلتر وجود ندارد. فیلتر دشواری را روی «همه سطوح» قرار دهید.
              </div>
            ) : (
              <div className="space-y-4">
                {activeExamQuestions.map((q, idx) => {
                  const chosen = examSelections[q.id];
                  const isCorrect = chosen === q.correctIndex;
                  const hintOpen = Boolean(examHintsOpen[q.id]);

                  return (
                    <div
                      key={q.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0e1c2a] space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-tabular font-extrabold text-slate-500">#{idx + 1}</span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-[11px]">
                            {q.chapterLabelFa}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${DIFFICULTY_META[q.difficulty].badge}`}>
                            {DIFFICULTY_META[q.difficulty].fa}
                          </span>
                          {q.isCrossChapter && (
                            <span className="px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 font-bold text-[11px]">
                              ترکیبی بین‌فصلی
                            </span>
                          )}
                        </div>
                        {!examSubmitted && (
                          <button
 type="button"
 onClick={() =>
 setExamHintsOpen((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
 }
 className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 dark:text-amber-300 hover:underline cursor-pointer"
 >
                            <HelpCircle className="w-3.5 h-3.5" />
                            <span>{hintOpen ? 'بستن راهنما' : 'راهنما'}</span>
                          </button>
                        )}
                      </div>

                      <div className="text-sm font-bold text-slate-900 dark:text-white leading-7">
                        <RichMathText text={q.questionFa} />
                      </div>

                      {hintOpen && !examSubmitted && (
                        <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-950 dark:text-amber-100">
                          <RichMathText text={q.hintFa} />
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.optionsFa.map((opt, optIdx) => {
                          const isPicked = chosen === optIdx;
                          let cls =
                            'border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/40 text-slate-800 dark:text-slate-200 hover:border-teal-400';
                          if (examSubmitted) {
                            if (optIdx === q.correctIndex) {
                              cls =
                                'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 font-bold';
                            } else if (isPicked) {
                              cls =
                                'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100';
                            } else {
                              cls =
                                'border-slate-200 dark:border-slate-800 opacity-60 text-slate-500';
                            }
                          } else if (isPicked) {
                            cls =
                              'border-teal-600 bg-teal-50 dark:bg-teal-950/40 text-teal-950 dark:text-teal-100 font-bold ring-1 ring-teal-500';
                          }

                          return (
                            <button
 key={optIdx}
 type="button"
 disabled={examSubmitted}
 onClick={() =>
 setExamSelections((prev) => ({ ...prev, [q.id]: optIdx }))
 }
 className={`min-h-[42px] text-start p-3 rounded-xl border text-xs sm:text-sm leading-6 transition-[background-color,border-color,color,box-shadow] flex items-start gap-2 ${
 examSubmitted ? 'cursor-default' : 'cursor-pointer'
 } ${cls}`}
 >
                              <span className="font-mono-tabular text-[11px] font-bold w-5 h-5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 inline-flex items-center justify-center shrink-0 mt-0.5">
                                {['الف', 'ب', 'ج', 'د'][optIdx]}
                              </span>
                              <span className="flex-1">
                                <RichMathText text={opt} />
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {examSubmitted && (
                        <div
                          className={`p-3 rounded-xl border text-xs sm:text-sm leading-7 ${
                            isCorrect
                              ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100'
                              : 'bg-rose-50/70 dark:bg-rose-950/25 border-rose-200 dark:border-rose-800 text-rose-950 dark:text-rose-100'
                          }`}
                        >
                          <span className="font-extrabold">
                            {chosen === undefined
                              ? 'بی‌پاسخ — '
                              : isCorrect
                                ? 'پاسخ صحیح ✓ — '
                                : 'نیاز به اصلاح — '}
                          </span>
                          <RichMathText text={q.explanationFa} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Bottom Submit CTA for long lists */}
            {!examSubmitted && activeExamQuestions.length > 3 && (
              <div className="flex justify-end pt-2">
                <button
 type="button"
 disabled={examAnsweredCount === 0}
 onClick={handleSubmitExam}
 className="min-h-[44px] px-6 py-2.5 rounded-xl text-sm font-bold bg-teal-600 hover:bg-teal-700 text-white disabled:opacity-40 cursor-pointer"
 >
                  ثبت و تصحیح آزمون ({examAnsweredCount} از {activeExamQuestions.length})
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
