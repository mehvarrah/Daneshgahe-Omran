/**
 * Pure M.Sc. 1264 Exam Scoring & Timer Engine for Faculty 13 (ENG-000).
 *
 * Strictly distinguishes raw accuracy from practice negative-marking scores
 * and never claims official yearly Sanjesh scoring weights without booklet verification.
 */

import type {
  CefrLevel,
  CivilDomainId,
  EnglishSkillKind,
  MscExamSectionId,
  MscMockExam,
  MscQuestion,
} from '../../contracts/english_msc';

export type { MscExamSectionId, MscMockExam, MscQuestion };

export const MSC_SECTION_META: Record<
  MscExamSectionId,
  { fa: string; en: string; mappedSkill: EnglishSkillKind }
> = {
  general_vocab: {
    fa: 'واژگان عمومی و آکادمیک',
    en: 'General & Academic Vocabulary',
    mappedSkill: 'vocabulary',
  },
  grammar_structure: {
    fa: 'گرامر و ساختار آزمونی',
    en: 'Exam Grammar & Structure',
    mappedSkill: 'grammar',
  },
  cloze_passage: {
    fa: 'کلوزتست فنی عمران',
    en: 'Technical Cloze Passage',
    mappedSkill: 'esp',
  },
  civil_esp_reading: {
    fa: 'درک مطلب تخصصی عمران',
    en: 'Civil Engineering Reading Comprehension',
    mappedSkill: 'reading',
  },
};

export interface MscSectionScore {
  section: MscExamSectionId;
  correct: number;
  wrong: number;
  unanswered: number;
  total: number;
  rawPercent: number;
}

export interface MscExamEvaluation {
  correct: number;
  wrong: number;
  unanswered: number;
  total: number;
  rawPercent: number;
  /** Standard Iranian 3:1 negative-marking practice metric: (3*correct - wrong) / (3*total) * 100 */
  negativeMarkedPercent: number;
  sectionScores: MscSectionScore[];
  missedQuestions: {
    question: MscQuestion;
    selectedIndex: number | undefined;
  }[];
}

export function evaluateMscExam(
  questions: MscQuestion[],
  answers: Record<string, number | undefined>
): MscExamEvaluation {
  let correct = 0;
  let wrong = 0;
  let unanswered = 0;

  const sectionBuckets: Record<
    MscExamSectionId,
    { correct: number; wrong: number; unanswered: number; total: number }
  > = {
    general_vocab: { correct: 0, wrong: 0, unanswered: 0, total: 0 },
    grammar_structure: { correct: 0, wrong: 0, unanswered: 0, total: 0 },
    cloze_passage: { correct: 0, wrong: 0, unanswered: 0, total: 0 },
    civil_esp_reading: { correct: 0, wrong: 0, unanswered: 0, total: 0 },
  };

  const missedQuestions: { question: MscQuestion; selectedIndex: number | undefined }[] = [];

  for (const q of questions) {
    const bucket = sectionBuckets[q.section];
    bucket.total += 1;
    const selected = answers[q.id];

    if (typeof selected !== 'number') {
      unanswered += 1;
      bucket.unanswered += 1;
    } else if (selected === q.correctIndex) {
      correct += 1;
      bucket.correct += 1;
    } else {
      wrong += 1;
      bucket.wrong += 1;
      missedQuestions.push({ question: q, selectedIndex: selected });
    }
  }

  const total = questions.length;
  const rawPercent = total > 0 ? Math.round((correct / total) * 100) : 0;
  const rawNeg = total > 0 ? ((3 * correct - wrong) / (3 * total)) * 100 : 0;
  const negativeMarkedPercent = Math.round(rawNeg * 10) / 10;

  const sectionOrder: MscExamSectionId[] = [
    'general_vocab',
    'grammar_structure',
    'cloze_passage',
    'civil_esp_reading',
  ];

  const sectionScores: MscSectionScore[] = sectionOrder
    .filter((sec) => sectionBuckets[sec].total > 0)
    .map((sec) => {
      const b = sectionBuckets[sec];
      return {
        section: sec,
        correct: b.correct,
        wrong: b.wrong,
        unanswered: b.unanswered,
        total: b.total,
        rawPercent: b.total > 0 ? Math.round((b.correct / b.total) * 100) : 0,
      };
    });

  return {
    correct,
    wrong,
    unanswered,
    total,
    rawPercent,
    negativeMarkedPercent,
    sectionScores,
    missedQuestions,
  };
}

export function formatExamTimer(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
