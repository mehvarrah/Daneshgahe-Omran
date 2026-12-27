import type { LessonExerciseItem, ReadinessCheckItem, TieredPracticeItem } from '../../data/university_lessons_types';
import { balancedCorrectPositions, placeCorrectOption } from './quiz_options';
import { interleaveByCategory } from './learning_science';

export type PracticeSource =
  | {
      exercises: LessonExerciseItem[];
      tiered?: TieredPracticeItem[];
      flashcards?: { id: string; frontFa: string; frontEn: string; backFa: string; backEn: string }[];
    }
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
  // Retrieval practice (Make It Stick): when a lesson authors fewer than
  // four quiz items, its own flashcards become additional closed-book quiz
  // questions — front as prompt, back as key, sibling backs as distractors.
  if (!('readiness' in source) && source.flashcards && source.flashcards.length >= 2 && quiz.length < 4) {
    const cards = source.flashcards;
    Array.from({ length: 4 - quiz.length }, (_, i) => cards[i % cards.length]).forEach((card, idx) => {
      const pool = cards.filter((c) => c.id !== card.id);
      const distractors = [0, 1, 2].map((i) => pool[i % pool.length]);
      const correctText = fa ? card.backFa : card.backEn;
      const options = distractors.map((c) => (fa ? c.backFa : c.backEn));
      const correct = idx % 4;
      options.splice(correct, 0, correctText);
      quiz.push({
        id: `${card.id}_retrieval_quiz_${idx}`,
        question: fa ? card.frontFa : card.frontEn,
        solution: correctText,
        category: fa ? 'بازیابی فعال' : 'Retrieval',
        choices: { options, correct },
      });
    });
  }
  // Authored keys sit in slot 1/2 ~90% of the time; shuffle options at
  // presentation time (seeded by question id, so fa/en and re-renders agree)
  // and balance correct positions across the whole quiz set.
  if (quiz.length > 0) {
    const optionCount = Math.max(...quiz.map(q => q.choices?.options.length ?? 0));
    const targets = balancedCorrectPositions(
      quiz.length, optionCount, quiz.map(q => q.id).join('|')
    );
    quiz.forEach((q, idx) => {
      if (!q.choices) return;
      const placed = placeCorrectOption(q.choices.options, q.choices.correct, targets[idx], q.id);
      q.choices = { options: placed.options, correct: placed.correctIndex };
    });
  }
  // Interleaving (Bjork's desirable difficulties): mix conceptual, numerical,
  // combined and quiz items instead of blocking them by type.
  const byCategory = (q: PracticeQuestion) => q.category ?? 'written';
  return {
    written: interleaveByCategory(written, byCategory),
    quiz: interleaveByCategory(quiz, byCategory),
  };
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
