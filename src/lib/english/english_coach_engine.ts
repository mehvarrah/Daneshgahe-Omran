/**
 * Pure Offline / Client-Side Smart English & Civil Engineering Coach Engine
 * for Faculty 13 (ENG-000) — Section 7 Specification.
 *
 * Guarantees:
 * - Zero external API calls, zero server requirement, 100% static-host (Netlify) compatible.
 * - Zero hallucinated citations: every reference ID maps directly to FAC13_BIBLIOGRAPHY.
 * - Deterministic, transparent linguistic diagnostics fully unit-tested via node:test.
 */

import type { CivilEnglishTerm } from '../../data/faculties/fac13/fac13_english_types';
import { FAC13_CIVIL_GLOSSARY } from '../../data/faculties/fac13/fac13_civil_glossary';
import {
  COACH_AWL_LEXICON,
  COACH_GRAMMAR_TOPICS,
  type AwlWordEntry,
  type GrammarCoachTopic,
} from '../../data/faculties/fac13/fac13_coach_data';

export interface DetectedStructure {
  id: string;
  labelFa: string;
  labelEn: string;
  matchedSnippet: string;
  explanationFa: string;
  explanationEn: string;
  sourceBibId: string;
}

export interface SimplificationHint {
  original: string;
  simpler: string;
  noteFa: string;
}

export interface SentenceAnalysis {
  index: number;
  sentence: string;
  wordCount: number;
  estimatedCefr: 'A1–A2' | 'B1' | 'B2' | 'C1–C2';
  structures: DetectedStructure[];
  glossaryTerms: CivilEnglishTerm[];
  awlWords: AwlWordEntry[];
  simplificationHints: SimplificationHint[];
  densityTipFa?: string;
  densityTipEn?: string;
}

export interface TextAnalysisReport {
  totalSentences: number;
  totalWords: number;
  avgWordsPerSentence: number;
  overallCefr: 'A1–A2' | 'B1' | 'B2' | 'C1–C2';
  uniqueGlossaryTerms: CivilEnglishTerm[];
  uniqueAwlWords: AwlWordEntry[];
  sentences: SentenceAnalysis[];
  referencedBibIds: string[];
}

export interface WritingIssue {
  id: string;
  category: 'grammar' | 'tone' | 'hedging' | 'cohesion';
  severity: 'error' | 'warning' | 'suggestion';
  matchedText: string;
  suggestionEn: string;
  explanationFa: string;
  explanationEn: string;
  sourceBibId: string;
}

export interface WritingReviewReport {
  wordCount: number;
  sentenceCount: number;
  avgWordsPerSentence: number;
  passiveSentencePercent: number;
  connectorCount: number;
  registerSummaryFa: string;
  registerSummaryEn: string;
  issues: WritingIssue[];
  strengthsFa: string[];
  strengthsEn: string[];
  referencedBibIds: string[];
}

export interface ConfusableComparisonItem {
  id: string;
  primaryTerm: CivilEnglishTerm;
  confusableTermName: string;
  differenceFa: string;
  differenceEn: string;
}

const SIMPLE_EQUIVALENTS: { pattern: RegExp; original: string; simpler: string; noteFa: string }[] = [
  { pattern: /\butiliz(e|es|ed|ing)\b/i, original: 'utilize', simpler: 'use', noteFa: 'در متون فنی ساده «use» شفاف‌تر است.' },
  { pattern: /\bsubsequent(ly)?\b/i, original: 'subsequent(ly)', simpler: 'later / next', noteFa: 'به معنای «بعدی / پس از آن»' },
  { pattern: /\bmitigat(e|es|ed|ing)\b/i, original: 'mitigate', simpler: 'reduce', noteFa: 'به معنای «کاهش دادن شدت ریسک»' },
  { pattern: /\bpreclud(e|es|ed|ing)\b/i, original: 'preclude', simpler: 'prevent / rule out', noteFa: 'به معنای «منتفی کردن»' },
  { pattern: /\bnecessitat(e|es|ed|ing)\b/i, original: 'necessitate', simpler: 'require', noteFa: 'به معنای «ضروری ساختن»' },
  { pattern: /\bprior to\b/i, original: 'prior to', simpler: 'before', noteFa: 'معادل رسمی «پیش از»' },
  { pattern: /\bconsequently\b/i, original: 'consequently', simpler: 'so / as a result', noteFa: 'معادل رسمی «در نتیجه»' },
  { pattern: /\bnevertheless\b/i, original: 'nevertheless', simpler: 'however / still', noteFa: 'معادل رسمی «با این حال»' },
  { pattern: /\bsubstantial(ly)?\b/i, original: 'substantial(ly)', simpler: 'large / greatly', noteFa: 'معادل رسمی «چشمگیر / به‌طور قابل‌توجه»' },
  { pattern: /\bexhibit(s|ed|ing)?\b/i, original: 'exhibit', simpler: 'show', noteFa: 'معادل رسمی «نشان دادن رفتار فنی»' },
  { pattern: /\bthereby\b/i, original: 'thereby', simpler: 'so that / by doing this', noteFa: 'معادل رسمی «بدین ترتیب»' },
];

export function splitEnglishSentences(text: string): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  // Split cleanly on sentence-ending punctuation while avoiding common decimals like 3.14
  const parts = cleaned
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"“'(])/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [cleaned];
}

function countWords(text: string): number {
  const tokens = text.trim().match(/[A-Za-z0-9'-]+/g);
  return tokens ? tokens.length : 0;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findGlossaryTermsInText(
  sentence: string,
  glossary: CivilEnglishTerm[] = FAC13_CIVIL_GLOSSARY
): CivilEnglishTerm[] {
  const lower = sentence.toLowerCase();
  const matched: CivilEnglishTerm[] = [];

  for (const term of glossary) {
    // Strip parenthetical qualifiers like "bearing capacity (soil)" or "consolidation"
    const baseTerm = term.term.replace(/\s*\([^)]*\)/g, '').trim().toLowerCase();
    if (baseTerm.length < 3) continue;
    const regex = new RegExp(`\\b${escapeRegExp(baseTerm)}(s|es|ed|ing)?\\b`, 'i');
    if (regex.test(lower)) {
      matched.push(term);
    }
  }
  return matched;
}

function findAwlWordsInText(sentence: string): AwlWordEntry[] {
  const lower = sentence.toLowerCase();
  return COACH_AWL_LEXICON.filter((entry) =>
    entry.stems.some((stem) => new RegExp(`\\b${escapeRegExp(stem)}\\b`, 'i').test(lower))
  );
}

function detectGrammaticalStructures(sentence: string): DetectedStructure[] {
  const found: DetectedStructure[] = [];

  // 1. Passive Voice (be + past participle including common irregulars)
  const passiveMatch = sentence.match(
    /\b(is|are|was|were|be|been|being)\s+(?:[a-z]+ly\s+)?([a-z]+ed|built|made|placed|found|shown|known|driven|given|held|taken|kept|drawn|cut|set|cast|poured|measured|tested|designed|installed|dissipated|subjected|exposed|detailed|constructed|verified|cured)\b/i
  );
  if (passiveMatch) {
    found.push({
      id: 'struct_passive',
      labelFa: 'ساختار مجهول علمی (Passive Voice)',
      labelEn: 'Scientific Passive Voice',
      matchedSnippet: passiveMatch[0],
      explanationFa:
        'تمرکز جمله به جای شخص انجام‌دهنده، روی عضو سازه‌ای یا فرایند مهندسی قرار گرفته است.',
      explanationEn:
        'Foregrounds the engineering material, component, or process rather than the human agent.',
      sourceBibId: 'bib_murphy_egiu',
    });
  }

  // 2. Conditionals (Zero/First/Second/Third/Unless)
  const condMatch = sentence.match(/\b(if|unless|provided that|in case)\b[^,.]+/i);
  if (condMatch) {
    found.push({
      id: 'struct_conditional',
      labelFa: 'جمله شرطی علمی / فنی (Conditional)',
      labelEn: 'Technical Conditional Clause',
      matchedSnippet: condMatch[0].slice(0, 56).trim(),
      explanationFa:
        'رابطه شرطی علت و پیامد فنی (اگر شرایط X رخ دهد، نتیجه Y ایجاد می‌شود).',
      explanationEn:
        'Expresses a cause-and-effect engineering condition or operational constraint.',
      sourceBibId: 'bib_hewings_agiu',
    });
  }

  // 3. Sentential ", which" or relative clause
  const sententialWhich = sentence.match(/,\s*which\s+[a-z]+/i);
  if (sententialWhich) {
    found.push({
      id: 'struct_sentential_which',
      labelFa: 'بند موصولی ارجاع به کل جمله (, which)',
      labelEn: 'Sentential Relative Clause (", which")',
      matchedSnippet: sententialWhich[0],
      explanationFa:
        'ضمیر «which» پس از ویرگول به کل گزاره قبلی ارجاع می‌دهد و پیامد یا توضیح آن را بیان می‌کند.',
      explanationEn:
        'Non-defining ", which" refers back to the entire preceding clause to explain its consequence.',
      sourceBibId: 'bib_murphy_egiu',
    });
  }

  // 4. Discourse & Contrast Markers
  const discourseMatch = sentence.match(
    /\b(although|whereas|however|consequently|therefore|nevertheless|nonetheless|furthermore|moreover|despite|in contrast|thereby|because)\b/i
  );
  if (discourseMatch) {
    found.push({
      id: 'struct_discourse',
      labelFa: 'ادات ربط منطقی / تقابلی آکادمیک',
      labelEn: 'Academic Discourse Marker',
      matchedSnippet: discourseMatch[0],
      explanationFa:
        'این ربط‌دهنده رابطه منطقی (علت، نتیجه یا تقابل) میان دو بخش استدلال مهندسی را مشخص می‌کند.',
      explanationEn:
        'Signals logical progression (contrast, cause, or consequence) between engineering claims.',
      sourceBibId: 'bib_swales_feak',
    });
  }

  // 5. Academic Hedging
  const hedgeMatch = sentence.match(
    /\b(may|might|could|suggests?|indicates?|appears? to|tends? to|generally|typically|often)\b/i
  );
  if (hedgeMatch) {
    found.push({
      id: 'struct_hedging',
      labelFa: 'بیان محتاطانه علمی (Hedging)',
      labelEn: 'Academic Hedging',
      matchedSnippet: hedgeMatch[0],
      explanationFa:
        'نویسنده به‌جای ادعای مطلق، نتیجه را با احتیاط علمی و متناسب با محدوده شواهد بیان کرده است.',
      explanationEn:
        'Calibrates the scientific claim cautiously rather than making an unsupported absolute statement.',
      sourceBibId: 'bib_swales_feak',
    });
  }

  // 6. Code / Safety Modals (must / shall / should)
  const modalMatch = sentence.match(/\b(must|shall|should|mandate|stipulate|require)\b/i);
  if (modalMatch) {
    found.push({
      id: 'struct_obligation',
      labelFa: 'الزام آیین‌نامه‌ای / ایمنی (Modals)',
      labelEn: 'Design Code / Safety Obligation',
      matchedSnippet: modalMatch[0],
      explanationFa:
        'در استانداردها و آیین‌نامه‌های عمران، «must/shall» نشانگر الزام قطعی طراحی یا ایمنی است.',
      explanationEn:
        'Signals mandatory specification or safety compliance typical of civil design codes.',
      sourceBibId: 'bib_ibbotson_cefe',
    });
  }

  return found;
}

function estimateCefrBand(params: {
  wordCount: number;
  avgWordLen: number;
  structureCount: number;
  espCount: number;
  awlCount: number;
}): 'A1–A2' | 'B1' | 'B2' | 'C1–C2' {
  const score =
    (params.wordCount >= 24 ? 3 : params.wordCount >= 16 ? 2 : params.wordCount >= 10 ? 1 : 0) +
    (params.avgWordLen >= 5.8 ? 2 : params.avgWordLen >= 5.0 ? 1 : 0) +
    Math.min(3, params.structureCount) +
    Math.min(2, params.espCount) +
    Math.min(2, params.awlCount);

  if (score >= 8) return 'C1–C2';
  if (score >= 5) return 'B2';
  if (score >= 3) return 'B1';
  return 'A1–A2';
}

export function analyzeEnglishTechnicalText(
  rawText: string,
  glossary: CivilEnglishTerm[] = FAC13_CIVIL_GLOSSARY
): TextAnalysisReport {
  const sentencesRaw = splitEnglishSentences(rawText);
  const allGlossaryMap = new Map<string, CivilEnglishTerm>();
  const allAwlMap = new Map<string, AwlWordEntry>();
  const bibSet = new Set<string>();

  const sentences: SentenceAnalysis[] = sentencesRaw.map((sentence, idx) => {
    const words = sentence.match(/[A-Za-z]+/g) ?? [];
    const wordCount = countWords(sentence);
    const avgWordLen =
      words.length > 0
        ? words.reduce((sum, w) => sum + w.length, 0) / words.length
        : 0;

    const structures = detectGrammaticalStructures(sentence);
    const glossaryTerms = findGlossaryTermsInText(sentence, glossary);
    const awlWords = findAwlWordsInText(sentence);

    for (const s of structures) bibSet.add(s.sourceBibId);
    for (const t of glossaryTerms) {
      allGlossaryMap.set(t.id, t);
      bibSet.add(t.sourceBibId);
    }
    for (const a of awlWords) {
      allAwlMap.set(a.word, a);
      bibSet.add(a.sourceBibId);
    }

    const simplificationHints: SimplificationHint[] = SIMPLE_EQUIVALENTS.filter((rule) =>
      rule.pattern.test(sentence)
    ).map((r) => ({
      original: r.original,
      simpler: r.simpler,
      noteFa: r.noteFa,
    }));

    const estimatedCefr = estimateCefrBand({
      wordCount,
      avgWordLen,
      structureCount: structures.length,
      espCount: glossaryTerms.length,
      awlCount: awlWords.length,
    });

    const densityTipFa =
      wordCount >= 26
        ? `این جمله طولانی است (${wordCount} کلمه). برای درک سریع‌تر، ابتدا فاعل و فعل اصلی را جدا کنید و سپس بندهای وابسته را جداگانه بخوانید.`
        : undefined;
    const densityTipEn =
      wordCount >= 26
        ? `Dense sentence (${wordCount} words): isolate the main subject–verb core first, then unpack subordinate clauses.`
        : undefined;

    return {
      index: idx + 1,
      sentence,
      wordCount,
      estimatedCefr,
      structures,
      glossaryTerms,
      awlWords,
      simplificationHints,
      densityTipFa,
      densityTipEn,
    };
  });

  const totalWords = sentences.reduce((sum, s) => sum + s.wordCount, 0);
  const avgWordsPerSentence =
    sentences.length > 0 ? Math.round((totalWords / sentences.length) * 10) / 10 : 0;

  const cefrRank: Record<'A1–A2' | 'B1' | 'B2' | 'C1–C2', number> = {
    'A1–A2': 1,
    B1: 2,
    B2: 3,
    'C1–C2': 4,
  };
  const avgRank =
    sentences.length > 0
      ? sentences.reduce((sum, s) => sum + cefrRank[s.estimatedCefr], 0) / sentences.length
      : 1;

  const overallCefr: TextAnalysisReport['overallCefr'] =
    avgRank >= 3.4 ? 'C1–C2' : avgRank >= 2.5 ? 'B2' : avgRank >= 1.7 ? 'B1' : 'A1–A2';

  return {
    totalSentences: sentences.length,
    totalWords,
    avgWordsPerSentence,
    overallCefr,
    uniqueGlossaryTerms: Array.from(allGlossaryMap.values()),
    uniqueAwlWords: Array.from(allAwlMap.values()),
    sentences,
    referencedBibIds: Array.from(bibSet),
  };
}

/* ========================================================================= */
/* 2. WRITING & ACADEMIC TONE REVIEWER (ZERO-API DETERMINISTIC ENGINE)       */
/* ========================================================================= */

interface WritingRule {
  id: string;
  category: WritingIssue['category'];
  severity: WritingIssue['severity'];
  regex: RegExp;
  suggestionEn: string;
  explanationFa: string;
  explanationEn: string;
  sourceBibId: string;
}

const WRITING_RULES: WritingRule[] = [
  /* Grammar & Civil-Student Pitfalls */
  {
    id: 'wr_uncountable_equipments',
    category: 'grammar',
    severity: 'error',
    regex: /\b(equipments|informations|researches|advices|evidences)\b/gi,
    suggestionEn: 'equipment / information / research / advice / evidence (uncountable)',
    explanationFa:
      'واژگان equipment، information، research و evidence در انگلیسی غیرقابل‌شمارش‌اند و هرگز «s» جمع نمی‌گیرند.',
    explanationEn:
      'These engineering/academic nouns are uncountable in English and never take a plural "-s".',
    sourceBibId: 'bib_swan_peu',
  },
  {
    id: 'wr_depend_of',
    category: 'grammar',
    severity: 'error',
    regex: /\bdepend(s|ed|ing)?\s+of\b/gi,
    suggestionEn: 'depend(s) on',
    explanationFa:
      'حرف اضافه صحیح فعل «depend» همیشه «on» است (نه «of»). همچنین با فاعل مفرد (مثل strength) شکل «depends on» لازم است.',
    explanationEn: 'The verb "depend" always collocates with the preposition "on", never "of".',
    sourceBibId: 'bib_murphy_egiu',
  },
  {
    id: 'wr_discuss_about',
    category: 'grammar',
    severity: 'error',
    regex: /\bdiscuss(es|ed|ing)?\s+about\b/gi,
    suggestionEn: 'discuss [topic] (omit "about")',
    explanationFa:
      'فعل «discuss» متعدی است و مستقیم به مفعول می‌چسبد؛ آوردن «about» پس از آن خطای رایج است.',
    explanationEn: '"Discuss" is transitive and takes a direct object without "about".',
    sourceBibId: 'bib_swan_peu',
  },
  {
    id: 'wr_comma_that',
    category: 'grammar',
    severity: 'error',
    regex: /,\s+that\s+(is|are|was|were|can|may|will|has|have|causes?|reduces?|increases?)\b/gi,
    suggestionEn: ', which ...',
    explanationFa:
      'پس از ویرگول در جملات موصولی غیرتوصیفی باید از «, which» استفاده شود و «, that» نادرست است.',
    explanationEn: 'Use ", which" (never ", that") in non-defining or sentential relative clauses after a comma.',
    sourceBibId: 'bib_murphy_egiu',
  },
  {
    id: 'wr_lowercase_i',
    category: 'grammar',
    severity: 'error',
    regex: /(?:^|\s)i(?=\s|'[a-z])/g,
    suggestionEn: 'I (always capitalized)',
    explanationFa:
      'ضمیر «I» در زبان انگلیسی در هر جای جمله باید با حرف بزرگ نوشته شود (و در نگارش علمی بهتر است به ساختار مجهول یا We/This study تبدیل شود).',
    explanationEn: 'The pronoun "I" is always capitalized; in engineering reports, prefer passive voice or "This study...".',
    sourceBibId: 'bib_ieee_writing',
  },
  {
    id: 'wr_double_comparative',
    category: 'grammar',
    severity: 'error',
    regex: /\bmore\s+(stronger|weaker|higher|lower|faster|slower|larger|smaller|stiffer|deeper)\b/gi,
    suggestionEn: 'stronger / higher / stiffer (drop "more")',
    explanationFa:
      'صفات تفضیلی دارای پسوند «-er» هم‌زمان با «more» نمی‌آیند (مثلاً stronger صحیح است، نه more stronger).',
    explanationEn: 'Avoid double comparatives: use "-er" alone without "more".',
    sourceBibId: 'bib_murphy_egiu',
  },
  {
    id: 'wr_consist_from',
    category: 'grammar',
    severity: 'error',
    regex: /\bconsist(s|ed|ing)?\s+(from|in)\b/gi,
    suggestionEn: 'consist(s) of',
    explanationFa:
      'برای بیان اجزای تشکیل‌دهنده یک سازه یا مصالح از «consist of» استفاده می‌شود.',
    explanationEn: 'Use "consist of" to list constituent components or materials.',
    sourceBibId: 'bib_collocations_in_use',
  },
  {
    id: 'wr_according_to_me',
    category: 'tone',
    severity: 'warning',
    regex: /\baccording to me\b/gi,
    suggestionEn: 'In my view / Based on the results',
    explanationFa:
      'عبارت «according to me» در انگلیسی طبیعی نیست؛ در متون علمی از «Based on the experimental results» استفاده کنید.',
    explanationEn: '"According to me" is non-idiomatic; cite evidence with "Based on the results..." instead.',
    sourceBibId: 'bib_swales_feak',
  },

  /* Academic Tone & Contractions */
  {
    id: 'wr_contractions',
    category: 'tone',
    severity: 'warning',
    regex: /\b(don't|doesn't|didn't|can't|won't|isn't|aren't|wasn't|weren't|haven't|hasn't|it's)\b/gi,
    suggestionEn: 'Use full forms (do not / cannot / is not / it is)',
    explanationFa:
      'در مقالات، گزارش‌های آزمایشگاهی و ایمیل‌های رسمی دانشگاهی از شکل مخفف (don’t, can’t) استفاده نمی‌شود.',
    explanationEn: 'Expand contractions to full forms ("do not", "cannot") in formal academic and technical writing.',
    sourceBibId: 'bib_alley_craft',
  },
  {
    id: 'wr_informal_quantifiers',
    category: 'tone',
    severity: 'warning',
    regex: /\b(a lot of|lots of|very big|very good|very bad|stuff|kind of|really good)\b/gi,
    suggestionEn: 'substantial / considerable / significant / effective / adverse',
    explanationFa:
      'واژگان محاوره‌ای مانند «a lot of»، «very big» و «very good» دقت علمی ندارند؛ معادل‌های دقیق مهندسی مثل substantial یا effective را جایگزین کنید.',
    explanationEn: 'Replace vague colloquialisms ("a lot of", "very good") with precise academic modifiers ("substantial", "effective").',
    sourceBibId: 'bib_avu_cambridge',
  },

  /* Overclaiming / Hedging */
  {
    id: 'wr_overclaiming',
    category: 'hedging',
    severity: 'warning',
    regex: /\b(always proves?|proves?\s+100%|definitely proves?|beyond any doubt|100%\s+certain|obviously)\b/gi,
    suggestionEn: 'suggests that / indicates that / under the tested conditions',
    explanationFa:
      'در نگارش علمی از ادعاهای مطلق (always proves / 100%) پرهیز کنید و از بیان محتاطانه (Hedging) با suggest یا indicate استفاده نمایید.',
    explanationEn: 'Scientific conclusions should use calibrated hedging ("suggests", "indicates") rather than absolute overclaims.',
    sourceBibId: 'bib_swales_feak',
  },
];

const CONNECTOR_REGEX =
  /\b(however|therefore|consequently|furthermore|moreover|although|whereas|in addition|nevertheless|nonetheless|as a result|in contrast|subsequently|thereby)\b/gi;

export function reviewEnglishWritingDraft(rawDraft: string): WritingReviewReport {
  const cleaned = rawDraft.trim();
  const sentences = splitEnglishSentences(cleaned);
  const wordCount = countWords(cleaned);
  const sentenceCount = sentences.length;
  const avgWordsPerSentence =
    sentenceCount > 0 ? Math.round((wordCount / sentenceCount) * 10) / 10 : 0;

  const issues: WritingIssue[] = [];
  const bibSet = new Set<string>(['bib_swales_feak', 'bib_alley_craft']);

  for (const rule of WRITING_RULES) {
    const matches = cleaned.match(rule.regex);
    if (matches && matches.length > 0) {
      const uniqueMatches = Array.from(new Set(matches.map((m) => m.trim()))).slice(0, 3);
      issues.push({
        id: rule.id,
        category: rule.category,
        severity: rule.severity,
        matchedText: uniqueMatches.join(' , '),
        suggestionEn: rule.suggestionEn,
        explanationFa: rule.explanationFa,
        explanationEn: rule.explanationEn,
        sourceBibId: rule.sourceBibId,
      });
      bibSet.add(rule.sourceBibId);
    }
  }

  // Cohesion & sentence length checks
  const connectorMatches = cleaned.match(CONNECTOR_REGEX) ?? [];
  const connectorCount = connectorMatches.length;

  if (sentenceCount >= 3 && connectorCount === 0) {
    issues.push({
      id: 'wr_low_cohesion',
      category: 'cohesion',
      severity: 'suggestion',
      matchedText: `${sentenceCount} sentences`,
      suggestionEn: 'Add logical signposts (However, Consequently, Although, Furthermore)',
      explanationFa:
        'در پاراگراف‌های ۳ جمله‌ای یا بیشتر، استفاده از ۱ تا ۲ ربط‌دهنده منطقی (However / Consequently / Although) انسجام متن علمی را به‌شدت تقویت می‌کند.',
      explanationEn:
        'Multi-sentence technical paragraphs read much more coherently with 1–2 explicit discourse markers (However, Consequently).',
      sourceBibId: 'bib_swales_feak',
    });
  }

  if (avgWordsPerSentence > 28) {
    issues.push({
      id: 'wr_long_sentences',
      category: 'cohesion',
      severity: 'suggestion',
      matchedText: `Avg ${avgWordsPerSentence} words/sentence`,
      suggestionEn: 'Split sentences exceeding ~25 words into two focused clauses',
      explanationFa:
        'میانگین طول جملات شما بالاست؛ شکستن جملات بیش از ۲۵ کلمه باعث شفافیت بیشتر گزارش فنی می‌شود (توصیه IEEE و Michael Alley).',
      explanationEn:
        'Average sentence length exceeds 28 words; splitting dense clauses improves technical readability.',
      sourceBibId: 'bib_alley_craft',
    });
  }

  // Passive voice ratio check
  const passiveSentences = sentences.filter((s) =>
    detectGrammaticalStructures(s).some((st) => st.id === 'struct_passive')
  ).length;
  const passiveSentencePercent =
    sentenceCount > 0 ? Math.round((passiveSentences / sentenceCount) * 100) : 0;

  // Identify real strengths
  const strengthsFa: string[] = [];
  const strengthsEn: string[] = [];

  if (issues.filter((i) => i.severity === 'error').length === 0 && wordCount >= 12) {
    strengthsFa.push('هیچ‌یک از خطاهای رایج گرامری و اسامی غیرقابل‌شمارش مهندسی در متن مشاهده نشد.');
    strengthsEn.push('Zero common engineering grammar or uncountable-noun pitfalls detected.');
  }
  if (connectorCount > 0) {
    strengthsFa.push(`استفاده مناسب از ${connectorCount} ربط‌دهنده منطقی برای انسجام پاراگراف.`);
    strengthsEn.push(`Effective cohesion using ${connectorCount} academic discourse marker(s).`);
  }
  if (sentences.some((s) => detectGrammaticalStructures(s).some((st) => st.id === 'struct_hedging'))) {
    strengthsFa.push('بهره‌گیری صحیح از بیان محتاطانه علمی (Hedging) به‌جای ادعاهای مطلق.');
    strengthsEn.push('Appropriate use of academic hedging to calibrate engineering claims.');
  }
  if (passiveSentencePercent >= 20 && passiveSentencePercent <= 70) {
    strengthsFa.push(`توازن مناسب ساختار مجهول علمی (${passiveSentencePercent}٪ جملات).`);
    strengthsEn.push(`Balanced scientific passive voice usage (${passiveSentencePercent}% of sentences).`);
  }

  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const warningCount = issues.filter((i) => i.severity === 'warning').length;

  let registerSummaryFa = 'پاراگراف شما ساختار و لحن علمی مناسبی دارد.';
  let registerSummaryEn = 'Your draft shows clean academic register and technical clarity.';
  if (errorCount > 0) {
    registerSummaryFa = `${errorCount} خطای گرامری و ${warningCount} نکته لحن آکادمیک شناسایی شد که با اصلاح آن‌ها کیفیت متن به‌طور محسوسی ارتقا می‌یابد.`;
    registerSummaryEn = `${errorCount} grammar error(s) and ${warningCount} academic-tone warning(s) identified for targeted revision.`;
  } else if (warningCount > 0) {
    registerSummaryFa = `گرامر پایه مناسب است، اما ${warningCount} نکته در لحن رسمی و بیان محتاطانه علمی برای ارتقای متن پیشنهاد می‌شود.`;
    registerSummaryEn = `Core grammar looks solid, with ${warningCount} academic tone/hedging refinement(s) recommended.`;
  }

  return {
    wordCount,
    sentenceCount,
    avgWordsPerSentence,
    passiveSentencePercent,
    connectorCount,
    registerSummaryFa,
    registerSummaryEn,
    issues,
    strengthsFa,
    strengthsEn,
    referencedBibIds: Array.from(bibSet),
  };
}

/* ========================================================================= */
/* 3. GRAMMAR SEARCH & CONFUSABLE CIVIL TERMS COMPARATOR                     */
/* ========================================================================= */

export function filterGrammarTopics(
  query: string,
  topics: GrammarCoachTopic[] = COACH_GRAMMAR_TOPICS
): GrammarCoachTopic[] {
  const q = query.trim().toLowerCase();
  if (!q) return topics;
  return topics.filter(
    (t) =>
      t.titleFa.toLowerCase().includes(q) ||
      t.titleEn.toLowerCase().includes(q) ||
      t.simpleRuleFa.toLowerCase().includes(q) ||
      t.formulaEn.toLowerCase().includes(q) ||
      t.keywords.some((kw) => kw.toLowerCase().includes(q))
  );
}

export function extractConfusableComparisons(
  query = '',
  glossary: CivilEnglishTerm[] = FAC13_CIVIL_GLOSSARY
): ConfusableComparisonItem[] {
  const q = query.trim().toLowerCase();
  const list: ConfusableComparisonItem[] = [];

  for (const term of glossary) {
    if (!term.confusableWith || term.confusableWith.length === 0) continue;
    for (let i = 0; i < term.confusableWith.length; i++) {
      const c = term.confusableWith[i];
      const item: ConfusableComparisonItem = {
        id: `${term.id}__vs__${i}`,
        primaryTerm: term,
        confusableTermName: c.term,
        differenceFa: c.differenceFa,
        differenceEn: c.differenceEn,
      };
      if (!q) {
        list.push(item);
      } else {
        const hay = `${term.term} ${term.persianEquivalent} ${c.term} ${c.differenceFa} ${c.differenceEn}`.toLowerCase();
        if (hay.includes(q)) list.push(item);
      }
    }
  }
  return list;
}
