/**
 * Pure Civil Engineering ESP Glossary Engine (Phase 5)
 *
 * Provides deterministic bilingual filtering (EN/FA), domain & topic indexing,
 * confusable-term lookup, and deterministic Vocabulary Quiz generation & grading
 * without any React or DOM dependencies.
 */

import type {
  CefrLevel,
  CivilDomainId,
  CivilEnglishTerm,
} from '../../data/faculties/fac13/fac13_english_types';

export interface CivilDomainMeta {
  id: CivilDomainId;
  code: string;
  titleFa: string;
  titleEn: string;
  shortFa: string;
  shortEn: string;
  crossFacultyId: string;
}

export const CIVIL_DOMAIN_ORDER: readonly CivilDomainId[] = [
  'structural',
  'geotechnical',
  'water_hydraulic',
  'transportation',
  'construction_mgmt',
  'environmental',
  'engineering_math',
] as const;

export const CIVIL_DOMAIN_META: Record<CivilDomainId, CivilDomainMeta> = {
  structural: {
    id: 'structural',
    code: 'ESP-STR',
    titleFa: 'سازه، مقاومت مصالح، بتن، فولاد و زلزله',
    titleEn: 'Structural, Mechanics, Concrete, Steel & Seismic',
    shortFa: 'سازه و زلزله',
    shortEn: 'Structural',
    crossFacultyId: 'fac02',
  },
  geotechnical: {
    id: 'geotechnical',
    code: 'ESP-GEO',
    titleFa: 'مکانیک خاک، پی‌سازی و ژئوتکنیک',
    titleEn: 'Geotechnical & Foundation Engineering',
    shortFa: 'ژئوتکنیک و خاک',
    shortEn: 'Geotechnical',
    crossFacultyId: 'fac03',
  },
  water_hydraulic: {
    id: 'water_hydraulic',
    code: 'ESP-HYD',
    titleFa: 'مهندسی آب، سیالات و هیدرولیک',
    titleEn: 'Water Resources & Hydraulic Engineering',
    shortFa: 'آب و هیدرولیک',
    shortEn: 'Water & Hydraulics',
    crossFacultyId: 'fac08',
  },
  transportation: {
    id: 'transportation',
    code: 'ESP-TRN',
    titleFa: 'راه، ترافیک، روسازی و حمل‌ونقل',
    titleEn: 'Highway, Traffic & Transportation Engineering',
    shortFa: 'راه و ترافیک',
    shortEn: 'Transportation',
    crossFacultyId: 'fac04',
  },
  construction_mgmt: {
    id: 'construction_mgmt',
    code: 'ESP-CEM',
    titleFa: 'اجرا، مصالح، قراردادها و مدیریت ساخت',
    titleEn: 'Construction Engineering & Management',
    shortFa: 'مدیریت ساخت',
    shortEn: 'Construction Mgmt',
    crossFacultyId: 'fac10',
  },
  environmental: {
    id: 'environmental',
    code: 'ESP-ENV',
    titleFa: 'مهندسی محیط زیست و ساخت پایدار',
    titleEn: 'Environmental & Sustainable Engineering',
    shortFa: 'محیط زیست',
    shortEn: 'Environmental',
    crossFacultyId: 'fac08',
  },
  engineering_math: {
    id: 'engineering_math',
    code: 'ESP-MTH',
    titleFa: 'ریاضیات مهندسی، واحدها و توصیف نمودارها',
    titleEn: 'Engineering Mathematics & Technical Prose',
    shortFa: 'ریاضیات مهندسی',
    shortEn: 'Eng. Math',
    crossFacultyId: 'fac12',
  },
};

export interface GlossaryFilterOptions {
  query?: string;
  domain?: 'all' | CivilDomainId;
  topicTag?: string;
  cefrLevel?: 'all' | CefrLevel;
  favoritesOnly?: boolean;
  confusableOnly?: boolean;
  favoriteTermIds?: string[];
}

export function normalizeGlossaryQuery(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, ' ');
}

export function filterCivilGlossaryTerms(
  terms: CivilEnglishTerm[],
  options: GlossaryFilterOptions
): CivilEnglishTerm[] {
  const q = normalizeGlossaryQuery(options.query ?? '');
  const favSet = options.favoriteTermIds ? new Set(options.favoriteTermIds) : null;

  return terms.filter((item) => {
    if (options.domain && options.domain !== 'all' && item.civilDomain !== options.domain) {
      return false;
    }
    if (options.topicTag && options.topicTag !== 'all' && item.topicTag !== options.topicTag) {
      return false;
    }
    if (options.cefrLevel && options.cefrLevel !== 'all' && item.cefrLevel !== options.cefrLevel) {
      return false;
    }
    if (options.favoritesOnly && (!favSet || !favSet.has(item.id))) {
      return false;
    }
    if (options.confusableOnly && (!item.confusableWith || item.confusableWith.length === 0)) {
      return false;
    }
    if (!q) return true;

    const haystack = normalizeGlossaryQuery(
      [
        item.term,
        item.persianEquivalent,
        item.simpleDefEn,
        item.technicalDefEn,
        item.simpleExplFa,
        item.topicTag,
        ...item.collocations,
        ...item.synonyms,
        ...item.relatedTerms,
      ].join(' ')
    );

    return haystack.includes(q);
  });
}

export function extractTopicTagsForDomain(
  terms: CivilEnglishTerm[],
  domain: 'all' | CivilDomainId
): string[] {
  const set = new Set<string>();
  for (const t of terms) {
    if (domain === 'all' || t.civilDomain === domain) {
      set.add(t.topicTag);
    }
  }
  return Array.from(set);
}

export interface GlossaryQuizItem {
  id: string;
  termId: string;
  civilDomain: CivilDomainId;
  questionMode: 'definition_to_term' | 'term_to_persian' | 'collocation_context';
  promptEn: string;
  promptFa: string;
  options: string[];
  correctIndex: number;
  explanationFa: string;
  explanationEn: string;
}

export interface GlossaryQuizEvaluation {
  correct: number;
  total: number;
  percent: number;
  missedTermIds: string[];
  itemResults: { itemId: string; termId: string; isCorrect: boolean }[];
}

/**
 * Deterministic vocabulary quiz builder (no Math.random so unit tests and UI are predictable).
 */
export function buildVocabularyQuizItems(
  pool: CivilEnglishTerm[],
  allTerms: CivilEnglishTerm[],
  options: { count?: number; seedOffset?: number } = {}
): GlossaryQuizItem[] {
  const source = pool.length >= 4 ? pool : allTerms;
  if (source.length < 4) return [];

  const desiredCount = Math.min(options.count ?? 6, source.length);
  const offset = Math.max(0, options.seedOffset ?? 0);
  const items: GlossaryQuizItem[] = [];

  for (let i = 0; i < desiredCount; i++) {
    const targetIdx = (i * 3 + offset) % source.length;
    const target = source[targetIdx];

    // Prefer distractors from same civil domain first, then fill from allTerms
    const sameDomain = allTerms.filter(
      (t) => t.id !== target.id && t.civilDomain === target.civilDomain
    );
    const otherDomain = allTerms.filter(
      (t) => t.id !== target.id && t.civilDomain !== target.civilDomain
    );
    const candidateDistractors = [...sameDomain, ...otherDomain];

    const distractors: CivilEnglishTerm[] = [];
    for (let d = 0; d < candidateDistractors.length && distractors.length < 3; d++) {
      const pick = candidateDistractors[(d * 2 + i + offset) % candidateDistractors.length];
      if (!distractors.some((x) => x.id === pick.id)) {
        distractors.push(pick);
      }
    }

    const mode: GlossaryQuizItem['questionMode'] =
      i % 3 === 0
        ? 'definition_to_term'
        : i % 3 === 1
          ? 'term_to_persian'
          : 'collocation_context';

    const rawChoices = [target, ...distractors];
    // Deterministic slot rotation so the correct answer varies across A/B/C/D
    const rotateBy = (i + offset) % rawChoices.length;
    const rotated = rawChoices.map((_, idx) => rawChoices[(idx + rotateBy) % rawChoices.length]);
    const correctIndex = rotated.findIndex((c) => c.id === target.id);

    if (mode === 'definition_to_term') {
      items.push({
        id: `gq_${target.id}_${i}`,
        termId: target.id,
        civilDomain: target.civilDomain,
        questionMode: mode,
        promptEn: `Which Civil Engineering term matches this definition? "${target.simpleDefEn}"`,
        promptFa: `کدام اصطلاح مهندسی عمران با تعریف زیر مطابقت دارد؟`,
        options: rotated.map((c) => c.term),
        correctIndex,
        explanationFa: `اصطلاح «${target.term}» (${target.persianEquivalent}): ${target.simpleExplFa}`,
        explanationEn: `"${target.term}" (${target.ipaUs}): ${target.technicalDefEn}`,
      });
    } else if (mode === 'term_to_persian') {
      items.push({
        id: `gq_${target.id}_${i}`,
        termId: target.id,
        civilDomain: target.civilDomain,
        questionMode: mode,
        promptEn: `Select the most accurate Persian engineering equivalent for "${target.term}" (${target.ipaUs}):`,
        promptFa: `دقیق‌ترین معادل فارسی تخصصی برای اصطلاح «${target.term}» کدام است؟`,
        options: rotated.map((c) => c.persianEquivalent),
        correctIndex,
        explanationFa: `«${target.term}» به معنای «${target.persianEquivalent}» است. مثال: ${target.exampleFa}`,
        explanationEn: `"${target.term}" means ${target.simpleDefEn} Example: ${target.exampleEn}`,
      });
    } else {
      const maskedExample = target.exampleEn.replace(
        new RegExp(target.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'),
        '________'
      );
      const usesBlank = maskedExample !== target.exampleEn;
      items.push({
        id: `gq_${target.id}_${i}`,
        termId: target.id,
        civilDomain: target.civilDomain,
        questionMode: mode,
        promptEn: usesBlank
          ? `Choose the term that best completes this technical sentence: "${maskedExample}"`
          : `Which term commonly pairs with the collocation "${target.collocations[0] ?? target.term}"?`,
        promptFa: usesBlank
          ? 'کدام اصطلاح تخصصی جای خالی جمله مهندسی زیر را به‌درستی کامل می‌کند؟'
          : 'کدام اصطلاح تخصصی با هم‌آیی (Collocation) زیر مرتبط است؟',
        options: rotated.map((c) => c.term),
        correctIndex,
        explanationFa: `پاسخ صحیح «${target.term}» (${target.persianEquivalent}) است. هم‌آیی‌های رایج: ${target.collocations.join('، ')}.`,
        explanationEn: `Correct term: "${target.term}". Common collocations: ${target.collocations.join(', ')}.`,
      });
    }
  }

  return items;
}

export function evaluateVocabularyQuiz(
  items: GlossaryQuizItem[],
  answers: Record<string, number>
): GlossaryQuizEvaluation {
  let correct = 0;
  const missedTermIds: string[] = [];
  const itemResults: GlossaryQuizEvaluation['itemResults'] = [];

  for (const item of items) {
    const isCorrect = answers[item.id] === item.correctIndex;
    if (isCorrect) {
      correct += 1;
    } else {
      missedTermIds.push(item.termId);
    }
    itemResults.push({
      itemId: item.id,
      termId: item.termId,
      isCorrect,
    });
  }

  const total = items.length;
  const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
  return { correct, total, percent, missedTermIds, itemResults };
}
