/**
 * Phase 8 Scientific Control, Formula Intelligence, Security & Technical QA Audit Suite
 * for Civil Engineering Fluid Mechanics (CE-801 — Phases 1–8).
 *
 * Run with: npx --yes tsx --test src/data/fluids_course/phase8_qa_audit.test.ts
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import {
  FLUID_CHAPTERS_14,
  FLUID_DOWNSTREAM_BOUNDARIES,
  FLUID_PREREQ_REFRESHERS,
  FLUID_SIMULATIONS_12,
  FLUID_SOFTWARE_GUIDES,
  FLUID_TEXTBOOK_REFERENCES,
  FLUID_UNIVERSITY_SYLLABI,
  FLUID_VIRTUAL_LABS_15,
} from './curriculum_map';
import { FLUIDS_CH01_04_LESSONS } from './chapters_01_04_lessons';
import { FLUID_VIRTUAL_LAB_DATASETS } from './virtual_labs_data';
import {
  FLUID_COMPETENCY_OUTCOMES_9,
  FLUID_OFFICIAL_STANDARDS_AND_GUIDES,
  FLUID_PROBLEM_BANK,
  FLUID_SELF_ASSESSMENT_EXAMS,
  FLUID_SOFTWARE_EXERCISES,
} from './assessment_and_resources';
import { FAC08_WATER_LESSONS } from '../faculties/fac08/fac08_water_lessons';
import { parseFormulaAst } from '../../lib/formula_intelligence/formula_ast_parser';
import {
  resolveFormulaOverview,
  resolveSymbolExplanation,
} from '../../lib/formula_intelligence/context_and_explanation';
import {
  parseStudentNumber,
  sanitizeFluidAssessmentState,
} from '../../lib/fluids/fluid_assessment_engine';

test('Phase 8 Scientific Audit: 100% of CE-801 formulas render in KaTeX with zero errors and zero cross-domain leakage', () => {
  const formulas: { source: string; latex: string }[] = [];

  for (const ch of FLUID_CHAPTERS_14) {
    formulas.push({ source: `${ch.code}.preview`, latex: ch.keyFormulaPreviewLatex });
  }
  for (const r of FLUID_PREREQ_REFRESHERS) {
    formulas.push({ source: `refresher.${r.id}`, latex: r.keyRelationLatex });
  }
  for (const [id, lesson] of Object.entries(FLUIDS_CH01_04_LESSONS)) {
    lesson.formulas.forEach((f, idx) => {
      formulas.push({ source: `${id}.formulas[${idx}]`, latex: f.latex });
    });
  }
  for (const [labId, ds] of Object.entries(FLUID_VIRTUAL_LAB_DATASETS)) {
    formulas.push({ source: `lab:${labId}`, latex: ds.theoryLatex });
  }
  for (const prob of FLUID_PROBLEM_BANK) {
    formulas.push({ source: prob.code, latex: prob.formulaLatex });
  }
  for (const exam of FLUID_SELF_ASSESSMENT_EXAMS) {
    for (const q of exam.questions) {
      if (q.formulaLatex) {
        formulas.push({ source: `${exam.code}/${q.id}`, latex: q.formulaLatex });
      }
    }
  }

  assert.ok(formulas.length >= 60, `Expected >=60 CE-801 formulas, got ${formulas.length}`);

  let matchedOverviews = 0;
  for (const item of formulas) {
    // 1. Strict KaTeX render check
    const html = katex.renderToString(item.latex, { throwOnError: true, strict: 'ignore' });
    assert.ok(html.length > 0, `Empty KaTeX output for ${item.source}`);

    // 2. Interactive Formula Intelligence (fac08 hydraulics_water context)
    const ast = parseFormulaAst(item.latex);
    const ctx = { facultyId: 'fac08', lessonId: 'f8_fluids', fullTex: item.latex };
    const overview = resolveFormulaOverview(ast, 'hydraulics_water');
    if (overview) matchedOverviews++;

    for (const sym of ast.uniqueSymbols) {
      const exp = resolveSymbolExplanation(sym, ast, ctx);
      assert.equal(
        exp.detectedDomain,
        'hydraulics_water',
        `Expected hydraulics_water domain for ${sym.canonicalKey} in ${item.source}, got ${exp.detectedDomain}`
      );
      const primaryDom = exp.primaryContext?.domain;
      assert.notEqual(
        primaryDom,
        'structural_dynamics',
        `Cross-domain structural_dynamics leak on symbol ${sym.canonicalKey} in ${item.source}`
      );
      assert.notEqual(
        primaryDom,
        'steel_design',
        `Cross-domain steel_design leak on symbol ${sym.canonicalKey} in ${item.source}`
      );
      assert.notEqual(
        primaryDom,
        'concrete_design',
        `Cross-domain concrete_design leak on symbol ${sym.canonicalKey} in ${item.source}`
      );
    }
  }

  const coveragePct = (matchedOverviews / formulas.length) * 100;
  assert.ok(
    coveragePct >= 75,
    `Expected >=75% curated Formula Intelligence overview match across CE-801, got ${matchedOverviews}/${formulas.length} (${coveragePct.toFixed(1)}%)`
  );
});

test('Phase 8 Data Integrity: all synthetic numerical labs and problems explicitly label hypothetical data (SI)', () => {
  for (const lab of FLUID_VIRTUAL_LABS_15) {
    const ds = FLUID_VIRTUAL_LAB_DATASETS[lab.id];
    assert.ok(ds, `Missing synthetic dataset for ${lab.id}`);
    assert.equal(ds.isSyntheticEducationalData, true, `Lab ${lab.id} must set isSyntheticEducationalData=true`);
    assert.ok(ds.rows.length >= 4, `Lab ${lab.id} must have >=4 synthetic SI rows`);
    assert.ok(
      ds.syntheticLabelFa.includes('فرضی'),
      `Lab ${lab.id} syntheticLabelFa must explicitly flag hypothetical data`
    );
  }

  for (const prob of FLUID_PROBLEM_BANK) {
    if (prob.numericCheck) {
      assert.equal(prob.isHypotheticalData, true, `${prob.code} with numeric check must set isHypotheticalData=true`);
      assert.ok(
        prob.promptFa.includes('داده آموزشی فرضی'),
        `${prob.code} promptFa must explicitly include «داده آموزشی فرضی»`
      );
      assert.ok(prob.solutionStepsFa.length >= 2, `${prob.code} must keep step-by-step solution separated and non-empty`);
    }
  }
});

test('Phase 8 Link & Academic Integrity: all external links are official HTTPS and internal links resolve cleanly', () => {
  const bannedSubstrings = ['libgen', 'z-lib', 'sci-hub', 'pdfdrive', 'chegg', 'coursehero', 'scribd'];
  const externalUrls: { label: string; url: string }[] = [
    ...FLUID_TEXTBOOK_REFERENCES.map((b) => ({ label: `book:${b.id}`, url: b.officialUrl })),
    ...FLUID_UNIVERSITY_SYLLABI.map((u) => ({ label: `uni:${u.id}`, url: u.officialUrl })),
    ...FLUID_OFFICIAL_STANDARDS_AND_GUIDES.map((s) => ({ label: `std:${s.id}`, url: s.officialUrl })),
    ...FLUID_SOFTWARE_GUIDES.map((sw) => ({ label: `sw:${sw.id}`, url: sw.officialDocsUrl })),
    ...FLUID_SOFTWARE_EXERCISES.map((ex) => ({ label: `sw_ex:${ex.softwareId}`, url: ex.officialDocsUrl })),
  ];

  for (const entry of externalUrls) {
    assert.ok(entry.url.startsWith('https://'), `${entry.label} must use HTTPS: ${entry.url}`);
    const lower = entry.url.toLowerCase();
    for (const banned of bannedSubstrings) {
      assert.ok(!lower.includes(banned), `${entry.label} contains disallowed unauthorized host: ${entry.url}`);
    }
  }

  // Internal lesson & chapter cross-links
  for (const ch of FLUID_CHAPTERS_14) {
    assert.ok(
      Boolean(FAC08_WATER_LESSONS[ch.linkedLessonId]),
      `${ch.code} linkedLessonId "${ch.linkedLessonId}" must exist in FAC08_WATER_LESSONS`
    );
  }
  for (const bnd of FLUID_DOWNSTREAM_BOUNDARIES) {
    assert.ok(
      Boolean(FAC08_WATER_LESSONS[bnd.targetLessonId]),
      `Boundary ${bnd.id} targetLessonId "${bnd.targetLessonId}" must exist in FAC08_WATER_LESSONS`
    );
  }
  assert.equal(FLUID_SIMULATIONS_12.length, 12);
  assert.equal(FLUID_COMPETENCY_OUTCOMES_9.length, 9);
});

test('Phase 8 Security & Input Validation: parseStudentNumber and sanitizeFluidAssessmentState reject malformed payloads', () => {
  // Oversized, non-numeric, and injection strings
  assert.equal(parseStudentNumber('1'.repeat(65)), null);
  assert.equal(parseStudentNumber('88.3; alert(1)'), null);
  assert.equal(parseStudentNumber('Infinity'), null);
  assert.equal(parseStudentNumber('NaN'), null);
  assert.equal(parseStudentNumber('۸۸.۳'), 88.3);
  assert.equal(parseStudentNumber('−۱۲٫۵'), -12.5);

  // Corrupted / prototype-polluting localStorage JSON
  const polluted = JSON.parse(
    '{"selectedTrackId":"hacked","solvedProblemIds":["prob_01",123,"prob_01"],"examAttempts":{"__proto__":{"score":99,"total":10,"pct":999},"diag_prereq":{"score":4,"total":6,"pct":150,"passed":true,"weakChapterNumbers":[1,99,-1],"recommendedTrackId":"invalid","answers":{"__proto__":1,"diag_q1":2,"diag_q2":99}}}}'
  );
  const clean = sanitizeFluidAssessmentState(polluted);

  assert.equal(clean.selectedTrackId, 'standard');
  assert.deepEqual(clean.solvedProblemIds, ['prob_01']);
  assert.equal(Object.prototype.hasOwnProperty.call(clean.examAttempts, '__proto__'), false);
  assert.ok(clean.examAttempts.diag_prereq);
  assert.equal(clean.examAttempts.diag_prereq!.pct, 100);
  assert.deepEqual(clean.examAttempts.diag_prereq!.weakChapterNumbers, [1]);
  assert.equal(clean.examAttempts.diag_prereq!.recommendedTrackId, 'standard');
  assert.deepEqual(clean.examAttempts.diag_prereq!.answers, { diag_q1: 2 });

  // Non-object roots safely fall back to default state
  assert.deepEqual(sanitizeFluidAssessmentState(null).solvedProblemIds, []);
  assert.deepEqual(sanitizeFluidAssessmentState(['bad']).solvedProblemIds, []);
});
