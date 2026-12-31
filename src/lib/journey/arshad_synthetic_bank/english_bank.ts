import { buildSyntheticEnglishCloze } from './english_cloze';
import { buildSyntheticEnglishReading } from './english_reading';
import {
  SYN_CLOZE_PASSAGES_FA,
  SYN_READING_PASSAGES_FA,
  SYN_READING_QUESTIONS_FA,
} from './english_translations_passages';
import { SYN_VOCAB_GRAMMAR_TRANSLATIONS_FA } from './english_translations_vocab_grammar';
import { buildSyntheticEnglishVocabGrammar } from './english_vocab_grammar';
import type { SyntheticArshadQuestion } from './types';

const PERSIAN_BLANK_NUMS = ['۱', '۲', '۳', '۴', '۵'] as const;

/**
 * 340 Sanjesh-pattern English (General C1/C2 + Civil Engineering ESP) questions:
 * - 120 Vocabulary in Context (40 General C1/C2 + 80 Civil Engineering ESP)
 * - 60 Sanjesh Grammar & Sentence Structure Traps
 * - 80 Technical Cloze (16 civil engineering passages × 5 blanks)
 * - 80 Technical Reading Comprehension (16 civil engineering passages × 5 questions)
 * Total = 340 questions (exact parity with the 12-year official Arshad 1264 English bank),
 * 100% equipped with on-demand Persian sentence and passage translations.
 */
export function buildSyntheticEnglishBank(): SyntheticArshadQuestion[] {
  const part1 = buildSyntheticEnglishVocabGrammar(1);
  const part2 = buildSyntheticEnglishCloze(part1.nextSeq);
  const part3 = buildSyntheticEnglishReading(part2.nextSeq);

  const enrichedPart1 = part1.questions.map((q, idx) => ({
    ...q,
    translationFa: SYN_VOCAB_GRAMMAR_TRANSLATIONS_FA[idx] ?? q.promptFa,
  }));

  const enrichedPart2 = part2.questions.map((q, idx) => {
    const blankSlot = PERSIAN_BLANK_NUMS[idx % 5];
    const passageFa = q.passageId ? SYN_CLOZE_PASSAGES_FA[q.passageId] : undefined;
    return {
      ...q,
      translationFa: `جای خالی شمارهٔ (${blankSlot}) در متن کلوز «${q.passageTitleFa ?? 'متن تخصصی'}» را با توجه به ترجمهٔ فارسی متن، با مناسب‌ترین گزینه کامل کنید.`,
      passageTranslationFa: passageFa,
    };
  });

  const enrichedPart3 = part3.questions.map((q) => {
    const passageFa = q.passageId ? SYN_READING_PASSAGES_FA[q.passageId] : undefined;
    return {
      ...q,
      translationFa: SYN_READING_QUESTIONS_FA[q.id] ?? q.promptFa,
      passageTranslationFa: passageFa,
    };
  });

  return [...enrichedPart1, ...enrichedPart2, ...enrichedPart3];
}
