import './faculty-campus.css';
import React from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Box, ChevronDown, FlaskConical, GraduationCap, Home, List, Menu, Play } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { FACULTY_CURRICULUM_GRAPH, getNextFaculties } from '../../data/curriculum_graph';
import { UNIVERSITY_FACULTIES, getFacultyById, type UniversityFaculty } from '../../data/university_faculties';
import type { FacultyCurriculumNode } from '../../lib/learning/study_progress';
import { getFacultyStudyStep } from '../../lib/faculty/faculty_study_step';
import { FacultyEmblemBadge } from './FacultyEmblem';
import { RichMathText } from '../lesson/TextbookMath';
import { ReaderModeToggleButton } from '../reader/ReaderModeToggleButton';
import { SoilLabLauncher } from '../soil-lab/SoilLabLauncher';

const shortcuts = [
  { id: 'faculty-textbook-section', icon: BookOpen, fa: 'درسنامهٔ پایه', en: 'Textbook' },
  { id: 'faculty-syllabus-section', icon: List, fa: 'سرفصل‌ها', en: 'Syllabus' },
  { id: 'faculty-tools-section', icon: FlaskConical, fa: 'آزمایشگاه‌ها', en: 'Labs & tools' },
] as const;

const actions = {
  start: { fa: 'شروع درس اول', en: 'Start lesson 1' },
  resume: { fa: 'ادامهٔ مطالعه', en: 'Resume lesson' },
  next: { fa: 'درس بعدی', en: 'Next lesson' },
  review: { fa: 'مرور از ابتدا', en: 'Review from start' },
};

interface Props {
  faculty: UniversityFaculty;
  langMode: LangMode;
  nodes: FacultyCurriculumNode[];
  completed: string[];
  lastLessonId?: string;
  loading: boolean;
  onSelectFaculty: (id: string | null, lessonId?: string | null) => void;
  onStudy: (node: FacultyCurriculumNode) => void;
  onJump: (id: string) => void;
  onOutline: () => void;
  onSteelLab: () => void;
  onOpenHome?: () => void;
  onOpenCivilIntro?: () => void;
}

export function FacultyOverviewHeader({
  faculty, langMode, nodes, completed, lastLessonId, loading, onSelectFaculty,
  onStudy, onJump, onOutline, onSteelLab, onOpenHome, onOpenCivilIntro,
}: Props) {
  const fa = langMode !== 'en';
  const lang = fa ? 'fa' : 'en';
  const number = new Intl.NumberFormat(fa ? 'fa-IR' : 'en').format;
  const Arrow = fa ? ArrowLeft : ArrowRight;
  const graph = FACULTY_CURRICULUM_GRAPH[faculty.id];
  const idx = UNIVERSITY_FACULTIES.indexOf(faculty);
  const step = getFacultyStudyStep(nodes, completed, lastLessonId);
  const paths = [
    { label: fa ? 'پیش‌نیازها' : 'Prerequisites', ids: graph.prerequisiteFaculties },
    { label: fa ? 'مسیرهای بعدی' : 'Next faculties', ids: getNextFaculties(faculty.id) },
  ];

  const studyAction = step ? (
        <div className="faculty-next rounded-[20px] bg-[#007aff]/7 dark:bg-[#3291ff]/12 border border-[#007aff]/15 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-[#365672] dark:text-[#b9d8f2]">
              {fa ? `${number(step.completed)} از ${number(step.total)} درس تکمیل شده`
                : `${step.completed} of ${step.total} lessons completed`}
            </p>
            <div className="school-track my-1.5 lg:my-2 rounded-full bg-[#173b59]/10 dark:bg-white/15 h-1.5 overflow-hidden" aria-hidden="true">
              <div className="bg-[#007aff] dark:bg-[#64b5ff] h-full rounded-full" style={{ width: `${step.completed / step.total * 100}%` }} />
            </div>
            <div className="font-bold text-sm leading-6 [overflow-wrap:anywhere]" data-new-study={step.action === 'start'}>
              <RichMathText text={fa ? step.target.titleFa : step.target.titleEn} />
            </div>
          </div>
          <button type="button" onClick={() => onStudy(step.target)}
            className="lg-btn-tinted shrink-0 rounded-full bg-[#0065cf] hover:bg-[#0054b5] text-white text-sm font-bold min-h-11 px-4 inline-flex gap-2 items-center justify-center cursor-pointer">
            <Play size={16} aria-hidden="true" />
            {faculty.id === 'fac11' && step.action === 'start'
              ? (fa ? 'شروع با پل' : 'Start with bridges')
              : actions[step.action][lang]}
          </button>
        </div>
      ) : loading && <p role="status">{fa ? 'در حال آماده‌سازی درس‌ها…' : 'Loading lessons…'}</p>;

  return (
    <section data-school={faculty.id} className="faculty-intro lg-card rounded-[26px] p-3 sm:p-5 space-y-3 lg:space-y-4 text-[#102b42] dark:text-[#eff7ff]">
      <div className="flex items-center justify-between gap-2 flex-wrap border-b uni-divider pb-3">
        <nav aria-label={fa ? 'مسیر دانشکده' : 'Faculty navigation'} className="flex gap-2 items-center text-xs font-semibold">
          {onOpenHome && (
            <button type="button" onClick={onOpenHome} aria-label={fa ? 'خانه' : 'Home'}
              className="lg-btn-clear size-10 rounded-full hidden lg:grid place-items-center cursor-pointer">
              <Home size={17} aria-hidden="true" />
            </button>
          )}
          <button type="button" onClick={() => onSelectFaculty(null)}
            className="min-h-11 cursor-pointer hover:underline text-[#005abb] dark:text-[#90cdff]">
            {fa ? 'دانشکده‌ها' : 'Faculties'}
          </button>
        </nav>
        <div className="flex items-center gap-2">
          <button type="button" onClick={onOutline}
            className="lg:hidden lg-btn-clear min-h-11 rounded-full px-3 inline-flex items-center gap-1.5 cursor-pointer text-xs font-semibold">
            <Menu size={16} aria-hidden="true" />{fa ? 'فهرست دروس' : 'Outline'}
          </button>
          <ReaderModeToggleButton compact className="min-h-11! min-w-11!" doc={{
            id: `faculty:${faculty.id}`,
            titleFa: `دانشکده ${faculty.num}: ${faculty.titleFa}`,
            titleEn: `Faculty ${faculty.num}: ${faculty.titleEn}`,
            langMode,
          }} />
        </div>
      </div>

      <div className="faculty-banner school-banner flex flex-wrap gap-2 lg:gap-3 items-center">
        <div className="flex gap-3 items-center min-w-0 flex-auto sm:flex-1">
          <FacultyEmblemBadge facultyId={faculty.id} size="md" className="school-seal" interactive={false} />
          <div className="min-w-0">
            <p className="school-term text-xs leading-5 text-[#476177] dark:text-[#b4ccdf]">
              <bdi dir="ltr" className="font-bold text-[#0056b8] dark:text-[#8dcaff]">{faculty.code}</bdi>
              {' · '}{fa ? graph.recommendedTermFa : graph.recommendedTermEn}
            </p>
            <h1 className="uni-h1 mt-1">{fa ? faculty.titleFa : faculty.titleEn}</h1>
            {langMode === 'bi' && <p dir="ltr" className="text-right text-sm text-[#476177] dark:text-[#b4ccdf]">{faculty.titleEn}</p>}
          </div>
        </div>
        {faculty.id === 'fac03' && (
          <SoilLabLauncher uiLang={lang} onOpenLesson={id => onSelectFaculty(faculty.id, id)} />
        )}
        {faculty.id === 'fac06' && (
          <button type="button" onClick={onSteelLab}
            className="lg-btn-tinted rounded-full bg-[#0065cf] text-white text-sm font-bold min-h-11 px-4 inline-flex gap-2 items-center cursor-pointer">
            <Box size={17} aria-hidden="true" />{fa ? 'آزمایشگاه سه‌بعدی اتصالات' : '3D connections lab'}
          </button>
        )}
      </div>

      {faculty.id !== 'fac07' && studyAction}

      <nav aria-label={fa ? 'دسترسی سریع دانشکده' : 'Faculty shortcuts'} className="hidden lg:grid grid-cols-3 gap-2">
        {shortcuts.map(({ icon: Icon, id, ...label }) => (
          <button key={id} type="button" onClick={() => onJump(id)} aria-controls={id}
            className="lg-btn-clear min-h-12 rounded-2xl flex flex-col sm:flex-row gap-1 sm:gap-2 justify-center items-center p-2 text-xs sm:text-sm font-semibold cursor-pointer">
            <Icon size={18} className="text-[#0065cf] dark:text-[#8dcaff]" aria-hidden="true" />
            {label[lang]}
          </button>
        ))}
      </nav>

      <details className="group border-t uni-divider pt-2 text-sm">
        <summary className="flex items-center justify-between gap-2 cursor-pointer min-h-11 list-none font-semibold text-[#395b78] dark:text-[#bdd7ec] [&::-webkit-details-marker]:hidden">
          {faculty.id === 'fac07' && step
            ? (fa ? `معرفی دانشکده · ${number(step.completed)} از ${number(step.total)} درس` : `About · ${step.completed} of ${step.total} lessons`)
            : (fa ? 'معرفی و مسیر یادگیری' : 'About this faculty & learning path')}
          <ChevronDown size={17} aria-hidden="true" className="shrink-0 group-open:rotate-180" />
        </summary>
        <div className="pt-1 space-y-3">
          {faculty.id === 'fac07' && studyAction}
          <p className="leading-7">{fa ? faculty.summaryFa : faculty.summaryEn}</p>
          {paths.map(path => path.ids.length > 0 && (
            <div key={path.label} className="flex flex-wrap items-center gap-2">
              <strong className="text-xs">{path.label}</strong>
              {path.ids.map(id => {
                const linked = getFacultyById(id);
                return (
                  <button type="button" key={id} onClick={() => onSelectFaculty(id)}
                    className="bg-[#007aff]/10 hover:bg-[#007aff]/15 rounded-2xl min-h-11 px-3 py-1 text-xs text-[#0056b8] dark:text-[#8dcaff] cursor-pointer">
                    {fa ? linked.titleFa : linked.titleEn}
                  </button>
                );
              })}
            </div>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
            {onOpenCivilIntro && (
              <button type="button" onClick={onOpenCivilIntro} className="flex items-center gap-2 cursor-pointer min-h-11">
                <GraduationCap size={17} aria-hidden="true" />{fa ? 'شروع از صفر' : 'Start from zero'}
              </button>
            )}
            <div className="flex gap-3">
              {idx > 0 && <button type="button" onClick={() => onSelectFaculty(UNIVERSITY_FACULTIES[idx - 1].id)}
                className="flex gap-1 items-center min-h-11 cursor-pointer">
                <Arrow size={15} className="rotate-180" aria-hidden="true" />{fa ? 'دانشکدهٔ قبلی' : 'Previous faculty'}
              </button>}
              {idx < UNIVERSITY_FACULTIES.length - 1 && <button type="button" onClick={() => onSelectFaculty(UNIVERSITY_FACULTIES[idx + 1].id)}
                className="flex gap-1 items-center min-h-11 cursor-pointer">
                {fa ? 'دانشکدهٔ بعدی' : 'Next faculty'}<Arrow size={15} aria-hidden="true" />
              </button>}
            </div>
          </div>
        </div>
      </details>
    </section>
  );
}
