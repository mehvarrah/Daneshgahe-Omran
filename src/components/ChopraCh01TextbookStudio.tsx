import React, { useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  EyeOff,
  Film,
  GraduationCap,
  Layers,
  ListChecks,
  ShieldAlert,
  Table2,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import {
  CH01_ACADEMIC_REFERENCES,
  CH01_CONCEPT_CARDS,
  CH01_DERIVATIONS,
  CH01_DIAGRAM_SPECS,
  CH01_EDITION_PROVENANCE,
  CH01_SDOF_ROADMAP,
  CH01_SOLUTION_METHODS,
  type Ch01ContentTier,
  type Ch01DiagramId,
} from '../data/faculties/fac07/chopra_ch01_textbook_core';
import {
  CH01_ASSESSMENT_PROBLEMS,
  CH01_EOM_CHECKLIST,
  CH01_FORMULA_SHEET,
  CH01_MISCONCEPTIONS,
  CH01_REFERENCE_TABLES,
  CH01_SEISMIC_BRIDGE,
  CH01_WORKED_EXAMPLES,
  type Ch01ReferenceTable,
  type Ch01WorkedExample,
} from '../data/faculties/fac07/chopra_ch01_textbook_practice';
import {
  ChopraCh01ConceptMapSvg,
  ChopraCh01DiagramCard,
} from './ChopraCh01EngineeringDiagrams';
import { ChopraCh01InteractiveAnimations } from './ChopraCh01InteractiveAnimations';
import { RichMathText, TextbookMath } from './TextbookMath';

interface Props {
  langMode: LangMode;
}

type StudioTab =
  | 'textbook'
  | 'animations'
  | 'diagrams_tables'
  | 'seismic_clinic'
  | 'synthesis';

interface PartMeta {
  part: number;
  sec: string;
  titleFa: string;
  titleEn: string;
  diagrams: readonly Ch01DiagramId[];
}

const CHAPTER_PARTS: readonly PartMeta[] = [
  {
    part: 1,
    sec: '§1.1',
    titleFa: 'بخش اول: شناخت سازه‌های ساده و ماهیت مسئله دینامیکی',
    titleEn: 'Part 1: Simple Structures & Dynamic vs. Static Mechanics',
    diagrams: ['real_vs_ideal'],
  },
  {
    part: 2,
    sec: '§1.2',
    titleFa: 'بخش دوم: سیستم‌های یک درجه آزادی (SDOF) و هنر ایده‌آل‌سازی',
    titleEn: 'Part 2: Single-Degree-of-Freedom Systems & Idealization',
    diagrams: ['sdof_vs_mdof'],
  },
  {
    part: 3,
    sec: '§1.3 + App. 1',
    titleFa: 'بخش سوم: رابطه نیرو–تغییرمکان، سختی جانبی و ضمیمه ۱',
    titleEn: 'Part 3: Force–Displacement Relations, Lateral Stiffness & Appendix 1',
    diagrams: ['force_disp_suite'],
  },
  {
    part: 4,
    sec: '§1.4',
    titleFa: 'بخش چهارم: نیروی میرایی و اتلاف انرژی مکانیکی',
    titleEn: 'Part 4: Damping Force & Viscous Energy Dissipation',
    diagrams: ['damping_velocity'],
  },
  {
    part: 5,
    sec: '§1.5',
    titleFa: 'بخش پنجم: معادله حرکت تحت نیروی خارجی (دالامبر و نیوتن)',
    titleEn: 'Part 5: Equation of Motion Under External Dynamic Force',
    diagrams: ['msd_complete', 'fbd_external_forces'],
  },
  {
    part: 6,
    sec: '§1.6',
    titleFa: 'بخش ششم: سیستم جرم–فنر–میراگر و بارهای زمان‌متغیر',
    titleEn: 'Part 6: Mass–Spring–Damper System & Dynamic Load vs. Response',
    diagrams: ['load_vs_response'],
  },
  {
    part: 7,
    sec: '§1.7',
    titleFa: 'بخش هفتم: معادله حرکت تحت تحریک پایه و زلزله',
    titleEn: 'Part 7: Equation of Motion for Earthquake Ground Motion',
    diagrams: ['base_excitation_coords'],
  },
  {
    part: 8,
    sec: '§1.8',
    titleFa: 'بخش هشتم: بیان کامل مسئله دینامیک سازه‌ها و نیروهای اعضا',
    titleEn: 'Part 8: Complete Problem Statement & Internal Element Forces',
    diagrams: ['problem_flowchart'],
  },
  {
    part: 9,
    sec: '§1.9',
    titleFa: 'بخش نهم: ترکیب پاسخ استاتیکی و دینامیکی و مرز اصل برهم‌نهی',
    titleEn: 'Part 9: Combining Static & Dynamic Responses and Superposition Limits',
    diagrams: ['static_dynamic_combo'],
  },
  {
    part: 10,
    sec: '§1.10',
    titleFa: 'بخش دهم: مقایسه جامع روش‌های حل معادله دیفرانسیل حرکت',
    titleEn: 'Part 10: Methods of Solution of the Differential Equation',
    diagrams: [],
  },
  {
    part: 11,
    sec: '§1.11',
    titleFa: 'بخش یازدهم: سازماندهی مطالعه سیستم‌های SDOF (نقشه راه فصل‌های ۲ تا ۸)',
    titleEn: 'Part 11: Study of SDOF Systems — Part I Organization (Ch. 2–8)',
    diagrams: [],
  },
];

function tierText(tier: Ch01ContentTier, isFa: boolean): { label: string; cls: string } {
  if (tier === 'core_chopra') {
    return {
      label: isFa ? 'متن اصلی چوپرا' : 'Core Chopra',
      cls: 'text-sky-700 dark:text-sky-300',
    };
  }
  if (tier === 'supplementary') {
    return {
      label: isFa ? 'توضیح تکمیلی دانشگاهی' : 'Supplementary Theory',
      cls: 'text-emerald-700 dark:text-emerald-300',
    };
  }
  return {
    label: isFa ? 'مبحث پیشرفته' : 'Advanced Insight',
    cls: 'text-amber-700 dark:text-amber-300',
  };
}

const ReferenceTableBlock: React.FC<{ table: Ch01ReferenceTable; isFa: boolean }> = ({ table, isFa }) => (
  <div className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white/95 dark:bg-slate-900/75 overflow-hidden">
    <div className="px-4 py-3 border-b border-slate-200/75 dark:border-slate-700/65">
      <div className="text-[11px] font-bold text-sky-700 dark:text-sky-300">
        {isFa ? table.numberFa : table.numberEn}
      </div>
      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
        <RichMathText text={isFa ? table.titleFa : table.titleEn} />
      </h4>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-xs sm:text-[13px] border-collapse">
        <thead>
          <tr className="bg-slate-50/90 dark:bg-slate-800/75 border-b border-slate-200 dark:border-slate-700">
            {(isFa ? table.headersFa : table.headersEn).map((h, i) => (
              <th
                key={i}
                className="px-3.5 py-2.5 text-start font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap"
              >
                <RichMathText text={h} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
          {table.rows.map((row, rIdx) => (
            <tr
              key={rIdx}
              className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
            >
              {(isFa ? row.cellsFa : row.cellsEn).map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className={`px-3.5 py-2.5 leading-relaxed align-top ${
                    cIdx === 0
                      ? 'font-semibold text-slate-900 dark:text-slate-100'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <RichMathText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const WorkedExampleCard: React.FC<{ ex: Ch01WorkedExample; isFa: boolean }> = ({ ex, isFa }) => {
  const [expanded, setExpanded] = useState(true);

  return (
    <article className="rounded-2xl border border-emerald-200/85 dark:border-emerald-800/65 bg-emerald-50/35 dark:bg-emerald-950/20 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="w-full px-4 py-3.5 flex items-start justify-between gap-3 text-start hover:bg-emerald-50/70 dark:hover:bg-emerald-950/35 transition-colors cursor-pointer"
      >
        <div className="min-w-0 space-y-0.5">
          <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
            <Calculator className="w-3.5 h-3.5 shrink-0" />
            <span>{ex.code}</span>
          </div>
          <h4 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100 leading-snug">
            <RichMathText text={isFa ? ex.titleFa : ex.titleEn} />
          </h4>
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 shrink-0 text-slate-500 mt-1" />
        ) : (
          <ChevronDown className="w-4 h-4 shrink-0 text-slate-500 mt-1" />
        )}
      </button>

      {expanded && (
        <div className="px-4 pb-4 pt-1 space-y-3 border-t border-emerald-200/60 dark:border-emerald-800/50 text-xs sm:text-[13.5px]">
          <p className="text-slate-800 dark:text-slate-200 leading-[1.85]">
            <RichMathText text={isFa ? ex.problemStatementFa : ex.problemStatementEn} />
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl bg-white/85 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/70 p-3">
              <div className="font-bold text-slate-800 dark:text-slate-200 mb-1">
                {isFa ? 'داده‌های مسئله (SI)' : 'Given Data (SI)'}
              </div>
              <ul className="list-disc ps-4 space-y-1 text-slate-700 dark:text-slate-300">
                {(isFa ? ex.givenDataFa : ex.givenDataEn).map((g, i) => (
                  <li key={i}><RichMathText text={g} /></li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-white/85 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/70 p-3">
              <div className="font-bold text-slate-800 dark:text-slate-200 mb-1">
                {isFa ? 'فرضیات مهندسی' : 'Engineering Assumptions'}
              </div>
              <ul className="list-disc ps-4 space-y-1 text-slate-700 dark:text-slate-300">
                {(isFa ? ex.assumptionsFa : ex.assumptionsEn).map((a, i) => (
                  <li key={i}><RichMathText text={a} /></li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-xl bg-white/90 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-700/70 px-3 py-2 overflow-x-auto">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
              {isFa ? 'روابط حاکم' : 'Governing Equations'}
            </div>
            <TextbookMath expr={ex.equationsTex} displayMode size="sm" />
          </div>

          <div className="space-y-2">
            {ex.steps.map((st, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-white/90 dark:bg-slate-900/75 border border-slate-200/75 dark:border-slate-700/65 p-3 space-y-1.5"
              >
                <div className="text-xs font-bold text-sky-800 dark:text-sky-300">
                  <RichMathText text={isFa ? st.titleFa : st.titleEn} />
                </div>
                <div className="overflow-x-auto">
                  <TextbookMath expr={st.tex} displayMode size="sm" />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-emerald-100/70 dark:bg-emerald-950/50 border border-emerald-300/80 dark:border-emerald-700/70 p-3 space-y-1.5">
            <div className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
              {isFa ? 'پاسخ نهایی: ' : 'Final Answer: '}
              <span className="font-normal">
                <RichMathText text={isFa ? ex.finalAnswerFa : ex.finalAnswerEn} />
              </span>
            </div>
            <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              <strong className="text-slate-900 dark:text-slate-100">
                {isFa ? 'تفسیر مهندسی: ' : 'Engineering Interpretation: '}
              </strong>
              <RichMathText text={isFa ? ex.interpretationFa : ex.interpretationEn} />
            </div>
          </div>
        </div>
      )}
    </article>
  );
};

export const ChopraCh01TextbookStudio: React.FC<Props> = ({ langMode }) => {
  const isFa = langMode !== 'en';
  const [activeTab, setActiveTab] = useState<StudioTab>('textbook');
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});
  const [showProvenance, setShowProvenance] = useState(false);

  const toggleSolution = (id: string) => {
    setOpenSolutions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const allSolutionsOpen = CH01_ASSESSMENT_PROBLEMS.every((p) => openSolutions[p.id]);
  const toggleAllSolutions = () => {
    if (allSolutionsOpen) {
      setOpenSolutions({});
    } else {
      const next: Record<string, boolean> = {};
      for (const p of CH01_ASSESSMENT_PROBLEMS) next[p.id] = true;
      setOpenSolutions(next);
    }
  };

  const tabs: ReadonlyArray<{ id: StudioTab; labelFa: string; labelEn: string; icon: React.ReactNode }> = [
    { id: 'textbook', labelFa: 'درس‌نامه جامع (۱۱ بخش)', labelEn: 'Full Monograph (11 Parts)', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'animations', labelFa: '۷ انیمیشن علمی تعاملی', labelEn: '7 Scientific Animations', icon: <Film className="w-4 h-4" /> },
    { id: 'diagrams_tables', labelFa: '۱۰ نگاره و ۹ جدول مرجع', labelEn: '10 Diagrams & 9 Tables', icon: <Table2 className="w-4 h-4" /> },
    { id: 'seismic_clinic', labelFa: 'پل زلزله و ۱۱ خطای رایج', labelEn: 'Seismic Bridge & 11 Pitfalls', icon: <ShieldAlert className="w-4 h-4" /> },
    { id: 'synthesis', labelFa: 'جمع‌بندی، فرمول‌ها و آزمون', labelEn: 'Synthesis, Formulas & Exam', icon: <GraduationCap className="w-4 h-4" /> },
  ];

  const symbolsTable = CH01_REFERENCE_TABLES.find((t) => t.id === 'tbl9_symbols_si');

  return (
    <section
      data-testid="chopra-ch01-textbook-studio"
      dir={isFa ? 'rtl' : 'ltr'}
      className="scroll-mt-24 rounded-3xl border border-slate-200/85 dark:border-slate-700/75 bg-white/90 dark:bg-slate-900/75 shadow-sm overflow-hidden"
    >
      {/* Editorial Monograph Header */}
      <header className="px-5 sm:px-7 py-5 sm:py-6 border-b border-slate-200/80 dark:border-slate-700/75 bg-gradient-to-br from-sky-50/80 via-white to-slate-50/70 dark:from-slate-900 dark:via-slate-900/95 dark:to-sky-950/30 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
          <div className="font-bold text-sky-800 dark:text-sky-300 flex items-center gap-1.5">
            <BookMarked className="w-4 h-4 shrink-0" />
            <span>
              {isFa
                ? 'درس‌نامه مستقل دانشگاهی · دینامیک سازه‌ها (چوپرا — فصل اول، بخش‌های ۱.۱ تا ۱.۱۱ + ضمیمه ۱)'
                : 'Independent University Monograph · Chopra Chapter 1 (Sec. 1.1–1.11 + Appendix 1)'}
            </span>
          </div>
          <span className="font-medium">
            {isFa ? '۷ انیمیشن · ۱۰ نگاره · ۹ جدول · ۷ مثال SI' : '7 Animations · 10 Figures · 9 Tables · 7 SI Examples'}
          </span>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white leading-tight">
            {isFa
              ? 'معادلات حرکت، بیان مسئله و روش‌های حل (تألیف مجدد و توسعه آموزشی)'
              : 'Equations of Motion, Problem Statement, and Solution Methods'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-4xl">
            {isFa ? CH01_EDITION_PROVENANCE.scopeFa : CH01_EDITION_PROVENANCE.scopeEn}
          </p>
        </div>

        {/* Navigation Tabs + Quick Jump to Preserved El Centro Lab */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <nav aria-label="Chapter 1 Monograph Sections" className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  data-testid={`ch01-tab-${tab.id}`}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-[13px] font-bold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                      : 'bg-white/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                  }`}
                >
                  {tab.icon}
                  <span>{isFa ? tab.labelFa : tab.labelEn}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => {
              if (typeof document !== 'undefined') {
                document.getElementById('ch01-preserved-lab')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }}
            data-testid="ch01-jump-to-lab"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-emerald-300/85 dark:border-emerald-700/70 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/50 transition-colors cursor-pointer"
          >
            <span>{isFa ? 'آزمایشگاه زنده El Centro و پوش‌آور ↓' : 'Live El Centro & Pushover Lab ↓'}</span>
          </button>
        </div>
      </header>

      {/* Tab Panel Body */}
      <div className="p-5 sm:p-7 space-y-8">
        {/* ================================================================ */}
        {/* TAB 1: FULL 11-PART UNIVERSITY MONOGRAPH                         */}
        {/* ================================================================ */}
        {activeTab === 'textbook' && (
          <div className="space-y-8" data-testid="ch01-panel-textbook">
            {/* Edition Alignment & Academic Provenance Drawer */}
            <div className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-slate-50/75 dark:bg-slate-900/60 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowProvenance((v) => !v)}
                className="w-full px-4 py-3 flex items-center justify-between gap-2 text-start hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                  <Compass className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                  <span>{isFa ? CH01_EDITION_PROVENANCE.editionLabelFa : CH01_EDITION_PROVENANCE.editionLabelEn}</span>
                </div>
                {showProvenance ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
              </button>

              {showProvenance && (
                <div className="px-4 pb-4 pt-2 border-t border-slate-200/70 dark:border-slate-700/70 space-y-4 text-xs sm:text-[13px]">
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    <RichMathText text={isFa ? CH01_EDITION_PROVENANCE.differencesFa : CH01_EDITION_PROVENANCE.differencesEn} />
                  </p>

                  {/* 12-item Subsection Map */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {CH01_EDITION_PROVENANCE.subsectionMap.map((s) => {
                      const t = tierText(s.tier, isFa);
                      return (
                        <div
                          key={s.sec}
                          className="rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white/90 dark:bg-slate-900/80 p-2.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                            <span className="text-sky-700 dark:text-sky-300">{s.sec}</span>
                            <span className={t.cls}>{t.label}</span>
                          </div>
                          <div className="font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                            <RichMathText text={isFa ? s.titleFa : s.titleEn} />
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            <RichMathText text={isFa ? s.titleEn : s.titleFa} />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* 6 Academic References */}
                  <div className="space-y-1.5">
                    <div className="font-bold text-slate-900 dark:text-slate-100">
                      {isFa ? 'منابع علمی معتبر برای اعتبارسنجی و تعمیق مطالب' : 'Validated Academic References'}
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {CH01_ACADEMIC_REFERENCES.map((ref, idx) => (
                        <li key={idx} className="leading-relaxed">
                          <span className="font-bold text-slate-900 dark:text-slate-100" dir="ltr">{ref.citation}</span>
                          {' — '}
                          {isFa ? ref.roleFa : ref.roleEn}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            {/* All 11 Sequential Parts */}
            {CHAPTER_PARTS.map((pm) => {
              const concepts = CH01_CONCEPT_CARDS.filter((c) => c.partNumber === pm.part);
              const derivations = CH01_DERIVATIONS.filter((d) => d.partNumber === pm.part);
              const examples = CH01_WORKED_EXAMPLES.filter((e) => e.partNumber === pm.part);

              return (
                <section key={pm.part} className="space-y-4 pt-4 border-t border-slate-200/80 dark:border-slate-800 first:border-t-0 first:pt-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-lg sm:text-xl font-extrabold text-slate-950 dark:text-white leading-snug">
                      {isFa ? pm.titleFa : pm.titleEn}
                    </h3>
                    <span dir="ltr" className="text-xs font-bold text-sky-700 dark:text-sky-300 font-mono">
                      {pm.sec} · {isFa ? pm.titleEn : pm.titleFa}
                    </span>
                  </div>

                  {/* Concept Cards */}
                  {concepts.length > 0 && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                      {concepts.map((card) => {
                        const t = tierText(card.tier, isFa);
                        return (
                          <article
                            key={card.id}
                            className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white/95 dark:bg-slate-900/70 p-4 space-y-2"
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h4 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100">
                                <RichMathText text={isFa ? card.titleFa : card.titleEn} />
                              </h4>
                              <span className={`text-[11px] font-bold ${t.cls}`}>{t.label}</span>
                            </div>
                            <p className="text-xs sm:text-[13.5px] text-slate-700 dark:text-slate-300 leading-[1.9]">
                              <RichMathText text={isFa ? card.bodyFa : card.bodyEn} />
                            </p>
                          </article>
                        );
                      })}
                    </div>
                  )}

                  {/* Gap-Free Step-by-Step Derivations */}
                  {derivations.map((drv) => {
                    const t = tierText(drv.tier, isFa);
                    return (
                      <div
                        key={drv.id}
                        className="rounded-2xl border border-sky-200/85 dark:border-sky-800/65 bg-sky-50/40 dark:bg-sky-950/25 p-4 sm:p-5 space-y-4"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h4 className="text-sm sm:text-base font-extrabold text-slate-950 dark:text-white">
                            <RichMathText text={isFa ? drv.titleFa : drv.titleEn} />
                          </h4>
                          <span className={`text-[11px] font-bold ${t.cls}`}>{t.label}</span>
                        </div>

                        <p className="text-xs sm:text-[13.5px] text-slate-700 dark:text-slate-300 leading-[1.85]">
                          <strong className="text-slate-900 dark:text-slate-100">
                            {isFa ? 'مفهوم فیزیکی: ' : 'Physical Principle: '}
                          </strong>
                          <RichMathText text={isFa ? drv.physicalConceptFa : drv.physicalConceptEn} />
                        </p>

                        <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                          <span className="font-bold text-slate-900 dark:text-slate-100">
                            {isFa ? 'فرضیات: ' : 'Assumptions: '}
                          </span>
                          <RichMathText text={(isFa ? drv.assumptionsFa : drv.assumptionsEn).join(' · ')} />
                        </div>

                        <div className="space-y-2.5">
                          {drv.steps.map((st, sIdx) => (
                            <div
                              key={sIdx}
                              className="rounded-xl bg-white/95 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-700/70 p-3 space-y-1.5"
                            >
                              <div className="text-xs font-bold text-sky-800 dark:text-sky-300">
                                <RichMathText text={isFa ? st.labelFa : st.labelEn} />
                              </div>
                              <div className="overflow-x-auto">
                                <TextbookMath expr={st.tex} displayMode size="sm" />
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="rounded-xl bg-sky-100/75 dark:bg-sky-950/60 border border-sky-300/80 dark:border-sky-700/70 p-3 overflow-x-auto">
                          <div className="text-[11px] font-bold text-sky-900 dark:text-sky-200 mb-1">
                            {isFa ? 'نتیجه نهایی استخراج' : 'Final Derived Law'}
                          </div>
                          <TextbookMath expr={drv.finalResultTex} displayMode size="sm" />
                        </div>

                        {/* Parameter & SI Unit Table */}
                        <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white/90 dark:bg-slate-900/75">
                          <table className="w-full text-xs border-collapse">
                            <thead>
                              <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700">
                                <th className="px-3 py-2 text-start font-bold">{isFa ? 'نماد' : 'Symbol'}</th>
                                <th className="px-3 py-2 text-start font-bold">{isFa ? 'معنی فیزیکی' : 'Physical Meaning'}</th>
                                <th className="px-3 py-2 text-start font-bold">{isFa ? 'واحد SI' : 'SI Unit'}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                              {drv.parameters.map((p, pIdx) => (
                                <tr key={pIdx}>
                                  <td className="px-3 py-2 font-mono"><TextbookMath expr={p.symbolTex} displayMode={false} size="xs" /></td>
                                  <td className="px-3 py-2 text-slate-700 dark:text-slate-300">
                                    <RichMathText text={isFa ? p.meaningFa : p.meaningEn} />
                                  </td>
                                  <td className="px-3 py-2 font-mono text-slate-600 dark:text-slate-400" dir="ltr">
                                    <RichMathText text={p.unit} />
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                          <strong>{isFa ? 'محدودیت و دامنه اعتبار: ' : 'Scope & Limitations: '}</strong>
                          <RichMathText text={isFa ? drv.limitationsFa : drv.limitationsEn} />
                        </p>
                      </div>
                    );
                  })}

                  {/* Part 10 Dedicated Solution Methods Grid */}
                  {pm.part === 10 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {CH01_SOLUTION_METHODS.map((m) => {
                        const t = tierText(m.tier, isFa);
                        return (
                          <article
                            key={m.id}
                            className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white/95 dark:bg-slate-900/75 p-4 space-y-2.5 text-xs sm:text-[13px]"
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                <RichMathText text={isFa ? m.nameFa : m.nameEn} />
                              </h4>
                              <span className={`text-[11px] font-bold ${t.cls}`}>{t.label}</span>
                            </div>
                            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                              <RichMathText text={isFa ? m.logicFa : m.logicEn} />
                            </p>
                            <div className="grid grid-cols-1 gap-1 text-xs">
                              <div className="text-emerald-800 dark:text-emerald-300">
                                <strong>{isFa ? 'مزایا: ' : 'Strengths: '}</strong>
                                <RichMathText text={isFa ? m.strengthsFa : m.strengthsEn} />
                              </div>
                              <div className="text-amber-800 dark:text-amber-300">
                                <strong>{isFa ? 'محدودیت: ' : 'Limitations: '}</strong>
                                <RichMathText text={isFa ? m.limitationsFa : m.limitationsEn} />
                              </div>
                            </div>
                            <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/75 dark:border-slate-800 p-2.5 space-y-1 overflow-x-auto">
                              <div className="text-[11px] text-slate-600 dark:text-slate-400">
                                <RichMathText text={isFa ? m.miniExampleFa : m.miniExampleEn} />
                              </div>
                              <TextbookMath expr={m.miniTex} displayMode size="sm" />
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}

                  {/* Part 11 Dedicated Part I Roadmap (Chapters 2–8) */}
                  {pm.part === 11 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {CH01_SDOF_ROADMAP.map((node) => (
                        <div
                          key={node.chapter}
                          className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white/95 dark:bg-slate-900/75 p-4 space-y-2"
                        >
                          <div className="text-xs font-extrabold text-sky-700 dark:text-sky-300">
                            {node.chapter} · <RichMathText text={isFa ? node.titleEn : node.titleFa} />
                          </div>
                          <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                            <RichMathText text={isFa ? node.titleFa : node.titleEn} />
                          </div>
                          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                            <RichMathText text={isFa ? node.buildsOnCh1Fa : node.buildsOnCh1En} />
                          </p>
                          <div className="pt-1 overflow-x-auto">
                            <TextbookMath expr={node.governingTex} displayMode={false} size="xs" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Inline Vector Diagrams for this Part */}
                  {pm.diagrams.length > 0 && (
                    <div className={`grid grid-cols-1 ${pm.diagrams.length > 1 ? 'xl:grid-cols-2' : ''} gap-4`}>
                      {pm.diagrams.map((dId) => (
                        <ChopraCh01DiagramCard key={dId} id={dId} isFa={isFa} compact />
                      ))}
                    </div>
                  )}

                  {/* Independent Worked Numerical Examples for this Part */}
                  {examples.length > 0 && (
                    <div className="space-y-3">
                      {examples.map((ex) => (
                        <WorkedExampleCard key={ex.id} ex={ex} isFa={isFa} />
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 2: 7 INTERACTIVE SCIENTIFIC ANIMATIONS                       */}
        {/* ================================================================ */}
        {activeTab === 'animations' && (
          <div className="space-y-4" data-testid="ch01-panel-animations">
            <div className="rounded-2xl border border-sky-200/80 dark:border-sky-800/60 bg-sky-50/60 dark:bg-sky-950/30 px-4 py-3 text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
              <strong className="text-sky-900 dark:text-sky-200">
                {isFa ? 'تکمیل آزمایشگاه زنده El Centro: ' : 'Complementing the Live El Centro Studio: '}
              </strong>
              {isFa
                ? 'آزمایشگاه شبیه‌سازی زنده El Centro 1940، ویجت هیسترزیس پوش‌آور، ۱۰ اپیزود و ۴ تابلوی گرافیکی در پنل آزمایشگاه زنده همین فصل (بلافاصله زیر درس‌نامه) به‌طور کامل حفظ شده‌اند. در اینجا هر ۷ انیمیشن علمی اختصاصی فصل اول همراه با اسلایدرهای زنده و شناسنامه ۱۲بندی آموزشی در اختیار شماست.'
                : 'The flagship El Centro 1940 Newmark simulator, hysteresis pushover lab, 10 episodes, and 4 studio plates remain preserved right below this monograph. Explore all 7 Chapter 1 physics animations and their 12-item educational storyboards here.'}
            </div>
            <ChopraCh01InteractiveAnimations langMode={langMode} />
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 3: 10 ENGINEERING DIAGRAMS & 9 REFERENCE TABLES              */}
        {/* ================================================================ */}
        {activeTab === 'diagrams_tables' && (
          <div className="space-y-8" data-testid="ch01-panel-diagrams">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                <h3 className="text-lg font-extrabold text-slate-950 dark:text-white">
                  {isFa ? 'گالری کامل ۱۰ نگاره برداری مهندسی فصل اول' : 'Complete Gallery of 10 Engineering Vector Figures'}
                </h3>
              </div>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {CH01_DIAGRAM_SPECS.map((spec) => (
                  <ChopraCh01DiagramCard key={spec.id} id={spec.id} isFa={isFa} />
                ))}
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Table2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-lg font-extrabold text-slate-950 dark:text-white">
                  {isFa ? '۹ جدول مقایسه‌ای و مرجع آموزشی فصل اول' : 'All 9 Comparative Engineering Reference Tables'}
                </h3>
              </div>
              <div className="space-y-4">
                {CH01_REFERENCE_TABLES.map((tbl) => (
                  <ReferenceTableBlock key={tbl.id} table={tbl} isFa={isFa} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 4: EARTHQUAKE BRIDGE (7 Q&A) & 11 MISCONCEPTIONS CLINIC      */}
        {/* ================================================================ */}
        {activeTab === 'seismic_clinic' && (
          <div className="space-y-8" data-testid="ch01-panel-clinic">
            {/* 7 Core Earthquake Engineering Questions */}
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-extrabold text-slate-950 dark:text-white">
                  {isFa ? 'پل فصل اول به مهندسی زلزله (۷ پرسش راهبردی)' : 'Earthquake Engineering Bridge (7 Core Questions)'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {isFa
                    ? 'چگونه هر مفهوم بنیادی فصل اول مستقیماً در رفتار، آسیب‌پذیری و طراحی لرزه‌ای ساختمان‌ها نقش ایفا می‌کند.'
                    : 'How every fundamental Chapter 1 concept directly governs seismic demand, damage, and design.'}
                </p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                {CH01_SEISMIC_BRIDGE.map((item, idx) => (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white/95 dark:bg-slate-900/75 p-4 space-y-2.5"
                  >
                    <div className="text-xs font-bold text-sky-700 dark:text-sky-300">
                      {isFa ? `پرسش راهبردی ${idx + 1}` : `Seismic Principle ${idx + 1}`}
                    </div>
                    <h4 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      <RichMathText text={isFa ? item.questionFa : item.questionEn} />
                    </h4>
                    <p className="text-xs sm:text-[13.5px] text-slate-700 dark:text-slate-300 leading-[1.85]">
                      <RichMathText text={isFa ? item.answerFa : item.answerEn} />
                    </p>
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/75 dark:border-slate-800 px-3 py-2 overflow-x-auto">
                      <TextbookMath expr={item.keyEquationTex} displayMode={false} size="xs" />
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* 11-Item Student Misconceptions Clinic */}
            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                <h3 className="text-lg font-extrabold text-slate-950 dark:text-white">
                  {isFa ? 'کلینیک ۱۱ اشتباه و کژفهمی رایج دانشجویان در فصل اول' : 'Clinic of 11 Common Student Misconceptions'}
                </h3>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                {CH01_MISCONCEPTIONS.map((m) => (
                  <article
                    key={m.id}
                    className="rounded-2xl border border-amber-200/85 dark:border-amber-800/60 bg-amber-50/30 dark:bg-amber-950/15 p-4 space-y-2.5 text-xs sm:text-[13px]"
                  >
                    <div className="font-extrabold text-slate-950 dark:text-white text-sm">
                      {m.number}. <RichMathText text={isFa ? m.titleFa : m.titleEn} />
                    </div>
                    <div className="rounded-xl bg-red-50/80 dark:bg-red-950/35 border border-red-200/75 dark:border-red-900/60 p-2.5 text-red-900 dark:text-red-200 leading-relaxed">
                      <strong>{isFa ? 'تصور نادرست: ' : 'Wrong Intuition: '}</strong>
                      <RichMathText text={isFa ? m.wrongFa : m.wrongEn} />
                    </div>
                    <div className="rounded-xl bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200/75 dark:border-emerald-900/60 p-2.5 text-emerald-950 dark:text-emerald-200 leading-relaxed">
                      <strong>{isFa ? 'توضیح علمی صحیح: ' : 'Correct Physics: '}</strong>
                      <RichMathText text={isFa ? m.correctFa : m.correctEn} />
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      <strong>{isFa ? 'مثال عینی: ' : 'Concrete Example: '}</strong>
                      <RichMathText text={isFa ? m.exampleFa : m.exampleEn} />
                    </p>
                    <p className="text-sky-800 dark:text-sky-300 font-medium leading-relaxed">
                      <strong>{isFa ? 'قاعده پیشگیری: ' : 'Avoidance Rule: '}</strong>
                      <RichMathText text={isFa ? m.avoidanceFa : m.avoidanceEn} />
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 5: SYNTHESIS, FORMULA SHEET, CHECKLIST & ASSESSMENT          */}
        {/* ================================================================ */}
        {activeTab === 'synthesis' && (
          <div className="space-y-8" data-testid="ch01-panel-synthesis">
            {/* Visual Concept Map */}
            <ChopraCh01ConceptMapSvg isFa={isFa} />

            {/* Formula Cheat Sheet */}
            <div className="space-y-3">
              <h3 className="text-lg font-extrabold text-slate-950 dark:text-white">
                {isFa ? 'برگه فرمول‌های کلیدی فصل اول (Formula Cheat Sheet)' : 'Chapter 1 Key Formula Sheet'}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {CH01_FORMULA_SHEET.map((f, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white/95 dark:bg-slate-900/75 p-3.5 space-y-1.5"
                  >
                    <div className="text-[11px] font-bold text-sky-700 dark:text-sky-300">
                      {isFa ? f.groupFa : f.groupEn} · <RichMathText text={isFa ? f.labelFa : f.labelEn} />
                    </div>
                    <div className="overflow-x-auto py-1">
                      <TextbookMath expr={f.tex} displayMode size="sm" />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      <RichMathText text={isFa ? f.noteFa : f.noteEn} />
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 7-Step EOM Derivation Checklist */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <ListChecks className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-lg font-extrabold text-slate-950 dark:text-white">
                  {isFa ? 'چک‌لیست ۷گامه استخراج بدون خطای معادله حرکت' : '7-Step Error-Free EOM Derivation Checklist'}
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {CH01_EOM_CHECKLIST.map((item) => (
                  <div
                    key={item.step}
                    className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-slate-50/75 dark:bg-slate-900/60 p-3.5 space-y-1"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        <RichMathText text={isFa ? `گام ${item.step}: ${item.titleFa}` : `Step ${item.step}: ${item.titleEn}`} />
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      <RichMathText text={isFa ? item.detailFa : item.detailEn} />
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Symbols & SI Units Reference */}
            {symbolsTable && <ReferenceTableBlock table={symbolsTable} isFa={isFa} />}

            {/* End-of-Chapter Assessment Bank */}
            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-950 dark:text-white">
                    {isFa ? 'تمرین‌های مفهومی، محاسباتی و مسئله جامع پایان فصل' : 'Conceptual, Computational & Capstone Problems'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {isFa
                      ? 'پیش از مشاهده پاسخ تشریحی، مسئله را با کمک چک‌لیست ۷گامه و برگه فرمول‌ها روی کاغذ حل کنید.'
                      : 'Attempt each problem using the 7-step checklist before revealing the detailed solution.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleAllSolutions}
                  data-testid="ch01-toggle-all-solutions"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:border-sky-400 transition-colors cursor-pointer"
                >
                  {allSolutionsOpen ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>
                    {allSolutionsOpen
                      ? isFa
                        ? 'پنهان‌کردن همه پاسخ‌ها'
                        : 'Hide All Solutions'
                      : isFa
                        ? 'نمایش همه پاسخ‌ها'
                        : 'Reveal All Solutions'}
                  </span>
                </button>
              </div>

              <div className="space-y-3">
                {CH01_ASSESSMENT_PROBLEMS.map((prob) => {
                  const shown = Boolean(openSolutions[prob.id]);
                  const kindLabel =
                    prob.kind === 'conceptual'
                      ? isFa
                        ? 'پرسش مفهومی'
                        : 'Conceptual'
                      : prob.kind === 'computational'
                        ? isFa
                          ? 'تمرین محاسباتی'
                          : 'Computational'
                        : isFa
                          ? 'مسئله جامع چندمفهومی (Capstone)'
                          : 'Comprehensive Capstone';
                  return (
                    <article
                      key={prob.id}
                      className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white/95 dark:bg-slate-900/75 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs font-bold text-sky-700 dark:text-sky-300">
                          {prob.code} · {kindLabel} · {isFa ? prob.difficultyFa : prob.difficultyEn}
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleSolution(prob.id)}
                          data-testid={`ch01-sol-btn-${prob.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200 hover:bg-sky-100 dark:hover:bg-sky-900/60 transition-colors cursor-pointer"
                        >
                          {shown ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          <span>{shown ? (isFa ? 'بستن پاسخ' : 'Hide') : (isFa ? 'نمایش پاسخ تشریحی' : 'Show Solution')}</span>
                        </button>
                      </div>

                      <p className="text-xs sm:text-[13.5px] text-slate-800 dark:text-slate-200 leading-[1.85]">
                        <RichMathText text={isFa ? prob.promptFa : prob.promptEn} />
                      </p>

                      {shown && (
                        <div
                          data-testid={`ch01-sol-body-${prob.id}`}
                          className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-800/65 p-3.5 space-y-2 text-xs sm:text-[13px]"
                        >
                          <p className="text-slate-800 dark:text-slate-200 leading-[1.85]">
                            <RichMathText text={isFa ? prob.solutionFa : prob.solutionEn} />
                          </p>
                          {prob.solutionTex && (
                            <div className="overflow-x-auto pt-1">
                              <TextbookMath expr={prob.solutionTex} displayMode size="sm" />
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
