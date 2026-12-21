/**
 * Context-Aware Scientific Explanation Engine & Structural Annotator
 * for Interactive Formula Intelligence (IFI).
 *
 * Guarantees:
 *  - Domain inference from facultyId, lessonId, pageTitle, surrounding prose & co-occurring symbols.
 *  - Structural decomposition (base symbol + accent + subscript role + superscript + parent construct).
 *  - Strict Anti-Hallucination Policy: unknown symbols are explicitly marked `unverified`
 *    with zero invented units, meanings, or pronunciations.
 *  - Safe client-side Web Speech API pronunciation helper (zero paid APIs).
 */

import { ENGINEERING_UNITS, unitName } from './engineering_units';
import { soilPhaseQuantity } from './kb_geotech_concrete';
import { courseTerm } from './course_glossary';
import { generalizedMeaning } from './generalized_coordinates';
import { FORMULA_OVERVIEW_CATALOG, lookupSymbolKnowledge } from './symbol_knowledge_base';
import type {
  FormulaContextInput,
  FormulaOverviewEntry,
  KnowledgeDomainId,
  ParsedFormulaResult,
  ParsedFormulaToken,
  ResolvedSymbolExplanation,
  StructuralAnnotation,
  SymbolContextMeaning,
} from './types';

export const DOMAIN_LABELS: Record<KnowledgeDomainId, { fa: string; en: string }> = {
  general_math: { fa: 'ریاضیات مهندسی و محاسبات', en: 'Engineering Mathematics & Computing' },
  physics_mechanics: { fa: 'فیزیک پایه، مکانیک و ترمودینامیک', en: 'Engineering Physics & Classical Mechanics' },
  statics_mechanics: { fa: 'استاتیک و مقاومت مصالح', en: 'Statics & Mechanics of Materials' },
  structural_analysis: { fa: 'تحلیل سازه‌ها', en: 'Structural Analysis' },
  structural_dynamics: { fa: 'دینامیک سازه‌ها و زلزله', en: 'Structural Dynamics & Earthquake Eng.' },
  concrete_design: { fa: 'طراحی سازه‌های بتنی', en: 'Reinforced Concrete Design' },
  steel_design: { fa: 'طراحی سازه‌های فولادی', en: 'Steel Structures Design' },
  geotech: { fa: 'مکانیک خاک و مهندسی پی', en: 'Soil Mechanics & Foundation Eng.' },
  hydraulics_water: { fa: 'هیدرولیک و مهندسی آب', en: 'Hydraulics & Water Resources' },
  transportation: { fa: 'راهسازی و مهندسی حمل‌ونقل', en: 'Highway & Transportation Eng.' },
  surveying: { fa: 'نقشه‌برداری و ژئوماتیک', en: 'Surveying & Geomatics' },
  construction_mgmt: { fa: 'مدیریت ساخت و اقتصاد مهندسی', en: 'Construction Management & Economics' },
  special_structures: { fa: 'سازه‌های خاص (پل، تونل و برج)', en: 'Special Structures (Bridges, Tunnels & Tall)' },
  probability_stats: { fa: 'آمار و احتمالات مهندسی', en: 'Engineering Probability & Statistics' },
};

/** Exact verified 1-to-1 mapping matching src/data/university_faculties.ts */
const FACULTY_TO_DOMAIN: Record<string, KnowledgeDomainId> = {
  fac01: 'statics_mechanics',     // CE-100 Statics & Mechanics of Materials
  fac02: 'structural_analysis',   // CE-200 Structural Analysis
  fac03: 'geotech',               // CE-300 Soil Mechanics & Foundation Engineering
  fac04: 'transportation',        // CE-400 Highway & Transportation Engineering
  fac05: 'concrete_design',       // CE-500 Concrete Technology & Reinforced Concrete
  fac06: 'steel_design',          // CE-600 Structural Steel Design
  fac07: 'structural_dynamics',   // CE-700 Earthquake Engineering & Structural Dynamics
  fac08: 'hydraulics_water',      // CE-800 Water Resources & Environmental Engineering
  fac09: 'surveying',             // CE-900 Surveying & Geomatics Engineering
  fac10: 'construction_mgmt',     // CE-950 Construction Engineering & Management
  fac11: 'special_structures',    // CE-990 Special Structures (Bridges, Tunnels & Tall)
  fac12: 'general_math',          // CE-000 Mathematics, Physics & Computational Civil Eng.
  fac13: 'general_math',          // ENG-000 Technical Civil Engineering English
};

/**
 * Infers the active civil engineering, physics, or mathematics domain using multi-signal scoring:
 * facultyId, lessonId, surrounding prose keywords, and co-occurring equation tokens.
 */
export function detectFormulaDomain(
  parsed: ParsedFormulaResult,
  ctx: FormulaContextInput
): KnowledgeDomainId {
  const scores = new Map<KnowledgeDomainId, number>();
  const bump = (d: KnowledgeDomainId, w: number) => scores.set(d, (scores.get(d) ?? 0) + w);

  if (ctx.facultyId && ctx.facultyId in FACULTY_TO_DOMAIN) {
    // Strong anchor for specialized civil engineering faculties so shared symbols never leak to Dynamics
    const facDomain = FACULTY_TO_DOMAIN[ctx.facultyId];
    bump(facDomain, facDomain === 'general_math' ? 5 : 10);
  }

  const metaText = `${ctx.lessonId ?? ''} ${ctx.pageTitle ?? ''} ${ctx.surroundingText ?? ''}`.toLowerCase();
  if (/f7_|chopra|چوپرا|دینامیک|ارتعاش|پالس|دوهامل|تشدید|میرایی|زلزله|sdof|mdof|duhamel|harmonic|pulse|impulse|spectrum|پوش‌آور|pushover/.test(metaText)) {
    bump('structural_dynamics', 7);
  }
  if (/f3_|خاک|ژئوتکنیک|تنش مؤثر|تحکیم|ترزاقی|آب حفره‌ای|باربری پی|رانکین|دارسی|آتربرگ|خمیری|روانی|تراکم|geotech|terzaghi|soil|consolidation|pore|rankine|bearing|foundation|atterberg|plasticity/.test(metaText)) {
    bump('geotech', 7);
  }
  if (/f5_|بتن|آرماتور|ویتنی|aci|concrete|rebar|میلگرد|فشاری بتن|خاموت|برش بتن|مدول گسیختگی|مبحث ۹|سیمان|کلینکر|بوگ|هیدراتاسیون|پوزولان|پورتلندیت|کربناسیون|اتریگایت|اترینگایت|آلیت|بلیت|سولفات|کلرید|کلسیناسیون|cement|clinker|bogue|hydration|pozzolan|portlandite|carbonation|ettringite|alite|belite/.test(metaText)) {
    bump('concrete_design', 7);
  }
  if (/f6_|فولاد|کمانش|اویلر|aisc|steel|buckling|لاغری|مفصل پلاستیک|اساس مقطع پلاستیک|lrfd|مبحث ۱۰|پیچشی جانبی/.test(metaText)) {
    bump('steel_design', 7);
  }
  if (/f2_|تحلیل سازه|خرپا|قاب معین|نامعین|کاستیلیانو|کار مجازی|شیب و افت|هاردی کراس|خط تأثیر|ماتریس سختی|stiffness|truss|influence|virtual work|castigliano|fem/.test(metaText)) {
    bump('structural_analysis', 6);
  }
  if (/f1_|ch0|ch1|مقاومت مصالح|استاتیک|خمش|انحنا|پیچش|دایره مور|تنش خمشی|تنش برشی|mechanics|flexure|bending|torsion|mohr/.test(metaText)) {
    bump('statics_mechanics', 6);
  }
  if (/f8_|هیدرولیک|سیال|مانینگ|رینولدز|فرود|دبی|برنولی|کانال باز|افت هد|هیدرولوژی|فاضلاب|تصفیه|گندزدایی|انعقاد|سختی آب|نیتریفیکاسیون|hydraulics|fluid|manning|reynolds|froude|bernoulli|darcy-weisbach|wastewater|coagulation|disinfection|nitrification|alkalinity/.test(metaText)) {
    bump('hydraulics_water', 7);
  }
  if (/f4_|راهسازی|ترافیک|مسافت توقف|قوس افقی|قوس قائم|بربلندی|روسازی|آسفالت|aashto|highway|traffic|pavement|superelevation|sight distance/.test(metaText)) {
    bump('transportation', 7);
  }
  if (/f9_|نقشه‌برداری|ژئوماتیک|آزیموت|ترازیابی|پیمایش|انحنای زمین|مختصات|فتوگرامتری|surveying|geomatics|azimuth|leveling|traverse|photogrammetry/.test(metaText)) {
    bump('surveying', 7);
  }
  if (/f10_|مدیریت ساخت|مسیر بحرانی|ارزش کسب‌شده|صورت‌وضعیت|اقتصاد مهندسی|نرخ بهره|بهره‌وری|cpm|pert|evm|earned value|float|cash flow|billing/.test(metaText)) {
    bump('construction_mgmt', 7);
  }
  if (/f11_|سازه‌های خاص|پل کابلی|معلق|تونل|پوسته|ورق|برج بلند|موج دریا|bridge|tunnel|cable|shell|plate|offshore|tall building/.test(metaText)) {
    bump('special_structures', 7);
  }
  if (/فیزیک|سینماتیک|انرژی جنبشی|انرژی پتانسیل|قانون نیوتن|گرما|ترمودینامیک|گاز ایده‌آل|موج|الکتریسیته|فشار هیدرواستاتیک|physics|kinematics|kinetic|thermodynamics|ideal gas|ohm/.test(metaText)) {
    bump('physics_mechanics', 7);
  }
  if (/احتمال|انحراف معیار|واریانس|توزیع نرمال|آمار|رگرسیون|probability|statistics|variance|deviation|normal|regression|poisson/.test(metaText)) {
    bump('probability_stats', 7);
  }
  if (/f12_|ریاضی|مشتق|انتگرال|ماتریس|مقدار ویژه|لاپلاس|فوریه|دیفرانسیل|حد|سری|calculus|linear algebra|eigenvalue|laplace|fourier|ode|pde/.test(metaText)) {
    bump('general_math', 5);
  }

  // Co-occurring symbol fingerprints inside the equation itself
  const symSet = new Set(parsed.tokens.flatMap((t) => [t.canonicalKey, t.baseSymbol]));
  if (symSet.has('\\omega_n') || symSet.has('\\omega_d') || symSet.has('\\zeta') || symSet.has('\\ddot{u}') || symSet.has('\\ddot{u}_g') || symSet.has('T_n') || symSet.has('t_d') || symSet.has('R_d') || symSet.has('R_y') || symSet.has('\\Gamma_n') || symSet.has('C_s') || symSet.has('DAF') || symSet.has('CQC') || symSet.has('SRSS')) {
    bump('structural_dynamics', 8);
  }
  if (symSet.has('\\kappa') || (symSet.has('M') && symSet.has('E') && symSet.has('I')) || (symSet.has('\\tau') && symSet.has('V') && symSet.has('Q'))) {
    bump('statics_mechanics', 7);
  }
  if (
    symSet.has("f'_c") || symSet.has('f_r') || symSet.has('A_s') || symSet.has('\\beta_1') || symSet.has('b_w') || symSet.has('f_{yt}') || symSet.has('\\varepsilon_t') || symSet.has('\\lambda_s') || symSet.has('M_{cr}') || symSet.has('l_d') || symSet.has('d_t') ||
    symSet.has('C_3S') || symSet.has('C_2S') || symSet.has('C_3A') || symSet.has('C_4AF') || symSet.has('C-S-H') || symSet.has('Ca(OH)_2') || symSet.has('AFt') || symSet.has('AFm') || symSet.has('Na_2O_eq') || symSet.has('f_{C_3S}') || symSet.has('\\bar{S}') || symSet.has('CaO') || symSet.has('SiO_2') || symSet.has('Al_2O_3') || symSet.has('SO_3')
  ) {
    bump('concrete_design', 9);
  }
  if (symSet.has('Z_x') || symSet.has('F_y') || symSet.has('F_e') || symSet.has('F_{cr}') || symSet.has('P_{cr}') || symSet.has('C_b') || symSet.has('C_w') || symSet.has('L_b') || symSet.has('L_p') || symSet.has('L_r') || symSet.has('B_1') || symSet.has('B_2') || symSet.has('\\varphi_c') || symSet.has('\\varphi_b') || symSet.has('CEV') || symSet.has('DCR') || symSet.has('LRFD') || symSet.has('ASD') || symSet.has('LTB')) {
    bump('steel_design', 8);
  }
  if (symSet.has("\\sigma'") || symSet.has('u_w') || symSet.has("c'") || symSet.has("\\varphi'") || symSet.has('q_u') || symSet.has('N_c') || symSet.has('T_v') || symSet.has('c_v') || symSet.has('C_v') || symSet.has('H_{dr}') || symSet.has('PI') || symSet.has('LL') || symSet.has('PL') || symSet.has('LI') || symSet.has('OCR') || symSet.has('CBR') || symSet.has('USCS') || symSet.has('SPT') || symSet.has('CPT') || symSet.has('D_r') || symSet.has('C_u') || symSet.has('i_{cr}') || symSet.has('G_s') || symSet.has('\\gamma_d') || symSet.has('\\gamma_w')) {
    bump('geotech', 8);
  }
  if (
    symSet.has('R_h') || symSet.has('Re') || symSet.has('Fr') || symSet.has('h_f') || symSet.has('BOD') || symSet.has('BOD_5') || symSet.has('COD') || symSet.has('DO') || symSet.has('SOR') || symSet.has('CN') || symSet.has('y_c') || symSet.has('S_0') || symSet.has('t_c') || symSet.has('Q_p') ||
    symSet.has('NH_4^+') || symSet.has('NO_3^-') || symSet.has('NO_2^-') || symSet.has('PO_4^{3-}') || symSet.has('HCO_3^-') || symSet.has('CO_3^{2-}') || symSet.has('HOCl') || symSet.has('OCl^-') || symSet.has('Al_2(SO_4)_3') || symSet.has('FeCl_3') || symSet.has('H_2S') || symSet.has('CH_4') || symSet.has('O_3')
  ) {
    bump('hydraulics_water', 8);
  }
  if (symSet.has('SSD') || symSet.has('PSD') || symSet.has('PHF') || symSet.has('AADT') || symSet.has('ESAL') || symSet.has('LOS') || symSet.has('SN') || symSet.has('M_R') || symSet.has('f_{HV}')) {
    bump('transportation', 8);
  }
  if (symSet.has('BS') || symSet.has('HI') || symSet.has('GSD') || symSet.has('C_{cr}') || symSet.has('V_{\\text{prism}}') || symSet.has('V_{\\text{end}}') || symSet.has('H_{\\text{AGL}}')) {
    bump('surveying', 8);
  }
  if (symSet.has('SPI') || symSet.has('CPI') || symSet.has('EV') || symSet.has('PV') || symSet.has('AC') || symSet.has('BAC') || symSet.has('EAC') || symSet.has('TF') || symSet.has('FF') || symSet.has('ES') || symSet.has('EF') || symSet.has('LS') || symSet.has('LF') || symSet.has('CV') || symSet.has('SV') || symSet.has('NPV') || symSet.has('IRR') || symSet.has('t_e') || symSet.has('t_o') || symSet.has('t_m') || symSet.has('t_p')) {
    bump('construction_mgmt', 8);
  }
  if (symSet.has('E_k') || symSet.has('E_p')) {
    bump('physics_mechanics', 8);
  }
  if (symSet.has('\\mu') && symSet.has('\\sigma') && !symSet.has('M') && !symSet.has('I') && !symSet.has('R_y')) {
    bump('probability_stats', 6);
  }

  let best: KnowledgeDomainId = 'statics_mechanics';
  let bestScore = -1;
  for (const [dom, sc] of scores.entries()) {
    if (sc > bestScore) {
      best = dom;
      bestScore = sc;
    }
  }
  return bestScore > 0 ? best : 'general_math';
}

function buildStructuralAnnotation(token: ParsedFormulaToken, facultyId?: string): StructuralAnnotation {
  const accentMapFa: Record<ParsedFormulaToken['accentKind'], string | undefined> = {
    none: undefined,
    dot: 'نقطه بالایی (˙): مشتق اول زمانی (نرخ تغییر نسبت به زمان، مثل سرعت u̇ = du/dt).',
    ddot: 'دو نقطه بالایی (¨): مشتق دوم زمانی (شتاب، مثل ü = d²u/dt²).',
    prime: 'پریم (′): تنش مؤثر (در ژئوتکنیک مثل σ′)، مقاومت مشخصه (f′_c) یا مشتق مکانی اول.',
    dprime: 'دابل‌پریم (″): مشتق مکانی دوم (انحنا، مثل ψ″(x)).',
    bar: 'خط بالایی (¯): مقدار میانگین، مختصات مرکز سطح (ȳ) یا مقدار مؤثر.',
    hat: 'کلاهک (ˆ): بردار یکه، مقدار برآوردشده یا نرمال‌شده.',
    tilde: 'تیلدا (˜): کمیت تعمیم‌یافته (مانند جرم تعمیم‌یافته m̃ یا سختی k̃).',
    vec: 'پیکان برداری (→): کمیت برداری دارای اندازه و جهت.',
    umlaut: 'دو نقطه بالایی (¨): مشتق دوم زمانی.',
  };

  const accentMapEn: Record<ParsedFormulaToken['accentKind'], string | undefined> = {
    none: undefined,
    dot: 'Single overdot (˙): first time derivative (e.g., velocity u̇ = du/dt).',
    ddot: 'Double overdot (¨): second time derivative (e.g., acceleration ü = d²u/dt²).',
    prime: 'Prime (′): effective stress (σ′), specified concrete strength (f′_c), or first spatial derivative.',
    dprime: 'Double prime (″): second spatial derivative (e.g., curvature ψ″(x)).',
    bar: 'Overbar (¯): mean value, centroid coordinate (ȳ), or effective quantity.',
    hat: 'Hat (ˆ): unit vector, estimated value, or normalized amplitude.',
    tilde: 'Tilde (˜): generalized quantity (e.g., generalized mass m̃ or stiffness k̃).',
    vec: 'Vector arrow (→): directional vector quantity.',
    umlaut: 'Double overdot (¨): second time derivative.',
  };

  let subscriptNoteFa: string | undefined;
  let subscriptNoteEn: string | undefined;
  let superscriptNoteFa: string | undefined;
  let superscriptNoteEn: string | undefined;
  if (token.tokenKind === 'chemical') {
    const hasStoichSub = /_[0-9{]/.test(token.baseSymbol) || /_[0-9{]/.test(token.tex);
    if (hasStoichSub) {
      subscriptNoteFa = 'زیرنویس استوکیومتری شیمیایی: نشان‌دهنده تعداد اتم‌ها یا نسبت مولی اکسیدها در ترکیب شیمیایی است (نه اندیس ریاضی).';
      subscriptNoteEn = 'Chemical stoichiometric subscript: indicates atomic or molar oxide ratio in the compound (not a math index).';
    }
    if (token.superscript && /^[0-9]*[+-]$/.test(token.superscript)) {
      const isAnion = token.superscript.endsWith('-');
      superscriptNoteFa = `بار الکتریکی یون (${token.superscript}): نشان‌دهنده ${isAnion ? 'آنیون با بار منفی' : 'کاتیون با بار مثبت'} در محلول آبی، نه توان ریاضی!`;
      superscriptNoteEn = `Ionic charge (${token.superscript}): indicates a ${isAnion ? 'negatively charged anion' : 'positively charged cation'} in solution, NOT a mathematical exponent!`;
    }
  } else {
    if (token.subscript) {
      const cleanSub = token.subscript.replace(/\\text\{([^}]*)\}/g, '$1').replace(/\\mathrm\{([^}]*)\}/g, '$1');
      if (facultyId === 'fac07' && token.baseSymbol === 'I' && (cleanSub === 'c' || cleanSub === 'b')) {
        const column = cleanSub === 'c';
        subscriptNoteFa = `زیرنویس «${cleanSub}» به ${column ? 'ستون' : 'تیر'} اشاره دارد.`;
        subscriptNoteEn = `The subscript “${cleanSub}” denotes the ${column ? 'column' : 'beam'}.`;
      } else if (token.subscriptRole === 'index') {
        subscriptNoteFa = `زیرنویس «${cleanSub}»: اندیس شمارنده (شماره مود، گره، طبقه یا جمله سری).`;
        subscriptNoteEn = `Subscript "${cleanSub}": discrete index (mode, node, story, or series term).`;
      } else if (token.subscriptRole === 'coordinate') {
        subscriptNoteFa = `زیرنویس «${cleanSub}»: جهت یا صفحه مختصاتی (مثلاً محور x، y یا صفحه xy).`;
        subscriptNoteEn = `Subscript "${cleanSub}": coordinate axis or plane direction (e.g., x, y, xy).`;
      } else if (token.subscriptRole === 'physical_modifier') {
        subscriptNoteFa = `زیرنویس «${cleanSub}»: شناسه وضعیت فیزیکی (مانند طبیعی n، میرا d، استاتیکی st، بحرانی cr، زمین g یا بیشینه max).`;
        subscriptNoteEn = `Subscript "${cleanSub}": physical qualifier (e.g., natural n, damped d, static st, critical cr, ground g, max).`;
      } else {
        subscriptNoteFa = `زیرنویس «${cleanSub}»: مشخص‌کننده حالت یا مؤلفه خاص این متغیر.`;
        subscriptNoteEn = `Subscript "${cleanSub}": specifies a particular state or component of this symbol.`;
      }
    }

    if (token.superscript) {
      if (token.canonicalKey === 'u^t') {
        superscriptNoteFa = 'بالانویس «t»: مخفف Total (جابه‌جایی کل مطلق)، نه توان ریاضی!';
        superscriptNoteEn = 'Superscript "t": stands for Total (absolute displacement), NOT an exponent!';
      } else if (token.superscript === 'T' || token.superscript === '\\top') {
        superscriptNoteFa = 'بالانویس «T»: ترانهاده ماتریس یا بردار (Transpose).';
        superscriptNoteEn = 'Superscript "T": matrix or vector transpose.';
      } else if (token.superscript === '-1') {
        superscriptNoteFa = 'بالانویس «−1»: وارون (معکوس عددی یا ماتریس معکوس).';
        superscriptNoteEn = 'Superscript "-1": reciprocal or matrix inverse.';
      } else {
        superscriptNoteFa = `بالانویس «${token.superscript}»: توان ریاضی (بر کل پایه اعمال می‌شود).`;
        superscriptNoteEn = `Superscript "${token.superscript}": mathematical exponent applied to the base.`;
      }
    }
  }

  const constructFa: Partial<Record<ParsedFormulaToken['parentConstruct'], string>> = {
    fraction_num: 'جایگاه در معادله: در صورت کسر (رابطه مستقیم با نتیجه کسر).',
    fraction_den: 'جایگاه در معادله: در مخرج کسر (رابطه معکوس؛ نباید صفر شود).',
    radical: 'جایگاه در معادله: زیر رادیکال (ریشه‌گیری می‌شود).',
    matrix: 'جایگاه در معادله: درایه درون ساختار ماتریسی/برداری.',
    limits: 'جایگاه در معادله: کران پایین یا بالای انتگرال/جمع.',
  };
  const constructEn: Partial<Record<ParsedFormulaToken['parentConstruct'], string>> = {
    fraction_num: 'Position: in fraction numerator (direct proportionality).',
    fraction_den: 'Position: in fraction denominator (inverse proportionality; must be nonzero).',
    radical: 'Position: inside a radical/square root.',
    matrix: 'Position: entry inside a matrix or vector structure.',
    limits: 'Position: integration or summation bound.',
  };

  return {
    baseLabelFa: `نماد پایه: ${token.baseSymbol}`,
    baseLabelEn: `Base symbol: ${token.baseSymbol}`,
    accentNoteFa: accentMapFa[token.accentKind],
    accentNoteEn: accentMapEn[token.accentKind],
    subscriptNoteFa,
    subscriptNoteEn,
    superscriptNoteFa,
    superscriptNoteEn,
    constructNoteFa: constructFa[token.parentConstruct],
    constructNoteEn: constructEn[token.parentConstruct],
  };
}

function selectBestContext(
  contexts: readonly SymbolContextMeaning[],
  detectedDomain: KnowledgeDomainId,
  parsed: ParsedFormulaResult,
  surroundingText: string
): { primary: SymbolContextMeaning | null; alternatives: SymbolContextMeaning[] } {
  if (contexts.length === 0) return { primary: null, alternatives: [] };
  if (contexts.length === 1) return { primary: contexts[0], alternatives: [] };

  const formulaKeys = new Set(parsed.tokens.flatMap((t) => [t.canonicalKey, t.baseSymbol]));
  const lowerSurrounding = surroundingText.toLowerCase();

  const scored = contexts.map((ctx, idx) => {
    let score = 0;
    if (ctx.domain === detectedDomain) score += 14;
    if (ctx.signalSymbols) {
      for (const s of ctx.signalSymbols) {
        if (formulaKeys.has(s)) score += 4;
      }
    }
    if (ctx.signalKeywords) {
      for (const kw of ctx.signalKeywords) {
        if (lowerSurrounding.includes(kw.toLowerCase())) score += 5;
      }
    }
    return { ctx, score, idx };
  });

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  return {
    primary: scored[0].ctx,
    alternatives: scored.slice(1).map((s) => s.ctx),
  };
}

/**
 * Resolves a verified, context-aware scientific explanation for a parsed symbol token.
 * Strictly refuses to invent meanings/units/pronunciations for unknown symbols.
 */
export function resolveSymbolExplanation(
  token: ParsedFormulaToken,
  parsed: ParsedFormulaResult,
  ctx: FormulaContextInput
): ResolvedSymbolExplanation {
  const detectedDomain = detectFormulaDomain(parsed, ctx);
  const domainMeta = DOMAIN_LABELS[detectedDomain];
  const structural = buildStructuralAnnotation(token, ctx.facultyId);
  const unit = token.tokenKind === 'unit' ? ENGINEERING_UNITS.get(token.baseSymbol.slice(5)) : undefined;
  const term = unit
    ? {
        titleFa: unitName(unit.symbol, false),
        titleEn: unitName(unit.symbol, true),
        fa: 'این واحد برای بیان ' + unit.fa + ' به کار می‌رود.',
        en: 'A unit of ' + unit.en.toLowerCase() + '.',
        unit,
      }
    : courseTerm(ctx.facultyId, token, parsed, ctx.surroundingText ?? '', ctx.lessonId);
  if (term) {
    const domain = FACULTY_TO_DOMAIN[ctx.facultyId ?? ''] ?? detectedDomain;
    const { titleFa, titleEn } = term;
    return {
      token,
      entry: null,
      reference: unit ? 'unit' : 'course',
      primaryContext: {
        domain,
        domainLabelFa: DOMAIN_LABELS[domain].fa,
        domainLabelEn: DOMAIN_LABELS[domain].en,
        titleFa, titleEn,
        engineering_meaning_fa: term.fa,
        engineering_meaning_en: term.en,
        units: term.unit?.symbol,
        dimensions: term.unit?.dimension,
      },
      alternativeContexts: [],
      detectedDomain: domain,
      detectedDomainLabelFa: DOMAIN_LABELS[domain].fa,
      detectedDomainLabelEn: DOMAIN_LABELS[domain].en,
      verificationStatus: unit ? 'verified' : 'context_dependent',
      confidence: unit ? 'high' : 'medium',
      structural, titleFa, titleEn,
      pronunciationFa: null,
      pronunciationEn: null,
      speechText: null,
    };
  }
  const soil = ctx.facultyId === 'fac03' || (!ctx.facultyId && detectedDomain === 'geotech');
  const phase = soil && (token.baseSymbol === 'V' || token.baseSymbol === 'W')
    ? soilPhaseQuantity(token.groupKey.replace(/\\(?:text|mathrm)\{([^{}]*)\}/g, '$1'), parsed.rawTex, ctx.lessonId)
    : undefined;
  if (phase && token.subscript) {
    const index = phase.canonical_symbol.slice(2);
    structural.subscriptNoteFa = `زیرنویس «${index}» در این رابطه نشان می‌دهد که نماد به ${phase.persian_name} اشاره دارد.`;
    structural.subscriptNoteEn = `The subscript “${index}” identifies the ${phase.english_name.toLowerCase()}.`;
  }
  const entry = phase ?? lookupSymbolKnowledge(token.canonicalKey, token.baseSymbol);

  if (!entry) {
    return {
      token,
      entry: null,
      primaryContext: null,
      alternativeContexts: [],
      detectedDomain,
      detectedDomainLabelFa: domainMeta.fa,
      detectedDomainLabelEn: domainMeta.en,
      verificationStatus: 'unverified',
      confidence: 'low',
      structural,
      titleFa: 'نماد تخصصی (نیاز به بررسی بافت درس)',
      titleEn: 'Unverified Specialized Symbol',
      pronunciationFa: null,
      pronunciationEn: null,
      speechText: null,
    };
  }

  const model = ctx.facultyId === 'fac07' ? generalizedMeaning(token, parsed) : null;
  const { primary, alternatives } = model ? {primary:model,alternatives:[]} : selectBestContext(
    entry.contexts,
    detectedDomain,
    parsed,
    `${ctx.pageTitle ?? ''} ${ctx.surroundingText ?? ''}`
  );

  // If multiple meanings exist across domains, indicate context-dependent status cleanly
  const verificationStatus =
    entry.verification_status === 'unverified'
      ? 'unverified'
      : entry.contexts.length > 1
        ? 'context_dependent'
        : 'verified';

  return {
    token,
    entry: model ? {...entry, source_references: ['Chopra — Dynamics of Structures, Ch. 8']} : entry,
    primaryContext: primary,
    alternativeContexts: alternatives,
    detectedDomain,
    detectedDomainLabelFa: domainMeta.fa,
    detectedDomainLabelEn: domainMeta.en,
    verificationStatus,
    confidence: entry.confidence,
    structural,
    titleFa: primary?.titleFa ?? entry.persian_name,
    titleEn: primary?.titleEn ?? entry.english_name,
    pronunciationFa: model?.titleFa ?? entry.pronunciation_fa,
    pronunciationEn: model?.titleEn ?? entry.pronunciation_en,
    speechText: model?.titleEn ?? entry.speech_text,
  };
}

/**
 * Identifies if the parsed formula matches a curated canonical civil engineering equation.
 */
export function resolveFormulaOverview(
  parsed: ParsedFormulaResult,
  detectedDomain: KnowledgeDomainId
): FormulaOverviewEntry | null {
  const keySet = new Set(parsed.tokens.flatMap((t) => [t.canonicalKey, t.baseSymbol]));

  let best: FormulaOverviewEntry | null = null;
  let bestScore = 0;

  for (const candidate of FORMULA_OVERVIEW_CATALOG) {
    const allRequiredPresent = candidate.requiredSymbols.every((req) => keySet.has(req));
    if (!allRequiredPresent) continue;

    let score = candidate.requiredSymbols.length * 4;
    if (candidate.domains.includes(detectedDomain)) score += 3;
    if (candidate.optionalSignals) {
      for (const sig of candidate.optionalSignals) {
        if (keySet.has(sig)) score += 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = candidate;
    }
  }

  return best;
}

/**
 * Plays spoken English/mathematical pronunciation using native browser Web Speech API.
 * Returns false gracefully if unsupported or blocked. Zero external API calls.
 */
export function speakSymbolPronunciation(speechText: string | null): boolean {
  if (!speechText || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.lang = 'en-US';
    utterance.rate = 0.92;
    utterance.pitch = 1.0;
    synth.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
