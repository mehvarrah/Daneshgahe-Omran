import React, { memo, useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  Compass,
  ImageOff,
  Layers,
  Lightbulb,
  ListChecks,
  Maximize2,
  Sigma,
  Table2,
  Wrench,
  X,
} from 'lucide-react';
import type { ChapterRichMeta } from '../data/chapters_rich';
import { CHAPTER_FULL_LESSONS } from '../data/chapter_lessons_full';
import { FAC01_MOM_VALIDITY } from '../data/faculties/fac01/fac01_mom_validity';
import { MECHANICS_CHAPTER_VISUALS } from '../data/mechanics_chapter_visuals';
import type { LangMode } from './ChapterSandbox';
import { MechanicsChapterDiagram } from './MechanicsChapterDiagram';
import { RichMathText, TextbookMath } from './TextbookMath';
import { getImageDeliveryAttrs } from '../platform/image_asset_policy';

interface ChapterStudyGuideProps {
  chapterMeta: ChapterRichMeta;
  langMode: LangMode;
  compactHeader?: boolean;
}

type StudyTab = 'concepts' | 'method' | 'pitfalls' | 'conventions';

export const ChapterStudyGuide: React.FC<ChapterStudyGuideProps> = memo(({
  chapterMeta,
  langMode,
  compactHeader = false,
}) => {
  const [activeTab, setActiveTab] = useState<StudyTab>('concepts');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const fullLesson = CHAPTER_FULL_LESSONS[chapterMeta.id];
  const visualPack = MECHANICS_CHAPTER_VISUALS[chapterMeta.id];
  const validitySpec = FAC01_MOM_VALIDITY[chapterMeta.id];

  useEffect(() => {
    setLightboxOpen(false);
  }, [chapterMeta.id]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const tabs: { id: StudyTab; fa: string; en: string; icon: React.ReactNode }[] = [
    {
      id: 'concepts',
      fa: '۱. تصاویر، نمودارها و درسنامه',
      en: '1. Visuals, Tables & Lesson',
      icon: <BookOpen className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'method',
      fa: '۲. روش حل گام‌به‌گام',
      en: '2. Solving Workflow',
      icon: <ListChecks className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'pitfalls',
      fa: '۳. اشتباهات رایج و تله‌ها',
      en: '3. Common Pitfalls',
      icon: <AlertTriangle className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'conventions',
      fa: '۴. قرارداد علامت، فرضیات و حدود اعتبار',
      en: '4. Conventions, Limits & Apps',
      icon: <Compass className="w-3.5 h-3.5 shrink-0" />,
    },
  ];

  return (
    <section className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
      {/* Header & Reference Attribution */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E181D] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <BookOpen className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
            <span>
              {compactHeader
                ? t('درسنامه مصور، جدول و تشریح پارامترهای فصل', 'Visual Guide, Tables & Parameters')
                : t('درسنامه جامع و مصور فصل (تصویر واقعی، نمودار تحلیلی، جدول و مثال)', 'Complete Visual Chapter Guide (Lab Photo, Diagram, Tables & Theory)')}
            </span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-tabular" dir="ltr">
            {chapterMeta.code} · {chapterMeta.references}
          </div>
        </div>

        {/* Segmented Tab Controls */}
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-slate-800/80">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
 isActive
 ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs'
 : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
 }`}
 >
                {tab.icon}
                <span>{uiLang === 'fa' ? tab.fa : tab.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-5 sm:p-6">
        {activeTab === 'concepts' && (
          <div className="space-y-7">
            {/* PART 0: VISUAL LAB PHOTO & BESPOKE ENGINEERING DIAGRAM */}
            {visualPack && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-teal-800 dark:text-teal-300">
                    <Layers className="w-4 h-4 shrink-0" />
                    <span>
                      {t(
                        'بخش ۰ (بصری و شهودی): تصویر آزمایشگاهی واقعی و نمودار مفهومی فصل',
                        'Visual Atlas: Laboratory View & Conceptual Master Diagram'
                      )}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {uiLang === 'fa' ? 'برای بزرگ‌نمایی روی تصویر کلیک کنید' : 'Click photo to inspect full size'}
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                  {/* Real Engineering Photo Card */}
                  <figure className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B1722] overflow-hidden flex flex-col">
                    <div className="relative aspect-[4/3] w-full bg-slate-100 dark:bg-[#091216] overflow-hidden">
                      {!failedImages[visualPack.photo.src] ? (
                        <button
 type="button"
 onClick={() => setLightboxOpen(true)}
 aria-label={
 uiLang === 'fa'
 ? `بزرگ‌نمایی: ${visualPack.photo.titleFa}`
 : `Inspect: ${visualPack.photo.titleEn}`
 }
 className="group relative block w-full h-full cursor-zoom-in focus:outline-none"
 >
                          <img
                            src={visualPack.photo.src}
                            alt={langMode === 'en' ? visualPack.photo.titleEn : visualPack.photo.titleFa}
                            {...getImageDeliveryAttrs('below_fold_figure', 'engineering_4_3')}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [visualPack.photo.src]: true }))
                            }
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                          <span className="absolute bottom-2.5 end-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900/75 text-white text-[11px] font-semibold backdrop-blur-xs">
                            <Maximize2 className="w-3 h-3" />
                            <span>{uiLang === 'fa' ? 'بزرگ‌نمایی' : 'Inspect'}</span>
                          </span>
                        </button>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 text-center text-slate-500 dark:text-slate-400">
                          <ImageOff className="w-6 h-6 text-slate-400" />
                          <span className="text-xs font-semibold">
                            {langMode === 'en' ? visualPack.photo.titleEn : visualPack.photo.titleFa}
                          </span>
                        </div>
                      )}
                    </div>
                    <figcaption className="p-3.5 flex-1 flex flex-col justify-between gap-2 border-t border-slate-200/80 dark:border-slate-800">
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                          <RichMathText
                            text={langMode === 'en' ? visualPack.photo.titleEn : visualPack.photo.titleFa}
                          />
                        </div>
                        {langMode === 'bi' && (
                          <div className="text-[11px] text-teal-700 dark:text-teal-400 font-medium" dir="ltr">
                            <RichMathText text={visualPack.photo.titleEn} />
                          </div>
                        )}
                        <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                          <RichMathText
                            text={langMode === 'en' ? visualPack.photo.captionEn : visualPack.photo.captionFa}
                          />
                        </p>
                      </div>
                      <div className="rounded-lg bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200/70 dark:border-teal-800/60 px-2.5 py-1.5 text-[11px] text-teal-900 dark:text-teal-200 leading-relaxed">
                        <RichMathText
                          text={langMode === 'en' ? visualPack.photo.calloutEn : visualPack.photo.calloutFa}
                        />
                      </div>
                    </figcaption>
                  </figure>

                  {/* Bespoke Vector Chapter Schematic / Plot */}
                  <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B1722] p-3.5 sm:p-4 flex flex-col justify-between gap-2.5">
                    <div className="space-y-0.5">
                      <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        <RichMathText
                          text={langMode === 'en' ? visualPack.diagram.titleEn : visualPack.diagram.titleFa}
                        />
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        <RichMathText
                          text={langMode === 'en' ? visualPack.diagram.subtitleEn : visualPack.diagram.subtitleFa}
                        />
                      </div>
                    </div>

                    <div className="rounded-xl bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 p-2 overflow-hidden">
                      <MechanicsChapterDiagram chapterId={chapterMeta.id} langMode={langMode} />
                    </div>

                    <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      <RichMathText
                        text={langMode === 'en' ? visualPack.diagram.captionEn : visualPack.diagram.captionFa}
                      />
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* PART 1 (FIRST): COMPLETE PARAMETER & SYMBOL GLOSSARY */}
            {fullLesson && fullLesson.parameters.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-teal-800 dark:text-teal-300">
                    <Sigma className="w-4 h-4 shrink-0" />
                    <span>
                      {t(
                        'بخش ۱ (پیش‌نیاز): معرفی و توضیح کامل تمام پارامترها و نمادهای فصل',
                        'Part 1 (First): Complete Guide to Every Parameter & Symbol'
                      )}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
                    {uiLang === 'fa'
                      ? `${fullLesson.parameters.length} پارامتر کلیدی`
                      : `${fullLesson.parameters.length} core parameters`}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {fullLesson.parameters.map((param, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B1722] p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            dir="ltr"
                            className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#122333] border border-teal-200 dark:border-teal-800/70 text-teal-800 dark:text-teal-300 font-semibold shrink-0"
                          >
                            <TextbookMath expr={param.symbol} displayMode={false} size="sm" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                              <RichMathText text={langMode === 'en' ? param.nameEn : param.nameFa} />
                            </div>
                            {langMode === 'bi' && (
                              <div className="text-[11px] text-teal-700 dark:text-teal-400 font-medium" dir="ltr">
                                <RichMathText text={param.nameEn} />
                              </div>
                            )}
                          </div>
                        </div>

                        <span
                          dir="ltr"
                          className="text-[11px] font-mono-tabular px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 shrink-0"
                        >
                          {param.unit}
                        </span>
                      </div>

                      {langMode !== 'en' && (
                        <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                          <RichMathText text={param.roleFa} />
                        </p>
                      )}
                      {langMode !== 'fa' && (
                        <p
                          className={`leading-relaxed ${
                            langMode === 'bi'
                              ? 'text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/70 dark:border-slate-800'
                              : 'text-xs sm:text-[13px] text-slate-600 dark:text-slate-300'
                          }`}
                          dir="ltr"
                        >
                          <RichMathText text={param.roleEn} />
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PART 2: CHAPTER OVERVIEW & CORE LEARNING OBJECTIVES */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="lg:col-span-8 space-y-3">
                <div className="text-xs sm:text-sm font-bold text-teal-700 dark:text-teal-400">
                  {t('بخش ۲: تصویر کلی و مبانی فیزیکی فصل', 'Part 2: Physical Principles & Big Picture')}
                </div>

                {langMode !== 'en' && (
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    <RichMathText text={chapterMeta.overviewFa} />
                  </p>
                )}

                {langMode !== 'fa' && (
                  <p
                    className={`leading-relaxed ${
                      langMode === 'bi'
                        ? 'text-xs sm:text-sm text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/80'
                        : 'text-sm text-slate-700 dark:text-slate-200'
                    }`}
                    dir="ltr"
                  >
                    <RichMathText text={chapterMeta.overviewEn} />
                  </p>
                )}
              </div>

              <div className="lg:col-span-4 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  {t('سرفصل‌های کلیدی این فصل', 'Core Learning Objectives')}
                </div>
                <ul className="space-y-2">
                  {chapterMeta.topics.map((tp, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                      <span className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400 shrink-0">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <div className="space-y-0.5 min-w-0">
                        {langMode !== 'en' && (
                          <div className="font-medium text-slate-800 dark:text-slate-200">
                            <RichMathText text={tp.fa} />
                          </div>
                        )}
                        {langMode !== 'fa' && (
                          <div
                            className={
                              langMode === 'bi'
                                ? 'text-[11px] text-slate-500 dark:text-slate-400'
                                : 'font-medium text-slate-800 dark:text-slate-200'
                            }
                            dir="ltr"
                          >
                            <RichMathText text={tp.en} />
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* PART 2.5: STRUCTURED ENGINEERING COMPARISON & REFERENCE TABLE */}
            {visualPack && visualPack.table && (
              <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-teal-800 dark:text-teal-300">
                    <Table2 className="w-4 h-4 shrink-0" />
                    <span>
                      <RichMathText
                        text={langMode === 'en' ? visualPack.table.titleEn : visualPack.table.titleFa}
                      />
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <RichMathText
                      text={langMode === 'en' ? visualPack.table.subtitleEn : visualPack.table.subtitleFa}
                    />
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto bg-white dark:bg-[#0B1722]">
                  <table className="w-full text-xs text-start border-collapse">
                    <thead>
                      <tr className="bg-slate-100/90 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100">
                        {(langMode === 'en' ? visualPack.table.headersEn : visualPack.table.headersFa).map(
                          (hdr, hIdx) => (
                            <th key={hIdx} className="px-3.5 py-2.5 font-bold whitespace-nowrap">
                              <RichMathText text={hdr} />
                            </th>
                          )
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                      {visualPack.table.rows.map((row, rIdx) => {
                        const primaryCells = langMode === 'en' ? row.cellsEn : row.cellsFa;
                        return (
                          <tr
                            key={rIdx}
                            className={
                              row.highlight
                                ? 'bg-teal-50/45 dark:bg-teal-950/20'
                                : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/30'
                            }
                          >
                            {primaryCells.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-3.5 py-2.5 align-top leading-relaxed font-mono-tabular ${
                                  cIdx === 0
                                    ? 'font-bold text-slate-900 dark:text-white'
                                    : 'text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                <RichMathText text={cell} />
                                {langMode === 'bi' && row.cellsEn[cIdx] && cIdx === 0 && (
                                  <div
                                    className="text-[10.5px] font-normal text-teal-700 dark:text-teal-400 mt-0.5"
                                    dir="ltr"
                                  >
                                    <RichMathText text={row.cellsEn[cIdx]} />
                                  </div>
                                )}
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {(visualPack.table.noteFa || visualPack.table.noteEn) && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    <RichMathText
                      text={
                        langMode === 'en'
                          ? visualPack.table.noteEn || ''
                          : visualPack.table.noteFa || ''
                      }
                    />
                  </p>
                )}
              </div>
            )}

            {/* PART 3: STRUCTURED TEXTBOOK SUB-LESSONS */}
            {fullLesson && fullLesson.lessons.length > 0 && (
              <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="text-xs sm:text-sm font-bold text-teal-800 dark:text-teal-300">
                  {t('بخش ۳: شرح جامع درس به درس (روابط، مفاهیم و شهود مهندسی)', 'Part 3: Comprehensive Topic-by-Topic Textbook Notes')}
                </div>

                <div className="space-y-4">
                  {fullLesson.lessons.map((sec, idx) => (
                    <article
                      key={idx}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0B1722] p-5 space-y-3"
                    >
                      <div className="space-y-0.5">
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                          <RichMathText text={langMode === 'en' ? sec.titleEn : sec.titleFa} />
                        </h3>
                        {langMode === 'bi' && (
                          <div className="text-xs font-semibold text-teal-700 dark:text-teal-400" dir="ltr">
                            <RichMathText text={sec.titleEn} />
                          </div>
                        )}
                      </div>

                      {langMode !== 'en' && (
                        <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                          <RichMathText text={sec.bodyFa} />
                        </div>
                      )}

                      {langMode !== 'fa' && (
                        <div
                          className={`leading-relaxed whitespace-pre-line ${
                            langMode === 'bi'
                              ? 'text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/70 dark:border-slate-800'
                              : 'text-xs sm:text-sm text-slate-700 dark:text-slate-200'
                          }`}
                          dir="ltr"
                        >
                          <RichMathText text={sec.bodyEn} />
                        </div>
                      )}

                      {sec.formula && (
                        <div
                          dir="ltr"
                          className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 flex items-center justify-center text-teal-800 dark:text-teal-300 overflow-x-auto"
                        >
                          <TextbookMath expr={sec.formula} displayMode size="sm" defer />
                        </div>
                      )}

                      <div className="rounded-lg border border-amber-200/80 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/25 px-3.5 py-2.5 flex items-start gap-2.5">
                        <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <div className="space-y-1 text-xs leading-relaxed">
                          <span className="font-bold text-amber-800 dark:text-amber-300">
                            {uiLang === 'fa' ? 'شهود مهندسی: ' : 'Engineering Intuition: '}
                          </span>
                          {langMode !== 'en' && (
                            <span className="text-amber-950 dark:text-amber-100">
                              <RichMathText text={sec.intuitionFa} />
                            </span>
                          )}
                          {langMode === 'bi' && <span className="mx-1 text-amber-500">·</span>}
                          {langMode !== 'fa' && (
                            <span className="text-amber-900/90 dark:text-amber-200/90" dir="ltr">
                              <RichMathText text={sec.intuitionEn} />
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* PART 4: WORKED NUMERICAL EXAMPLE */}
            {fullLesson && fullLesson.workedExample && (
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/15 p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300">
                  <Calculator className="w-4 h-4 shrink-0" />
                  <span>
                    <RichMathText
                      text={
                        langMode === 'en'
                          ? fullLesson.workedExample.titleEn
                          : fullLesson.workedExample.titleFa
                      }
                    />
                  </span>
                </div>

                <div className="rounded-lg bg-white dark:bg-[#122333] border border-emerald-200/80 dark:border-emerald-900/50 p-3.5 space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {t('صورت مسئله و داده‌ها', 'Problem Statement & Given Data')}
                  </div>
                  {langMode !== 'en' && (
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      <RichMathText text={fullLesson.workedExample.givenFa} />
                    </p>
                  )}
                  {langMode !== 'fa' && (
                    <p
                      className={
                        langMode === 'bi'
                          ? 'text-xs text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800'
                          : 'text-xs sm:text-sm text-slate-700 dark:text-slate-200'
                      }
                      dir="ltr"
                    >
                      <RichMathText text={fullLesson.workedExample.givenEn} />
                    </p>
                  )}
                </div>

                <ol className="space-y-2">
                  {(langMode === 'en'
                    ? fullLesson.workedExample.stepsEn
                    : fullLesson.workedExample.stepsFa
                  ).map((step, sIdx) => (
                    <li
                      key={sIdx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                    >
                      <span className="w-5 h-5 rounded-md bg-emerald-700 text-white font-mono-tabular text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {sIdx + 1}
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <RichMathText text={step} />
                        {langMode === 'bi' && fullLesson.workedExample.stepsEn[sIdx] && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400" dir="ltr">
                            <RichMathText text={fullLesson.workedExample.stepsEn[sIdx]} />
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="rounded-lg bg-emerald-100/70 dark:bg-emerald-950/40 border border-emerald-300/70 dark:border-emerald-800/70 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                  <div>
                    <RichMathText
                      text={
                        langMode === 'en'
                          ? fullLesson.workedExample.resultEn
                          : fullLesson.workedExample.resultFa
                      }
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'method' && (
          <div className="space-y-4">
            <div className="text-xs font-bold text-teal-700 dark:text-teal-400">
              {t('الگوریتم گام‌به‌گام حل مسائل این فصل', 'Systematic Problem-Solving Recipe')}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {chapterMeta.solvingSteps.map((st, idx) => (
                <div
                  key={idx}
                  className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="w-6 h-6 rounded-md bg-teal-700 text-white font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="space-y-0.5 min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        <RichMathText text={langMode === 'en' ? st.titleEn : st.titleFa} />
                      </h3>
                      {langMode === 'bi' && (
                        <div className="text-[11px] font-semibold text-teal-700 dark:text-teal-400" dir="ltr">
                          <RichMathText text={st.titleEn} />
                        </div>
                      )}
                    </div>
                  </div>

                  {langMode !== 'en' && (
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      <RichMathText text={st.detailFa} />
                    </p>
                  )}
                  {langMode !== 'fa' && (
                    <p
                      className={`leading-relaxed ${
                        langMode === 'bi'
                          ? 'text-xs text-slate-500 dark:text-slate-400'
                          : 'text-xs sm:text-sm text-slate-600 dark:text-slate-300'
                      }`}
                      dir="ltr"
                    >
                      <RichMathText text={st.detailEn} />
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'pitfalls' && (
          <div className="space-y-4">
            <div className="text-xs font-bold text-amber-700 dark:text-amber-400">
              {t('تله‌های امتحانی و اشتباهات رایج دانشجویان (همراه با راه‌حل صحیح)', 'Common Student Pitfalls & How to Avoid Them')}
            </div>

            <div className="space-y-3">
              {chapterMeta.pitfalls.map((pf, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Common Mistake */}
                  <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/20 p-4 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-400">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>{uiLang === 'fa' ? `اشتباه رایج ${idx + 1}` : `Common Mistake ${idx + 1}`}</span>
                    </div>
                    {langMode !== 'en' && (
                      <p className="text-xs sm:text-sm text-rose-950 dark:text-rose-100 leading-relaxed">
                        <RichMathText text={pf.mistakeFa} />
                      </p>
                    )}
                    {langMode !== 'fa' && (
                      <p
                        className={
                          langMode === 'bi'
                            ? 'text-xs text-rose-700/85 dark:text-rose-300/80'
                            : 'text-xs sm:text-sm text-rose-950 dark:text-rose-100'
                        }
                        dir="ltr"
                      >
                        <RichMathText text={pf.mistakeEn} />
                      </p>
                    )}
                  </div>

                  {/* Engineering Fix */}
                  <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/20 p-4 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{uiLang === 'fa' ? 'روش صحیح مهندسی' : 'Correct Practice'}</span>
                    </div>
                    {langMode !== 'en' && (
                      <p className="text-xs sm:text-sm text-emerald-950 dark:text-emerald-100 leading-relaxed">
                        <RichMathText text={pf.fixFa} />
                      </p>
                    )}
                    {langMode !== 'fa' && (
                      <p
                        className={
                          langMode === 'bi'
                            ? 'text-xs text-emerald-700/85 dark:text-emerald-300/80'
                            : 'text-xs sm:text-sm text-emerald-950 dark:text-emerald-100'
                        }
                        dir="ltr"
                      >
                        <RichMathText text={pf.fixEn} />
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'conventions' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-teal-700 dark:text-teal-400">
                  <Compass className="w-4 h-4 shrink-0" />
                  <span>{t('قرارداد علامت، یکاها و محدودیت فرمول‌ها', 'Sign Conventions, Units & Validity Limits')}</span>
                </div>
                {langMode !== 'en' && (
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    <RichMathText text={chapterMeta.conventionsFa} />
                  </p>
                )}
                {langMode !== 'fa' && (
                  <p
                    className={
                      langMode === 'bi'
                        ? 'text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/70 dark:border-slate-800'
                        : 'text-xs sm:text-sm text-slate-700 dark:text-slate-200'
                    }
                    dir="ltr"
                  >
                    <RichMathText text={chapterMeta.conventionsEn} />
                  </p>
                )}
              </div>

              <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400">
                  <Wrench className="w-4 h-4 shrink-0" />
                  <span>{t('کاربردهای واقعی در مهندسی سازه و مکانیک', 'Real-World Engineering Applications')}</span>
                </div>
                {langMode !== 'en' && (
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    <RichMathText text={chapterMeta.applicationsFa} />
                  </p>
                )}
                {langMode !== 'fa' && (
                  <p
                    className={
                      langMode === 'bi'
                        ? 'text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/70 dark:border-slate-800'
                        : 'text-xs sm:text-sm text-slate-700 dark:text-slate-200'
                    }
                    dir="ltr"
                  >
                    <RichMathText text={chapterMeta.applicationsEn} />
                  </p>
                )}
              </div>
            </div>

            {validitySpec && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-[#007AFF]" />
                    <span>{t('فرضیات علمی حاکم بر روابط این فصل', 'Governing Engineering Assumptions')}</span>
                  </div>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 list-disc ps-5 leading-relaxed">
                    {(langMode === 'en' ? validitySpec.coreAssumptionsEn : validitySpec.coreAssumptionsFa).map(
                      (item, idx) => (
                        <li key={idx}>
                          <RichMathText text={item} />
                        </li>
                      )
                    )}
                  </ul>
                </div>

                <div className="space-y-3">
                  <div className="rounded-xl border border-amber-200/90 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 p-4 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>{t('حدود اعتبار: چه زمانی این فرمول‌ها دیگر کافی نیستند؟', 'Validity Boundary: When Simplified Formulas Break Down')}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-amber-950 dark:text-amber-100 leading-relaxed">
                      <RichMathText text={langMode === 'en' ? validitySpec.whenItBreaksEn : validitySpec.whenItBreaksFa} />
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#007AFF]/20 bg-[#007AFF]/[0.04] dark:bg-[#0A84FF]/[0.08] p-3.5 space-y-1">
                    <div className="text-xs font-bold text-[#173B59] dark:text-[#7CC4FF]">
                      {t('پیوند با گام بعدی مسیر یادگیری', 'Continuity Bridge in the Curriculum')}
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      <RichMathText text={langMode === 'en' ? validitySpec.nextBridgeEn : validitySpec.nextBridgeFa} />
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Photo Inspection Lightbox Modal */}
      {lightboxOpen && visualPack && !failedImages[visualPack.photo.src] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={langMode === 'en' ? visualPack.photo.titleEn : visualPack.photo.titleFa}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl w-full bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                <RichMathText
                  text={langMode === 'en' ? visualPack.photo.titleEn : visualPack.photo.titleFa}
                />
              </div>
              <button
 type="button"
 onClick={() => setLightboxOpen(false)}
 aria-label={uiLang === 'fa' ? 'بستن بزرگ‌نمایی' : 'Close inspection view'}
 className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
 >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-slate-950 aspect-[4/3] w-full overflow-hidden">
              <img
                src={visualPack.photo.src}
                alt={langMode === 'en' ? visualPack.photo.titleEn : visualPack.photo.titleFa}
                {...getImageDeliveryAttrs('lightbox', 'engineering_4_3')}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="p-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <RichMathText
                text={langMode === 'en' ? visualPack.photo.captionEn : visualPack.photo.captionFa}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
});
ChapterStudyGuide.displayName = 'ChapterStudyGuide';
