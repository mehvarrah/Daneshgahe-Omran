import { examFoundationStages } from '../../data/journey';
import type { ArshadSubjectId } from '../../data/arshad/arshad_1264_exams';
import { ARSHAD_1264_MISSIONS, ARSHAD_1264_QUESTION_MAP } from '../../data/arshad/arshad_1264_questions';
import type { Progress } from './progress_state';
import type { Item } from './missions';
import { repairItems } from './mistake_repair';
import { dueToday } from './scheduler';

interface ExamTopic {
  key: string;
  example: (typeof ARSHAD_1264_QUESTION_MAP)[string];
  items: Item[];
}

const catalog = new Map<ArshadSubjectId, ExamTopic[]>();

export function examTopics(subject: ArshadSubjectId): ExamTopic[] {
  const cached = catalog.get(subject);
  if (cached) return cached;
  const groups = new Map<string, ExamTopic>();
  for (const mission of ARSHAD_1264_MISSIONS) {
    if (mission.subjectId !== subject) continue;
    mission.questionIds.forEach((questionId, slot) => {
      const question = ARSHAD_1264_QUESTION_MAP[questionId];
      const key = [question.facultyId, question.lessonId, question.chapterId ?? ''].join('/');
      const topic = groups.get(key) ?? { key, example: question, items: [] };
      topic.items.push({ id: mission.id, slot });
      groups.set(key, topic);
    });
  }
  const lessons = examFoundationStages[subject].flatMap((stage) => stage.ids);
  const rank = (topic: ExamTopic) => {
    const index = lessons.indexOf(topic.example.lessonId);
    return index < 0 ? lessons.length : index;
  };
  const topics = [...groups.values()].sort((a, b) => rank(a) - rank(b));
  catalog.set(subject, topics);
  return topics;
}

export function examPracticeState(items: Item[], progress: Progress, now: Date) {
  const pending: Item[] = [];
  const mistakes: Item[] = [];
  const cards = [];
  const entries = progress.study?.notebook?.mistakes ?? [];
  const notebookKeys = new Set(repairItems(entries, entries.length).map(item => item.id + '.' + item.slot));
  let answered = 0;
  let correct = 0;
  for (const item of items) {
    const key = item.id + '.' + item.slot;
    const record = progress.records[key];
    const missed = record?.missed || notebookKeys.has(key);
    if (missed) mistakes.push(item);
    if (!record) {
      pending.push(item);
      continue;
    }
    answered++;
    if (missed) continue;
    if (record.passed) {
      correct++;
      cards.push({ item, card: record.card });
    } else pending.push(item);
  }
  return { answered, correct, pending, mistakes, due: dueToday(cards, now).map((entry) => entry.item) };
}
