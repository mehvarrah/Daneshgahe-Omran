import { buildSyntheticEnglishCloze } from './english_cloze';
import { buildSyntheticEnglishReading } from './english_reading';
import { buildSyntheticEnglishVocabGrammar } from './english_vocab_grammar';
import type { SyntheticArshadQuestion } from './types';

/**
 * 340 Sanjesh-pattern English (General C1/C2 + Civil Engineering ESP) questions:
 * - 120 Vocabulary in Context (40 General C1/C2 + 80 Civil Engineering ESP)
 * - 60 Sanjesh Grammar & Sentence Structure Traps
 * - 80 Technical Cloze (16 civil engineering passages × 5 blanks)
 * - 80 Technical Reading Comprehension (16 civil engineering passages × 5 questions)
 * Total = 340 questions (exact parity with the 12-year official Arshad 1264 English bank).
 */
export function buildSyntheticEnglishBank(): SyntheticArshadQuestion[] {
  const part1 = buildSyntheticEnglishVocabGrammar(1);
  const part2 = buildSyntheticEnglishCloze(part1.nextSeq);
  const part3 = buildSyntheticEnglishReading(part2.nextSeq);
  return [...part1.questions, ...part2.questions, ...part3.questions];
}
