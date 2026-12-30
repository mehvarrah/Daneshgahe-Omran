// Lightweight catalog shared with Node. The full question bank stays in the client.
import { ARSHAD_1264_EXAMS, type ArshadSubjectId } from '../../data/arshad/arshad_1264_exams.ts';
import { examFoundationStages, specialties, stagesFor, paths, type Goal, type Specialty } from '../../data/journey.ts';
import { examEnglish } from '../../data/journey/exam_english.ts';
import { PLACEMENT_SKILL_DOMAINS } from '../../data/journey/journey_mastery_catalog.ts';

export const trackIds = (goal: Goal, specialty?: Specialty) => stagesFor(goal, specialty).flatMap(stage => stage.ids);
export const missionIds = [...new Set([
  ...trackIds('exam'), ...trackIds('engineer'),
  ...(Object.keys(specialties) as Specialty[]).flatMap(branch => trackIds('graduate', branch)),
])];

const foundationSubjects = new Map(
  (Object.keys(examFoundationStages) as ArshadSubjectId[]).flatMap(subject =>
    examFoundationStages[subject].flatMap(stage => stage.ids.map(id => [id, subject] as const))),
);

const slots = new Map<string, { year: number; from: number; count: number; subject: ArshadSubjectId }>(ARSHAD_1264_EXAMS.flatMap(exam => exam.subjects.map(
  subject => [`k${exam.year}_${subject.subjectId}`, { year: exam.year, subject: subject.subjectId, from: subject.from, count: subject.to - subject.from + 1 }] as const
)));

export function examMissionSubject(id: string): ArshadSubjectId | undefined {
  return slots.get(id)?.subject ?? foundationSubjects.get(id);
}

export function missionSlotCount(id: string): number {
  return slots.get(id)?.count ?? examEnglish[id]?.quizIds.length ?? 2;
}

export function bankQuestionId(id: string, slot: number): string | undefined {
  const subject = slots.get(id);
  return subject ? `q_${subject.year}_${subject.from + slot}` : undefined;
}

// Retain the original three workshop credits alongside the adaptive skill catalog.
export const placementIds = new Set([
  ...paths.exam[0].ids,
  ...PLACEMENT_SKILL_DOMAINS.map(domain => domain.missionId),
]);

export function validItem(id: string, slot: number): boolean {
  return missionIds.includes(id) && Number.isInteger(slot) && slot >= 0 && slot < missionSlotCount(id);
}
