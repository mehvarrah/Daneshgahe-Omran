import React, { useState, useMemo, useEffect } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Gamepad2,
  GraduationCap,
  Layers,
  Play,
  RefreshCw,
  Search,
  XCircle,
  BookOpenCheck,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import { loadValidatedExamHistory, saveValidatedJson, type ExamHistoryEntry } from '../../platform/storage/safe_storage';
import { FA_CHAPTERS, FA_MOVIES, translateCategory } from '../../data/translations_fa';
import { getModuleSpec } from '../../data/module_specs';
import {
  DifficultyLevel,
  ExamQuestion,
  GRADED_EXAM_BANK,
  LEVEL_LABELS,
  computeGradeTier,
} from '../../data/exams_bank';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';
import { SolvedProblemsBank } from './SolvedProblemsBank';
import { UniversityPageHeader, UniversityTabBar } from '../ui/UniversityUiPrimitives';
import { UniversityGlassButton, UniversityGlassTabs } from '../university-glass';

import type { AssignmentTab } from '../../contracts/calculator_modes';
export type { AssignmentTab };

interface AssignmentMovie {
  file: string;
  title: string;
  thumb: string;
  category: string;
  comment: string;
}

interface AssignmentChapter {
  id: string;
  num: number | null;
  title: string;
  movies: AssignmentMovie[];
}

interface NativeAssignmentsViewProps {
  chapters: AssignmentChapter[];
  langMode: LangMode;
  theme?: 'light' | 'dark';
  completedIds: string[];
  activeTab: AssignmentTab;
  onChangeTab: (t: AssignmentTab) => void;
  onOpenModule: (chId: string, movie: AssignmentMovie, idx: number, initialScene?: number) => void;
  onOpenChapter?: (chId: string) => void;
  onBackHome: () => void;
}

const SEMESTER_WEEKS: {
  week: number;
  topicFa: string;
  topicEn: string;
  chId: string;
  moduleIndices: number[];
}[] = [
  { week: 1, topicFa: 'تنش نرمال، برشی و اتکایی', topicEn: 'Normal, Direct Shear & Bearing Stress', chId: 'ch01', moduleIndices: [0, 1, 2, 3] },
  { week: 2, topicFa: 'اتصالات پیچی، برش پانچ و سطوح مایل', topicEn: 'Bolted Joints, Punch Shear & Inclined Planes', chId: 'ch01', moduleIndices: [6, 7, 9, 10] },
  { week: 3, topicFa: 'کرنش نرمال، مکانیزم‌ها و کرنش برشی', topicEn: 'Normal Strain, Linkages & Shear Strain', chId: 'ch02', moduleIndices: [0, 1, 3, 4] },
  { week: 4, topicFa: 'آزمایش کشش، قانون هوک و ضریب پواسون', topicEn: 'Tension Test, Hooke’s Law & Poisson Ratio', chId: 'ch03', moduleIndices: [0, 1, 2] },
  { week: 5, topicFa: 'ضریب اطمینان و طراحی بر اساس تنش مجاز', topicEn: 'Factor of Safety & Allowable Stress Design', chId: 'ch04', moduleIndices: [0, 1, 2] },
  { week: 6, topicFa: 'تغییرطول محوری، میله‌های مرکب و تنش حرارتی', topicEn: 'Axial Deformation, Indeterminate Rods & Thermal Stress', chId: 'ch05', moduleIndices: [0, 6, 10, 11] },
  { week: 7, topicFa: 'پیچش شفت‌ها، ممان قطبی و قطار چرخ‌دنده', topicEn: 'Torsion, Angle of Twist & Gear Trains', chId: 'ch06', moduleIndices: [0, 4, 8, 13] },
  { week: 8, topicFa: 'نمودارهای نیروی برشی V و لنگر خمشی M', topicEn: 'Shear Force (V) & Bending Moment (M) Diagrams', chId: 'ch07', moduleIndices: [0, 1, 4, 7] },
  { week: 9, topicFa: 'مرکز سطح، ممان اینرسی و تنش خمشی', topicEn: 'Centroids, Moment of Inertia & Flexure', chId: 'ch08', moduleIndices: [0, 1, 7, 15] },
  { week: 10, topicFa: 'تنش برشی عرضی و جریان برشی در اتصال‌دهنده‌ها', topicEn: 'Transverse Shear Stress & Fastener Shear Flow', chId: 'ch09', moduleIndices: [0, 2, 4, 8] },
  { week: 11, topicFa: 'خیز تیرها، خط الاستیک و شرایط مرزی', topicEn: 'Beam Deflection, Boundary Conditions & Superposition', chId: 'ch10', moduleIndices: [0, 1, 3, 5] },
  { week: 12, topicFa: 'تیرهای نامعین استاتیکی', topicEn: 'Statically Indeterminate Beams', chId: 'ch11', moduleIndices: [0, 1, 3] },
  { week: 13, topicFa: 'تبدیل تنش صفحه‌ای و دایره مور تنش', topicEn: 'Stress Transformation & Mohr’s Circle', chId: 'ch12', moduleIndices: [0, 2, 9, 10] },
  { week: 14, topicFa: 'تبدیل کرنش و گل‌سنگ کرنش (روزت)', topicEn: 'Strain Transformation & Strain Gage Rosettes', chId: 'ch13', moduleIndices: [0, 1, 2] },
  { week: 15, topicFa: 'مخازن تحت فشار استوانه‌ای و کروی جدارنازک', topicEn: 'Thin-Walled Cylindrical & Spherical Pressure Vessels', chId: 'ch14', moduleIndices: [0, 1, 2] },
  { week: 16, topicFa: 'بارگذاری مرکب، مرکز سطح، ممان اینرسی و مرور نهایی', topicEn: 'Combined Loadings, Section Properties & Final Review', chId: 'ch15', moduleIndices: [0, 2, 4] },
];

export const NativeAssignmentsView: React.FC<NativeAssignmentsViewProps> = ({
  chapters,
  langMode,
  theme = 'light',
  completedIds,
  activeTab,
  onChangeTab,
  onOpenModule,
  onOpenChapter,
  onBackHome,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [exFilterCh, setExFilterCh] = useState<string>('all');
  const [exQuery, setExQuery] = useState<string>('');

  // Graded Exam & Quiz Center state
  const [examSeed, setExamSeed] = useState<number>(1);
  const [examScope, setExamScope] = useState<string>('all'); // 'all' | 'ch01'..'ch16'
  const [examLevel, setExamLevel] = useState<'all' | DifficultyLevel>('all');
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [numInputs, setNumInputs] = useState<Record<string, string>>({});
  const [examSubmitted, setExamSubmitted] = useState<boolean>(false);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [examHistory, setExamHistory] = useState<ExamHistoryEntry[]>(() =>
    loadValidatedExamHistory('mecmovies_exam_history_v1', 20)
  );

  useEffect(() => {
    if (activeTab !== 'finalexam' || examSubmitted) return;
    const timer = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [activeTab, examSubmitted]);

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const getModKey = (chId: string, file: string, idx: number) =>
    chId === 'ch12' && idx === 13 ? 'ch12/m12_14_dup' : `${chId}/${file}`;

  const getModTitle = (chId: string, m: AssignmentMovie, idx: number) => {
    const key = `${chId}/${m.file}`;
    const isDup = chId === 'ch12' && idx === 13;
    const enTitle = isDup || m.title.trim() === ':' ? 'M12.14: Stress Element Orientation Sketching' : m.title;
    const faTitle = isDup ? 'M12.14: ترسیم المان تبدیل تنش' : FA_MOVIES[key]?.title || enTitle;
    return langMode === 'en' ? enTitle : faTitle;
  };

  // Exercises & Try-One list
  const tryOneModules = useMemo(() => {
    const list: { chId: string; chTitleFa: string; chTitleEn: string; movie: AssignmentMovie; idx: number; key: string }[] = [];
    chapters.forEach((ch) => {
      ch.movies.forEach((m, idx) => {
        const cat = m.category.toLowerCase();
        if (cat.includes('try one') || cat.includes('example')) {
          if (exFilterCh === 'all' || exFilterCh === ch.id) {
            const title = getModTitle(ch.id, m, idx).toLowerCase();
            if (!exQuery.trim() || title.includes(exQuery.toLowerCase())) {
              list.push({
                chId: ch.id,
                chTitleFa: FA_CHAPTERS[ch.id] || ch.title,
                chTitleEn: ch.title,
                movie: m,
                idx,
                key: getModKey(ch.id, m.file, idx),
              });
            }
          }
        }
      });
    });
    return list;
  }, [chapters, exFilterCh, exQuery, langMode]);

  // Checkpoints & Games list
  const checkpointModules = useMemo(() => {
    const list: { chId: string; chTitleFa: string; chTitleEn: string; movie: AssignmentMovie; idx: number; key: string; isGame: boolean }[] = [];
    chapters.forEach((ch) => {
      ch.movies.forEach((m, idx) => {
        const cat = m.category.toLowerCase();
        const key = getModKey(ch.id, m.file, idx);
        const spec = getModuleSpec(key);
        if (cat.includes('checkpoint') || cat.includes('game') || !!spec.gameType) {
          list.push({
            chId: ch.id,
            chTitleFa: FA_CHAPTERS[ch.id] || ch.title,
            chTitleEn: ch.title,
            movie: m,
            idx,
            key,
            isGame: !!spec.gameType || cat.includes('game'),
          });
        }
      });
    });
    return list;
  }, [chapters]);

  // Tiered & Mixed (MCQ + Numeric) Exam Generator
  const activeExamQuestions = useMemo(() => {
    const curated: (ExamQuestion & { chTitleFa: string; chTitleEn: string })[] = GRADED_EXAM_BANK.filter((q) => {
      if (examScope !== 'all' && q.chId !== examScope) return false;
      if (examLevel !== 'all' && q.level !== examLevel) return false;
      return true;
    }).map((q) => {
      const chObj = chapters.find((c) => c.id === q.chId);
      return {
        ...q,
        chTitleFa: FA_CHAPTERS[q.chId] || chObj?.title || q.chId,
        chTitleEn: chObj?.title || q.chId,
      };
    });

    // If single chapter selected and curated pool is smaller than 6, augment with module checkpoints from that chapter
    if (examScope !== 'all' && curated.length < 6 && (examLevel === 'all' || examLevel === 1)) {
      const targetCh = chapters.find((c) => c.id === examScope);
      if (targetCh) {
        const seenQ = new Set<string>(curated.map((c) => c.qEn));
        targetCh.movies.forEach((m, idx) => {
          if (curated.length >= 8) return;
          const spec = getModuleSpec(getModKey(targetCh.id, m.file, idx));
          spec.checkpoints.forEach((cp, cIdx) => {
            if (seenQ.has(cp.qEn) || curated.length >= 8) return;
            seenQ.add(cp.qEn);
            curated.push({
              id: `cp_${targetCh.id}_${idx}_${cIdx}`,
              chId: targetCh.id,
              chTitleFa: FA_CHAPTERS[targetCh.id] || targetCh.title,
              chTitleEn: targetCh.title,
              level: 1,
              kind: 'mcq',
              qFa: cp.qFa,
              qEn: cp.qEn,
              options: cp.options,
              answerIdx: cp.answerIdx,
              formulaTex: spec.fields[0]?.formulaStr || spec.theorySteps[0]?.eq || '',
              explainFa: cp.explainFa,
              explainEn: cp.explainEn,
            });
          });
        });
      }
    }

    // Deterministic shuffle based on examSeed while keeping balanced difficulty
    const copy = [...curated];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = ((i + 3) * (examSeed * 7 + 11)) % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, Math.min(12, copy.length));
  }, [chapters, examSeed, examScope, examLevel]);

  const isQuestionCorrect = (q: ExamQuestion): boolean => {
    if (q.kind === 'mcq') {
      return mcqAnswers[q.id] === q.answerIdx;
    }
    const raw = (numInputs[q.id] || '').trim();
    const val = parseFloat(raw);
    if (Number.isNaN(val) || typeof q.correctValue !== 'number') return false;
    const absC = Math.abs(q.correctValue);
    const tol = q.tolerance ?? (absC < 2 ? Math.max(absC * 0.03, 0.03) : Math.max(absC * 0.03, 0.2));
    return Math.abs(val - q.correctValue) <= tol;
  };

  const examScore = useMemo(
    () => activeExamQuestions.filter((q) => isQuestionCorrect(q)).length,
    [activeExamQuestions, mcqAnswers, numInputs]
  );

  const tierStats = useMemo(() => {
    const out: Record<DifficultyLevel, { total: number; correct: number }> = {
      1: { total: 0, correct: 0 },
      2: { total: 0, correct: 0 },
      3: { total: 0, correct: 0 },
    };
    activeExamQuestions.forEach((q) => {
      out[q.level].total += 1;
      if (isQuestionCorrect(q)) out[q.level].correct += 1;
    });
    return out;
  }, [activeExamQuestions, mcqAnswers, numInputs]);

  const gradeInfo = useMemo(
    () => computeGradeTier(examScore, activeExamQuestions.length),
    [examScore, activeExamQuestions.length]
  );

  const handleResetExam = (nextSeed?: number) => {
    setExamSeed((s) => (typeof nextSeed === 'number' ? nextSeed : s + 1));
    setMcqAnswers({});
    setNumInputs({});
    setExamSubmitted(false);
    setElapsedSec(0);
  };

  const handleGradeExam = () => {
    setExamSubmitted(true);
    const entry = {
      id: Date.now(),
      dateStr: new Date().toLocaleTimeString(uiLang === 'fa' ? 'fa-IR' : 'en-US', { hour: '2-digit', minute: '2-digit' }),
      scope: examScope === 'all' ? (uiLang === 'fa' ? 'آزمون جامع کل کتاب' : 'Comprehensive') : FA_CHAPTERS[examScope] || examScope,
      level: examLevel === 'all' ? (uiLang === 'fa' ? 'همه سطوح' : 'All Tiers') : LEVEL_LABELS[examLevel][uiLang],
      score20: gradeInfo.score20,
      letter: gradeInfo.letter,
      correct: examScore,
      total: activeExamQuestions.length,
    };
    setExamHistory((prev) => {
      const updated = [entry, ...prev].slice(0, 6);
      saveValidatedJson('mecmovies_exam_history_v1', updated);
      return updated;
    });
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const tabs: { id: AssignmentTab; fa: string; en: string; icon: React.ReactNode }[] = [
    { id: 'calendar', fa: 'برنامه ۱۵ هفته‌ای ترم', en: 'Semester Calendar', icon: <Calendar className="w-3.5 h-3.5" /> },
    { id: 'exercises', fa: 'فهرست تمرین‌های تعاملی', en: 'Exercises Matrix', icon: <ClipboardCheck className="w-3.5 h-3.5" /> },
    { id: 'solved', fa: 'بانک ۳۴ مسئله حل‌شده', en: '34 Solved Problems', icon: <BookOpenCheck className="w-3.5 h-3.5" /> },
    { id: 'checkpoints', fa: 'چک‌پوینت‌ها و بازی‌ها', en: 'Checkpoints & Games', icon: <Gamepad2 className="w-3.5 h-3.5" /> },
    { id: 'finalexam', fa: 'آزمون‌های درجه‌بندی‌شده', en: 'Graded Tiered Exams', icon: <GraduationCap className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Unified Header Banner & Single-Row Tab Bar */}
      <UniversityPageHeader
        breadcrumb={
          <div className="flex items-center gap-2">
            <button type="button" onClick={onBackHome} className="hover:text-[#173B59] dark:hover:text-[#64B5FF] cursor-pointer">
              {uiLang === 'fa' ? 'خانه' : 'Home'}
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-[#173B59] dark:text-[#E6EDF3] font-semibold">
              {t('تکالیف، چک‌پوینت‌ها و آزمون پایان‌ترم', 'Assignments & Exam Prep')}
            </span>
          </div>
        }
        title={t('برنامه درسی، بانک تمرین‌ها و آمادگی امتحان پایان‌ترم', 'Course Schedule, Practice Index & Final Exam Prep')}
        description={t(
          'پیاده‌سازی کامل و بومی — با کلیک روی هر آیتم مستقیم وارد شبیه‌ساز یا حل تمرین تعاملی شوید.',
          '100% native interactive study planner — click any row to launch the native module lab or Try-One solver.'
        )}
      >
        <UniversityTabBar
          tabs={tabs.map((tb) => ({
            id: tb.id,
            icon: tb.icon,
            label: langMode === 'bi' ? `${tb.fa} · ${tb.en}` : langMode === 'fa' ? tb.fa : tb.en,
          }))}
          activeId={activeTab}
          onChange={onChangeTab}
          ariaLabel={uiLang === 'fa' ? 'بخش‌های تمرین و ارزیابی' : 'Assignments and exam sections'}
          isRtl={langMode !== 'en'}
          idPrefix="assign-tab"
        />
      </UniversityPageHeader>

      {/* TAB 1: SEMESTER CALENDAR */}
      {activeTab === 'calendar' && (
        <div className="space-y-3">
          {SEMESTER_WEEKS.map((wk) => {
            const ch = chapters.find((c) => c.id === wk.chId);
            if (!ch) return null;
            return (
              <div
                key={wk.week}
                className="uni-panel p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="uni-kicker font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                    {uiLang === 'fa' ? `هفته ${wk.week} · ${FA_CHAPTERS[wk.chId]}` : `Week ${wk.week} · ${ch.title}`}
                  </div>
                  <h2 className="uni-h3">
                    {langMode === 'bi' ? `${wk.topicFa} · ${wk.topicEn}` : langMode === 'fa' ? wk.topicFa : wk.topicEn}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {wk.moduleIndices.map((mIdx) => {
                    const m = ch.movies[mIdx];
                    if (!m) return null;
                    const key = getModKey(ch.id, m.file, mIdx);
                    const done = completedIds.includes(key);
                    return (
                      <button
 key={`${wk.week}-${mIdx}`}
 type="button"
 onClick={() => onOpenModule(ch.id, m, mIdx)}
 className={`ios-tab-press min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors cursor-pointer ${
 done
 ? 'border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
 : 'border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-[#E6EDF3] hover:border-[#007AFF]/65'
 }`}
 >
                        {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Play className="w-3 h-3 text-[#007AFF]" />}
                        <span className="truncate max-w-[180px]">{getModTitle(ch.id, m, mIdx)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: EXERCISES & TRY-ONE MATRIX */}
      {activeTab === 'exercises' && (
        <div className="space-y-4">
          <div className="uni-panel p-4 flex flex-col sm:flex-row flex-wrap sm:items-center justify-between gap-3">
            <select
              value={exFilterCh}
              onChange={(e) => setExFilterCh(e.target.value)}
              className="uni-select sm:w-auto font-semibold cursor-pointer"
            >
              <option value="all">{uiLang === 'fa' ? 'همه فصل‌ها (۱ تا ۱۶)' : 'All 16 Chapters'}</option>
              {chapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {uiLang === 'fa' ? `${FA_CHAPTERS[ch.id] || ch.title}` : ch.title}
                </option>
              ))}
            </select>

            <div className="relative flex-1 min-w-[200px] sm:max-w-sm">
              <Search className="w-4 h-4 text-[#647783] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="text"
                value={exQuery}
                onChange={(e) => setExQuery(e.target.value)}
                placeholder={t('جستجو در عنوان تمرین...', 'Filter exercise title...')}
                className="uni-input !ps-9"
              />
            </div>

            <div className="text-xs font-mono-tabular font-semibold text-[#647783] dark:text-[#94A8B6]">
              {tryOneModules.length} {uiLang === 'fa' ? 'تمرین' : 'exercises'}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {tryOneModules.map((item) => {
              const done = completedIds.includes(item.key);
              const catText = langMode === 'en' ? item.movie.category : translateCategory(item.movie.category);
              return (
                <button
 key={item.key}
 type="button"
 onClick={() => onOpenModule(item.chId, item.movie, item.idx, 3)}
 className="ios-tab-press text-start uni-panel hover:border-[#007AFF]/65 p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors"
 >
                  <div className="min-w-0 space-y-1">
                    <div className="uni-kicker">
                      {langMode === 'en' ? item.chTitleEn : item.chTitleFa} · {catText}
                    </div>
                    <div className="text-sm font-bold text-[#173B59] dark:text-white truncate">
                      {getModTitle(item.chId, item.movie, item.idx)}
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-2">
                    {done && <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                    <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#007AFF] text-white">
                      {uiLang === 'fa' ? 'حل تعاملی' : 'Solve'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: CHECKPOINTS & GAMES HUB */}
      {activeTab === 'checkpoints' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {checkpointModules.map((item) => {
            const done = completedIds.includes(item.key);
            return (
              <button
 key={item.key}
 type="button"
 onClick={() => onOpenModule(item.chId, item.movie, item.idx, 3)}
 className="ios-tab-press text-start uni-panel hover:border-[#007AFF]/65 p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer transition-colors"
 >
                <div className="min-w-0 space-y-1">
                  <div className="uni-kicker font-semibold text-[#173B59] dark:text-[#64B5FF]">
                    {item.isGame ? (uiLang === 'fa' ? 'بازی آموزشی' : 'Engineering Game') : uiLang === 'fa' ? 'چک‌پوینت مفهومی' : 'Concept Checkpoint'} ·{' '}
                    {langMode === 'en' ? item.chTitleEn : item.chTitleFa}
                  </div>
                  <div className="text-sm font-bold text-[#173B59] dark:text-white truncate">
                    {getModTitle(item.chId, item.movie, item.idx)}
                  </div>
                </div>
                <div className="shrink-0 flex items-center gap-2">
                  {done && <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                  <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#173B59] text-white dark:bg-[#1B466A]">
                    {uiLang === 'fa' ? 'شروع' : 'Start'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* TAB 4: GRADED & TIERED EXAM CENTER */}
      {activeTab === 'finalexam' && (
        <div className="space-y-5">
          {/* Controls & Configuration Card */}
          <div className="uni-panel p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#E5F2FF] dark:bg-[#3291FF]/15 text-[#0066D6] dark:text-[#64B5FF] flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    {t('آزمون‌های درجه‌بندی‌شده مقاومت مصالح (چندگزینه‌ای و محاسباتی)', 'Graded & Tiered Mechanics Exams (MCQ + Numeric)')}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t(
                      'فصل و سطح سختی (سطح ۱ پایه، سطح ۲ محاسباتی، سطح ۳ پیشرفته) را انتخاب کنید و کارنامه با نمره از ۲۰ دریافت نمایید.',
                      'Select scope and difficulty tier (Levels 1–3), solve MCQ & numeric problems, and earn a graded report card.'
                    )}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto max-w-full">
                <div className="h-10 px-3 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] flex items-center gap-1.5 font-mono-tabular text-xs font-bold text-slate-700 dark:text-slate-200 shrink-0">
                  <Clock className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                  <span>{formatTimer(elapsedSec)}</span>
                </div>

                <UniversityGlassButton
                  size="md"
                  material="clear"
                  tint={0.35}
                  onClick={() => handleResetExam()}
                  className="shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#173B59] dark:text-[#64B5FF]" />
                  <span>{uiLang === 'fa' ? 'تست جدید' : 'New Test'}</span>
                </UniversityGlassButton>

                {!examSubmitted && activeExamQuestions.length > 0 && (
                  <UniversityGlassButton
                    size="md"
                    material="tinted"
                    onClick={handleGradeExam}
                    className="bg-[#173B59] hover:bg-[#1F4E75] text-white font-bold max-w-full"
                  >
                    {uiLang === 'fa' ? 'ثبت و صدور کارنامه' : 'Grade & Report Card'}
                  </UniversityGlassButton>
                )}
              </div>
            </div>

            {/* Scope + Difficulty Tier Selectors */}
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 max-w-full min-w-0">
                <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <select
                  value={examScope}
                  onChange={(e) => {
                    setExamScope(e.target.value);
                    setMcqAnswers({});
                    setNumInputs({});
                    setExamSubmitted(false);
                    setElapsedSec(0);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] text-slate-900 dark:text-white max-w-full min-w-0"
                >
                  <option value="all">{uiLang === 'fa' ? 'آزمون جامع کل کتاب (فصول ۱ تا ۱۶)' : 'Comprehensive Exam (Ch 1–16)'}</option>
                  {chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {uiLang === 'fa' ? FA_CHAPTERS[ch.id] || ch.title : ch.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto no-scrollbar max-w-full rounded-full">
                <UniversityGlassTabs<'all' | '1' | '2' | '3'>
                  aria-label={uiLang === 'fa' ? 'فیلتر سطح سختی آزمون' : 'Filter exam difficulty tier'}
                  size="sm"
                  value={String(examLevel) as 'all' | '1' | '2' | '3'}
                  onValueChange={(val) => {
                    const nextLevel: 'all' | DifficultyLevel =
                      val === 'all' ? 'all' : (Number(val) as DifficultyLevel);
                    setExamLevel(nextLevel);
                    setMcqAnswers({});
                    setNumInputs({});
                    setExamSubmitted(false);
                    setElapsedSec(0);
                  }}
                  options={[
                    { value: 'all', label: uiLang === 'fa' ? 'همه سطوح (۱ تا ۳)' : 'All Tiers (1–3)' },
                    { value: '1', label: uiLang === 'fa' ? 'سطح ۱ · پایه' : 'Level 1 · Basic' },
                    { value: '2', label: uiLang === 'fa' ? 'سطح ۲ · محاسباتی' : 'Level 2 · Standard' },
                    { value: '3', label: uiLang === 'fa' ? 'سطح ۳ · پیشرفته' : 'Level 3 · Advanced' },
                  ]}
                />
              </div>

              <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400 ms-auto">
                {activeExamQuestions.length} {uiLang === 'fa' ? 'سوال فعال' : 'questions'}
              </span>
            </div>
          </div>

          {/* Post-Grading Report Card */}
          {examSubmitted && (
            <div className={`border rounded-2xl p-5 sm:p-6 space-y-4 ${gradeInfo.toneClass}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-bold opacity-85">
                    {uiLang === 'fa' ? 'کارنامه نهایی و درجه‌بندی علمی' : 'Graded Exam Report Card'}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold">
                    {langMode === 'bi' ? `${gradeInfo.titleFa} · ${gradeInfo.titleEn}` : langMode === 'fa' ? gradeInfo.titleFa : gradeInfo.titleEn}
                  </h3>
                  <p className="text-xs sm:text-sm opacity-90">
                    {langMode === 'en' ? gradeInfo.feedbackEn : gradeInfo.feedbackFa}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:gap-4 shrink-0">
                  <div className="text-center px-4 py-2 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-current/20">
                    <div className="text-[10px] font-semibold opacity-75">{uiLang === 'fa' ? 'رتبه' : 'Grade'}</div>
                    <div className="text-2xl font-extrabold font-mono-tabular">{gradeInfo.letter}</div>
                  </div>
                  <div className="text-center px-4 py-2 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-current/20">
                    <div className="text-[10px] font-semibold opacity-75">{uiLang === 'fa' ? 'نمره از ۲۰' : 'Score / 20'}</div>
                    <div className="text-2xl font-extrabold font-mono-tabular" dir="ltr">
                      {gradeInfo.score20}
                    </div>
                  </div>
                  <div className="text-center px-4 py-2 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-current/20">
                    <div className="text-[10px] font-semibold opacity-75">{uiLang === 'fa' ? 'پاسخ صحیح' : 'Correct'}</div>
                    <div className="text-xl font-bold font-mono-tabular" dir="ltr">
                      {examScore}/{activeExamQuestions.length}
                    </div>
                  </div>
                </div>
              </div>

              {/* Breakdown by Difficulty Tier */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                {([1, 2, 3] as DifficultyLevel[]).map((lv) => {
                  const st = tierStats[lv];
                  const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : null;
                  return (
                    <div
                      key={lv}
                      className="rounded-xl bg-white/70 dark:bg-slate-900/50 border border-current/15 px-3.5 py-2.5 flex items-center justify-between text-xs"
                    >
                      <span className="font-semibold">{LEVEL_LABELS[lv][uiLang]}</span>
                      <span className="font-mono-tabular font-bold" dir="ltr">
                        {st.total > 0 ? `${st.correct}/${st.total} (${pct}%)` : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Questions List */}
          {activeExamQuestions.length === 0 ? (
            <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {uiLang === 'fa'
                  ? 'برای این فصل و سطح فیلتر خاص سوالی یافت نشد؛ فیلتر سطح را روی «همه سطوح» قرار دهید.'
                  : 'No questions matched this exact chapter and tier filter. Switch tier to "All Tiers".'}
              </p>
              <UniversityGlassButton
 size="md"
 material="tinted"
 onClick={() => setExamLevel('all')}
 className="bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0284C7] dark:hover:bg-[#0369A1] mx-auto"
 >
                {uiLang === 'fa' ? 'نمایش همه سطوح' : 'Show All Tiers'}
              </UniversityGlassButton>
            </div>
          ) : (
            <div className="space-y-4">
              {activeExamQuestions.map((q, qIdx) => {
                const chosenMcq = mcqAnswers[q.id];
                const rawNum = numInputs[q.id] || '';
                const ok = examSubmitted ? isQuestionCorrect(q) : false;

                return (
                  <div key={q.id} className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                        {uiLang === 'fa' ? `سوال ${qIdx + 1} · ${q.chTitleFa}` : `Question ${qIdx + 1} · ${q.chTitleEn}`}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-semibold">
                        <span
                          className={`px-2 py-0.5 rounded border ${
                            q.level === 3
                              ? 'border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/30'
                              : q.level === 2
                              ? 'border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30'
                              : 'border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30'
                          }`}
                        >
                          {LEVEL_LABELS[q.level][uiLang]}
                        </span>
                        <span className="text-slate-400 font-mono-tabular">
                          {q.kind === 'numeric' ? (uiLang === 'fa' ? 'محاسباتی عددی' : 'Numeric') : uiLang === 'fa' ? 'چهارگزینه‌ای' : 'MCQ'}
                        </span>
                      </div>
                    </div>

                    {langMode !== 'en' && (
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                        <RichMathText text={q.qFa} />
                      </h3>
                    )}
                    {langMode !== 'fa' && (
                      <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed" dir="ltr">
                        <RichMathText text={q.qEn} />
                      </p>
                    )}

                    {/* MCQ Options */}
                    {q.kind === 'mcq' && q.options && (
                      <div className="grid grid-cols-1 gap-2">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = chosenMcq === optIdx;
                          const isAnswer = optIdx === q.answerIdx;
                          return (
                            <button
 key={optIdx}
 type="button"
 disabled={examSubmitted}
 onClick={() => setMcqAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
 className={`text-start p-3 rounded-xl border text-xs sm:text-sm flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default transition-colors ${
 examSubmitted && isAnswer
 ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 font-semibold'
 : examSubmitted && isSelected && !isAnswer
 ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30'
 : isSelected
 ? 'border-teal-700 bg-teal-50 dark:bg-teal-950/30 font-semibold'
 : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] hover:border-teal-600'
 }`}
 >
                              <span>
                                <RichMathText
                                  text={langMode === 'bi' ? `${opt.fa} · ${opt.en}` : langMode === 'fa' ? opt.fa : opt.en}
                                />
                              </span>
                              {examSubmitted && isAnswer && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                              {examSubmitted && isSelected && !isAnswer && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Numeric Input */}
                    {q.kind === 'numeric' && (
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <input
                          type="number"
                          step="any"
                          dir="ltr"
                          disabled={examSubmitted}
                          value={rawNum}
                          onChange={(e) => setNumInputs((prev) => ({ ...prev, [q.id]: e.target.value }))}
                          placeholder={uiLang === 'fa' ? 'پاسخ عددی...' : 'Enter value...'}
                          className={`w-48 px-3.5 py-2 rounded-xl border font-mono-tabular text-sm bg-slate-50 dark:bg-[#0B1722] focus:outline-none ${
                            examSubmitted
                              ? ok
                                ? 'border-emerald-500 text-emerald-700 dark:text-emerald-300'
                                : 'border-rose-500 text-rose-700 dark:text-rose-300'
                              : 'border-slate-200 dark:border-slate-700 focus:border-teal-600'
                          }`}
                        />
                        {q.unit && (
                          <span dir="ltr" className="font-mono-tabular text-xs font-bold text-slate-600 dark:text-slate-300">
                            {q.unit}
                          </span>
                        )}
                        {examSubmitted && (
                          <div className="flex items-center gap-1.5 text-xs font-mono-tabular font-bold">
                            {ok ? (
                              <span className="text-emerald-600 flex items-center gap-1">
                                <CheckCircle2 className="w-4 h-4" /> {uiLang === 'fa' ? 'صحیح' : 'Correct'}
                              </span>
                            ) : (
                              <span className="text-rose-600 flex items-center gap-1" dir="ltr">
                                <XCircle className="w-4 h-4" /> Ans: {q.correctValue} {q.unit}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Solution Explanation & Formula after grading */}
                    {examSubmitted && (
                      <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-2.5">
                        {q.formulaTex && (
                          <div dir="ltr" className="text-teal-800 dark:text-teal-300 formula-scroll-box py-1">
                            <TextbookMath expr={q.formulaTex} displayMode size="sm" />
                          </div>
                        )}
                        <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1 leading-relaxed">
                          {langMode !== 'en' && (
                            <p>
                              <RichMathText text={q.explainFa} />
                            </p>
                          )}
                          {langMode !== 'fa' && (
                            <p dir="ltr">
                              <RichMathText text={q.explainEn} />
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Saved Exam History */}
          {examHistory.length > 0 && (
            <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {t('سابقه آزمون‌های ثبت‌شده اخیر', 'Recent Exam History')}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {examHistory.map((h) => (
                  <div
                    key={h.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] px-3.5 py-2.5 flex items-center justify-between text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-slate-800 dark:text-slate-100 truncate">{h.scope}</div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {h.level} · {h.dateStr}
                      </div>
                    </div>
                    <div className="text-end shrink-0 font-mono-tabular">
                      <div className="font-extrabold text-teal-700 dark:text-teal-400">{h.letter}</div>
                      <div className="text-[11px] text-slate-500" dir="ltr">
                        {h.score20}/20 ({h.correct}/{h.total})
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: 34 ENGINEER4FREE SOLVED PROBLEMS BANK */}
      {activeTab === 'solved' && (
        <SolvedProblemsBank
          langMode={langMode}
          theme={theme}
          onOpenChapter={onOpenChapter}
        />
      )}
    </div>
  );
};
