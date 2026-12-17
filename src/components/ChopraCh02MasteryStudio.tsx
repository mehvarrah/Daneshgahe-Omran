import React, { memo, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  FileSpreadsheet,
  GraduationCap,
  Layers,
  Sigma,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import { RichMathText, TextbookMath } from './TextbookMath';
import {
  CH02_ACADEMIC_REFERENCES,
  CH02_ASSESSMENT_PROBLEMS,
  CH02_DAMPING_REGIME_CARDS,
  CH02_DERIVATIONS,
  CH02_DIAGRAM_SPECS,
  CH02_EDITION_PROVENANCE,
  CH02_FORMULA_SHEET,
  CH02_MISCONCEPTIONS,
  CH02_PART1_CONCEPTS,
  CH02_REFERENCE_TABLES,
  CH02_SEISMIC_BRIDGE,
  CH02_WORKED_EXAMPLES,
  type Ch02DerivationBlock,
  type Ch02WorkedExample,
  type ContentTier,
} from '../data/faculties/fac07/chopra_ch02_textbook_data';
import {
  ChopraCh02ConceptMapSvg,
  ChopraCh02DiagramCard,
} from './ChopraCh02EngineeringDiagrams';
import { ChopraCh02InteractiveAnimations } from './ChopraCh02InteractiveAnimations';
import { solveLogarithmicDecrement } from '../lib/chopra/chopra_ch02_physics';

const CH02_CONCEPT_PLATE_URL = new URL(
  '../assets/images/ch02_building_sdof_concept.webp',
  import.meta.url
).href;

export interface ChopraCh02MasteryStudioProps {
  langMode: LangMode;
}

type StudioTabId = 'textbook' | 'animations' | 'diagrams_tables' | 'seismic_clinic' | 'synthesis';

function tierLabel(tier: ContentTier, isFa: boolean): string {
  if (tier === 'core_chopra') return isFa ? 'متن اصلی چوپرا' : 'Core Chopra';
  if (tier === 'supplementary') return isFa ? 'توضیح تکمیلی دانشگاهی' : 'Supplementary Theory';
  return isFa ? 'مبحث پیشرفته' : 'Advanced Insight';
}

const DerivationSection: React.FC<{ block: Ch02DerivationBlock; isFa: boolean }> = memo(
  ({ block, isFa }) => (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1E2E] p-5 space-y-4">
      <div className="space-y-1">
        <div className="text-[11.5px] font-semibold text-sky-700 dark:text-sky-300">
          {tierLabel(block.tier, isFa)} · {isFa ? 'استخراج گام‌به‌گام ریاضی و فیزیکی' : 'Step-by-Step Mathematical Derivation'}
        </div>
        <h4 className="text-[15px] sm:text-base font-bold text-[#0F273B] dark:text-slate-100">
          <RichMathText text={isFa ? block.titleFa : block.titleEn} />
        </h4>
      </div>

      {/* 1. Physical concept */}
      <div className="space-y-1 text-xs sm:text-[13.5px] leading-[1.85] text-slate-700 dark:text-slate-300">
        <div className="font-bold text-[#173B59] dark:text-sky-300">
          {isFa ? '۱) مفهوم فیزیکی' : '1) Physical Concept'}
        </div>
        <p>
          <RichMathText text={isFa ? block.physicalConceptFa : block.physicalConceptEn} />
        </p>
      </div>

      {/* 2. Modeling Assumptions */}
      <div className="space-y-1.5 text-xs sm:text-[13px] text-slate-700 dark:text-slate-300">
        <div className="font-bold text-[#173B59] dark:text-sky-300">
          {isFa ? '۲) فرضیات مدل‌سازی' : '2) Modeling Assumptions'}
        </div>
        <ul className="list-disc ps-5 space-y-1 leading-relaxed">
          {(isFa ? block.assumptionsFa : block.assumptionsEn).map((a, i) => (
            <li key={i}>
              <RichMathText text={a} />
            </li>
          ))}
        </ul>
      </div>

      {/* 3. Governing equation */}
      <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 px-4 py-3 overflow-x-auto">
        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
          {isFa ? '۳) معادله حاکم' : '3) Governing Equation'}
        </div>
        <TextbookMath expr={block.governingTex} displayMode />
      </div>

      {/* 4. Solution steps */}
      <div className="space-y-2.5">
        <div className="text-xs sm:text-[13px] font-bold text-[#173B59] dark:text-sky-300">
          {isFa ? '۴) مراحل حل' : '4) Solution Steps'}
        </div>
        {block.steps.map((st, idx) => (
          <div
            key={idx}
            className="rounded-xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800/80 p-3.5 space-y-2"
          >
            <div className="text-xs sm:text-[13px] font-medium text-slate-800 dark:text-slate-200">
              <RichMathText text={isFa ? st.labelFa : st.labelEn} />
            </div>
            <div className="overflow-x-auto">
              <TextbookMath expr={st.tex} displayMode />
            </div>
          </div>
        ))}
      </div>

      {/* 5. Final boxed result */}
      <div className="rounded-xl bg-sky-50/70 dark:bg-sky-950/35 border border-sky-200 dark:border-sky-800/70 px-4 py-3 overflow-x-auto">
        <div className="text-[11px] font-bold text-sky-800 dark:text-sky-300 mb-1.5">
          {isFa ? '۵) پاسخ نهایی' : '5) Final Analytical Form'}
        </div>
        <TextbookMath expr={block.finalResultTex} displayMode />
      </div>

      {/* 6. Parameter table & SI units */}
      <div className="space-y-1.5">
        <div className="text-xs sm:text-[13px] font-bold text-[#173B59] dark:text-sky-300">
          {isFa ? '۶) تعریف پارامترها و واحدهای SI' : '6) Parameters & SI Units'}
        </div>
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-xs text-start">
            <thead className="bg-slate-100 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200">
              <tr>
                <th className="py-2 px-3 font-bold">{isFa ? 'نماد' : 'Symbol'}</th>
                <th className="py-2 px-3 font-bold">{isFa ? 'تعریف فیزیکی' : 'Physical Meaning'}</th>
                <th className="py-2 px-3 font-bold">{isFa ? 'واحد SI' : 'SI Unit'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
              {block.parameters.map((p, idx) => (
                <tr key={idx} className="bg-white dark:bg-[#0F1E2E]">
                  <td className="py-2 px-3 font-mono whitespace-nowrap">
                    <TextbookMath expr={p.symbolTex} />
                  </td>
                  <td className="py-2 px-3 text-slate-700 dark:text-slate-300">
                    <RichMathText text={isFa ? p.meaningFa : p.meaningEn} />
                  </td>
                  <td className="py-2 px-3 font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {p.unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 7. Limitations */}
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
        <span className="font-bold text-amber-700 dark:text-amber-300">
          {isFa ? '۷) محدودیت‌های رابطه: ' : '7) Modeling Limitations: '}
        </span>
        <RichMathText text={isFa ? block.limitationsFa : block.limitationsEn} />
      </div>
    </div>
  )
);
DerivationSection.displayName = 'DerivationSection';

const WorkedExampleCard: React.FC<{ ex: Ch02WorkedExample; isFa: boolean }> = memo(({ ex, isFa }) => (
  <article className="rounded-2xl border border-emerald-200/90 dark:border-emerald-900/70 bg-white dark:bg-[#0F1E2E] p-5 space-y-4">
    <div className="space-y-1">
      <div className="text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-300">
        {ex.code} · {isFa ? 'مثال عددی مستقل با تحلیل مهندسی' : 'Independent Worked Numerical Example'}
      </div>
      <h4 className="text-[15px] sm:text-base font-bold text-[#0F273B] dark:text-slate-100">
        <RichMathText text={isFa ? ex.titleFa : ex.titleEn} />
      </h4>
    </div>

    <p className="text-xs sm:text-[13.5px] leading-[1.85] text-slate-800 dark:text-slate-200">
      <RichMathText text={isFa ? ex.problemStatementFa : ex.problemStatementEn} />
    </p>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
      <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 p-3.5 space-y-1.5">
        <div className="font-bold text-slate-800 dark:text-slate-200">{isFa ? 'داده‌های اولیه' : 'Given Data'}</div>
        <ul className="list-disc ps-4 space-y-1 text-slate-700 dark:text-slate-300">
          {(isFa ? ex.givenDataFa : ex.givenDataEn).map((g, i) => (
            <li key={i}><RichMathText text={g} /></li>
          ))}
        </ul>
      </div>
      <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 p-3.5 space-y-1.5">
        <div className="font-bold text-slate-800 dark:text-slate-200">{isFa ? 'فرضیات حل' : 'Modeling Assumptions'}</div>
        <ul className="list-disc ps-4 space-y-1 text-slate-700 dark:text-slate-300">
          {(isFa ? ex.assumptionsFa : ex.assumptionsEn).map((a, i) => (
            <li key={i}><RichMathText text={a} /></li>
          ))}
        </ul>
      </div>
    </div>

    <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800 px-4 py-2.5 overflow-x-auto">
      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
        {isFa ? 'روابط موردنیاز' : 'Governing Equations'}
      </div>
      <TextbookMath expr={ex.equationsTex} displayMode />
    </div>

    <div className="space-y-2">
      {ex.steps.map((st, i) => (
        <div key={i} className="rounded-xl bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800/80 p-3 space-y-1.5">
          <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            <RichMathText text={isFa ? st.titleFa : st.titleEn} />
          </div>
          <div className="overflow-x-auto">
            <TextbookMath expr={st.tex} displayMode />
          </div>
        </div>
      ))}
    </div>

    <div className="rounded-xl bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-900/70 p-3.5 space-y-1.5 text-xs sm:text-[13px]">
      <div className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>{isFa ? 'پاسخ نهایی با واحد' : 'Final Answer with Units'}</span>
      </div>
      <p className="text-slate-800 dark:text-slate-100 leading-relaxed">
        <RichMathText text={isFa ? ex.finalAnswerFa : ex.finalAnswerEn} />
      </p>
      <p className="text-slate-700 dark:text-slate-300 leading-relaxed pt-1 border-t border-emerald-200/60 dark:border-emerald-900/50">
        <span className="font-bold text-[#173B59] dark:text-sky-300">
          {isFa ? 'تفسیر مهندسی: ' : 'Engineering Interpretation: '}
        </span>
        <RichMathText text={isFa ? ex.interpretationFa : ex.interpretationEn} />
      </p>
    </div>
  </article>
));
WorkedExampleCard.displayName = 'WorkedExampleCard';

export const ChopraCh02MasteryStudio: React.FC<ChopraCh02MasteryStudioProps> = memo(({ langMode }) => {
  const isFa = langMode !== 'en';
  const [activeTab, setActiveTab] = useState<StudioTabId>('textbook');
  const [showAllSolutions, setShowAllSolutions] = useState<boolean>(false);
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});

  // Interactive Pull-Back Free-Vibration Logarithmic Decrement Calculator state (Sec. 2.2)
  const [pbU1Mm, setPbU1Mm] = useState<number>(32.0);
  const [pbU2Mm, setPbU2Mm] = useState<number>(6.4);
  const [pbCycles, setPbCycles] = useState<number>(6);
  const [pbElapsedS, setPbElapsedS] = useState<number>(4.5);

  const pbResult = useMemo(
    () => solveLogarithmicDecrement(pbU1Mm, pbU2Mm, pbCycles, pbElapsedS),
    [pbU1Mm, pbU2Mm, pbCycles, pbElapsedS]
  );

  const diagramsById = useMemo(
    () => Object.fromEntries(CH02_DIAGRAM_SPECS.map((d) => [d.id, d])),
    []
  );

  const toggleSolution = (id: string) => {
    setOpenSolutions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const tabs: readonly { id: StudioTabId; labelFa: string; labelEn: string; icon: React.ReactNode }[] = [
    { id: 'textbook', labelFa: 'درس‌نامه جامع (۵ بخش)', labelEn: 'Full Textbook (5 Parts)', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'animations', labelFa: 'انیمیشن‌های تعاملی (۵)', labelEn: 'Interactive Animations (5)', icon: <Activity className="w-4 h-4" /> },
    { id: 'diagrams_tables', labelFa: 'نگاره‌ها و جداول (۷+۶)', labelEn: 'Diagrams & Tables (7+6)', icon: <FileSpreadsheet className="w-4 h-4" /> },
    { id: 'seismic_clinic', labelFa: 'زلزله و خطاهای رایج', labelEn: 'Seismic & Misconceptions', icon: <AlertTriangle className="w-4 h-4" /> },
    { id: 'synthesis', labelFa: 'نقشه، فرمول‌ها و آزمون', labelEn: 'Map, Formulas & Exam', icon: <Sigma className="w-4 h-4" /> },
  ];

  const conceptualProblems = useMemo(
    () => CH02_ASSESSMENT_PROBLEMS.filter((p) => p.kind === 'conceptual'),
    []
  );
  const computationalProblems = useMemo(
    () => CH02_ASSESSMENT_PROBLEMS.filter((p) => p.kind === 'computational'),
    []
  );

  return (
    <section
      data-testid="chopra-ch02-mastery-studio"
      className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1722] p-5 sm:p-7 space-y-6"
    >
      {/* Studio Editorial Header */}
      <header className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-600 dark:text-slate-400">
          <span className="font-bold text-[#007AFF]">
            {isFa ? 'درس‌نامه دانشگاهی مستقل · فصل دوم چوپرا' : 'Independent University Monograph · Chopra Ch. 2'}
          </span>
          <span aria-hidden="true">·</span>
          <span>{isFa ? 'سطح کارشناسی پیشرفته تا ارشد' : 'Upper-Division / Graduate Level'}</span>
          <span aria-hidden="true">·</span>
          <span>{isFa ? '۵ بخش تئوری، ۵ انیمیشن تعاملی، ۷ نگاره مهندسی، ۶ جدول مرجع' : '5 Parts · 5 Animations · 7 Diagrams · 6 Tables'}</span>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F273B] dark:text-white leading-tight [text-wrap:balance]">
            {isFa
              ? 'ارتعاش آزاد (Free Vibration): از درک فیزیکی تا تحلیل انرژی و اصطکاک کولنی'
              : 'Free Vibration: From Physical Intuition to Energy Balance & Coulomb Friction'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl">
            <RichMathText text={isFa ? CH02_EDITION_PROVENANCE.scopeFa : CH02_EDITION_PROVENANCE.scopeEn} />
          </p>
        </div>

        {/* Workspace Navigation Tabs */}
        <nav
          role="tablist"
          aria-label={isFa ? 'بخش‌های درس‌نامه فصل دوم چوپرا' : 'Chopra Chapter 2 studio sections'}
          className="flex flex-wrap gap-1.5 pt-2"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`ch02-studio-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#173B59] dark:bg-sky-600 text-white shadow-xs'
                    : 'bg-white dark:bg-[#112233] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tab.icon}
                <span>{isFa ? tab.labelFa : tab.labelEn}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* ===================================================================== */}
      {/* TAB 1: COMPLETE 5-PART UNIVERSITY TEXTBOOK                            */}
      {/* ===================================================================== */}
      {activeTab === 'textbook' && (
        <div className="space-y-8" data-testid="ch02-panel-textbook">
          {/* Edition Provenance & Reference Verification Strip */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1E2E] p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F273B] dark:text-slate-100">
              <GraduationCap className="w-4 h-4 text-[#007AFF]" />
              <span>{isFa ? 'اعتبارسنجی علمی، ویرایش‌های کتاب چوپرا و مراجع پشتیبان' : 'Scientific Provenance, Edition Notes & Academic References'}</span>
            </div>
            <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
              <strong className="text-[#173B59] dark:text-sky-300">
                {isFa ? CH02_EDITION_PROVENANCE.editionLabelFa : CH02_EDITION_PROVENANCE.editionLabelEn}:{' '}
              </strong>
              <RichMathText text={isFa ? CH02_EDITION_PROVENANCE.differencesFa : CH02_EDITION_PROVENANCE.differencesEn} />
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1 text-[11.5px]">
              {CH02_ACADEMIC_REFERENCES.map((ref, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 p-3 space-y-1"
                >
                  <div className="font-semibold text-slate-800 dark:text-slate-100 leading-snug" dir="ltr">
                    {ref.citation}
                  </div>
                  <div className="text-slate-600 dark:text-slate-400">
                    <RichMathText text={isFa ? ref.roleFa : ref.roleEn} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* PART 1: Understanding Free Vibration */}
          <section className="space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#007AFF]">
                {isFa ? 'بخش اول · مبانی فیزیکی' : 'Part I · Physical Foundations'}
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0F273B] dark:text-white">
                {isFa ? '۱. درک مفهوم ارتعاش آزاد (Understanding Free Vibration)' : '1. Understanding Free Vibration'}
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CH02_PART1_CONCEPTS.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1E2E] p-5 space-y-2"
                >
                  <div className="text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                    {tierLabel(item.tier, isFa)}
                  </div>
                  <h4 className="text-sm sm:text-[15px] font-bold text-[#0F273B] dark:text-slate-100">
                    <RichMathText text={isFa ? item.titleFa : item.titleEn} />
                  </h4>
                  <p className="text-xs sm:text-[13.5px] leading-[1.85] text-slate-700 dark:text-slate-300">
                    <RichMathText text={isFa ? item.bodyFa : item.bodyEn} />
                  </p>
                </div>
              ))}
            </div>

            {/* Bespoke Studio Conceptual Illustration: Idealized Building -> Mass-Spring-Damper */}
            <figure className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1E2E] p-4 sm:p-5 space-y-3">
              <div className="space-y-0.5">
                <div className="text-[11.5px] font-semibold text-sky-700 dark:text-sky-300">
                  {isFa ? 'تصویر مفهومی استودیویی · ایده‌آل‌سازی ساختمان به مدل جرم–فنر–میراگر' : 'Studio Conceptual Plate · Building to Mass–Spring–Damper Idealization'}
                </div>
                <figcaption className="text-sm sm:text-[15px] font-bold text-[#0F273B] dark:text-slate-100">
                  {isFa
                    ? 'تبدیل فیزیکی یک ساختمان واقعی در نوسان جانبی به سیستم یک‌درجه‌آزادی معادل (m–k–c)'
                    : 'Physical Idealization of a Swaying Building Frame into an Equivalent SDOF Mass–Spring–Damper System'}
                </figcaption>
              </div>
              <div className="overflow-hidden rounded-xl border border-slate-200/80 dark:border-slate-800 bg-[#FAF6EC]">
                <img
                  src={CH02_CONCEPT_PLATE_URL}
                  alt={
                    isFa
                      ? 'تصویر مفهومی تبدیل ساختمان واقعی به سیستم جرم، فنر و میراگر'
                      : 'Conceptual illustration of a building frame idealized as a mass-spring-damper SDOF system'
                  }
                  width={1376}
                  height={768}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto block object-cover"
                />
              </div>
              <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText
                  text={
                    isFa
                      ? 'در سمت چپ، سازه واقعی با جرم متمرکز طبقات، سختی خمشی قاب و اتلاف انرژی ذاتی دچار نوسان جانبی می‌شود؛ در سمت راست، همان سازه به‌صورت یک بلوک جرم $m$ روی غلتک بدون اصطکاک، متصل به فنر خطی با سختی $k$ و میراگر ویسکوز با ضریب $c$ مدل‌سازی شده است.'
                      : 'Left: a real building frame undergoing lateral sway with roof inertia, column flexural stiffness, and structural damping. Right: its idealized SDOF mechanical equivalent consisting of a lumped mass $m$ on frictionless rollers coupled to a linear spring $k$ and viscous dashpot $c$.'
                  }
                />
              </p>
            </figure>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <ChopraCh02DiagramCard spec={diagramsById.building_to_sdof} isFa={isFa} />
              <ChopraCh02DiagramCard spec={diagramsById.equilibrium_initial} isFa={isFa} />
            </div>
          </section>

          {/* PART 2: Undamped Free Vibration */}
          <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#007AFF]">
                {isFa ? 'بخش دوم · Chopra Sec. 2.1' : 'Part II · Chopra Sec. 2.1'}
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0F273B] dark:text-white">
                {isFa ? '۲. ارتعاش آزاد بدون میرایی (Undamped Free Vibration)' : '2. Undamped Free Vibration'}
              </h3>
            </div>

            <DerivationSection block={CH02_DERIVATIONS[0]} isFa={isFa} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <ChopraCh02DiagramCard spec={diagramsById.fbd_forces} isFa={isFa} />
              <ChopraCh02DiagramCard spec={diagramsById.kinematics_phase} isFa={isFa} />
            </div>

            <WorkedExampleCard ex={CH02_WORKED_EXAMPLES[0]} isFa={isFa} />
          </section>

          {/* PART 3: Viscously Damped Free Vibration */}
          <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#007AFF]">
                {isFa ? 'بخش سوم · Chopra Sec. 2.2' : 'Part III · Chopra Sec. 2.2'}
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0F273B] dark:text-white">
                {isFa ? '۳. ارتعاش آزاد با میرایی ویسکوز (Viscously Damped Free Vibration)' : '3. Viscously Damped Free Vibration'}
              </h3>
            </div>

            <DerivationSection block={CH02_DERIVATIONS[1]} isFa={isFa} />

            {/* Three Separate Damping Regimes Deep Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {CH02_DAMPING_REGIME_CARDS.map((card) => (
                <div
                  key={card.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1E2E] p-5 flex flex-col justify-between space-y-3.5"
                >
                  <div className="space-y-2.5">
                    <div className="text-xs font-mono font-bold text-[#007AFF]">
                      <TextbookMath expr={card.conditionTex} />
                    </div>
                    <h4 className="text-sm sm:text-[15px] font-bold text-[#0F273B] dark:text-slate-100">
                      <RichMathText text={isFa ? card.titleFa : card.titleEn} />
                    </h4>
                    <p className="text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
                      <RichMathText text={isFa ? card.physicsFa : card.physicsEn} />
                    </p>
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800 px-3 py-2 overflow-x-auto">
                      <TextbookMath expr={card.responseTex} displayMode />
                    </div>
                  </div>
                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs leading-relaxed">
                    <p className="text-slate-600 dark:text-slate-300">
                      <strong className="text-slate-900 dark:text-slate-100">{isFa ? 'مقایسه: ' : 'Comparison: '}</strong>
                      <RichMathText text={isFa ? card.comparisonFa : card.comparisonEn} />
                    </p>
                    <p className="text-slate-600 dark:text-slate-300">
                      <strong className="text-emerald-700 dark:text-emerald-300">{isFa ? 'اهمیت سازه‌ای: ' : 'Structural Role: '}</strong>
                      <RichMathText text={isFa ? card.structuralAppFa : card.structuralAppEn} />
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <ChopraCh02DiagramCard spec={diagramsById.three_regimes_plot} isFa={isFa} />

            {/* Interactive Experimental Pull-Back Test & Logarithmic Decrement Analyzer (Sec. 2.2) */}
            <div
              data-testid="ch02-pullback-calculator"
              className="rounded-2xl border border-sky-200/80 dark:border-sky-900/70 bg-white dark:bg-[#0F1E2E] p-5 space-y-4"
            >
              <div className="space-y-0.5">
                <div className="text-[11.5px] font-semibold text-[#007AFF]">
                  {isFa ? 'ابزار محاسباتی تعاملی · بخش 2.2 چوپرا' : 'Interactive Engineering Tool · Chopra Sec. 2.2'}
                </div>
                <h4 className="text-sm sm:text-[15px] font-bold text-[#0F273B] dark:text-slate-100">
                  {isFa
                    ? 'تحلیلگر آزمایش کشش و رهاسازی (Pull-Back Test) و کاهش لگاریتمی'
                    : 'Experimental Pull-Back Free-Vibration & Logarithmic Decrement Analyzer'}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  <RichMathText
                    text={
                      isFa
                        ? 'مقادیر قله اول $u_1$، قله پس از $j$ چرخه ($u_{1+j}$) و زمان سپری‌شده $\\Delta t$ را تغییر دهید تا مقدار دقیق $\\delta$، نسبت میرایی دقیق $\\zeta$ و خطای تقریب میرایی کم ($\\zeta \\approx \\delta/2\\pi$) به‌صورت آنی محاسبه شود.'
                        : 'Adjust measured peak amplitudes $u_1$, $u_{1+j}$, cycle count $j$, and elapsed time $\\Delta t$ to compute exact $\\delta$, exact $\\zeta$, small-damping approximation $\\delta/(2\\pi)$, $T_D$, and $T_n$.'
                    }
                  />
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <label className="block space-y-1">
                  <div className="flex justify-between font-medium text-slate-700 dark:text-slate-200">
                    <span>{isFa ? 'قله اول ' : 'First Peak '}u<sub>1</sub></span>
                    <span dir="ltr" className="font-mono tabular-nums text-[#007AFF]">{pbU1Mm.toFixed(1)} mm</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={80}
                    step={0.5}
                    value={pbU1Mm}
                    onChange={(e) => {
                      const nextU1 = Number(e.target.value);
                      setPbU1Mm(nextU1);
                      if (pbU2Mm >= nextU1) setPbU2Mm(Math.max(1, Number((nextU1 * 0.5).toFixed(1))));
                    }}
                    className="w-full accent-[#007AFF]"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between font-medium text-slate-700 dark:text-slate-200">
                    <span>{isFa ? 'قله نهایی ' : 'Later Peak '}u<sub>1+j</sub></span>
                    <span dir="ltr" className="font-mono tabular-nums text-[#007AFF]">{pbU2Mm.toFixed(1)} mm</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={Math.max(2, pbU1Mm - 0.5)}
                    step={0.2}
                    value={Math.min(pbU2Mm, Math.max(1, pbU1Mm - 0.5))}
                    onChange={(e) => setPbU2Mm(Number(e.target.value))}
                    className="w-full accent-[#007AFF]"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between font-medium text-slate-700 dark:text-slate-200">
                    <span>{isFa ? 'تعداد چرخه‌ها (j)' : 'Cycles (j)'}</span>
                    <span dir="ltr" className="font-mono tabular-nums text-[#007AFF]">{pbCycles}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={20}
                    step={1}
                    value={pbCycles}
                    onChange={(e) => setPbCycles(Number(e.target.value))}
                    className="w-full accent-[#007AFF]"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between font-medium text-slate-700 dark:text-slate-200">
                    <span>{isFa ? 'زمان کل Δt' : 'Elapsed Time Δt'}</span>
                    <span dir="ltr" className="font-mono tabular-nums text-[#007AFF]">{pbElapsedS.toFixed(2)} s</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={20}
                    step={0.1}
                    value={pbElapsedS}
                    onChange={(e) => setPbElapsedS(Number(e.target.value))}
                    className="w-full accent-[#007AFF]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 p-3">
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                    {isFa ? 'کاهش لگاریتمی δ' : 'Log Decrement δ'}
                  </div>
                  <div dir="ltr" className="font-mono font-bold text-[#0F273B] dark:text-white tabular-nums text-start">
                    {pbResult.delta.toFixed(4)}
                  </div>
                </div>
                <div className="rounded-xl bg-sky-50/70 dark:bg-sky-950/35 p-3">
                  <div className="text-[10.5px] text-sky-700 dark:text-sky-300 font-semibold">
                    {isFa ? 'میرایی دقیق (ζ exact)' : 'Exact ζ'}
                  </div>
                  <div dir="ltr" className="font-mono font-bold text-sky-900 dark:text-sky-100 tabular-nums text-start">
                    {(pbResult.zetaExact * 100).toFixed(2)}%
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 p-3">
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                    {isFa ? 'تقریب δ/(2π)' : 'Approx. δ/(2π)'}
                  </div>
                  <div dir="ltr" className="font-mono font-bold text-[#0F273B] dark:text-white tabular-nums text-start">
                    {(pbResult.zetaApprox * 100).toFixed(2)}%
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 p-3">
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                    {isFa ? 'دوره میرا ' : 'Damped '}T<sub>D</sub>
                  </div>
                  <div dir="ltr" className="font-mono font-bold text-[#0F273B] dark:text-white tabular-nums text-start">
                    {pbResult.Td.toFixed(3)} s
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 p-3">
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                    {isFa ? 'دوره نامیرا ' : 'Undamped '}T<sub>n</sub>
                  </div>
                  <div dir="ltr" className="font-mono font-bold text-[#0F273B] dark:text-white tabular-nums text-start">
                    {pbResult.Tn.toFixed(3)} s
                  </div>
                </div>
              </div>
            </div>

            <WorkedExampleCard ex={CH02_WORKED_EXAMPLES[1]} isFa={isFa} />
          </section>

          {/* PART 4: Energy in Free Vibration */}
          <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#007AFF]">
                {isFa ? 'بخش چهارم · Chopra Sec. 2.3' : 'Part IV · Chopra Sec. 2.3'}
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0F273B] dark:text-white">
                {isFa ? '۴. انرژی در ارتعاش آزاد (Energy in Free Vibration)' : '4. Energy in Free Vibration'}
              </h3>
            </div>

            <DerivationSection block={CH02_DERIVATIONS[2]} isFa={isFa} />
            <ChopraCh02DiagramCard spec={diagramsById.energy_cycle} isFa={isFa} />
            <WorkedExampleCard ex={CH02_WORKED_EXAMPLES[2]} isFa={isFa} />
          </section>

          {/* PART 5: Coulomb-Damped Free Vibration */}
          <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#007AFF]">
                {isFa ? 'بخش پنجم · Chopra Sec. 2.4' : 'Part V · Chopra Sec. 2.4'}
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0F273B] dark:text-white">
                {isFa ? '۵. ارتعاش آزاد با میرایی کولنی (Coulomb-Damped Free Vibration)' : '5. Coulomb-Damped Free Vibration'}
              </h3>
            </div>

            <DerivationSection block={CH02_DERIVATIONS[3]} isFa={isFa} />
            <ChopraCh02DiagramCard spec={diagramsById.coulomb_vs_viscous_envelope} isFa={isFa} />
            <WorkedExampleCard ex={CH02_WORKED_EXAMPLES[3]} isFa={isFa} />
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: 5 INTERACTIVE ANIMATIONS + 9-POINT STORYBOARDS                 */}
      {/* ===================================================================== */}
      {activeTab === 'animations' && (
        <div data-testid="ch02-panel-animations">
          <ChopraCh02InteractiveAnimations isFa={isFa} />
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: ALL 7 ENGINEERING DIAGRAMS + ALL 6 REFERENCE TABLES            */}
      {/* ===================================================================== */}
      {activeTab === 'diagrams_tables' && (
        <div className="space-y-8" data-testid="ch02-panel-diagrams-tables">
          {/* 6 University Reference Tables */}
          <div className="space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#007AFF]">
                {isFa ? '۶ جدول مرجع دانشگاهی و فهرست نمادهای SI' : '6 University Reference & SI Nomenclature Tables'}
              </div>
              <h3 className="text-lg font-bold text-[#0F273B] dark:text-white">
                {isFa ? 'جداول مقایسه علمی و استاندارد فصل دوم' : 'Comparative Engineering Tables'}
              </h3>
            </div>

            <div className="space-y-5">
              {CH02_REFERENCE_TABLES.map((tbl) => (
                <div
                  key={tbl.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1E2E] overflow-hidden"
                >
                  <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-baseline gap-2">
                    <span className="text-xs font-bold text-[#007AFF]">
                      {isFa ? tbl.tableNumberFa : tbl.tableNumberEn}
                    </span>
                    <h4 className="text-sm font-bold text-[#0F273B] dark:text-slate-100">
                      <RichMathText text={isFa ? tbl.titleFa : tbl.titleEn} />
                    </h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs sm:text-[13px] text-start">
                      <thead className="bg-slate-50 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200">
                        <tr>
                          {(isFa ? tbl.headersFa : tbl.headersEn).map((h, i) => (
                            <th key={i} className="py-2.5 px-4 font-bold whitespace-nowrap">
                              <RichMathText text={h} />
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                        {tbl.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40">
                            {(isFa ? row.cellsFa : row.cellsEn).map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`py-2.5 px-4 tabular-nums leading-relaxed ${
                                  cIdx === 0
                                    ? 'font-semibold text-[#0F273B] dark:text-slate-100'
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
              ))}
            </div>
          </div>

          {/* 7 Engineering Diagrams Gallery */}
          <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#007AFF]">
                {isFa ? '۷ نگاره علمی و دیاگرام مهندسی' : '7 Scientific Engineering Plates'}
              </div>
              <h3 className="text-lg font-bold text-[#0F273B] dark:text-white">
                {isFa ? 'گالری کامل دیاگرام‌های فصل دوم با تحلیل اجزا' : 'Complete Engineering Diagrams Gallery'}
              </h3>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {CH02_DIAGRAM_SPECS.map((spec) => (
                <ChopraCh02DiagramCard key={spec.id} spec={spec} isFa={isFa} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: EARTHQUAKE ENGINEERING BRIDGE + 8 MISCONCEPTIONS CLINIC        */}
      {/* ===================================================================== */}
      {activeTab === 'seismic_clinic' && (
        <div className="space-y-8" data-testid="ch02-panel-seismic-clinic">
          {/* Earthquake Engineering Connection */}
          <div className="space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#007AFF]">
                {isFa ? 'پیوند مفهومی با مهندسی زلزله و رفتار واقعی ساختمان‌ها' : 'Earthquake Engineering Bridge'}
              </div>
              <h3 className="text-lg font-bold text-[#0F273B] dark:text-white flex items-center gap-2">
                <Compass className="w-5 h-5 text-[#007AFF]" />
                <span>{isFa ? 'چرا ارتعاش آزاد قلب تپنده مهندسی زلزله است؟' : 'Why Free Vibration Anchors Earthquake Engineering'}</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CH02_SEISMIC_BRIDGE.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1E2E] p-5 space-y-3"
                >
                  <h4 className="text-sm sm:text-[15px] font-bold text-[#0F273B] dark:text-slate-100 leading-snug">
                    <RichMathText text={isFa ? item.questionFa : item.questionEn} />
                  </h4>
                  <p className="text-xs sm:text-[13.5px] leading-[1.85] text-slate-700 dark:text-slate-300">
                    <RichMathText text={isFa ? item.explanationFa : item.explanationEn} />
                  </p>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800 px-3.5 py-2 overflow-x-auto">
                    <TextbookMath expr={item.keyRelationTex} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 8 Student Misconceptions Clinic */}
          <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                {isFa ? 'کلینیک رفع سوءبرداشت‌های امتحانی و مهندسی (۸ خطای رایج)' : 'Student Misconceptions Clinic (8 Critical Pitfalls)'}
              </div>
              <h3 className="text-lg font-bold text-[#0F273B] dark:text-white">
                {isFa ? 'نکات عمیق و خطاهای رایج دانشجویان در فصل دوم' : 'Deep Insights & Common Student Mistakes'}
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CH02_MISCONCEPTIONS.map((m) => (
                <div
                  key={m.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1E2E] p-5 space-y-3 text-xs sm:text-[13px] leading-relaxed"
                >
                  <div className="font-bold text-sm text-[#0F273B] dark:text-slate-100">
                    {m.index}. <RichMathText text={isFa ? m.topicFa : m.topicEn} />
                  </div>
                  <div className="rounded-xl bg-rose-50/75 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/60 p-3">
                    <span className="font-bold text-rose-700 dark:text-rose-300">
                      {isFa ? 'برداشت اشتباه: ' : 'Misconception: '}
                    </span>
                    <RichMathText text={isFa ? m.misconceptionFa : m.misconceptionEn} />
                  </div>
                  <div className="rounded-xl bg-emerald-50/75 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/60 p-3">
                    <span className="font-bold text-emerald-700 dark:text-emerald-300">
                      {isFa ? 'توضیح علمی صحیح: ' : 'Correct Physics: '}
                    </span>
                    <RichMathText text={isFa ? m.correctionFa : m.correctionEn} />
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 pt-1">
                    <span className="font-bold text-[#173B59] dark:text-sky-300">
                      {isFa ? 'مثال کوتاه: ' : 'Quick Check: '}
                    </span>
                    <RichMathText text={isFa ? m.miniExampleFa : m.miniExampleEn} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 5: CONCEPT MAP, FORMULA SHEET, PROBLEMS & SEPARATE SOLUTIONS      */}
      {/* ===================================================================== */}
      {activeTab === 'synthesis' && (
        <div className="space-y-8" data-testid="ch02-panel-synthesis">
          {/* Concept Map */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1E2E] p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-[#0F273B] dark:text-slate-100">
              <Layers className="w-4 h-4 text-[#007AFF]" />
              <span>{isFa ? 'نقشه مفهومی جامع فصل دوم (پیوند جرم، سختی، فرکانس، میرایی و انرژی)' : 'Chapter 2 Master Concept Map'}</span>
            </div>
            <div className="overflow-x-auto">
              <ChopraCh02ConceptMapSvg isFa={isFa} />
            </div>
          </div>

          {/* Formula Review Sheet */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-[#0F273B] dark:text-white">
              {isFa ? 'برگه جامع مرور فرمول‌های فصل دوم (Formula Review Sheet)' : 'Chapter 2 Formula Review Sheet'}
            </h3>
            <div className="space-y-4">
              {CH02_FORMULA_SHEET.map((grp) => (
                <div
                  key={grp.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1E2E] p-5 space-y-3"
                >
                  <h4 className="text-sm font-bold text-[#173B59] dark:text-sky-300">
                    {isFa ? grp.titleFa : grp.titleEn}
                  </h4>
                  <div className="space-y-3">
                    {grp.items.map((f, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800 p-3.5 space-y-2"
                      >
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          <RichMathText text={isFa ? f.nameFa : f.nameEn} />
                        </div>
                        <div className="overflow-x-auto">
                          <TextbookMath expr={f.tex} displayMode />
                        </div>
                        <div className="text-[11.5px] text-slate-600 dark:text-slate-400">
                          <RichMathText text={isFa ? f.noteFa : f.noteEn} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Assessment Problems (Conceptual + Computational) */}
          <div className="space-y-5 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <h3 className="text-lg font-bold text-[#0F273B] dark:text-white">
                  {isFa ? 'ارزیابی آموزشی: ۶ پرسش مفهومی و ۵ مسئله محاسباتی مستقل' : 'Assessment: 6 Conceptual Questions & 5 Computational Problems'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {isFa ? 'ابتدا بدون دیدن پاسخ‌ها تلاش کنید؛ سپس پاسخنامه تشریحی را در بخش جداگانه پایین بررسی کنید.' : 'Attempt independently first, then inspect the separate worked solutions section below.'}
                </p>
              </div>
              <button
                type="button"
                data-testid="ch02-toggle-all-solutions"
                onClick={() => setShowAllSolutions((s) => !s)}
                className="px-3.5 py-2 rounded-xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                {showAllSolutions
                  ? isFa ? 'پنهان‌کردن کل پاسخنامه' : 'Hide All Solutions'
                  : isFa ? 'نمایش کل پاسخنامه تشریحی' : 'Reveal All Worked Solutions'}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Conceptual list */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1E2E] p-5 space-y-3">
                <h4 className="text-sm font-bold text-[#173B59] dark:text-sky-300">
                  {isFa ? 'بخش الف · پرسش‌های مفهومی (۱ تا ۶)' : 'Part A · Conceptual Questions (1–6)'}
                </h4>
                <ol className="space-y-3 text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
                  {conceptualProblems.map((q) => (
                    <li key={q.id} className="pb-2.5 border-b last:border-b-0 border-slate-100 dark:border-slate-800">
                      <span className="font-bold text-[#0F273B] dark:text-slate-100">{q.code}: </span>
                      <RichMathText text={isFa ? q.promptFa : q.promptEn} />
                    </li>
                  ))}
                </ol>
              </div>

              {/* Computational list */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1E2E] p-5 space-y-3">
                <h4 className="text-sm font-bold text-[#173B59] dark:text-sky-300">
                  {isFa ? 'بخش ب · مسائل محاسباتی مستقل (۱ تا ۵)' : 'Part B · Independent Computational Problems (1–5)'}
                </h4>
                <ol className="space-y-3 text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
                  {computationalProblems.map((q) => (
                    <li key={q.id} className="pb-2.5 border-b last:border-b-0 border-slate-100 dark:border-slate-800">
                      <span className="font-bold text-[#0F273B] dark:text-slate-100">{q.code}: </span>
                      <RichMathText text={isFa ? q.promptFa : q.promptEn} />
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Dedicated Separate Worked Solutions Section */}
            <div
              data-testid="ch02-separate-solutions"
              className="rounded-2xl border border-emerald-200/80 dark:border-emerald-900/70 bg-white dark:bg-[#0F1E2E] p-5 space-y-3"
            >
              <div className="space-y-0.5 pb-2 border-b border-slate-100 dark:border-slate-800">
                <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  {isFa ? 'پاسخنامه تشریحی و روش حل (بخش جداگانه)' : 'Separate Worked Solutions & Methods'}
                </div>
                <h4 className="text-sm sm:text-base font-bold text-[#0F273B] dark:text-slate-100">
                  {isFa ? 'برای مشاهده پاسخ هر پرسش یا مسئله روی آن کلیک کنید' : 'Click any problem below to inspect its complete solution'}
                </h4>
              </div>

              <div className="space-y-2">
                {CH02_ASSESSMENT_PROBLEMS.map((p) => {
                  const isOpen = showAllSolutions || Boolean(openSolutions[p.id]);
                  return (
                    <div
                      key={p.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => toggleSolution(p.id)}
                        className="w-full flex items-center justify-between gap-2 px-4 py-2.5 text-start bg-slate-50/70 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800/70 text-xs sm:text-[13px] font-semibold text-[#0F273B] dark:text-slate-100 transition-colors cursor-pointer"
                      >
                        <span>
                          {p.code} — {p.kind === 'conceptual' ? (isFa ? 'پاسخ مفهومی' : 'Conceptual Answer') : (isFa ? 'حل تشریحی' : 'Worked Solution')}
                        </span>
                        {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                      </button>

                      {isOpen && (
                        <div className="p-4 space-y-2.5 text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-300 bg-white dark:bg-[#0F1E2E]">
                          <p>
                            <RichMathText text={isFa ? p.solutionSummaryFa : p.solutionSummaryEn} />
                          </p>
                          {p.solutionSteps && (
                            <div className="space-y-2">
                              {p.solutionSteps.map((st, idx) => (
                                <div key={idx} className="rounded-lg bg-slate-50 dark:bg-slate-950/70 p-3 space-y-1.5 overflow-x-auto">
                                  <div className="font-semibold text-slate-800 dark:text-slate-200">
                                    <RichMathText text={isFa ? st.labelFa : st.labelEn} />
                                  </div>
                                  <TextbookMath expr={st.tex} displayMode />
                                </div>
                              ))}
                            </div>
                          )}
                          {p.finalAnswerFa && (
                            <div className="font-semibold text-emerald-700 dark:text-emerald-300 pt-1">
                              <RichMathText text={isFa ? p.finalAnswerFa : (p.finalAnswerEn ?? p.finalAnswerFa)} />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
});
ChopraCh02MasteryStudio.displayName = 'ChopraCh02MasteryStudio';
