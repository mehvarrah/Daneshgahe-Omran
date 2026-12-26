// Lightweight catalog shared with Node. The full question bank stays in the client.
import { ARSHAD_1264_EXAMS } from '../../data/arshad_1264_exams.ts';
import { specialties, stagesFor, paths, type Goal, type Specialty } from '../../data/journey.ts';
import { PLACEMENT_SKILL_DOMAINS } from '../../data/journey_phase4_catalog.ts';

export const trackIds = (goal: Goal, specialty?: Specialty) => stagesFor(goal, specialty).flatMap(stage => stage.ids);
export const missionIds = [...new Set([
  ...trackIds('exam'), ...trackIds('engineer'),
  ...(Object.keys(specialties) as Specialty[]).flatMap(branch => trackIds('graduate', branch)),
])];

const slots = new Map<string, number>(ARSHAD_1264_EXAMS.flatMap(exam => exam.subjects.map(
  subject => [`k${exam.year}_${subject.subjectId}`, subject.to - subject.from + 1] as const
)));

export function missionSlotCount(id: string): number {
  return slots.get(id) ?? 2;
}

// Retain the original three workshop credits alongside the adaptive skill catalog.
export const placementIds = new Set([
  ...paths.exam[0].ids,
  ...PLACEMENT_SKILL_DOMAINS.map(domain => domain.missionId),
]);

export function validItem(id: string, slot: number): boolean {
  return missionIds.includes(id) && Number.isInteger(slot) && slot >= 0 && slot < missionSlotCount(id);
}
