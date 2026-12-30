import type { ArshadSubjectId } from '../../data/arshad/arshad_1264_exams';
import { INTERACTIVE_EXERCISE_MAP } from '../../data/journey/journey_interactive_exercises';
import { solveStreamlineContinuity } from '../fluids/fluid_mechanics_lab';
import { computeSecantTangentState } from '../math/konkoor_visual_engine';
import { computeSimplySupportedBeam } from './interactive_engine';
import { examCourseProgress } from './exam_course';
import type { Progress } from './progress';

function getBeam() {
  const beam = INTERACTIVE_EXERCISE_MAP.ex_statics_beam_6m;
  if (beam.archetype !== 'statics_beam_session') throw new Error('Missing workshop beam');
  return beam;
}
export const beamExercise = getBeam();

export type ModelSubject = Exclude<ArshadSubjectId, 'english'>;

export const modelControls = {
  solids: { min: 0, max: beamExercise.spanM, step: 0.5, initial: beamExercise.midspanPosM, unit: 'm' },
  math: { min: -2, max: 2, step: 0.1, initial: 1, unit: '' },
  geotech: { min: 0, max: 5, step: 0.5, initial: 1, unit: 'm' },
  fluids: { min: 60, max: 180, step: 10, initial: 140, unit: 'mm' },
  design: { min: 100, max: 400, step: 25, initial: 200, unit: 'm' },
} satisfies Record<ModelSubject, { min: number; max: number; step: number; initial: number; unit: string }>;

export function workshopModel(subject: ModelSubject, x: number) {
  switch (subject) {
    case 'solids': {
      const result = computeSimplySupportedBeam(beamExercise.spanM, beamExercise.loadKN, x);
      return { subject, ...result, solved: result.rAyKN === 8 };
    }
    case 'math': {
      const { f, y0, tangentSlope } = computeSecantTangentState(x, 0.1);
      return { subject, x, f, y0, tangentSlope, solved: Math.abs(tangentSlope + 0.8) < 1e-8 };
    }
    case 'geotech': {
      // Water table x metres below grade. Hydrostatic, no capillary suction or surcharge.
      const stress = 18 * x + 20 * (5 - x);
      const pore = 10 * (5 - x);
      return { subject, depth: x, stress, pore, effective: stress - pore, solved: stress - pore === 66 };
    }
    case 'fluids': {
      const flow = solveStreamlineContinuity({ d1Mm: 200, d2Mm: x, dischargeLs: 40, nozzleLengthM: 0.8 });
      return { subject, diameter: x, ...flow, solved: Math.abs(flow.velocityRatio - 4) < 1e-8 };
    }
    case 'design': {
      // Simple circular highway curve with a 60-degree intersection angle.
      const angle = Math.PI / 3;
      const length = x * angle;
      return { subject, radius: x, length, tangent: x * Math.tan(angle / 2), solved: Math.abs(length - 100 * Math.PI) < 1e-8 };
    }
  }
}

// Reuse the guided course's keyed sets, exclusions, due reviews and held-out exam years.
export function workshopCourse(subject: ArshadSubjectId, progress: Progress, now: Date) {
  const { blocks, papers } = examCourseProgress(subject, progress, now);
  const chapters = blocks.map(({ stage, steps }) => ({
    title: stage.title,
    sets: steps.filter(step => step.kind === 'practice'),
  })).filter(chapter => chapter.sets.length > 0);
  const sets = chapters.flatMap(chapter => chapter.sets);
  const next = sets.find(step => step.repair) ?? sets.find(step => step.due && step.done)
    ?? sets.find(step => !step.done) ?? sets[0];
  return { chapters, next, papers, total: sets.reduce((sum, step) => sum + step.items.length, 0) };
}
