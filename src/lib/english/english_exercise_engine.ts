/**
 * Pure Evaluation & Adaptive Recommendation Engine for all 16 Exercise Types
 * in Faculty 13 (ENG-000): General & Civil Engineering English.
 *
 * Deterministic, side-effect free, and unit-tested with node:test.
 */

import type {
  EnglishExercise,
  EnglishExerciseType,
  EnglishLesson,
  EnglishSkillNode,
} from '../../data/faculties/fac13/fac13_english_types';

export const ALL_16_EXERCISE_TYPES: readonly EnglishExerciseType[] = [
  'mcq',
  'fill_blank',
  'match_pairs',
  'sentence_order',
  'error_detection',
  'listening_mcq',
  'pronunciation_check',
  'sentence_build',
  'translation_bi',
  'reading_comp',
  'summary_write',
  'short_answer',
  'dialogue_complete',
  'esp_vocab',
  'tech_paragraph',
  'diagram_interpret',
] as const;

export const EXERCISE_TYPE_LABELS: Record<
  EnglishExerciseType,
  { fa: string; en: string }
> = {
  mcq: { fa: 'چندگزینه‌ای', en: 'Multiple Choice' },
  fill_blank: { fa: 'جای‌خالی', en: 'Fill in the Blank' },
  match_pairs: { fa: 'جورکردن واژه و معنی', en: 'Match Pairs' },
  sentence_order: { fa: 'مرتب‌کردن جمله', en: 'Sentence Ordering' },
  error_detection: { fa: 'تشخیص خطای گرامری', en: 'Error Detection' },
  listening_mcq: { fa: 'شنیدن و انتخاب پاسخ', en: 'Listening Comprehension' },
  pronunciation_check: { fa: 'تشخیص تلفظ و آواشناسی', en: 'Pronunciation & Stress' },
  sentence_build: { fa: 'جمله‌سازی', en: 'Sentence Building' },
  translation_bi: { fa: 'ترجمه دوطرفه', en: 'Bilingual Translation' },
  reading_comp: { fa: 'درک مطلب', en: 'Reading Comprehension' },
  summary_write: { fa: 'خلاصه‌نویسی', en: 'Summary Writing' },
  short_answer: { fa: 'پاسخ کوتاه تشریحی', en: 'Short Analytical Answer' },
  dialogue_complete: { fa: 'تکمیل مکالمه', en: 'Dialogue Completion' },
  esp_vocab: { fa: 'واژگان تخصصی و هم‌آیی', en: 'Technical Vocabulary' },
  tech_paragraph: { fa: 'درک پاراگراف فنی عمران', en: 'Civil Engineering Paragraph' },
  diagram_interpret: { fa: 'تفسیر نمودار یا فرایند مهندسی', en: 'Diagram & Process Interpretation' },
};

export type ExerciseUserInput =
  | { kind: 'mcq'; selectedIndex: number }
  | { kind: 'fill_blank'; text: string }
  | { kind: 'match_pairs'; pairs: Record<string, string> }
  | { kind: 'sentence_order'; orderedTokens: string[] }
  | { kind: 'error_detection'; selectedSegmentIndex: number }
  | { kind: 'open_response'; text: string };

export interface ExerciseEvaluationResult {
  isCorrect: boolean;
  userAnswerSummary: string;
  correctAnswerSummary: string;
  matchedKeywords?: string[];
  missingKeywords?: string[];
  feedbackNoteFa?: string;
  feedbackNoteEn?: string;
}

export function normalizeEnglishText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[.,!?;:"()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function evaluateEnglishExercise(
  exercise: EnglishExercise,
  input: ExerciseUserInput
): ExerciseEvaluationResult {
  switch (exercise.type) {
    case 'mcq':
    case 'listening_mcq':
    case 'pronunciation_check':
    case 'reading_comp':
    case 'dialogue_complete':
    case 'esp_vocab':
    case 'tech_paragraph':
    case 'diagram_interpret': {
      const selectedIdx = input.kind === 'mcq' ? input.selectedIndex : -1;
      const isCorrect = selectedIdx === exercise.correctIndex;
      const userAnswerSummary =
        selectedIdx >= 0 && selectedIdx < exercise.options.length
          ? exercise.options[selectedIdx]
          : '(no selection)';
      const correctAnswerSummary = exercise.options[exercise.correctIndex] ?? '';
      return {
        isCorrect,
        userAnswerSummary,
        correctAnswerSummary,
      };
    }

    case 'fill_blank': {
      const rawText = input.kind === 'fill_blank' ? input.text : '';
      const normalized = normalizeEnglishText(rawText);
      const isCorrect =
        normalized.length > 0 &&
        exercise.acceptedAnswers.some(
          (ans) => normalizeEnglishText(ans) === normalized
        );
      return {
        isCorrect,
        userAnswerSummary: rawText.trim() || '(empty)',
        correctAnswerSummary: exercise.acceptedAnswers[0] ?? '',
      };
    }

    case 'match_pairs': {
      const submitted = input.kind === 'match_pairs' ? input.pairs : {};
      const totalPairs = exercise.pairs.length;
      let matched = 0;
      const userSummaryParts: string[] = [];
      for (const pair of exercise.pairs) {
        const chosen = submitted[pair.left];
        if (chosen && normalizeEnglishText(chosen) === normalizeEnglishText(pair.right)) {
          matched += 1;
        }
        userSummaryParts.push(`${pair.left} → ${chosen || '?'}`);
      }
      const isCorrect = totalPairs > 0 && matched === totalPairs;
      return {
        isCorrect,
        userAnswerSummary: userSummaryParts.join(' | '),
        correctAnswerSummary: exercise.pairs.map((p) => `${p.left} → ${p.right}`).join(' | '),
        feedbackNoteFa: isCorrect
          ? 'همه جفت‌های واژه و معنی به درستی تطبیق داده شدند.'
          : `${matched} از ${totalPairs} جفت صحیح بود. جفت‌های نادرست را بررسی و دوباره تلاش کنید.`,
        feedbackNoteEn: isCorrect
          ? 'All pairs matched accurately.'
          : `${matched} of ${totalPairs} pairs matched. Review the mismatches and retry.`,
      };
    }

    case 'sentence_order': {
      const tokens = input.kind === 'sentence_order' ? input.orderedTokens : [];
      const builtSentence = tokens.join(' ').trim();
      const isCorrect =
        normalizeEnglishText(builtSentence) ===
        normalizeEnglishText(exercise.correctSentence);
      return {
        isCorrect,
        userAnswerSummary: builtSentence || '(empty)',
        correctAnswerSummary: exercise.correctSentence,
      };
    }

    case 'error_detection': {
      const idx = input.kind === 'error_detection' ? input.selectedSegmentIndex : -1;
      const isCorrect = idx === exercise.errorSegmentIndex;
      const chosenSeg =
        idx >= 0 && idx < exercise.segments.length
          ? exercise.segments[idx]
          : '(no selection)';
      const faultySeg = exercise.segments[exercise.errorSegmentIndex] ?? '';
      return {
        isCorrect,
        userAnswerSummary: chosenSeg,
        correctAnswerSummary: `${faultySeg} → ${exercise.correctedSegment}`,
      };
    }

    case 'sentence_build':
    case 'translation_bi':
    case 'summary_write':
    case 'short_answer': {
      const rawText = input.kind === 'open_response' ? input.text : '';
      const normalized = normalizeEnglishText(rawText);
      const wordCount = normalized ? normalized.split(' ').length : 0;

      const matchedKeywords: string[] = [];
      const missingKeywords: string[] = [];

      for (const kwSpec of exercise.requiredKeywords) {
        // Support pipe-separated synonyms inside requiredKeywords, e.g. "stress|load"
        const alternatives = kwSpec
          .split('|')
          .map((s) => normalizeEnglishText(s))
          .filter(Boolean);
        const found = alternatives.some((alt) => normalized.includes(alt));
        if (found) {
          matchedKeywords.push(kwSpec.split('|')[0]);
        } else {
          missingKeywords.push(kwSpec.split('|')[0]);
        }
      }

      const requiredCount = exercise.requiredKeywords.length;
      const minThreshold = requiredCount <= 2 ? requiredCount : Math.ceil(requiredCount * 0.7);
      const minWords = exercise.type === 'summary_write' ? 6 : 3;
      const isCorrect = wordCount >= minWords && matchedKeywords.length >= minThreshold;

      return {
        isCorrect,
        userAnswerSummary: rawText.trim() || '(empty)',
        correctAnswerSummary: exercise.modelAnswerEn,
        matchedKeywords,
        missingKeywords,
        feedbackNoteFa: isCorrect
          ? 'پاسخ شما ساختار مناسب و کلیدواژه‌های کلیدی علمی را پوشش می‌دهد. پاسخ خود را با پاسخ نمونه مقایسه کنید.'
          : wordCount < minWords
            ? `لطفاً یک جمله کامل انگلیسی بنویسید (حداقل ${minWords} کلمه) و از کلیدواژه‌های راهنما استفاده کنید.`
            : `برای دقت بیشتر، سعی کنید مفاهیم کلیدی (${missingKeywords.join('، ')}) را در پاسخ خود بگنجانید.`,
        feedbackNoteEn: isCorrect
          ? 'Your response covers the essential target concepts. Compare your phrasing with the model answer below.'
          : wordCount < minWords
            ? `Write a complete response (at least ${minWords} words) using the target structures.`
            : `Try incorporating the missing key concepts (${missingKeywords.join(', ')}) for full accuracy.`,
      };
    }
  }
}

export interface AdaptiveNextStepRecommendation {
  action: 'advance' | 'reinforce';
  recommendedDifficulty: 1 | 2 | 3;
  nextLessonId?: string;
  nextLessonTitleFa?: string;
  nextLessonTitleEn?: string;
  messageFa: string;
  messageEn: string;
}

export function recommendNextLessonAndDifficulty(params: {
  currentLesson: EnglishLesson;
  quizCorrect: number;
  quizTotal: number;
  exerciseAccuracyPercent: number;
  allLessons: EnglishLesson[];
  skillTree: EnglishSkillNode[];
}): AdaptiveNextStepRecommendation {
  const quizPercent =
    params.quizTotal > 0
      ? Math.round((params.quizCorrect / params.quizTotal) * 100)
      : params.exerciseAccuracyPercent;
  const combinedScore = Math.round((quizPercent + params.exerciseAccuracyPercent) / 2);

  const currentIdx = params.allLessons.findIndex((l) => l.id === params.currentLesson.id);
  const nextLesson =
    currentIdx >= 0 && currentIdx + 1 < params.allLessons.length
      ? params.allLessons[currentIdx + 1]
      : undefined;

  if (combinedScore < 65) {
    return {
      action: 'reinforce',
      recommendedDifficulty: 1,
      nextLessonId: params.currentLesson.id,
      nextLessonTitleFa: params.currentLesson.titleFa,
      nextLessonTitleEn: params.currentLesson.titleEn,
      messageFa: `میانگین دقت شما در این درس ${combinedScore}٪ بود. پیشنهاد می‌شود ابتدا اشتباهات ثبت‌شده در دفترچه اشتباهات را مرور کرده و تمرین‌های این درس را دوباره انجام دهید (دسترسی شما به درس بعدی همچنان آزاد است).`,
      messageEn: `Your combined accuracy was ${combinedScore}%. We recommend reviewing your Mistake Notebook and retrying this lesson's drills before moving on (the next lesson remains unlocked).`,
    };
  }

  const nextDiff: 1 | 2 | 3 = combinedScore >= 85 ? 3 : 2;

  if (nextLesson) {
    return {
      action: 'advance',
      recommendedDifficulty: nextDiff,
      nextLessonId: nextLesson.id,
      nextLessonTitleFa: nextLesson.titleFa,
      nextLessonTitleEn: nextLesson.titleEn,
      messageFa:
        combinedScore >= 85
          ? `عملکرد بسیار خوب (${combinedScore}٪)! آماده حرکت به درس بعدی (${nextLesson.code}: ${nextLesson.titleFa}) با سطح چالش بالاتر هستید.`
          : `تسلط مطلوب (${combinedScore}٪). می‌توانید به درس بعدی (${nextLesson.code}: ${nextLesson.titleFa}) بروید و هم‌زمان کارت‌های مرور فاصله‌دار را تمرین کنید.`,
      messageEn:
        combinedScore >= 85
          ? `Strong mastery (${combinedScore}%)! You are ready to advance to ${nextLesson.code}: ${nextLesson.titleEn} at elevated challenge.`
          : `Solid progress (${combinedScore}%). Proceed to ${nextLesson.code}: ${nextLesson.titleEn} while reinforcing saved cards in SM-2.`,
    };
  }

  // Completed final General English lesson (C2) -> suggest Civil ESP Track
  const firstEspNode = params.skillTree.find((n) => n.track === 'esp_civil');
  return {
    action: 'advance',
    recommendedDifficulty: 3,
    nextLessonId: undefined,
    nextLessonTitleFa: firstEspNode?.titleFa,
    nextLessonTitleEn: firstEspNode?.titleEn,
    messageFa: `تبریک! مسیر انگلیسی عمومی تا سطح C2 را با دقت ${combinedScore}٪ به پایان رساندید. گام بعدی شما تمرکز عمیق بر ۷ گرایش انگلیسی تخصصی عمران (فاز ۵) و آمادگی ارشد ۱۲۶۴ (فاز ۶) است.`,
    messageEn: `Congratulations! You completed the General English path through C2 (${combinedScore}%). Your next milestone is the 7-domain Civil Engineering ESP track.`,
  };
}
