import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Compass,
  FlaskConical,
  GraduationCap,
  Layers,
  Link2,
  Search,
  Table2,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import {
  getBalancedTwoColSpan,
  UniversityFilterStrip,
  UniversityHubHeader,
  UniversityHubShell,
  UniversityTabBar,
} from './UniversityUiPrimitives';
import { UniversityGlassButton } from './university-glass';
import type { StandardUniversityLesson } from '../data/university_lessons_types';
import type { FacultyAssetTarget } from '../data/university_faculties';
import type { SeismicModeId } from '../lib/seismic_calculator';
import {
  CHOPRA_CHAPTER_REGISTRY,
  CHOPRA_COURSE_ARCHITECTURE,
  CHOPRA_CROSS_FACULTY_LINKS,
  CHOPRA_TRACKING_MATRIX,
  FAC07_EXISTING_LESSON_RECONCILIATION,
  getChopraMatrixSummary,
  type ChopraPartId,
} from '../data/chopra_tracking_matrix';
import {
  computeChopraCourseProgress,
  readCompletedLessonIds,
  readLastStudiedLesson,
  STUDY_PROGRESS_EVENT,
} from '../lib/study_progress';

type SeismicHubTabId = 'roadmap' | 'links' | 'matrix' | 'applied';

interface SeismicCoreHubProps {
  langMode: LangMode;
  lessonsMap: Record<string, StandardUniversityLesson>;
  onOpenLesson: (lessonId: string) => void;
  onOpenCrossFacultyLesson: (facultyId: string, lessonId: string) => void;
  onOpenCalculatorMode: (calcId: 'seismic_lab' | 'frame_2d' | 'chopra_dynamics', seismicMode?: SeismicModeId) => void;
  onNavigateAsset?: (target: FacultyAssetTarget) => void;
}

const PART_FILTER_OPTIONS: { id: 'all' | ChopraPartId; fa: string; en: string }[] = [
  { id: 'all', fa: 'همه ۲۶ گره (۲۳ فصل + ضمائم)', en: 'All 26 Nodes (23 Ch. + App.)' },
  { id: 'part1_sdof', fa: 'بخش ۱ · SDOF (فصل ۱–۸)', en: 'Part I · SDOF (Ch. 1–8)' },
  { id: 'part2_mdof', fa: 'بخش ۲ · MDOF (فصل ۹–۱۸)', en: 'Part II · MDOF (Ch. 9–18)' },
  { id: 'part3_buildings', fa: 'بخش ۳ · ساختمان‌ها (فصل ۱۹–۲۳)', en: 'Part III · Buildings (Ch. 19–23)' },
  { id: 'appendices', fa: 'ضمائم A، B، C و نمایه', en: 'Appendices A, B, C & Index' },
];

const STATUS_BADGE_FA: Record<string, string> = {
  completed: 'تکمیل‌شده',
  in_progress: 'در حال تکمیل',
  existing_partial: 'پوشش جزئی موجود',
  not_started: 'در برنامه فازهای ۳–۸',
};

export const SeismicCoreHub: React.FC<SeismicCoreHubProps> = ({
  langMode,
  lessonsMap,
  onOpenLesson,
  onOpenCrossFacultyLesson,
  onOpenCalculatorMode,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [activeTab, setActiveTab] = useState<SeismicHubTabId>('roadmap');
  const [partFilter, setPartFilter] = useState<'all' | ChopraPartId>('all');
  const [query, setQuery] = useState<string>('');
  const [matrixPartFilter, setMatrixPartFilter] = useState<'all' | ChopraPartId>('part1_sdof');
  const [matrixQuery, setMatrixQuery] = useState<string>('');
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [lastLessonId, setLastLessonId] = useState<string | null>(null);

  useEffect(() => {
    const hydrate = () => {
      setCompletedIds(readCompletedLessonIds());
      const last = readLastStudiedLesson();
      setLastLessonId(last && last.facultyId === 'fac07' ? last.lessonId : null);
    };
    hydrate();
    if (typeof window !== 'undefined') {
      window.addEventListener(STUDY_PROGRESS_EVENT, hydrate);
      return () => window.removeEventListener(STUDY_PROGRESS_EVENT, hydrate);
    }
    return undefined;
  }, []);

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);
  const courseProgress = useMemo(() => computeChopraCourseProgress(completedIds), [completedIds]);
  const matrixSummary = useMemo(() => getChopraMatrixSummary(), []);

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHOPRA_CHAPTER_REGISTRY.filter((ch) => {
      if (partFilter !== 'all' && ch.partId !== partFilter) return false;
      if (!q) return true;
      return (
        ch.code.toLowerCase().includes(q) ||
        ch.titleFa.toLowerCase().includes(q) ||
        ch.titleEn.toLowerCase().includes(q) ||
        (ch.chapterAppendix?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [partFilter, query]);

  const filteredMatrixRows = useMemo(() => {
    const q = matrixQuery.trim().toLowerCase();
    return CHOPRA_TRACKING_MATRIX.filter((r) => {
      if (matrixPartFilter !== 'all' && r.partId !== matrixPartFilter) return false;
      if (!q) return true;
      return (
        r.subsectionNumber.toLowerCase().includes(q) ||
        r.subsectionTitleFa.toLowerCase().includes(q) ||
        r.subsectionTitleEn.toLowerCase().includes(q) ||
        r.chapterTitleFa.toLowerCase().includes(q) ||
        r.targetLessonId.toLowerCase().includes(q)
      );
    });
  }, [matrixPartFilter, matrixQuery]);

  const subsectionCountByLesson = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of CHOPRA_TRACKING_MATRIX) {
      map.set(r.targetLessonId, (map.get(r.targetLessonId) || 0) + 1);
    }
    return map;
  }, []);

  const lastLessonMeta = lastLessonId ? lessonsMap[lastLessonId] : null;

  return (
    <UniversityHubShell id="chopra-course">
      {/* Course Identity Header (Integrated inside fac07 — Unified University Design System) */}
      <UniversityHubHeader
        code={CHOPRA_COURSE_ARCHITECTURE.ownerFacultyCode}
        kickerLabel={t(
          `${CHOPRA_COURSE_ARCHITECTURE.departmentFa} · ۲۳ فصل و ضمائم چوپرا`,
          `${CHOPRA_COURSE_ARCHITECTURE.departmentEn} · 23 Chopra Chapters & Appendices`
        )}
        title={
          langMode === 'en'
            ? CHOPRA_COURSE_ARCHITECTURE.courseTitleEn
            : CHOPRA_COURSE_ARCHITECTURE.courseTitleFa
        }
        description={t(
          'مسیر آموزشی پیوسته و رسمی کتاب چوپرا (ویرایش چهارم) شامل تمام ۲۳ فصل، ۵ ضمیمه فصلی و ضمائم A، B، C در ساختار دانشکده زلزله؛ با پیوند دوطرفه به دانشکده تحلیل سازه (و بخش اجزای محدود)، مکانیک خاک، بتن، فولاد و سازه‌های خاص و حفظ کامل داده‌ها و دروس موجود.',
          'Integrated 23-chapter + appendices course based on Chopra 4th Edition inside Faculty 7, with bidirectional cross-faculty links to Structural Analysis & FEM, Geotech, Concrete, Steel, and Special Structures.'
        )}
        sideSlot={
          <div className="w-full lg:w-76 uni-inset p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-[#173B59] dark:text-white">
              <span>{t('پیشرفت درس جامع چوپرا', 'Chopra Course Progress')}</span>
              <span className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">
                {courseProgress.completedTotal} / {courseProgress.totalCanonicalNodes} ({courseProgress.overallPercent}%)
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#E8EEF2] dark:bg-[#1E3549] overflow-hidden">
              <div
                className="h-full bg-[#007AFF] transition-[width] duration-300"
                style={{ width: `${courseProgress.overallPercent}%` }}
              />
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[11px] text-[#647783] dark:text-[#94A8B6]">
              <span>{t('۲۳ فصل + ۵ ضمیمه فصلی', '23 Ch. + 5 Ch. App.')}</span>
              <span>{t(`${matrixSummary.totalTrackedSubsections} زیربخش ثبت‌شده`, `${matrixSummary.totalTrackedSubsections} Subsections`)}</span>
            </div>
            {lastLessonMeta && lastLessonId && (
              <UniversityGlassButton
 size="md"
 material="tinted"
 onClick={() => onOpenLesson(lastLessonId)}
 className="w-full justify-between bg-[#173B59] hover:bg-[#1F4E75] text-white font-bold"
 >
                <span className="truncate">
                  {t(`ادامه: ${lastLessonMeta.code}`, `Resume: ${lastLessonMeta.code}`)}
                </span>
                {isRtl ? <ArrowLeft className="w-3.5 h-3.5 shrink-0" /> : <ArrowRight className="w-3.5 h-3.5 shrink-0" />}
              </UniversityGlassButton>
            )}
            <UniversityGlassButton
 size="md"
 material="tinted"
 onClick={() => onOpenCalculatorMode('chopra_dynamics')}
 className="w-full justify-between bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0284C7] dark:hover:bg-[#0369A1]"
 >
              <span className="truncate">
                {t('استودیوی تعاملی دینامیک چوپرا (فصل ۱–۲۳)', 'Chopra Dynamics Studio (Ch. 1–23)')}
              </span>
              {isRtl ? <ArrowLeft className="w-3.5 h-3.5 text-[#64B5FF] shrink-0" /> : <ArrowRight className="w-3.5 h-3.5 text-[#64B5FF] shrink-0" />}
            </UniversityGlassButton>
          </div>
        }
      />

      {/* Unified Single-Row Scrollable Hub Navigation Tabs */}
      <UniversityTabBar
        idPrefix="fac07-tab"
        ariaLabel={t('بخش‌های دانشکده زلزله و دینامیک سازه', 'Seismic & Dynamics Hub Sections')}
        isRtl={isRtl}
        activeId={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'roadmap', icon: <BookOpen className="w-4 h-4 shrink-0" />, label: t('مسیر ۲۳ فصل و ضمائم', '23-Chapter Roadmap') },
          { id: 'links', icon: <Link2 className="w-4 h-4 shrink-0" />, label: t('پیوندهای بین‌دانشکده‌ای (۹ محور)', 'Cross-Faculty Links (9)') },
          { id: 'matrix', icon: <Table2 className="w-4 h-4 shrink-0" />, label: t(`ماتریس ردیابی مرکزی (${matrixSummary.totalTrackedSubsections})`, `Tracking Matrix (${matrixSummary.totalTrackedSubsections})`) },
          { id: 'applied', icon: <FlaskConical className="w-4 h-4 shrink-0" />, label: t('دروس پایه زلزله و آزمایشگاه‌ها', 'Applied Lessons & Labs') },
        ]}
      />

      {/* TAB 1: 23 CHAPTERS + 3 APPENDICES ROADMAP */}
      {activeTab === 'roadmap' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <UniversityFilterStrip
              activeId={partFilter}
              onChange={setPartFilter}
              options={PART_FILTER_OPTIONS.map((opt) => ({
                id: opt.id,
                label: langMode === 'en' ? opt.en : opt.fa,
              }))}
            />

            <div className="relative w-full sm:w-64 shrink-0">
              <Search className="w-4 h-4 text-[#647783] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={uiLang === 'fa' ? 'جست‌وجوی فصل یا مبحث...' : 'Filter chapter or topic...'}
                className="w-full min-h-[42px] ps-9 pe-3 rounded-xl border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-xs text-[#1A242D] dark:text-[#E6EDF3] focus:outline-none focus:border-[#007AFF]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredChapters.map((ch, idx) => {
              const isDone = completedSet.has(ch.lessonId);
              const subCount = subsectionCountByLesson.get(ch.lessonId) || 0;
              const lessonObj = lessonsMap[ch.lessonId];
              const isFull = lessonObj?.academicExt?.chopraMeta?.phaseStatus === 'full_content';

              return (
                <div
                  key={ch.lessonId}
                  className={`uni-inset p-4 flex flex-col justify-between gap-3 hover:border-[#007AFF] transition-colors ${getBalancedTwoColSpan(idx, filteredChapters.length)}`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular text-xs font-bold px-2 py-0.5 rounded-md bg-[#173B59]/10 dark:bg-[#182C3F] text-[#173B59] dark:text-[#64B5FF]">
                          {ch.code}
                        </span>
                        <span className="text-[11px] text-[#647783] dark:text-[#94A8B6] font-mono-tabular">
                          {uiLang === 'fa' ? `ص ${ch.pages}` : `pp. ${ch.pages}`} · {subCount}{' '}
                          {uiLang === 'fa' ? 'زیربخش' : 'sec.'}
                        </span>
                      </div>
                      <span
                        className={`text-[11px] font-semibold ${
                          isDone
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : isFull
                            ? 'text-[#173B59] dark:text-[#64B5FF]'
                            : 'text-[#647783] dark:text-[#94A8B6]'
                        }`}
                      >
                        {isDone
                          ? uiLang === 'fa' ? 'تکمیل‌شده ✓' : 'Done ✓'
                          : isFull
                          ? uiLang === 'fa' ? 'درس کامل' : 'Full Lesson'
                          : uiLang === 'fa' ? `ساختار فعال · فاز ${ch.targetPhase}` : `Scaffold · Phase ${ch.targetPhase}`}
                      </span>
                    </div>

                    <h3 className="uni-h3">
                      {langMode === 'en' ? ch.titleEn : ch.titleFa}
                    </h3>

                    {ch.chapterAppendix && (
                      <div className="text-[11px] text-[#0066D6] dark:text-[#64B5FF] font-medium">
                        + {ch.chapterAppendix}
                      </div>
                    )}

                    {ch.crossFacultyLinks.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {ch.crossFacultyLinks.map((lnk) => (
                          <button
 key={`${ch.lessonId}-${lnk.facultyId}-${lnk.lessonId}`}
 type="button"
 onClick={() => onOpenCrossFacultyLesson(lnk.facultyId, lnk.lessonId)}
 className="text-[11px] px-2 py-0.5 rounded-md bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] text-[#46555F] dark:text-[#CBD6DF] hover:border-[#007AFF]/65 hover:text-[#173B59] dark:hover:text-[#64B5FF] cursor-pointer"
 title={lnk.relationFa}
 >
                            ↔ {lnk.facultyId.toUpperCase()}: {lnk.lessonId}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t uni-divider">
                    <span className="text-[11px] text-[#647783] dark:text-[#94A8B6] truncate">
                      {ch.legacyFac07BridgeIds.length > 0
                        ? uiLang === 'fa'
                          ? `هم‌تراز با: ${ch.legacyFac07BridgeIds.join('، ')}`
                          : `Bridges: ${ch.legacyFac07BridgeIds.join(', ')}`
                        : uiLang === 'fa'
                        ? 'مالک یکتا: دانشکده زلزله (CE-700)'
                        : 'Canonical owner: CE-700'}
                    </span>

                    <UniversityGlassButton
 size="sm"
 material="tinted"
 cssOnly
 onClick={() => onOpenLesson(ch.lessonId)}
 className="bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0284C7] dark:hover:bg-[#0369A1]"
 >
                      <span>{uiLang === 'fa' ? 'ورود به فصل' : 'Open Chapter'}</span>
                      {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                    </UniversityGlassButton>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: BIDIRECTIONAL CROSS-FACULTY LINKS (NO DUPLICATION) */}
      {activeTab === 'links' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-[#F2F6FA] dark:bg-[#16293B] border border-[#173B59]/18 dark:border-[#243B4E] p-4 uni-muted text-[#173B59] dark:text-[#CBD6DF]">
            {t(
              'قانون مالکیت یکتا در «دانشگاه عمران»: هیچ درسی بین دانشکده‌ها کپی نمی‌شود. مباحث دینامیک سازه در دانشکده زلزله (CE-700) مستقر هستند و از طریق پیوندهای دوطرفه زیر با دانشکده تحلیل سازه (و بخش روش اجزای محدود)، مکانیک خاک، بتن، فولاد و سازه‌های خاص در ارتباط رفت‌وبرگشت قرار دارند.',
              'Single-Ownership Rule: lessons are never duplicated across faculties. All 23 Chopra chapters live canonically in CE-700 and link bidirectionally to Structural Analysis & FEM, Geotech, Concrete, Steel, and Special Structures.'
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {CHOPRA_CROSS_FACULTY_LINKS.map((grp, idx) => (
              <div
                key={grp.id}
                className={`uni-inset p-4 space-y-2.5 ${getBalancedTwoColSpan(idx, CHOPRA_CROSS_FACULTY_LINKS.length)}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="uni-kicker-code text-xs">
                    CE-700 ↔ {grp.targetFacultyId.toUpperCase()}
                  </span>
                  <button
 type="button"
 onClick={() => onOpenCrossFacultyLesson(grp.targetFacultyId, grp.targetLessonId)}
 className="text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline inline-flex items-center gap-1 cursor-pointer"
 >
                    <Compass className="w-3.5 h-3.5 text-[#007AFF]" />
                    <span>{grp.targetLessonId}</span>
                  </button>
                </div>

                <h3 className="uni-h3">{grp.topicTitleFa}</h3>
                <p className="uni-muted">
                  {grp.scientificRationaleFa}
                </p>
                <div className="text-[11px] font-medium text-[#647783] dark:text-[#94A8B6]">
                  {grp.ownershipRuleFa}
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {grp.sourceLessonIds.map((chId) => (
                    <button
 key={`${grp.id}-${chId}`}
 type="button"
 onClick={() => onOpenLesson(chId)}
 className="text-[11px] font-mono-tabular px-2 py-0.5 rounded-md bg-white dark:bg-[#122333] border border-[#647783]/25 dark:border-[#243B4E] text-[#173B59] dark:text-[#64B5FF] hover:bg-[#173B59] hover:text-white cursor-pointer transition-colors"
 >
                      {chId.replace('f7_', '').toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CENTRAL 17-COLUMN TRACKING MATRIX AUDIT VIEW */}
      {activeTab === 'matrix' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <UniversityFilterStrip
              activeId={matrixPartFilter}
              onChange={setMatrixPartFilter}
              options={PART_FILTER_OPTIONS.map((opt) => ({
                id: opt.id,
                label: langMode === 'en' ? opt.en : opt.fa,
              }))}
            />
            <input
              type="search"
              value={matrixQuery}
              onChange={(e) => setMatrixQuery(e.target.value)}
              placeholder={uiLang === 'fa' ? 'فیلتر زیربخش...' : 'Filter subsection...'}
              className="w-full sm:w-56 min-h-[42px] px-3 rounded-xl border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-xs text-[#1A242D] dark:text-[#E6EDF3] focus:outline-none focus:border-[#007AFF]"
            />
          </div>

          <div className="uni-table-wrap rounded-xl border border-[#647783]/22 dark:border-[#243B4E]">
            <table className="w-full text-xs text-start border-collapse">
              <thead className="bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-[#E6EDF3]">
                <tr>
                  <th className="p-2.5 text-start font-bold whitespace-nowrap">زیربخش</th>
                  <th className="p-2.5 text-start font-bold">عنوان زیربخش (چوپرا ویرایش ۴)</th>
                  <th className="p-2.5 text-start font-bold whitespace-nowrap">صفحات</th>
                  <th className="p-2.5 text-start font-bold whitespace-nowrap">درس مقصد</th>
                  <th className="p-2.5 text-start font-bold whitespace-nowrap">وضعیت درس‌نامه</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#647783]/18 dark:divide-[#243B4E]">
                {filteredMatrixRows.map((r) => (
                  <tr key={r.topicId} className="hover:bg-[#F4F6F8]/70 dark:hover:bg-[#182C3F]/40">
                    <td className="p-2.5 font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF] whitespace-nowrap">
                      {r.subsectionNumber}
                    </td>
                    <td className="p-2.5">
                      <div className="font-semibold text-[#173B59] dark:text-white">{r.subsectionTitleFa}</div>
                      <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]" dir="ltr">
                        {r.subsectionTitleEn}
                      </div>
                    </td>
                    <td className="p-2.5 font-mono-tabular text-[#647783] dark:text-[#94A8B6] whitespace-nowrap">
                      {r.bookPages}
                    </td>
                    <td className="p-2.5 whitespace-nowrap">
                      <button
 type="button"
 onClick={() => onOpenLesson(r.targetLessonId)}
 className="font-mono-tabular font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline cursor-pointer"
 >
                        {r.targetLessonId}
                      </button>
                    </td>
                    <td className="p-2.5 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-md bg-[#F4F6F8] dark:bg-[#182C3F] text-[#46555F] dark:text-[#CBD6DF] text-[11px]">
                        {STATUS_BADGE_FA[r.lessonStatus] || r.lessonStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: PRESERVED EXISTING fac07 LESSONS + SHARED LABS */}
      {activeTab === 'applied' && (
        <div className="space-y-5">
          <div className="space-y-2.5">
            <h3 className="uni-h3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#007AFF]" />
              <span>
                {t(
                  'دروس کاربردی دانشکده زلزله (۱۱ درس با پیوند مستقیم به فصل‌های چوپرا)',
                  'Applied Seismic Engineering Lessons (11 Lessons Bridged to Canonical Chopra Chapters)'
                )}
              </span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {FAC07_EXISTING_LESSON_RECONCILIATION.map((rec, idx) => {
                const l = lessonsMap[rec.existingLessonId];
                return (
                  <div
                    key={rec.existingLessonId}
                    className={`uni-inset p-3.5 space-y-2 ${getBalancedTwoColSpan(idx, FAC07_EXISTING_LESSON_RECONCILIATION.length)}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="uni-kicker-code text-xs">
                        {rec.code}
                      </span>
                      <span className="text-[11px] font-semibold text-[#647783] dark:text-[#94A8B6]">
                        {rec.roleAfterIntegration === 'kept_applied_track'
                          ? uiLang === 'fa' ? 'مسیر کاربردی زلزله' : 'Applied Track'
                          : uiLang === 'fa' ? 'مرور فشرده → چوپرا' : 'Bridge → Chopra'}
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-white">
                      {l ? (langMode === 'en' ? l.titleEn : l.titleFa) : rec.existingLessonId}
                    </div>
                    <p className="text-xs text-[#647783] dark:text-[#94A8B6] leading-relaxed">
                      {rec.rationaleFa}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <UniversityGlassButton
 size="sm"
 material="tinted"
 cssOnly
 onClick={() => onOpenLesson(rec.existingLessonId)}
 className="bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0284C7] dark:hover:bg-[#0369A1] text-xs"
 >
                        {uiLang === 'fa' ? 'باز کردن درس پایه' : 'Open Base Lesson'}
                      </UniversityGlassButton>
                      {rec.canonicalChopraTargets.map((cid) => (
                        <button
 key={`${rec.existingLessonId}-${cid}`}
 type="button"
 onClick={() => onOpenLesson(cid)}
 className="text-[11px] font-mono-tabular px-2 py-1 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[#173B59] dark:text-[#64B5FF] hover:border-[#007AFF]/65 cursor-pointer"
 >
                          → {cid.replace('f7_', '').toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="uni-h3 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#007AFF]" />
              <span>{t('ابزارهای محاسباتی و آزمایشگاه‌های مشترک (بدون نسخه تکراری)', 'Shared Computational Tools & Virtual Labs')}</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              <UniversityGlassButton
 size="md"
 material="tinted"
 onClick={() => onOpenCalculatorMode('chopra_dynamics')}
 className="bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0284C7] dark:hover:bg-[#0369A1]"
 >
                {t('استودیوی جامع دینامیک چوپرا (SDOF/MDOF/RHA/CQC/Pushover/SSI)', 'Chopra Structural Dynamics Studio (Full Ch. 1–23)')}
              </UniversityGlassButton>
              {(
                [
                  { mode: 'sdof_vibration', fa: 'آزمایشگاه ارتعاش SDOF و تشدید' },
                  { mode: 'mdof_modal', fa: 'آزمایشگاه تحلیل مودال ۲طبقه و SRSS' },
                  { mode: 'equiv_static', fa: 'آزمایشگاه طیف طرح و استاتیکی معادل' },
                  { mode: 'ductility_torsion', fa: 'آزمایشگاه شکل‌پذیری و پیچش پلان' },
                  { mode: 'base_isolation_damping', fa: 'آزمایشگاه جداسازی پایه LRB' },
                ] as { mode: SeismicModeId; fa: string }[]
              ).map((item) => (
                <UniversityGlassButton
 key={item.mode}
 size="md"
 material="clear"
 tint={0.35}
 onClick={() => onOpenCalculatorMode('seismic_lab', item.mode)}
 >
                  {item.fa}
                </UniversityGlassButton>
              ))}
              <UniversityGlassButton
 size="md"
 material="clear"
 tint={0.35}
 onClick={() => onOpenCrossFacultyLesson('fac02', 'f2_structural_dynamics')}
 >
                {uiLang === 'fa' ? '↔ آزمایشگاه مشترک SDOF/MDOF/نیومارک (تحلیل سازه)' : '↔ Shared Dynamics & Newmark Lab (Structural)'}
              </UniversityGlassButton>
              <UniversityGlassButton
 size="md"
 material="clear"
 tint={0.35}
 onClick={() => onOpenCrossFacultyLesson('fac02', 'f2_fem_basics')}
 >
                {uiLang === 'fa' ? '↔ آزمایشگاه مشترک اجزای محدود FEM (تحلیل سازه)' : '↔ Shared FEM Lab (Structural)'}
              </UniversityGlassButton>
            </div>
          </div>
        </div>
      )}
    </UniversityHubShell>
  );
};
