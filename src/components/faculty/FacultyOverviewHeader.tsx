import './faculty-campus.css';
import { FacultyScene } from './FacultyScene';
import React from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Box, ChevronDown, ChevronLeft, ChevronRight, FlaskConical, GraduationCap, Home, List, Menu, Play } from 'lucide-react';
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
  mechanics?: (studyAction: React.ReactNode) => React.ReactNode;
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
  mechanics, faculty, langMode, nodes, completed, lastLessonId, loading, onSelectFaculty,
  onStudy, onJump, onOutline, onSteelLab, onOpenHome, onOpenCivilIntro,
}: Props) {
  const fa = langMode !== 'en';
  const lang = fa ? 'fa' : 'en';
  const number = new Intl.NumberFormat(fa ? 'fa-IR' : 'en').format;
  const Arrow = fa ? ArrowLeft : ArrowRight;
  const BreadcrumbChevron = fa ? ChevronLeft : ChevronRight;
  const graph = FACULTY_CURRICULUM_GRAPH[faculty.id];
  const idx = UNIVERSITY_FACULTIES.indexOf(faculty);
  const step = getFacultyStudyStep(nodes, completed, lastLessonId);
  const paths = [
    { label: fa ? 'پیش‌نیازها' : 'Prerequisites', ids: graph.prerequisiteFaculties },
    { label: fa ? 'مسیرهای بعدی' : 'Next faculties', ids: getNextFaculties(faculty.id) },
  ];

  const primaryCtaLabel = step
    ? faculty.id === 'fac11' && step.action === 'start'
      ? (fa ? 'شروع با پل' : 'Start with bridges')
      : actions[step.action][lang]
    : '';

  const studyAction = step ? (
    <div
      data-reader-chrome="hide"
      className="faculty-next rounded-[20px] bg-[#007aff]/7 dark:bg-[#3291ff]/12 border border-[#007aff]/15 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5"
    >
      <div className="flex-1 min-w-0">
        <p className="faculty-progress-label text-xs sm:text-sm text-[#365672] dark:text-[#b9d8f2]">
          {fa
            ? `${number(step.completed)} از ${number(step.total)} درس تکمیل شده`
            : `${step.completed} of ${step.total} lessons completed`}
        </p>
        <div
          className="school-track my-2 rounded-full bg-[#173b59]/10 dark:bg-white/15 h-1.5 overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="bg-[#007aff] dark:bg-[#64b5ff] h-full rounded-full"
            style={{ width: `${step.total > 0 ? (step.completed / step.total) * 100 : 0}%` }}
          />
        </div>
        <div
          className="faculty-next-title uni-heading font-bold text-sm leading-6 [overflow-wrap:anywhere]"
          data-new-study={step.action === 'start'}
        >
          <RichMathText text={fa ? step.target.titleFa : step.target.titleEn} />
        </div>
      </div>
      <button
        type="button"
        onClick={() => onStudy(step.target)}
        className="faculty-hero-cta lg-btn-tinted shrink-0 rounded-full bg-[#0065cf] hover:bg-[#0054b5] text-white text-[15px] font-extrabold min-h-[46px] px-5 inline-flex gap-2 items-center justify-center transition-colors cursor-pointer"
      >
        <Play size={16} aria-hidden="true" />
        <span>{primaryCtaLabel}</span>
      </button>
    </div>
  ) : loading ? (
    <p role="status" className="text-sm opacity-80">
      {fa ? 'در حال آماده‌سازی درس‌ها…' : 'Loading lessons…'}
    </p>
  ) : null;

  return (
    <section
      data-school={faculty.id}
      className="faculty-intro lg-card rounded-[26px] p-3 sm:p-5 space-y-3.5 lg:space-y-4 text-[#102b42] dark:text-[#eff7ff]"
    >
      {/* Clean single-row editorial top bar (mirrors CivilIntroView's .day-top) */}
      <div
        data-reader-chrome="hide"
        className="faculty-topbar flex items-center justify-between gap-2 lg:border-b lg:uni-divider lg:pb-3"
      >
        <nav
          aria-label={fa ? 'مسیر دانشکده' : 'Faculty navigation'}
          className="flex gap-1.5 items-center text-[14px] font-semibold min-w-0"
        >
          {onOpenHome && (
            <button
              type="button"
              onClick={onOpenHome}
              aria-label={fa ? 'خانه' : 'Home'}
              className="lg-btn-clear size-10 rounded-full hidden lg:grid place-items-center cursor-pointer shrink-0"
            >
              <Home size={17} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onSelectFaculty(null)}
            className="min-h-[44px] inline-flex items-center gap-1 cursor-pointer hover:underline text-[#365672] dark:text-[#b4ccdf] shrink-0"
          >
            <span>{fa ? 'دانشکده‌ها' : 'Faculties'}</span>
          </button>
          <BreadcrumbChevron size={15} aria-hidden="true" className="lg:hidden text-[#647783] shrink-0" />
          <span className="lg:hidden truncate text-[#0f273b] dark:text-white font-bold">
            <bdi dir="ltr">{faculty.code}</bdi>
          </span>
        </nav>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOutline}
            aria-label={fa ? 'فهرست دروس' : 'Course outline'}
            className="lg:hidden size-11 rounded-full grid place-items-center bg-[#173b59]/[0.06] dark:bg-white/[0.08] text-[#173b59] dark:text-[#d8ecff] transition-colors cursor-pointer"
          >
            <Menu size={19} aria-hidden="true" />
          </button>
          <ReaderModeToggleButton
            compact
            className="min-h-11! min-w-11!"
            doc={{
              id: `faculty:${faculty.id}`,
              titleFa: `دانشکده ${faculty.num}: ${faculty.titleFa}`,
              titleEn: `Faculty ${faculty.num}: ${faculty.titleEn}`,
              langMode,
            }}
          />
        </div>
      </div>

      {mechanics ? mechanics(studyAction) : (<>
      {/* Editorial Faculty Hero: rich deep-navy story card on mobile, classic tinted campus banner on desktop */}
      <div className="faculty-banner school-banner">
        <div className="faculty-banner-head flex gap-3.5 items-start sm:items-center min-w-0">
          <FacultyEmblemBadge
            facultyId={faculty.id}
            size="md"
            className="school-seal shrink-0"
            interactive={false}
          />
          <div className="min-w-0 flex-1">
            <p className="school-term">
              <bdi dir="ltr" className="font-bold">{faculty.code}</bdi>
              {' · '}
              {fa ? graph.recommendedTermFa : graph.recommendedTermEn}
            </p>
            <h1 className="uni-h1 mt-1.5">{fa ? faculty.titleFa : faculty.titleEn}</h1>
            {langMode === 'bi' && (
              <p dir="ltr" className="faculty-title-bi text-right text-sm mt-0.5">
                {faculty.titleEn}
              </p>
            )}
          </div>
        </div>

        <FacultyScene key={faculty.id} id={faculty.id} fa={fa} />

        {/* Concise welcoming lead visible directly inside the mobile editorial hero */}
        <p className="faculty-hero-lead lg:hidden line-clamp-2">
          {fa ? faculty.summaryFa : faculty.summaryEn}
        </p>

        {/* Primary study action sits cleanly inside the mobile hero (and right below banner on desktop) */}
        {faculty.id !== 'fac07' && (
          <div className="lg:hidden w-full pt-1">{studyAction}</div>
        )}

        {(faculty.id === 'fac03' || faculty.id === 'fac06') && (
          <div
            data-reader-chrome="hide"
            className="faculty-hero-special flex flex-wrap gap-2 w-full lg:w-auto"
          >
            {faculty.id === 'fac03' && (
              <SoilLabLauncher uiLang={lang} onOpenLesson={id => onSelectFaculty(faculty.id, id)} />
            )}
            {faculty.id === 'fac06' && (
              <button
                type="button"
                onClick={onSteelLab}
                className="lg-btn-tinted rounded-full bg-[#0065cf] text-white text-[14.5px] font-bold min-h-11 px-4 inline-flex gap-2 items-center justify-center w-full lg:w-auto cursor-pointer"
              >
                <Box size={17} aria-hidden="true" />
                {fa ? 'آزمایشگاه سه‌بعدی اتصالات' : '3D connections lab'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Desktop study action row */}
      {faculty.id !== 'fac07' && (
        <div className="hidden lg:block">{studyAction}</div>
      )}

      </>)}

      <nav
        data-reader-chrome="hide"
        aria-label={fa ? 'دسترسی سریع دانشکده' : 'Faculty shortcuts'}
        className="hidden lg:grid grid-cols-3 gap-2"
      >
        {shortcuts.map(({ icon: Icon, id, ...label }) => (
          <button
            key={id}
            type="button"
            onClick={() => onJump(id)}
            aria-controls={id}
            className="lg-btn-clear min-h-12 rounded-2xl flex flex-col sm:flex-row gap-1 sm:gap-2 justify-center items-center p-2 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Icon size={18} className="text-[#0065cf] dark:text-[#8dcaff]" aria-hidden="true" />
            {label[lang]}
          </button>
        ))}
      </nav>

      <details data-reader-chrome="hide" className="faculty-about-details group border-t uni-divider pt-2 text-sm">
        <summary className="flex items-center justify-between gap-2 cursor-pointer min-h-[46px] list-none font-semibold text-[#2d4c66] dark:text-[#c7dff4] [&::-webkit-details-marker]:hidden">
          <span>
            {faculty.id === 'fac07' && step
              ? (fa
                  ? `معرفی دانشکده · ${number(step.completed)} از ${number(step.total)} درس`
                  : `About · ${step.completed} of ${step.total} lessons`)
              : (fa ? 'پیش‌نیازها و مسیر دانشکده' : 'Prerequisites & faculty path')}
          </span>
          <ChevronDown size={18} aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180" />
        </summary>
        <div className="pt-2 pb-1 space-y-4">
          {faculty.id === 'fac07' && studyAction}
          <p className="leading-[1.95] text-[15.5px]">{fa ? faculty.summaryFa : faculty.summaryEn}</p>
          {paths.map(path => path.ids.length > 0 && (
            <div key={path.label} className="space-y-2">
              <strong className="block text-[13.5px] text-[#476177] dark:text-[#b4ccdf]">{path.label}</strong>
              <div className="flex flex-wrap gap-2">
                {path.ids.map(id => {
                  const linked = getFacultyById(id);
                  return (
                    <button
                      type="button"
                      key={id}
                      onClick={() => onSelectFaculty(id)}
                      className="bg-[#007aff]/10 hover:bg-[#007aff]/15 rounded-xl min-h-[44px] px-3.5 py-2 text-[14px] font-semibold text-[#0056b8] dark:text-[#8dcaff] transition-colors cursor-pointer"
                    >
                      {fa ? linked.titleFa : linked.titleEn}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t uni-divider text-[14px] font-semibold">
            {onOpenCivilIntro && (
              <button
                type="button"
                onClick={onOpenCivilIntro}
                className="flex items-center gap-2 text-[#0056b8] dark:text-[#8dcaff] cursor-pointer min-h-[44px]"
              >
                <GraduationCap size={18} aria-hidden="true" />
                {fa ? 'شروع از صفر' : 'Start from zero'}
              </button>
            )}
            <div className="flex gap-4">
              {idx > 0 && (
                <button
                  type="button"
                  onClick={() => onSelectFaculty(UNIVERSITY_FACULTIES[idx - 1].id)}
                  className="flex gap-1 items-center min-h-[44px] cursor-pointer"
                >
                  <Arrow size={15} className="rotate-180" aria-hidden="true" />
                  {fa ? 'دانشکدهٔ قبلی' : 'Previous'}
                </button>
              )}
              {idx < UNIVERSITY_FACULTIES.length - 1 && (
                <button
                  type="button"
                  onClick={() => onSelectFaculty(UNIVERSITY_FACULTIES[idx + 1].id)}
                  className="flex gap-1 items-center min-h-[44px] cursor-pointer"
                >
                  {fa ? 'دانشکدهٔ بعدی' : 'Next'}
                  <Arrow size={15} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </details>
    </section>
  );
}
