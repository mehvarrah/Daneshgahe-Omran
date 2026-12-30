import {normalizeSearchText} from './shortcuts_filter';
import type {
  CivilFactItem,
  ConceptSubDeck,
  EnglishVaultCategory,
  EnglishVaultItem,
  FormulaItem,
  FormulaMemoryState,
  FormulaSubjectDeck,
  MathSubDeck,
  MathVaultItem,
  MemoryArcadeProgress,
  MemoryDeckFilter,
  MemoryDomain,
  MemoryGameKind,
  MemoryItemMastery,
  MentalCalcItem,
  MentalSubDeck,
  RepeatedQuestionGroup,
  ShortcutItem,
  ShortcutKind,
  ShortcutSubDeck,
  SubjectId,
} from '../../contracts/konkoor_reverse';
import { ENGLISH_VAULT_CATEGORY_META } from '../../data/konkoor_reverse/english_vault';
import { SUBJECT_MAP } from '../../data/konkoor_reverse/exam_meta';

export type MemoryCardKind = 'english' | 'math' | 'mental' | 'formula' | 'shortcut' | 'concept';

export interface MemoryGameCard {
  id: string;
  kind: MemoryCardKind;
  deckCategory:
    | EnglishVaultCategory
    | MathSubDeck
    | MentalSubDeck
    | 'formulas'
    | ShortcutSubDeck
    | ConceptSubDeck;
  formulaSubject?: Exclude<SubjectId, 'english'>;
  mathSubDeck?: MathSubDeck;
  mentalSubDeck?: MentalSubDeck;
  shortcutSubDeck?: ShortcutSubDeck;
  conceptSubDeck?: ConceptSubDeck;
  badgeLabelFa: string;
  difficulty: 'medium' | 'hard';
  /** Main front prompt (English word/idiom/grammar, Formula title, Shortcut title, or Code rule). */
  frontTitle: string;
  /** Optional KaTeX latex for formulas/shortcuts/concepts. */
  latex?: string;
  /** Optional phonetic hint for English items. */
  pronunciation?: string;
  /** Part of speech or engineering subject label. */
  subLabel: string;
  /** Compact match-tile face (English term, LaTeX, or prompt title). */
  matchLeftText: string;
  matchLeftIsLatex: boolean;
  matchLeftLtr: boolean;
  /** Compact right-side Persian answer for Match Madness & Blitz. */
  matchRightText: string;
  /** Full Persian meaning / intuition. */
  meaningFa: string;
  /** Sticky mnemonic hook. */
  memoryHookFa: string;
  /** Classic Konkoor exam trap. */
  trapFa: string;
  /** Example sentence (English) or ELI5 / quick example. */
  exampleText: string;
  exampleLtr: boolean;
  /** Optional hand-authored true statement for True-or-Trap game. */
  trueStatementFa?: string;
  /** Optional hand-authored false Sanjesh trap statement for True-or-Trap game. */
  falseTrapStatementFa?: string;
  /** Cloze sentence containing `_____`. */
  clozePrompt: string;
  clozePromptLtr: boolean;
  clozeAnswer: string;
  clozeAnswerIsLatex: boolean;
  clozeAnswerLtr: boolean;
  clozeDistractors: [string, string, string];
  /** Target string for Spell Forge (English term or clean tokens). */
  spellTarget: string;
  spellMode: 'letters' | 'words' | 'formula_tokens';
  spellHintFa: string;
  seenYears: number[];
  synonyms?: string[];
  antonyms?: string[];
  /** Present when card originates from KONKOOR_FORMULAS so wins can sync Leitner boxes. */
  sourceFormulaId?: string;
  /** Raw English speech text when pronounceable. */
  speechText?: string;
}

export interface MemoryGameMeta {
  id: MemoryGameKind;
  titleFa: string;
  subtitleEn: string;
  taglineFa: string;
  howToFa: string;
  idealForFa: string;
  estimatedSec: number;
  accentHex: string;
}

export const MEMORY_GAME_CATALOG: readonly MemoryGameMeta[] = [
  {
    id: 'true_or_trap',
    titleFa: 'درست یا تله؟',
    subtitleEn: 'True or Trap',
    taglineFa: 'ادعا را بسنج و تله را از پاسخ درست تشخیص بده.',
    howToFa: 'اگر ادعا درست است کلید ۲ یا جهت راست، و برای تله کلید ۱ یا جهت چپ را بزن.',
    idealForFa: 'یادگیری راحت با گوشی + ضدتله شدن',
    estimatedSec: 35,
    accentHex: '#F43F5E',
  },
  {
    id: 'match_madness',
    titleFa: 'جفت‌سازی برق‌آسا',
    subtitleEn: 'Match Madness',
    taglineFa: 'در سه مرحله، هر سؤال را به پاسخ درستش وصل کن.',
    howToFa: 'از هر ستون یک کارت انتخاب کن. پاسخ‌های درست پیاپی امتیاز بیشتری دارند.',
    idealForFa: 'تثبیت سریع معنا، عدد و معادله',
    estimatedSec: 45,
    accentHex: '#0EA5E9',
  },
  {
    id: 'lightning_blitz',
    titleFa: 'رگبار ۴گزینه‌ای',
    subtitleEn: 'Speed Review',
    taglineFa: 'با ۳ جان و یک کمک ۵۰/۵۰، تا ۱۰ سؤال را جواب بده.',
    howToFa: 'برای هر سؤال ۱۴ ثانیه وقت داری. برای تمرین بدون محدودیت روی ساعت بزن.',
    idealForFa: 'سرعت واکنش سر جلسه کنکور',
    estimatedSec: 60,
    accentHex: '#F59E0B',
  },
  {
    id: 'cloze_builder',
    titleFa: 'جای‌خالی و کلوز',
    subtitleEn: 'Cloze Builder',
    taglineFa: 'جای خالی جملات واقعی کنکور، قوانین آیین‌نامه و روابط را پر کن',
    howToFa: 'جملهٔ کلوز را بخوان و دقیق‌ترین تکه را داخل جای خالی بنشان.',
    idealForFa: 'کلوزتست، آیین‌نامه، میان‌بُر و فرمول',
    estimatedSec: 70,
    accentHex: '#8B5CF6',
  },
  {
    id: 'swipe_flash',
    titleFa: 'فلش‌کارت هوشمند',
    subtitleEn: 'Smart Flip',
    taglineFa: 'مرور لم‌داده با تلفظ صوتی، تلهٔ طراح و ترفند حفظ فوری',
    howToFa: 'برای دیدن جواب روی کارت بزن. برای «بلدم» به راست و برای «مرور دوباره» به چپ بکش.',
    idealForFa: 'مرور قبل خواب + یادگیری تله‌ها',
    estimatedSec: 50,
    accentHex: '#10B981',
  },
  {
    id: 'spell_forge',
    titleFa: 'واژه‌چین و رمزساز',
    subtitleEn: 'Word & Token Forge',
    taglineFa: 'حروف یا کلیدواژه‌های به هم ریخته را بچین تا در حافظه قفل شود',
    howToFa: 'کاشی‌ها را بچین یا پاسخ انگلیسی را بنویس. راهنما هر بار یک جایگاه را اصلاح می‌کند.',
    idealForFa: 'تسلط ۱۰۰٪ روی املا و کلیدواژه‌ها',
    estimatedSec: 75,
    accentHex: '#EC4899',
  },
] as const;

export interface MatchTile {
  tileId: string;
  pairId: string;
  text: string;
  isLatex: boolean;
  ltr: boolean;
  speechText?: string;
}

export interface MatchWave {
  leftTiles: MatchTile[];
  rightTiles: MatchTile[];
  cardsById: Record<string, MemoryGameCard>;
}

export interface BlitzOption {
  cardId: string;
  label: string;
  isLatex: boolean;
  ltr: boolean;
  isCorrect: boolean;
}

export interface BlitzQuestion {
  card: MemoryGameCard;
  promptMode: 'term_to_meaning' | 'meaning_to_formula';
  options: BlitzOption[];
}

export interface ClozeOption {
  id: string;
  label: string;
  isLatex: boolean;
  ltr: boolean;
  isCorrect: boolean;
}

export interface ClozeQuestion {
  card: MemoryGameCard;
  beforeBlank: string;
  afterBlank: string;
  options: ClozeOption[];
}

export interface TrueOrTrapQuestion {
  card: MemoryGameCard;
  mode: 'statement' | 'pair_claim';
  /** Populated in `statement` mode: a full Persian sentence that is either 100% true or a Sanjesh trap. */
  statementText?: string;
  /** Populated in `pair_claim` mode: front prompt (term, latex, or title). */
  promptText?: string;
  promptIsLatex?: boolean;
  promptLtr?: boolean;
  /** Populated in `pair_claim` mode: claimed meaning/answer (true or decoy). */
  claimedText?: string;
  isTrue: boolean;
  /** Exact correct truth shown immediately after answering. */
  correctTruthFa: string;
  /** Memorable explanation (memoryHook when true, trap warning when false). */
  explanationFa: string;
}

export interface SpellToken {
  id: string;
  value: string;
}

export interface SpellChallenge {
  card: MemoryGameCard;
  targetTokens: string[];
  scrambledTiles: SpellToken[];
  expectedNormalized: string;
  joiner: string;
}

export interface VaultCategorySummary {
  filter: MemoryDeckFilter;
  labelFa: string;
  shortLabelFa: string;
  total: number;
  mastered: number;
}

export interface QuickApproximationData {
  expr: string;
  value: string;
  note: string;
}

export interface QuickUnitConversionData {
  from: string;
  to: string;
  tip: string;
}

export function createEmptyMemoryArcadeProgress(): MemoryArcadeProgress {
  return {
    xp: 0,
    streak: 0,
    bestCombo: 0,
    gamesCompleted: 0,
    bestScores: {},
    itemMastery: {},
  };
}

/** Fisher-Yates shuffle supporting deterministic RNG in tests. */
export function shuffleItems<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function compactText(raw: string, maxLen: number): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  // Avoid cutting inside a $...$ math span
  let cut = clean.slice(0, maxLen - 1);
  const dollarCount = (cut.match(/\$/g) ?? []).length;
  if (dollarCount % 2 === 1) {
    const lastDollar = cut.lastIndexOf('$');
    if (lastDollar > 8) {
      cut = cut.slice(0, lastDollar);
    }
  }
  return `${cut.trim()}…`;
}

function stripEmphasis(raw: string): string {
  return raw.replace(/\*\*/g, '').replace(/\*/g, '').trim();
}

function compactFormulaMatchMeaning(formula: FormulaItem): string {
  return compactText(formula.title, 44);
}

function cleanSpeechTerm(item: EnglishVaultItem): string | undefined {
  if (item.category === 'grammar') {
    return item.clozeAnswer.length <= 48 ? item.clozeAnswer : undefined;
  }
  return item.term
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\.{2,}|…/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function englishSpellTarget(item: EnglishVaultItem): { target: string; mode: 'letters' | 'words' } {
  const raw = (
    item.category === 'grammar'
      ? item.clozeAnswer
      : item.term.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s*\/\s*.+$/, '')
  )
    .replace(/\.{2,}|…/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = raw.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return { target: words.join(' '), mode: 'words' };
  }
  return { target: raw, mode: 'letters' };
}

function formulaSpellTokens(formula: FormulaItem): string[] {
  const paramNames = formula.parameters
    .slice(0, 4)
    .map((p) => p.name.trim())
    .filter((name) => name.length > 0 && name.length <= 28);
  if (paramNames.length >= 2) return paramNames;
  const words = formula.title.split(/\s+/).filter((w) => w.length > 1);
  return words.slice(0, 4);
}

function persianPhraseTokens(text: string, fallback: string): string[] {
  const cleaned = stripEmphasis(text)
    .replace(/\$[^$]*\$/g, ' ')
    .replace(/[()«»:,،؛.!?؟/\\\-–—+]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = cleaned.split(' ').filter((w) => w.length >= 2);
  const unique: string[] = [];
  for (const w of words) {
    if (!unique.includes(w)) unique.push(w);
    if (unique.length >= 4) break;
  }
  if (unique.length >= 2) return unique;
  const fbWords = stripEmphasis(fallback)
    .replace(/\$[^$]*\$/g, ' ')
    .replace(/[()«»:,،؛.!?؟/\\\-–—+]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
  for (const w of fbWords) {
    if (!unique.includes(w)) unique.push(w);
    if (unique.length >= 3) break;
  }
  return unique.length > 0 ? unique : ['نکته', 'کنکور'];
}

function pickDistinctStrings(
  pool: readonly string[],
  exclude: string,
  startIdx: number,
  count = 3
): [string, string, string] {
  const out: string[] = [];
  const normEx = exclude.trim().toLowerCase();
  if (pool.length > 0) {
    for (let step = 0; step < pool.length * 2 && out.length < count; step++) {
      const candidate = pool[(startIdx + step * 3 + 1) % pool.length]?.trim() ?? '';
      if (!candidate) continue;
      const normC = candidate.toLowerCase();
      if (normC === normEx) continue;
      if (out.some((x) => x.toLowerCase() === normC)) continue;
      out.push(candidate);
    }
  }
  const fallbacks = ['حالت عکس این رابطه', 'وابسته به نوع خاک', 'بدون تغییر می‌ماند'];
  let fi = 0;
  while (out.length < count) {
    out.push(fallbacks[fi % fallbacks.length]);
    fi++;
  }
  return [out[0], out[1], out[2]];
}

const SHORTCUT_KIND_TO_SUBDECK: Record<ShortcutKind, ShortcutSubDeck> = {
  trick: 'sc_trick',
  trap: 'sc_trap',
  conversion: 'sc_conversion',
  formula: 'sc_formula',
};

const SHORTCUT_KIND_BADGE: Record<ShortcutKind, string> = {
  trick: 'راه‌حل سریع',
  trap: 'تلهٔ طراح',
  conversion: 'تقریب و واحد',
  formula: 'فرمول طلایی',
};

const SHORTCUT_CAT_LABEL: Record<string, string> = {
  general: 'محاسبات سریع',
  english: 'زبان',
  math: 'ریاضیات',
  solids: 'جامدات و تحلیل',
  geotech: 'خاک و پی',
  fluids: 'سیالات',
  design: 'بتن، فولاد و راه',
};

/** Convert extracted English vault items into playable English-only memory cards. */
export function buildEnglishMemoryCards(
  englishItems: readonly EnglishVaultItem[]
): MemoryGameCard[] {
  return englishItems.map((item) => {
    const meta = ENGLISH_VAULT_CATEGORY_META[item.category];
    const spell = englishSpellTarget(item);
    return {
      id: item.id,
      kind: 'english',
      deckCategory: item.category,
      badgeLabelFa: meta.shortFa,
      difficulty: item.difficulty,
      frontTitle: item.term,
      pronunciation: item.pronunciation,
      subLabel: item.pos,
      matchLeftText: item.term,
      matchLeftIsLatex: false,
      matchLeftLtr: true,
      matchRightText: item.meaningFa,
      meaningFa: item.meaningFa,
      memoryHookFa: item.memoryHookFa,
      trapFa: item.trapFa,
      exampleText: item.exampleEn,
      exampleLtr: true,
      clozePrompt: item.clozeSentenceEn,
      clozePromptLtr: true,
      clozeAnswer: item.clozeAnswer,
      clozeAnswerIsLatex: false,
      clozeAnswerLtr: true,
      clozeDistractors: item.clozeDistractors,
      spellTarget: spell.target,
      spellMode: spell.mode,
      spellHintFa: `${item.meaningFa} — ${item.memoryHookFa}`,
      seenYears: item.seenYears,
      synonyms: item.synonyms,
      antonyms: item.antonyms,
      speechText: cleanSpeechTerm(item),
    };
  });
}

/** Convert zero-pen-and-paper Konkoor Mathematics items into playable Math-only cards. */
export function buildMathMemoryCards(
  mathItems: readonly MathVaultItem[]
): MemoryGameCard[] {
  return mathItems.map((item) => {
    const tokens = persianPhraseTokens(item.answerFa, item.titleFa);
    return {
      id: item.id,
      kind: 'math',
      deckCategory: item.subDeck,
      mathSubDeck: item.subDeck,
      badgeLabelFa: item.topicLabelFa,
      difficulty: item.difficulty,
      frontTitle: item.titleFa,
      latex: item.latex,
      subLabel: `${item.topicLabelFa} · ریاضی بی‌قلم`,
      matchLeftText: item.latex,
      matchLeftIsLatex: true,
      matchLeftLtr: true,
      matchRightText: item.answerFa,
      meaningFa: `${item.answerFa} — ${item.detailFa}`,
      memoryHookFa: item.memoryHookFa,
      trapFa: item.trapFa,
      exampleText: item.trueStatementFa,
      exampleLtr: false,
      trueStatementFa: item.trueStatementFa,
      falseTrapStatementFa: item.falseTrapStatementFa,
      clozePrompt: item.clozePromptFa,
      clozePromptLtr: false,
      clozeAnswer: item.clozeAnswer,
      clozeAnswerIsLatex: item.clozeAnswerIsLatex,
      clozeAnswerLtr: item.clozeAnswerIsLatex,
      clozeDistractors: item.clozeDistractors,
      spellTarget: tokens.join(' | '),
      spellMode: 'formula_tokens',
      spellHintFa: `کلیدواژه‌های نکتهٔ «${compactText(stripEmphasis(item.titleFa), 42)}» را بچین.`,
      seenYears: item.seenYears,
    };
  });
}

/** Convert zero-pen-and-paper Konkoor mental calculation & scaling drills into playable cards. */
export function buildMentalCalcMemoryCards(
  mentalItems: readonly MentalCalcItem[]
): MemoryGameCard[] {
  return mentalItems.map((item) => {
    const tokens = persianPhraseTokens(item.answerFa, item.topicLabelFa);
    return {
      id: item.id,
      kind: 'mental',
      deckCategory: item.subDeck,
      mentalSubDeck: item.subDeck,
      badgeLabelFa: item.topicLabelFa,
      difficulty: item.difficulty,
      frontTitle: item.promptFa,
      latex: item.latex,
      subLabel: `${item.topicLabelFa} · محاسبهٔ ذهنی`,
      matchLeftText: item.latex ?? compactText(item.promptFa, 56),
      matchLeftIsLatex: Boolean(item.latex),
      matchLeftLtr: Boolean(item.latex),
      matchRightText: item.answerFa,
      meaningFa: `${item.answerFa} — ${item.threeSecondTrickFa}`,
      memoryHookFa: item.threeSecondTrickFa,
      trapFa: item.trapFa,
      exampleText: item.trueStatementFa,
      exampleLtr: false,
      trueStatementFa: item.trueStatementFa,
      falseTrapStatementFa: item.falseTrapStatementFa,
      clozePrompt: item.clozePromptFa,
      clozePromptLtr: false,
      clozeAnswer: item.answerFa,
      clozeAnswerIsLatex: false,
      clozeAnswerLtr: false,
      clozeDistractors: item.distractorsFa,
      spellTarget: tokens.join(' | '),
      spellMode: 'formula_tokens',
      spellHintFa: `کلیدواژهٔ جواب ذهنی «${compactText(stripEmphasis(item.topicLabelFa), 40)}» را بچین.`,
      seenYears: item.seenYears,
    };
  });
}

/** Convert extracted Konkoor formulas into playable Formula-only memory cards. */
export function buildFormulaMemoryCards(
  formulas: readonly FormulaItem[]
): MemoryGameCard[] {
  return formulas.map((formula, idx) => {
    const subjectMeta = SUBJECT_MAP[formula.subject];
    const sameSubject = formulas.filter((f) => f.id !== formula.id && f.subject === formula.subject);
    const otherPool = formulas.filter((f) => f.id !== formula.id && f.subject !== formula.subject);
    const pool = [...sameSubject, ...otherPool];
    const pick = (offset: number) => pool[(idx * 3 + offset) % pool.length]?.latex ?? 'F = ma';
    const d1 = pick(0);
    const d2 = pick(1);
    const d3 = pick(2);
    const tokens = formulaSpellTokens(formula);

    return {
      id: `fm:${formula.id}`,
      kind: 'formula',
      deckCategory: 'formulas',
      formulaSubject: formula.subject,
      badgeLabelFa: subjectMeta ? `فرمول ${subjectMeta.shortName}` : 'فرمول کنکور',
      difficulty: formula.importance === 'critical' ? 'hard' : 'medium',
      frontTitle: formula.title,
      latex: formula.latex,
      subLabel: `${subjectMeta?.shortName ?? formula.subject} · ${formula.category}`,
      matchLeftText: formula.latex,
      matchLeftIsLatex: true,
      matchLeftLtr: true,
      matchRightText: compactFormulaMatchMeaning(formula),
      meaningFa: `${formula.title} — ${formula.eli5}`,
      memoryHookFa: formula.memoryHook,
      trapFa: formula.trap,
      exampleText: formula.quickExample ?? formula.eli5,
      exampleLtr: false,
      clozePrompt: `در مبحث «${formula.category}» برای «${formula.title}» (${formula.eli5})، رابطهٔ دقیق کنکوری عبارت است از: _____`,
      clozePromptLtr: false,
      clozeAnswer: formula.latex,
      clozeAnswerIsLatex: true,
      clozeAnswerLtr: true,
      clozeDistractors: [d1, d2, d3],
      spellTarget: tokens.join(' | '),
      spellMode: 'formula_tokens',
      spellHintFa: `پارامترهای کلیدی فرمول «${formula.title}» را به ترتیب معرفی کتابچه بچین.`,
      seenYears: formula.seenYears,
      sourceFormulaId: formula.id,
    };
  });
}

/**
 * Convert Konkoor shortcuts, mental approximations, and unit conversions
 * into a strictly separate Shortcuts-only deck (zero pen & paper needed).
 */
export function buildShortcutMemoryCards(
  shortcuts: readonly ShortcutItem[],
  approximations: readonly QuickApproximationData[],
  unitConversions: readonly QuickUnitConversionData[]
): MemoryGameCard[] {
  const formulaPool = shortcuts.filter((s) => Boolean(s.formula)).map((s) => s.formula as string);
  const titlePool = shortcuts.map((s) => compactText(stripEmphasis(s.title), 48));

  const shortcutCards: MemoryGameCard[] = shortcuts.map((item, idx) => {
    const subDeck = SHORTCUT_KIND_TO_SUBDECK[item.kind];
    const catLabel = SHORTCUT_CAT_LABEL[item.category] ?? item.category;
    const hasFormula = Boolean(item.formula && item.formula.trim().length > 0);
    const cleanSummary = compactText(stripEmphasis(item.summary), 56);
    const cleanTitle = compactText(stripEmphasis(item.title), 48);
    const clozeAnswer = hasFormula ? (item.formula as string) : cleanTitle;
    const clozeDistractors = hasFormula
      ? pickDistinctStrings(formulaPool, clozeAnswer, idx)
      : pickDistinctStrings(titlePool, clozeAnswer, idx);

    const spellTokens =
      item.keywords.length >= 2
        ? item.keywords.slice(0, 4)
        : persianPhraseTokens(item.title, item.summary);

    return {
      id: `sc:${item.id}`,
      kind: 'shortcut',
      deckCategory: subDeck,
      shortcutSubDeck: subDeck,
      badgeLabelFa: SHORTCUT_KIND_BADGE[item.kind],
      difficulty: item.frequencyTag === 'her-sal' ? 'hard' : 'medium',
      frontTitle: item.title,
      latex: item.formula,
      subLabel: `${catLabel} · ذخیره ${item.timeSavedSeconds} ثانیه`,
      matchLeftText: hasFormula ? (item.formula as string) : cleanTitle,
      matchLeftIsLatex: hasFormula,
      matchLeftLtr: hasFormula,
      matchRightText: hasFormula ? cleanTitle : cleanSummary,
      meaningFa: item.summary,
      memoryHookFa: `کی بزنیش؟ ${item.whenToUse}`,
      trapFa: item.example ? `مثال طلایی: ${item.example}` : item.whenToUse,
      exampleText: item.example ?? item.whenToUse,
      exampleLtr: false,
      clozePrompt: hasFormula
        ? `برای «${item.title}» (${compactText(item.whenToUse, 68)})، کلید سریع کنکوری برابر است با: _____`
        : `وقتی «${compactText(item.whenToUse, 74)}»، ترفند بی‌قلم کنکوری عبارت است از: _____`,
      clozePromptLtr: false,
      clozeAnswer,
      clozeAnswerIsLatex: hasFormula,
      clozeAnswerLtr: hasFormula,
      clozeDistractors,
      spellTarget: spellTokens.join(' | '),
      spellMode: 'formula_tokens',
      spellHintFa: `کلیدواژه‌های میان‌بُر «${cleanTitle}» را به ترتیب بچین.`,
      seenYears: item.frequencyTag === 'her-sal' ? [1403, 1404, 1405] : [1402, 1404],
    };
  });

  const approxValues = approximations.map((a) => a.value);
  const approxCards: MemoryGameCard[] = approximations.map((item, idx) => {
    const distractors = pickDistinctStrings(approxValues, item.value, idx);
    const wrongVal = distractors[0];
    return {
      id: `sc:approx-${idx}`,
      kind: 'shortcut',
      deckCategory: 'sc_conversion',
      shortcutSubDeck: 'sc_conversion',
      badgeLabelFa: 'تقریب ذهنی',
      difficulty: 'medium',
      frontTitle: `تقریب سریع $${item.expr}$`,
      latex: `${item.expr} \\approx ${item.value}`,
      subLabel: 'محاسبه بدون ماشین‌حساب',
      matchLeftText: item.expr,
      matchLeftIsLatex: true,
      matchLeftLtr: true,
      matchRightText: `${item.value} — ${item.note}`,
      meaningFa: `مقدار تقریبی سریع $${item.expr}$ در محاسبات کنکور برابر **$${item.value}$** است (${item.note}).`,
      memoryHookFa: `${item.note} ← همیشه ذهن خودت را روی ${item.value} قفل کن.`,
      trapFa: `به‌جای ${item.value} عدد ${wrongVal} را اشتباهی جاگذاری نکن؛ در گزینه‌های نزدیک کنکور اختلاف می‌سازد.`,
      exampleText: `$${item.expr} \\approx ${item.value}$ (${item.note})`,
      exampleLtr: false,
      trueStatementFa: `در محاسبات ذهنی بدون ماشین‌حساب، مقدار تقریبی $${item.expr}$ برابر با **$${item.value}$** است (${item.note}).`,
      falseTrapStatementFa: `در محاسبات ذهنی بدون ماشین‌حساب، مقدار تقریبی $${item.expr}$ برابر با **$${wrongVal}$** است.`,
      clozePrompt: `در محاسبات سریع کنکور (${item.note})، مقدار تقریبی $${item.expr}$ برابر است با: _____`,
      clozePromptLtr: false,
      clozeAnswer: item.value,
      clozeAnswerIsLatex: false,
      clozeAnswerLtr: true,
      clozeDistractors: distractors,
      spellTarget: [item.value, ...persianPhraseTokens(item.note, 'تقریب سریع')].slice(0, 3).join(' | '),
      spellMode: 'formula_tokens',
      spellHintFa: `مقدار تقریبی $${item.expr}$ و کلید آن را بچین.`,
      seenYears: [1401, 1403, 1405],
    };
  });

  const unitToPool = unitConversions.map((u) => u.to);
  const unitCards: MemoryGameCard[] = unitConversions.map((item, idx) => {
    const distractors = pickDistinctStrings(unitToPool, item.to, idx);
    const wrongTo = distractors[0];
    return {
      id: `sc:unit-${idx}`,
      kind: 'shortcut',
      deckCategory: 'sc_conversion',
      shortcutSubDeck: 'sc_conversion',
      badgeLabelFa: 'تبدیل واحد',
      difficulty: 'hard',
      frontTitle: `تبدیل واحد $${item.from}$`,
      latex: `${item.from} = ${item.to}`,
      subLabel: 'تبدیل واحد پرتکرار کنکور',
      matchLeftText: item.from,
      matchLeftIsLatex: true,
      matchLeftLtr: true,
      matchRightText: `$${item.to}$`,
      meaningFa: `تبدیل طلایی: $${item.from} = ${item.to}$ · ${item.tip}`,
      memoryHookFa: item.tip,
      trapFa: `تلهٔ ضریب ۱۰ و ۱۰۰۰! حواست باشد $${item.from}$ دقیقاً برابر $${item.to}$ است نه $${wrongTo}$.`,
      exampleText: item.tip,
      exampleLtr: false,
      trueStatementFa: `در تبدیل واحد مهندسی عمران: $${item.from}$ دقیقاً معادل **$${item.to}$** است (${item.tip}).`,
      falseTrapStatementFa: `در تبدیل واحد مهندسی عمران: $${item.from}$ معادل **$${wrongTo}$** است.`,
      clozePrompt: `در تبدیل واحدهای کنکور ارشد (${item.tip})، معادل دقیق $${item.from}$ برابر است با: _____`,
      clozePromptLtr: false,
      clozeAnswer: item.to,
      clozeAnswerIsLatex: true,
      clozeAnswerLtr: true,
      clozeDistractors: distractors,
      spellTarget: persianPhraseTokens(item.tip, 'تبدیل واحد کنکور').join(' | '),
      spellMode: 'formula_tokens',
      spellHintFa: `نکتهٔ طلایی تبدیل واحد $${item.from}$ را بچین.`,
      seenYears: [1402, 1404, 1405],
    };
  });

  return [...shortcutCards, ...approxCards, ...unitCards];
}

function cleanVerifiedAnswer(group: RepeatedQuestionGroup): string {
  const firstAns = group.occurrences.find((o) => o.verifiedAnswer)?.verifiedAnswer;
  if (firstAns) {
    const cleaned = firstAns
      .replace(/\s*\(گزینه\s*[۱۲۳۴1234][^)]*\)\s*/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (cleaned.length >= 4 && cleaned.length <= 54) {
      return cleaned;
    }
  }
  return compactText(stripEmphasis(group.takeaway), 52);
}

/**
 * Convert Civil Engineering Code Facts (44 items) + Verified Repeated Konkoor Questions (34 items)
 * into a strictly separate Concepts/Codes/Repeats track (78 zero-pen-and-paper cards).
 */
export function buildConceptMemoryCards(
  civilFacts: readonly CivilFactItem[],
  repeatedQuestions: readonly RepeatedQuestionGroup[]
): MemoryGameCard[] {
  const factCards: MemoryGameCard[] = civilFacts.map((fact) => {
    const tokens = persianPhraseTokens(fact.answerFa, fact.titleFa);
    return {
      id: fact.id,
      kind: 'concept',
      deckCategory: fact.subDeck,
      conceptSubDeck: fact.subDeck,
      badgeLabelFa: fact.subjectLabelFa,
      difficulty: fact.difficulty,
      frontTitle: fact.titleFa,
      latex: fact.latex,
      subLabel: `${fact.subjectLabelFa} · آیین‌نامه و مفهوم`,
      matchLeftText: fact.titleFa,
      matchLeftIsLatex: false,
      matchLeftLtr: false,
      matchRightText: fact.answerFa,
      meaningFa: `${fact.answerFa} — ${fact.detailFa}`,
      memoryHookFa: fact.memoryHookFa,
      trapFa: fact.trapFa,
      exampleText: fact.trueStatementFa,
      exampleLtr: false,
      trueStatementFa: fact.trueStatementFa,
      falseTrapStatementFa: fact.falseTrapStatementFa,
      clozePrompt: fact.clozePromptFa,
      clozePromptLtr: false,
      clozeAnswer: fact.clozeAnswerFa,
      clozeAnswerIsLatex: false,
      clozeAnswerLtr: false,
      clozeDistractors: fact.clozeDistractorsFa,
      spellTarget: tokens.join(' | '),
      spellMode: 'formula_tokens',
      spellHintFa: `کلیدواژه‌های پاسخ «${fact.titleFa}» را به ترتیب بچین.`,
      seenYears: fact.seenYears,
    };
  });

  const repeatAnswers = repeatedQuestions.map((g) => cleanVerifiedAnswer(g));
  const repeatCards: MemoryGameCard[] = repeatedQuestions.map((group, idx) => {
    const subjectMeta = SUBJECT_MAP[group.subject];
    const cleanAns = repeatAnswers[idx];
    const years = Array.from(new Set(group.occurrences.map((o) => o.year))).sort((a, b) => a - b);
    const yearsLabel = years.join(' و ');
    const distractors = pickDistinctStrings(repeatAnswers, cleanAns, idx);
    const cleanFormula = group.formula?.replace(/^\$|\$$/g, '').trim();
    const matchTag =
      group.matchType === 'exact'
        ? 'عیناً تکراری'
        : group.matchType === 'near-exact'
          ? 'تقریباً عینی'
          : 'الگوی تکراری';

    return {
      id: `rep:${group.id}`,
      kind: 'concept',
      deckCategory: 'concept_repeats',
      conceptSubDeck: 'concept_repeats',
      badgeLabelFa: `${matchTag} · ${subjectMeta?.shortName ?? group.subject}`,
      difficulty: group.matchType === 'exact' ? 'hard' : 'medium',
      frontTitle: group.title,
      latex: cleanFormula,
      subLabel: `تکرار در کنکور ${yearsLabel}`,
      matchLeftText: compactText(group.title, 48),
      matchLeftIsLatex: false,
      matchLeftLtr: false,
      matchRightText: cleanAns,
      meaningFa: `${cleanAns} — ${group.takeaway}`,
      memoryHookFa: group.shortComparison,
      trapFa: group.takeaway,
      exampleText: group.occurrences[0]?.excerpt ?? group.shortComparison,
      exampleLtr: Boolean(group.occurrences[0]?.excerptLtr),
      trueStatementFa: `در سوال تکراری کنکور (${yearsLabel}) دربارهٔ «${group.title}»، پاسخ و نکتهٔ کلیدی برابر است با: **${cleanAns}**.`,
      falseTrapStatementFa: `در سوال تکراری کنکور (${yearsLabel}) دربارهٔ «${group.title}»، پاسخ کلیدی سنجش «${distractors[0]}» است.`,
      clozePrompt: `سوال تکراری کنکور (${yearsLabel}) — در مبحث «${group.title}»، پاسخ یا کلید طلایی سنجش کدام است؟ _____`,
      clozePromptLtr: false,
      clozeAnswer: cleanAns,
      clozeAnswerIsLatex: false,
      clozeAnswerLtr: false,
      clozeDistractors: distractors,
      spellTarget: persianPhraseTokens(cleanAns, group.title).join(' | '),
      spellMode: 'formula_tokens',
      spellHintFa: `کلیدواژه‌های پاسخ تکراری «${compactText(group.title, 40)}» را بچین.`,
      seenYears: years,
    };
  });

  return [...factCards, ...repeatCards];
}

/** Combine English and Formula decks when unified analytics are needed. */
export function buildUnifiedMemoryCards(
  englishItems: readonly EnglishVaultItem[],
  formulas: readonly FormulaItem[]
): MemoryGameCard[] {
  return [...buildEnglishMemoryCards(englishItems), ...buildFormulaMemoryCards(formulas)];
}

export function getCardMasteryLevel(
  card: MemoryGameCard,
  itemMastery: Record<string, MemoryItemMastery>,
  formulaProgress?: Record<string, FormulaMemoryState>
): 0 | 1 | 2 | 3 {
  const arcadeLevel = itemMastery[card.id]?.level ?? 0;
  if (card.sourceFormulaId && formulaProgress?.[card.sourceFormulaId]) {
    const box = formulaProgress[card.sourceFormulaId].box;
    const formulaLevel = box >= 4 ? 3 : box >= 2 ? 2 : box >= 1 ? 1 : 0;
    return Math.max(arcadeLevel, formulaLevel) as 0 | 1 | 2 | 3;
  }
  return arcadeLevel;
}

export function isCardWeak(
  card: MemoryGameCard,
  itemMastery: Record<string, MemoryItemMastery>,
  formulaProgress?: Record<string, FormulaMemoryState>
): boolean {
  const entry = itemMastery[card.id];
  if (entry && entry.wrongCount > entry.correctCount) return true;
  if (entry && entry.wrongCount > 0 && entry.level < 3) return true;
  if (card.sourceFormulaId && formulaProgress?.[card.sourceFormulaId]) {
    const fp = formulaProgress[card.sourceFormulaId];
    if (fp.lapseCount > 0 && fp.box < 4) return true;
  }
  return getCardMasteryLevel(card, itemMastery, formulaProgress) < 2;
}

const FORMULA_DECK_TO_SUBJECT: Record<FormulaSubjectDeck, Exclude<SubjectId, 'english'>> = {
  formula_math: 'math',
  formula_solids: 'solids',
  formula_geotech: 'geotech',
  formula_fluids: 'fluids',
  formula_design: 'design',
};

export function filterMemoryCards(
  cards: readonly MemoryGameCard[],
  filter: MemoryDeckFilter,
  itemMastery: Record<string, MemoryItemMastery>,
  formulaProgress?: Record<string, FormulaMemoryState>,
  searchQuery = ''
): MemoryGameCard[] {
  const q = normalizeSearchText(searchQuery);
  const targetFormulaSubject =
    filter in FORMULA_DECK_TO_SUBJECT
      ? FORMULA_DECK_TO_SUBJECT[filter as FormulaSubjectDeck]
      : undefined;

  return cards.filter((card) => {
    if (filter === 'weak') {
      if (!isCardWeak(card, itemMastery, formulaProgress)) return false;
    } else if (targetFormulaSubject) {
      if (card.kind !== 'formula' || card.formulaSubject !== targetFormulaSubject) return false;
    } else if (filter !== 'all' && card.deckCategory !== filter) {
      return false;
    }

    if (!q) return true;
    const hay = normalizeSearchText([
      card.frontTitle,
      card.meaningFa,
      card.matchRightText,
      card.subLabel,
      card.badgeLabelFa,
      card.memoryHookFa,
      card.trapFa,
      card.clozeAnswer,
      ...(card.synonyms ?? []),
    ].join(' '));
    return hay.includes(q);
  });
}

/** Prioritize weaker / less-mastered cards when assembling a game session. */
export function selectPrioritizedDeck(
  deck: readonly MemoryGameCard[],
  itemMastery: Record<string, MemoryItemMastery>,
  formulaProgress: Record<string, FormulaMemoryState> | undefined,
  count: number,
  rng: () => number = Math.random
): MemoryGameCard[] {
  if (deck.length === 0) return [];
  const weighted = deck.map((card) => {
    const level = getCardMasteryLevel(card, itemMastery, formulaProgress);
    const entry = itemMastery[card.id];
    const wrongBias = entry ? Math.min(3, entry.wrongCount) * 0.45 : 0;
    const masteryPenalty = level * 0.55;
    const score = rng() * 1.4 + wrongBias - masteryPenalty;
    return { card, score };
  });
  weighted.sort((a, b) => b.score - a.score);
  return weighted.slice(0, Math.min(count, weighted.length)).map((w) => w.card);
}

export function buildMatchMadnessWave(
  deck: readonly MemoryGameCard[],
  waveSize = 5,
  rng: () => number = Math.random
): MatchWave {
  return makeMatchWave(shuffleItems(deck, rng), waveSize, rng);
}

/** Exhaust fresh cards before reusing earlier pairs in short or filtered decks. */
export function buildMatchMadnessRound(
  deck: readonly MemoryGameCard[],
  rng: () => number = Math.random
): MatchWave[] {
  const lastSeen = new Map<string, number>();
  return Array.from({length: 3}, (_, index) => {
    const pool = shuffleItems(deck, rng).sort((a, b) =>
      (lastSeen.get(a.id) ?? -1) - (lastSeen.get(b.id) ?? -1)
    );
    const wave = makeMatchWave(pool, 5, rng);
    for (const tile of wave.leftTiles) lastSeen.set(tile.pairId, index);
    return wave;
  });
}

function makeMatchWave(pool: MemoryGameCard[], waveSize: number, rng: () => number): MatchWave {
  const chosen: MemoryGameCard[] = [];
  const usedRight = new Set<string>();
  const usedLeft = new Set<string>();
  for (const card of pool) {
    if (chosen.length >= waveSize) break;
    const rk = normalizeSearchText(card.matchRightText);
    const lk = normalizeSearchText(card.matchLeftText);
    if (usedRight.has(rk) || usedLeft.has(lk)) continue;
    usedRight.add(rk);
    usedLeft.add(lk);
    chosen.push(card);
  }

  const cardsById: Record<string, MemoryGameCard> = {};
  const leftTiles: MatchTile[] = [];
  const rightTiles: MatchTile[] = [];

  for (const card of chosen) {
    cardsById[card.id] = card;
    leftTiles.push({
      tileId: `L:${card.id}`,
      pairId: card.id,
      text: card.matchLeftText,
      isLatex: card.matchLeftIsLatex,
      ltr: card.matchLeftLtr,
      speechText: card.speechText,
    });
    rightTiles.push({
      tileId: `R:${card.id}`,
      pairId: card.id,
      text: card.matchRightText,
      isLatex: false,
      ltr: false,
    });
  }

  const prompts = shuffleItems(leftTiles, rng);
  const answers = shuffleItems(rightTiles, rng);
  if (answers.length > 1 && answers.every((tile, i) => tile.pairId === prompts[i].pairId)) {
    answers.push(answers.shift()!);
  }
  return {leftTiles: prompts, rightTiles: answers, cardsById};
}

/** Leave the answer and at least one distractor, even for short option lists. */
export function eliminateWrongOptions(
  options: readonly {isCorrect: boolean}[], count: number, rng: () => number = Math.random
): number[] {
  const wrong = options.flatMap((opt, index) => opt.isCorrect ? [] : [index]);
  return shuffleItems(wrong, rng).slice(0, Math.max(0, Math.min(count, wrong.length - 1)));
}

export function buildBlitzQuestions(
  deck: readonly MemoryGameCard[],
  allCards: readonly MemoryGameCard[],
  count = 10,
  itemMastery: Record<string, MemoryItemMastery> = {},
  formulaProgress?: Record<string, FormulaMemoryState>,
  rng: () => number = Math.random
): BlitzQuestion[] {
  const chosen = selectPrioritizedDeck(deck, itemMastery, formulaProgress, count, rng);
  return chosen.map((card, idx) => {
    const promptMode: BlitzQuestion['promptMode'] =
      card.kind === 'formula' && idx % 2 === 1 ? 'meaning_to_formula' : 'term_to_meaning';

    if (card.kind === 'mental') {
      const rawOptions: BlitzOption[] = [
        {
          cardId: card.id,
          label: card.matchRightText,
          isLatex: false,
          ltr: false,
          isCorrect: true,
        },
        ...card.clozeDistractors.map((dist, dIdx) => ({
          cardId: `${card.id}:dist:${dIdx}`,
          label: dist,
          isLatex: false,
          ltr: false,
          isCorrect: false,
        })),
      ];
      return {
        card,
        promptMode: 'term_to_meaning',
        options: shuffleItems(rawOptions, rng),
      };
    }

    const sameCategoryPool = allCards.filter(
      (c) => c.id !== card.id && c.deckCategory === card.deckCategory
    );
    const sameKindPool = allCards.filter(
      (c) => c.id !== card.id && c.kind === card.kind && c.deckCategory !== card.deckCategory
    );
    const distractorCandidates = [
      ...shuffleItems(sameCategoryPool, rng),
      ...shuffleItems(sameKindPool, rng),
    ];

    const usedLabels = new Set<string>([
      promptMode === 'meaning_to_formula' ? card.matchLeftText : card.matchRightText,
    ]);
    const distractors: MemoryGameCard[] = [];
    for (const candidate of distractorCandidates) {
      if (distractors.length >= 3) break;
      const candidateLabel =
        promptMode === 'meaning_to_formula' ? candidate.matchLeftText : candidate.matchRightText;
      if (usedLabels.has(candidateLabel)) continue;
      usedLabels.add(candidateLabel);
      distractors.push(candidate);
    }

    const rawOptions: BlitzOption[] = [
      {
        cardId: card.id,
        label: promptMode === 'meaning_to_formula' ? card.matchLeftText : card.matchRightText,
        isLatex: promptMode === 'meaning_to_formula' && card.matchLeftIsLatex,
        ltr: promptMode === 'meaning_to_formula' && card.matchLeftLtr,
        isCorrect: true,
      },
      ...distractors.map((d) => ({
        cardId: d.id,
        label: promptMode === 'meaning_to_formula' ? d.matchLeftText : d.matchRightText,
        isLatex: promptMode === 'meaning_to_formula' && d.matchLeftIsLatex,
        ltr: promptMode === 'meaning_to_formula' && d.matchLeftLtr,
        isCorrect: false,
      })),
    ];

    return {
      card,
      promptMode,
      options: shuffleItems(rawOptions, rng),
    };
  });
}

export function buildClozeQuestions(
  deck: readonly MemoryGameCard[],
  count = 8,
  itemMastery: Record<string, MemoryItemMastery> = {},
  formulaProgress?: Record<string, FormulaMemoryState>,
  rng: () => number = Math.random
): ClozeQuestion[] {
  const chosen = selectPrioritizedDeck(deck, itemMastery, formulaProgress, count, rng);
  return chosen.map((card) => {
    const parts = card.clozePrompt.split('_____');
    const beforeBlank = parts[0] ?? card.clozePrompt;
    const afterBlank = parts.slice(1).join('_____');
    const options: ClozeOption[] = shuffleItems(
      [
        {
          id: `${card.id}:ans`,
          label: card.clozeAnswer,
          isLatex: card.clozeAnswerIsLatex,
          ltr: card.clozeAnswerLtr,
          isCorrect: true,
        },
        ...card.clozeDistractors.map((d, i) => ({
          id: `${card.id}:d${i}`,
          label: d,
          isLatex: card.clozeAnswerIsLatex,
          ltr: card.clozeAnswerLtr,
          isCorrect: false,
        })),
      ],
      rng
    );

    return {
      card,
      beforeBlank,
      afterBlank,
      options,
    };
  });
}

/**
 * Build fast one-thumb True-or-Trap verdict cards across any of the 4 tracks.
 * Guarantees balanced true/trap cards and zero cross-domain mixing.
 */
export function buildTrueOrTrapQuestions(
  deck: readonly MemoryGameCard[],
  allDomainCards: readonly MemoryGameCard[],
  count = 10,
  itemMastery: Record<string, MemoryItemMastery> = {},
  formulaProgress?: Record<string, FormulaMemoryState>,
  rng: () => number = Math.random
): TrueOrTrapQuestion[] {
  const chosen = selectPrioritizedDeck(deck, itemMastery, formulaProgress, count, rng);
  if (chosen.length === 0) return [];

  // An odd deck (including a single review card) should not always favor true.
  const trueFirst = chosen.length % 2 === 0 || rng() < 0.5;
  const flags = shuffleItems(
    chosen.map((_, idx) => (idx % 2 === 0) === trueFirst),
    rng
  );

  return chosen.map((card, idx) => {
    let isTrue = flags[idx];

    if (card.trueStatementFa && card.falseTrapStatementFa) {
      return {
        card,
        mode: 'statement',
        statementText: isTrue ? card.trueStatementFa : card.falseTrapStatementFa,
        isTrue,
        correctTruthFa: card.trueStatementFa,
        explanationFa: isTrue ? card.memoryHookFa : card.trapFa,
      };
    }

    // Pair-claim mode for English, Formulas, or general Shortcuts
    let claimedText = card.matchRightText;
    if (!isTrue) {
      const truth = normalizeSearchText(card.matchRightText);
      const sameKind = allDomainCards.filter(c =>
        c.id !== card.id && c.kind === card.kind && c.matchLeftText !== card.matchLeftText &&
        normalizeSearchText(c.matchRightText) !== truth
      );
      const sameCategory = sameKind.filter(c => c.deckCategory === card.deckCategory);
      const decoyPool = sameCategory.length > 0 ? sameCategory : sameKind;
      if (decoyPool.length > 0) {
        const decoy = decoyPool[Math.floor(rng() * decoyPool.length)];
        claimedText = decoy.matchRightText;
      } else {
        // Fallback: if deck has only 1 unique card, mark as true so never misleading
        isTrue = true;
      }
    }

    return {
      card,
      mode: 'pair_claim',
      promptText: card.matchLeftText,
      promptIsLatex: card.matchLeftIsLatex,
      promptLtr: card.matchLeftLtr,
      claimedText,
      isTrue,
      correctTruthFa: card.matchRightText,
      explanationFa: isTrue ? card.memoryHookFa : card.trapFa,
    };
  });
}

export function normalizeSpellText(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[’'`]/g, "'")
    .replace(/\s+/g, ' ');
}

export function buildSpellChallenge(
  card: MemoryGameCard,
  rng: () => number = Math.random
): SpellChallenge {
  let targetTokens: string[];
  let joiner: string;

  if (card.spellMode === 'formula_tokens') {
    targetTokens = card.spellTarget
      .split(' | ')
      .map((t) => t.trim())
      .filter(Boolean);
    joiner = ' · ';
  } else if (card.spellMode === 'words') {
    targetTokens = card.spellTarget.split(/\s+/).filter(Boolean);
    joiner = ' ';
  } else {
    targetTokens = Array.from(card.spellTarget.trim());
    joiner = '';
  }

  let tiles: SpellToken[] = targetTokens.map((value, index) => ({
    id: `${card.id}:t${index}`,
    value,
  }));

  if (tiles.length > 1) {
    let shuffled = shuffleItems(tiles, rng);
    // Avoid returning the already-solved sequence if possible.
    if (shuffled.every((t, idx) => t.value === targetTokens[idx])) {
      shuffled = [...shuffled.slice(1), shuffled[0]];
    }
    tiles = shuffled;
  }

  return {
    card,
    targetTokens,
    scrambledTiles: tiles,
    expectedNormalized: normalizeSpellText(targetTokens.join(joiner)),
    joiner,
  };
}

/** Match repeated letters to separate tiles. Keep typos editable until submission. */
export function spellInputTiles(challenge: SpellChallenge, input: string): SpellToken[] {
  const values = challenge.joiner ? input.trim().split(/\s+/).filter(Boolean) : Array.from(input.trim());
  const bank = challenge.scrambledTiles.slice();
  return values.map((value, i) => {
    const index = bank.findIndex(tile => normalizeSpellText(tile.value) === normalizeSpellText(value));
    if (index < 0) return {id: 'typed-' + i, value};
    return bank.splice(index, 1)[0];
  });
}

/** Repair one position, swapping a misplaced tile instead of erasing the rest. */
export function suggestSpellTile(challenge: SpellChallenge, placed: readonly SpellToken[]): SpellToken[] {
  const next = placed.slice();
  const index = challenge.targetTokens.findIndex((value, i) =>
    !placed[i] || normalizeSpellText(value) !== normalizeSpellText(placed[i].value));
  if (index < 0) return next.slice(0, challenge.targetTokens.length);
  const target = challenge.targetTokens[index];
  // Never borrow a repeated letter from a slot that is already correct.
  const available = challenge.scrambledTiles.find(t => t.value === target && !placed.some(p => p.id === t.id));
  if (available) {
    next[index] = available;
  } else {
    const later = placed.findIndex((tile, i) =>
      i > index && tile.value === target && tile.value !== challenge.targetTokens[i]);
    if (later >= 0) [next[index], next[later]] = [next[later], next[index]];
  }
  return next;
}

export function checkSpellAnswer(
  challenge: SpellChallenge,
  userTokensOrText: string | readonly string[]
): boolean {
  const assembled = Array.isArray(userTokensOrText)
    ? userTokensOrText.join(challenge.joiner)
    : (userTokensOrText as string);
  return normalizeSpellText(assembled) === challenge.expectedNormalized;
}

export function memoryAnswerXp(isCorrect: boolean, combo: number): number {
  return isCorrect ? 10 + Math.min(20, Math.max(0, combo - 1) * 3) : 2;
}

export function recordMemoryAnswer(
  progress: MemoryArcadeProgress,
  cardId: string,
  isCorrect: boolean,
  comboAfterAnswer: number,
  now = Date.now()
): { next: MemoryArcadeProgress; xpDelta: number } {
  const prevEntry: MemoryItemMastery = progress.itemMastery[cardId] ?? {
    level: 0,
    correctCount: 0,
    wrongCount: 0,
    lastPlayedAt: 0,
  };

  let nextLevel: 0 | 1 | 2 | 3 = prevEntry.level;
  if (isCorrect) {
    nextLevel = Math.min(3, prevEntry.level + 1) as 0 | 1 | 2 | 3;
  } else {
    nextLevel = Math.max(1, prevEntry.level - 1) as 0 | 1 | 2 | 3;
  }

  const xpDelta = memoryAnswerXp(isCorrect, comboAfterAnswer);

  const next: MemoryArcadeProgress = {
    ...progress,
    xp: progress.xp + xpDelta,
    bestCombo: Math.max(progress.bestCombo, isCorrect ? comboAfterAnswer : 0),
    itemMastery: {
      ...progress.itemMastery,
      [cardId]: {
        level: nextLevel,
        correctCount: prevEntry.correctCount + (isCorrect ? 1 : 0),
        wrongCount: prevEntry.wrongCount + (isCorrect ? 0 : 1),
        lastPlayedAt: now,
      },
    },
  };

  return { next, xpDelta };
}

export function toggleCardMasteredManual(
  progress: MemoryArcadeProgress,
  cardId: string,
  now = Date.now()
): MemoryArcadeProgress {
  const prev = progress.itemMastery[cardId];
  const isMastered = (prev?.level ?? 0) >= 3;
  return {
    ...progress,
    itemMastery: {
      ...progress.itemMastery,
      [cardId]: {
        level: isMastered ? 1 : 3,
        correctCount: prev?.correctCount ?? (isMastered ? 0 : 1),
        wrongCount: prev?.wrongCount ?? 0,
        lastPlayedAt: now,
      },
    },
  };
}

export function finalizeGameRun(
  progress: MemoryArcadeProgress,
  gameKind: MemoryGameKind,
  score: number,
  bestRunCombo: number,
  completionBonusXp = 25
): MemoryArcadeProgress {
  const prevBest = progress.bestScores[gameKind] ?? 0;
  return {
    ...progress,
    xp: progress.xp + completionBonusXp,
    streak: progress.streak + 1,
    bestCombo: Math.max(progress.bestCombo, bestRunCombo),
    gamesCompleted: progress.gamesCompleted + 1,
    bestScores: {
      ...progress.bestScores,
      [gameKind]: Math.max(prevBest, Math.round(score)),
    },
  };
}

export function computeVaultSummaries(
  cards: readonly MemoryGameCard[],
  itemMastery: Record<string, MemoryItemMastery>,
  formulaProgress?: Record<string, FormulaMemoryState>,
  domain?: MemoryDomain
): VaultCategorySummary[] {
  const defs: Array<{ filter: MemoryDeckFilter; labelFa: string; shortLabelFa: string }> =
    domain === 'english'
      ? [
          { filter: 'all', labelFa: 'همهٔ زبان و گرامر', shortLabelFa: 'همهٔ زبان' },
          { filter: 'vocab_hard', labelFa: 'واژگان سخت GRE', shortLabelFa: 'واژگان سخت' },
          { filter: 'vocab_medium', labelFa: 'واژگان متوسط و فنی', shortLabelFa: 'واژگان متوسط' },
          { filter: 'phrasal_verb', labelFa: 'فریزال‌ورب‌ها', shortLabelFa: 'فریزال‌ورب' },
          { filter: 'idiom', labelFa: 'اصطلاحات و کالوکیشن', shortLabelFa: 'اصطلاحات' },
          { filter: 'grammar', labelFa: 'گرامر و کلوز', shortLabelFa: 'گرامر' },
          { filter: 'weak', labelFa: 'نیازمند مرور زبان', shortLabelFa: 'مرور فوری' },
        ]
      : domain === 'math'
        ? [
            { filter: 'all', labelFa: 'همهٔ ریاضیات بی‌قلم', shortLabelFa: 'همهٔ ریاضی' },
            { filter: 'math_laplace', labelFa: 'تبدیل لاپلاس و معکوس', shortLabelFa: 'تبدیل لاپلاس' },
            { filter: 'math_ode', labelFa: 'معادلات دیفرانسیل', shortLabelFa: 'دیفرانسیل' },
            { filter: 'math_linear', labelFa: 'ماتریس، مقادیر ویژه و بردار', shortLabelFa: 'ماتریس و بردار' },
            { filter: 'math_calculus', labelFa: 'فوریه، سری، گاما و مختلط', shortLabelFa: 'فوریه و مختلط' },
            { filter: 'weak', labelFa: 'نیازمند مرور ریاضی', shortLabelFa: 'مرور فوری' },
          ]
        : domain === 'mental'
          ? [
              { filter: 'all', labelFa: 'همهٔ محاسبات ذهنی بی‌قلم', shortLabelFa: 'همهٔ محاسبات' },
              { filter: 'mental_math', labelFa: 'محاسبهٔ ذهنی ریاضیات', shortLabelFa: 'ریاضی ذهنی' },
              { filter: 'mental_solids', labelFa: 'محاسبهٔ ذهنی سازه و مقاومت', shortLabelFa: 'سازه و مقاومت' },
              { filter: 'mental_geotech_fluids', labelFa: 'خاک، سیالات و بتن ذهنی', shortLabelFa: 'خاک و سیالات' },
              { filter: 'mental_approx', labelFa: 'تقریب بدون ماشین‌حساب', shortLabelFa: 'تقریب کنکور' },
              { filter: 'weak', labelFa: 'نیازمند مرور محاسبات', shortLabelFa: 'مرور فوری' },
            ]
          : domain === 'formulas'
          ? [
              { filter: 'all', labelFa: 'همهٔ فرمول‌های کنکور', shortLabelFa: 'همهٔ فرمول‌ها' },
              { filter: 'formula_math', labelFa: 'فرمول‌های ریاضیات', shortLabelFa: 'ریاضیات' },
              { filter: 'formula_solids', labelFa: 'مقاومت و تحلیل سازه', shortLabelFa: 'جامدات و تحلیل' },
              { filter: 'formula_geotech', labelFa: 'مکانیک خاک و پی', shortLabelFa: 'خاک و پی' },
              { filter: 'formula_fluids', labelFa: 'سیالات و هیدرولیک', shortLabelFa: 'سیالات' },
              { filter: 'formula_design', labelFa: 'بتن، فولاد و راه', shortLabelFa: 'طراحی و راه' },
              { filter: 'weak', labelFa: 'نیازمند مرور فرمول', shortLabelFa: 'مرور فوری' },
            ]
        : domain === 'shortcuts'
          ? [
              { filter: 'all', labelFa: 'همهٔ میان‌بُرها و واحدها', shortLabelFa: 'همهٔ میان‌بُرها' },
              { filter: 'sc_trick', labelFa: 'راه‌حل‌های سریع بی‌قلم', shortLabelFa: 'راه‌حل سریع' },
              { filter: 'sc_trap', labelFa: 'تله‌های معروف طراح', shortLabelFa: 'تلهٔ طراح' },
              { filter: 'sc_conversion', labelFa: 'تقریب ذهنی و تبدیل واحد', shortLabelFa: 'تقریب و واحد' },
              { filter: 'sc_formula', labelFa: 'فرمول‌های طلایی ۲ثانیه‌ای', shortLabelFa: 'فرمول طلایی' },
              { filter: 'weak', labelFa: 'نیازمند مرور سریع', shortLabelFa: 'مرور فوری' },
            ]
          : domain === 'concepts'
            ? [
                { filter: 'all', labelFa: 'همهٔ مفاهیم و تکراری‌ها', shortLabelFa: 'همهٔ مفاهیم' },
                { filter: 'concept_geotech', labelFa: 'مفاهیم و آزمایش‌های خاک و پی', shortLabelFa: 'خاک و پی' },
                { filter: 'concept_design', labelFa: 'آیین‌نامه بتن، فولاد و راه', shortLabelFa: 'بتن، فولاد و راه' },
                { filter: 'concept_solids', labelFa: 'مفاهیم سازه و مقاومت مصالح', shortLabelFa: 'سازه و مقاومت' },
                { filter: 'concept_fluids', labelFa: 'مفاهیم سیالات و هیدرولیک', shortLabelFa: 'سیالات و هیدرولیک' },
                { filter: 'concept_repeats', labelFa: 'سوالات عیناً تکراری کنکور', shortLabelFa: 'تکراری‌های کنکور' },
                { filter: 'weak', labelFa: 'نیازمند مرور مفهومی', shortLabelFa: 'مرور فوری' },
              ]
            : [
                { filter: 'all', labelFa: 'همهٔ گنجینه', shortLabelFa: 'همه' },
                { filter: 'vocab_hard', labelFa: 'واژگان سخت GRE', shortLabelFa: 'واژگان سخت' },
                { filter: 'vocab_medium', labelFa: 'واژگان متوسط و فنی', shortLabelFa: 'واژگان متوسط' },
                { filter: 'phrasal_verb', labelFa: 'فریزال‌ورب‌ها', shortLabelFa: 'فریزال‌ورب' },
                { filter: 'idiom', labelFa: 'اصطلاحات و کالوکیشن', shortLabelFa: 'اصطلاحات' },
                { filter: 'grammar', labelFa: 'گرامر و کلوز', shortLabelFa: 'گرامر' },
                { filter: 'formulas', labelFa: '۷۱ فرمول کنکور', shortLabelFa: 'فرمول‌ها' },
                { filter: 'weak', labelFa: 'نیازمند مرور', shortLabelFa: 'مرور فوری' },
              ];

  return defs.map((def) => {
    const subset = filterMemoryCards(cards, def.filter, itemMastery, formulaProgress);
    const mastered = subset.filter(
      (c) => getCardMasteryLevel(c, itemMastery, formulaProgress) >= 3
    ).length;
    return {
      ...def,
      total: subset.length,
      mastered,
    };
  });
}
