import React, { Suspense, useDeferredValue, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Menu, Layers } from 'lucide-react';
import { CourseTitle } from '../../components/mechanics/study/CourseTitle';
import { CourseTabs } from '../../components/mechanics/study/CourseTabs';
import { useStudySection } from '../../components/ui/MobileStudyNav';
import { useStudyHistory } from '../../components/ui/useStudyHistory';
import { ChapterModules } from './ChapterModules';
import './chapter.css';
import { CHAPTERS_RICH } from '../../data/chapters/chapters_rich';
import { FAC01_MOM_TRACK, FAC01_STATICS_TRACK } from '../../data/faculties/fac01/fac01_core_curriculum';
import { TOPIC_ANIM_META, type TopicAnimId } from '../../data/topic_anim_meta';
import type { FacultyCurriculumNode } from '../../lib/learning/study_progress';
import { FacultySidebarNav } from '../../components/faculty/FacultySidebarNav';
import { ReaderModeToggleButton } from '../../components/reader/ReaderModeToggleButton';
import { TextbookMath, RichMathText } from '../../components/lesson/TextbookMath';
import { ErrorBoundary } from '../../components/ui/ErrorBoundary';
import {
  getAutoPresentationForChapter,
  getRelatedAutoPresentationLink,
} from '../../lib/presentation/auto_presentation';
import { AutoPresentationCrossLinkCard } from '../../components/presentation/AutoPresentationCrossLink';
import {
  AppendicesReference,
  AutoPresentationPlayer,
  ChapterSandbox,
  ChapterStudyGuide,
  TopicAnimationPlayer,
} from '../lazy_views';
import { formatBilingual, getChapterDisplay, getMovieDisplay } from '../chapter_display';

import type { ChapterStudioViewProps } from './chapter_types';
export type { ChapterStudioViewProps } from './chapter_types';

export const ChapterStudioView: React.FC<ChapterStudioViewProps> = ({
  chapters,
  currentChapter,
  prevChapter,
  nextChapter,
  ownerFaculty,
  ownerFacultyNodes,
  langMode,
  uiLang,
  isRtl,
  completedIds,
  completedLessonIds,
  completedSet,
  savedSet,
  chapterModuleKeysMap,
  getChapterProgress,
  onOpenIntro,
  onOpenChapter,
  onOpenFaculties,
  onOpenAdvancedTo,
  onOpenMoviePlayer,
  onToggleCompleted,
  onToggleSaved,
}) => {
  const [categoryFilter, setCategoryFilter] = useStudyHistory('chapterFilter', 'all');
  const [chapterSearch, setChapterSearch] = useStudyHistory('chapterSearch', '');
  const { active, select } = useStudySection(currentChapter.id, 'modules');
  const [isChapterSwitcherOpen, setIsChapterSwitcherOpen] = useState(false);
  const [chapterSidebarCollapsed, setChapterSidebarCollapsed] = useState(false);
  const [chapterMobileOutlineOpen, setChapterMobileOutlineOpen] = useState(false);
  const deferredChapterSearch = useDeferredValue(chapterSearch);
  const fa = uiLang === 'fa';
  const n = (value: number) => value.toLocaleString(uiLang);
  const chapter = CHAPTERS_RICH[currentChapter.id];
  const chapterPresentation = getAutoPresentationForChapter(currentChapter.id);
  const chapterRelatedPresentation = chapterPresentation
    ? null
    : getRelatedAutoPresentationLink('chapter', currentChapter.id);
  const progress = getChapterProgress(currentChapter);
  const panes = [
    { id: 'modules', label: fa ? 'درس‌ها' : 'Lessons' },
    ...(chapter
      ? [
          { id: 'guide', label: fa ? 'مبانی' : 'Guide' },
          { id: 'formulas', label: fa ? 'فرمول' : 'Formula' },
        ]
      : []),
    ...(currentChapter.id in TOPIC_ANIM_META ? [{ id: 'animation', label: fa ? 'انیمیشن' : 'Motion' }] : []),
    ...(chapter ? [{ id: 'sandbox', label: fa ? 'آزمایش' : 'Lab' }] : []),
  ];
  const back = () => onOpenFaculties(ownerFaculty.id);
  const currentDisp = getChapterDisplay(currentChapter, langMode);

  const chapterStaticsPrereqs = useMemo(() => {
    if (ownerFaculty.id !== 'fac01') return [];
    const momEntry = FAC01_MOM_TRACK.find((m) => m.chapterId === currentChapter.id);
    if (!momEntry) return [];
    return momEntry.staticsPrereqCodes
      .map((code) => FAC01_STATICS_TRACK.find((s) => s.code === code))
      .filter((item): item is NonNullable<typeof item> => Boolean(item && item.subtopicId));
  }, [ownerFaculty.id, currentChapter.id]);

  const categoryCounts = useMemo(() => {
    const counts = {
      all: currentChapter.movies.length,
      example: 0,
      tryone: 0,
      checkpoint: 0,
      theory: 0,
    };
    currentChapter.movies.forEach((m) => {
      const cat = m.category.toLowerCase();
      if (cat.includes('example')) counts.example += 1;
      if (cat.includes('try one')) counts.tryone += 1;
      if (cat.includes('checkpoint')) counts.checkpoint += 1;
      if (
        cat.includes('theory') ||
        cat.includes('game') ||
        cat.includes('learning') ||
        cat.includes('illustration')
      ) {
        counts.theory += 1;
      }
    });
    return counts;
  }, [currentChapter]);

  const filteredMovies = useMemo(() => {
    return currentChapter.movies
      .map((movie, idx) => ({ movie, idx }))
      .filter(({ movie, idx }) => {
        const catLower = movie.category.toLowerCase();
        const matchesCat =
          categoryFilter === 'all' ||
          (categoryFilter === 'example' && catLower.includes('example')) ||
          (categoryFilter === 'tryone' && catLower.includes('try one')) ||
          (categoryFilter === 'checkpoint' && catLower.includes('checkpoint')) ||
          (categoryFilter === 'theory' &&
            (catLower.includes('theory') ||
              catLower.includes('game') ||
              catLower.includes('learning') ||
              catLower.includes('illustration')));

        if (!matchesCat) return false;
        if (!deferredChapterSearch.trim()) return true;

        const q = deferredChapterSearch.toLowerCase().trim();
        const disp = getMovieDisplay(currentChapter.id, movie, langMode, idx);
        return (
          disp.enTitle.toLowerCase().includes(q) ||
          disp.enComment.toLowerCase().includes(q) ||
          disp.faTitle.toLowerCase().includes(q) ||
          disp.faComment.toLowerCase().includes(q)
        );
      });
  }, [currentChapter, categoryFilter, deferredChapterSearch, langMode]);

  return (
    <div
      key={`chapter-${currentChapter.id}`}
      className="uni-view-enter flex flex-col lg:flex-row gap-6 items-start"
    >
      <FacultySidebarNav
        langMode={langMode}
        activeFaculty={ownerFaculty}
        nodes={ownerFacultyNodes}
        activeNodeKey={`chapter:${currentChapter.id}`}
        completedLessonIds={completedLessonIds}
        completedModuleKeys={completedIds}
        chapterModuleKeysMap={chapterModuleKeysMap}
        onSelectFaculty={(fid) => onOpenFaculties(fid, null)}
        onSelectOverview={() => onOpenFaculties(ownerFaculty.id, null)}
        onSelectNode={(node: FacultyCurriculumNode) => {
          if (node.kind === 'lesson') {
            onOpenFaculties(ownerFaculty.id, node.targetId);
          } else if (node.kind === 'chapter') {
            onOpenChapter(node.targetId);
          } else if (node.kind === 'advanced') {
            onOpenAdvancedTo(node.targetId);
          }
        }}
        collapsed={chapterSidebarCollapsed}
        onToggleCollapse={() => setChapterSidebarCollapsed((c) => !c)}
        mobileOpen={chapterMobileOutlineOpen}
        onCloseMobile={() => setChapterMobileOutlineOpen(false)}
      />

      <div className="ce-study ce-chapter flex-1 min-w-0 w-full">
        <div className="ce-toolbar" data-reader-chrome="hide">
          <button type="button" className="ce-back" onClick={back}>
            {fa ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}
            {fa ? 'دانشکده' : 'Faculty'}
          </button>
          <button
            type="button"
            className="lg:hidden"
            aria-label={fa ? 'فهرست دانشکده' : 'Faculty outline'}
            onClick={() => setChapterMobileOutlineOpen(true)}
          >
            <Menu size={18} />
          </button>
          <button
            type="button"
            aria-expanded={isChapterSwitcherOpen}
            aria-controls="ce-switcher"
            onClick={() => setIsChapterSwitcherOpen((value) => !value)}
          >
            <Layers size={17} />
            {fa ? 'فصل‌ها' : 'Chapters'}
          </button>
          <ReaderModeToggleButton
            compact
            doc={{
              id: 'chapter:' + currentChapter.id,
              titleFa: currentDisp.faTitle,
              titleEn: currentDisp.enTitle,
              langMode,
            }}
          />
        </div>
        <div
          hidden={!isChapterSwitcherOpen}
          className="ce-switcher"
          id="ce-switcher"
          data-reader-chrome="hide"
        >
          <button type="button" onClick={onOpenIntro}>
            {fa ? 'مقدمهٔ مقاومت مصالح' : 'Introduction'}
          </button>
          {chapters.map((ch) => (
            <button
              type="button"
              key={ch.id}
              aria-current={ch.id === currentChapter.id ? 'page' : undefined}
              onClick={() => {
                setIsChapterSwitcherOpen(false);
                if (ch.id !== currentChapter.id) onOpenChapter(ch.id);
              }}
            >
              {getChapterDisplay(ch, langMode).primaryTitle}
            </button>
          ))}
        </div>
        <CourseTitle
          lang={langMode}
          code={currentChapter.num === null ? (fa ? 'فصل ۱۶' : 'Ch. 16') : (fa ? 'فصل ' : 'Ch. ') + n(Number(currentChapter.num))}
          title={fa ? currentDisp.faShort : currentDisp.enShort}
          secondary={currentDisp.enShort}
          position={
            fa
              ? n(progress.done) + ' از ' + n(progress.total) + ' درس'
              : n(progress.done) + ' / ' + n(progress.total)
          }
        >
          {chapter && <div className="ce-subject">{fa ? chapter.subtitleFa : chapter.subtitleEn}</div>}
          <progress
            value={progress.done}
            max={progress.total || 1}
            aria-label={fa ? 'پیشرفت فصل' : 'Chapter progress'}
          />
        </CourseTitle>

        <CourseTabs
          items={panes}
          label={fa ? 'بخش‌های فصل' : 'Chapter sections'}
          active={active}
          onChange={(id) => select(id, false)}
        />
        {chapterStaticsPrereqs.length > 0 && (active === 'modules' || active === 'guide') && (
          <details className="ce-prerequisites">
            <summary>
              {fa ? 'پیش‌نیازهای استاتیک' : 'Statics prerequisites'} · {n(chapterStaticsPrereqs.length)}
            </summary>
            {chapterStaticsPrereqs.map((prereq) => (
              <button
                type="button"
                key={prereq.code}
                onClick={() => onOpenFaculties('fac01', prereq.subtopicId!)}
              >
                <bdi dir="ltr">{prereq.code}</bdi>
                {fa ? prereq.titleFa : prereq.titleEn}
              </button>
            ))}
          </details>
        )}
        {currentChapter.id === 'ch16' && (
          <details className="ce-prerequisites">
            <summary>{fa ? 'جداول مرجع و محاسبه‌گر مقاطع' : 'Reference tables and section calculator'}</summary>
            <div className="ce-secondary">
              {fa ? 'درسنامه‌های مرکز سطح و ممان اینرسی در استاتیک، ST-108 و ST-109 قرار دارند.'
              : 'See ST-108 and ST-109 in Statics for the full centroid and inertia lessons.'}
            </div>
            <AppendicesReference langMode={langMode} embedded/>
          </details>
        )}
        <div className="ce-pane space-y-5" data-ce-hidden={active !== 'modules'}>
          {chapterPresentation ? (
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
                <AutoPresentationPlayer
                  lessonId={chapterPresentation.lessonId}
                  langMode={langMode}
                />
              </Suspense>
            </ErrorBoundary>
          ) : chapterRelatedPresentation ? (
            <AutoPresentationCrossLinkCard
              link={chapterRelatedPresentation}
              langMode={langMode}
              onOpen={(link) => {
                if (link.targetKind === 'chapter') {
                  onOpenChapter(link.targetId);
                } else if (link.targetKind === 'lesson' && link.targetFacultyId) {
                  onOpenFaculties(link.targetFacultyId, link.targetId);
                } else {
                  window.location.assign(link.targetRoute);
                }
              }}
            />
          ) : null}
          <ChapterModules
            currentChapter={currentChapter}
            langMode={langMode}
            completedSet={completedSet}
            savedSet={savedSet}
            onOpenMoviePlayer={onOpenMoviePlayer}
            onToggleCompleted={onToggleCompleted}
            onToggleSaved={onToggleSaved}
            query={chapterSearch}
            setQuery={setChapterSearch}
            filter={categoryFilter}
            setFilter={setCategoryFilter}
            movies={filteredMovies}
            counts={categoryCounts}
          />
        </div>
        {chapter && (
          <>
            <div className="ce-pane ce-guide" data-ce-hidden={active !== 'guide'}>
              <Suspense
                fallback={<div role="status">{fa ? 'بارگذاری درسنامه…' : 'Loading study guide…'}</div>}
              >
                <ChapterStudyGuide chapterMeta={chapter} langMode={langMode} />
              </Suspense>
            </div>
            <div className="ce-pane ce-equations" data-ce-hidden={active !== 'formulas'}>
              {chapter.formulas.map((f, idx) => (
                <section key={idx}>
                  <h2>
                    <RichMathText text={formatBilingual(langMode, f.labelFa, f.labelEn)} />
                  </h2>
                  <div className="ce-equation" dir="ltr">
                    <TextbookMath expr={f.eq} displayMode size="md" defer />
                  </div>
                  <p>
                    <RichMathText text={fa ? f.varsFa : f.varsEn} />
                  </p>
                </section>
              ))}
            </div>
            {active === 'sandbox' && (
              <Suspense fallback={<div role="status">{fa ? 'بارگذاری آزمایش…' : 'Loading lab…'}</div>}>
                <ChapterSandbox chapterId={currentChapter.id} langMode={langMode} />
              </Suspense>
            )}
          </>
        )}
        {active === 'animation' && currentChapter.id in TOPIC_ANIM_META && (
          <Suspense fallback={<div role="status">{fa ? 'بارگذاری مدل…' : 'Loading model…'}</div>}>
            <TopicAnimationPlayer topicId={currentChapter.id as TopicAnimId} langMode={langMode} compact />
          </Suspense>
        )}


        {/* Bottom Prev / Next Chapter Progression Bar */}
        <nav
          aria-label={uiLang === 'fa' ? 'ناوبری پایان فصل' : 'Bottom chapter navigation'}
          className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          {prevChapter ? (
            <button
              type="button"
              onClick={() => onOpenChapter(prevChapter.id)}
              className="text-start p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0D161A] hover:border-teal-600 transition-colors flex items-center gap-3 cursor-pointer"
            >
              {isRtl ? (
                <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" />
              ) : (
                <ChevronLeft className="w-5 h-5 text-slate-500 shrink-0" />
              )}
              <div className="min-w-0 space-y-0.5">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'فصل قبلی' : 'Previous Chapter'}
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {getChapterDisplay(prevChapter, langMode).primaryTitle}
                </div>
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenFaculties(ownerFaculty.id)}
              className="text-start p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0D161A] hover:border-teal-600 transition-colors flex items-center gap-3 cursor-pointer"
            >
              {isRtl ? (
                <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" />
              ) : (
                <ChevronLeft className="w-5 h-5 text-slate-500 shrink-0" />
              )}
              <div className="min-w-0 space-y-0.5">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'بازگشت به دانشکده' : 'Faculty Overview'}
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {langMode === 'en' ? ownerFaculty.titleEn : ownerFaculty.titleFa}
                </div>
              </div>
            </button>
          )}

          {nextChapter ? (
            <button
              type="button"
              onClick={() => onOpenChapter(nextChapter.id)}
              className="text-start p-4 rounded-xl border border-teal-700 bg-teal-700 hover:bg-teal-800 text-white transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="text-[11px] font-semibold text-teal-100">
                  {uiLang === 'fa' ? 'فصل بعدی' : 'Next Chapter'}
                </div>
                <div className="text-sm font-bold text-white truncate">
                  {getChapterDisplay(nextChapter, langMode).primaryTitle}
                </div>
              </div>
              {isRtl ? (
                <ChevronLeft className="w-5 h-5 text-white shrink-0" />
              ) : (
                <ChevronRight className="w-5 h-5 text-white shrink-0" />
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenFaculties(ownerFaculty.id)}
              className="text-start p-4 rounded-xl border border-teal-700 bg-teal-700 hover:bg-teal-800 text-white transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="text-[11px] font-semibold text-teal-100">
                  {uiLang === 'fa' ? 'پایان فصول مقاومت مصالح' : 'End of Mechanics Chapters'}
                </div>
                <div className="text-sm font-bold text-white truncate">
                  {uiLang === 'fa' ? 'بازگشت به دانشکده ۱' : 'Return to Faculty 1'}
                </div>
              </div>
              {isRtl ? (
                <ChevronLeft className="w-5 h-5 text-white shrink-0" />
              ) : (
                <ChevronRight className="w-5 h-5 text-white shrink-0" />
              )}
            </button>
          )}
        </nav>
      </div>
    </div>
  );
};
