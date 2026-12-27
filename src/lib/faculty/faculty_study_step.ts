import type { FacultyCurriculumNode } from '../learning/study_progress';

/** Count lessons only. Chapters, language tools and advanced references have separate progress. */
export function getFacultyStudyStep(
  nodes: readonly FacultyCurriculumNode[],
  completed: readonly string[],
  lastLessonId?: string,
) {
  const lessons = nodes.filter(node =>
    node.kind === 'lesson' || (node.kind === 'english_studio' && node.englishLessonId)
  );
  if (!lessons.length) return null;
  const done = new Set(completed);
  const remaining = lessons.filter(node => !done.has(node.targetId));
  const resume = remaining.find(node => node.targetId === lastLessonId);
  const target = resume ?? remaining[0] ?? lessons[0];
  const action = resume ? 'resume' : !remaining.length ? 'review'
    : remaining.length < lessons.length ? 'next' : 'start';
  return { target, action, total: lessons.length, completed: lessons.length - remaining.length } as const;
}
