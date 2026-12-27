import type { OfficialKeyRecord, SubjectId } from '../../contracts/konkoor_reverse';
import { ARSHAD_1264_EXAMS } from '../arshad/arshad_1264_exams';

/**
 * Single-source-of-truth adapter exposing complete official Sanjesh keys (1400–1405, 750 answers)
 * derived directly from Daneshgahe Omran's ARSHAD_1264_EXAMS.
 */
export const OFFICIAL_KEYS: OfficialKeyRecord[] = ARSHAD_1264_EXAMS.filter(
  (exam) => exam.year >= 1400 && exam.answerKey.every((k) => k !== null)
).map((exam) => {
  const ranges = {} as Record<SubjectId, [number, number]>;
  for (const slice of exam.subjects) {
    ranges[slice.subjectId] = [slice.from, slice.to];
  }
  return {
    year: exam.year,
    controlCode: exam.bookletCode,
    totalQuestions: exam.totalQuestions,
    ranges,
    answers: exam.answerKey.filter((k): k is 1 | 2 | 3 | 4 => k !== null),
  };
});
