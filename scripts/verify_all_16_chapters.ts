/**
 * Exhaustive 16-chapter, 164-module, 34-solved-problem, and Appendices A–E integrity check.
 * Run with: npx tsx scripts/verify_all_16_chapters.ts
 */

import data from '../src/data/mecmovies.json';
import { FA_MOVIES, FA_CHAPTERS } from '../src/data/translations_fa';
import { getModuleSpec } from '../src/data/module_specs';
import { buildStoryboardForModule } from '../src/data/lesson_storyboards';
import { CHAPTERS_RICH } from '../src/data/chapters/chapters_rich';
import { CHAPTER_FULL_LESSONS } from '../src/data/chapters/chapter_lessons_full';
import { resolveSubVariant } from '../src/components/diagrams/EngineeringDiagram';
import { mapDiagramTo3DMode } from '../src/components/mechanics/Mechanics3DViewer';
import {
  STEEL_SHAPES_TABLE,
  MATERIAL_PROPERTIES_TABLE,
  FUNDAMENTAL_EQUATIONS_SUMMARY,
  BEAM_DEFLECTION_CASES,
  CENTROID_SHAPES,
  INERTIA_SHAPES,
} from '../src/data/chapters/appendices_data';
import { SOLVED_PROBLEMS_BANK } from '../src/data/solved_problems_bank';
import { GRADED_EXAM_BANK } from '../src/data/exams_bank';

let passed = 0;
let failed = 0;

function check(name: string, cond: boolean, details?: string) {
  if (cond) {
    passed++;
  } else {
    failed++;
    console.error(`❌ FAIL: ${name}${details ? ' — ' + details : ''}`);
  }
}

const chapters = (data as any).chapters as {
  id: string;
  num: number | null;
  title: string;
  movies: { file: string; title: string; category: string }[];
}[];

check('Has 16 chapter groups (15 core + ch16 Appendices)', chapters.length === 16, `got ${chapters.length}`);

let moduleCount = 0;
let minSlides = 999;
let maxSlides = 0;

for (const ch of chapters) {
  check(`Chapter ${ch.id} has Persian translation`, Boolean(FA_CHAPTERS[ch.id]));
  check(`Chapter ${ch.id} has rich study guide`, Boolean(CHAPTERS_RICH[ch.id]));
  check(`Chapter ${ch.id} has full textbook study guide`, Boolean(CHAPTER_FULL_LESSONS[ch.id]));

  ch.movies.forEach((m, idx) => {
    moduleCount++;
    const isDup = ch.id === 'ch12' && idx === 13;
    const modKey = isDup ? 'ch12/m12_14_dup' : `${ch.id}/${m.file}`;

    if (!isDup) {
      check(`${modKey} has FA translation`, Boolean(FA_MOVIES[`${ch.id}/${m.file}`]));
    }

    const spec = getModuleSpec(modKey);
    check(`${modKey} has theorySteps >= 1 with valid text/eq`, spec.theorySteps.length >= 1 && Boolean(spec.theorySteps[0]?.titleFa && spec.theorySteps[0]?.bodyFa));
    check(`${modKey} has params >= 1`, spec.params.length >= 1);
    check(`${modKey} has fields >= 1`, spec.fields.length >= 1);
    check(`${modKey} has checkpoints >= 1`, spec.checkpoints.length >= 1);

    spec.checkpoints.forEach((cp, ci) => {
      check(`${modKey} cp[${ci}] answerIdx valid`, cp.answerIdx >= 0 && cp.answerIdx < cp.options.length);
    });

    const pDef: Record<string, number> = {};
    const pMin: Record<string, number> = {};
    const pMax: Record<string, number> = {};
    spec.params.forEach((p) => {
      pDef[p.key] = p.defaultVal;
      pMin[p.key] = p.min;
      pMax[p.key] = p.max;
    });
    spec.fields.forEach((f) => {
      const vDef = f.compute(pDef);
      const vMin = f.compute(pMin);
      const vMax = f.compute(pMax);
      check(`${modKey} field ${f.id} finite at default`, Number.isFinite(vDef), `got ${vDef}`);
      check(`${modKey} field ${f.id} finite at min`, Number.isFinite(vMin), `got ${vMin}`);
      check(`${modKey} field ${f.id} finite at max`, Number.isFinite(vMax), `got ${vMax}`);
    });

    const slides = buildStoryboardForModule(spec);
    minSlides = Math.min(minSlides, slides.length);
    maxSlides = Math.max(maxSlides, slides.length);
    check(`${modKey} storyboard >= 6 slides`, slides.length >= 6, `got ${slides.length}`);
    check(`${modKey} starts with overview`, slides[0]?.animScene === 'overview');
    check(`${modKey} ends with live_lab`, slides[slides.length - 1]?.animScene === 'live_lab');
    let hasConsecutiveDup = false;
    for (let s = 1; s < slides.length; s++) {
      if (slides[s].animScene === slides[s - 1].animScene) {
        hasConsecutiveDup = true;
      }
    }
    check(`${modKey} zero consecutive duplicate animScenes`, !hasConsecutiveDup);

    const sv = resolveSubVariant(spec.diagram, modKey);
    const mode3d = mapDiagramTo3DMode(spec.diagram, modKey);
    check(`${modKey} resolves 2D subVariant (${sv})`, Boolean(sv));
    check(`${modKey} resolves 3D Mode3D (${mode3d})`, Boolean(mode3d));
  });
}

// Appendices A–E & Solved Problems & Graded Exam checks
check('Appendix A centroids populated', CENTROID_SHAPES.length >= 5);
check('Appendix A inertias populated', INERTIA_SHAPES.length >= 5);
check('Appendix B steel shapes populated', STEEL_SHAPES_TABLE.length >= 8);
check('Appendix C beam deflections populated', BEAM_DEFLECTION_CASES.length >= 6);
check('Appendix D material properties populated', MATERIAL_PROPERTIES_TABLE.length >= 10);
check('Appendix E fundamental equations populated', FUNDAMENTAL_EQUATIONS_SUMMARY.length >= 4);

check('34 Solved problems populated', SOLVED_PROBLEMS_BANK.length === 34, `got ${SOLVED_PROBLEMS_BANK.length}`);
for (const sp of SOLVED_PROBLEMS_BANK) {
  const pInit: Record<string, number> = {};
  sp.params.forEach((pr) => {
    pInit[pr.key] = pr.defaultVal;
  });
  const out = sp.solve(pInit);
  check(`Solved problem ${sp.id} finite answerValue`, Number.isFinite(out.answerValue), `got ${out.answerValue}`);
  check(`Solved problem ${sp.id} has derivation steps >= 2`, out.steps.length >= 2, `got ${out.steps.length}`);
}

check('Graded exam bank populated', GRADED_EXAM_BANK.length >= 20, `got ${GRADED_EXAM_BANK.length}`);
for (const q of GRADED_EXAM_BANK) {
  if (q.kind === 'mcq') {
    const optsLen = q.options?.length ?? 0;
    const ansIdx = q.answerIdx ?? -1;
    check(`Exam MCQ ${q.id} valid answer index`, optsLen >= 2 && ansIdx >= 0 && ansIdx < optsLen);
  } else {
    check(`Exam numeric ${q.id} finite correctValue`, Number.isFinite(q.correctValue), `got ${q.correctValue}`);
    check(`Exam numeric ${q.id} valid formulaTex`, Boolean(q.formulaTex && q.explainFa));
  }
}

console.log(`\nMODULES VERIFIED: ${moduleCount} across ${chapters.length} chapter groups`);
console.log(`SLIDE COUNT RANGE PER MODULE: ${minSlides} .. ${maxSlides} slides`);
console.log(`SOLVED PROBLEMS VERIFIED: ${SOLVED_PROBLEMS_BANK.length} | EXAM QUESTIONS: ${GRADED_EXAM_BANK.length}`);
console.log(`SUMMARY: ${passed} passed, ${failed} failed (total ${passed + failed} assertions)`);

if (failed > 0) {
  process.exit(1);
}
