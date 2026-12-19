import type { LessonExerciseItem, ReadinessCheckItem, TieredPracticeItem } from '../data/university_lessons_types';

export type PracticeSource =
  | { exercises: LessonExerciseItem[]; tiered?: TieredPracticeItem[] }
  | { readiness: ReadinessCheckItem[] };

export interface PracticeQuestion {
  id: string;
  question: string;
  solution: string;
  equation?: string;
  category?: string;
  choices?: { options: string[]; correct: number };
}

export function getPracticeGroups(source: PracticeSource, fa: boolean) {
  const written: PracticeQuestion[] = [];
  const quiz: PracticeQuestion[] = [];
  const add = (item: LessonExerciseItem, tier?: TieredPracticeItem) => {
    const question: PracticeQuestion = {
      id: item.id,
      question: fa ? item.questionFa : item.questionEn,
      solution: fa ? item.solutionFa : item.solutionEn,
      equation: item.solutionLatex,
      category: fa ? tier?.categoryFa : tier?.categoryEn,
    };
    const options = fa ? tier?.optionsFa : tier?.optionsEn ?? tier?.optionsFa;
    const correct = tier?.correctIndex;
    // Keep an incomplete quiz available for self-checking without guessing a key.
    if (tier?.category === 'quiz' && options && correct !== undefined &&
        Number.isInteger(correct) && correct >= 0 && correct < options.length) {
      quiz.push({ ...question, choices: { options, correct } });
    } else {
      written.push(question);
    }
  };
  if ('readiness' in source) {
    for (const q of source.readiness) {
      quiz.push({
        id: q.id, question: fa ? q.qFa : q.qEn, solution: fa ? q.explanationFa : q.explanationEn,
        choices: { options: fa ? q.optionsFa : q.optionsEn, correct: q.correctIndex },
      });
    }
  } else {
    source.exercises.forEach(item => add(item));
    source.tiered?.forEach(item => add(item, item));
  }
  return { written, quiz };
}

export type PracticeResult = 'solved' | 'review';
export interface Attempt {
  draft?: string;
  choice?: number;
  result?: PracticeResult;
  revealed?: boolean;
}

export type PracticeAction =
  | { type: 'write'; draft: string }
  | { type: 'choose'; choice: number }
  | { type: 'check' }
  | { type: 'reveal' }
  | { type: 'rate'; result: PracticeResult }
  | { type: 'retry' };

export function updateAttempt(question: PracticeQuestion, current: Attempt, action: PracticeAction): Attempt {
  const { choices } = question;
  switch (action.type) {
    case 'write':
      return choices || current.revealed ? current : { draft: action.draft };
    case 'choose':
      return !choices || current.result || choices.options[action.choice] === undefined
        ? current : { choice: action.choice };
    case 'check': {
      if (!choices || current.choice === undefined || current.result) return current;
      const correct = current.choice === choices.correct;
      return { ...current, result: correct ? 'solved' : 'review', revealed: correct };
    }
    case 'reveal':
      return choices && !current.result ? current : { ...current, revealed: true };
    case 'rate':
      return choices || !current.revealed ? current : { ...current, result: action.result };
    case 'retry':
      return choices ? {} : { draft: current.draft };
  }
}
