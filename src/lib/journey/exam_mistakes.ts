import { ARSHAD_1264_QUESTION_MAP } from '../../data/arshad/arshad_1264_questions';
import { buildArshadQuestionLessonUrl } from './missions';
import { bankItem } from './question_practice';
import type { MasteryNotebookStore, MistakeNotebookEntry } from './study_records';

export function addExamMistakes(
  notebook: MasteryNotebookStore,
  attempt: { id: string; completedAt: string },
  questionIds: readonly string[],
): MasteryNotebookStore {
  const knownEntries = new Set(notebook.mistakes.map(entry => entry.id));
  const openQuestions = new Set(notebook.mistakes.filter(entry => !entry.resolved).map(entry => entry.questionId));
  const added: MistakeNotebookEntry[] = [];
  for (const questionId of new Set(questionIds)) {
    const id = attempt.id + ':' + questionId;
    if (knownEntries.has(id) || openQuestions.has(questionId)) continue;
    const item = bankItem(questionId);
    if (!item) continue;
    const q = ARSHAD_1264_QUESTION_MAP[questionId];
    added.push({
      id, questionId, missionId: item.id, slot: item.slot, skillId: q.subjectId,
      prompt: (q.english ? q.promptEn || q.promptFa : q.promptFa).slice(0, 180),
      category: 'unknown', studentClassified: false, resolved: false,
      remedialMissionId: item.id, lessonUrl: buildArshadQuestionLessonUrl(q),
      createdAt: attempt.completedAt,
    });
  }
  return added.length ? { ...notebook, mistakes: [...added, ...notebook.mistakes].slice(0, 300) } : notebook;
}
