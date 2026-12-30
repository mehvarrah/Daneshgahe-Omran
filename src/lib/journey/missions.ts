import type { StandardUniversityLesson } from '../../data/university_lessons_types';
import { getArshadExamByYear } from '../../data/arshad/arshad_1264_exams';
import {
  ARSHAD_1264_MISSION_MAP,
  ARSHAD_1264_QUESTION_MAP,
  type ArshadExtractedQuestion,
  type ArshadPassageCrop,
} from '../../data/arshad/arshad_1264_questions';
import { type Pair } from '../../data/journey';
import { examEnglish } from '../../data/journey/exam_english';
import { drills, vocabulary } from '../../data/journey/journey_drills';
import { UNIVERSITY_FACULTIES, type FacultyId } from '../../data/university_faculties';
import { loadFacultyLessonChunk } from '../faculty/faculty_lessons_loader';
import { getPracticeGroups } from '../learning/lesson_practice';
import { buildCleanPath } from '../routing/hash_route';

const lessons = new Map(UNIVERSITY_FACULTIES.flatMap(f => f.subtopics.map(s => [s.id, { ...s, facultyId: f.id }] as const)));

/** Resolve a subtopic alias (e.g. f8_pipe_flow) to its real lesson id (f8_hydraulics). */
export function canonicalLessonId(id: string): string {
  return lessons.get(id)?.lessonId ?? id;
}

export function getMissionFacultyId(id: string): FacultyId | undefined {
  const konkoor = ARSHAD_1264_MISSION_MAP[id];
  if (konkoor) return konkoor.facultyId as FacultyId;
  if (vocabulary[id] || examEnglish[id]) return 'fac13';
  const drill = drills[id];
  const lessonId = drill?.lesson ?? id;
  if (lessonId.startsWith('ch')) return 'fac01';
  return lessons.get(lessonId)?.facultyId;
}

export function getMissionLessonUrl(id: string): string {
  const konkoor = ARSHAD_1264_MISSION_MAP[id];
  if (konkoor) return buildArshadQuestionLessonUrl(konkoor);
  if (vocabulary[id] || examEnglish[id]) return buildCleanPath({ view: 'faculties', facultyId: 'fac13' });
  const drill = drills[id];
  const lessonId = drill?.lesson ?? id;
  if (lessonId.startsWith('ch')) {
    return buildCleanPath({ view: 'chapter', chapterId: lessonId });
  }
  const facultyId = lessons.get(lessonId)?.facultyId;
  return buildCleanPath({ view: 'faculties', facultyId, lessonId: canonicalLessonId(lessonId) });
}
export { missionIds, missionSlotCount, trackIds } from './mission_catalog';

export function missionTitle(id: string): Pair {
  const konkoor = ARSHAD_1264_MISSION_MAP[id];
  if (konkoor) return [konkoor.title[0], konkoor.title[1]];
  const sub = lessons.get(id);
  return examEnglish[id]?.title ?? drills[id]?.title ?? vocabulary[id]?.title ?? [sub!.titleFa, sub!.titleEn];
}

export function buildArshadQuestionLessonUrl(
  q: Pick<ArshadExtractedQuestion, 'facultyId' | 'lessonId' | 'chapterId'>
): string {
  if (q.chapterId) {
    return buildCleanPath({ view: 'chapter', chapterId: q.chapterId });
  }
  return buildCleanPath({ view: 'faculties', facultyId: q.facultyId, lessonId: q.lessonId ? canonicalLessonId(q.lessonId) : q.lessonId });
}

export interface Question {
  prompt: string;
  options?: string[];
  // zero-based option for choice questions, exact SI value for calculations
  answer: number;
  solution: string;
  english?: boolean;
  examBadge?: string;
  examTip?: string;
  keyStatus?: ArshadExtractedQuestion['keyAlignmentStatus'];
  lessonUrl?: string;
  lessonLabel?: string;
  curriculumAdded?: boolean;
  questionNumber?: number;
  questionId?: string;
  pdfUrl?: string;
  pdfPage?: number;
  nativeDiagramId?: string;
  figureBand?: readonly [number, number];
  passageTitle?: string;
  passageSummary?: string;
  passageCrop?: ArshadPassageCrop;
  facultyId?: FacultyId;
}

export type Slot = number;
export type Item = { id: string; slot: Slot };
export interface Mission {
  title: Pair;
  notes: string[];
  example?: string;
  worked?: StandardUniversityLesson['workedExample'];
  hint?: string;
  lessonUrl: string;
  lessonLabel?: string;
  facultyId?: FacultyId;
  questions: Question[];
}

export function parseNumber(value: string): number | undefined {
  const normalized = value.trim().replace(/[۰-۹٠-٩]/g, c => String(c.charCodeAt(0) & 15)).replace('٫', '.');
  if (!/^\d+(\.\d+)?$/.test(normalized)) return;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : undefined;
}

export function shuffled<T>(items: T[]): T[] {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Fetch only the requested lesson bank. No model calls, generated answer keys or cached translations.
export async function loadMission(id: string, fa: boolean): Promise<Mission> {
  const lang = fa ? 0 : 1;
  const title = missionTitle(id);

  const konkoor = ARSHAD_1264_MISSION_MAP[id];
  if (konkoor) {
    const exam = getArshadExamByYear(konkoor.year);
    const allQs = konkoor.questionIds.map((qid) => ARSHAD_1264_QUESTION_MAP[qid]).filter(Boolean);
    const firstQ = allQs[0];
    const toQuestion = (q: ArshadExtractedQuestion): Question => {
      const yearStr = fa ? q.year.toLocaleString('fa-IR', { useGrouping: false }) : String(q.year);
      const qNumStr = fa ? q.questionNumber.toLocaleString('fa-IR', { useGrouping: false }) : String(q.questionNumber);
      return {
        prompt: fa ? q.promptFa : q.promptEn,
        options: [...(fa ? q.optionsFa : q.optionsEn)],
        answer: q.correctChoice - 1,
        solution: fa ? q.solutionFa : q.solutionEn,
        english: q.english,
        examBadge: fa
          ? `کنکور ارشد ${yearStr} · دفترچه ${q.bookletCode} · سؤال ${qNumStr}`
          : `Konkoor ${yearStr} · Booklet ${q.bookletCode} · Q${qNumStr}`,
        examTip: fa ? q.examTipFa : q.examTipEn,
        lessonUrl: buildArshadQuestionLessonUrl(q),
        lessonLabel: fa
          ? `آموزش این مبحث در ${q.facultyNameFa}: ${q.lessonTitleFa}`
          : `Study in ${q.facultyNameEn}: ${q.lessonTitleEn}`,
        curriculumAdded: q.curriculumAdded,
        questionNumber: q.questionNumber,
        keyStatus: q.keyAlignmentStatus,
        questionId: q.id,
        pdfUrl: exam?.bookletPdfUrl,
        pdfPage: q.pdfPage,
        nativeDiagramId: q.nativeDiagramId,
        figureBand: q.figureBand,
        passageTitle: fa ? q.passageTitleFa : q.passageTitleEn,
        passageSummary: q.passageSummaryFa,
        passageCrop: q.passageCrop,
        facultyId: q.facultyId as FacultyId,
      };
    };
    const missionLessonUrl = buildArshadQuestionLessonUrl(konkoor);
    return {
      title,
      notes: [...(fa ? konkoor.notesFa : konkoor.notesEn)],
      worked: konkoor.worked,
      hint: fa ? konkoor.hintFa : konkoor.hintEn,
      lessonUrl: missionLessonUrl,
      facultyId: konkoor.facultyId as FacultyId,
      lessonLabel: firstQ
        ? fa
          ? `آموزش مبحث در ${firstQ.facultyNameFa}`
          : `Study lesson in ${firstQ.facultyNameEn}`
        : undefined,
      questions: allQs.map(toQuestion),
    };
  }

  const english = examEnglish[id];
  if (english) {
    const lesson = id.startsWith('eng_g_')
      ? (await import('../../data/faculties/fac13/fac13_general_lessons')).getGeneralLessonById(id)
      : (await import('../../data/faculties/fac13/fac13_esp_lessons')).getEspLessonById(id);
    if (!lesson) throw new Error('Missing English lesson ' + id);
    return {
      title, facultyId: 'fac13', lessonUrl: getMissionLessonUrl(id),
      notes: lesson.steps.map(step => fa ? step.bodyFa : step.bodyEn),
      hint: fa ? lesson.objectivesFa[0] : lesson.objectivesEn[0],
      questions: english.quizIds.map(quizId => {
        const q = lesson.endQuiz.find(item => item.id === quizId);
        if (!q) throw new Error('Missing English quiz ' + quizId);
        return {
          english: true, facultyId: 'fac13', options: q.options, answer: q.correctIndex,
          prompt: [q.passageEn, q.promptEn].filter(Boolean).join('\n'),
          solution: fa ? q.explanationFa : q.explanationEn,
        };
      }),
    };
  }

  const vocab = vocabulary[id];
  if (vocab) {
    const question = (i: number): Question => ({
      prompt: vocab.words[i][2], options: vocab.words.map(([w]) => w), answer: i, english: true,
      solution: vocab.words[i][2].replace('___', vocab.words[i][0]),
      facultyId: 'fac13',
    });
    return { title, notes: vocab.words.map(([en, meaning, sentence]) => fa ? meaning + ' · ' + en : sentence.replace('___', en)),
      lessonUrl: buildCleanPath({ view: 'faculties', facultyId: 'fac13' }), facultyId: 'fac13', questions: [question(0), question(1)] };
  }

  const drill = drills[id];
  const lessonId = drill?.lesson ?? id;
  const facultyId = lessons.get(lessonId)?.facultyId ?? (lessonId.startsWith('ch') ? 'fac01' : undefined);
  const lessonUrl = lessonId.startsWith('ch')
    ? buildCleanPath({ view: 'chapter', chapterId: lessonId })
    : buildCleanPath({ view: 'faculties', facultyId, lessonId });
  if (drill) {
    const question = (i: 0 | 1): Question => ({
      prompt: drill.prompts[i][lang], answer: drill.answers[i], solution: drill.workings[i], facultyId,
    });
    return { title, notes: [drill.guide[lang]], example: drill.example, lessonUrl, facultyId, questions: [question(0), question(1)] };
  }

  const lesson = (await loadFacultyLessonChunk(facultyId, lessonId))[lessonId];
  const { quiz } = getPracticeGroups({ exercises: [], tiered: lesson.academicExt?.tieredExercises }, fa);
  const definitions = lesson.definitions.slice(0, 4).map(d => ({
    term: fa ? d.termFa : d.termEn, definition: fa ? d.defFa : d.defEn,
  }));
  // These two PDE chapters each introduce just one glossary entry. A one-choice
  // recall prompt gives away the answer, so use an application in its first slot.
  const application: Question | undefined = id === 'f12_f4' ? {
    prompt: fa ? 'دمای یک مرز در تمام زمان‌ها روی ۲۰ درجه ثابت است. نوع شرط چیست؟'
      : 'A boundary is held at 20 degrees at all times. What condition is prescribed?',
    options: fa ? ['نویمان', 'دیریکله', 'شرط اولیه'] : ['Neumann', 'Dirichlet', 'Initial condition'],
    answer: 1, facultyId,
    solution: fa ? 'دمای معلوم یعنی مقدار خود تابع روی مرز تعیین شده است. این شرط دیریکله است.'
      : 'The temperature itself is prescribed on the boundary, a Dirichlet condition.',
  } : id === 'f12_f6' ? {
    prompt: fa ? 'برای بررسی صحت حل عددی با یک جواب تحلیلی، کدام مقایسه معتبر است؟'
      : 'Which comparison verifies a numerical solution against an analytical benchmark?',
    options: fa ? ['هندسه و بار و شرایط مرزی یکسان', 'بار یکسان با تکیه‌گاه متفاوت', 'فقط تعداد گره‌های یکسان']
      : ['Same geometry, load and boundary conditions', 'Same load but different supports', 'Same node count only'],
    answer: 0, facultyId,
    solution: fa ? 'ابتدا باید همان مسئلهٔ فیزیکی را حل کرد. سپس با ریزکردن شبکه می‌توان روند خطا را سنجید.'
      : 'Solve the same physical problem first. Then measure how the error changes under mesh refinement.',
  } : undefined;
  const recall = (index: number): Question => ({
    prompt: (fa ? 'این تعریف مربوط به کدام اصطلاح است؟ ' : 'Which term does this describe? ') + definitions[index].definition,
    options: definitions.map(d => d.term), answer: index,
    solution: definitions[index].term + ' — ' + definitions[index].definition,
    facultyId,
  });
  const challenge = quiz.find(q => q.choices && q.choices.options.length >= 2 && q.solution);
  return {
    title, lessonUrl, facultyId, worked: lesson.workedExample,
    hint: fa ? lesson.summaryFa : lesson.summaryEn,
    notes: [
      fa ? lesson.introductionFa : lesson.introductionEn,
      ...definitions.slice(0, challenge ? 1 : 2).map(d => d.term + ' — ' + d.definition),
    ],
    questions: [application ?? recall(0), challenge ? {
      prompt: challenge.question, options: challenge.choices!.options,
      answer: challenge.choices!.correct, solution: challenge.solution, facultyId,
    } : recall(1)],
  };
}
