/**
 * Unified Registry for Chopra 4th Edition — Phase 8 Complete Study Pack & Exam Prep
 * Aggregates all 26 chapters & appendices (f7_ch01..f7_ch23, f7_app_a..f7_app_c).
 */

import { CHOPRA_STUDY_PACK_CH01_07 } from './chopra_study_pack_ch01_07';
import { CHOPRA_STUDY_PACK_CH08_14 } from './chopra_study_pack_ch08_14';
import { CHOPRA_STUDY_PACK_CH15_20 } from './chopra_study_pack_ch15_20';
import { CHOPRA_STUDY_PACK_CH21_APP } from './chopra_study_pack_ch21_app';
import {
  CHOPRA_CROSS_CHAPTER_QUESTIONS,
  CHOPRA_PART_EXAMS,
  type ChopraChapterStudyPack,
  type ChopraFlashcard,
  type ChopraMcqQuestion,
  type PartCapstoneExamSpec,
} from './chopra_study_pack_types';

export * from './chopra_study_pack_types';

export const CHOPRA_STUDY_PACK_BY_ID: Record<string, ChopraChapterStudyPack> = {
  ...CHOPRA_STUDY_PACK_CH01_07,
  ...CHOPRA_STUDY_PACK_CH08_14,
  ...CHOPRA_STUDY_PACK_CH15_20,
  ...CHOPRA_STUDY_PACK_CH21_APP,
};

export const CHOPRA_STUDY_PACK_ORDER: string[] = [
  'f7_ch01', 'f7_ch02', 'f7_ch03', 'f7_ch04', 'f7_ch05', 'f7_ch06', 'f7_ch07', 'f7_ch08',
  'f7_ch09', 'f7_ch10', 'f7_ch11', 'f7_ch12', 'f7_ch13', 'f7_ch14', 'f7_ch15', 'f7_ch16',
  'f7_ch17', 'f7_ch18', 'f7_ch19', 'f7_ch20', 'f7_ch21', 'f7_ch22', 'f7_ch23',
  'f7_app_a', 'f7_app_b', 'f7_app_c',
];

export const CHOPRA_ORDERED_STUDY_PACKS: ChopraChapterStudyPack[] = CHOPRA_STUDY_PACK_ORDER
  .map((id) => CHOPRA_STUDY_PACK_BY_ID[id])
  .filter((p): p is ChopraChapterStudyPack => Boolean(p));

export const ALL_CHOPRA_FLASHCARDS: (ChopraFlashcard & { chapterId: string; chapterLabelFa: string })[] =
  CHOPRA_ORDERED_STUDY_PACKS.flatMap((pack) =>
    pack.flashcards.map((fc) => ({
      ...fc,
      chapterId: pack.lessonId,
      chapterLabelFa: pack.chapterLabelFa,
    })),
  );

export const ALL_CHOPRA_CHAPTER_MCQS: ChopraMcqQuestion[] =
  CHOPRA_ORDERED_STUDY_PACKS.flatMap((pack) => pack.mcqs);

export const ALL_CHOPRA_EXAM_MCQS: ChopraMcqQuestion[] = [
  ...ALL_CHOPRA_CHAPTER_MCQS,
  ...CHOPRA_CROSS_CHAPTER_QUESTIONS,
];

export function getChopraStudyPack(lessonId: string): ChopraChapterStudyPack | null {
  return CHOPRA_STUDY_PACK_BY_ID[lessonId] ?? null;
}

export function getQuestionsForPartExam(exam: PartCapstoneExamSpec): ChopraMcqQuestion[] {
  if (exam.includeCrossChapter) {
    return CHOPRA_CROSS_CHAPTER_QUESTIONS;
  }
  const idSet = new Set(exam.chapterIds);
  return ALL_CHOPRA_CHAPTER_MCQS.filter((q) => idSet.has(q.chapterId));
}

export { CHOPRA_CROSS_CHAPTER_QUESTIONS, CHOPRA_PART_EXAMS };
