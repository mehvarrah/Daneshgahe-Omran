import React, { useMemo, useState } from 'react';
import { balanceBilingualQuiz } from '../../lib/learning/quiz_options';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Compass,
  ExternalLink,
  GraduationCap,
  Layers,
  Library,
  Lightbulb,
  Map as MapIcon,
  Scale,
  Search,
  Sparkles,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  UniversityFilterStrip,
  UniversityHubHeader,
  UniversityHubShell,
  UniversityTabBar,
} from '../ui/UniversityUiPrimitives';
import { UniversityGlassButton } from '../university-glass';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';
import type { FacultyAssetTarget } from '../../data/university_faculties';
import {
  FAC01_BIBLIOGRAPHY,
  FAC01_CORE_ORIENTATION,
  FAC01_GLOSSARY,
  FAC01_LAST_SCIENTIFIC_REVIEW,
  FAC01_MOM_TRACK,
  FAC01_SIGN_CONVENTIONS,
  FAC01_STATICS_TRACK,
  type Fac01GlossaryTerm,
} from '../../data/faculties/fac01/fac01_core_curriculum';

// Options shuffled + correct positions balanced (authored keys cluster in slot 1/2).
const READINESS_QUIZ = balanceBilingualQuiz(FAC01_CORE_ORIENTATION.readinessQuestions);

export type StaticsMechanicsHubTabId =
  | 'roadmap'
  | 'conventions'
  | 'orientation'
  | 'library';

interface StaticsMechanicsCoreHubProps {
  langMode: LangMode;
  completedLessonIds: string[];
  onOpenLesson: (lessonId: string) => void;
  onNavigateAsset: (target: FacultyAssetTarget) => void;
  onOpenMechanicsIntro?: () => void;
}

export const StaticsMechanicsCoreHub: React.FC<StaticsMechanicsCoreHubProps> = ({
  langMode,
  completedLessonIds,
  onOpenLesson,
  onNavigateAsset,
  onOpenMechanicsIntro,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [activeTab, setActiveTab] = useState<StaticsMechanicsHubTabId>('roadmap');
  const [trackFilter, setTrackFilter] = useState<'all' | 'statics' | 'mom'>('all');
  const [glossaryTrack, setGlossaryTrack] = useState<'all' | Fac01GlossaryTerm['track']>('all');
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const completedSet = useMemo(() => new Set(completedLessonIds), [completedLessonIds]);
  const staticsCodeToTitle = useMemo(() => {
    const map: Record<string, { fa: string; en: string }> = {};
    for (const item of FAC01_STATICS_TRACK) {
      map[item.code] = { fa: item.titleFa, en: item.titleEn };
    }
    return map;
  }, []);

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    return FAC01_GLOSSARY.filter((term) => {
      if (glossaryTrack !== 'all' && term.track !== glossaryTrack) return false;
      if (!q) return true;
      return (
        term.termFa.toLowerCase().includes(q) ||
        term.termEn.toLowerCase().includes(q) ||
        term.defFa.toLowerCase().includes(q) ||
        term.defEn.toLowerCase().includes(q)
      );
    });
  }, [glossaryQuery, glossaryTrack]);

  const activeStaticsCount = useMemo(
    () => FAC01_STATICS_TRACK.filter((m) => m.hasFullLesson).length,
    []
  );

  const hubTabs = [
    {
      id: 'roadmap' as const,
      label: uiLang === 'fa' ? 'مسیر ۲مرحله‌ای' : '2-Track Roadmap',
      icon: <MapIcon className="w-3.5 h-3.5" />,
      badge: `${FAC01_STATICS_TRACK.length}+${FAC01_MOM_TRACK.length}`,
    },
    {
      id: 'conventions' as const,
      label: uiLang === 'fa' ? 'قرارداد علامت و SI' : 'Sign Rules & SI',
      icon: <Scale className="w-3.5 h-3.5" />,
    },
    {
      id: 'orientation' as const,
      label: uiLang === 'fa' ? 'مرز علمی و آشنایی' : 'Scope & Orientation',
      icon: <Compass className="w-3.5 h-3.5" />,
    },
    {
      id: 'library' as const,
      label: uiLang === 'fa' ? 'مراجع و واژه‌نامه' : 'References & Glossary',
      icon: <Library className="w-3.5 h-3.5" />,
    },
  ] as const;

  const DirArrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <UniversityHubShell
      id="fac01-statics-mechanics-hub"
      dir={isRtl ? 'rtl' : 'ltr'}
      ariaLabel={
        uiLang === 'fa'
          ? 'مرکز علمی دانشکده استاتیک و مقاومت مصالح'
          : 'Faculty of Statics and Mechanics of Materials Academic Hub'
      }
    >
      <UniversityHubHeader
        code="CE-100"
        kickerLabel={t('مرکز علمی استاتیک و مقاومت مصالح', 'Statics & Mechanics of Materials Core Hub')}
        reviewDate={FAC01_LAST_SCIENTIFIC_REVIEW}
        reviewLabel={uiLang === 'fa' ? 'بازبینی علمی' : 'Reviewed'}
        metaSummary={
          uiLang === 'fa'
            ? `${FAC01_STATICS_TRACK.length} ماژول استاتیک · ۱۶ فصل مقاومت مصالح`
            : `${FAC01_STATICS_TRACK.length} Statics modules · 16 Mechanics chapters`
        }
        title={t(
          'نقشه یکپارچه آموزش: از جسم صلب (استاتیک) تا تحلیل تنش و پایداری (مقاومت مصالح)',
          'Unified Curriculum: From Rigid-Body Statics to Deformable-Body Mechanics'
        )}
        description={t(
          'ترتیب علمی استاندارد از بردارها و گشتاور به تعادل جسم صلب، خرپاها و هندسه مقاطع، و سپس پیوند مستقیم هر فصل مقاومت مصالح به پیش‌نیازهای استاتیکی آن.',
          'Disciplined engineering progression from vectors and moments to equilibrium, trusses, and section geometry, directly linking every Mechanics of Materials chapter to its Statics prerequisites.'
        )}
        actions={
          <>
            <UniversityGlassButton
              size="sm"
              material="tinted"
              className="bg-[#007AFF] hover:bg-[#0066D6] text-white"
              onClick={() => onOpenLesson('f1_statics_basics')}
              icon={<BookOpen className="w-3.5 h-3.5" />}
            >
              {uiLang === 'fa' ? 'شروع از استاتیک (درس ۱)' : 'Start Statics (Lesson 1)'}
            </UniversityGlassButton>
            <UniversityGlassButton
              size="sm"
              material="clear"
              tint={0.28}
              onClick={() =>
                onNavigateAsset({ kind: 'calculator', calcId: 'statics_lab', staticsMode: 'resultant' })
              }
              icon={<Calculator className="w-3.5 h-3.5" />}
            >
              {uiLang === 'fa' ? 'آزمایشگاه استاتیک' : 'Statics Lab'}
            </UniversityGlassButton>
            {onOpenMechanicsIntro && (
              <UniversityGlassButton
                size="sm"
                material="clear"
                tint={0.2}
                onClick={onOpenMechanicsIntro}
                icon={<Sparkles className="w-3.5 h-3.5" />}
              >
                {uiLang === 'fa' ? 'فصل ۰ مقاومت مصالح' : 'Ch. 0 Mechanics Intro'}
              </UniversityGlassButton>
            )}
          </>
        }
        sideSlot={
          <div className="uni-inset p-3.5 space-y-2 text-xs">
            <div className="font-bold text-[#173B59] dark:text-[#64B5FF]">
              {uiLang === 'fa' ? 'مرز علمی دو مسیر' : 'Scientific Boundary'}
            </div>
            <div className="space-y-1.5 text-[#334656] dark:text-[#CBD6DF] leading-relaxed">
              <div>
                <span className="font-bold text-[#0F273B] dark:text-white">
                  {uiLang === 'fa' ? 'استاتیک:' : 'Statics:'}
                </span>{' '}
                <RichMathText
                  text={
                    uiLang === 'fa'
                      ? 'جسم صلب، تعادل خارجی و یافتن نیروهای داخلی ($N, V, M, T$).'
                      : 'Rigid bodies, external equilibrium, and internal resultants ($N, V, M, T$).'
                  }
                />
              </div>
              <div>
                <span className="font-bold text-[#0F273B] dark:text-white">
                  {uiLang === 'fa' ? 'مقاومت مصالح:' : 'Mechanics:'}
                </span>{' '}
                {uiLang === 'fa'
                  ? 'جسم تغییرشکل‌پذیر، تنش، کرنش، خیز، کمانش و معیار شکست.'
                  : 'Deformable solids, stress, strain, deflections, buckling, and failure.'}
              </div>
            </div>
          </div>
        }
      />

      <UniversityTabBar<StaticsMechanicsHubTabId>
        tabs={hubTabs}
        activeId={activeTab}
        onChange={setActiveTab}
        ariaLabel={uiLang === 'fa' ? 'بخش‌های مرکز علمی استاتیک و مقاومت مصالح' : 'Faculty 1 core hub sections'}
        isRtl={isRtl}
      />

      {/* TAB 1: TWO-TRACK ROADMAP */}
      {activeTab === 'roadmap' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <UniversityFilterStrip<'all' | 'statics' | 'mom'>
              ariaLabel={uiLang === 'fa' ? 'فیلتر مسیر آموزشی' : 'Filter curriculum track'}
              activeId={trackFilter}
              onChange={setTrackFilter}
              options={[
                { id: 'all', label: uiLang === 'fa' ? 'هر دو مسیر (کامل)' : 'Both Tracks (Full)' },
                {
                  id: 'statics',
                  label: uiLang === 'fa' ? `مسیر الف · استاتیک (${FAC01_STATICS_TRACK.length})` : `Track A · Statics (${FAC01_STATICS_TRACK.length})`,
                },
                {
                  id: 'mom',
                  label: uiLang === 'fa' ? `مسیر ب · مقاومت مصالح (${FAC01_MOM_TRACK.length})` : `Track B · Mechanics (${FAC01_MOM_TRACK.length})`,
                },
              ]}
            />
            <div className="text-xs text-[#546778] dark:text-[#9AB0C4] font-mono-tabular">
              {uiLang === 'fa'
                ? `${activeStaticsCount} درس جامع ۱۶بخشی استاتیک فعال · ${FAC01_MOM_TRACK.length} فصل و مبحث مقاومت مصالح`
                : `${activeStaticsCount} full 16-section Statics lessons live · ${FAC01_MOM_TRACK.length} Mechanics chapters & modules`}
            </div>
          </div>

          {/* TRACK A: STATICS */}
          {(trackFilter === 'all' || trackFilter === 'statics') && (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base sm:text-lg font-extrabold text-[#0F273B] dark:text-white flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#007AFF] shrink-0" />
                  <span>
                    {t(
                      'مسیر الف · استاتیک مهندسی (پیش‌نیاز اجباری تحلیل سازه و مقاومت مصالح)',
                      'Track A · Engineering Statics (Mandatory Foundation)'
                    )}
                  </span>
                </h3>
                <span className="text-xs text-[#546778] dark:text-[#9AB0C4]">
                  {uiLang === 'fa'
                    ? 'ترتیب صحیح پیش‌نیاز: گشتاور (ST-103) پیش از تعادل جسم صلب (ST-104)'
                    : 'Canonical order: Moments (ST-103) precede Rigid-Body Equilibrium (ST-104)'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                {FAC01_STATICS_TRACK.map((mod) => {
                  const isDone = mod.subtopicId ? completedSet.has(mod.subtopicId) : false;
                  const handleLaunch = () => {
                    if (mod.target.kind === 'lesson') {
                      onOpenLesson(mod.target.lessonId);
                    } else {
                      onNavigateAsset(mod.target);
                    }
                  };
                  return (
                    <article
                      key={mod.code}
                      className="uni-inset p-4 flex flex-col justify-between gap-3 transition-colors hover:border-[#007AFF]/45"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#546778] dark:text-[#9AB0C4]">
                          <div className="flex items-center gap-1.5 font-mono-tabular">
                            <span dir="ltr" className="font-bold text-[#173B59] dark:text-[#64B5FF]">
                              {mod.code}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {mod.hasFullLesson
                                ? uiLang === 'fa'
                                  ? 'درسنامه ۱۶بخشی فعال'
                                  : 'Full 16-section lesson'
                                : uiLang === 'fa'
                                  ? 'ابزار فعال (درسنامه در فاز ۴)'
                                  : 'Tool live (Lesson in Phase 4)'}
                            </span>
                          </div>
                          {isDone && (
                            <CheckCircle2
                              className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                              aria-label={uiLang === 'fa' ? 'تکمیل شده' : 'Completed'}
                            />
                          )}
                        </div>

                        <h4 className="text-sm font-bold text-[#0F273B] dark:text-white leading-snug">
                          {langMode === 'en' ? mod.titleEn : mod.titleFa}
                        </h4>

                        <p className="text-xs text-[#455A6B] dark:text-[#B4C6D6] leading-relaxed">
                          <RichMathText text={langMode === 'en' ? mod.summaryEn : mod.summaryFa} />
                        </p>

                        <div
                          dir="ltr"
                          className="rounded-lg bg-white/80 dark:bg-[#0D1A26] border border-[#173B59]/10 dark:border-white/10 px-2.5 py-1.5 overflow-x-auto text-[#0F273B] dark:text-[#E6EDF3]"
                        >
                          <TextbookMath expr={mod.keyLatex} size="sm" />
                        </div>
                      </div>

                      <div className="pt-2 border-t uni-divider flex items-center justify-between gap-2 text-xs">
                        <span className="text-[#546778] dark:text-[#9AB0C4] truncate">
                          {mod.prereqCodes.length > 0
                            ? `${uiLang === 'fa' ? 'پیش‌نیاز:' : 'Prereq:'} ${mod.prereqCodes.join('، ')}`
                            : uiLang === 'fa'
                              ? 'نقطه شروع'
                              : 'Starting point'}
                        </span>
                        <button
                          type="button"
                          onClick={handleLaunch}
                          className="inline-flex items-center gap-1 font-bold text-[#007AFF] hover:text-[#005FCC] dark:text-[#5AC8FA] dark:hover:text-[#8AD8FF] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>
                            {mod.hasFullLesson
                              ? uiLang === 'fa'
                                ? 'مطالعه درس'
                                : 'Open Lesson'
                              : uiLang === 'fa'
                                ? 'باز کردن ابزار'
                                : 'Open Tool'}
                          </span>
                          <DirArrow className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* TRACK B: MECHANICS OF MATERIALS */}
          {(trackFilter === 'all' || trackFilter === 'mom') && (
            <div className="space-y-3.5 pt-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base sm:text-lg font-extrabold text-[#0F273B] dark:text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#007AFF] shrink-0" />
                  <span>
                    {t(
                      'مسیر ب · مقاومت مصالح (۱۶ فصل + کمانش ستون‌ها و معیارهای شکست)',
                      'Track B · Mechanics of Materials (16 Chapters + Buckling & Failure)'
                    )}
                  </span>
                </h3>
                <span className="text-xs text-[#546778] dark:text-[#9AB0C4]">
                  {uiLang === 'fa'
                    ? 'هر فصل با پیش‌نیاز استاتیکی متناظر خود متصل شده است'
                    : 'Every chapter explicitly mapped to its Statics prerequisites'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                {FAC01_MOM_TRACK.map((mod) => (
                  <article
                    key={mod.code}
                    className="uni-inset p-4 flex flex-col justify-between gap-3 transition-colors hover:border-[#007AFF]/45"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#546778] dark:text-[#9AB0C4] font-mono-tabular">
                        <div className="flex items-center gap-1.5">
                          <span dir="ltr" className="font-bold text-[#173B59] dark:text-[#64B5FF]">
                            {mod.code}
                          </span>
                          {mod.moduleCount !== undefined && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>
                                {mod.moduleCount} {uiLang === 'fa' ? 'ماژول تعاملی' : 'modules'}
                              </span>
                            </>
                          )}
                        </div>
                        <span dir="ltr" className="text-[11px]">
                          ← {mod.staticsPrereqCodes.join(' + ')}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-[#0F273B] dark:text-white leading-snug">
                        {langMode === 'en' ? mod.titleEn : mod.titleFa}
                      </h4>

                      <p className="text-xs text-[#455A6B] dark:text-[#B4C6D6] leading-relaxed">
                        <RichMathText text={langMode === 'en' ? mod.summaryEn : mod.summaryFa} />
                      </p>

                      <div
                        dir="ltr"
                        className="rounded-lg bg-white/80 dark:bg-[#0D1A26] border border-[#173B59]/10 dark:border-white/10 px-2.5 py-1.5 overflow-x-auto text-[#0F273B] dark:text-[#E6EDF3]"
                      >
                        <TextbookMath expr={mod.keyLatex} size="sm" />
                      </div>
                    </div>

                    <div className="pt-2 border-t uni-divider flex items-center justify-between gap-2 text-xs">
                      <span
                        className="text-[#546778] dark:text-[#9AB0C4] truncate"
                        title={mod.staticsPrereqCodes
                          .map((c) => staticsCodeToTitle[c]?.[uiLang] || c)
                          .join(' · ')}
                      >
                        {uiLang === 'fa' ? 'پایه استاتیک:' : 'Statics base:'}{' '}
                        {mod.staticsPrereqCodes.join('، ')}
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigateAsset(mod.target)}
                        className="inline-flex items-center gap-1 font-bold text-[#007AFF] hover:text-[#005FCC] dark:text-[#5AC8FA] dark:hover:text-[#8AD8FF] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>{uiLang === 'fa' ? 'ورود به استودیو' : 'Open Studio'}</span>
                        <DirArrow className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: UNIFIED SIGN CONVENTIONS & SI UNITS */}
      {activeTab === 'conventions' && (
        <div className="space-y-4">
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-extrabold text-[#0F273B] dark:text-white">
              {t('قرارداد علامت یکپارچه و نظم واحدهای SI در کل دانشکده', 'Unified Sign Conventions & SI Unit Discipline')}
            </h3>
            <p className="uni-muted">
              {t(
                'تمامی درسنامه‌ها، نمودارهای برش و لنگر، ماشین‌حساب‌ها و تمرین‌های تعاملی دانشکده بر مبنای همین قرارداد علامت استاندارد تنظیم شده‌اند.',
                'All lessons, shear/moment diagrams, calculators, and interactive problems in Faculty 1 strictly follow these standard conventions.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FAC01_SIGN_CONVENTIONS.map((item) => (
              <article key={item.id} className="uni-inset p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#546778] dark:text-[#9AB0C4]">
                  <span className="font-semibold text-[#173B59] dark:text-[#64B5FF]">
                    {item.domain === 'statics'
                      ? uiLang === 'fa'
                        ? 'استاتیک'
                        : 'Statics'
                      : uiLang === 'fa'
                        ? 'مقاومت مصالح'
                        : 'Mechanics of Materials'}
                  </span>
                  <span dir="ltr" className="font-mono-tabular">
                    SI: {item.siUnit}
                  </span>
                </div>

                <h4 className="text-sm sm:text-base font-bold text-[#0F273B] dark:text-white">
                  <RichMathText text={langMode === 'en' ? item.titleEn : item.titleFa} />
                </h4>

                <p className="text-xs sm:text-sm text-[#334656] dark:text-[#CBD6DF] leading-relaxed">
                  <RichMathText text={langMode === 'en' ? item.positiveRuleEn : item.positiveRuleFa} />
                </p>

                <div
                  dir="ltr"
                  className="rounded-lg bg-white/85 dark:bg-[#0D1A26] border border-[#173B59]/10 dark:border-white/10 px-3 py-2 overflow-x-auto text-[#0F273B] dark:text-[#E6EDF3]"
                >
                  <TextbookMath expr={item.latex} displayMode size="sm" />
                </div>

                <div className="text-xs text-[#6B4E16] dark:text-[#F6C86E] bg-[#FFF8EB] dark:bg-[#2A200E]/70 border border-[#D97706]/20 rounded-lg px-3 py-2 leading-relaxed">
                  <span className="font-bold">
                    {uiLang === 'fa' ? 'تله رایج مهندسی: ' : 'Common Pitfall: '}
                  </span>
                  <RichMathText text={langMode === 'en' ? item.pitfallEn : item.pitfallFa} />
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SCIENTIFIC SCOPE & FRESHMAN ORIENTATION */}
      {activeTab === 'orientation' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
            <div className="uni-inset p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
                <GraduationCap className="w-4 h-4 text-[#007AFF] shrink-0" />
                <span>{t('چرا استاتیک و مقاومت مصالح یک دانشکده واحد هستند؟', 'Why Statics & Mechanics Belong Together')}</span>
              </div>
              <p className="uni-body">
                <RichMathText
                  text={
                    langMode === 'en'
                      ? FAC01_CORE_ORIENTATION.whatAndWhyEn
                      : FAC01_CORE_ORIENTATION.whatAndWhyFa
                  }
                />
              </p>
              <p className="uni-muted pt-1">
                <RichMathText
                  text={
                    langMode === 'en'
                      ? FAC01_CORE_ORIENTATION.whatEngineerDoesEn
                      : FAC01_CORE_ORIENTATION.whatEngineerDoesFa
                  }
                />
              </p>
            </div>

            <div className="uni-inset p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
                <Lightbulb className="w-4 h-4 text-[#007AFF] shrink-0" />
                <span>{t('شهود فیزیکی در زندگی روزمره و پروژه‌های واقعی', 'Physical Intuition & Civil Applications')}</span>
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[#334656] dark:text-[#CBD6DF] list-disc ps-5 leading-relaxed">
                {(langMode === 'en'
                  ? FAC01_CORE_ORIENTATION.everydayExamplesEn
                  : FAC01_CORE_ORIENTATION.everydayExamplesFa
                ).map((ex, i) => (
                  <li key={i}>
                    <RichMathText text={ex} />
                  </li>
                ))}
              </ul>
              <div className="pt-2 border-t uni-divider text-xs text-[#455A6B] dark:text-[#A8BAC9] leading-relaxed">
                <RichMathText
                  text={
                    langMode === 'en'
                      ? FAC01_CORE_ORIENTATION.civilBranchesConnectionEn
                      : FAC01_CORE_ORIENTATION.civilBranchesConnectionFa
                  }
                />
              </div>
            </div>
          </div>

          {/* Interactive Readiness Check */}
          <div className="uni-inset p-4 sm:p-5 space-y-4">
            <div className="space-y-0.5">
              <h4 className="text-sm sm:text-base font-bold text-[#0F273B] dark:text-white">
                {t('سنجش سریع آمادگی مفهومی پیش از شروع', 'Quick Conceptual Readiness Check')}
              </h4>
              <p className="text-xs text-[#546778] dark:text-[#9AB0C4]">
                {t(
                  'پاسخ خود را انتخاب کنید تا توضیح علمی فوری نمایش داده شود.',
                  'Select an option to verify your intuition immediately.'
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {READINESS_QUIZ.map((rq, qIdx) => {
                const picked = quizAnswers[rq.id];
                const isCorrect = picked === rq.correctIndex;
                const opts = langMode === 'en' ? rq.optionsEn : rq.optionsFa;
                return (
                  <div
                    key={rq.id}
                    className="rounded-xl bg-white/80 dark:bg-[#0D1A26] border border-[#173B59]/12 dark:border-white/10 p-4 space-y-3"
                  >
                    <div className="text-sm font-bold text-[#0F273B] dark:text-white leading-snug">
                      <span className="font-mono-tabular text-[#007AFF] me-2">
                        {String(qIdx + 1).padStart(2, '0')}.
                      </span>
                      <RichMathText text={langMode === 'en' ? rq.qEn : rq.qFa} />
                    </div>
                    <div className="space-y-2">
                      {opts.map((opt, optIdx) => {
                        const selected = picked === optIdx;
                        const rightOption = optIdx === rq.correctIndex;
                        let style =
                          'border-[#173B59]/12 dark:border-white/10 bg-white dark:bg-[#122333] text-[#223546] dark:text-[#CBD6DF] hover:border-[#007AFF]/50';
                        if (picked !== undefined) {
                          if (rightOption) {
                            style =
                              'border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold';
                          } else if (selected) {
                            style =
                              'border-rose-500/60 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                          }
                        }
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [rq.id]: optIdx }))}
                            className={`w-full text-start px-3 py-2.5 rounded-lg border text-xs leading-relaxed transition-colors cursor-pointer ${style}`}
                          >
                            <RichMathText text={opt} />
                          </button>
                        );
                      })}
                    </div>
                    {picked !== undefined && (
                      <div
                        className={`text-xs rounded-lg px-3 py-2 leading-relaxed ${
                          isCorrect
                            ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-200'
                            : 'bg-amber-50 dark:bg-amber-950/35 text-amber-900 dark:text-amber-200'
                        }`}
                      >
                        <RichMathText text={langMode === 'en' ? rq.explanationEn : rq.explanationFa} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ACADEMIC BIBLIOGRAPHY & GLOSSARY */}
      {activeTab === 'library' && (
        <div className="space-y-6">
          {/* Glossary */}
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-extrabold text-[#0F273B] dark:text-white">
                {t('واژه‌نامه دوزبانه استاتیک و مقاومت مصالح', 'Bilingual Statics & Mechanics Glossary')}
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <UniversityFilterStrip<'all' | Fac01GlossaryTerm['track']>
                  ariaLabel={uiLang === 'fa' ? 'فیلتر واژه‌نامه' : 'Filter glossary'}
                  activeId={glossaryTrack}
                  onChange={setGlossaryTrack}
                  options={[
                    { id: 'all', label: uiLang === 'fa' ? 'همه' : 'All' },
                    { id: 'statics', label: uiLang === 'fa' ? 'استاتیک' : 'Statics' },
                    { id: 'mom', label: uiLang === 'fa' ? 'مقاومت مصالح' : 'Mechanics' },
                    { id: 'shared', label: uiLang === 'fa' ? 'مشترک' : 'Shared' },
                  ]}
                />
                <div className="relative min-w-[200px]">
                  <Search className="w-3.5 h-3.5 text-[#647783] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                  <input
                    type="search"
                    value={glossaryQuery}
                    onChange={(e) => setGlossaryQuery(e.target.value)}
                    placeholder={uiLang === 'fa' ? 'جستجوی اصطلاح...' : 'Search term...'}
                    aria-label={uiLang === 'fa' ? 'جستجو در واژه‌نامه استاتیک و مقاومت مصالح' : 'Search glossary'}
                    className="w-full ps-8 pe-3 py-1.5 rounded-lg text-xs bg-white dark:bg-[#0D1A26] border border-[#173B59]/15 dark:border-white/15 text-[#0F273B] dark:text-[#E6EDF3] focus:outline-none focus:ring-2 focus:ring-[#007AFF]/40"
                  />
                </div>
              </div>
            </div>

            {filteredGlossary.length === 0 ? (
              <div className="uni-inset p-5 text-center text-xs text-[#546778] dark:text-[#9AB0C4]">
                {uiLang === 'fa' ? 'اصطلاحی با این عبارت پیدا نشد.' : 'No matching glossary term found.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {filteredGlossary.map((term) => (
                  <div key={term.id} className="uni-inset p-3.5 space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-bold text-[#0F273B] dark:text-white">
                        {langMode === 'en' ? term.termEn : term.termFa}
                      </span>
                      {term.symbol && (
                        <span dir="ltr" className="text-xs text-[#007AFF] dark:text-[#64B5FF] shrink-0">
                          <TextbookMath expr={term.symbol} size="sm" />
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#546778] dark:text-[#9AB0C4] flex flex-wrap items-center gap-1.5">
                      <span>{langMode === 'en' ? term.termFa : term.termEn}</span>
                      {term.unit && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span dir="ltr" className="font-mono-tabular">
                            {term.unit}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-xs text-[#334656] dark:text-[#CBD6DF] leading-relaxed">
                      <RichMathText text={langMode === 'en' ? term.defEn : term.defFa} />
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bibliography */}
          <div className="space-y-3 pt-2 border-t uni-divider">
            <h3 className="text-base font-extrabold text-[#0F273B] dark:text-white">
              {t('مراجع بین‌المللی و استاندارد دانشگاهی دانشکده', 'Authoritative Academic References')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {FAC01_BIBLIOGRAPHY.map((bib) => (
                <div key={bib.id} className="uni-inset p-4 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-bold text-[#0F273B] dark:text-white" dir="ltr">
                      {bib.title}
                    </div>
                    <a
                      href={bib.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#007AFF] hover:text-[#005FCC] dark:text-[#5AC8FA] shrink-0 p-0.5"
                      aria-label={bib.title}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <div className="text-xs text-[#546778] dark:text-[#9AB0C4]" dir="ltr">
                    {bib.authorsOrOrg} · {bib.publisher} ({bib.year}, {bib.edition})
                  </div>
                  <p className="text-xs text-[#334656] dark:text-[#CBD6DF] leading-relaxed">
                    {langMode === 'en' ? bib.topicsEn : bib.topicsFa}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </UniversityHubShell>
  );
};
