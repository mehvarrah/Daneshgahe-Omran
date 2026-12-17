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
  CH04_ACADEMIC_REFERENCES,
  CH04_CONCEPT_CARDS,
  CH04_DERIVATIONS,
  CH04_DIAGRAM_SPECS,
  CH04_EDITION_PROVENANCE,
  CH04_NOMENCLATURE,
  type Ch04ContentTier,
  type Ch04DiagramId,
} from '../data/faculties/fac07/chopra_ch04_textbook_core';
import {
  CH04_CHAPTER5_BRIDGE,
  CH04_DECISION_RULES,
  CH04_FORMULA_SHEET,
  CH04_MISCONCEPTIONS,
  CH04_PRACTICE_EXERCISES,
  CH04_REFERENCE_TABLES,
  CH04_WORKED_EXAMPLES,
  type Ch04ReferenceTable,
  type Ch04WorkedExample,
} from '../data/faculties/fac07/chopra_ch04_textbook_practice';
import {
  ChopraCh04ConceptMapSvg,
  ChopraCh04DecisionMapSvg,
  ChopraCh04DiagramCard,
} from './ChopraCh04EngineeringDiagrams';
import { ChopraCh04InteractiveAnimations } from './ChopraCh04InteractiveAnimations';
import { RichMathText, TextbookMath } from './TextbookMath';

interface Props {
  langMode: LangMode;
}

type StudioTab =
  | 'textbook'
  | 'animations'
  | 'diagrams_tables'
  | 'examples_clinic'
  | 'synthesis';

interface PartMeta {
  part: number;
  sec: string;
  titleFa: string;
  titleEn: string;
  diagrams: readonly Ch04DiagramId[];
}

const CHAPTER_PARTS: readonly PartMeta[] = [
  {
    part: 1,
    sec: '§4.0–4.1',
    titleFa: 'بخش ۱: پیش‌نیازها، چشم‌انداز کلان، قرارداد علامت‌ها و چهار نوع پاسخ دینامیکی',
    titleEn: 'Part 1: Prerequisites, Big Picture, Sign Conventions & Four Response Types',
    diagrams: ['sdof_arbitrary_input'],
  },
  {
    part: 2,
    sec: '§4.1',
    titleFa: 'بخش ۲: پاسخ به ضربه واحد ($\\delta(t)$ و تابع $h(t)$ با واحد SI $\\text{s/kg}$)',
    titleEn: 'Part 2: Response to Unit Impulse ($\\delta(t)$ & Impulse Response $h(t)$)',
    diagrams: ['unit_impulse_response'],
  },
  {
    part: 3,
    sec: '§4.2',
    titleFa: 'بخش ۳: نیروی دلخواه و انتگرال دوهامل (کانولوشن، $t$ در برابر $\\tau$ و محدودیت خطی‌بودن)',
    titleEn: 'Part 3: Arbitrary Force & Duhamel’s Integral (Convolution, $t$ vs. $\\tau$, LTI Limits)',
    diagrams: ['duhamel_superposition'],
  },
  {
    part: 4,
    sec: '§4.3',
    titleFa: 'بخش ۴: نیروی پله‌ای ناگهانی ($F_0 H(t)$، گذرا در برابر ماندگار و ضریب $R_d \\le 2$)',
    titleEn: 'Part 4: Sudden Step Force ($F_0 H(t)$, Transient vs. Steady & Peak Overshoot)',
    diagrams: ['step_force_response'],
  },
  {
    part: 5,
    sec: '§4.4',
    titleFa: 'بخش ۵: نیروی رمپ خطی ($F_0 t/t_r$، مقایسه با شبه‌استاتیک و تأخیر میرایی $2\\zeta/\\omega_n$)',
    titleEn: 'Part 5: Linear Ramp Force (Dynamic vs. Quasi-Static & Viscous Lag)',
    diagrams: ['ramp_force_response'],
  },
  {
    part: 6,
    sec: '§4.5',
    titleFa: 'بخش ۶: نیروی پله‌ای با زمان خیز محدود ($t_r$ و توقف کامل نوسان در $t_r/T_n = 1, 2, \\dots$)',
    titleEn: 'Part 6: Step Force with Finite Rise Time ($t_r$ & Zero Residual at Integer $t_r/T_n$)',
    diagrams: ['finite_rise_step'],
  },
  {
    part: 7,
    sec: '§4.6',
    titleFa: 'بخش ۷: روش‌های حل پاسخ پالسی و دلخواه (کلاسیک ODE، دوهامل و پل مفهومی به عددی فصل ۵)',
    titleEn: 'Part 7: Solution Methods (Classical ODE, Duhamel & Conceptual Bridge to Ch. 5)',
    diagrams: [],
  },
  {
    part: 8,
    sec: '§4.7',
    titleFa: 'بخش ۸: پالس مستطیلی (فاز بارگذاری، ارتعاش آزاد پس از $t_d$ و طیف شوک)',
    titleEn: 'Part 8: Rectangular Pulse (Forced Phase, Free Vibration & Shock Spectrum)',
    diagrams: ['three_pulses_compare'],
  },
  {
    part: 9,
    sec: '§4.8',
    titleFa: 'بخش ۹: پالس نیم‌سینوسی (تشدید تک‌نیم‌چرخه‌ای $t_d = T_n/2$ و قله $R_d \\approx 1.77$)',
    titleEn: 'Part 9: Half-Cycle Sine Pulse ($t_d = T_n/2$ Limit & Peak $R_d \\approx 1.77$)',
    diagrams: [],
  },
  {
    part: 10,
    sec: '§4.9',
    titleFa: 'بخش ۱۰: پالس مثلثی متقارن (برهم‌نهی دقیق سه‌رمپ و کمترین تکانه کل)',
    titleEn: 'Part 10: Symmetrical Triangular Pulse (Exact Three-Ramp Superposition)',
    diagrams: [],
  },
  {
    part: 11,
    sec: '§4.10',
    titleFa: 'بخش ۱۱: اثر شکل پالس، طیف شوک و تقریب ضربه‌ای پالس‌های کوتاه ($t_d/T_n \\lesssim 1/4$)',
    titleEn: 'Part 11: Pulse-Shape Effects, Shock Spectra & Short-Pulse Approximation',
    diagrams: ['equal_impulse_pulses', 'shock_spectra_compare'],
  },
  {
    part: 12,
    sec: '§4.11',
    titleFa: 'بخش ۱۲: اثر میرایی لزج در بارهای پله‌ای و پالسی (قله نخست در برابر فروکش آزاد)',
    titleEn: 'Part 12: Effects of Viscous Damping (First Peak vs. Post-Pulse Decay)',
    diagrams: ['damping_effect_step_pulse'],
  },
  {
    part: 13,
    sec: '§4.12',
    titleFa: 'بخش ۱۳: پاسخ سازه به حرکت زمین (نیروی مؤثر $-m\\ddot{u}_g$ و مرز مطلق $u$ از $u^t$)',
    titleEn: 'Part 13: Response to Ground Motion (Effective Force $-m\\ddot{u}_g$ & $u$ vs. $u^t$)',
    diagrams: ['base_motion_rel_abs'],
  },
];

function tierText(tier: Ch04ContentTier, isFa: boolean): { label: string; cls: string } {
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

const ReferenceTableBlock: React.FC<{ table: Ch04ReferenceTable; isFa: boolean }> = ({ table, isFa }) => (
  <div className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white/95 dark:bg-slate-900/75 overflow-hidden">
    <div className="px-4 py-3 border-b border-slate-200/75 dark:border-slate-700/65">
      <div className="text-[11px] font-bold text-sky-700 dark:text-sky-300">{table.tableNum}</div>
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
            <tr key={rIdx} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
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

const WorkedExampleCard: React.FC<{ ex: Ch04WorkedExample; isFa: boolean }> = ({ ex, isFa }) => {
  const [expanded, setExpanded] = useState(true);

  return (
    <article className="rounded-2xl border border-emerald-200/85 dark:border-emerald-800/65 bg-emerald-50/35 dark:bg-emerald-950/20 overflow-hidden">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((e) => !e)}
        className="w-full px-4 py-3.5 flex items-start justify-between gap-3 text-start hover:bg-emerald-50/70 dark:hover:bg-emerald-950/35 transition-colors cursor-pointer"
      >
        <div className="min-w-0 space-y-0.5">
          <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
            <Calculator className="w-3.5 h-3.5 shrink-0" />
            <span>{isFa ? `مثال عددی ${ex.number} (واحد SI)` : `Worked Example ${ex.number} (SI)`}</span>
          </div>
          <h4 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100 leading-snug">
            <RichMathText text={isFa ? ex.titleFa : ex.titleEn} />
          </h4>
        </div>
        <span className="text-emerald-700 dark:text-emerald-300 shrink-0 mt-1">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-3.5 border-t border-emerald-200/65 dark:border-emerald-800/50 pt-3.5 text-xs sm:text-[13px] leading-relaxed">
          <p className="text-slate-800 dark:text-slate-200 font-medium">
            <RichMathText text={isFa ? ex.problemStatementFa : ex.problemStatementEn} />
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/70 p-3">
              <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                {isFa ? 'داده‌ها (Given):' : 'Given Data:'}
              </div>
              <ul className="space-y-1 text-slate-600 dark:text-slate-300 list-disc ps-4">
                {(isFa ? ex.givenDataFa : ex.givenDataEn).map((g, i) => (
                  <li key={i}><RichMathText text={g} /></li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/70 p-3">
              <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                {isFa ? 'مجهولات (Required):' : 'Unknowns:'}
              </div>
              <ul className="space-y-1 text-slate-600 dark:text-slate-300 list-disc ps-4">
                {(isFa ? ex.unknownsFa : ex.unknownsEn).map((u, i) => (
                  <li key={i}><RichMathText text={u} /></li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/70 p-3">
              <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                {isFa ? 'فرضیات و روش حل:' : 'Assumptions & Method:'}
              </div>
              <ul className="space-y-1 text-slate-600 dark:text-slate-300 list-disc ps-4">
                {(isFa ? ex.assumptionsFa : ex.assumptionsEn).map((a, i) => (
                  <li key={i}><RichMathText text={a} /></li>
                ))}
              </ul>
              <p className="mt-1.5 text-[11px] text-sky-700 dark:text-sky-300 font-medium">
                <RichMathText text={isFa ? ex.methodChoiceFa : ex.methodChoiceEn} />
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-sky-50/75 dark:bg-sky-950/25 border border-sky-200/70 dark:border-sky-800/50 px-3 py-2 text-[11.5px] text-sky-900 dark:text-sky-100">
            <span className="font-bold me-1">{isFa ? 'بررسی سازگاری واحدها (SI):' : 'SI Unit Check:'}</span>
            <RichMathText text={isFa ? ex.unitCheckFa : ex.unitCheckEn} />
          </div>

          <div dir="ltr" className="rounded-xl bg-white dark:bg-slate-900/85 border border-slate-200/80 dark:border-slate-700/70 p-3 overflow-x-auto">
            <TextbookMath expr={ex.equationsTex} displayMode size="sm" />
          </div>

          <div className="space-y-2.5">
            {ex.steps.map((st, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-white/90 dark:bg-slate-900/75 border border-slate-200/75 dark:border-slate-700/70 p-3 space-y-1.5"
              >
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  <RichMathText text={isFa ? st.titleFa : st.titleEn} />
                </div>
                <div dir="ltr" className="overflow-x-auto">
                  <TextbookMath expr={st.tex} displayMode size="sm" />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-emerald-100/75 dark:bg-emerald-950/50 border border-emerald-300/80 dark:border-emerald-700/60 p-3 space-y-1.5">
            <div className="font-bold text-emerald-900 dark:text-emerald-200">
              <span className="me-1.5">{isFa ? 'پاسخ نهایی:' : 'Final Result:'}</span>
              <RichMathText text={isFa ? ex.finalAnswerFa : ex.finalAnswerEn} />
            </div>
            <div className="text-slate-800 dark:text-slate-200">
              <span className="font-bold me-1.5">{isFa ? 'تفسیر فیزیکی:' : 'Physical Interpretation:'}</span>
              <RichMathText text={isFa ? ex.interpretationFa : ex.interpretationEn} />
            </div>
            <div className="text-emerald-900/90 dark:text-emerald-200/90 text-[11.5px]">
              <span className="font-bold me-1.5">{isFa ? 'آزمون معقولیت (Sanity Check):' : 'Sanity Check:'}</span>
              <RichMathText text={isFa ? ex.sanityCheckFa : ex.sanityCheckEn} />
            </div>
          </div>
        </div>
      )}
    </article>
  );
};

export const ChopraCh04TextbookStudio: React.FC<Props> = ({ langMode }) => {
  const isFa = langMode !== 'en';
  const [activeTab, setActiveTab] = useState<StudioTab>('textbook');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const cardsByPart = useMemo(() => {
    const map = new Map<number, typeof CH04_CONCEPT_CARDS[number][]>();
    for (const c of CH04_CONCEPT_CARDS) {
      const list = map.get(c.part) ?? [];
      list.push(c);
      map.set(c.part, list);
    }
    return map;
  }, []);

  const derivationsByPart = useMemo(() => {
    const map = new Map<number, typeof CH04_DERIVATIONS[number][]>();
    for (const d of CH04_DERIVATIONS) {
      const list = map.get(d.part) ?? [];
      list.push(d);
      map.set(d.part, list);
    }
    return map;
  }, []);

  const examplesByPart = useMemo(() => {
    const map = new Map<number, typeof CH04_WORKED_EXAMPLES[number][]>();
    for (const ex of CH04_WORKED_EXAMPLES) {
      const list = map.get(ex.part) ?? [];
      list.push(ex);
      map.set(ex.part, list);
    }
    return map;
  }, []);

  const toggleReveal = (id: string) =>
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));

  const jumpToPart = (part: number) => {
    setActiveTab('textbook');
    window.setTimeout(() => {
      document.getElementById(`ch04-part-${part}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const tabs: { id: StudioTab; icon: React.ReactNode; fa: string; en: string }[] = [
    { id: 'textbook', icon: <BookOpen className="w-4 h-4" />, fa: 'درس‌نامه جامع (۱۳ بخش)', en: 'Full Monograph (13 Parts)' },
    { id: 'animations', icon: <Film className="w-4 h-4" />, fa: 'آزمایشگاه انیمیشن (۵ شبیه‌ساز)', en: 'Interactive Labs (5 Sims)' },
    { id: 'diagrams_tables', icon: <Table2 className="w-4 h-4" />, fa: 'نگاره‌ها و جداول (۱۱ شکل + ۵ جدول)', en: 'Diagrams & Tables (11 + 5)' },
    { id: 'examples_clinic', icon: <ShieldAlert className="w-4 h-4" />, fa: 'مثال‌ها، تمرین‌ها و دام‌های امتحانی', en: 'Examples, Exercises & Traps' },
    { id: 'synthesis', icon: <Compass className="w-4 h-4" />, fa: 'جمع‌بندی، فرمول‌نامه و پل فصل ۵', en: 'Synthesis, Formulas & Ch. 5' },
  ];

  return (
    <section
      data-testid="chopra-ch04-textbook-studio"
      className="rounded-3xl border border-slate-200/90 dark:border-slate-700/80 bg-white/95 dark:bg-[#0F1E2C]/95 shadow-sm overflow-hidden"
    >
      {/* Authoritative Monograph Header */}
      <header className="px-5 sm:px-6 pt-5 pb-4 border-b border-slate-200/80 dark:border-slate-700/75 bg-gradient-to-b from-sky-50/75 via-white to-white dark:from-sky-950/35 dark:via-[#0F1E2C] dark:to-[#0F1E2C] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="inline-flex items-center gap-2 font-bold text-sky-800 dark:text-sky-300">
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span>
              {isFa
                ? 'درس‌نامه مستقل و جامع دانشگاهی — فصل چهارم دینامیک سازه‌ها'
                : 'Independent University Monograph — Chapter 4 Structural Dynamics'}
            </span>
          </div>
          <span dir="ltr" className="font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            Chopra 6th Ed. · §§4.1–4.12
          </span>
        </div>

        <div className="space-y-1">
          <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-snug">
            {isFa ? CH04_EDITION_PROVENANCE.primaryBookFa : CH04_EDITION_PROVENANCE.primaryBookEn}
          </h2>
          <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl">
            <RichMathText
              text={isFa ? CH04_EDITION_PROVENANCE.differencesFa : CH04_EDITION_PROVENANCE.differencesEn}
            />
          </p>
        </div>

        {/* Navigation Tabs */}
        <nav aria-label={isFa ? 'بخش‌های درس‌نامه فصل ۴' : 'Chapter 4 Studio Tabs'} className="flex flex-wrap gap-1.5 pt-1">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`ch04-tab-${tab.id}`}
                aria-pressed={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-[13px] font-bold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#173B59] dark:bg-sky-600 text-white border-[#173B59] dark:border-sky-600 shadow-xs'
                    : 'bg-white dark:bg-slate-900/75 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {tab.icon}
                <span>{isFa ? tab.fa : tab.en}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <div className="p-4 sm:p-6 space-y-6">
        {/* TAB 1: FULL MONOGRAPH (13 PARTS) */}
        {activeTab === 'textbook' && (
          <div className="space-y-8">
            {/* Unified SI Nomenclature Table */}
            <div className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-slate-50/70 dark:bg-slate-900/60 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200/75 dark:border-slate-700/65 flex items-center justify-between gap-2 flex-wrap">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <span>{isFa ? 'جدول نمادگذاری و واحدهای استاندارد SI فصل چهارم' : 'Unified SI Nomenclature Table (Chapter 4)'}</span>
                </h3>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isFa ? 'هماهنگ با ویرایش ششم چوپرا' : 'Aligned with Chopra 6th Ed.'}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-[13px] border-collapse">
                  <thead>
                    <tr className="bg-white/90 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
                      <th className="px-3.5 py-2 text-start font-bold text-slate-800 dark:text-slate-100">{isFa ? 'نماد' : 'Symbol'}</th>
                      <th className="px-3.5 py-2 text-start font-bold text-slate-800 dark:text-slate-100">{isFa ? 'تعریف و مفهوم فیزیکی' : 'Physical Meaning'}</th>
                      <th className="px-3.5 py-2 text-start font-bold text-slate-800 dark:text-slate-100">{isFa ? 'واحد SI' : 'SI Unit'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                    {CH04_NOMENCLATURE.map((row, idx) => (
                      <tr key={idx} className="hover:bg-white/60 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-3.5 py-2 whitespace-nowrap font-semibold text-sky-800 dark:text-sky-300" dir="ltr">
                          <TextbookMath expr={row.symbolTex} size="sm" />
                        </td>
                        <td className="px-3.5 py-2 text-slate-700 dark:text-slate-300 space-y-0.5">
                          <div className="font-semibold text-slate-900 dark:text-slate-100">
                            <RichMathText text={isFa ? row.nameFa : row.nameEn} />
                          </div>
                          <div className="text-[11.5px] text-slate-600 dark:text-slate-400">
                            <RichMathText text={isFa ? row.noteFa : row.noteEn} />
                          </div>
                        </td>
                        <td className="px-3.5 py-2 whitespace-nowrap font-mono text-slate-600 dark:text-slate-400" dir="ltr">
                          {row.siUnit}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick-Jump TOC */}
            <div className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-slate-50/75 dark:bg-slate-900/55 p-4 space-y-2.5">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <BookMarked className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>{isFa ? 'فهرست سریع ۱۳ بخش درس‌نامه فصل ۴:' : 'Quick-Jump Monograph Outline (13 Parts):'}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {CHAPTER_PARTS.map((p) => (
                  <button
                    key={p.part}
                    type="button"
                    onClick={() => jumpToPart(p.part)}
                    className="text-start px-3 py-2 rounded-xl border border-slate-200/85 dark:border-slate-700/75 bg-white dark:bg-slate-900/80 hover:border-sky-400 dark:hover:border-sky-500 text-xs transition-colors cursor-pointer"
                  >
                    <span dir="ltr" className="inline-block font-mono text-[11px] font-bold text-sky-700 dark:text-sky-300 me-1.5">
                      {p.sec}
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      <RichMathText text={isFa ? p.titleFa : p.titleEn} />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Concept Map SVG */}
            <ChopraCh04ConceptMapSvg isFa={isFa} />

            {/* All 13 Parts Sequentially */}
            <div className="space-y-8">
              {CHAPTER_PARTS.map((partMeta) => {
                const cards = cardsByPart.get(partMeta.part) ?? [];
                const ders = derivationsByPart.get(partMeta.part) ?? [];
                const exs = examplesByPart.get(partMeta.part) ?? [];

                return (
                  <section
                    key={partMeta.part}
                    id={`ch04-part-${partMeta.part}`}
                    className="scroll-mt-24 rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-slate-50/40 dark:bg-slate-900/40 p-4 sm:p-5 space-y-4"
                  >
                    <div className="border-b border-slate-200/80 dark:border-slate-700/70 pb-3 flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-base sm:text-lg font-extrabold text-[#173B59] dark:text-white leading-snug">
                        <RichMathText text={isFa ? partMeta.titleFa : partMeta.titleEn} />
                      </h3>
                      <span dir="ltr" className="inline-block font-mono text-xs font-bold text-sky-700 dark:text-sky-300 shrink-0">
                        {partMeta.sec}
                      </span>
                    </div>

                    {/* Concept Cards */}
                    <div className="space-y-3">
                      {cards.map((card) => {
                        const badge = tierText(card.tier, isFa);
                        return (
                          <article
                            key={card.id}
                            className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white dark:bg-slate-900/80 p-4 space-y-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                              <span className={badge.cls}>{badge.label}</span>
                              <span dir="ltr" className="inline-block font-mono text-slate-500 dark:text-slate-400">
                                {card.secRef}
                              </span>
                            </div>
                            <h4 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100">
                              <RichMathText text={isFa ? card.titleFa : card.titleEn} />
                            </h4>
                            <p className="text-[13.5px] sm:text-sm text-slate-700 dark:text-slate-300 leading-[1.9]">
                              <RichMathText text={isFa ? card.bodyFa : card.bodyEn} />
                            </p>
                            <div className="rounded-xl bg-sky-50/75 dark:bg-sky-950/25 border border-sky-200/75 dark:border-sky-800/50 px-3.5 py-2 text-xs text-sky-900 dark:text-sky-100 leading-relaxed">
                              <span className="font-bold me-1.5">{isFa ? 'نکته کلیدی:' : 'Key Takeaway:'}</span>
                              <RichMathText text={isFa ? card.keyTakeawayFa : card.keyTakeawayEn} />
                            </div>
                          </article>
                        );
                      })}
                    </div>

                    {/* Derivations */}
                    {ders.map((der) => (
                      <article
                        key={der.id}
                        className="rounded-2xl border border-indigo-200/85 dark:border-indigo-800/65 bg-indigo-50/30 dark:bg-indigo-950/20 p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                          <span className="text-indigo-700 dark:text-indigo-300">{der.eqNumber}</span>
                          <span dir="ltr" className="inline-block font-mono text-slate-500 dark:text-slate-400">
                            {der.secRef}
                          </span>
                        </div>
                        <h4 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100">
                          <RichMathText text={isFa ? der.titleFa : der.titleEn} />
                        </h4>
                        <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
                          <RichMathText text={isFa ? der.physicalConceptFa : der.physicalConceptEn} />
                        </p>

                        <div className="rounded-xl bg-white/85 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/70 p-3 text-xs">
                          <div className="font-bold text-slate-700 dark:text-slate-300 mb-1">
                            {isFa ? 'فرضیات استخراج:' : 'Derivation Assumptions:'}
                          </div>
                          <ul className="list-disc ps-4 space-y-1 text-slate-600 dark:text-slate-300">
                            {(isFa ? der.assumptionsFa : der.assumptionsEn).map((a, i) => (
                              <li key={i}><RichMathText text={a} /></li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-2">
                          {der.steps.map((st, idx) => (
                            <div
                              key={idx}
                              className="rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-700/70 p-3 space-y-1.5"
                            >
                              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                <RichMathText text={isFa ? st.labelFa : st.labelEn} />
                              </div>
                              <div dir="ltr" className="overflow-x-auto">
                                <TextbookMath expr={st.tex} displayMode size="sm" />
                              </div>
                            </div>
                          ))}
                        </div>

                        <div
                          dir="ltr"
                          className="rounded-xl bg-indigo-100/70 dark:bg-indigo-950/55 border border-indigo-300/80 dark:border-indigo-700/60 p-3.5 overflow-x-auto"
                        >
                          <TextbookMath expr={der.finalResultTex} displayMode size="sm" />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          {der.parameters.map((pm, idx) => (
                            <div
                              key={idx}
                              className="flex items-baseline justify-between gap-2 rounded-lg bg-white/85 dark:bg-slate-900/70 border border-slate-200/75 dark:border-slate-700/70 px-3 py-1.5"
                            >
                              <div className="flex items-baseline gap-2 min-w-0">
                                <span dir="ltr" className="font-semibold text-indigo-800 dark:text-indigo-300 shrink-0">
                                  <TextbookMath expr={pm.symbolTex} size="sm" />
                                </span>
                                <span className="text-slate-700 dark:text-slate-300">
                                  <RichMathText text={isFa ? pm.meaningFa : pm.meaningEn} />
                                </span>
                              </div>
                              <span dir="ltr" className="font-mono text-[11px] text-slate-500 shrink-0">
                                {pm.unit}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="text-xs text-amber-900 dark:text-amber-200 bg-amber-50/75 dark:bg-amber-950/25 border border-amber-200/75 dark:border-amber-800/50 rounded-xl px-3.5 py-2 leading-relaxed">
                          <span className="font-bold me-1.5">{isFa ? 'محدودیت و دامنه اعتبار:' : 'Scope & Limitations:'}</span>
                          <RichMathText text={isFa ? der.limitationsFa : der.limitationsEn} />
                        </div>
                      </article>
                    ))}

                    {/* Contextual Inline Engineering Diagrams */}
                    {partMeta.diagrams.length > 0 && (
                      <div className="grid grid-cols-1 gap-4">
                        {partMeta.diagrams.map((diagId) => (
                          <ChopraCh04DiagramCard key={diagId} id={diagId} isFa={isFa} />
                        ))}
                      </div>
                    )}

                    {/* Contextual Inline Worked Examples */}
                    {exs.length > 0 && (
                      <div className="space-y-3">
                        {exs.map((ex) => (
                          <WorkedExampleCard key={ex.id} ex={ex} isFa={isFa} />
                        ))}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: 5 INTERACTIVE PHYSICS ANIMATIONS */}
        {activeTab === 'animations' && <ChopraCh04InteractiveAnimations isFa={isFa} />}

        {/* TAB 3: ALL 11 DIAGRAMS + 5 COMPARISON TABLES */}
        {activeTab === 'diagrams_tables' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <h3 className="text-base sm:text-lg font-extrabold text-[#173B59] dark:text-white">
                {isFa ? 'اطلس کامل ۱۱ نگاره تحلیلی و مهندسی فصل چهارم' : 'Complete Atlas of 11 Chapter 4 Engineering Diagrams'}
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {CH04_DIAGRAM_SPECS.map((spec) => (
                  <ChopraCh04DiagramCard key={spec.id} id={spec.id} isFa={isFa} />
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-base sm:text-lg font-extrabold text-[#173B59] dark:text-white">
                {isFa ? '۵ جدول مقایسه‌ای مرجع فصل چهارم (جمع‌بندی ساختاری)' : '5 Comparative Reference Tables (Chapter 4)'}
              </h3>
              <div className="space-y-4">
                {CH04_REFERENCE_TABLES.map((tbl) => (
                  <ReferenceTableBlock key={tbl.id} table={tbl} isFa={isFa} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: WORKED EXAMPLES, TIERED EXERCISES & MISCONCEPTIONS CLINIC */}
        {activeTab === 'examples_clinic' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <h3 className="text-base sm:text-lg font-extrabold text-[#173B59] dark:text-white">
                {isFa ? '۵ مثال عددی کامل گام‌به‌گام (با واحد SI و آزمون معقولیت)' : '5 Complete SI Step-by-Step Worked Examples'}
              </h3>
              <div className="space-y-4">
                {CH04_WORKED_EXAMPLES.map((ex) => (
                  <WorkedExampleCard key={ex.id} ex={ex} isFa={isFa} />
                ))}
              </div>
            </div>

            {/* Tiered Exercises */}
            <div className="space-y-4">
              <h3 className="text-base sm:text-lg font-extrabold text-[#173B59] dark:text-white">
                {isFa ? 'بانک تمرین‌های سطح‌بندی‌شده (ساده، متوسط، پیشرفته) با پاسخ تشریحی' : 'Tiered Conceptual & Computational Exercises (Easy · Medium · Advanced)'}
              </h3>
              <div className="grid grid-cols-1 gap-3.5">
                {CH04_PRACTICE_EXERCISES.map((ex) => {
                  const open = !!revealedIds[ex.id];
                  const lvlLabel =
                    ex.level === 'easy'
                      ? isFa ? 'سطح ساده' : 'Easy'
                      : ex.level === 'medium'
                        ? isFa ? 'سطح متوسط' : 'Medium'
                        : isFa ? 'سطح پیشرفته' : 'Advanced';
                  const kindLabel =
                    ex.kind === 'conceptual'
                      ? isFa ? 'مفهومی' : 'Conceptual'
                      : isFa ? 'محاسباتی' : 'Computational';

                  return (
                    <article
                      key={ex.id}
                      className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white dark:bg-slate-900/75 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 font-bold">
                          <span className="text-sky-700 dark:text-sky-300">{ex.code}</span>
                          <span className="text-slate-400">·</span>
                          <span className="text-slate-600 dark:text-slate-300">{kindLabel}</span>
                          <span className="text-slate-400">·</span>
                          <span className="text-emerald-700 dark:text-emerald-300">{lvlLabel}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleReveal(ex.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-sky-300 dark:border-sky-700 text-sky-800 dark:text-sky-200 hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors cursor-pointer"
                        >
                          {open ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          <span>{open ? (isFa ? 'مخفی‌سازی پاسخ' : 'Hide Solution') : isFa ? 'نمایش پاسخ تشریحی' : 'Reveal Solution'}</span>
                        </button>
                      </div>

                      <p className="text-xs sm:text-[13.5px] text-slate-800 dark:text-slate-200 leading-relaxed">
                        <RichMathText text={isFa ? ex.promptFa : ex.promptEn} />
                      </p>

                      {open && (
                        <div className="rounded-xl bg-emerald-50/75 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-800/60 p-3.5 space-y-2.5 text-xs sm:text-[13px]">
                          <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                            <RichMathText text={isFa ? ex.solutionFa : ex.solutionEn} />
                          </p>
                          <div dir="ltr" className="overflow-x-auto bg-white/90 dark:bg-slate-900/75 rounded-lg p-2.5 border border-emerald-200/70 dark:border-emerald-800/50">
                            <TextbookMath expr={ex.solutionTex} displayMode size="sm" />
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>

            {/* 10 Common Mistakes & Exam Traps Clinic */}
            <div className="space-y-4">
              <h3 className="text-base sm:text-lg font-extrabold text-rose-800 dark:text-rose-300 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <span>{isFa ? 'کلینیک ۱۰ خطای رایج و دام امتحانی فصل چهارم' : 'Clinic of 10 Common Mistakes & Exam Traps'}</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {CH04_MISCONCEPTIONS.map((m) => (
                  <article
                    key={m.id}
                    className="rounded-2xl border border-rose-200/80 dark:border-rose-900/60 bg-white dark:bg-slate-900/75 p-4 space-y-2 text-xs sm:text-[13px] leading-relaxed"
                  >
                    <div className="font-bold text-slate-900 dark:text-slate-100">
                      <span className="text-rose-700 dark:text-rose-400 me-1.5">#{m.number}</span>
                      <RichMathText text={isFa ? m.titleFa : m.titleEn} />
                    </div>
                    <div className="rounded-lg bg-rose-50/75 dark:bg-rose-950/30 px-3 py-2 text-rose-900 dark:text-rose-200">
                      <span className="font-bold me-1">{isFa ? 'تصور غلط:' : 'Trap:'}</span>
                      <RichMathText text={isFa ? m.wrongFa : m.wrongEn} />
                    </div>
                    <div className="rounded-lg bg-emerald-50/75 dark:bg-emerald-950/25 px-3 py-2 text-emerald-950 dark:text-emerald-100">
                      <span className="font-bold me-1">{isFa ? 'تصحیح علمی:' : 'Correction:'}</span>
                      <RichMathText text={isFa ? m.correctFa : m.correctEn} />
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">
                      <span className="font-bold me-1">{isFa ? 'مثال عینی:' : 'Example:'}</span>
                      <RichMathText text={isFa ? m.exampleFa : m.exampleEn} />
                    </div>
                    <div className="text-sky-800 dark:text-sky-300 font-medium">
                      <span className="font-bold me-1">{isFa ? 'قاعده پیشگیری:' : 'Prevention Rule:'}</span>
                      <RichMathText text={isFa ? m.preventionFa : m.preventionEn} />
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: SYNTHESIS, DECISION MAP, FORMULA REVIEW SHEET & CHAPTER 5 BRIDGE */}
        {activeTab === 'synthesis' && (
          <div className="space-y-8">
            {/* Decision Flowchart SVG */}
            <ChopraCh04DecisionMapSvg isFa={isFa} />

            {/* Structured Decision Rules */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {CH04_DECISION_RULES.map((rule) => (
                <article
                  key={rule.id}
                  className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white dark:bg-slate-900/75 p-4 space-y-2 text-xs sm:text-[13px]"
                >
                  <div className="font-bold text-indigo-700 dark:text-indigo-300">
                    <RichMathText text={isFa ? rule.excitationTypeFa : rule.excitationTypeEn} />
                  </div>
                  <div className="font-extrabold text-slate-900 dark:text-slate-100">
                    <RichMathText text={isFa ? rule.recommendedMethodFa : rule.recommendedMethodEn} />
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    <RichMathText text={isFa ? rule.rationaleFa : rule.rationaleEn} />
                  </p>
                  <div dir="ltr" className="overflow-x-auto rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2 border border-slate-200/75 dark:border-slate-700/70">
                    <TextbookMath expr={rule.keyCheckTex} displayMode size="sm" />
                  </div>
                </article>
              ))}
            </div>

            {/* Final Formula Review Sheet (Single Column to guarantee zero horizontal clipping) */}
            <div className="space-y-3.5">
              <h3 className="text-base sm:text-lg font-extrabold text-[#173B59] dark:text-white">
                {isFa ? 'برگه مرور نهایی فرمول‌های طلایی فصل چهارم (Final Formula Review Sheet)' : 'Final Formula Review Sheet (Chapter 4)'}
              </h3>
              <div className="grid grid-cols-1 gap-3">
                {CH04_FORMULA_SHEET.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white dark:bg-slate-900/80 p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-sky-700 dark:text-sky-300">
                        {isFa ? item.categoryFa : item.categoryEn}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        <RichMathText text={isFa ? item.scopeFa : item.scopeEn} />
                      </span>
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      <RichMathText text={isFa ? item.labelFa : item.labelEn} />
                    </div>
                    <div dir="ltr" className="overflow-x-auto rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/75 dark:border-slate-700/70 p-3">
                      <TextbookMath expr={item.tex} displayMode size="sm" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bridge to Chapter 5, 6 & 7 */}
            <div className="space-y-3.5">
              <h3 className="text-base sm:text-lg font-extrabold text-[#173B59] dark:text-white">
                {isFa ? 'آمادگی و پیش‌نیازهای مستقیم برای فصل ۵ (ارزیابی عددی)، فصل ۶ و فصل ۷' : 'Direct Preparation for Chapter 5 (Numerical Evaluation), Ch. 6 & Ch. 7'}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {CH04_CHAPTER5_BRIDGE.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-emerald-200/80 dark:border-emerald-800/60 bg-emerald-50/40 dark:bg-emerald-950/20 p-4 space-y-1.5"
                  >
                    <div className="text-sm font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span><RichMathText text={isFa ? item.titleFa : item.titleEn} /></span>
                    </div>
                    <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
                      <RichMathText text={isFa ? item.summaryFa : item.summaryEn} />
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Verified Academic References */}
            <div className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-slate-50/75 dark:bg-slate-900/60 p-4 space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {isFa ? 'منابع علمی معتبر و مستندسازی تألیف مستقل' : 'Verified Academic References'}
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc ps-4">
                {CH04_ACADEMIC_REFERENCES.map((ref, idx) => (
                  <li key={idx} className="leading-relaxed">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{ref.citation}</span>
                    {' — '}
                    <span>{isFa ? ref.roleFa : ref.roleEn}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
