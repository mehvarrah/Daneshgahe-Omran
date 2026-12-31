import type { ArshadSubjectId } from '../../../data/arshad/arshad_1264_exams';
import { buildSyntheticDesignBank } from './design_bank';
import { buildSyntheticEnglishBank } from './english_bank';
import { buildSyntheticFluidsBank } from './fluids_bank';
import { buildSyntheticGeotechBank } from './geotech_bank';
import { buildSyntheticMathBank } from './math_bank';
import { buildSyntheticSolidsBank } from './solids_bank';
import type { SyntheticArshadQuestion } from './types';

export type { SyntheticArshadQuestion } from './types';

export interface SyntheticBankStats {
  readonly total: number;
  readonly bySubject: Record<ArshadSubjectId, number>;
  readonly patternCount: number;
  readonly passageCount: number;
}

let cachedBank: readonly SyntheticArshadQuestion[] | null = null;
let cachedStats: SyntheticBankStats | null = null;

/**
 * Lazy-cached 1,560-question Sanjesh-pattern synthetic bank with exact 6-subject parity
 * against the 12-year official Arshad Code 1264 archive:
 *   english: 340 · math: 180 · solids: 230 · geotech: 230 · fluids: 230 · design: 350
 *   TOTAL = 1,560
 */
export function getSyntheticArshadBank(): readonly SyntheticArshadQuestion[] {
  if (!cachedBank) {
    cachedBank = [
      ...buildSyntheticEnglishBank(),
      ...buildSyntheticMathBank(),
      ...buildSyntheticSolidsBank(),
      ...buildSyntheticGeotechBank(),
      ...buildSyntheticFluidsBank(),
      ...buildSyntheticDesignBank(),
    ];
  }
  return cachedBank;
}

export function getSyntheticBankStats(): SyntheticBankStats {
  if (!cachedStats) {
    const bank = getSyntheticArshadBank();
    const bySubject: Record<ArshadSubjectId, number> = {
      english: 0,
      math: 0,
      solids: 0,
      geotech: 0,
      fluids: 0,
      design: 0,
    };
    const patterns = new Set<string>();
    const passages = new Set<string>();
    for (const q of bank) {
      bySubject[q.subjectId] += 1;
      patterns.add(q.patternId);
      if (q.passageId) passages.add(q.passageId);
    }
    cachedStats = {
      total: bank.length,
      bySubject,
      patternCount: patterns.size,
      passageCount: passages.size,
    };
  }
  return cachedStats;
}
