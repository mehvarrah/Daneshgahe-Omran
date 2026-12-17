import React, { useMemo, useState } from 'react';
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
  ShieldAlert,
  Table2,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import {
  CH03_ACADEMIC_REFERENCES,
  CH03_CONCEPT_CARDS,
  CH03_DERIVATIONS,
  CH03_DIAGRAM_SPECS,
  CH03_EDITION_PROVENANCE,
  type Ch03ContentTier,
  type Ch03DiagramId,
} from '../data/faculties/fac07/chopra_ch03_textbook_core';
import {
  CH03_ASSESSMENT_PROBLEMS,
  CH03_FORMULA_SHEET,
  CH03_MISCONCEPTIONS,
  CH03_REFERENCE_TABLES,
  CH03_SEISMIC_BRIDGE,
  CH03_WORKED_EXAMPLES,
  type Ch03ReferenceTable,
  type Ch03WorkedExample,
} from '../data/faculties/fac07/chopra_ch03_textbook_practice';
import {
  ChopraCh03ConceptMapSvg,
  ChopraCh03DiagramCard,
} from './ChopraCh03EngineeringDiagrams';
import { ChopraCh03InteractiveAnimations } from './ChopraCh03InteractiveAnimations';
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
  diagrams: readonly Ch03DiagramId[];
}

const CHAPTER_PARTS: readonly PartMeta[] = [
  {
    part: 1,
    sec: '§3.0–3.1',
    titleFa: 'بخش ۱: مقدمه بر تحریک هارمونیک و مفهوم گذرا در برابر ماندگار',
    titleEn: 'Part 1: Introduction to Harmonic Excitation (Transient vs. Steady-State)',
    diagrams: ['msd_harmonic_model'],
  },
  {
    part: 2,
    sec: '§3.1',
    titleFa: 'بخش ۲: ارتعاش هارمونیک نامیرا و پدیده تشدید با رشد خطی نامحدود',
    titleEn: 'Part 2: Undamped Harmonic Vibration & Unbounded Linear Resonance Growth',
    diagrams: ['undamped_resonance'],
  },
  {
    part: 3,
    sec: '§3.2 + App. 3',
    titleFa: 'بخش ۳: ارتعاش هارمونیک با میرایی ویسکوز ($R_d, R_v, R_a$ و اختلاف فاز ربع‌دار)',
    titleEn: 'Part 3: Viscous Damped Harmonic Vibration ($R_d, R_v, R_a$ & Four-Quadrant Phase)',
    diagrams: ['input_output_phase', 'dmf_curves', 'phase_angle_curves', 'frf_tripartite'],
  },
  {
    part: 4,
    sec: '§3.3',
    titleFa: 'بخش ۴: پاسخ به مولد ارتعاش با جرم نامتعادل چرخان ($F_0 = m_e e \\omega^2$)',
    titleEn: 'Part 4: Response to Rotating-Mass Vibration Generator ($F_0 = m_e e \\omega^2$)',
    diagrams: ['vibration_generator'],
  },
  {
    part: 5,
    sec: '§3.4',
    titleFa: 'بخش ۵: شناسایی فرکانس طبیعی و میرایی از آزمایش هارمونیک و پهنای باند نیم‌توان',
    titleEn: 'Part 5: Natural Frequency & Damping from Harmonic Tests (Half-Power Bandwidth)',
    diagrams: ['half_power_bandwidth'],
  },
  {
    part: 6,
    sec: '§3.5',
    titleFa: 'بخش ۶: انتقال نیرو و جداسازی ارتعاش ($T_F$، آستانه $r > \\sqrt{2}$ و پارادوکس میرایی)',
    titleEn: 'Part 6: Force Transmissibility & Vibration Isolation ($T_F$, $r > \\sqrt{2}$ & Damping Trade-Off)',
    diagrams: ['force_transmissibility', 'vibration_isolation_dual'],
  },
  {
    part: 7,
    sec: '§3.6',
    titleFa: 'بخش ۷: تحریک پایه و حرکت هارمونیک زمین (انتقال مطلق، نسبی و شتاب)',
    titleEn: 'Part 7: Base Excitation & Ground Motion (Absolute, Relative & Accel Transmissibility)',
    diagrams: ['base_excitation_system'],
  },
  {
    part: 8,
    sec: '§3.7',
    titleFa: 'بخش ۸: ابزارهای اندازه‌گیری ارتعاش (شتاب‌سنج در برابر لرزه‌نگار با $\\zeta \\approx 0.70$)',
    titleEn: 'Part 8: Vibration-Measuring Instruments (Accelerometer vs. Seismometer at $\\zeta \\approx 0.70$)',
    diagrams: ['accelerometer_schematic', 'seismometer_schematic'],
  },
  {
    part: 9,
    sec: '§3.8',
    titleFa: 'بخش ۹: انرژی تلف‌شده در میرایی ویسکوز (توان لحظه‌ای و حلقه هیسترزیس بیضوی)',
    titleEn: 'Part 9: Energy Dissipated in Viscous Damping (Power & Hysteresis Ellipse)',
    diagrams: ['viscous_energy_loop'],
  },
  {
    part: 10,
    sec: '§3.9',
    titleFa: 'بخش ۱۰: میرایی ویسکوز معادل ($\\zeta_{\\text{eq}} = E_D / 4\\pi E_{So}$) و محدودیت‌های خطی‌سازی',
    titleEn: 'Part 10: Equivalent Viscous Damping ($\\zeta_{\\text{eq}}$) & Linearization Limits',
    diagrams: [],
  },
  {
    part: 11,
    sec: '§3.10',
    titleFa: 'بخش ۱۱: میرایی غیرویـسکوز و مستقل از نرخ (میرایی سازه‌ای / هیسترتیک η)',
    titleEn: 'Part 11: Nonviscous & Rate-Independent (Structural / Hysteretic) Damping',
    diagrams: [],
  },
  {
    part: 12,
    sec: '§3.11',
    titleFa: 'بخش ۱۲: ارتعاش هارمونیک با اصطکاک خشک کولنی و شرط تشدید نامحدود',
    titleEn: 'Part 12: Harmonic Vibration with Coulomb Dry Friction & Unbounded Resonance Threshold',
    diagrams: ['viscous_vs_coulomb'],
  },
  {
    part: 13,
    sec: '§3.12',
    titleFa: 'بخش ۱۳: نمایش سری فوریه نیروهای تناوبی (تقارن، همگرایی و پدیده گیبس)',
    titleEn: 'Part 13: Fourier Series Representation of Periodic Forces (Symmetry & Gibbs)',
    diagrams: ['fourier_square_wave'],
  },
  {
    part: 14,
    sec: '§3.13',
    titleFa: 'بخش ۱۴: پاسخ سازه به نیروی تناوبی با اصل برهم‌نهی و تشدید هارمونیک‌های بالاتر',
    titleEn: 'Part 14: Response to Periodic Force via Linear Superposition & Higher-Harmonic Resonance',
    diagrams: ['harmonic_superposition'],
  },
];

function tierText(tier: Ch03ContentTier, isFa: boolean): { label: string; cls: string } {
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

const ReferenceTableBlock: React.FC<{ table: Ch03ReferenceTable; isFa: boolean }> = ({ table, isFa }) => (
  <div className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white/95 dark:bg-slate-900/75 overflow-hidden">
    <div className="px-4 py-3 border-b border-slate-200/75 dark:border-slate-700/65">
      <div className="text-[11px] font-bold text-sky-700 dark:text-sky-300">
        {table.tableNum}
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

const WorkedExampleCard: React.FC<{ ex: Ch03WorkedExample; isFa: boolean }> = ({ ex, isFa }) => {
  const [expanded, setExpanded] = useState(true);

  return (
    <article className="rounded-2xl border border-emerald-200/85 dark:border-emerald-800/65 bg-emerald-50/35 dark:bg-emerald-950/20 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="w-full px-4 py-3.5 flex items-start justify-between gap-3 text-start hover:bg-emerald-50/70 dark:hover:bg-emerald-950/35 transition-colors cursor-pointer"
      >
        <div className="min-w-0 space-y-0.5">
          <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5">
              <Calculator className="w-3.5 h-3.5 shrink-0" />
              <span>{isFa ? `مثال ${ex.number}` : `Example ${ex.number}`}</span>
            </span>
            {ex.isHypotheticalLabData && (
              <span className="text-amber-700 dark:text-amber-300 font-bold">
                · {isFa ? 'داده‌های آزمایشگاهی فرضی و آموزشی' : 'Hypothetical Educational Lab Data'}
              </span>
            )}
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
        <div className="px-4 pb-4 space-y-3.5 border-t border-emerald-200/60 dark:border-emerald-800/50 pt-3 text-xs sm:text-[13.5px]">
          <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
            <strong>{isFa ? 'صورت مسئله: ' : 'Problem Statement: '}</strong>
            <RichMathText text={isFa ? ex.problemStatementFa : ex.problemStatementEn} />
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl bg-white/85 dark:bg-slate-900/75 border border-slate-200/80 dark:border-slate-700/70 p-3 space-y-1">
              <div className="text-[11px] font-bold text-sky-700 dark:text-sky-300">
                {isFa ? 'داده‌های ورودی (SI)' : 'Given Data (SI)'}
              </div>
              <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-300">
                {(isFa ? ex.givenDataFa : ex.givenDataEn).map((g, i) => (
                  <li key={i}>
                    <RichMathText text={g} />
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-white/85 dark:bg-slate-900/75 border border-slate-200/80 dark:border-slate-700/70 p-3 space-y-1">
              <div className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                {isFa ? 'فرضیات مهندسی و یادداشت نمودار' : 'Assumptions & Diagram Note'}
              </div>
              <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-300">
                {(isFa ? ex.assumptionsFa : ex.assumptionsEn).map((a, i) => (
                  <li key={i}>
                    <RichMathText text={a} />
                  </li>
                ))}
              </ul>
              <p className="text-[11.5px] text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                <RichMathText text={isFa ? ex.diagramNoteFa : ex.diagramNoteEn} />
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 px-3 py-2">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
              {isFa ? 'روابط حاکم' : 'Governing Equations'}
            </div>
            <TextbookMath expr={ex.equationsTex} displayMode size="sm" />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {isFa ? 'مراحل حل گام‌به‌گام' : 'Step-by-Step Solution'}
            </div>
            {ex.steps.map((st, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-white/90 dark:bg-slate-900/75 border border-slate-200/75 dark:border-slate-700/70 p-3 space-y-1.5"
              >
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  <RichMathText text={isFa ? st.titleFa : st.titleEn} />
                </div>
                <TextbookMath expr={st.tex} displayMode size="sm" />
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-emerald-300/80 dark:border-emerald-700/70 bg-emerald-100/55 dark:bg-emerald-950/45 p-3 space-y-1.5">
            <div className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
              {isFa ? 'پاسخ نهایی' : 'Final Answer'}
            </div>
            <p className="text-slate-900 dark:text-slate-100 font-semibold leading-relaxed">
              <RichMathText text={isFa ? ex.finalAnswerFa : ex.finalAnswerEn} />
            </p>
            <p className="text-xs text-emerald-950 dark:text-emerald-200/90 leading-relaxed pt-1 border-t border-emerald-200 dark:border-emerald-800">
              <strong>{isFa ? 'تفسیر فیزیکی و مهندسی: ' : 'Physical Interpretation: '}</strong>
              <RichMathText text={isFa ? ex.interpretationFa : ex.interpretationEn} />
            </p>
          </div>
        </div>
      )}
    </article>
  );
};

export const ChopraCh03TextbookStudio: React.FC<Props> = ({ langMode }) => {
  const isFa = langMode !== 'en';
  const [activeTab, setActiveTab] = useState<StudioTab>('textbook');
  const [showProvenance, setShowProvenance] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const toggleReveal = (id: string) =>
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));

  const revealAllSolutions = () => {
    const allOpen = CH03_ASSESSMENT_PROBLEMS.every((p) => revealedIds[p.id]);
    const next: Record<string, boolean> = {};
    for (const p of CH03_ASSESSMENT_PROBLEMS) next[p.id] = !allOpen;
    setRevealedIds(next);
  };

  const formulaGroups = useMemo(() => {
    const map = new Map<string, typeof CH03_FORMULA_SHEET[number][]>();
    for (const item of CH03_FORMULA_SHEET) {
      const key = isFa ? item.categoryFa : item.categoryEn;
      const arr = map.get(key) ?? [];
      arr.push(item);
      map.set(key, arr);
    }
    return Array.from(map.entries());
  }, [isFa]);

  const tabs: { id: StudioTab; labelFa: string; labelEn: string; icon: React.ReactNode }[] = [
    {
      id: 'textbook',
      labelFa: 'درس‌نامه ۱۴بخشی و مثال‌ها',
      labelEn: '14-Part Monograph & Examples',
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      id: 'animations',
      labelFa: 'آزمایشگاه انیمیشن (۷+۱۳)',
      labelEn: 'Animation Studio (7 Labs + 13)',
      icon: <Film className="w-4 h-4" />,
    },
    {
      id: 'diagrams_tables',
      labelFa: '۱۷ نمودار و ۱۰ جدول مرجع',
      labelEn: '17 Diagrams & 10 Tables',
      icon: <Table2 className="w-4 h-4" />,
    },
    {
      id: 'seismic_clinic',
      labelFa: 'مهندسی زلزله و ۱۲ خطای رایج',
      labelEn: 'Seismic Bridge & 12 Misconceptions',
      icon: <ShieldAlert className="w-4 h-4" />,
    },
    {
      id: 'synthesis',
      labelFa: 'جمع‌بندی، فرمول‌ها و مسائل جامع',
      labelEn: 'Synthesis, Formulas & Capstones',
      icon: <GraduationCap className="w-4 h-4" />,
    },
  ];

  return (
    <section
      dir={isFa ? 'rtl' : 'ltr'}
      data-testid="chopra-ch03-textbook-studio"
      className="rounded-3xl border border-slate-200/90 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/85 shadow-sm overflow-hidden"
    >
      {/* Monograph Header */}
      <header className="p-5 sm:p-6 border-b border-slate-200/80 dark:border-slate-800 space-y-4 bg-gradient-to-b from-sky-50/75 via-white to-white dark:from-slate-900 dark:via-slate-900/95 dark:to-slate-900/90">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs font-bold text-sky-700 dark:text-sky-300 flex flex-wrap items-center gap-1.5">
              <BookMarked className="w-4 h-4 shrink-0" />
              <span>
                {isFa
                  ? 'درس‌نامه مستقل دانشگاهی · فصل سوم چوپرا (ویرایش ششم، بخش‌های ۳.۱ تا ۳.۱۳ + ضمیمه ۳)'
                  : 'Independent University Monograph · Chopra Ch. 3 (6th Ed., §§3.1–3.13 + App. 3)'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-snug">
              {isFa
                ? 'پاسخ سیستم‌های یک درجه آزادی به تحریک‌های هارمونیک و تناوبی'
                : 'Response to Harmonic and Periodic Excitations'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <RichMathText
                text={
                  isFa
                    ? 'پوشش عمیق و یکپارچه تشدید نامیرا و میرا، ضرایب $R_d, R_v, R_a$، اختلاف فاز چهارربعی، مولد دوار، پهنای باند نیم‌توان، جداسازی ارتعاش ($r > \\sqrt{2}$)، تحریک پایه، شتاب‌سنج/لرزه‌نگار، اتلاف انرژی ویسکوز و کولنی، میرایی مستقل از نرخ و تحلیل سری فوریه.'
                    : 'Rigorous self-study monograph covering undamped/damped resonance, $R_d, R_v, R_a$, four-quadrant phase, rotating shakers, half-power bandwidth, isolation ($r > \\sqrt{2}$), base excitation, accelerometers/seismometers, viscous/Coulomb/hysteretic energy, and Fourier superposition.'
                }
              />
            </p>
          </div>

          <button
            type="button"
            data-testid="ch03-provenance-toggle"
            onClick={() => setShowProvenance((s) => !s)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Compass className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>{isFa ? 'اعتبارسنجی علمی، ویرایش‌ها و مراجع' : 'Provenance, Editions & References'}</span>
            {showProvenance ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Clean inline metrics summary (zero static pills) */}
        <div className="text-xs text-slate-600 dark:text-slate-400 font-medium flex flex-wrap gap-x-2 gap-y-1">
          <span>{isFa ? '۱۴ بخش آموزشی' : '14 Monograph Parts'}</span>
          <span>·</span>
          <span>{isFa ? '۱۰ اثبات بدون پرش جبری' : '10 Gap-Free Derivations'}</span>
          <span>·</span>
          <span>{isFa ? '۱۲ مثال عددی SI' : '12 SI Worked Examples'}</span>
          <span>·</span>
          <span>{isFa ? '۱۷ نمودار مهندسی SVG' : '17 Engineering SVGs'}</span>
          <span>·</span>
          <span>{isFa ? '۷ شبیه‌ساز تعاملی + ۱۳ استوری‌بورد' : '7 Live Labs + 13 Storyboards'}</span>
          <span>·</span>
          <span>{isFa ? '۱۰ جدول مرجع' : '10 Reference Tables'}</span>
        </div>

        {/* Provenance & References Collapsible Drawer */}
        {showProvenance && (
          <div className="rounded-2xl border border-sky-200/80 dark:border-sky-800/70 bg-white dark:bg-slate-950/75 p-4 space-y-4 text-xs">
            <div className="space-y-1">
              <div className="font-bold text-sky-800 dark:text-sky-300">
                {isFa ? 'منبع مبنا و تفاوت‌های نمادگذاری ویرایش‌ها' : 'Primary Edition & Notation Differences'}
              </div>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                {isFa ? CH03_EDITION_PROVENANCE.primaryBookFa : CH03_EDITION_PROVENANCE.primaryBookEn}
              </p>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText
                  text={isFa ? CH03_EDITION_PROVENANCE.differencesFa : CH03_EDITION_PROVENANCE.differencesEn}
                />
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {CH03_EDITION_PROVENANCE.subsections.map((s) => (
                <div
                  key={s.sec}
                  className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-2.5 bg-slate-50/70 dark:bg-slate-900/60"
                >
                  <div className="font-bold text-slate-900 dark:text-slate-100">
                    <span dir="ltr" className="inline-block font-mono text-sky-700 dark:text-sky-300">{s.sec}</span> ·{' '}
                    {isFa ? s.titleFa : s.titleEn}
                  </div>
                  <div className="text-slate-600 dark:text-slate-400 mt-0.5">
                    <RichMathText text={isFa ? s.noteFa : s.noteEn} />
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="font-bold text-slate-900 dark:text-slate-100">
                {isFa ? 'مراجع علمی بین‌المللی مورد استناد' : 'Validated Academic References'}
              </div>
              <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                {CH03_ACADEMIC_REFERENCES.map((ref, i) => (
                  <li key={i} className="leading-relaxed">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{ref.citation}</span> —{' '}
                    <span>{isFa ? ref.roleFa : ref.roleEn}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Primary 5-Tab Bar */}
        <nav className="flex flex-wrap gap-2 pt-1" role="tablist" aria-label="Chopra Chapter 3 Studio Sections">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`ch03-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-[13px] font-bold flex items-center gap-2 border transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                    : 'bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {tab.icon}
                <span>{isFa ? tab.labelFa : tab.labelEn}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Tab Content */}
      <div className="p-4 sm:p-6 space-y-6">
        {/* TAB 1: 14-Part Monograph, Derivations, Inline Diagrams & 12 Worked Examples */}
        {activeTab === 'textbook' && (
          <div className="space-y-8">
            {/* Quick-Jump Index */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-950/50 p-3.5 space-y-2">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>{isFa ? 'فهرست سریع ۱۴ بخش فصل سوم' : 'Quick Jump — All 14 Monograph Parts'}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CHAPTER_PARTS.map((p) => (
                  <a
                    key={p.part}
                    href={`#ch03-part-${p.part}`}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400 hover:text-sky-700 dark:hover:text-sky-300 transition-colors"
                  >
                    {isFa ? `بخش ${p.part}` : `Part ${p.part}`}{' '}
                    <span dir="ltr" className="inline-block font-mono text-[10.5px] text-slate-500 dark:text-slate-400">({p.sec})</span>
                  </a>
                ))}
              </div>
            </div>

            {CHAPTER_PARTS.map((pm) => {
              const concepts = CH03_CONCEPT_CARDS.filter((c) => c.part === pm.part);
              const derivations = CH03_DERIVATIONS.filter((d) => d.part === pm.part);
              const examples = CH03_WORKED_EXAMPLES.filter((e) => e.part === pm.part);

              return (
                <section
                  key={pm.part}
                  id={`ch03-part-${pm.part}`}
                  className="space-y-4 scroll-mt-24 pb-6 border-b border-slate-200/75 dark:border-slate-800 last:border-b-0"
                >
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
                      <span dir="ltr" className="inline-block font-mono">{pm.sec}</span>
                      <span>·</span>
                      <span>{isFa ? `بخش ${pm.part} از ۱۴` : `Part ${pm.part} of 14`}</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                      <RichMathText text={isFa ? pm.titleFa : pm.titleEn} />
                    </h3>
                  </div>

                  {/* Concept Cards */}
                  {concepts.length > 0 && (
                    <div className="grid grid-cols-1 gap-3.5">
                      {concepts.map((card) => {
                        const t = tierText(card.tier, isFa);
                        return (
                          <article
                            key={card.id}
                            className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white dark:bg-slate-900/70 p-4 space-y-2.5"
                          >
                            <div className="text-[11px] font-bold flex flex-wrap items-center gap-1.5">
                              <span className={t.cls}>{t.label}</span>
                              <span className="text-slate-400">·</span>
                              <span dir="ltr" className="inline-block font-mono text-slate-500 dark:text-slate-400">{card.secRef}</span>
                            </div>
                            <h4 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white">
                              <RichMathText text={isFa ? card.titleFa : card.titleEn} />
                            </h4>
                            <p className="text-xs sm:text-[13.5px] text-slate-700 dark:text-slate-300 leading-7">
                              <RichMathText text={isFa ? card.bodyFa : card.bodyEn} />
                            </p>
                            <div className="rounded-xl bg-sky-50/75 dark:bg-sky-950/35 border border-sky-200/70 dark:border-sky-800/60 px-3 py-2 text-xs text-sky-950 dark:text-sky-200">
                              <strong>{isFa ? 'نکته کلیدی: ' : 'Key Takeaway: '}</strong>
                              <RichMathText text={isFa ? card.keyTakeawayFa : card.keyTakeawayEn} />
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}

                  {/* Gap-Free Derivations */}
                  {derivations.map((der) => {
                    const t = tierText(der.tier, isFa);
                    return (
                      <article
                        key={der.id}
                        className="rounded-2xl border border-sky-200/90 dark:border-sky-800/70 bg-sky-50/30 dark:bg-sky-950/20 p-4 space-y-3.5"
                      >
                        <div className="space-y-1">
                          <div className="text-[11px] font-bold flex items-center gap-1.5">
                            <span className={t.cls}>{t.label}</span>
                            <span className="text-slate-400">·</span>
                            <span className="font-mono text-sky-700 dark:text-sky-300">
                              {isFa ? 'اثبات تحلیلی کامل' : 'Full Derivation'} ({der.secRef})
                            </span>
                          </div>
                          <h4 className="text-sm sm:text-[15px] font-extrabold text-slate-900 dark:text-white">
                            <RichMathText text={isFa ? der.titleFa : der.titleEn} />
                          </h4>
                          <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
                            <RichMathText text={isFa ? der.physicalConceptFa : der.physicalConceptEn} />
                          </p>
                        </div>

                        <div className="text-xs text-slate-700 dark:text-slate-300">
                          <strong className="text-slate-900 dark:text-slate-100">
                            {isFa ? 'فرضیات: ' : 'Assumptions: '}
                          </strong>
                          <RichMathText text={(isFa ? der.assumptionsFa : der.assumptionsEn).join(' · ')} />
                        </div>

                        <div className="space-y-2">
                          {der.steps.map((step, i) => (
                            <div
                              key={i}
                              className="rounded-xl bg-white/95 dark:bg-slate-900/85 border border-slate-200/80 dark:border-slate-700/75 p-3 space-y-1"
                            >
                              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                <RichMathText text={isFa ? step.labelFa : step.labelEn} />
                              </div>
                              <TextbookMath expr={step.tex} displayMode size="sm" />
                            </div>
                          ))}
                        </div>

                        <div className="rounded-xl border-2 border-sky-400/80 dark:border-sky-600/80 bg-white dark:bg-slate-900 p-3">
                          <div className="text-[11px] font-bold text-sky-700 dark:text-sky-300 mb-1">
                            {isFa ? 'نتیجه نهایی و رابطه کلیدی' : 'Final Result'}
                          </div>
                          <TextbookMath expr={der.finalResultTex} displayMode size="sm" />
                        </div>

                        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/80">
                          <table className="w-full text-xs border-collapse">
                            <thead>
                              <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
                                <th className="px-3 py-2 text-start font-bold">{isFa ? 'نماد' : 'Symbol'}</th>
                                <th className="px-3 py-2 text-start font-bold">{isFa ? 'معنای فیزیکی' : 'Physical Meaning'}</th>
                                <th className="px-3 py-2 text-start font-bold">{isFa ? 'واحد SI' : 'SI Unit'}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                              {der.parameters.map((param, pi) => (
                                <tr key={pi}>
                                  <td className="px-3 py-1.5 whitespace-nowrap">
                                    <TextbookMath expr={param.symbolTex} size="sm" />
                                  </td>
                                  <td className="px-3 py-1.5 text-slate-700 dark:text-slate-300">
                                    <RichMathText text={isFa ? param.meaningFa : param.meaningEn} />
                                  </td>
                                  <td className="px-3 py-1.5 font-mono text-slate-600 dark:text-slate-400 whitespace-nowrap">
                                    {param.unit}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        <p className="text-xs text-amber-900 dark:text-amber-200 bg-amber-50/75 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 rounded-xl px-3 py-2 leading-relaxed">
                          <strong>{isFa ? 'دامنه اعتبار و محدودیت‌ها: ' : 'Scope & Limitations: '}</strong>
                          <RichMathText text={isFa ? der.limitationsFa : der.limitationsEn} />
                        </p>
                      </article>
                    );
                  })}

                  {/* Inline Diagrams for this Part */}
                  {pm.diagrams.length > 0 && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {pm.diagrams.map((diagId) => (
                        <ChopraCh03DiagramCard key={diagId} id={diagId} isFa={isFa} />
                      ))}
                    </div>
                  )}

                  {/* Worked Numerical Examples for this Part */}
                  {examples.map((ex) => (
                    <WorkedExampleCard key={ex.id} ex={ex} isFa={isFa} />
                  ))}
                </section>
              );
            })}
          </div>
        )}

        {/* TAB 2: Interactive Animation Studio (7 Labs + 13 Storyboards) */}
        {activeTab === 'animations' && <ChopraCh03InteractiveAnimations isFa={isFa} />}

        {/* TAB 3: Complete Gallery of 17 Engineering Diagrams & 10 Reference Tables */}
        {activeTab === 'diagrams_tables' && (
          <div className="space-y-8">
            <div className="space-y-3">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                {isFa ? 'گالری کامل ۱۷ نمودار و شکل مهندسی فصل سوم' : 'Complete Gallery of 17 Engineering Diagrams'}
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {CH03_DIAGRAM_SPECS.map((d) => (
                  <ChopraCh03DiagramCard key={d.id} id={d.id} isFa={isFa} />
                ))}
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                {isFa ? '۱۰ جدول مرجع، مقایسه‌ای و نمادشناسی SI فصل سوم' : '10 Educational Reference & SI Nomenclature Tables'}
              </h3>
              <div className="space-y-4">
                {CH03_REFERENCE_TABLES.map((tbl) => (
                  <ReferenceTableBlock key={tbl.id} table={tbl} isFa={isFa} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: 8 Earthquake Engineering Bridge Items + 12 Student Misconceptions */}
        {activeTab === 'seismic_clinic' && (
          <div className="space-y-8">
            <div className="space-y-3">
              <div className="rounded-2xl border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/75 dark:bg-amber-950/30 p-4 text-xs sm:text-[13px] text-amber-950 dark:text-amber-200 leading-relaxed flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <div>
                  <strong>{isFa ? 'مرز علمی کلیدی بین فصل ۳ و زلزله واقعی: ' : 'Critical Scientific Caveat: '}</strong>
                  <RichMathText
                    text={
                      isFa
                        ? 'زلزله واقعی یک تحریک پهن‌باند، گذرا و غیرتناوبی است و هرگز نباید به‌طور مستقیم با بار هارمونیک تک‌فرکانس ماندگار یکی فرض شود؛ اما تحلیل فصل سوم هسته فیزیکی تشدید، فیلتر فرکانسی خاک نرم (مانند مکزیکوسیتی ۱۹۸۵)، جداسازی لرزه‌ای پایه، کالیبراسیون شتاب‌نگاشت‌ها و طیف فوریه را می‌سازد.'
                        : 'Real earthquakes are broadband, transient, non-periodic excitations and must never be equated directly with steady-state single-frequency harmonic loads; however, Chapter 3 forms the mathematical core of resonant site amplification, seismic base isolation, accelerograph design, and Fourier spectra.'
                    }
                  />
                </div>
              </div>

              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                {isFa ? '۸ پیوند مستقیم فصل سوم با مهندسی زلزله و سازه' : '8 Direct Connections to Earthquake Engineering'}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CH03_SEISMIC_BRIDGE.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white dark:bg-slate-900/75 p-4 space-y-2.5"
                  >
                    <div className="text-[11px] font-bold text-sky-700 dark:text-sky-300">
                      {isFa ? `پیوند لرزه‌ای ${item.number} از ۸` : `Seismic Bridge ${item.number} of 8`}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      <RichMathText text={isFa ? item.questionFa : item.questionEn} />
                    </h4>
                    <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
                      <RichMathText text={isFa ? item.answerFa : item.answerEn} />
                    </p>
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/75 dark:border-slate-800 px-3 py-1.5">
                      <TextbookMath expr={item.keyEquationTex} displayMode size="sm" />
                    </div>
                    <p className="text-[11.5px] text-amber-900 dark:text-amber-300 bg-amber-50/70 dark:bg-amber-950/25 rounded-lg px-2.5 py-1.5">
                      <strong>{isFa ? 'تذکر علمی: ' : 'Caveat: '}</strong>
                      <RichMathText text={isFa ? item.caveatFa : item.caveatEn} />
                    </p>
                  </article>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                {isFa ? 'کلینیک ۱۲ خطای مفهومی و اشتباه رایج دانشجویان در فصل سوم' : 'Clinic of 12 Common Student Misconceptions'}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CH03_MISCONCEPTIONS.map((m) => (
                  <article
                    key={m.id}
                    className="rounded-2xl border border-rose-200/80 dark:border-rose-900/60 bg-white dark:bg-slate-900/80 p-4 space-y-2.5 text-xs sm:text-[13px]"
                  >
                    <div className="text-[11px] font-bold text-rose-700 dark:text-rose-300">
                      {isFa ? `خطای رایج ${m.number} از ۱۲` : `Misconception ${m.number} of 12`}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      <RichMathText text={isFa ? m.titleFa : m.titleEn} />
                    </h4>
                    <div className="rounded-xl bg-rose-50/80 dark:bg-rose-950/35 border border-rose-200/70 dark:border-rose-800/50 p-2.5 text-rose-950 dark:text-rose-200">
                      <strong>{isFa ? 'برداشت نادرست: ' : 'Misconception: '}</strong>
                      <RichMathText text={isFa ? m.wrongFa : m.wrongEn} />
                    </div>
                    <div className="rounded-xl bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200/70 dark:border-emerald-800/50 p-2.5 text-emerald-950 dark:text-emerald-200">
                      <strong>{isFa ? 'توضیح علمی صحیح: ' : 'Scientific Correction: '}</strong>
                      <RichMathText text={isFa ? m.correctFa : m.correctEn} />
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300">
                      <strong>{isFa ? 'مثال روشنگر: ' : 'Illustrative Example: '}</strong>
                      <RichMathText text={isFa ? m.exampleFa : m.exampleEn} />
                    </p>
                    <p className="text-xs text-sky-800 dark:text-sky-300 flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>
                        <strong>{isFa ? 'راهکار پیشگیری: ' : 'How to Avoid: '}</strong>
                        <RichMathText text={isFa ? m.preventionFa : m.preventionEn} />
                      </span>
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: Synthesis, Concept Map, Formula Review Sheet & Assessment/Capstone Problems */}
        {activeTab === 'synthesis' && (
          <div className="space-y-8">
            <ChopraCh03ConceptMapSvg isFa={isFa} />

            {/* Formula Review Sheet */}
            <div className="space-y-4">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                {isFa ? 'برگه مرور سریع فرمول‌های کلیدی فصل سوم' : 'Chapter 3 Quick Formula Review Sheet'}
              </h3>
              <div className="grid grid-cols-1 gap-4">
                {formulaGroups.map(([cat, items]) => (
                  <div
                    key={cat}
                    className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white dark:bg-slate-900/75 p-4 space-y-3"
                  >
                    <h4 className="text-xs font-extrabold text-sky-700 dark:text-sky-300 border-b border-slate-200 dark:border-slate-800 pb-2">
                      {cat}
                    </h4>
                    <div className="space-y-2.5">
                      {items.map((f, idx) => (
                        <div key={idx} className="space-y-1">
                          <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            <RichMathText text={isFa ? f.labelFa : f.labelEn} />
                          </div>
                          <div className="rounded-lg bg-slate-50 dark:bg-slate-950/70 px-3 py-2 border border-slate-200/70 dark:border-slate-800 overflow-x-auto">
                            <TextbookMath expr={f.tex} displayMode size="sm" />
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            <RichMathText text={isFa ? f.scopeFa : f.scopeEn} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Assessment & Capstone Problems */}
            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                    {isFa
                      ? 'ارزیابی نهایی: پرسش‌های مفهومی، مسائل محاسباتی و ۲ مسئله جامع نهایی (Capstone)'
                      : 'Final Assessment: Conceptual, Computational & 2 Comprehensive Capstones'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {isFa
                      ? 'ابتدا خودتان حل کنید و سپس پاسخ تشریحی و فرمول‌بندی کامل را آشکار سازید.'
                      : 'Attempt each problem independently before revealing the full analytical solution.'}
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="ch03-reveal-all-solutions"
                  onClick={revealAllSolutions}
                  className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {CH03_ASSESSMENT_PROBLEMS.every((p) => revealedIds[p.id]) ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>{isFa ? 'پنهان کردن همه پاسخ‌ها' : 'Hide All Solutions'}</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>{isFa ? 'نمایش همه پاسخ‌های تشریحی' : 'Reveal All Solutions'}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="space-y-3.5">
                {CH03_ASSESSMENT_PROBLEMS.map((prob) => {
                  const open = !!revealedIds[prob.id];
                  const kindLabel =
                    prob.kind === 'capstone_harmonic'
                      ? isFa ? 'مسئله جامع ۱: تشدید، میرایی و جداسازی' : 'Capstone 1: Harmonic, Damping & Isolation'
                      : prob.kind === 'capstone_fourier'
                        ? isFa ? 'مسئله جامع ۲: سری فوریه و تحریک تناوبی' : 'Capstone 2: Fourier & Periodic Response'
                        : prob.kind === 'computational'
                          ? isFa ? 'مسئله محاسباتی' : 'Computational Problem'
                          : isFa ? 'پرسش مفهومی' : 'Conceptual Question';

                  return (
                    <article
                      key={prob.id}
                      className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white dark:bg-slate-900/80 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                          <span className="font-mono">{prob.code}</span> · {kindLabel}
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleReveal(prob.id)}
                          className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          {open
                            ? isFa ? 'بستن پاسخ' : 'Hide Solution'
                            : isFa ? 'نمایش پاسخ تشریحی' : 'Show Solution'}
                        </button>
                      </div>

                      <p className="text-xs sm:text-[13.5px] text-slate-800 dark:text-slate-100 leading-relaxed font-medium">
                        <RichMathText text={isFa ? prob.promptFa : prob.promptEn} />
                      </p>

                      {open && (
                        <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/55 dark:bg-emerald-950/30 p-3.5 space-y-2.5">
                          <p className="text-xs sm:text-[13px] text-slate-800 dark:text-slate-200 leading-relaxed">
                            <RichMathText text={isFa ? prob.solutionFa : prob.solutionEn} />
                          </p>
                          <div className="rounded-lg bg-white/90 dark:bg-slate-900/85 border border-emerald-200/70 dark:border-emerald-800/60 px-3 py-2">
                            <TextbookMath expr={prob.solutionTex} displayMode size="sm" />
                          </div>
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
