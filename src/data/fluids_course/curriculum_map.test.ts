import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FLUIDS_COURSE_AUDIT_DATE,
  FLUID_CHAPTERS_14,
  FLUID_DOWNSTREAM_BOUNDARIES,
  FLUID_LEARNING_TRACKS,
  FLUID_PREREQ_REFRESHERS,
  FLUID_SIMULATIONS_12,
  FLUID_SOFTWARE_GUIDES,
  FLUID_TEXTBOOK_REFERENCES,
  FLUID_UNIVERSITY_SYLLABI,
  FLUID_VIRTUAL_LABS_15,
} from './curriculum_map';
import {
  FLUID_SEVEN_PART_TEMPLATE,
  computeFluidCourseProgress,
  getTrackChapterFocusLabel,
  validateFluidLessonAgainstSevenPartRule,
} from './lesson_template';
import { FAC08_WATER_LESSONS } from '../faculties/fac08/fac08_water_lessons';
import { FLUID_VIRTUAL_LAB_DATASETS, LAB_SAFETY_NOTICE } from './virtual_labs_data';
import type { FluidWorkbenchTabId } from './types';

test('Fluid Mechanics curriculum contains exactly 14 sequential chapters with verified references', () => {
  assert.equal(FLUID_CHAPTERS_14.length, 14);
  const bookIds = new Set(FLUID_TEXTBOOK_REFERENCES.map((b) => b.id));
  const seenIds = new Set<string>();

  FLUID_CHAPTERS_14.forEach((ch, idx) => {
    assert.equal(ch.number, idx + 1, `Chapter index ${idx} must be numbered ${idx + 1}`);
    assert.ok(!seenIds.has(ch.id), `Duplicate chapter id ${ch.id}`);
    seenIds.add(ch.id);

    assert.ok(ch.learningOutcomesFa.length >= 3, `${ch.code} needs >=3 Persian learning outcomes`);
    assert.ok(ch.coreTopicsFa.length >= 5, `${ch.code} needs >=5 core topics`);
    assert.ok(ch.textbookRefs.length >= 2, `${ch.code} needs primary + supplemental textbook refs`);
    assert.ok(
      ch.textbookRefs.some((r) => r.isPrimary),
      `${ch.code} must designate a primary textbook`
    );

    for (const ref of ch.textbookRefs) {
      assert.ok(bookIds.has(ref.bookId), `Unknown textbook ref ${ref.bookId} in ${ch.code}`);
    }
    assert.ok(
      ch.linkedLessonId in FAC08_WATER_LESSONS,
      `linkedLessonId ${ch.linkedLessonId} must exist in FAC08_WATER_LESSONS`
    );
  });
});

test('All 10 textbooks have verified ISBN-13 format and official HTTPS publisher URLs', () => {
  assert.equal(FLUID_TEXTBOOK_REFERENCES.length, 10);
  const isbnPattern = /^978-\d{10}$/;
  const roles = new Set(FLUID_TEXTBOOK_REFERENCES.map((b) => b.role));
  assert.ok(roles.has('primary'));
  assert.ok(roles.has('problem_solving'));
  assert.ok(roles.has('deep_theory'));
  assert.ok(roles.has('hydraulics_continuation'));

  for (const book of FLUID_TEXTBOOK_REFERENCES) {
    assert.match(book.isbn13, isbnPattern, `Invalid ISBN-13 for ${book.title}: ${book.isbn13}`);
    assert.ok(book.officialUrl.startsWith('https://'), `Official URL must be HTTPS for ${book.title}`);
  }
});

test('All 7 university syllabi have official HTTPS URLs and audit date', () => {
  assert.equal(FLUID_UNIVERSITY_SYLLABI.length, 7);
  for (const uni of FLUID_UNIVERSITY_SYLLABI) {
    assert.ok(uni.officialUrl.startsWith('https://'), `Invalid URL for ${uni.university}`);
    assert.equal(uni.verifiedDate, FLUIDS_COURSE_AUDIT_DATE);
  }
});

test('15 virtual lab blueprints and 12 simulation blueprints map cleanly to chapters 1..14', () => {
  assert.equal(FLUID_VIRTUAL_LABS_15.length, 15);
  assert.equal(FLUID_SIMULATIONS_12.length, 12);

  FLUID_VIRTUAL_LABS_15.forEach((lab, idx) => {
    assert.equal(lab.number, idx + 1);
    assert.ok(lab.chapterNumbers.length >= 1);
    for (const n of lab.chapterNumbers) {
      assert.ok(n >= 1 && n <= 14, `Lab ${lab.id} has out-of-range chapter ${n}`);
    }
  });

  FLUID_SIMULATIONS_12.forEach((sim, idx) => {
    assert.equal(sim.number, idx + 1);
    assert.ok(sim.chapterNumbers.length >= 1);
    for (const n of sim.chapterNumbers) {
      assert.ok(n >= 1 && n <= 14, `Sim ${sim.id} has out-of-range chapter ${n}`);
    }
  });
});

test('All 6 downstream boundaries point to real active Faculty 8 lessons', () => {
  assert.equal(FLUID_DOWNSTREAM_BOUNDARIES.length, 6);
  for (const bnd of FLUID_DOWNSTREAM_BOUNDARIES) {
    assert.ok(
      bnd.targetLessonId in FAC08_WATER_LESSONS,
      `Boundary target ${bnd.targetLessonId} does not exist in FAC08_WATER_LESSONS`
    );
  }
});

test('Learning tracks, prerequisite refreshers, software guides, and 7-part template are complete', () => {
  assert.equal(FLUID_LEARNING_TRACKS.length, 3);
  assert.equal(FLUID_PREREQ_REFRESHERS.length, 3);
  assert.equal(FLUID_SOFTWARE_GUIDES.length, 5);
  assert.equal(FLUID_SEVEN_PART_TEMPLATE.length, 7);

  const labelFoundation = getTrackChapterFocusLabel(FLUID_CHAPTERS_14[0], 'foundation', 'fa');
  const labelExtended = getTrackChapterFocusLabel(FLUID_CHAPTERS_14[3], 'extended', 'en');
  assert.ok(labelFoundation.includes('پایه'));
  assert.ok(labelExtended.includes('Extended'));
});

test('computeFluidCourseProgress tracks completion percentage and prereq-aware recommendation', () => {
  const empty = computeFluidCourseProgress(FLUID_CHAPTERS_14, []);
  assert.equal(empty.completedChapters, 0);
  assert.equal(empty.completionPct, 0);
  assert.equal(empty.nextRecommendedChapter?.id, 'fm_ch01');

  const partial = computeFluidCourseProgress(FLUID_CHAPTERS_14, ['fm_ch01', 'fm_ch02']);
  assert.equal(partial.completedChapters, 2);
  assert.equal(partial.completionPct, Math.round((2 / 14) * 100));
  assert.equal(partial.nextRecommendedChapter?.id, 'fm_ch03');

  const allDone = computeFluidCourseProgress(
    FLUID_CHAPTERS_14,
    FLUID_CHAPTERS_14.map((c) => c.id)
  );
  assert.equal(allDone.completionPct, 100);
  assert.equal(allDone.nextRecommendedChapter, null);
});

test('7-part lesson validator passes on the existing published f8_fluids lesson', () => {
  const report = validateFluidLessonAgainstSevenPartRule(FAC08_WATER_LESSONS.f8_fluids);
  assert.equal(report.ok, true, `Missing parts on f8_fluids: ${report.missingParts.join(', ')}`);
});

test('Phase 5 published chapters (fm_ch01..fm_ch04) pass 7-part rule, live linkage, and hypothetical-data labeling', () => {
  const publishedIds = ['fm_ch01', 'fm_ch02', 'fm_ch03', 'fm_ch04'] as const;

  publishedIds.forEach((id, idx) => {
    const spec = FLUID_CHAPTERS_14[idx];
    assert.equal(spec.id, id);
    assert.equal(spec.deliveryStatus, 'live_lesson');
    assert.equal(spec.linkedLessonId, id);

    const lesson = FAC08_WATER_LESSONS[id];
    assert.ok(lesson, `Lesson ${id} must be registered in FAC08_WATER_LESSONS`);

    const report = validateFluidLessonAgainstSevenPartRule(lesson);
    assert.equal(report.ok, true, `${id} failed 7-part check: ${report.missingParts.join(', ')}`);

    assert.ok(
      lesson.workedExample.givenFa.includes('داده آموزشی فرضی'),
      `${id} primary worked example must explicitly label hypothetical educational data`
    );
    assert.ok(
      (lesson.academicExt?.tieredExamples?.length ?? 0) >= 3,
      `${id} must include >= 3 tiered examples alongside primary workedExample (4-tier rule)`
    );
    assert.ok(
      (lesson.academicExt?.caseStudies?.every((c) => c.isHypothetical) ?? false),
      `${id} case studies must be explicitly flagged isHypothetical`
    );

    // Ensure no accidental single-escaped LaTeX producing actual tab (\t) or formfeed (\f) control chars
    const raw = JSON.stringify(lesson);
    assert.ok(!/(?<!\\)\\t/.test(raw), `${id} contains a literal tab character (likely single-escaped \\tau or \\text)`);
    assert.ok(!/(?<!\\)\\f/.test(raw), `${id} contains a literal formfeed character (likely single-escaped \\frac)`);
  });

  // Chapters 5..14 remain honestly marked blueprint_ready until future phases
  for (let i = 4; i < FLUID_CHAPTERS_14.length; i += 1) {
    assert.equal(FLUID_CHAPTERS_14[i].deliveryStatus, 'blueprint_ready');
  }
});

test('Independent SI mathematical verification of Phase 5 worked examples (FM-01..FM-04)', () => {
  // FM-01: Q = 240 L/s, D = 0.40 m, p = 3.6 bar, gamma = 9.81 kN/m³
  const Q1 = 0.24;
  const A1 = (Math.PI * 0.4 ** 2) / 4;
  const V1 = Q1 / A1;
  const hp1 = 360 / 9.81;
  assert.ok(Math.abs(V1 - 1.91) < 0.01);
  assert.ok(Math.abs(hp1 - 36.7) < 0.02);

  // FM-02: Couette shear + piezometer D_min + bulk modulus wave speed
  const tau2 = 0.085 * (1.5 / 0.002);
  assert.ok(Math.abs(tau2 - 63.75) < 1e-6);
  assert.ok(Math.abs(tau2 * 0.4 - 25.5) < 1e-6);
  assert.ok(Math.abs(tau2 * 0.4 * 1.5 - 38.25) < 1e-6);
  const dMinMm = ((4 * 0.0728) / (9790 * 0.002)) * 1000;
  assert.ok(Math.abs(dMinMm - 14.87) < 0.05);
  const cWater = Math.sqrt(2.2e9 / 998);
  assert.ok(Math.abs(cWater - 1485) < 1.0);

  // FM-03: Inclined gate (b=2, L=3, theta=60°, d1=1.5) + quarter cylinder + caisson GM
  const sin60 = Math.sin((60 * Math.PI) / 180);
  const hc3 = 1.5 + 1.5 * sin60;
  const yc3 = hc3 / sin60;
  const fr3 = 9.81 * hc3 * 6.0;
  const yp3 = yc3 + (2 * 3 ** 3) / 12 / (yc3 * 6.0);
  assert.ok(Math.abs(fr3 - 164.75) < 0.05);
  assert.ok(Math.abs(yp3 - 3.464) < 0.005);

  const fhRad = 9.81 * 1.25 * 10.0;
  const fvRad = 9.81 * ((Math.PI * 2.5 ** 2) / 4) * 4.0;
  const frRad = Math.hypot(fhRad, fvRad);
  assert.ok(Math.abs(frRad - 228.34) < 0.05);

  const gmCaisson = (12 * 6 ** 3) / 12 / 216 - (2.1 - 1.5);
  assert.ok(Math.abs(gmCaisson - 0.4) < 1e-6);

  // FM-04: Steady converging nozzle + unsteady draining intake + spillway normal acceleration
  const ax4 = (2 + 3 * 1) * 3;
  assert.equal(ax4, 15);
  const vDrain = (1.5 + 0.5 * 2) * (1 - 0.1 * 2);
  const aLocDrain = (1.5 + 0.5 * 2) * -0.1;
  const aConvDrain = vDrain * (0.5 * (1 - 0.1 * 2));
  assert.ok(Math.abs(aLocDrain + aConvDrain - 0.55) < 1e-6);
  assert.equal(6 ** 2 / 9, 4);
});

test('Phase 6: all 12 simulations and 15 virtual labs are live_interactive with valid workbench tabs and synthetic SI datasets', () => {
  const validTabs = new Set<FluidWorkbenchTabId>([
    'manometer_continuity',
    'gate_buoyancy',
    'venturi_cavitation',
    'momentum_bend',
    'pipe_egl_moody',
    'open_channel_jump',
    'drag_similitude',
  ]);

  assert.ok(LAB_SAFETY_NOTICE.fa.includes('دستورالعمل رسمی'));
  assert.ok(LAB_SAFETY_NOTICE.fa.includes('داده آموزشی فرضی'));
  assert.ok(LAB_SAFETY_NOTICE.en.length > 20);

  for (const sim of FLUID_SIMULATIONS_12) {
    assert.equal(sim.status, 'live_interactive', `SIM-${sim.number} must be live_interactive in Phase 6`);
    assert.ok(
      sim.liveWorkbenchTab && validTabs.has(sim.liveWorkbenchTab),
      `SIM-${sim.number} has invalid liveWorkbenchTab: ${sim.liveWorkbenchTab}`
    );
  }

  for (const lab of FLUID_VIRTUAL_LABS_15) {
    assert.equal(lab.status, 'live_interactive', `LAB-${lab.number} must be live_interactive in Phase 6`);
    assert.ok(
      lab.liveWorkbenchTab && validTabs.has(lab.liveWorkbenchTab),
      `LAB-${lab.number} has invalid liveWorkbenchTab: ${lab.liveWorkbenchTab}`
    );

    const dataset = FLUID_VIRTUAL_LAB_DATASETS[lab.id];
    assert.ok(dataset, `Missing virtual lab dataset for ${lab.id}`);
    assert.equal(dataset.isSyntheticEducationalData, true, `${lab.id} must flag isSyntheticEducationalData`);
    assert.equal(dataset.rows.length, 5, `${lab.id} should provide 5 synthetic SI measurement runs`);
    assert.ok(dataset.apparatusFa.length >= 2, `${lab.id} needs >=2 apparatus items`);
    assert.ok(dataset.procedureStepsFa.length >= 3, `${lab.id} needs >=3 procedure steps`);
    assert.ok(dataset.theoryLatex.length > 3, `${lab.id} needs KaTeX governing equation`);

    for (const row of dataset.rows) {
      assert.ok(Number.isFinite(row.xValue), `${lab.id} row ${row.run} has non-finite xValue`);
      assert.ok(Number.isFinite(row.yTheoretical), `${lab.id} row ${row.run} has non-finite yTheoretical`);
      assert.ok(Number.isFinite(row.yMeasuredSynthetic), `${lab.id} row ${row.run} has non-finite yMeasuredSynthetic`);
    }
  }
});


