import assert from 'node:assert/strict';
import test from 'node:test';
import { ARSHAD_1264_QUESTIONS } from '../../data/arshad/arshad_1264_questions';
import type { ArshadChoice, ArshadSubjectId } from '../../data/arshad/arshad_1264_exams';
import { ARSHAD_DISPUTED_QUESTION_IDS } from './arshad_1264_engine';
import {
  generateMockExam,
  getUnifiedArshadPool,
  getUnifiedPoolStats,
  gradeMockExam,
} from './arshad_mock_simulator';
import { getSyntheticArshadBank, getSyntheticBankStats } from './arshad_synthetic_bank';

const EXPECTED_PARITY: Record<ArshadSubjectId, number> = {
  english: 340,
  math: 180,
  solids: 230,
  geotech: 230,
  fluids: 230,
  design: 350,
};

test('synthetic bank has exact 1,560 questions with 1:1 subject parity against official 1,560 bank', () => {
  const syn = getSyntheticArshadBank();
  const synStats = getSyntheticBankStats();
  const pool = getUnifiedArshadPool();
  const poolStats = getUnifiedPoolStats();

  assert.equal(ARSHAD_1264_QUESTIONS.length, 1560);
  assert.equal(syn.length, 1560);
  assert.equal(synStats.total, 1560);
  assert.equal(pool.length, 3120);
  assert.equal(poolStats.totalPool, 3120);
  assert.equal(poolStats.officialTotal, 1560);
  assert.equal(poolStats.syntheticTotal, 1560);

  for (const subjectId of Object.keys(EXPECTED_PARITY) as ArshadSubjectId[]) {
    const expected = EXPECTED_PARITY[subjectId];
    assert.equal(synStats.bySubject[subjectId], expected, `synthetic ${subjectId} mismatch`);
    assert.equal(poolStats.bySubject[subjectId].official, expected, `official ${subjectId} mismatch`);
    assert.equal(poolStats.bySubject[subjectId].synthetic, expected, `pool synthetic ${subjectId} mismatch`);
    assert.equal(poolStats.bySubject[subjectId].total, expected * 2, `pool total ${subjectId} mismatch`);
  }

  // All 3,120 unified IDs must be strictly unique
  const uniqueIds = new Set(pool.map((q) => q.id));
  assert.equal(uniqueIds.size, 3120, 'duplicate question ID detected in unified 3,120 pool');
});

test('all 1,560 synthetic items satisfy mathematical cleanliness, 4 distinct options, balanced keys, and intact passages', () => {
  const syn = getSyntheticArshadBank();
  const choiceCounts: Record<ArshadChoice, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const badTokenRe = /\b(?:NaN|Infinity|undefined)\b/;
  const passageCounts = new Map<string, number>();

  for (const q of syn) {
    assert.ok(q.promptFa.trim().length >= 8, `short promptFa on ${q.id}`);
    assert.ok(q.promptEn.trim().length >= 8, `short promptEn on ${q.id}`);
    assert.ok(q.solutionFa.trim().length >= 8, `short solutionFa on ${q.id}`);
    assert.ok(q.solutionEn.trim().length >= 8, `short solutionEn on ${q.id}`);
    assert.ok(q.facultyId && q.lessonId, `missing lesson metadata on ${q.id}`);
    assert.ok(
      q.correctChoice === 1 || q.correctChoice === 2 || q.correctChoice === 3 || q.correctChoice === 4,
      `invalid correctChoice on ${q.id}`
    );
    choiceCounts[q.correctChoice] += 1;

    assert.equal(q.optionsFa.length, 4, `optionsFa length != 4 on ${q.id}`);
    assert.equal(q.optionsEn.length, 4, `optionsEn length != 4 on ${q.id}`);

    const faSet = new Set(q.optionsFa.map((o) => o.trim()));
    const enSet = new Set(q.optionsEn.map((o) => o.trim()));
    assert.equal(faSet.size, 4, `duplicate optionsFa on ${q.id}: ${JSON.stringify(q.optionsFa)}`);
    assert.equal(enSet.size, 4, `duplicate optionsEn on ${q.id}: ${JSON.stringify(q.optionsEn)}`);

    const textsToCheck = [
      q.promptFa,
      q.promptEn,
      q.solutionFa,
      q.solutionEn,
      q.examTipFa,
      q.examTipEn,
      ...q.optionsFa,
      ...q.optionsEn,
    ];
    for (const txt of textsToCheck) {
      assert.ok(txt.trim().length > 0, `empty text field on ${q.id}`);
      assert.ok(!badTokenRe.test(txt), `invalid token (NaN/Infinity/undefined) in ${q.id}: ${txt}`);
    }

    if (q.passageId) {
      assert.ok(
        Array.isArray(q.passageBodyEn) && q.passageBodyEn.length > 0,
        `missing passageBodyEn on ${q.id}`
      );
      passageCounts.set(q.passageId, (passageCounts.get(q.passageId) ?? 0) + 1);
    }
  }

  // Every choice 1..4 should be reasonably balanced (between 15% and 35% of 1,560)
  for (const choice of [1, 2, 3, 4] as const) {
    const share = choiceCounts[choice] / syn.length;
    assert.ok(
      share >= 0.15 && share <= 0.35,
      `unbalanced answer key distribution for choice ${choice}: ${(share * 100).toFixed(1)}%`
    );
  }

  // 16 cloze + 16 reading = 32 intact synthetic English passages, each with 5 questions
  assert.equal(passageCounts.size, 32);
  for (const [pid, count] of passageCounts.entries()) {
    assert.equal(count, 5, `passage ${pid} expected 5 questions, got ${count}`);
  }
});

test('generateMockExam enforces Sanjesh blueprints, source mixes, disputed exclusions, and passage contiguity', () => {
  const modern = generateMockExam({
    blueprintId: 'modern_110',
    sourceMix: 'balanced_50_50',
    seed: 20260501,
  });
  assert.equal(modern.totalQuestions, 110);
  assert.equal(modern.durationMinutes, 220);
  assert.equal(modern.questions.length, 110);
  assert.equal(modern.officialCount + modern.syntheticCount, 110);
  assert.ok(modern.officialCount >= 50 && modern.officialCount <= 60, `unexpected officialCount ${modern.officialCount}`);
  assert.ok(modern.syntheticCount >= 50 && modern.syntheticCount <= 60, `unexpected syntheticCount ${modern.syntheticCount}`);

  // No duplicate IDs and no disputed archive questions
  const modernIds = new Set(modern.questions.map((q) => q.id));
  assert.equal(modernIds.size, 110);
  for (const q of modern.questions) {
    assert.ok(!ARSHAD_DISPUTED_QUESTION_IDS.has(q.id), `disputed question ${q.id} leaked into mock`);
  }

  // Exact subject slice quotas for modern_110
  const sliceMap = new Map(modern.slices.map((s) => [s.subjectId, s.count]));
  assert.deepEqual(Object.fromEntries(sliceMap), {
    english: 25,
    math: 15,
    solids: 15,
    geotech: 15,
    fluids: 15,
    design: 25,
  });

  // Exam numbers must be strictly 1..110
  assert.equal(modern.questions[0].examNumber, 1);
  assert.equal(modern.questions[109].examNumber, 110);

  // English passage blocks must stay strictly contiguous (never interleaved or broken apart)
  const englishQs = modern.questions.filter((q) => q.subjectId === 'english');
  const seenClosedPassages = new Set<string>();
  let currentPassage: string | undefined;
  for (const q of englishQs) {
    if (q.passageId !== currentPassage) {
      if (currentPassage) seenClosedPassages.add(currentPassage);
      if (q.passageId) {
        assert.ok(
          !seenClosedPassages.has(q.passageId),
          `passage ${q.passageId} was split non-contiguously in English section`
        );
      }
      currentPassage = q.passageId;
    }
  }

  // Classic 135 blueprint
  const classic = generateMockExam({
    blueprintId: 'classic_135',
    sourceMix: 'designer_heavy_70_30',
    seed: 20260502,
  });
  assert.equal(classic.totalQuestions, 135);
  assert.equal(classic.durationMinutes, 250);
  assert.ok(classic.syntheticCount > classic.officialCount);

  // Half 55 blueprint
  const half = generateMockExam({
    blueprintId: 'half_55',
    sourceMix: 'synthetic_only',
    seed: 20260503,
  });
  assert.equal(half.totalQuestions, 55);
  assert.equal(half.durationMinutes, 110);
  assert.equal(half.officialCount, 0);
  assert.equal(half.syntheticCount, 55);

  // Subject focus blueprints
  const solidsFocus = generateMockExam({
    blueprintId: 'subject_focus',
    focusSubjectId: 'solids',
    sourceMix: 'official_only',
    seed: 20260504,
  });
  assert.equal(solidsFocus.totalQuestions, 15);
  assert.equal(solidsFocus.durationMinutes, 30);
  assert.equal(solidsFocus.syntheticCount, 0);
  assert.equal(solidsFocus.officialCount, 15);
  assert.ok(solidsFocus.questions.every((q) => q.subjectId === 'solids'));

  const designFocus = generateMockExam({
    blueprintId: 'subject_focus',
    focusSubjectId: 'design',
    sourceMix: 'balanced_50_50',
    seed: 20260505,
  });
  assert.equal(designFocus.totalQuestions, 25);
  assert.equal(designFocus.durationMinutes, 50);
  assert.ok(designFocus.questions.every((q) => q.subjectId === 'design'));
});

test('generateMockExam produces distinct randomized papers per seed and honors unseen priority', () => {
  const paperA = generateMockExam({
    blueprintId: 'modern_110',
    sourceMix: 'balanced_50_50',
    seed: 10001,
  });
  const paperB = generateMockExam({
    blueprintId: 'modern_110',
    sourceMix: 'balanced_50_50',
    seed: 99991,
  });
  const paperADeterministic = generateMockExam({
    blueprintId: 'modern_110',
    sourceMix: 'balanced_50_50',
    seed: 10001,
  });

  // Same seed produces identical question order & booklet code
  assert.equal(paperA.bookletCode, paperADeterministic.bookletCode);
  assert.deepEqual(
    paperA.questions.map((q) => q.id),
    paperADeterministic.questions.map((q) => q.id)
  );

  // Different seeds produce meaningfully different randomized sets
  const idsA = new Set(paperA.questions.map((q) => q.id));
  const overlap = paperB.questions.filter((q) => idsA.has(q.id)).length;
  assert.ok(overlap < 40, `expected strong randomization between seeds, got ${overlap}/110 overlap`);

  // Marking all IDs from paperA as seen forces paperC to draw fresh unseen items
  const paperC = generateMockExam({
    blueprintId: 'modern_110',
    sourceMix: 'balanced_50_50',
    seed: 10001,
    prioritizeUnseen: true,
    seenIds: idsA,
  });
  const repeatedCount = paperC.questions.filter((q) => idsA.has(q.id)).length;
  assert.equal(repeatedCount, 0, `expected 0 repeated items when plenty of unseen questions exist, got ${repeatedCount}`);
});

test('gradeMockExam computes exact Sanjesh 3:1 negative marking, source split, and 7-track weighted scores', () => {
  const paper = generateMockExam({
    blueprintId: 'modern_110',
    sourceMix: 'balanced_50_50',
    seed: 424242,
  });

  // 1) All blank => 0%
  const blankReport = gradeMockExam(paper, {});
  assert.equal(blankReport.answered, 0);
  assert.equal(blankReport.blank, 110);
  assert.equal(blankReport.overallPercent, 0);
  assert.equal(blankReport.officialStats.percent, 0);
  assert.equal(blankReport.syntheticStats.percent, 0);

  // 2) All correct => 100%
  const allCorrectAnswers: Record<string, ArshadChoice> = {};
  for (const q of paper.questions) {
    allCorrectAnswers[q.id] = q.correctChoice;
  }
  const perfectReport = gradeMockExam(paper, allCorrectAnswers);
  assert.equal(perfectReport.correct, 110);
  assert.equal(perfectReport.wrong, 0);
  assert.equal(perfectReport.overallPercent, 100);
  assert.equal(perfectReport.officialStats.percent, 100);
  assert.equal(perfectReport.syntheticStats.percent, 100);
  assert.equal(perfectReport.subdisciplines.length, 7);
  for (const sub of perfectReport.subdisciplines) {
    assert.equal(sub.weightedPercent, 100);
  }

  // 3) Asymmetric split: Official all correct (+100%), Synthetic all wrong (-33.33%)
  const splitAnswers: Record<string, ArshadChoice> = {};
  for (const q of paper.questions) {
    splitAnswers[q.id] =
      q.source === 'official'
        ? q.correctChoice
        : (((q.correctChoice % 4) + 1) as ArshadChoice);
  }
  const splitReport = gradeMockExam(paper, splitAnswers);
  assert.equal(splitReport.officialStats.percent, 100);
  assert.equal(splitReport.syntheticStats.percent, -33.33);
  const expectedOverall =
    Math.round((((3 * splitReport.correct - splitReport.wrong) / (3 * splitReport.total)) * 100) * 100) / 100;
  assert.equal(splitReport.overallPercent, expectedOverall);
});

test('all 680 English questions across the 3,120-question bank provide authentic Persian translations and passage translations', () => {
  const pool = getUnifiedArshadPool();
  const poolStats = getUnifiedPoolStats();
  const englishItems = pool.filter((q) => q.subjectId === 'english' || q.english);

  assert.equal(englishItems.length, 680, `expected 680 English items (340 official + 340 synthetic), got ${englishItems.length}`);
  assert.equal(poolStats.translatedEnglishCount, 680, 'poolStats.translatedEnglishCount must equal 680');

  const persianRe = /[\u0600-\u06FF]/;
  const badTokenRe = /\b(?:NaN|Infinity|undefined)\b/;
  const genericPlaceholder = 'جای خالی جمله زیر را با مناسب‌ترین گزینه تکمیل کنید:';

  for (const q of englishItems) {
    assert.ok(
      q.translationFa && q.translationFa.trim().length >= 8,
      `missing or short translationFa on ${q.id} (${q.source})`
    );
    assert.ok(
      persianRe.test(q.translationFa),
      `translationFa on ${q.id} (${q.source}) lacks Persian characters: ${q.translationFa}`
    );
    assert.notEqual(
      q.translationFa.trim(),
      genericPlaceholder,
      `generic untranslated placeholder still present on ${q.id}`
    );
    assert.ok(
      !badTokenRe.test(q.translationFa),
      `invalid token in translationFa on ${q.id}: ${q.translationFa}`
    );

    if (q.passageId) {
      assert.ok(
        Array.isArray(q.passageTranslationFa) && q.passageTranslationFa.length > 0,
        `missing passageTranslationFa on passage item ${q.id} (${q.source})`
      );
      for (const p of q.passageTranslationFa) {
        assert.ok(persianRe.test(p), `passageTranslationFa paragraph lacks Persian chars on ${q.id}`);
        assert.ok(!badTokenRe.test(p), `invalid token in passageTranslationFa on ${q.id}`);
      }
    }
  }
});

test('synthetic bank attaches clean parametric CAD engineering diagrams across visual technical subjects', () => {
  const syn = getSyntheticArshadBank();
  const synStats = getSyntheticBankStats();
  const poolStats = getUnifiedPoolStats();
  const badTokenRe = /\b(?:NaN|Infinity|undefined)\b/;

  const illustrated = syn.filter((q) => Boolean(q.syntheticDiagram));
  assert.equal(illustrated.length, synStats.diagramCount);
  assert.equal(poolStats.illustratedSyntheticCount, synStats.diagramCount);
  assert.ok(
    illustrated.length >= 800,
    `expected at least 800 CAD-illustrated synthetic questions, got ${illustrated.length}`
  );

  const bySubject: Record<string, number> = {};
  for (const q of illustrated) {
    bySubject[q.subjectId] = (bySubject[q.subjectId] ?? 0) + 1;
    const spec = q.syntheticDiagram!;
    assert.ok(spec.kind.trim().length > 0, `empty diagram kind on ${q.id}`);
    assert.ok(spec.captionFa.trim().length >= 4, `short captionFa on ${q.id}`);
    assert.ok(spec.captionEn.trim().length >= 4, `short captionEn on ${q.id}`);
    assert.ok(!badTokenRe.test(spec.captionFa), `bad token in captionFa on ${q.id}`);
    assert.ok(!badTokenRe.test(spec.captionEn), `bad token in captionEn on ${q.id}`);
    for (const c of spec.callouts) {
      assert.ok(c.trim().length > 0, `empty callout on ${q.id}`);
      assert.ok(!badTokenRe.test(c), `bad token in callout on ${q.id}: ${c}`);
    }
  }

  for (const subj of ['math', 'solids', 'geotech', 'fluids', 'design'] as const) {
    assert.ok(
      (bySubject[subj] ?? 0) >= 40,
      `expected substantial diagram coverage in ${subj}, got ${bySubject[subj] ?? 0}`
    );
  }
});

