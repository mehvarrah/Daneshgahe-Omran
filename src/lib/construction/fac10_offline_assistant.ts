/**
 * Faculty 10 (fac10 / CE-950) — 100% Offline, Zero-API Professional Engineering Assistant
 *
 * Architecture (100% in-browser, zero external API keys, zero network calls, zero extra dependencies):
 * 1. Persian + English Engineering NLP Normalizer, Stopword Filter & Light Stemmer
 * 2. Memoized Okapi BM25+ Document-Grounded Retrieval across all Faculty 10 lessons,
 *    definitions, formulas, official regulatory sources, SM-2 recall cards, workshops & capstones
 * 3. Deterministic Inline Natural-Language Engineering Solvers (Rebar BBS, Circular 96/1232579,
 *    Circular 101/173073 incl. full 1.00 deflation rule, EVM, ACI 318/214, Clause 29 4-bound, BCM/LCM/CCM)
 * 4. Precision Version-Locked Regulatory Guardrails (zero hallucinated circulars or rates)
 * 5. Personalized Progress & Mistake-Notebook Study Advisor + 6 Auditable Micro-Solvers
 */

import type { StandardUniversityLesson } from '../../data/university_lessons_types';
import {
  FAC10_CAREER_ROLES,
  FAC10_MODULES,
  FAC10_VERIFIED_SOURCES,
  FAC10_WORKSHOPS,
} from '../../data/faculties/fac10/fac10_core_curriculum';
import { FAC10_RECALL_CARDS } from '../../data/faculties/fac10/fac10_skills_data';
import { FAC10_PORTFOLIO_CAPSTONES } from '../../data/faculties/fac10/fac10_portfolio_projects';
import type { ConstructionModeId } from './construction_calculator';
import type { Fac10DashboardSnapshot } from './fac10_progress';
import type { Fac10LearningSnapshot } from './fac10_learning_engine';
import {
  getAci318SampleSizeFactor,
  getStandardHookAllowanceM,
  solveClause29Compliance,
  solveEscalationLine,
  type Clause29Result,
  type RebarHookType,
} from './fac10_engineering_solvers';

export type AssistantCitationType = 'lesson' | 'source' | 'recall' | 'workshop' | 'capstone';

export interface AssistantCitation {
  id: string;
  type: AssistantCitationType;
  code: string;
  titleFa: string;
  titleEn: string;
  snippetFa: string;
  snippetEn: string;
  score: number;
  lessonId?: string;
  workshopId?: string;
  calculatorMode?: ConstructionModeId;
  officialUrl?: string;
}

export interface AssistantCalculationMetric {
  labelFa: string;
  labelEn: string;
  value: string;
  status?: 'ok' | 'warn' | 'fail' | 'neutral';
}

export interface AssistantCalculationBreakdown {
  solverType:
    | 'rebar'
    | 'overhead96'
    | 'escalation'
    | 'evm'
    | 'aci214'
    | 'clause29'
    | 'earthwork';
  formulaLatex: string;
  metrics: AssistantCalculationMetric[];
}

export interface OfflineAssistantAnswer {
  query: string;
  mode: 'solver' | 'guardrail' | 'rag' | 'advisor';
  headlineFa: string;
  headlineEn: string;
  answerFa: string;
  answerEn: string;
  bulletPointsFa: string[];
  bulletPointsEn: string[];
  calculation?: AssistantCalculationBreakdown;
  trapAlertFa?: string;
  trapAlertEn?: string;
  personalizedTipFa: string;
  personalizedTipEn: string;
  followUpSuggestionsFa: string[];
  followUpSuggestionsEn: string[];
  recommendedCalculatorMode?: ConstructionModeId;
  citations: AssistantCitation[];
  searchedCorpusCount: number;
}

const PERSIAN_DIGIT_MAP: Record<string, string> = {
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
};

export function normalizeEngineeringText(raw: string): string {
  return raw
    .replace(/[۰-۹٠-٩]/g, (ch) => PERSIAN_DIGIT_MAP[ch] ?? ch)
    .replace(/[ي]/g, 'ی')
    .replace(/[ك]/g, 'ک')
    .replace(/[ة]/g, 'ه')
    .replace(/[أإآ]/g, 'ا')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/\u200C/g, ' ')
    .replace(/٫/g, '.')
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF./_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STOPWORDS = new Set<string>([
  // Persian high-frequency function words & question markers
  'در', 'از', 'با', 'به', 'که', 'را', 'این', 'ان', 'است', 'هست', 'نیست', 'بود', 'شد', 'شود',
  'می', 'می‌شود', 'میشه', 'باید', 'نباید', 'برای', 'یک', 'یا', 'تا', 'بر', 'هم', 'اما', 'ولی',
  'اگر', 'چون', 'پس', 'هر', 'همه', 'هیچ', 'فقط', 'تنها', 'بین', 'روی', 'زیر', 'پیش', 'بعد',
  'چیست', 'چطور', 'چگونه', 'چقدر', 'چقدره', 'چند', 'چنده', 'کدام', 'کجا', 'چرا', 'ایا', 'آیا',
  'من', 'تو', 'ما', 'شما', 'انها', 'خود', 'دارد', 'دارند', 'دارم', 'کنم', 'کنید', 'کنند', 'بشم',
  'بشه', 'موفق', 'خوب', 'حساب', 'محاسبه', 'توضیح', 'بده', 'بگو', 'مثال', 'تفاوت', 'فرق', 'اصلا',
  'های', 'ها', 'تر', 'ترین', 'اند', 'ایم', 'اید',
  // English stopwords
  'the', 'is', 'are', 'was', 'were', 'be', 'been', 'what', 'how', 'why', 'when', 'where', 'which',
  'in', 'on', 'at', 'of', 'to', 'for', 'by', 'from', 'with', 'about', 'and', 'or', 'not', 'no',
  'an', 'as', 'if', 'it', 'its', 'my', 'your', 'our', 'can', 'do', 'does', 'did', 'should', 'much',
]);

function lightStemToken(token: string): string {
  // Keep numbers, codes, and short tokens untouched
  if (/^[0-9./_-]+$/.test(token) || token.length < 4) return token;
  if (/^[a-z0-9./_-]+$/.test(token)) {
    if (token.length > 5 && token.endsWith('ing')) return token.slice(0, -3);
    if (token.length > 4 && token.endsWith('s') && !token.endsWith('ss')) return token.slice(0, -1);
    return token;
  }
  // Light Persian plural/clitic suffix trimming for tokens >= 5 chars
  if (token.length >= 6 && (token.endsWith('های') || token.endsWith('ات'))) {
    const trimmed = token.endsWith('های') ? token.slice(0, -3) : token.slice(0, -2);
    if (trimmed.length >= 3) return trimmed;
  }
  if (token.length >= 5 && token.endsWith('ها')) {
    return token.slice(0, -2);
  }
  return token;
}

export function tokenizeEngineeringQuery(normalized: string): string[] {
  const rawTokens = normalized.split(' ').filter((w) => w.length >= 2);
  const out: string[] = [];
  for (const raw of rawTokens) {
    if (STOPWORDS.has(raw)) continue;
    const stemmed = lightStemToken(raw);
    if (stemmed.length >= 2 && !STOPWORDS.has(stemmed)) {
      out.push(stemmed);
    }
  }
  return out;
}

// Precision domain synonym clusters (kept cleanly separated so CPM != EVM, Clause 29 != 1404/1405, Rebar != BIM)
const PRECISION_SYNONYM_GROUPS: string[][] = [
  ['فهرست بها', 'فهارس', 'price list', 'boq', '742948', '1404', 'ابنیه'],
  ['تعدیل', 'شاخص', 'escalation', '101/173073', '173073', 'مشمول', 'تعدیل منفی', 'ضریب کاهنده'],
  ['تجزیه بها', 'انالیز بها', 'بالاسری', 'unit rate', 'overhead', '96/1232579', '1232579', '1.30', '1.17'],
  ['کار جدید', 'ستاره دار', 'ماده 29', 'تغییر مقادیر', 'starred', 'variation', 'clause 29'],
  ['صورت وضعیت', 'رسیدگی', 'مصالح پای کار', 'حسن انجام کار', 'billing', 'ipc', 'کسورات', 'پیش پرداخت', 'ماده 35', 'ماده 37'],
  ['4311', 'epc', '5490', '1403/370309', '370309', 'fidic', 'پیمان', 'قرارداد', 'مناقصه', 'دوپاکتی'],
  ['تاخیر', 'ادعا', 'تمدید مدت', 'eot', 'scl', 'claim', 'concurrent', 'هم زمان', 'ماده 30', 'ماده 50', 'خسارت تاخیر'],
  ['متره', 'ریزمتره', 'میلگرد', 'ارماتور', 'لیست وفر', 'bbs', 'qto', '162.2', 'قالب', 'قالب بندی', 'بتن', 'خاکی', 'bcm', 'lcm', 'ccm'],
  ['cpm', 'pdm', 'aon', 'pert', 'مسیر بحرانی', 'شناوری', 'شناوری ازاد', 'شناوری کل', 'گانت', 'زمان‌بندی', 'تسطیح منابع', 'smoothing', 'leveling'],
  ['evm', 'ارزش کسب شده', 'cpi', 'spi', 'eac', 'tcpi', 'bac', 'منحنی s', 'انحراف هزینه'],
  ['نشریه 55', 'تجدیدنظر سوم', '1403/569450', '569450', '1383', 'روش اجرا', 'نقاط توقف', 'itp', 'ncr'],
  ['مبحث 12', 'ایمنی', 'hse', 'trir', 'ltifr', 'osha', 'ویرایش پنجم', '1392', 'گودبرداری', 'حفاظت'],
  ['bim', '4d', '5d', 'iso 19650', 'cde', 'lod', 'ifc', 'clash', 'تداخل', 'bonsai', 'ifcopenshell'],
  ['ریسک', 'iso 31000', 'مونت کارلو', 'lcca', 'مهندسی ارزش', 'چرخه عمر'],
  ['aci 214', 'aci 318', 'مقاومت هدف', 'بتن', 'انحراف معیار', 'نمونه بتن', 'کیفیت', 'iso 9001'],
  ['مسیر شغلی', 'پورتفولیو', 'portfolio', 'مطالعه بعدی', 'پیشرفت', 'کارگاه', 'sm2'],
];

function expandQueryWithWeights(
  normalizedQuery: string
): { baseTokens: string[]; expandedTokens: { token: string; weight: number }[] } {
  const baseTokens = tokenizeEngineeringQuery(normalizedQuery);
  const weightMap = new Map<string, number>();

  for (const t of baseTokens) {
    weightMap.set(t, Math.max(weightMap.get(t) ?? 0, 1.0));
  }

  for (const group of PRECISION_SYNONYM_GROUPS) {
    const matched = group.some((kw) => {
      const nkw = normalizeEngineeringText(kw);
      if (nkw.includes(' ')) return normalizedQuery.includes(nkw);
      return baseTokens.includes(lightStemToken(nkw)) || normalizedQuery.split(' ').includes(nkw);
    });
    if (matched) {
      for (const kw of group) {
        const subTokens = tokenizeEngineeringQuery(normalizeEngineeringText(kw));
        for (const sub of subTokens) {
          if (!weightMap.has(sub)) {
            weightMap.set(sub, 0.35); // Synonym expansion gets gentler weight so exact user terms dominate
          }
        }
      }
    }
  }

  return {
    baseTokens,
    expandedTokens: Array.from(weightMap.entries()).map(([token, weight]) => ({ token, weight })),
  };
}

// ============================================================================
// Natural-Language Inline Engineering Solver Detector
// ============================================================================

function parseNumMatch(raw?: string): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/,/g, '').trim();
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

function extractLabeledNumber(nq: string, labels: string[]): number | null {
  const escaped = labels.map((l) => l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const re = new RegExp(`(?:${escaped})\\s*(?:=|:|مساوی|برابر|معادل|به|با)?\\s*([0-9]+(?:\\.[0-9]+)?)`, 'i');
  const m = nq.match(re);
  return parseNumMatch(m?.[1]);
}

interface InlineSolverOutcome {
  headlineFa: string;
  headlineEn: string;
  answerFa: string;
  answerEn: string;
  bulletPointsFa: string[];
  bulletPointsEn: string[];
  calculation: AssistantCalculationBreakdown;
  trapAlertFa?: string;
  trapAlertEn?: string;
  recommendedCalculatorMode?: ConstructionModeId;
  preferLessonIds: string[];
  preferWorkshopIds: string[];
  preferSourceIds?: string[];
  followUpFa: string[];
  followUpEn: string[];
}

function trySolveNaturalLanguageQuery(nq: string): InlineSolverOutcome | null {
  // 1) Rebar Weight & BBS inline calculation (e.g. "وزن میلگرد 16 به طول 12 متر 20 شاخه")
  const mentionsRebar =
    nq.includes('میلگرد') || nq.includes('ارماتور') || nq.includes('rebar') || nq.includes('bbs');
  const hasRebarIntent =
    mentionsRebar &&
    (nq.includes('وزن') ||
      nq.includes('طول') ||
      nq.includes('شاخه') ||
      nq.includes('چقدر') ||
      nq.includes('تناژ') ||
      nq.includes('weight') ||
      nq.includes('kg') ||
      nq.includes('mm'));

  if (hasRebarIntent) {
    const diaFromLabel =
      extractLabeledNumber(nq, ['میلگرد', 'ارماتور', 'نمره', 'سایز', 'قطر', 'rebar', 'dia', 'phi', 'φ']) ??
      parseNumMatch(nq.match(/\b(8|10|12|14|16|18|20|22|25|28|32)\s*(?:mm|میلی)?\b/)?.[1]);

    if (diaFromLabel !== null && diaFromLabel >= 6 && diaFromLabel <= 40) {
      const lengthFromLabel =
        extractLabeledNumber(nq, ['طول', 'برش', 'length', 'len']) ??
        parseNumMatch(nq.match(/([0-9]+(?:\.[0-9]+)?)\s*(?:متر|m\b)/)?.[1]) ??
        1;
      const countFromLabel =
        extractLabeledNumber(nq, ['تعداد', 'count', 'qty']) ??
        parseNumMatch(nq.match(/([0-9]+)\s*(?:شاخه|عدد|قطعه|bars?|pcs?)/)?.[1]) ??
        1;

      let hookType: RebarHookType = 'none';
      if (nq.includes('135') || nq.includes('خاموت')) hookType = '135_seismic';
      else if (nq.includes('180')) hookType = '180_deg';
      else if (nq.includes('90') || nq.includes('قلاب')) hookType = '90_deg';
      const hookEnds = hookType === 'none' ? 0 : 2;
      const hookAllowanceEach = getStandardHookAllowanceM(diaFromLabel, hookType);
      const cutLength = lengthFromLabel + hookEnds * hookAllowanceEach;

      const res = evalRebarWeight(diaFromLabel, cutLength, countFromLabel);
      const singleBarKg = res.unitWeightKgPerM * cutLength;
      const isLightTier = diaFromLabel <= 10;
      const needsSplice = cutLength > 12;

      return {
        headlineFa: `محاسبه دقیق وزن میلگرد Φ${diaFromLabel} (${countFromLabel} شاخه × ${cutLength.toFixed(2)} متر)`,
        headlineEn: `Exact Rebar Weight Calculation: Φ${diaFromLabel} (${countFromLabel} bars × ${cutLength.toFixed(2)} m)`,
        answerFa: `وزن هر متر طول میلگرد نمره ${diaFromLabel} برابر ${res.unitWeightKgPerM.toFixed(3)} kg/m است. برای ${countFromLabel} شاخه به طول ${cutLength.toFixed(2)} متر، وزن هر شاخه ${singleBarKg.toFixed(2)} kg و وزن کل معادل ${res.totalKg.toFixed(2)} kg (${res.totalTons.toFixed(4)} تن) می‌شود.`,
        answerEn: `Unit mass for Φ${diaFromLabel} rebar is ${res.unitWeightKgPerM.toFixed(3)} kg/m. For ${countFromLabel} bar(s) at ${cutLength.toFixed(2)} m cut length, mass is ${singleBarKg.toFixed(2)} kg/bar and ${res.totalKg.toFixed(2)} kg total (${res.totalTons.toFixed(4)} t).`,
        bulletPointsFa: [
          `فرمول استاندارد مهندسی: $w = d^2 / 162.2 = ${diaFromLabel}^2 / 162.2 = ${res.unitWeightKgPerM.toFixed(3)}\\text{ kg/m}$.`,
          isLightTier
            ? 'ردیف فهرست‌بهای ابنیه ۱۴۰۴ (فصل ۰۷): سایز سبک (قطر ≤ ۱۰ میلی‌متر — معمولاً خاموت و سنجاقی).'
            : 'ردیف فهرست‌بهای ابنیه ۱۴۰۴ (فصل ۰۷): سایز سنگین (قطر ≥ ۱۲ میلی‌متر — آرماتور اصلی سازه‌ای).',
          hookType !== 'none'
            ? `اضافه‌طول قلاب استاندارد مبحث نهم برای ۲ سر لحاظ شد: +${(hookEnds * hookAllowanceEach).toFixed(3)} m.`
            : 'در صورت وجود قلاب ۹۰° (12d) یا خاموت ۱۳۵°، اضافه‌طول قلاب به طول خالص اضافه می‌شود.',
          needsSplice
            ? 'هشدار شاخه استاندارد کارخانه: طول برش بیش از ۱۲ متر است و نیازمند طول وصله همپوشانی (Lap Splice) یا کوپلر می‌باشد.'
            : 'طول برش درون محدوده شاخه استاندارد ۱۲ متری کارخانه است.',
        ],
        bulletPointsEn: [
          `Standard formula: $w = d^2 / 162.2 = ${diaFromLabel}^2 / 162.2 = ${res.unitWeightKgPerM.toFixed(3)}\\text{ kg/m}$.`,
          isLightTier
            ? 'Iranian Building Price List Ch. 07 tier: Light gauge (≤ 10 mm).'
            : 'Iranian Building Price List Ch. 07 tier: Heavy structural gauge (≥ 12 mm).',
          needsSplice
            ? 'Stock-length warning: Cut length exceeds 12.0 m standard mill bar; include lap splice or mechanical coupler.'
            : 'Cut length fits within standard 12.0 m mill stock length.',
        ],
        calculation: {
          solverType: 'rebar',
          formulaLatex: `W = N \\cdot L_{\\text{cut}} \\cdot \\dfrac{d^2}{162.2} = ${countFromLabel} \\times ${cutLength.toFixed(2)} \\times ${res.unitWeightKgPerM.toFixed(3)} = ${res.totalKg.toFixed(2)}\\,\\text{kg}`,
          metrics: [
            { labelFa: 'وزن هر متر', labelEn: 'Unit Weight', value: `${res.unitWeightKgPerM.toFixed(3)} kg/m`, status: 'neutral' },
            { labelFa: 'وزن هر شاخه', labelEn: 'Per Bar', value: `${singleBarKg.toFixed(2)} kg`, status: 'neutral' },
            { labelFa: 'وزن کل', labelEn: 'Total Weight', value: `${res.totalKg.toFixed(2)} kg`, status: 'ok' },
            { labelFa: 'تناژ خالص', labelEn: 'Net Tonnage', value: `${res.totalTons.toFixed(4)} t`, status: needsSplice ? 'warn' : 'ok' },
          ],
        },
        trapAlertFa:
          'دام دفتر فنی: در لیست‌وفر فصل ۰۷ ابنیه، وزن میلگردهای ≤ ۱۰ mm و ≥ ۱۲ mm باید در دو ردیف جداگانه صورت‌وضعیت شوند و طول وصله همپوشانی نقشه‌ای بدون پرت کارگاهی ثبت گردد.',
        trapAlertEn:
          'Technical Office Trap: Separate ≤ 10 mm and ≥ 12 mm rebars into distinct Ch. 07 BoQ items and never bake contractor cutting waste into contract QTO.',
        recommendedCalculatorMode: 'takeoff_concrete',
        preferLessonIds: ['f10_takeoff', 'f10_pricelist_1404'],
        preferWorkshopIds: ['ws_01_qto'],
        followUpFa: [
          'طول قلاب استاندارد ۹۰ و ۱۳۵ درجه در مبحث نهم چقدر است؟',
          'قالب‌بندی تیر و ستون چطور بدون همپوشانی متره می‌شود؟',
        ],
        followUpEn: [
          'What are ACI 318 standard 90° and 135° hook allowances?',
          'How to deduct beam-slab formwork overlaps accurately?',
        ],
      };
    }
  }

  // 2) Overhead Cap 96/1232579 inline check (e.g. "ضریب بالاسری 1.15 مجازه؟")
  if (
    (nq.includes('بالاسری') || nq.includes('overhead') || nq.includes('1232579')) &&
    /\b1\.[0-5][0-9]?\b|\b0\.[89][0-9]?\b/.test(nq)
  ) {
    const numMatches = Array.from(nq.matchAll(/\b(0\.[89][0-9]?|1\.[0-5][0-9]{0,2})\b/g)).map((m) =>
      Number(m[1])
    );
    const isNonCivil = nq.includes('1.41') || nq.includes('غیرعمرانی') || nq.includes('ترک تشریفات') || nq.includes('non');
    const baseCoef = isNonCivil ? 1.41 : 1.3;
    // Pick the first candidate number that isn't just mentioning the base coefficient itself
    const proposed = numMatches.find((n) => Math.abs(n - baseCoef) > 1e-4) ?? numMatches[0];
    if (proposed !== undefined && Number.isFinite(proposed)) {
      const res = evalOverheadCap96(isNonCivil ? 'noncivil_141' : 'civil_130', proposed);
      return {
        headlineFa: `بررسی قانونی ضریب بالاسری ${res.proposedCoef} طبق بخشنامه ۹۶/۱۲۳۲۵۷۹`,
        headlineEn: `Circular 96/1232579 Overhead Compliance Check: ${res.proposedCoef}`,
        answerFa: res.compliant
          ? `ضریب پیشنهادی ${res.proposedCoef} برای کار ${isNonCivil ? 'غیرعمرانی/ترک تشریفات (مبنای ۱.۴۱)' : 'عمرانی مناقصه‌ای (مبنای ۱.۳۰)'} معادل ${res.impliedDiscountPct}% تخفیف بوده و در محدوده مجاز (کف قانونی ${res.minFloor}) قرار دارد.`
          : `ضریب پیشنهادی ${res.proposedCoef} خارج از بازه مجاز بخشنامه ۹۶/۱۲۳۲۵۷۹ است! برای مبنای ${res.baseCoef} حداکثر تخفیف مجاز ۱۰٪ بوده و کف قانونی برابر ${res.minFloor} است (تخفیف ضمنی شما: ${res.impliedDiscountPct}%).`,
        answerEn: res.compliant
          ? `Proposed overhead factor ${res.proposedCoef} (${res.impliedDiscountPct}% discount off ${res.baseCoef}) complies with the 10% maximum discount cap (legal floor ${res.minFloor}).`
          : `Proposed factor ${res.proposedCoef} violates Circular 96/1232579! Against base ${res.baseCoef}, the legal 10% discount floor is ${res.minFloor} (implied discount: ${res.impliedDiscountPct}%).`,
        bulletPointsFa: [
          `مبنای قانونی بالاسری: ${res.baseCoef} | کف مجاز (تخفیف ۱۰٪): ${res.minFloor}.`,
          'کلیه ردیف‌های تجزیه‌بها باید در ۶ جدول استاندارد پیوست ۳ بخشنامه ۹۶/۱۲۳۲۵۷۹ ارائه شوند.',
        ],
        bulletPointsEn: [
          `Legal base overhead: ${res.baseCoef} | 10% discount floor: ${res.minFloor}.`,
          'Unit-rate breakdown must be documented across Tables 1–6 of Circular 96/1232579.',
        ],
        calculation: {
          solverType: 'overhead96',
          formulaLatex: `K_{\\min} = ${res.baseCoef} \\times (1 - 0.10) = ${res.minFloor} \\quad\\Rightarrow\\quad ${res.proposedCoef} ${res.compliant ? '\\ge' : '<'} ${res.minFloor}`,
          metrics: [
            { labelFa: 'ضریب مبنا', labelEn: 'Base Factor', value: `${res.baseCoef}`, status: 'neutral' },
            { labelFa: 'کف مجاز (۱۰٪-)', labelEn: 'Legal Floor', value: `${res.minFloor}`, status: 'neutral' },
            { labelFa: 'تخفیف ضمنی', labelEn: 'Implied Discount', value: `${res.impliedDiscountPct}%`, status: res.compliant ? 'ok' : 'fail' },
            { labelFa: 'وضعیت قانونی', labelEn: 'Compliance', value: res.compliant ? 'مجاز (Pass)' : 'غیرمجاز (Fail)', status: res.compliant ? 'ok' : 'fail' },
          ],
        },
        trapAlertFa: 'دام مناقصه: ارائه ضریب زیر کف ۱.۱۷ (برای ۱.۳۰) یا ۱.۲۶۹ (برای ۱.۴۱) می‌تواند به رد پاکت آنالیز قیمت در کمیته فنی–بازرگانی منجر شود.',
        trapAlertEn: 'Tender Trap: Submitting overhead below 1.17 (for 1.30) or 1.269 (for 1.41) risks disqualification of the price breakdown envelope.',
        recommendedCalculatorMode: 'equipment_prod',
        preferLessonIds: ['f10_unit_rate', 'f10_overhead_risk'],
        preferWorkshopIds: ['ws_03_unit_rate', 'ws_07_tender'],
        preferSourceIds: ['src_ir_unit_rate_96'],
        followUpFa: [
          'جداول ۱ تا ۶ تجزیه‌بها در بخشنامه ۹۶/۱۲۳۲۵۷۹ چیست؟',
          'اقلام ستاره‌دار ماده ۲۹ چطور قیمت‌گذاری می‌شوند؟',
        ],
        followUpEn: [
          'What are Tables 1–6 in Circular 96/1232579?',
          'How are Clause 29 starred items priced?',
        ],
      };
    }
  }

  // 3) Escalation inline calculation (e.g. "تعدیل کارکرد 500 با شاخص 168 و مبنا 140" or "تعدیل منفی کارکرد 1000 با شاخص 90 و مبنا 100")
  if (nq.includes('تعدیل') || nq.includes('escalation') || nq.includes('173073')) {
    const iBase = extractLabeledNumber(nq, ['شاخص مبنا', 'دوره مبنا', 'مبنا', 'پایه', 'i0', 'ibase', 'base']);
    const iWork = extractLabeledNumber(nq, [
      'شاخص دوره کارکرد',
      'شاخص دوره',
      'شاخص کارکرد',
      'شاخص',
      'iwork',
      'period index',
      'work index',
      'work',
    ]);
    const amount =
      extractLabeledNumber(nq, ['مبلغ کارکرد', 'کارکرد مشمول', 'کارکرد', 'مبلغ', 'مشمول', 'amount']) ??
      1000;
    const redCoef = extractLabeledNumber(nq, ['ضریب کاهنده', 'ضریب', 'کاهنده', 'coef']) ?? 0.95;

    if (iBase !== null && iWork !== null && iBase > 0 && iWork > 0 && iBase !== iWork) {
      const esc = evalEscalationFactor(amount, iWork, iBase, redCoef);
      return {
        headlineFa: esc.isNegativeDeflation
          ? 'محاسبه تعدیل منفی (کاهش شاخص) با ضریب کامل ۱٫۰۰ طبق ۱۰۱/۱۷۳۰۷۳'
          : 'محاسبه تعدیل مثبت آحاد بها طبق دستورالعمل ۱۰۱/۱۷۳۰۷۳',
        headlineEn: esc.isNegativeDeflation
          ? 'Negative Escalation (Deflation) Check — Full 1.00 Multiplier Enforced'
          : 'Positive Price Escalation Check — Circular 101/173073',
        answerFa: esc.isNegativeDeflation
          ? `چون شاخص دوره کارکرد (${iWork}) کمتر از شاخص مبنا (${iBase}) است، رشد نسبی ${esc.adjustmentPct.toFixed(2)}% بوده و طبق دستورالعمل ۱۰۱/۱۷۳۰۷۳ در تعدیل منفی ضریب کاهنده اعمال نمی‌شود (ضریب کامل ۱٫۰۰). تعدیل خالص برای مبلغ ${amount}: ${esc.netEscalationAmount.toFixed(2)} واحد.`
          : `نسبت شاخص دوره (${iWork}) به مبنا (${iBase}) برابر ${esc.indexRatio.toFixed(4)} (${esc.adjustmentPct >= 0 ? '+' : ''}${esc.adjustmentPct.toFixed(2)}%) است. با اعمال ضریب ${esc.appliedPolicyFactor} روی مبلغ مشمول ${amount}، مبلغ تعدیل خالص برابر ${esc.netEscalationAmount.toFixed(2)} واحد می‌شود.`,
        answerEn: esc.isNegativeDeflation
          ? `Because period index (${iWork}) < base index (${iBase}), raw change is ${esc.adjustmentPct.toFixed(2)}%. Per Circular 101/173073, negative escalation uses full 1.00 (no 0.95 reduction), yielding ${esc.netEscalationAmount.toFixed(2)} units on ${amount}.`
          : `Index ratio ${iWork}/${iBase} = ${esc.indexRatio.toFixed(4)} (${esc.adjustmentPct.toFixed(2)}%). Applying factor ${esc.appliedPolicyFactor} on ${amount} yields ${esc.netEscalationAmount.toFixed(2)} units.`,
        bulletPointsFa: [
          `فرمول: $\\Delta E = W \\cdot (I / I_0 - 1) \\cdot c_{\\text{eff}}$ با $c_{\\text{eff}} = ${esc.appliedPolicyFactor}$.`,
          'اعداد واردشده صرفاً آموزشی/ورودی کاربر هستند؛ شاخص‌های فصلی رسمی صرفاً از پورتال nezamfanni.ir استخراج شوند.',
        ],
        bulletPointsEn: [
          `Formula: $\\Delta E = W \\cdot (I / I_0 - 1) \\cdot c_{\\text{eff}}$ with $c_{\\text{eff}} = ${esc.appliedPolicyFactor}$.`,
          'User-supplied indices are educational; verify official quarterly PBO indices on nezamfanni.ir.',
        ],
        calculation: {
          solverType: 'escalation',
          formulaLatex: `\\Delta E = ${amount} \\times \\left(\\dfrac{${iWork}}{${iBase}} - 1\\right) \\times ${esc.appliedPolicyFactor} = ${esc.netEscalationAmount.toFixed(2)}`,
          metrics: [
            { labelFa: 'نسبت شاخص I/I₀', labelEn: 'Index Ratio', value: esc.indexRatio.toFixed(4), status: 'neutral' },
            { labelFa: 'تغییر نسبی', labelEn: 'Raw Δ%', value: `${esc.adjustmentPct.toFixed(2)}%`, status: esc.isNegativeDeflation ? 'warn' : 'ok' },
            { labelFa: 'ضریب اعمال‌شده', labelEn: 'Applied Coef.', value: `${esc.appliedPolicyFactor.toFixed(2)}`, status: esc.isNegativeDeflation ? 'warn' : 'ok' },
            { labelFa: 'تعدیل خالص', labelEn: 'Net Escalation', value: `${esc.netEscalationAmount.toFixed(2)}`, status: esc.isNegativeDeflation ? 'warn' : 'ok' },
          ],
        },
        trapAlertFa:
          'نکته کلیدی ۱۰۱/۱۷۳۰۷۳: در صورت کاهش شاخص (تعدیل منفی)، ضریب کاهنده ۰٫۹۵ حذف شده و ۱٫۰۰ اعمال می‌شود؛ همچنین در تأخیر غیرمجاز پیمانکار، شاخص به سقف شاخص دوره مجاز محدود می‌گردد.',
        trapAlertEn:
          'Key Rule 101/173073: Deflation uses full 1.00 (no 0.95 relief), and unexcused contractor delay caps index at the authorized completion quarter.',
        recommendedCalculatorMode: 'earned_value',
        preferLessonIds: ['f10_escalation_core', 'f10_escalation_worksheet'],
        preferWorkshopIds: ['ws_04_escalation'],
        preferSourceIds: ['src_ir_adjustment_101'],
        followUpFa: [
          'کدام اقلام صورت‌وضعیت مشمول تعدیل نیستند؟',
          'اثر تأخیر غیرمجاز پیمانکار بر شاخص تعدیل چیست؟',
        ],
        followUpEn: [
          'Which IPC items are excluded from price escalation?',
          'How does unexcused contractor delay cap escalation indices?',
        ],
      };
    }
  }

  // 4) EVM inline calculation (e.g. "EV=800 AC=1000 PV=900 BAC=3000")
  const evVal = extractLabeledNumber(nq, ['ev']);
  const acVal = extractLabeledNumber(nq, ['ac']);
  const pvVal = extractLabeledNumber(nq, ['pv']);
  const bacVal = extractLabeledNumber(nq, ['bac', 'بودجه']);
  if (evVal !== null && (acVal !== null || pvVal !== null)) {
    const pv = pvVal ?? evVal;
    const ac = acVal ?? evVal;
    const bac = bacVal ?? Math.max(pv, evVal, ac) * 2;
    const res = evalEvmHealth(pv, evVal, ac, bac);
    const costStatus = res.cpi >= 1 ? 'مطلوب (صرفه‌جویی)' : 'اضافه‌هزینه (Over Budget)';
    const schedStatus = res.spi >= 1 ? 'جلوتر از برنامه' : 'عقب از برنامه (Behind Schedule)';
    return {
      headlineFa: `تحلیل فوری ارزش کسب‌شده (EVM): CPI = ${res.cpi.toFixed(3)} · SPI = ${res.spi.toFixed(3)}`,
      headlineEn: `Live EVM Health Diagnostics: CPI = ${res.cpi.toFixed(3)} · SPI = ${res.spi.toFixed(3)}`,
      answerFa: `بر اساس داده‌های شما (EV=${evVal}، AC=${ac}، PV=${pv}، BAC=${bac})، وضعیت هزینه «${costStatus}» و وضعیت زمان «${schedStatus}» است. برآورد هزینه نهایی (EAC) برابر ${res.eac.toFixed(1)} واحد پیش‌بینی می‌شود.`,
      answerEn: `From EV=${evVal}, AC=${ac}, PV=${pv}, BAC=${bac}: CPI=${res.cpi.toFixed(3)}, SPI=${res.spi.toFixed(3)}, CV=${res.cv.toFixed(1)}, SV=${res.sv.toFixed(1)}, and projected EAC=${res.eac.toFixed(1)}.`,
      bulletPointsFa: [
        `انحراف هزینه $CV = EV - AC = ${res.cv.toFixed(1)}$ | انحراف زمان $SV = EV - PV = ${res.sv.toFixed(1)}$.`,
        res.budgetExhausted
          ? 'هشدار بحرانی: هزینه واقعی از بودجه کل عبور کرده است (AC ≥ BAC)؛ شاخص TCPI بر مبنای BAC بی‌معنی است و باید با TCPI_EAC کنترل شود.'
          : `شاخص کارایی موردنیاز باقیمانده تا اتمام بودجه: $TCPI_{BAC} = ${res.tcpi?.toFixed(3)}$.`,
      ],
      bulletPointsEn: [
        `Cost Variance $CV = ${res.cv.toFixed(1)}$ | Schedule Variance $SV = ${res.sv.toFixed(1)}$.`,
        res.budgetExhausted
          ? 'Critical Alert: AC ≥ BAC (budget exhausted); switch to TCPI_EAC re-baseline.'
          : `To-Complete Performance Index: $TCPI_{BAC} = ${res.tcpi?.toFixed(3)}$.`,
      ],
      calculation: {
        solverType: 'evm',
        formulaLatex: `CPI = \\dfrac{${evVal}}{${ac}} = ${res.cpi.toFixed(3)}, \\quad SPI = \\dfrac{${evVal}}{${pv}} = ${res.spi.toFixed(3)}, \\quad EAC = \\dfrac{${bac}}{CPI} = ${res.eac.toFixed(1)}`,
        metrics: [
          { labelFa: 'CPI', labelEn: 'CPI', value: res.cpi.toFixed(3), status: res.cpi >= 1 ? 'ok' : 'fail' },
          { labelFa: 'SPI', labelEn: 'SPI', value: res.spi.toFixed(3), status: res.spi >= 1 ? 'ok' : 'warn' },
          { labelFa: 'EAC', labelEn: 'EAC', value: res.eac.toFixed(1), status: res.eac <= bac ? 'ok' : 'warn' },
          {
            labelFa: 'TCPI',
            labelEn: 'TCPI',
            value: res.tcpi === null ? 'AC ≥ BAC' : res.tcpi.toFixed(3),
            status: res.budgetExhausted ? 'fail' : res.tcpi !== null && res.tcpi > 1.1 ? 'warn' : 'ok',
          },
        ],
      },
      trapAlertFa:
        'دام کنترل پروژه: برای پروژه در آستانه اتمام، SPI به سمت ۱٫۰۰ میل می‌کند حتی اگر پروژه عقب باشد؛ برای تحلیل دقیق زمان از Earned Schedule (SPI_t) استفاده کنید.',
      trapAlertEn:
        'Project Control Trap: Near completion, SPI converges to 1.0 even on late projects; track Earned Schedule (SPI_t) for late-stage schedule variance.',
      recommendedCalculatorMode: 'earned_value',
      preferLessonIds: ['f10_evm'],
      preferWorkshopIds: ['ws_06_schedule_evm'],
      followUpFa: [
        'تفاوت فرمول‌های مختلف EAC چیست؟',
        'تفاوت شناوری آزاد و شناوری کل در CPM چیست؟',
      ],
      followUpEn: [
        'When should I use different EAC forecasting formulas?',
        'How does Free Float differ from Total Float in CPM?',
      ],
    };
  }

  // 5) ACI 318 / ACI 214 Concrete Target Strength inline calculation (e.g. "مقاومت هدف بتن fc=35 s=4 n=20")
  if (
    (nq.includes('aci') || nq.includes('مقاومت هدف') || nq.includes('fcr') || nq.includes('بتن')) &&
    (nq.includes('fc') || nq.includes('مقاومت مشخصه') || nq.includes('انحراف معیار') || /\bs\s*=/.test(nq))
  ) {
    const fc = extractLabeledNumber(nq, ["f'c", 'fc', 'مقاومت مشخصه', 'مقاومت', 'بتن']);
    const s = extractLabeledNumber(nq, ['انحراف معیار', 'std', 'sd', 's']);
    const nSamples = extractLabeledNumber(nq, ['تعداد نمونه', 'نمونه', 'n']) ?? 30;
    if (fc !== null && fc >= 15 && fc <= 80 && s !== null && s >= 0 && s <= 15) {
      const res = evalAci214Target(fc, s, Math.round(nSamples));
      return {
        headlineFa: `مقاومت میانگین الزامی بتن (ACI 318 / 214): f′cr = ${res.requiredFcr.toFixed(2)} MPa`,
        headlineEn: `ACI 318 / 214 Required Target Strength: f′cr = ${res.requiredFcr.toFixed(2)} MPa`,
        answerFa: res.usesFixedTableMargin
          ? `چون تعداد نمونه‌ها (${res.sampleCount}) کمتر از ۱۵ است، طبق جدول ACI 318 نمی‌توان از انحراف معیار استفاده کرد و حاشیه ثابت جدول اعمال می‌شود: $f'_{cr} = ${res.requiredFcr.toFixed(2)}\\text{ MPa}$.`
          : `برای $f'_c = ${fc}\\text{ MPa}$ و $s = ${s}\\text{ MPa}$ با $n = ${res.sampleCount}$ نمونه (ضریب اصلاح حجم نمونه ${res.sampleSizeFactor.toFixed(3)}، $s_s = ${res.modifiedStdDev.toFixed(2)}\\text{ MPa}$)، مقاومت میانگین الزامی برابر $${res.requiredFcr.toFixed(2)}\\text{ MPa}$$ است.`,
        answerEn: res.usesFixedTableMargin
          ? `With n=${res.sampleCount} (< 15 records), ACI 318 Table 5.3.2.2 fixed margin governs: $f'_{cr} = ${res.requiredFcr.toFixed(2)}\\text{ MPa}$.`
          : `For $f'_c=${fc}\\text{ MPa}$, $s=${s}\\text{ MPa}$, $n=${res.sampleCount}$ (factor ${res.sampleSizeFactor.toFixed(3)}, $s_s=${res.modifiedStdDev.toFixed(2)}$): $f'_{cr} = ${res.requiredFcr.toFixed(2)}\\text{ MPa}$.`,
        bulletPointsFa: [
          fc <= 35
            ? `رژیم $f'_c \\le 35\\text{ MPa}$: $\\max(f'_c + 1.34 s_s,\\; f'_c + 2.33 s_s - 3.5) = \\max(${res.fcr1.toFixed(2)},\\; ${res.fcr2.toFixed(2)})$.`
            : `رژیم بتن پرمقاومت $f'_c > 35\\text{ MPa}$: $\\max(f'_c + 1.34 s_s,\\; 0.90 f'_c + 2.33 s_s) = \\max(${res.fcr1.toFixed(2)},\\; ${res.fcr2.toFixed(2)})$.`,
          `کف مجاز هر نمونه منفرد (ACI 318): ${fc <= 35 ? `${(fc - 3.5).toFixed(1)} MPa (f′c − 3.5)` : `${(0.9 * fc).toFixed(1)} MPa (0.90 f′c)`} و میانگین هر ۳ نمونه متوالی باید $\\ge ${fc}\\text{ MPa}$ باشد.`,
        ],
        bulletPointsEn: [
          fc <= 35
            ? `Normal strength ($f'_c \\le 35$): $\\max(${res.fcr1.toFixed(2)},\\; ${res.fcr2.toFixed(2)}) = ${res.requiredFcr.toFixed(2)}\\text{ MPa}$.`
            : `High strength ($f'_c > 35$): $\\max(f'_c + 1.34 s_s,\\; 0.90 f'_c + 2.33 s_s) = ${res.requiredFcr.toFixed(2)}\\text{ MPa}$.`,
          `Individual specimen floor: ${fc <= 35 ? (fc - 3.5).toFixed(1) : (0.9 * fc).toFixed(1)} MPa; every 3-consecutive running average must be $\\ge ${fc}\\text{ MPa}$.`,
        ],
        calculation: {
          solverType: 'aci214',
          formulaLatex: res.usesFixedTableMargin
            ? `n < 15 \\;\\Rightarrow\\; f'_{cr} = ${res.requiredFcr.toFixed(2)}\\,\\text{MPa}`
            : `f'_{cr} = \\max(${res.fcr1.toFixed(2)},\\; ${res.fcr2.toFixed(2)}) = ${res.requiredFcr.toFixed(2)}\\,\\text{MPa}`,
          metrics: [
            { labelFa: 'تعداد نمونه (n)', labelEn: 'Sample Size (n)', value: `${res.sampleCount}`, status: res.usesFixedTableMargin ? 'warn' : 'ok' },
            { labelFa: 'ضریب حجم نمونه', labelEn: 'ACI Factor', value: res.usesFixedTableMargin ? 'جدول ثابت' : res.sampleSizeFactor.toFixed(3), status: 'neutral' },
            { labelFa: 's اصلاح‌شده', labelEn: 'Adjusted s', value: `${res.modifiedStdDev.toFixed(2)} MPa`, status: 'neutral' },
            { labelFa: 'مقاومت هدف f′cr', labelEn: 'Required f′cr', value: `${res.requiredFcr.toFixed(2)} MPa`, status: 'ok' },
          ],
        },
        trapAlertFa:
          'دام کنترل کیفیت کارگاه: برای بتن‌های بالای ۳۵ مگاپاسکال رابطه دوم به 0.90f′c + 2.33s تغییر می‌کند و برای کمتر از ۱۵ نمونه استفاده از انحراف معیار مجاز نیست.',
        trapAlertEn:
          'Site QC Trap: Above 35 MPa the second equation switches to 0.90f′c + 2.33s, and fewer than 15 records require fixed ACI 318 table margins.',
        recommendedCalculatorMode: 'safety_qc',
        preferLessonIds: ['f10_qc', 'f10_execution_methods'],
        preferWorkshopIds: ['ws_09_site'],
        followUpFa: [
          'شرایط پذیرش بتن در آزمایش ۲۸ روزه طبق ACI 318 چیست؟',
          'نشریه ۵۵ تجدیدنظر سوم چه نقاط توقفی (Hold Points) برای بتن‌ریزی دارد؟',
        ],
        followUpEn: [
          'What are the two ACI 318 concrete acceptance criteria?',
          'What Hold Points does Pub. 55 Rev. 3 mandate before pouring?',
        ],
      };
    }
  }

  // 6) BCM / LCM / CCM Earthwork volume conversion (e.g. "خاک‌برداری 300 متر مکعب درجا با تورم 25 درصد")
  if (
    (nq.includes('خاک‌برداری') || nq.includes('خاک‌ریزی') || nq.includes('bcm') || nq.includes('lcm') || nq.includes('تورم')) &&
    /\d/.test(nq)
  ) {
    const bcm =
      extractLabeledNumber(nq, ['خاک‌برداری', 'درجا', 'حجم', 'bcm']) ??
      parseNumMatch(nq.match(/([0-9]+(?:\.[0-9]+)?)\s*(?:متر\s*مکعب|m3|bcm)/)?.[1]);
    if (bcm !== null && bcm > 0) {
      const swellPct = extractLabeledNumber(nq, ['تورم', 'پوک', 'swell']) ?? 25;
      const shrinkPct = extractLabeledNumber(nq, ['انقباض', 'کوبیدگی', 'shrink']) ?? 12;
      const lcm = bcm * (1 + swellPct / 100);
      const ccm = bcm * (1 - shrinkPct / 100);
      const truckTrips12 = Math.ceil(lcm / 12);
      return {
        headlineFa: `تبدیل حجم عملیات خاکی: ${bcm} BCM → ${lcm.toFixed(1)} LCM و ${ccm.toFixed(1)} CCM`,
        headlineEn: `Earthwork Volume Conversion: ${bcm} BCM → ${lcm.toFixed(1)} LCM / ${ccm.toFixed(1)} CCM`,
        answerFa: `برای ${bcm} مترمکعب خاک درجا (BCM) با ضریب تورم ${swellPct}% و انقباض ${shrinkPct}%، حجم سست جهت حمل (LCM) برابر ${lcm.toFixed(1)} مترمکعب (حدود ${truckTrips12} سرویس کامیون ۱۲مترمکعبی) و حجم کوبیده‌شده (CCM) برابر ${ccm.toFixed(1)} مترمکعب است.`,
        answerEn: `For ${bcm} BCM with ${swellPct}% swell and ${shrinkPct}% shrinkage: Loose volume for haulage is ${lcm.toFixed(1)} LCM (~${truckTrips12} × 12 m³ truck loads) and compacted fill volume is ${ccm.toFixed(1)} CCM.`,
        bulletPointsFa: [
          `مبنای صورت‌وضعیت فهرست‌بها (فصل ۰۳ ابنیه — خاک‌برداری ماشینی): حجم هندسی درجا ($BCM = ${bcm}\\text{ m}^3$)، نه حجم کامیون!`,
          `مبنای برآورد ناوگان حمل و کمپرسی: حجم سست ($LCM = ${lcm.toFixed(1)}\\text{ m}^3$).`,
        ],
        bulletPointsEn: [
          `Contract payment basis (Building Ch. 03): In-situ geometric Bank volume ($BCM = ${bcm}\\text{ m}^3$).`,
          `Haul fleet sizing basis: Swelled Loose volume ($LCM = ${lcm.toFixed(1)}\\text{ m}^3$).`,
        ],
        calculation: {
          solverType: 'earthwork',
          formulaLatex: `LCM = ${bcm} \\times (1 + ${swellPct / 100}) = ${lcm.toFixed(1)}, \\quad CCM = ${bcm} \\times (1 - ${shrinkPct / 100}) = ${ccm.toFixed(1)}`,
          metrics: [
            { labelFa: 'درجا (BCM · فهرست‌بها)', labelEn: 'Bank (BCM)', value: `${bcm.toFixed(1)} m³`, status: 'neutral' },
            { labelFa: 'سست (LCM · حمل)', labelEn: 'Loose (LCM)', value: `${lcm.toFixed(1)} m³`, status: 'ok' },
            { labelFa: 'کوبیده (CCM · خاکریز)', labelEn: 'Compacted (CCM)', value: `${ccm.toFixed(1)} m³`, status: 'neutral' },
            { labelFa: 'سرویس کامیون ۱۲m³', labelEn: '12m³ Truck Loads', value: `${truckTrips12}`, status: 'warn' },
          ],
        },
        trapAlertFa: 'دام متره: صورت‌وضعیت کردن خاک‌برداری بر اساس تعداد سرویس کامیون (LCM) به جای پروفیل برداشت نقشه‌برداری (BCM) باعث خطای ۲۵ تا ۳۵ درصدی اضافه پرداخت می‌شود.',
        trapAlertEn: 'QTO Trap: Paying excavation by truck-count (LCM) instead of surveyed bank cross-sections (BCM) overbills by 25–35%.',
        recommendedCalculatorMode: 'takeoff_concrete',
        preferLessonIds: ['f10_takeoff', 'f10_pricelist_1404'],
        preferWorkshopIds: ['ws_01_qto'],
        followUpFa: [
          'فصل ۰۲ و ۰۳ فهرست‌بهای ابنیه چه فرقی با هم دارند؟',
          'تطبیق ناوگان بیل مکانیکی و کامیون (Fleet Balance) چطور محاسبه می‌شود؟',
        ],
        followUpEn: [
          'What distinguishes Building Ch. 02 vs Ch. 03 earthwork?',
          'How do I match excavator and haul truck fleet productivity?',
        ],
      };
    }
  }

  // 7) Clause 29 Four-Bound inline calculation (e.g. "ماده 29 پیمان 1000 افزایش 200 کاهش 100 کار جدید 120")
  if (nq.includes('ماده 29') || nq.includes('clause 29') || nq.includes('تغییر مقادیر')) {
    const c0 = extractLabeledNumber(nq, ['پیمان', 'اولیه', 'مبلغ', 'c0', 'contract']);
    const add = extractLabeledNumber(nq, ['افزایش', 'اضافه', 'add']) ?? 0;
    const red = extractLabeledNumber(nq, ['کاهش', 'کسر', 'reduce', 'red']) ?? 0;
    const starred = extractLabeledNumber(nq, ['ستاره دار', 'کار جدید', 'جدید', 'new', 'starred']) ?? 0;
    if (c0 !== null && c0 > 0 && (add > 0 || red > 0 || starred > 0)) {
      const c29: Clause29Result = solveClause29Compliance({
        initialContractC0: c0,
        qtyAdditions: add,
        qtyReductions: red,
        newWorksStarred: starred,
      });
      return {
        headlineFa: c29.overallCompliant
          ? 'کنترل ۴حدی ماده ۲۹ نشریه ۴۳۱۱: پیمان در محدوده مجاز است'
          : 'هشدار تخطی از حدود چهارگانه ماده ۲۹ نشریه ۴۳۱۱!',
        headlineEn: c29.overallCompliant
          ? 'Pub. 4311 Clause 29 Four-Bound Check: Compliant'
          : 'Alert: Pub. 4311 Clause 29 Legal Bound Exceeded!',
        answerFa: `بر اساس مبلغ اولیه ${c0}، افزایش مقادیر ${c29.addPct.toFixed(1)}%، کاهش مقادیر ${c29.redPct.toFixed(1)}%، کارهای جدید ستاره‌دار ${c29.newPct.toFixed(1)}% و جمع تجمیعی افزایش + کار جدید برابر ${c29.combinedAddAndNewPct.toFixed(1)}% است. مبلغ جدید پیمان: ${c29.revisedContractPrice.toFixed(1)}.`,
        answerEn: `Against initial contract ${c0}: Additions ${c29.addPct.toFixed(1)}%, Reductions ${c29.redPct.toFixed(1)}%, Starred/New ${c29.newPct.toFixed(1)}%, and Combined (+ΔC + New) ${c29.combinedAddAndNewPct.toFixed(1)}%. Revised price: ${c29.revisedContractPrice.toFixed(1)}.`,
        bulletPointsFa: [
          `بند الف (افزایش مقادیر ≤ ۲۵٪): ${c29.addPct.toFixed(1)}% — ${c29.withinAdd25 ? 'مجاز' : 'تخطی!'}`,
          `بند ب (کاهش مقادیر ≤ ۲۵٪ مستقل): ${c29.redPct.toFixed(1)}% — ${c29.withinRed25 ? 'مجاز' : 'تخطی!'}`,
          `بند ج (کارهای جدید ستاره‌دار ≤ ۱۰٪): ${c29.newPct.toFixed(1)}% — ${c29.withinNew10 ? 'مجاز' : 'تخطی!'}`,
          `سقف ترکیبی (افزایش + کار جدید ≤ ۲۵٪): ${c29.combinedAddAndNewPct.toFixed(1)}% — ${c29.withinCombined25 ? 'مجاز' : 'تخطی!'}`,
        ],
        bulletPointsEn: [
          `Clause 29-a (Additions ≤ 25%): ${c29.addPct.toFixed(1)}% — ${c29.withinAdd25 ? 'Pass' : 'Exceeds cap!'}`,
          `Clause 29-b (Independent Reductions ≤ 25%): ${c29.redPct.toFixed(1)}% — ${c29.withinRed25 ? 'Pass' : 'Exceeds cap!'}`,
          `Clause 29-c (Starred/New ≤ 10%): ${c29.newPct.toFixed(1)}% — ${c29.withinNew10 ? 'Pass' : 'Exceeds cap!'}`,
          `Combined Cap (+ΔC + New ≤ 25%): ${c29.combinedAddAndNewPct.toFixed(1)}% — ${c29.withinCombined25 ? 'Pass' : 'Exceeds cap!'}`,
        ],
        calculation: {
          solverType: 'clause29',
          formulaLatex: `\\Delta C_{\\text{comb}} = \\dfrac{${add} + ${starred}}{${c0}} = ${c29.combinedAddAndNewPct.toFixed(1)}\\% \\le 25\\%, \\quad \\Delta C_{\\text{new}} = ${c29.newPct.toFixed(1)}\\% \\le 10\\%`,
          metrics: [
            { labelFa: 'افزایش (≤25%)', labelEn: 'Add (≤25%)', value: `${c29.addPct.toFixed(1)}%`, status: c29.withinAdd25 ? 'ok' : 'fail' },
            { labelFa: 'کاهش (≤25%)', labelEn: 'Red (≤25%)', value: `${c29.redPct.toFixed(1)}%`, status: c29.withinRed25 ? 'ok' : 'fail' },
            { labelFa: 'کار جدید (≤10%)', labelEn: 'New (≤10%)', value: `${c29.newPct.toFixed(1)}%`, status: c29.withinNew10 ? 'ok' : 'fail' },
            { labelFa: 'ترکیبی (≤25%)', labelEn: 'Combined (≤25%)', value: `${c29.combinedAddAndNewPct.toFixed(1)}%`, status: c29.withinCombined25 ? 'ok' : 'fail' },
          ],
        },
        trapAlertFa:
          'دام حقوقی ماده ۲۹: نمی‌توان کاهش مقادیر (مثلاً -۲۰٪) را با افزایش مقادیر (+۴۰٪) ته‌اتر کرد تا خالص زیر ۲۵٪ شود؛ هر چهار حد باید به‌طور مستقل کنترل شوند.',
        trapAlertEn:
          'Legal Trap: Reductions cannot offset additions to mask an excess over +25%; all four bounds must pass independently.',
        recommendedCalculatorMode: 'earned_value',
        preferLessonIds: ['f10_contracts_4311', 'f10_billing_ipc'],
        preferWorkshopIds: ['ws_05_billing'],
        preferSourceIds: ['src_ir_4311_epc'],
        followUpFa: [
          'نحوه تصویب قیمت جدید (ردیف ستاره‌دار) در ماده ۲۹-ج چگونه است؟',
          'فرق ماده ۲۹ (تغییر مقادیر) و ماده ۳۰ (تمدید مدت) در نشریه ۴۳۱۱ چیست؟',
        ],
        followUpEn: [
          'How are Clause 29-c new unit rates approved?',
          'How does Clause 29 differ from Clause 30 EOT?',
        ],
      };
    }
  }

  return null;
}

// ============================================================================
// Precision Version-Locked Regulatory Guardrails (Zero False Triggers!)
// ============================================================================

interface GuardrailRule {
  id: string;
  test: (nq: string) => boolean;
  headlineFa: string;
  headlineEn: string;
  answerFa: string;
  answerEn: string;
  bulletPointsFa: string[];
  bulletPointsEn: string[];
  trapAlertFa: string;
  trapAlertEn: string;
  followUpFa: string[];
  followUpEn: string[];
  recommendedCalculatorMode?: ConstructionModeId;
  preferSourceIds?: string[];
  preferLessonIds?: string[];
  preferWorkshopIds?: string[];
}

const VERIFIED_GUARDRAILS: GuardrailRule[] = [
  {
    id: 'gr_clause29_starred',
    test: (nq) =>
      nq.includes('کار جدید') ||
      nq.includes('ستاره دار') ||
      nq.includes('ماده 29') ||
      nq.includes('تغییر مقادیر') ||
      nq.includes('clause 29') ||
      nq.includes('starred item'),
    headlineFa: 'ضوابط اقلام ستاره‌دار (کار جدید) و حدود چهارگانه ماده ۲۹ نشریه ۴۳۱۱',
    headlineEn: 'Starred (New) Items & Four-Bound Variation Rules under Pub. 4311 Clause 29',
    answerFa:
      'در پیمان‌های فهرست‌بهایی تابع نشریه ۴۳۱۱، هر قلم کاری که در فهرست‌بهای منضم به پیمان ردیف نداشته باشد به عنوان «کار جدید / ستاره‌دار» طبق بند ج ماده ۲۹ قیمت‌گذاری می‌شود. برای انطباق قانونی پیمان، هر چهار سقف باید به‌صورت مستقل رعایت شوند: افزایش مقادیر حداکثر ۲۵٪، کاهش مقادیر حداکثر ۲۵٪، جمع کارهای جدید حداکثر ۱۰٪ و جمع «افزایش مقادیر + کارهای جدید» حداکثر ۲۵٪ مبلغ اولیه پیمان.',
    answerEn:
      'Under Iranian Pub. 4311 Clause 29, works without a BoQ item are priced as Starred/New items (Clause 29-c) via traceable unit-rate analysis. Four bounds must pass independently: Additions ≤ 25%, Reductions ≤ 25%, New/Starred ≤ 10%, and Combined (Additions + New) ≤ 25% of initial contract price.',
    bulletPointsFa: [
      'بند الف (افزایش مقادیر ≤ ۲۵٪) و بند ب (کاهش مقادیر ≤ ۲۵٪) به‌طور مستقل کنترل می‌شوند و قابل ته‌اتر با هم نیستند.',
      'بند ج (کارهای جدید ستاره‌دار ≤ ۱۰٪): نرخ جدید بر مبنای تجزیه‌بهای عادلانه (جداول ۱ تا ۶ بخشنامه ۹۶/۱۲۳۲۵۷۹)، نرخ روز و هم‌سطح‌سازی با ضریب پیمان و شاخص مبنا تنظیم و به تصویب کارفرما می‌رسد.',
      'می‌توانید همین‌جا بنویسید: «ماده ۲۹ پیمان ۱۰۰۰ افزایش ۲۰۰ کاهش ۱۰۰ کار جدید ۱۲۰» تا هر چهار حد را زنده محاسبه کنم.',
    ],
    bulletPointsEn: [
      'Additions (≤ 25%) and Reductions (≤ 25%) are audited independently—never netted against each other.',
      'Starred items (≤ 10%) require transparent Tables 1–6 unit-rate analysis aligned to contract base period & employer sign-off.',
      'Try asking: "Clause 29 contract 1000 add 200 red 100 starred 120" for instant 4-bound verification.',
    ],
    trapAlertFa:
      'دام رایج دفتر فنی: اجرای کار ستاره‌دار قبل از اخذ دستورکار کتبی و صورت‌جلسه نرخ جدید مصوب کارفرما، یا نادیده گرفتن سقف ترکیبی ۲۵٪ (افزایش + کار جدید).',
    trapAlertEn:
      'Common Trap: Executing starred works without written instruction/rate sign-off, or exceeding the 25% combined (+ΔC + New) ceiling.',
    followUpFa: [
      'ماده ۲۹ پیمان ۱۰۰۰ افزایش ۲۰۰ کاهش ۱۰۰ کار جدید ۱۲۰',
      'سقف مجاز تخفیف ضریب بالاسری در بخشنامه ۹۶/۱۲۳۲۵۷۹ چقدر است؟',
    ],
    followUpEn: [
      'Clause 29 contract 1000 add 200 red 100 starred 120',
      'What is the overhead discount cap under Circular 96/1232579?',
    ],
    recommendedCalculatorMode: 'earned_value',
    preferSourceIds: ['src_ir_4311_epc', 'src_ir_unit_rate_96'],
    preferLessonIds: ['f10_contracts_4311', 'f10_billing_ipc'],
    preferWorkshopIds: ['ws_05_billing', 'ws_03_unit_rate'],
  },
  {
    id: 'gr_1405_pricelist',
    test: (nq) =>
      nq.includes('1405') ||
      ((nq.includes('فهرست') || nq.includes('ابنیه') || nq.includes('price list')) &&
        (nq.includes('نسخه') || nq.includes('مبنا') || nq.includes('ابلاغ') || nq.includes('1404')) &&
        !nq.includes('کار جدید') &&
        !nq.includes('ستاره دار')),
    headlineFa: 'مرزبندی دقیق فهرست‌بهای ۱۴۰۴ در برابر ادعای نسخه ۱۴۰۵',
    headlineEn: 'Strict Version Lock: Verified 1404 Price Lists vs. Delayed 1405 Edition',
    answerFa:
      'بر اساس اسناد رسمی راستی‌آزمایی‌شده در دانشکده، آخرین نسخه کامل و ابلاغی فهارس بهای واحد پایه ایران نسخه سال ۱۴۰۴ (ابلاغ ۱۴۰۳/۱۲/۲۹، ابنیه شماره ۱۴۰۳/۷۴۲۹۴۸ و ۷ رشته همراه) است. ابلاغ کامل فهارس ۱۴۰۵ با تأخیر همراه بوده و دستیار آفلاین هیچ شماره بخشنامه یا بهای واحد فرضی به نام «فهرست ۱۴۰۵» جعل نمی‌کند.',
    answerEn:
      'Within the verified offline registry, the latest complete authoritative base unit price lists are the 1404 SH editions (issued 1403/12/29; Building 1403/742948 plus 7 sibling trades). Because full 1405 issuance experienced approval delay, this assistant never invents unverified 1405 circular numbers or unit rates.',
    bulletPointsFa: [
      'کدهای معتبر فعلی ۱۴۰۴: ابنیه ۱۴۰۳/۷۴۲۹۴۸، راه ۷۴۴۴۶۱، مکانیک ۷۴۳۵۹۳، برق ۷۴۳۷۱۶، خطوط آب ۷۴۴۰۷۰، توزیع ۷۴۳۲۴۴، فاضلاب ۷۴۴۱۵۰، آبیاری ۷۴۳۱۶۹.',
      'چیدمان فصل‌های کلیدی ابنیه ۱۴۰۴: فصل ۰۱ تخریب، فصل ۰۲ خاک‌برداری دستی، فصل ۰۳ خاک‌برداری ماشینی، فصل ۰۵/۰۶ قالب‌بندی چوبی و فلزی، فصل ۰۷ آرماتوربندی (تفکیک ≤۱۰ و ≥۱۲mm)، فصل ۰۸ بتن درجا و پیوست تجهیز کارگاه.',
      'برای استعلام آخرین ابلاغ‌های بعدی پس از تاریخ بازبینی، صرفاً به درگاه رسمی nezamfanni.ir مراجعه شود.',
    ],
    bulletPointsEn: [
      'Verified 1404 circulars: Building 1403/742948, Highway 744461, Mechanical 743593, Electrical 743716, Water/Sewer/Irrigation 744070–743169.',
      'Key Building 1404 chapters: Ch. 02 Manual Earthwork, Ch. 03 Machine Earthwork, Ch. 05/06 Formwork, Ch. 07 Rebar (≤10 vs ≥12 mm), Ch. 08 Concrete & Mobilization Appendix.',
      'Confirm any subsequent PBO updates directly on nezamfanni.ir.',
    ],
    trapAlertFa:
      'دام رایج: استفاده از نرخ‌های حافظه شخصی یا سایت‌های غیررسمی به نام فهرست ۱۴۰۵ بدون قید شماره ابلاغ معتبر در صورت‌وضعیت و برآورد.',
    trapAlertEn:
      'Common Trap: Applying informal rates labeled "1405" without a verified PBO circular reference.',
    followUpFa: [
      'سقف مجاز تخفیف ضریب بالاسری در بخشنامه ۹۶/۱۲۳۲۵۷۹ چقدر است؟',
      'کار جدید در فهرست بها چیست؟',
    ],
    followUpEn: [
      'What is the overhead discount cap under Circular 96/1232579?',
      'How are starred items regulated under Clause 29?',
    ],
    recommendedCalculatorMode: 'takeoff_concrete',
    preferSourceIds: ['src_ir_fh_abnieh_1404'],
    preferLessonIds: ['f10_pricelist_1404', 'f10_pricelist_core'],
    preferWorkshopIds: ['ws_02_estimate'],
  },
  {
    id: 'gr_escalation_101',
    test: (nq) =>
      nq.includes('تعدیل') ||
      nq.includes('173073') ||
      nq.includes('101/173073') ||
      nq.includes('escalation'),
    headlineFa: 'اصول تعدیل آحاد بها (سند پایه ۱۰۱/۱۷۳۰۷۳)، تعدیل منفی و شفافیت الحاقیه‌ها',
    headlineEn: 'Contract Price Escalation (101/173073), Full 1.00 Deflation & Addendum Transparency',
    answerFa:
      'تعدیل آحاد بهای پیمان‌های فهرست‌بهایی بر پایه دستورالعمل ۱۰۱/۱۷۳۰۷۳ (مورخ ۱۳۸۲/۰۹/۱۵) و شاخص‌های فصلی ابلاغی سازمان برنامه و بودجه محاسبه می‌شود. در تعدیل مثبت معمولاً ضریب کاهنده (مثلاً ۰٫۹۵) اعمال می‌شود، اما در تعدیل منفی (کاهش شاخص نسبت به مبنا) ضریب کاهنده حذف و ضریب کامل ۱٫۰۰ اعمال می‌گردد. درباره الحاقیه‌های بعدی سال ۱۴۰۵ بدون متن رسمی هیچ شماره بخشنامه‌ای جعل نمی‌شود.',
    answerEn:
      'Price escalation builds on base Instruction 101/173073 (1382/09/15 SH) and quarterly PBO indices. Positive escalation applies the policy reduction factor (e.g., 0.95), whereas negative escalation (deflation, I < I₀) enforces full 1.00 with zero reduction. Unverified post-1404 addendum codes are never fabricated.',
    bulletPointsFa: [
      'تنها کارکردهای فهرست‌بهایی مشمول (به استثنای مصالح پای‌کار، پیش‌پرداخت و پیوست تجهیز مقطوع غیرمشمول) وارد فرمول شاخص دوره کارکرد بر شاخص دوره مبنا می‌شوند.',
      'تعدیل منفی ($I < I_0$): ضریب کاهنده ۰٫۹۵ اعمال نمی‌شود و کسورات کامل با ضریب ۱٫۰۰ محاسبه می‌گردد.',
      'تأخیر غیرمجاز پیمانکار شاخص دوره کارکرد را در سقف شاخص دوره مجاز اتمام پیمان قفل می‌کند.',
    ],
    bulletPointsEn: [
      'Isolate escalation-eligible BoQ work strictly from excluded items (materials-on-site, advances, excluded mobilization lump sums).',
      'Negative escalation ($I < I_0$) enforces full 1.00 factor without 0.95 relief.',
      'Unexcused contractor delays cap recoverable indices at the authorized completion quarter.',
    ],
    trapAlertFa:
      'دام رایج: اعمال ضریب ۰٫۹۵ روی تعدیل منفی، مشمول کردن مصالح پای‌کار یا اشتباه گرفتن «تعدیل» با «مابه‌التفاوت مصالح».',
    trapAlertEn:
      'Common Trap: Applying 0.95 to negative deflation, escalating materials-on-site, or confusing escalation with material price-differential claims.',
    followUpFa: [
      'تعدیل کارکرد 500 با شاخص 168 و مبنا 140 چقدر می‌شود؟',
      'تعدیل منفی کارکرد 1000 با شاخص 90 و مبنا 100 چقدر می‌شود؟',
    ],
    followUpEn: [
      'Escalation amount 500 work 168 base 140',
      'Negative escalation amount 1000 work 90 base 100',
    ],
    recommendedCalculatorMode: 'earned_value',
    preferSourceIds: ['src_ir_adjustment_101'],
    preferLessonIds: ['f10_escalation_core', 'f10_escalation_worksheet'],
    preferWorkshopIds: ['ws_04_escalation'],
  },
  {
    id: 'gr_overhead_96',
    test: (nq) =>
      nq.includes('بالاسری') ||
      nq.includes('تجزیه بها') ||
      nq.includes('1232579') ||
      nq.includes('96/1232579') ||
      nq.includes('سقف تخفیف') ||
      nq.includes('1.30') ||
      nq.includes('1.17'),
    headlineFa: 'ساختار تجزیه‌بها و سقف تخفیف ۱۰٪ بالاسری (بخشنامه ۹۶/۱۲۳۲۵۷۹)',
    headlineEn: 'Unit-Rate Breakdown & 10% Overhead Discount Cap (Circular 96/1232579)',
    answerFa:
      'مطابق بخشنامه ۹۶/۱۲۳۲۵۷۹ (مورخ ۱۳۹۶/۰۳/۳۱) و پیوست ۳ آن، آنالیز نرخ واحد در ۶ جدول استاندارد (نیروی انسانی، ماشین‌آلات، مصالح، حمل، خلاصه هزینه مستقیم و جمع کل با بالاسری) تنظیم می‌شود. ضریب بالاسری برای کارهای عمرانی دارای مناقصه ۱.۳۰ و برای پیمان‌های غیرعمرانی / ترک تشریفات معادل ۱.۴۱ است و حداکثر تخفیف مجاز بر بالاسری ۱۰٪ (کف ضریب ۱.۱۷ برای کارهای مناقصه‌ای) می‌باشد.',
    answerEn:
      'Under Circular 96/1232579 (Tables 1–6), unit-rate pricing decomposes Labor, Equipment, Material, Haul, Direct Summary, and Total with Overhead. Standard overhead coefficients are 1.30 (competitive civil tenders) and 1.41 (non-civil/direct), with a strict 10% maximum overhead discount cap (1.17 floor for 1.30).',
    bulletPointsFa: [
      'کف مجاز ضریب بالاسری کارهای عمرانی مناقصه‌ای: $1.30 \\times (1 - 0.10) = 1.17$.',
      'کف مجاز ضریب بالاسری کارهای ۱.۴۱: $1.41 \\times (1 - 0.10) = 1.269$.',
      'اقلام ستاره‌دار (غیرفهرست‌بهایی) علاوه بر جداول ۱ تا ۶ نیازمند توجیه فنی–اقتصادی و تصویب کارفرما پیش از اجرا هستند.',
    ],
    bulletPointsEn: [
      'Competitive civil tender overhead floor: $1.30 \\times 0.90 = 1.17$.',
      'Non-civil / 1.41 overhead floor: $1.41 \\times 0.90 = 1.269$.',
      'Starred (non-schedule) items require traceable Tables 1–6 analysis + employer technical sign-off.',
    ],
    trapAlertFa:
      'دام رایج: ارائه تخفیف بالاسری پایین‌تر از کف ۱.۱۷ در پاکت مناقصه که می‌تواند به رد یا غیرقابل‌قبول شدن آنالیز قیمت منجر شود.',
    trapAlertEn:
      'Common Trap: Bidding an overhead factor below 1.17 violates Circular 96/1232579 tender compliance rules.',
    followUpFa: [
      'ضریب بالاسری ۱.۱۵ مجاز است؟',
      'ضریب بالاسری ۱.۲۸ برای کار غیرعمرانی ۱.۴۱ مجاز است؟',
    ],
    followUpEn: [
      'Is overhead 1.15 compliant for civil tender?',
      'Is overhead 1.28 compliant for non-civil 1.41?',
    ],
    recommendedCalculatorMode: 'equipment_prod',
    preferSourceIds: ['src_ir_unit_rate_96'],
    preferLessonIds: ['f10_unit_rate', 'f10_overhead_risk'],
    preferWorkshopIds: ['ws_03_unit_rate', 'ws_07_tender'],
  },
  {
    id: 'gr_pub55_code12',
    test: (nq) =>
      nq.includes('نشریه 55') ||
      nq.includes('569450') ||
      nq.includes('مبحث 12') ||
      nq.includes('1383') ||
      nq.includes('1392') ||
      nq.includes('ویرایش پنجم') ||
      nq.includes('تجدیدنظر سوم'),
    headlineFa: 'نسخه‌های جایگزین فعال: نشریه ۵۵ تجدیدنظر سوم و مبحث ۱۲ ویرایش پنجم',
    headlineEn: 'Active Superseded Check: Pub. 55 Rev. 3 (1403) & Code 12 Rev. 5 (1403)',
    answerFa:
      'هر دو سند کلیدی اجرا و ایمنی در سال ۱۴۰۳ بروزرسانی شده‌اند: مشخصات فنی عمومی کارهای ساختمانی اکنون تابع «نشریه ۵۵ تجدیدنظر سوم» (بخشنامه ۱۴۰۳/۵۶۹۴۵۰، اجرای لازم از ۱۴۰۴/۰۴/۰۱) است و نسخه قدیمی ۱۳۸۳ برای کارهای جدید منسوخ شده؛ همچنین ایمنی کارگاه تابع «مبحث دوازدهم مقررات ملی ساختمان ویرایش پنجم» (مصوب آذر ۱۴۰۳) جایگزین ویرایش ۱۳۹۲ است.',
    answerEn:
      'Both core technical/safety standards were updated in 1403 SH: General Building Specifications follow Publication 55 Rev. 3 (Circular 1403/569450, superseding 1383 Rev. 2), and Construction Safety follows National Building Code 12 Rev. 5 (Dec 2024 / Azar 1403, superseding 1392).',
    bulletPointsFa: [
      'نشریه ۵۵ ویرایش ۳ شامل ۱۰ جلد تخصصی (از عملیات خاکی و بتن تا معماری، تاسیسات و مستندسازی چون‌ساخت) است.',
      'مبحث ۱۲ ویرایش ۵ الزامات به‌روز حفاظت لبه‌ها، گودبرداری، داربست، برق کارگاهی، حریق و ماشین‌آلات را تعیین می‌کند.',
      'پایش ایمنی با شاخص‌های جهانی OSHA (TRIR و LTIFR بر مبنای ۲۰۰٬۰۰۰ و ۱٬۰۰۰٬۰۰۰ نفر-ساعت) در کارگاه ۹ تمرین می‌شود.',
    ],
    bulletPointsEn: [
      'Pub. 55 Rev. 3 comprises 10 updated volumes including field QC hold points & as-built handover rules.',
      'Code 12 Rev. 5 tightens excavation setbacks, edge guardrails, scaffolding, temporary power & crane zones.',
      'Pair regulatory compliance with OSHA TRIR (200k-hr base) & LTIFR (1M-hr base) in Workshop 9.',
    ],
    trapAlertFa:
      'دام رایج: استناد به شماره بندهای نسخه ۱۳۸۳ نشریه ۵۵ یا ویرایش ۱۳۹۲ مبحث ۱۲ در صورت‌جلسات نظارت و نقشه‌های جدید ۱۴۰۴ به بعد.',
    trapAlertEn:
      'Common Trap: Citing superseded 1383 (Pub. 55) or 1392 (Code 12) clauses on post-1404 projects.',
    followUpFa: [
      'مقاومت هدف بتن fc=30 و s=3.8 با 20 نمونه چقدر است؟',
      'فشار جانبی قالب بتن طبق ACI 347 چگونه کنترل می‌شود؟',
    ],
    followUpEn: [
      'ACI 214 target strength fc=30 s=3.8 n=20',
      'How is lateral formwork pressure checked under ACI 347?',
    ],
    recommendedCalculatorMode: 'safety_qc',
    preferSourceIds: ['src_ir_pub55_rev3'],
    preferLessonIds: ['f10_execution_methods', 'f10_hse', 'f10_qc'],
    preferWorkshopIds: ['ws_09_site'],
  },
  {
    id: 'gr_contracts_4311_epc_fidic',
    test: (nq) =>
      nq.includes('4311') ||
      nq.includes('5490') ||
      nq.includes('370309') ||
      nq.includes('fidic') ||
      nq.includes('scl') ||
      nq.includes('ماده 30') ||
      nq.includes('ماده 50') ||
      nq.includes('تاخیر') ||
      nq.includes('eot'),
    headlineFa: 'مرزهای ۴۳۱۱ (ماده ۲۹، ۳۰ و ۵۰)، همسان جدید EPC (۱۴۰۳/۳۷۰۳۰۹) و FIDIC/SCL',
    headlineEn: 'Pub. 4311 (Clauses 29/30/50), Updated EPC (1403/370309) & FIDIC/SCL Boundaries',
    answerFa:
      'در قراردادهای سه‌عاملی ایران، نشریه ۴۳۱۱ حاکم است که تغییر مقادیر (ماده ۲۹)، تمدید مدت مجاز (ماده ۳۰) و خسارت تأخیر غیرمجاز پیمانکار (ماده ۵۰) را تنظیم می‌کند. در قراردادهای طرح‌وساخت صنعتی نیز نشریه قدیمی ۵۴۹۰ با همسان جدید EPC (بخشنامه ۱۴۰۳/۳۷۰۳۰۹) جایگزین شده است. در پروژه‌های بین‌المللی FIDIC 2017/2022 رعایت دقیق مهلت اخطار (Time-Bar Clause 20) و پروتکل تاخیرات SCL ویرایش دوم الزامی است.',
    answerEn:
      'For traditional 3-party Iranian public contracts, Pub. 4311 governs variations (Art. 29), EOT (Art. 30), and contractor liquidated damages (Art. 50). For industrial design-build, legacy Pub. 5490 has been replaced by updated EPC Circular 1403/370309. Internationally, FIDIC 2017 Clause 20 time-bars and the SCL Delay Protocol (2nd Ed.) dictate concurrent delay treatment.',
    bulletPointsFa: [
      'گزارش‌های این سامانه جنبه آموزشی–مهندسی دارد و در دعاوی واقعی جایگزین بررسی حقوقی وکیل قراردادها نیست.',
      'در تحلیل هم‌زمانی تأخیر (Concurrent Delay) بر مبنای SCL، تمدید مدت (Time) بدون هزینه اضافه (Money) برای دوره هم‌پوشان اصل رایج است.',
      'تأخیر غیرمجاز پیمانکار علاوه بر محرومیت از تمدید مدت، مشمول جریمه تأخیر ماده ۵۰ و قفل شاخص تعدیل می‌شود.',
    ],
    bulletPointsEn: [
      'Educational claims guidance does not substitute formal legal counsel on live disputes.',
      'Under SCL Protocol, concurrent employer/contractor delay typically supports EOT without prolongation costs.',
      'Unexcused contractor delay triggers Clause 50 liquidated damages and escalation index capping.',
    ],
    trapAlertFa:
      'دام رایج: استناد به نشریه منسوخ ۵۴۹۰ برای قراردادهای جدید EPC یا ارسال لایحه تأخیر بدون مستندات هم‌زمان و جدول Windows Analysis.',
    trapAlertEn:
      'Common Trap: Referencing obsolete Pub. 5490 for new EPC agreements or filing EOT claims without contemporaneous schedule records.',
    followUpFa: [
      'کار جدید و حدود چهارگانه ماده ۲۹ چیست؟',
      'تأخیر هم‌زمان (Concurrent Delay) در پروتکل SCL چه حکمی دارد؟',
    ],
    followUpEn: [
      'Explain Clause 29 four-bound limits for starred items',
      'How does SCL treat concurrent delay?',
    ],
    recommendedCalculatorMode: 'cpm_pert',
    preferSourceIds: ['src_ir_4311_epc'],
    preferLessonIds: ['f10_contracts_4311', 'f10_fidic_claims'],
    preferWorkshopIds: ['ws_08_claims', 'ws_07_tender'],
  },
  {
    id: 'gr_bim_5d',
    test: (nq) =>
      nq.includes('bim') ||
      nq.includes('5d') ||
      nq.includes('4d') ||
      nq.includes('iso 19650') ||
      nq.includes('cde') ||
      nq.includes('ifc') ||
      (nq.includes('آشتی') && (nq.includes('مدل') || nq.includes('متره'))),
    headlineFa: 'هماهنگی BIM (ISO 19650 CDE) و خطاهای متره خودکار 5D',
    headlineEn: 'BIM Coordination (ISO 19650 CDE) & 5D Take-Off Reconciliation Pitfalls',
    answerFa:
      'متره ۵بعدی BIM بدون آشتی با قواعد متره دستی (فهرست‌بها / NRM) خطر خطاهای سیستماتیک دارد: تلاقی هندسی تیر–ستون–دال (دوباره‌شماری حجم بتن)، کسر نشدن بازشوهای کوچک قالب‌بندی، جاافتادن اشیاء کلاس‌های عمومی (IfcBuildingElementProxy) و نبود پرت طول برش و اورلپ در مدل‌های LOD پایین.',
    answerEn:
      'Un-audited 5D BIM exports regularly distort quantities via slab-column-beam geometry overlaps, un-deducted formwork openings, unclassified IfcBuildingElementProxy objects, and omitted rebar lap/waste factors.',
    bulletPointsFa: [
      'در محیط داده مشترک ISO 19650 فایل‌ها تنها پس از چک مختصات مشترک، نام‌گذاری BEP و حذف Proxyهای نامشخص از WIP به Shared و Published می‌روند.',
      'جایگزین‌های کاملاً آزاد و رایگان در برابر ابزارهای تجاری: Blender/Bonsai + IfcOpenShell + ProjectLibre.',
      'کارگاه ۱۰ (ws_10_bim) آشتی واقعی خروجی خام 5D با ریزمتره دستی را با خروجی CSV شبیه‌سازی می‌کند.',
    ],
    bulletPointsEn: [
      'ISO 19650 CDE gates block unaligned coordinates or Proxy leaks from reaching Shared/Published.',
      'Zero-cost FOSS BIM toolchain: Blender/Bonsai + IfcOpenShell + ProjectLibre.',
      'Practice Workshop 10 (ws_10_bim) to quantify and eliminate raw 5D variance.',
    ],
    trapAlertFa:
      'دام رایج: کپی مستقیم عدد خروجی جدول Schedule رویت در برآورد فهرست‌بها بدون کسر فصل مشترک‌ها و اعمال ضوابط مقدمه فصل بتن و قالب‌بندی.',
    trapAlertEn:
      'Common Trap: Pasting raw Revit schedule volumes into a Price List BoQ without deducting member intersections.',
    followUpFa: [
      'وزن میلگرد ۱۶ به طول ۱۲ متر برای ۲۰ شاخه چقدره؟',
      'تفاوت LOD 300 و LOD 400 در BIM چیست؟',
    ],
    followUpEn: [
      'Rebar weight 16mm 12m 20 bars',
      'What is the difference between LOD 300 and LOD 400?',
    ],
    recommendedCalculatorMode: 'takeoff_concrete',
    preferLessonIds: ['f10_bim_4d5d', 'f10_modern', 'f10_takeoff'],
    preferWorkshopIds: ['ws_10_bim', 'ws_01_qto'],
  },
];

// ============================================================================
// Memoized Okapi BM25+ Corpus Index
// ============================================================================

interface CorpusDoc {
  id: string;
  type: AssistantCitationType;
  code: string;
  titleFa: string;
  titleEn: string;
  snippetFa: string;
  snippetEn: string;
  normalizedTitle: string;
  normalizedCode: string;
  normalizedBody: string;
  titleTf: Map<string, number>;
  codeTf: Map<string, number>;
  bodyTf: Map<string, number>;
  bodyLen: number;
  lessonId?: string;
  workshopId?: string;
  calculatorMode?: ConstructionModeId;
  officialUrl?: string;
  trapFa?: string;
  trapEn?: string;
}

interface IndexedCorpus {
  docs: CorpusDoc[];
  df: Map<string, number>;
  avgBodyLen: number;
}

const corpusCache = new WeakMap<Record<string, StandardUniversityLesson>, IndexedCorpus>();

function countTermFreq(tokens: string[]): Map<string, number> {
  const tf = new Map<string, number>();
  for (const t of tokens) {
    tf.set(t, (tf.get(t) ?? 0) + 1);
  }
  return tf;
}

function makeCorpusDoc(params: {
  id: string;
  type: AssistantCitationType;
  code: string;
  titleFa: string;
  titleEn: string;
  snippetFa: string;
  snippetEn: string;
  bodyRaw: string;
  lessonId?: string;
  workshopId?: string;
  calculatorMode?: ConstructionModeId;
  officialUrl?: string;
  trapFa?: string;
  trapEn?: string;
}): CorpusDoc {
  const normalizedTitle = normalizeEngineeringText(`${params.titleFa} ${params.titleEn}`);
  const normalizedCode = normalizeEngineeringText(params.code);
  const normalizedBody = normalizeEngineeringText(params.bodyRaw);
  const titleTokens = tokenizeEngineeringQuery(normalizedTitle);
  const codeTokens = tokenizeEngineeringQuery(normalizedCode);
  const bodyTokens = tokenizeEngineeringQuery(normalizedBody);

  return {
    id: params.id,
    type: params.type,
    code: params.code,
    titleFa: params.titleFa,
    titleEn: params.titleEn,
    snippetFa: params.snippetFa,
    snippetEn: params.snippetEn,
    normalizedTitle,
    normalizedCode,
    normalizedBody,
    titleTf: countTermFreq(titleTokens),
    codeTf: countTermFreq(codeTokens),
    bodyTf: countTermFreq(bodyTokens),
    bodyLen: Math.max(1, bodyTokens.length),
    lessonId: params.lessonId,
    workshopId: params.workshopId,
    calculatorMode: params.calculatorMode,
    officialUrl: params.officialUrl,
    trapFa: params.trapFa,
    trapEn: params.trapEn,
  };
}

function getOrBuildIndexedCorpus(
  lessonsMap: Record<string, StandardUniversityLesson>
): IndexedCorpus {
  const cached = corpusCache.get(lessonsMap);
  if (cached) return cached;

  const docs: CorpusDoc[] = [];

  for (const mod of FAC10_MODULES) {
    const lesson = mod.existingLessonId ? lessonsMap[mod.existingLessonId] : undefined;
    const lessonText = lesson
      ? [
          lesson.titleFa,
          lesson.titleEn,
          lesson.introductionFa,
          lesson.introductionEn,
          lesson.summaryFa,
          lesson.summaryEn,
          ...lesson.conceptualExplanationFa.slice(0, 3),
          ...lesson.definitions.map((d) => `${d.termFa} ${d.termEn} ${d.defFa} ${d.defEn}`),
          ...lesson.formulas.map((f) => `${f.nameFa} ${f.nameEn} ${f.latex}`),
          ...lesson.commonMistakesFa,
          ...lesson.references,
        ].join(' ')
      : `${mod.titleFa} ${mod.titleEn} ${mod.keyRefs.join(' ')}`;

    docs.push(
      makeCorpusDoc({
        id: `mod_${mod.code}`,
        type: 'lesson',
        code: mod.code,
        titleFa: mod.titleFa,
        titleEn: mod.titleEn,
        snippetFa: lesson?.summaryFa || mod.keyRefs.join(' · '),
        snippetEn: lesson?.summaryEn || mod.keyRefs.join(' · '),
        bodyRaw: `${mod.code} ${mod.trackId} ${mod.level} ${mod.keyRefs.join(' ')} ${lessonText}`,
        lessonId: mod.existingLessonId,
        calculatorMode: mod.linkedConstructionMode,
        trapFa: lesson?.commonMistakesFa?.[0],
        trapEn: lesson?.commonMistakesEn?.[0],
      })
    );
  }

  for (const src of FAC10_VERIFIED_SOURCES) {
    docs.push(
      makeCorpusDoc({
        id: src.id,
        type: 'source',
        code: src.codeOrIsbn,
        titleFa: src.titleFa,
        titleEn: src.titleEn,
        snippetFa: `${src.editionYearFa} — ${src.noteFa}`,
        snippetEn: `${src.editionYearEn} — ${src.noteEn}`,
        bodyRaw: `${src.codeOrIsbn} ${src.titleFa} ${src.titleEn} ${src.issuerFa} ${src.editionYearFa} ${src.noteFa} ${src.noteEn}`,
        officialUrl: src.officialUrl,
      })
    );
  }

  for (const rc of FAC10_RECALL_CARDS) {
    docs.push(
      makeCorpusDoc({
        id: rc.id,
        type: 'recall',
        code: `SM2 · Track ${rc.trackId}`,
        titleFa: rc.promptFa,
        titleEn: rc.promptEn,
        snippetFa: rc.answerFa,
        snippetEn: rc.answerEn,
        bodyRaw: `${rc.promptFa} ${rc.promptEn} ${rc.answerFa} ${rc.answerEn} ${rc.commonTrapFa} ${rc.sourceRef}`,
        trapFa: rc.commonTrapFa,
        trapEn: rc.commonTrapEn,
      })
    );
  }

  for (const ws of FAC10_WORKSHOPS) {
    docs.push(
      makeCorpusDoc({
        id: ws.id,
        type: 'workshop',
        code: `WS ${ws.num}`,
        titleFa: ws.titleFa,
        titleEn: ws.titleEn,
        snippetFa: `${ws.deliverableFa} (${ws.dataOriginLabelFa})`,
        snippetEn: `${ws.deliverableEn} (${ws.dataOriginLabelEn})`,
        bodyRaw: `workshop ${ws.num} ${ws.titleFa} ${ws.titleEn} ${ws.deliverableFa} ${ws.deliverableEn} ${ws.moduleCodes.join(' ')}`,
        workshopId: ws.id,
        calculatorMode: ws.linkedConstructionMode,
      })
    );
  }

  for (const cap of FAC10_PORTFOLIO_CAPSTONES) {
    docs.push(
      makeCorpusDoc({
        id: cap.id,
        type: 'capstone',
        code: cap.code,
        titleFa: cap.titleFa,
        titleEn: cap.titleEn,
        snippetFa: cap.scenarioFa,
        snippetEn: cap.scenarioEn,
        bodyRaw: `${cap.code} ${cap.titleFa} ${cap.titleEn} ${cap.scenarioFa} ${cap.governingDocsFa.join(' ')}`,
      })
    );
  }

  const df = new Map<string, number>();
  let totalBodyLen = 0;

  for (const doc of docs) {
    totalBodyLen += doc.bodyLen;
    const uniqueTerms = new Set<string>([
      ...doc.titleTf.keys(),
      ...doc.codeTf.keys(),
      ...doc.bodyTf.keys(),
    ]);
    for (const term of uniqueTerms) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }
  }

  const indexed: IndexedCorpus = {
    docs,
    df,
    avgBodyLen: totalBodyLen / Math.max(1, docs.length),
  };
  corpusCache.set(lessonsMap, indexed);
  return indexed;
}

function scoreCorpusBm25(
  indexed: IndexedCorpus,
  nq: string,
  baseTokens: string[],
  expandedTokens: { token: string; weight: number }[]
): { doc: CorpusDoc; score: number; matchedBaseCount: number }[] {
  const N = indexed.docs.length;
  const k1 = 1.5;
  const b = 0.75;
  const meaningfulPhrase = baseTokens.length >= 2 ? baseTokens.join(' ') : '';

  const results: { doc: CorpusDoc; score: number; matchedBaseCount: number }[] = [];

  for (const doc of indexed.docs) {
    let score = 0;
    let matchedBaseCount = 0;
    const baseSet = new Set(baseTokens);

    for (const { token, weight } of expandedTokens) {
      const docFreq = indexed.df.get(token) ?? 0;
      if (docFreq === 0) continue;
      const idf = Math.log((N - docFreq + 0.5) / (docFreq + 0.5) + 1);

      const tfBody = doc.bodyTf.get(token) ?? 0;
      const tfTitle = doc.titleTf.get(token) ?? 0;
      const tfCode = doc.codeTf.get(token) ?? 0;

      if (tfBody === 0 && tfTitle === 0 && tfCode === 0) continue;

      if (baseSet.has(token)) matchedBaseCount += 1;

      const bm25Body =
        tfBody > 0
          ? (tfBody * (k1 + 1)) / (tfBody + k1 * (1 - b + (b * doc.bodyLen) / indexed.avgBodyLen))
          : 0;
      const titleBoost = tfTitle > 0 ? 3.2 * Math.min(2, tfTitle) : 0;
      const codeBoost = tfCode > 0 ? 4.0 : 0;

      score += weight * idf * (bm25Body + titleBoost + codeBoost);
    }

    // Exact code or phrase bonus
    if (nq.length >= 3 && doc.normalizedCode.includes(nq)) {
      score += 12;
      matchedBaseCount = Math.max(matchedBaseCount, 1);
    }
    if (meaningfulPhrase.length >= 5) {
      if (doc.normalizedTitle.includes(meaningfulPhrase)) score += 8;
      else if (doc.normalizedBody.includes(meaningfulPhrase)) score += 3.5;
    }

    // Gentle authority tie-breaker
    if (score > 0 && doc.type === 'source') score += 0.6;
    if (score > 0 && doc.type === 'lesson') score += 0.4;

    if (score > 0) {
      results.push({ doc, score, matchedBaseCount });
    }
  }

  return results.sort((a, b) => b.score - a.score);
}

function buildPersonalizedTip(
  snapshot: Fac10DashboardSnapshot,
  learning: Fac10LearningSnapshot
): { fa: string; en: string } {
  const activeRole =
    FAC10_CAREER_ROLES.find((r) => r.id === snapshot.activeRoleId) || FAC10_CAREER_ROLES[0];
  const recommendedLessonModule = FAC10_MODULES.find(
    (m) =>
      activeRole.requiredModuleCodes.includes(m.code) &&
      m.existingLessonId &&
      !snapshot.completedLessonIds.includes(m.existingLessonId)
  );

  if (learning.openMistakes.length > 0) {
    return {
      fa: `بر اساس وضعیت واقعی شما (${activeRole.titleFa} · آمادگی ${snapshot.roleReadinessPct}%): ${learning.openMistakes.length} نکته خطای باز در دفترچه اشتباهات و ${learning.dueCardsCount} کارت مرور SM-2 در انتظار بازبینی است.`,
      en: `Based on your real progress (${activeRole.titleEn} · ${snapshot.roleReadinessPct}% readiness): ${learning.openMistakes.length} open mistake items and ${learning.dueCardsCount} SM-2 recall cards are due for review.`,
    };
  }

  if (recommendedLessonModule) {
    return {
      fa: `گام پیشنهادی برای نقش «${activeRole.titleFa}» (${snapshot.roleReadinessPct}% تکمیل): مطالعه درس ${recommendedLessonModule.code} (${recommendedLessonModule.titleFa.split('،')[0]}) و ثبت کارگاه مرتبط.`,
      en: `Next suggested step for "${activeRole.titleEn}" (${snapshot.roleReadinessPct}% ready): study ${recommendedLessonModule.code} and practice its linked workshop.`,
    };
  }

  return {
    fa: `دروس هسته‌ای نقش «${activeRole.titleFa}» تکمیل شده‌اند (${snapshot.roleReadinessPct}%)؛ پیشنهاد می‌شود پرونده Portfolio این نقش را در استودیو فاز ۱۴ نهایی و صادر کنید.`,
    en: `Core courses for "${activeRole.titleEn}" are completed (${snapshot.roleReadinessPct}%); finalize and export your Portfolio Dossier in Studio Phase 14.`,
  };
}

function collectCitations(
  indexed: IndexedCorpus,
  scored: { doc: CorpusDoc; score: number }[],
  preferSourceIds?: string[],
  preferWorkshopIds?: string[],
  preferLessonIds?: string[]
): AssistantCitation[] {
  const seenIds = new Set<string>();
  const citations: AssistantCitation[] = [];

  const preferredIds = [
    ...(preferSourceIds || []),
    ...(preferWorkshopIds || []),
    ...(preferLessonIds || []).map((lid) => {
      const mod = FAC10_MODULES.find((m) => m.existingLessonId === lid);
      return mod ? `mod_${mod.code}` : '';
    }),
  ].filter(Boolean);

  for (const pid of preferredIds) {
    const found = indexed.docs.find((d) => d.id === pid);
    if (found && !seenIds.has(found.id)) {
      seenIds.add(found.id);
      citations.push({
        id: found.id,
        type: found.type,
        code: found.code,
        titleFa: found.titleFa,
        titleEn: found.titleEn,
        snippetFa: found.snippetFa,
        snippetEn: found.snippetEn,
        score: 99,
        lessonId: found.lessonId,
        workshopId: found.workshopId,
        calculatorMode: found.calculatorMode,
        officialUrl: found.officialUrl,
      });
    }
  }

  for (const item of scored) {
    if (citations.length >= 6) break;
    if (seenIds.has(item.doc.id)) continue;
    seenIds.add(item.doc.id);
    citations.push({
      id: item.doc.id,
      type: item.doc.type,
      code: item.doc.code,
      titleFa: item.doc.titleFa,
      titleEn: item.doc.titleEn,
      snippetFa: item.doc.snippetFa,
      snippetEn: item.doc.snippetEn,
      score: Math.round(item.score * 10) / 10,
      lessonId: item.doc.lessonId,
      workshopId: item.doc.workshopId,
      calculatorMode: item.doc.calculatorMode,
      officialUrl: item.doc.officialUrl,
    });
  }

  return citations;
}

export function queryFac10OfflineAssistant(
  rawQuery: string,
  lessonsMap: Record<string, StandardUniversityLesson>,
  snapshot: Fac10DashboardSnapshot,
  learning: Fac10LearningSnapshot
): OfflineAssistantAnswer {
  const query = rawQuery.trim() || 'فهرست‌بهای ۱۴۰۴';
  const nq = normalizeEngineeringText(query);
  const { baseTokens, expandedTokens } = expandQueryWithWeights(nq);
  const indexed = getOrBuildIndexedCorpus(lessonsMap);
  const personalized = buildPersonalizedTip(snapshot, learning);

  // 1) Study Advisor Intent
  const isAdvisorIntent =
    nq.includes('مطالعه بعدی') ||
    nq.includes('پیشرفت من') ||
    nq.includes('پیشنهاد مطالعه') ||
    nq.includes('مسیر مطالعه') ||
    nq.includes('next step') ||
    nq.includes('my progress') ||
    nq.includes('study plan');

  if (isAdvisorIntent) {
    const activeRole =
      FAC10_CAREER_ROLES.find((r) => r.id === snapshot.activeRoleId) || FAC10_CAREER_ROLES[0];
    const remainingMods = FAC10_MODULES.filter(
      (m) =>
        activeRole.requiredModuleCodes.includes(m.code) &&
        m.existingLessonId &&
        !snapshot.completedLessonIds.includes(m.existingLessonId)
    );
    const missingWorkshops = FAC10_WORKSHOPS.filter(
      (ws) => !snapshot.completedWorkshopIds.includes(ws.id)
    ).slice(0, 3);

    const citations: AssistantCitation[] = [
      ...remainingMods.slice(0, 3).map((m) => ({
        id: `adv_mod_${m.code}`,
        type: 'lesson' as const,
        code: m.code,
        titleFa: m.titleFa,
        titleEn: m.titleEn,
        snippetFa: m.keyRefs.join(' · '),
        snippetEn: m.keyRefs.join(' · '),
        score: 100,
        lessonId: m.existingLessonId,
        calculatorMode: m.linkedConstructionMode,
      })),
      ...missingWorkshops.map((w) => ({
        id: `adv_ws_${w.id}`,
        type: 'workshop' as const,
        code: `WS ${w.num}`,
        titleFa: w.titleFa,
        titleEn: w.titleEn,
        snippetFa: w.deliverableFa,
        snippetEn: w.deliverableEn,
        score: 90,
        workshopId: w.id,
        calculatorMode: w.linkedConstructionMode,
      })),
    ];

    return {
      query,
      mode: 'advisor',
      headlineFa: `تحلیل آفلاین مسیر مطالعه برای نقش «${activeRole.titleFa}»`,
      headlineEn: `Offline Study Path Diagnostics for "${activeRole.titleEn}"`,
      answerFa: `تا این لحظه ${snapshot.completedActiveModulesCount} از ${snapshot.activeModulesCount} درس دانشکده، ${snapshot.completedWorkshopIds.length} از ${FAC10_WORKSHOPS.length} کارگاه و ${snapshot.reviewedSourceIds.length} سند رسمی را ثبت کرده‌اید. آمادگی شغلی فعلی شما ${snapshot.roleReadinessPct}% است.`,
      answerEn: `You have completed ${snapshot.completedActiveModulesCount}/${snapshot.activeModulesCount} active courses, ${snapshot.completedWorkshopIds.length}/${FAC10_WORKSHOPS.length} workshops, and ${snapshot.reviewedSourceIds.length} verified regulatory documents (${snapshot.roleReadinessPct}% target role readiness).`,
      bulletPointsFa: [
        remainingMods.length > 0
          ? `دروس باقیمانده اولویت‌دار نقش: ${remainingMods.slice(0, 4).map((m) => m.code).join('، ')}.`
          : 'تمام دروس هسته‌ای مورد نیاز نقش فعلی شما تکمیل شده‌اند.',
        `کارت‌های مرور فعال (SM-2) سررسیدشده: ${learning.dueCardsCount} کارت و خطاهای نیازمند اصلاح: ${learning.openMistakes.length} مورد.`,
        `خروجی نمونه‌کار نهایی این نقش: ${activeRole.portfolioArtifactFa}.`,
      ],
      bulletPointsEn: [
        remainingMods.length > 0
          ? `Priority remaining role courses: ${remainingMods.slice(0, 4).map((m) => m.code).join(', ')}.`
          : 'All core courses required for your active career role are completed.',
        `Due SM-2 recall cards: ${learning.dueCardsCount} · Open mistake entries: ${learning.openMistakes.length}.`,
        `Target portfolio deliverable: ${activeRole.portfolioArtifactEn}.`,
      ],
      personalizedTipFa: personalized.fa,
      personalizedTipEn: personalized.en,
      followUpSuggestionsFa: [
        'مبنای فهرست‌بهای ابنیه ۱۴۰۴ است یا ۱۴۰۵؟',
        'وزن میلگرد ۱۶ به طول ۱۲ متر برای ۲۰ شاخه چقدره؟',
      ],
      followUpSuggestionsEn: [
        'Is 1404 or 1405 the verified base price list?',
        'Rebar weight 16mm 12m 20 bars',
      ],
      citations,
      searchedCorpusCount: indexed.docs.length,
    };
  }

  // Score BM25 corpus once (used by solver, guardrail, and pure RAG)
  const scored = scoreCorpusBm25(indexed, nq, baseTokens, expandedTokens);

  // 2) Live Deterministic Inline Numerical Engineering Solver (Highest Priority when numbers & formula intent present!)
  const solved = trySolveNaturalLanguageQuery(nq);
  if (solved) {
    const citations = collectCitations(
      indexed,
      scored,
      solved.preferSourceIds,
      solved.preferWorkshopIds,
      solved.preferLessonIds
    );
    return {
      query,
      mode: 'solver',
      headlineFa: solved.headlineFa,
      headlineEn: solved.headlineEn,
      answerFa: solved.answerFa,
      answerEn: solved.answerEn,
      bulletPointsFa: solved.bulletPointsFa,
      bulletPointsEn: solved.bulletPointsEn,
      calculation: solved.calculation,
      trapAlertFa: solved.trapAlertFa,
      trapAlertEn: solved.trapAlertEn,
      personalizedTipFa: personalized.fa,
      personalizedTipEn: personalized.en,
      followUpSuggestionsFa: solved.followUpFa,
      followUpSuggestionsEn: solved.followUpEn,
      recommendedCalculatorMode: solved.recommendedCalculatorMode,
      citations,
      searchedCorpusCount: indexed.docs.length,
    };
  }

  // 3) Precision Version-Locked Regulatory Guardrails
  const guardrail = VERIFIED_GUARDRAILS.find((g) => g.test(nq));
  if (guardrail) {
    const citations = collectCitations(
      indexed,
      scored,
      guardrail.preferSourceIds,
      guardrail.preferWorkshopIds,
      guardrail.preferLessonIds
    );
    return {
      query,
      mode: 'guardrail',
      headlineFa: guardrail.headlineFa,
      headlineEn: guardrail.headlineEn,
      answerFa: guardrail.answerFa,
      answerEn: guardrail.answerEn,
      bulletPointsFa: guardrail.bulletPointsFa,
      bulletPointsEn: guardrail.bulletPointsEn,
      trapAlertFa: guardrail.trapAlertFa,
      trapAlertEn: guardrail.trapAlertEn,
      personalizedTipFa: personalized.fa,
      personalizedTipEn: personalized.en,
      followUpSuggestionsFa: guardrail.followUpFa,
      followUpSuggestionsEn: guardrail.followUpEn,
      recommendedCalculatorMode: guardrail.recommendedCalculatorMode,
      citations,
      searchedCorpusCount: indexed.docs.length,
    };
  }

  // 4) Strict Relevance & IDF Specificity Gate for BM25 Retrieval
  // Prevents random noise cards on generic chat (e.g. only matching ultra-common word "پروژه")
  const N = indexed.docs.length;
  const maxBaseIdf = baseTokens.reduce((best, tok) => {
    const df = indexed.df.get(tok) ?? 0;
    if (df === 0) return best;
    const idf = Math.log((N - df + 0.5) / (df + 0.5) + 1);
    return Math.max(best, idf);
  }, 0);

  const topHit = scored[0];
  const hasMeaningfulMatch =
    Boolean(topHit) &&
    topHit.matchedBaseCount >= 1 &&
    maxBaseIdf >= 0.85 &&
    topHit.score >= (baseTokens.length <= 1 ? 3.0 : 4.2);

  if (!hasMeaningfulMatch) {
    return {
      query,
      mode: 'rag',
      headlineFa: 'مورد فنی مستندی با این عبارت در پایگاه دانشکده ساخت یافت نشد',
      headlineEn: 'No Direct Verified Engineering Match Found in Offline Corpus',
      answerFa:
        'این دستیار کاملاً آفلاین و تخصصی مدیریت ساخت است و تنها از منابع راستی‌آزمایی‌شده پاسخ می‌دهد (از پاسخ‌های عمومی بی‌سند یا جعل شماره بخشنامه خودداری می‌کند). می‌توانید سؤال فنی دقیق‌تر بپرسید یا مستقیماً یک مسئله عددی (مثل وزن میلگرد، تعدیل، ماده ۲۹، بالاسری، EVM یا ACI 214) وارد کنید.',
      answerEn:
        'This assistant operates 100% offline strictly over verified construction engineering modules and regulations (zero fabricated answers). Try a specific engineering topic or an inline calculation query (rebar weight, escalation, Clause 29, overhead cap, EVM, or ACI 214).',
      bulletPointsFa: [
        `جست‌وجو با الگوریتم BM25 میان ${FAC10_MODULES.length} درسنامه جامع، ${FAC10_VERIFIED_SOURCES.length} سند رسمی راستی‌آزمایی‌شده، ${FAC10_RECALL_CARDS.length} کارت مرور و ${FAC10_WORKSHOPS.length} کارگاه انجام شد.`,
        'نمونه حل عددی مستقیم: «وزن میلگرد ۱۶ به طول ۱۲ متر ۲۰ شاخه» یا «EV=800 AC=1000 PV=900 BAC=3000».',
      ],
      bulletPointsEn: [
        `Searched via BM25 across ${FAC10_MODULES.length} lessons, ${FAC10_VERIFIED_SOURCES.length} verified official documents, ${FAC10_RECALL_CARDS.length} recall rules, and ${FAC10_WORKSHOPS.length} workshops.`,
        'Inline solver examples: "Rebar weight 16mm 12m 20 bars" or "EV=800 AC=1000 PV=900 BAC=3000".',
      ],
      personalizedTipFa: personalized.fa,
      personalizedTipEn: personalized.en,
      followUpSuggestionsFa: [
        'شناوری آزاد در CPM چیست؟',
        'وزن میلگرد ۱۶ به طول ۱۲ متر ۲۰ شاخه چقدره؟',
        'کار جدید در فهرست بها چیست؟',
      ],
      followUpSuggestionsEn: [
        'What is Free Float in CPM?',
        'Rebar weight 16mm 12m 20 bars',
        'Explain Clause 29 starred items',
      ],
      citations: [],
      searchedCorpusCount: indexed.docs.length,
    };
  }

  // Filter trailing low-relevance noise from citations
  const minCitationScore = Math.max(2.0, topHit.score * 0.28);
  const cleanScored = scored.filter((item) => item.score >= minCitationScore);
  const citations = collectCitations(indexed, cleanScored);

  const topDoc = cleanScored[0].doc;
  const secondDoc = cleanScored[1]?.doc;
  const trapSource = cleanScored.find((s) => s.doc.trapFa)?.doc;
  const calcSource = citations.find((c) => c.calculatorMode);

  const bulletPointsFa: string[] = [];
  const bulletPointsEn: string[] = [];
  for (const cit of citations.slice(0, 3)) {
    bulletPointsFa.push(`[${cit.code}] ${cit.titleFa}: ${cit.snippetFa}`);
    bulletPointsEn.push(`[${cit.code}] ${cit.titleEn}: ${cit.snippetEn}`);
  }

  return {
    query,
    mode: 'rag',
    headlineFa: topDoc.titleFa,
    headlineEn: topDoc.titleEn,
    answerFa: `${topDoc.snippetFa}${secondDoc ? ` — منبع مکمل مرتبط: ${secondDoc.titleFa} (${secondDoc.code}).` : ''}`,
    answerEn: `${topDoc.snippetEn}${secondDoc ? ` — Complementary source: ${secondDoc.titleEn} (${secondDoc.code}).` : ''}`,
    bulletPointsFa,
    bulletPointsEn,
    trapAlertFa: trapSource?.trapFa,
    trapAlertEn: trapSource?.trapEn,
    personalizedTipFa: personalized.fa,
    personalizedTipEn: personalized.en,
    followUpSuggestionsFa: [
      'بر اساس پیشرفت من مطالعه بعدی چیست؟',
      'کار جدید در فهرست بها چیست؟',
    ],
    followUpSuggestionsEn: [
      'What is my next study step from my progress?',
      'Explain Clause 29 starred items',
    ],
    recommendedCalculatorMode: calcSource?.calculatorMode,
    citations,
    searchedCorpusCount: indexed.docs.length,
  };
}

// ============================================================================
// Built-In Deterministic Engineering Micro-Solvers (Single Source of Truth)
// ============================================================================

function finiteOr(val: number, fallback: number): number {
  return Number.isFinite(val) ? val : fallback;
}

export function evalOverheadCap96(contractType: 'civil_130' | 'noncivil_141', proposedCoef: number) {
  const baseCoef = contractType === 'civil_130' ? 1.3 : 1.41;
  const safeProposed = Math.max(0, finiteOr(proposedCoef, baseCoef));
  const minFloor = Number((baseCoef * 0.9).toFixed(4)); // Max 10% discount under 96/1232579
  const impliedDiscountPct = Number((((baseCoef - safeProposed) / baseCoef) * 100).toFixed(2));
  const compliant = safeProposed >= minFloor - 1e-6 && safeProposed <= baseCoef + 1e-6;
  return {
    baseCoef,
    minFloor,
    proposedCoef: safeProposed,
    impliedDiscountPct,
    compliant,
  };
}

export function evalEvmHealth(pv: number, ev: number, ac: number, bac: number) {
  const cleanPv = Math.max(0, finiteOr(pv, 0));
  const cleanEv = Math.max(0, finiteOr(ev, 0));
  const cleanAc = Math.max(0, finiteOr(ac, 0));
  const cleanBac = Math.max(0, finiteOr(bac, 0));

  const safePv = Math.max(0.0001, cleanPv);
  const safeAc = Math.max(0.0001, cleanAc);
  const cpi = cleanEv / safeAc;
  const spi = cleanEv / safePv;
  const cv = cleanEv - cleanAc;
  const sv = cleanEv - cleanPv;
  const eac = cleanBac / Math.max(0.01, cpi);
  const remainingFunds = cleanBac - cleanAc;
  const budgetExhausted = remainingFunds <= 0;
  const tcpi = budgetExhausted ? null : Math.max(0, cleanBac - cleanEv) / remainingFunds;
  return { cpi, spi, cv, sv, eac, tcpi, budgetExhausted };
}

export function evalRebarWeight(diameterMm: number, lengthMeters: number, barCount: number) {
  const safeD = Math.max(0, finiteOr(diameterMm, 0));
  const safeL = Math.max(0, finiteOr(lengthMeters, 0));
  const safeN = Math.max(0, finiteOr(barCount, 0));
  const unitWeightKgPerM = (safeD * safeD) / 162.2;
  const totalKg = unitWeightKgPerM * safeL * safeN;
  const totalTons = totalKg / 1000;
  const chapter07Tier: 'light_le10' | 'heavy_ge12' = safeD <= 10 ? 'light_le10' : 'heavy_ge12';
  return { unitWeightKgPerM, totalKg, totalTons, chapter07Tier };
}

/**
 * Circular 101/173073 Price Escalation quick evaluator:
 * Delegates to solveEscalationLine so negative deflation (I_work < I_base) enforces full 1.00.
 */
export function evalEscalationFactor(
  eligibleWorkAmount: number,
  iWork: number,
  iBase: number,
  reductionCoef: number
) {
  const safeAmount = Math.max(0, finiteOr(eligibleWorkAmount, 0));
  const safeWork = Math.max(0, finiteOr(iWork, 0));
  const safeBase = Math.max(0.0001, finiteOr(iBase, 1));
  const safeReduction = Math.max(0, Math.min(1.5, finiteOr(reductionCoef, 0.95)));

  const res = solveEscalationLine({
    netWork: safeAmount,
    baseIdx: safeBase,
    periodIdx: safeWork,
    kFactor: 1,
    policyFactor: safeReduction,
    eligible: true,
    fullDeflationRule: true,
  });

  return {
    indexRatio: safeWork / safeBase,
    adjustmentPct: res.rawRatio * 100,
    appliedPolicyFactor: res.appliedPolicyFactor,
    isNegativeDeflation: res.isNegativeDeflation,
    netEscalationAmount: res.escalationAmount,
  };
}

/**
 * ACI 318-19 / ACI 214R-11 Required Target Concrete Strength:
 * Supports exact sample size n (n < 15 fixed table margin, n = 15..29 Table 5.3.1.2 interpolation, n >= 30 factor 1.00)
 * as well as legacy boolean flag (true -> n=30, false -> n=20) for backward compatibility.
 */
export function evalAci214Target(
  fcMpa: number,
  stdDevMpa: number,
  sampleCountOrFlag: boolean | number
) {
  const safeFc = Math.max(10, finiteOr(fcMpa, 25));
  const safeStd = Math.max(0, finiteOr(stdDevMpa, 0));
  const sampleCount =
    typeof sampleCountOrFlag === 'boolean'
      ? sampleCountOrFlag
        ? 30
        : 20
      : Math.max(1, Math.round(finiteOr(sampleCountOrFlag, 30)));

  const usesFixedTableMargin = sampleCount < 15;
  const sampleSizeFactor = getAci318SampleSizeFactor(sampleCount);
  const s = safeStd * sampleSizeFactor;

  if (usesFixedTableMargin) {
    const fixedFcr = safeFc < 21 ? safeFc + 7.0 : safeFc <= 35 ? safeFc + 8.5 : 1.1 * safeFc + 5.0;
    return {
      sampleCount,
      sampleSizeFactor,
      usesFixedTableMargin: true,
      modifiedStdDev: s,
      fcr1: fixedFcr,
      fcr2: fixedFcr,
      requiredFcr: fixedFcr,
    };
  }

  const fcr1 = safeFc + 1.34 * s;
  const fcr2 = safeFc <= 35 ? safeFc + 2.33 * s - 3.5 : 0.9 * safeFc + 2.33 * s;
  const requiredFcr = Math.max(fcr1, fcr2);
  return {
    sampleCount,
    sampleSizeFactor,
    usesFixedTableMargin: false,
    modifiedStdDev: s,
    fcr1,
    fcr2,
    requiredFcr,
  };
}

export function evalClause29Quick(
  initialContractC0: number,
  qtyAdditions: number,
  qtyReductions: number,
  newWorksStarred: number
): Clause29Result {
  return solveClause29Compliance({
    initialContractC0,
    qtyAdditions,
    qtyReductions,
    newWorksStarred,
  });
}
