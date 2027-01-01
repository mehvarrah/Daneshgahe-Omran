import { AsphaltLabLauncher } from '../asphalt-lab/AsphaltLabLauncher';
import { StrengthLabLauncher } from '../strength-lab/StrengthLabLauncher';
import './faculty-campus.css';
import { FacultyScene } from './FacultyScene';
import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  GraduationCap,
  Home,
  List,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { FACULTY_CURRICULUM_GRAPH, getNextFaculties } from '../../data/curriculum_graph';
import {
  UNIVERSITY_FACULTIES,
  getFacultyById,
  type UniversityFaculty,
} from '../../data/university_faculties';
import type { FacultyCurriculumNode } from '../../lib/learning/study_progress';
import { getFacultyStudyStep } from '../../lib/faculty/faculty_study_step';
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
  mechanics?: React.ReactNode;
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
  mechanics,
  faculty,
  langMode,
  nodes,
  completed,
  lastLessonId,
  loading,
  onSelectFaculty,
  onStudy,
  onJump,
  onOutline,
  onSteelLab,
  onOpenHome,
  onOpenCivilIntro,
}: Props) {
  const fa = langMode !== 'en';
  const lang = fa ? 'fa' : 'en';
  const number = new Intl.NumberFormat(fa ? 'fa-IR' : 'en').format;
  const Arrow = fa ? ArrowLeft : ArrowRight;
  const BreadcrumbChevron = fa ? ChevronRight : ChevronLeft;
  const graph = FACULTY_CURRICULUM_GRAPH[faculty.id];
  const idx = UNIVERSITY_FACULTIES.indexOf(faculty);
  const step = getFacultyStudyStep(nodes, completed, lastLessonId);
  const paths = [
    { label: fa ? 'پیش‌نیازها' : 'Prerequisites', ids: graph.prerequisiteFaculties },
    { label: fa ? 'مسیرهای بعدی' : 'Next faculties', ids: getNextFaculties(faculty.id) },
  ];

  const primaryCtaLabel = step
    ? faculty.id === 'fac11' && step.action === 'start'
      ? fa
        ? 'شروع با پل'
        : 'Start with bridges'
      : actions[step.action][lang]
    : '';

  const percent = step && step.total ? Math.round((step.completed * 100) / step.total) : 0;
  const [labOpen, setLabOpen] = React.useState(false);

  return (
    <section data-school={faculty.id} className="faculty-intro">
      <div className="fac-entry-cover">
        <div data-reader-chrome="hide" className="fac-entry-bar">
          <nav aria-label={fa ? 'مسیر دانشکده' : 'Faculty navigation'}>
            {onOpenHome && (
              <button
                className="fac-entry-home"
                type="button"
                onClick={onOpenHome}
                aria-label={fa ? 'خانه' : 'Home'}
              >
                <Home size={18} aria-hidden="true" />
              </button>
            )}
            <button className="fac-entry-back" type="button" onClick={() => onSelectFaculty(null)}>
              <BreadcrumbChevron size={19} aria-hidden="true" />
              {fa ? 'دانشکده‌ها' : 'Faculties'}
            </button>
          </nav>
          <div className="fac-entry-tools">
            <button
              type="button"
              onClick={onOutline}
              aria-label={fa ? 'فهرست دروس' : 'Course outline'}
              className="fac-entry-outline"
            >
              <List size={20} aria-hidden="true" />
            </button>
            <ReaderModeToggleButton
              compact
              doc={{
                id: `faculty:${faculty.id}`,
                titleFa: `دانشکده ${faculty.num}: ${faculty.titleFa}`,
                titleEn: `Faculty ${faculty.num}: ${faculty.titleEn}`,
                langMode,
              }}
            />
          </div>
        </div>
        <FacultyScene key={faculty.id} id={faculty.id} fa={fa} />
        <div className="fac-entry-copy">
          <div className="fac-entry-meta">
            <bdi dir="ltr">{faculty.code}</bdi>
            <span>{fa ? graph.recommendedTermFa : graph.recommendedTermEn}</span>
          </div>
          <h1 className="uni-h1">
            {fa
              ? faculty.titleFa.replace(/^دانشکده\s+/, '')
              : faculty.titleEn.replace(/^Faculty of\s+/i, '')}
          </h1>
          {langMode === 'bi' && (
            <p className="fac-entry-english" dir="ltr">
              {faculty.titleEn}
            </p>
          )}
          <p className="fac-entry-reader-summary">{fa ? faculty.summaryFa : faculty.summaryEn}</p>
          {step ? (
            <div data-reader-chrome="hide" className="fac-entry-study">
              <div className="fac-entry-progress">
                <span>
                  {fa
                    ? `${number(step.completed)} از ${number(step.total)} درس`
                    : `${step.completed} of ${step.total} lessons`}
                </span>
                <progress
                  value={step.completed}
                  max={step.total}
                  aria-label={fa ? 'پیشرفت درس‌ها' : 'Lesson progress'}
                />
                <bdi>
                  {number(percent)}
                  {fa ? '٪' : '%'}
                </bdi>
              </div>
              {step.action !== 'start' && (
                <div className="fac-entry-resume">
                  <BookOpen size={17} aria-hidden="true" />
                  <span>
                    <RichMathText text={fa ? step.target.titleFa : step.target.titleEn} />
                  </span>
                </div>
              )}
              <button type="button" className="fac-entry-start" onClick={() => onStudy(step.target)}>
                {primaryCtaLabel}
                <Arrow size={20} aria-hidden="true" />
              </button>
            </div>
          ) : (
            loading && <p role="status">{fa ? 'در حال آماده‌سازی درس‌ها…' : 'Loading lessons…'}</p>
          )}
          {(mechanics || faculty.id === 'fac03' || faculty.id === 'fac04' || faculty.id === 'fac06') && (
            <div className="fac-entry-lab" data-reader-chrome="hide">
              {faculty.id === 'fac01' && <StrengthLabLauncher lang={langMode} compact />}
              {mechanics && (
                <button
                  type="button"
                  aria-controls="fac-entry-mechanics"
                  aria-expanded={labOpen}
                  onClick={() => setLabOpen(!labOpen)}
                >
                  <Box size={19} aria-hidden="true" />
                  {fa ? 'آزمایش خرپا و انیمیشن درس‌ها' : 'Truss lab & lesson animations'}
                  <ChevronDown size={16} />
                </button>
              )}
              {faculty.id === 'fac03' && (
                <SoilLabLauncher uiLang={lang} onOpenLesson={(id) => onSelectFaculty(faculty.id, id)} />
              )}
              {faculty.id === 'fac04' && (
                <AsphaltLabLauncher lang={langMode} onOpenLesson={(id) => onSelectFaculty(faculty.id, id)} />
              )}
              {faculty.id === 'fac06' && (
                <button type="button" onClick={onSteelLab}>
                  <Box size={19} aria-hidden="true" />
                  {fa ? 'آزمایشگاه سه‌بعدی اتصالات' : '3D connections lab'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      {mechanics && (
        <div id="fac-entry-mechanics" data-reader-chrome="hide" hidden={!labOpen}>
          {labOpen && mechanics}
        </div>
      )}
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

      <details
        data-reader-chrome="hide"
        className="faculty-about-details group border-t uni-divider pt-2 text-sm"
      >
        <summary className="flex items-center justify-between gap-2 cursor-pointer min-h-[46px] list-none font-semibold text-[#2d4c66] dark:text-[#c7dff4] [&::-webkit-details-marker]:hidden">
          <span className="fac-entry-about">
            <GraduationCap size={19} aria-hidden="true" />
            {fa ? 'معرفی و پیش‌نیازها' : 'About & prerequisites'}
          </span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className="shrink-0 transition-transform group-open:rotate-180"
          />
        </summary>
        <div className="pt-2 pb-1 space-y-4">
          <p className="leading-[1.95] text-[15.5px]">{fa ? faculty.summaryFa : faculty.summaryEn}</p>
          {paths.map(
            (path) =>
              path.ids.length > 0 && (
                <div key={path.label} className="space-y-2">
                  <strong className="block text-[13.5px] text-[#476177] dark:text-[#b4ccdf]">
                    {path.label}
                  </strong>
                  <div className="flex flex-wrap gap-2">
                    {path.ids.map((id) => {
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
              ),
          )}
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
