import { journeyKey } from '../../platform/storage/journey_sync_store';
import { z } from 'zod';
import { FAC13_CIVIL_GLOSSARY } from '../../data/faculties/fac13/fac13_civil_glossary';
import {
  FAC13_MSC1264_GRAMMAR_BANK,
  FAC13_MSC1264_IDIOMS_BANK,
  FAC13_MSC1264_VOCAB_BANK,
} from '../../data/faculties/fac13/fac13_msc1264_bank';
import type { Goal } from '../../data/journey';
import { drills, vocabulary } from '../../data/journey/journey_drills';
import { getSafe, saveValidatedJson } from '../../platform/storage/safe_storage';

export const AUDIO_FLASH_STORAGE_KEY = 'omran_audio_flash_v1';

export type AudioDeckId =
  | 'all'
  | 'civil_glossary'
  | 'msc_vocab'
  | 'msc_idioms'
  | 'msc_grammar'
  | 'core_formulas';

export type AudioAccent = 'en-US' | 'en-GB';
export type AudioRate = 0.85 | 1 | 1.15;
export type AudioPauseSec = 2 | 4 | 6;
export type AudioRevealMode = 'always' | 'delayed';

export interface AudioDeckMeta {
  readonly id: AudioDeckId;
  readonly labelFa: string;
  readonly labelEn: string;
  readonly descFa: string;
  readonly descEn: string;
}

export const AUDIO_DECKS: readonly AudioDeckMeta[] = [
  {
    id: 'all',
    labelFa: 'همهٔ بسته‌ها',
    labelEn: 'All decks',
    descFa: 'ترکیب کامل اصطلاحات تخصصی، واژگان و نکات کلیدی',
    descEn: 'Complete mix of civil glossary, exam lexicon, and core rules',
  },
  {
    id: 'civil_glossary',
    labelFa: 'اصطلاحات تخصصی عمران',
    labelEn: 'Civil glossary',
    descFa: 'واژگان فنی ۷ گرایش اصلی عمران با تلفظ و مثال مهندسی',
    descEn: 'Core technical terms across 7 civil engineering domains',
  },
  {
    id: 'msc_vocab',
    labelFa: 'واژگان پرتکرار ارشد',
    labelEn: 'Exam vocabulary',
    descFa: 'لغات برگزیده از دفترچه‌های رسمی ۱۴۰۰ تا ۱۴۰۵',
    descEn: 'High-yield vocabulary from 1400–1405 official booklets',
  },
  {
    id: 'msc_idioms',
    labelFa: 'اصطلاحات و عبارات',
    labelEn: 'Idioms & phrases',
    descFa: 'کالوکیشن‌ها و عبارات پرکاربرد متن‌های تخصصی',
    descEn: 'Collocations and academic phrases from technical passages',
  },
  {
    id: 'msc_grammar',
    labelFa: 'نکات گرامر و کلوز',
    labelEn: 'Grammar rules',
    descFa: 'الگوهای تکرارشونده برای درک سریع ساختار جمله',
    descEn: 'Recurring sentence patterns for fast cloze recognition',
  },
  {
    id: 'core_formulas',
    labelFa: 'مفاهیم و واژگان پایه',
    labelEn: 'Core concepts',
    descFa: 'مرور صوتی تعریف مفاهیم و فرمول‌های پایه کارشناسی',
    descEn: 'Quick spoken review of foundational terms and equations',
  },
] as const;

export interface AudioFlashItem {
  readonly id: string;
  readonly deck: Exclude<AudioDeckId, 'all'>;
  readonly categoryFa: string;
  readonly categoryEn: string;
  readonly termEn: string;
  readonly speechTextEn: string;
  readonly meaningFa: string;
  readonly hintFa: string;
  readonly exampleEn?: string;
  readonly ipaEn?: string;
  readonly formulaLatex?: string;
  readonly yearTag?: string;
}

export interface AudioFlashState {
  readonly version: 1;
  readonly masteredIds: readonly string[];
  readonly accent: AudioAccent;
  readonly rate: AudioRate;
  readonly pauseSec: AudioPauseSec;
  readonly includeExample: boolean;
  readonly revealMode: AudioRevealMode;
  readonly lastDeck: AudioDeckId;
}

const DOMAIN_LABELS: Record<string, { fa: string; en: string }> = {
  structural: { fa: 'سازه و زلزله', en: 'Structural' },
  geotechnical: { fa: 'ژئوتکنیک', en: 'Geotechnical' },
  water_hydraulic: { fa: 'آب و هیدرولیک', en: 'Hydraulics' },
  transportation: { fa: 'راه و ترابری', en: 'Transportation' },
  environmental: { fa: 'محیط زیست', en: 'Environmental' },
  construction_mgmt: { fa: 'مدیریت ساخت', en: 'Construction Mgmt' },
  engineering_math: { fa: 'ریاضی مهندسی', en: 'Engineering Math' },
};

const AUDIO_DECK_IDS: readonly AudioDeckId[] = [
  'all',
  'civil_glossary',
  'msc_vocab',
  'msc_idioms',
  'msc_grammar',
  'core_formulas',
];

const audioFlashStateSchema = z.object({
  version: z.literal(1),
  masteredIds: z.array(z.string().min(1).max(120)).max(1000),
  accent: z.enum(['en-US', 'en-GB']),
  rate: z.union([z.literal(0.85), z.literal(1), z.literal(1.15)]),
  pauseSec: z.union([z.literal(2), z.literal(4), z.literal(6)]),
  includeExample: z.boolean(),
  revealMode: z.enum(['always', 'delayed']),
  lastDeck: z.enum([
    'all',
    'civil_glossary',
    'msc_vocab',
    'msc_idioms',
    'msc_grammar',
    'core_formulas',
  ]),
});

function formatYears(years: readonly number[]): string | undefined {
  if (!years.length) return undefined;
  return [...years].sort((a, b) => b - a).join(' · ');
}

function buildAllAudioFlashItems(): readonly AudioFlashItem[] {
  const items: AudioFlashItem[] = [];

  for (const term of FAC13_CIVIL_GLOSSARY) {
    const domain = DOMAIN_LABELS[term.civilDomain] ?? {
      fa: 'مهندسی عمران',
      en: 'Civil Engineering',
    };
    const confusable = term.confusableWith?.[0];
    items.push({
      id: `cg_${term.id}`,
      deck: 'civil_glossary',
      categoryFa: domain.fa,
      categoryEn: domain.en,
      termEn: term.term,
      speechTextEn: term.term,
      meaningFa: term.persianEquivalent,
      hintFa: confusable
        ? `${term.simpleExplFa} تفاوت با ${confusable.term}: ${confusable.differenceFa}`
        : term.simpleExplFa,
      exampleEn: term.exampleEn,
      ipaEn: term.ipaUs || term.ipaUk,
      formulaLatex: term.formulaLatex,
    });
  }

  for (const entry of FAC13_MSC1264_VOCAB_BANK) {
    items.push({
      id: `mv_${entry.id}`,
      deck: 'msc_vocab',
      categoryFa: 'واژگان ارشد',
      categoryEn: 'Exam vocabulary',
      termEn: entry.term,
      speechTextEn: `${entry.term}. ${entry.synonymOrMeaningEn}`,
      meaningFa: entry.persian,
      hintFa: entry.noteFa,
      exampleEn: entry.exampleEn,
      yearTag: formatYears(entry.years),
    });
  }

  for (const entry of FAC13_MSC1264_IDIOMS_BANK) {
    items.push({
      id: `mi_${entry.id}`,
      deck: 'msc_idioms',
      categoryFa: 'اصطلاحات و عبارات',
      categoryEn: 'Idioms & phrases',
      termEn: entry.term,
      speechTextEn: entry.term,
      meaningFa: entry.persian,
      hintFa: entry.noteFa,
      exampleEn: entry.exampleEn,
      yearTag: formatYears(entry.years),
    });
  }

  for (const rule of FAC13_MSC1264_GRAMMAR_BANK) {
    items.push({
      id: `mg_${rule.id}`,
      deck: 'msc_grammar',
      categoryFa: 'نکتهٔ گرامر',
      categoryEn: 'Grammar pattern',
      termEn: rule.titleEn,
      speechTextEn: `${rule.titleEn}. ${rule.ruleEn}`,
      meaningFa: rule.titleFa,
      hintFa: `${rule.ruleFa} ${rule.pitfallFa}`,
      exampleEn: rule.exampleEn,
      yearTag: formatYears(rule.years),
    });
  }

  for (const [key, drill] of Object.entries(drills)) {
    items.push({
      id: `cf_drill_${key}`,
      deck: 'core_formulas',
      categoryFa: 'مفهوم پایه',
      categoryEn: 'Core concept',
      termEn: drill.title[1],
      speechTextEn: `${drill.title[1]}. ${drill.guide[1]}`,
      meaningFa: drill.title[0],
      hintFa: drill.guide[0],
      formulaLatex: drill.example.replace(/^\$|\$$/g, ''),
    });
  }

  for (const [groupKey, group] of Object.entries(vocabulary)) {
    group.words.forEach(([word, meaningFa, cloze], idx) => {
      const filledExample = cloze.replace('___', word);
      items.push({
        id: `cf_vocab_${groupKey}_${idx}`,
        deck: 'core_formulas',
        categoryFa: group.title[0],
        categoryEn: group.title[1],
        termEn: word,
        speechTextEn: word,
        meaningFa,
        hintFa: filledExample,
        exampleEn: filledExample,
      });
    });
  }

  return items;
}

export const AUDIO_FLASH_ITEMS: readonly AudioFlashItem[] = buildAllAudioFlashItems();

export function defaultAudioDeckForGoal(goal: Goal): AudioDeckId {
  return goal === 'exam' ? 'all' : 'civil_glossary';
}

export function createDefaultAudioFlashState(
  defaultDeck: AudioDeckId = 'civil_glossary'
): AudioFlashState {
  return {
    version: 1,
    masteredIds: [],
    accent: 'en-US',
    rate: 1,
    pauseSec: 4,
    includeExample: true,
    revealMode: 'always',
    lastDeck: AUDIO_DECK_IDS.includes(defaultDeck) ? defaultDeck : 'civil_glossary',
  };
}

export function validateAudioFlashState(
  raw: unknown,
  fallbackDeck: AudioDeckId = 'civil_glossary'
): AudioFlashState {
  const parsed = audioFlashStateSchema.safeParse(raw);
  if (!parsed.success) return createDefaultAudioFlashState(fallbackDeck);
  const uniqueIds = Array.from(new Set(parsed.data.masteredIds));
  return { ...parsed.data, masteredIds: uniqueIds };
}

export function readAudioFlashState(fallbackDeck: AudioDeckId = 'civil_glossary', owner?: string | null): AudioFlashState {
  try {
    const raw = getSafe(journeyKey(AUDIO_FLASH_STORAGE_KEY, owner));
    if (!raw) return createDefaultAudioFlashState(fallbackDeck);
    return validateAudioFlashState(JSON.parse(raw), fallbackDeck);
  } catch {
    return createDefaultAudioFlashState(fallbackDeck);
  }
}

export function saveAudioFlashState(state: AudioFlashState, owner?: string | null): boolean {
  return saveValidatedJson(journeyKey(AUDIO_FLASH_STORAGE_KEY, owner), state);
}

export function toggleAudioMastered(state: AudioFlashState, itemId: string): AudioFlashState {
  const exists = state.masteredIds.includes(itemId);
  const nextIds = exists
    ? state.masteredIds.filter((id) => id !== itemId)
    : [...state.masteredIds, itemId];
  return { ...state, masteredIds: nextIds };
}

export function computeAudioDeckStats(
  state: AudioFlashState,
  deck: AudioDeckId
): { total: number; mastered: number; remaining: number } {
  const pool =
    deck === 'all' ? AUDIO_FLASH_ITEMS : AUDIO_FLASH_ITEMS.filter((item) => item.deck === deck);
  const masteredSet = new Set(state.masteredIds);
  let mastered = 0;
  for (const item of pool) {
    if (masteredSet.has(item.id)) mastered += 1;
  }
  return {
    total: pool.length,
    mastered,
    remaining: Math.max(0, pool.length - mastered),
  };
}

export function shuffleAudioItems(
  items: readonly AudioFlashItem[],
  seed: number
): AudioFlashItem[] {
  return items
    .map((item, idx) => ({
      item,
      weight: ((idx * 2654435761 + seed * 1597334677) >>> 0) % 100000,
    }))
    .sort((a, b) => a.weight - b.weight)
    .map((entry) => entry.item);
}

export function buildAudioFlashQueue(
  state: AudioFlashState,
  options: {
    deck: AudioDeckId;
    unmasteredOnly?: boolean;
    shuffle?: boolean;
    seed?: number;
  }
): AudioFlashItem[] {
  const masteredSet = new Set(state.masteredIds);
  const filtered = AUDIO_FLASH_ITEMS.filter((item) => {
    if (options.deck !== 'all' && item.deck !== options.deck) return false;
    if (options.unmasteredOnly && masteredSet.has(item.id)) return false;
    return true;
  });
  return options.shuffle ? shuffleAudioItems(filtered, options.seed ?? 1) : filtered;
}
