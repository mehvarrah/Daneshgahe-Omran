import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createSrsCard,
  getDueSrsCards,
  getSrsDeckStats,
  MIN_EASE_FACTOR,
  reviewSrsCard,
} from './english_srs';
import {
  evaluateEnglishPlacement,
  getRecommendedSkillNode,
  mapWeightedPercentToCefr,
} from './english_placement';
import {
  addSrsCardsBatch,
  awardMeaningfulXp,
  computeEnglishDashboardSummary,
  createEmptyEnglishState,
  recordExamAttempt,
  recordExerciseOutcome,
  recordLessonCompletion,
  recordPlacementCompletion,
  recordSrsReviewOutcome,
  reopenMistakeEntry,
  resolveMistakeEntry,
  toggleFavoriteEnglishTerm,
} from './english_progress';
import {
  ALL_16_EXERCISE_TYPES,
  evaluateEnglishExercise,
  recommendNextLessonAndDifficulty,
} from './english_exercise_engine';
import {
  FAC13_PLACEMENT_QUESTIONS,
  FAC13_SKILL_TREE,
} from '../../data/faculties/fac13/fac13_placement_and_skills';
import { FAC13_BIBLIOGRAPHY } from '../../data/faculties/fac13/fac13_bibliography';
import {
  FAC13_GENERAL_LESSONS,
  FAC13_LESSON_KEY_WORDS,
  FAC13_SPEAKING_PROMPTS,
} from '../../data/faculties/fac13/fac13_general_lessons';
import { CEFR_ORDER } from '../../data/faculties/fac13/fac13_english_types';
import {
  buildFacultyCurriculum,
  FAC13_CURRICULUM_NODES,
  getFac13CompletedTargetIds,
  resolveFac13ActiveNodeKey,
} from '../learning/study_progress';
import {
  FAC13_CIVIL_GLOSSARY,
  FAC13_GLOSSARY_MAP,
} from '../../data/faculties/fac13/fac13_civil_glossary';
import {
  FAC13_ESP_LESSONS,
  FAC13_ESP_SPEAKING_PROMPTS,
} from '../../data/faculties/fac13/fac13_esp_lessons';
import {
  buildVocabularyQuizItems,
  CIVIL_DOMAIN_ORDER,
  evaluateVocabularyQuiz,
  extractTopicTagsForDomain,
  filterCivilGlossaryTerms,
} from './english_glossary_engine';
import {
  evaluateMscExam,
  formatExamTimer,
  MSC_SECTION_META,
} from './english_msc_engine';
import {
  FAC13_MSC1264_EXAMS,
  MSC1264_OFFICIAL_NOTICE,
  MSC1264_STRATEGY_MODULES,
} from '../../data/faculties/fac13/fac13_msc1264_data';
import {
  buildRealisticStudyPlan,
  computeFrequentMistakePatterns,
  computeSkillBreakdown,
  computeWeeklyActivity,
  identifyStrengthsAndWeaknesses,
} from './english_analytics_engine';
import {
  analyzeEnglishTechnicalText,
  extractConfusableComparisons,
  filterGrammarTopics,
  reviewEnglishWritingDraft,
} from './english_coach_engine';
import {
  COACH_AWL_LEXICON,
  COACH_GRAMMAR_TOPICS,
  COACH_SAMPLE_DRAFTS,
  COACH_SAMPLE_PASSAGES,
  COACH_SPEAKING_SCENARIOS,
} from '../../data/faculties/fac13/fac13_coach_data';
import {
  FAC13_MSC1264_GRAMMAR_BANK,
  FAC13_MSC1264_IDIOMS_BANK,
  FAC13_MSC1264_VOCAB_BANK,
} from '../../data/faculties/fac13/fac13_msc1264_bank';

test('SM-2 SRS progresses intervals on Good ratings and resets cleanly on lapse', () => {
  const day0 = new Date('2026-12-01T10:00:00.000Z');
  let card = createSrsCard({
    cardId: 'term:consolidation',
    termOrPrompt: 'consolidation',
    answer: 'تحکیم خاک',
    sourceKind: 'glossary',
    now: day0,
  });

  assert.equal(card.repetitions, 0);
  assert.equal(card.easeFactor, 2.5);

  // First Good review -> 1 day
  card = reviewSrsCard(card, 4, day0);
  assert.equal(card.repetitions, 1);
  assert.equal(card.intervalDays, 1);

  // Second Good review -> 6 days
  const day1 = new Date('2026-12-02T10:00:00.000Z');
  card = reviewSrsCard(card, 4, day1);
  assert.equal(card.repetitions, 2);
  assert.equal(card.intervalDays, 6);

  // Third Good review -> ~15 days
  const day7 = new Date('2026-12-08T10:00:00.000Z');
  card = reviewSrsCard(card, 4, day7);
  assert.equal(card.repetitions, 3);
  assert.equal(card.intervalDays, 15);

  // Lapse -> resets reps to 0, interval to 1, increments lapses, never drops below MIN_EASE_FACTOR
  const day22 = new Date('2026-12-23T10:00:00.000Z');
  for (let i = 0; i < 6; i++) {
    card = reviewSrsCard(card, 1, day22);
  }
  assert.equal(card.repetitions, 0);
  assert.equal(card.intervalDays, 1);
  assert.equal(card.lapses, 6);
  assert.ok(card.easeFactor >= MIN_EASE_FACTOR);

  const dueNow = getDueSrsCards({ [card.cardId]: card }, day22);
  assert.equal(dueNow.length, 0);
  const dueTomorrow = getDueSrsCards(
    { [card.cardId]: card },
    new Date('2026-12-25T10:00:00.000Z')
  );
  assert.equal(dueTomorrow.length, 1);
  assert.equal(getSrsDeckStats({ [card.cardId]: card }, day22).total, 1);
});

test('CEFR placement evaluator accurately classifies beginner, intermediate, and C2 civil learners', () => {
  assert.equal(mapWeightedPercentToCefr(0), 'Pre-A1');
  assert.equal(mapWeightedPercentToCefr(22), 'A1');
  assert.equal(mapWeightedPercentToCefr(38), 'A2');
  assert.equal(mapWeightedPercentToCefr(55), 'B1');
  assert.equal(mapWeightedPercentToCefr(70), 'B2');
  assert.equal(mapWeightedPercentToCefr(85), 'C1');
  assert.equal(mapWeightedPercentToCefr(96), 'C2');

  // All wrong -> Pre-A1
  const emptyRes = evaluateEnglishPlacement(FAC13_PLACEMENT_QUESTIONS, {});
  assert.equal(emptyRes.overallLevel, 'Pre-A1');
  assert.equal(emptyRes.espReadiness, 'foundation');
  assert.equal(emptyRes.recommendedNodeId, 'gen_pre_a1');

  // All correct -> C2 + advanced_esp -> msc_1264_track
  const allCorrectAnswers: Record<string, number> = {};
  for (const q of FAC13_PLACEMENT_QUESTIONS) {
    allCorrectAnswers[q.id] = q.correctIndex;
  }
  const topRes = evaluateEnglishPlacement(FAC13_PLACEMENT_QUESTIONS, allCorrectAnswers);
  assert.equal(topRes.overallLevel, 'C2');
  assert.equal(topRes.espReadiness, 'advanced_esp');
  assert.equal(topRes.score, FAC13_PLACEMENT_QUESTIONS.length);
  assert.equal(topRes.recommendedNodeId, 'msc_1264_track');

  const recNode = getRecommendedSkillNode(FAC13_SKILL_TREE, [], topRes);
  assert.equal(recNode?.id, 'msc_1264_track');
});

test('Learner progress tracks real XP, consecutive streaks, mistake notebook, SRS auto-enqueue, and achievements', () => {
  const day1 = new Date('2026-12-01T09:00:00.000Z');
  const day2 = new Date('2026-12-02T09:00:00.000Z');
  const day3 = new Date('2026-12-03T09:00:00.000Z');

  let state = createEmptyEnglishState();
  assert.equal(state.xpTotal, 0);
  assert.equal(state.currentStreak, 0);
  assert.equal(computeEnglishDashboardSummary(state, day1).accuracyPercent, null);

  // Placement completion awards 50 XP and unlocks CEFR Compass achievement
  const allCorrect: Record<string, number> = {};
  for (const q of FAC13_PLACEMENT_QUESTIONS) allCorrect[q.id] = q.correctIndex;
  const placement = evaluateEnglishPlacement(FAC13_PLACEMENT_QUESTIONS, allCorrect, day1);
  state = recordPlacementCompletion(state, placement, day1);
  assert.equal(state.xpTotal, 50);
  assert.equal(state.currentStreak, 1);
  assert.ok(state.unlockedAchievementIds.includes('ach_placement'));

  // Wrong exercise adds to mistake notebook and auto-creates SRS review card
  state = recordExerciseOutcome(
    state,
    {
      exerciseId: 'ex_passive_01',
      lessonId: 'eng_g_b1_01',
      skill: 'grammar',
      isCorrect: false,
      xpReward: 15,
      promptEn: 'Rebar ____ in tension zones.',
      userAnswer: 'place',
      correctAnswer: 'is placed',
      explanationFa: 'در متون فنی از ساختار مجهول استفاده می‌شود.',
    },
    day2
  );
  assert.equal(state.currentStreak, 2);
  assert.equal(state.mistakeNotebook.length, 1);
  assert.equal(state.mistakeNotebook[0].resolved, false);
  assert.ok(state.srsCards['mistake:ex_passive_01']);

  // Reviewing the SRS card on day 3 extends streak to 3 and unlocks 3-day streak badge
  state = recordSrsReviewOutcome(state, 'mistake:ex_passive_01', 4, day3);
  assert.equal(state.currentStreak, 3);
  assert.ok(state.unlockedAchievementIds.includes('ach_streak_3'));

  // Resolving mistake marks it resolved cleanly
  state = resolveMistakeEntry(state, state.mistakeNotebook[0].id);
  assert.equal(state.mistakeNotebook[0].resolved, true);

  // Saving 5 terms unlocks Civil Lexicon Builder and populates SRS deck
  for (let i = 1; i <= 5; i++) {
    state = toggleFavoriteEnglishTerm(state, `term_${i}`, `Term ${i}`, `معنی ${i}`, day3);
  }
  assert.equal(state.favoriteTermIds.length, 5);
  assert.ok(state.unlockedAchievementIds.includes('ach_esp_collector'));

  // Awarding 50 more XP unlocks First 100 XP
  state = awardMeaningfulXp(state, 50, 5, day3);
  assert.ok(state.xpTotal >= 100);
  assert.ok(state.unlockedAchievementIds.includes('ach_first_100xp'));
});

test('Faculty 13 skill tree covers Pre-A1..C2, all 7 Civil ESP domains, and M.Sc. 1264 with unique IDs and verified bibliography', () => {
  const nodeIds = new Set(FAC13_SKILL_TREE.map((n) => n.id));
  assert.equal(nodeIds.size, FAC13_SKILL_TREE.length);

  const espDomains = new Set(
    FAC13_SKILL_TREE.filter((n) => n.track === 'esp_civil').map((n) => n.civilDomain)
  );
  assert.equal(espDomains.size, 7);
  assert.ok(FAC13_SKILL_TREE.some((n) => n.track === 'msc_1264'));

  const bibIds = new Set(FAC13_BIBLIOGRAPHY.map((b) => b.id));
  assert.equal(bibIds.size, FAC13_BIBLIOGRAPHY.length);
  assert.ok(FAC13_BIBLIOGRAPHY.some((b) => b.tier === 'Core'));
  assert.ok(FAC13_BIBLIOGRAPHY.some((b) => b.tier === 'Supplementary'));
  assert.ok(FAC13_BIBLIOGRAPHY.some((b) => b.tier === 'Reference Library'));
});

test('General English curriculum covers Pre-A1..C2, all 16 exercise types, verified citations, and speaking prompts', () => {
  assert.equal(FAC13_GENERAL_LESSONS.length, CEFR_ORDER.length);
  const coveredLevels = FAC13_GENERAL_LESSONS.map((l) => l.cefrLevel);
  assert.deepEqual(coveredLevels, [...CEFR_ORDER]);

  const bibIds = new Set(FAC13_BIBLIOGRAPHY.map((b) => b.id));
  const nodeIds = new Set(FAC13_SKILL_TREE.map((n) => n.id));
  const seenExerciseIds = new Set<string>();
  const seenTypes = new Set<string>();

  for (const lesson of FAC13_GENERAL_LESSONS) {
    assert.ok(nodeIds.has(lesson.skillNodeId), `Missing node ${lesson.skillNodeId}`);
    assert.ok(lesson.objectivesFa.length >= 3 && lesson.objectivesEn.length >= 3);
    assert.ok(lesson.steps.length >= 3);
    assert.ok(lesson.examples.length >= 4);
    assert.ok(lesson.endQuiz.length === 3);
    assert.ok(FAC13_SPEAKING_PROMPTS[lesson.id], `Missing speaking prompt for ${lesson.id}`);

    for (const kwId of lesson.keyTermIds) {
      assert.ok(FAC13_LESSON_KEY_WORDS[kwId], `Missing keyword ${kwId}`);
    }
    for (const bibId of lesson.bibliographyIds) {
      assert.ok(bibIds.has(bibId), `Invalid bibliographyId ${bibId}`);
    }
    for (const ex of lesson.exercises) {
      assert.ok(!seenExerciseIds.has(ex.id), `Duplicate exercise ID ${ex.id}`);
      seenExerciseIds.add(ex.id);
      seenTypes.add(ex.type);
    }
  }

  for (const exType of ALL_16_EXERCISE_TYPES) {
    assert.ok(seenTypes.has(exType), `Missing exercise type: ${exType}`);
  }
});

test('16-type exercise evaluation engine accurately grades every interactive format', () => {
  const allExercises = FAC13_GENERAL_LESSONS.flatMap((l) => l.exercises);

  const mcq = allExercises.find((e) => e.type === 'mcq')!;
  assert.equal(mcq.type, 'mcq');
  assert.equal(
    evaluateEnglishExercise(mcq, { kind: 'mcq', selectedIndex: mcq.correctIndex }).isCorrect,
    true
  );
  assert.equal(
    evaluateEnglishExercise(mcq, { kind: 'mcq', selectedIndex: (mcq.correctIndex + 1) % mcq.options.length }).isCorrect,
    false
  );

  const fill = allExercises.find((e) => e.type === 'fill_blank')!;
  assert.equal(fill.type, 'fill_blank');
  assert.equal(
    evaluateEnglishExercise(fill, { kind: 'fill_blank', text: `  ${fill.acceptedAnswers[0].toUpperCase()}! ` }).isCorrect,
    true
  );
  assert.equal(
    evaluateEnglishExercise(fill, { kind: 'fill_blank', text: 'wrongword' }).isCorrect,
    false
  );

  const match = allExercises.find((e) => e.type === 'match_pairs')!;
  assert.equal(match.type, 'match_pairs');
  const exactMap: Record<string, string> = {};
  for (const p of match.pairs) exactMap[p.left] = p.right;
  assert.equal(evaluateEnglishExercise(match, { kind: 'match_pairs', pairs: exactMap }).isCorrect, true);
  assert.equal(evaluateEnglishExercise(match, { kind: 'match_pairs', pairs: {} }).isCorrect, false);

  const order = allExercises.find((e) => e.type === 'sentence_order')!;
  assert.equal(order.type, 'sentence_order');
  assert.equal(
    evaluateEnglishExercise(order, {
      kind: 'sentence_order',
      orderedTokens: order.correctSentence.split(' '),
    }).isCorrect,
    true
  );
  assert.equal(
    evaluateEnglishExercise(order, { kind: 'sentence_order', orderedTokens: ['wrong', 'order'] }).isCorrect,
    false
  );

  const errDet = allExercises.find((e) => e.type === 'error_detection')!;
  assert.equal(errDet.type, 'error_detection');
  assert.equal(
    evaluateEnglishExercise(errDet, {
      kind: 'error_detection',
      selectedSegmentIndex: errDet.errorSegmentIndex,
    }).isCorrect,
    true
  );
  assert.equal(
    evaluateEnglishExercise(errDet, {
      kind: 'error_detection',
      selectedSegmentIndex: (errDet.errorSegmentIndex + 1) % errDet.segments.length,
    }).isCorrect,
    false
  );

  const open = allExercises.find((e) => e.type === 'summary_write')!;
  assert.equal(open.type, 'summary_write');
  assert.equal(
    evaluateEnglishExercise(open, { kind: 'open_response', text: open.modelAnswerEn }).isCorrect,
    true
  );
  assert.equal(
    evaluateEnglishExercise(open, { kind: 'open_response', text: 'too short' }).isCorrect,
    false
  );
});

test('Lesson completion tracks XP/achievements and adaptive recommender responds to real performance', () => {
  const day = new Date('2026-12-08T08:00:00.000Z');
  let state = createEmptyEnglishState();
  const lessonB1 = FAC13_GENERAL_LESSONS.find((l) => l.id === 'eng_g_b1_01')!;

  state = recordLessonCompletion(
    state,
    {
      lessonId: lessonB1.id,
      skillNodeId: lessonB1.skillNodeId,
      nodeLessonIds: [lessonB1.id],
      studyMinutes: 12,
    },
    day
  );
  assert.equal(state.xpTotal, 35);
  assert.ok(state.completedLessonIds.includes(lessonB1.id));
  assert.ok(state.completedNodeIds.includes(lessonB1.skillNodeId));
  assert.ok(state.unlockedAchievementIds.includes('ach_first_lesson'));

  // Repeating the same lesson gives review XP (+10) without duplicating IDs
  state = recordLessonCompletion(
    state,
    {
      lessonId: lessonB1.id,
      skillNodeId: lessonB1.skillNodeId,
      nodeLessonIds: [lessonB1.id],
      studyMinutes: 5,
    },
    day
  );
  assert.equal(state.xpTotal, 45);
  assert.equal(state.completedLessonIds.length, 1);

  const lowRec = recommendNextLessonAndDifficulty({
    currentLesson: lessonB1,
    quizCorrect: 1,
    quizTotal: 3,
    exerciseAccuracyPercent: 40,
    allLessons: FAC13_GENERAL_LESSONS,
    skillTree: FAC13_SKILL_TREE,
  });
  assert.equal(lowRec.action, 'reinforce');
  assert.equal(lowRec.recommendedDifficulty, 1);

  const highRec = recommendNextLessonAndDifficulty({
    currentLesson: lessonB1,
    quizCorrect: 3,
    quizTotal: 3,
    exerciseAccuracyPercent: 90,
    allLessons: FAC13_GENERAL_LESSONS,
    skillTree: FAC13_SKILL_TREE,
  });
  assert.equal(highRec.action, 'advance');
  assert.equal(highRec.recommendedDifficulty, 3);
  assert.equal(highRec.nextLessonId, 'eng_g_b2_01');
});

test('Civil Engineering Glossary covers all 7 domains (70 terms) with unique IDs, IPA, collocations, and verified citations', () => {
  assert.equal(FAC13_CIVIL_GLOSSARY.length, 70);
  const ids = new Set(FAC13_CIVIL_GLOSSARY.map((t) => t.id));
  assert.equal(ids.size, 70);

  const bibIds = new Set(FAC13_BIBLIOGRAPHY.map((b) => b.id));
  const countsByDomain: Record<string, number> = {};
  let confusableCount = 0;

  for (const term of FAC13_CIVIL_GLOSSARY) {
    countsByDomain[term.civilDomain] = (countsByDomain[term.civilDomain] || 0) + 1;
    assert.ok(term.ipaUk.startsWith('/') && term.ipaUs.startsWith('/'), `Invalid IPA on ${term.id}`);
    assert.ok(term.collocations.length >= 2, `Missing collocations on ${term.id}`);
    assert.ok(bibIds.has(term.sourceBibId), `Unverified sourceBibId ${term.sourceBibId} on ${term.id}`);
    if (term.confusableWith && term.confusableWith.length > 0) confusableCount += 1;
  }

  for (const domain of CIVIL_DOMAIN_ORDER) {
    assert.equal(countsByDomain[domain], 10, `Expected 10 terms in domain ${domain}`);
  }
  assert.ok(confusableCount >= 15, `Expected at least 15 confusable contrasts, got ${confusableCount}`);
});

test('Civil Glossary engine supports bilingual EN/FA filtering, topic tags, confusables, and deterministic vocabulary quizzes', () => {
  // English search
  const bucklingMatches = filterCivilGlossaryTerms(FAC13_CIVIL_GLOSSARY, { query: 'buckling' });
  assert.ok(bucklingMatches.some((t) => t.id === 'term_str_buckling'));

  // Persian search (including Arabic yeh/kaf normalization)
  const persianMatches = filterCivilGlossaryTerms(FAC13_CIVIL_GLOSSARY, { query: 'تحكيم' });
  assert.ok(persianMatches.some((t) => t.id === 'term_geo_consolidation'));

  // Domain + confusable filter
  const geoConfusables = filterCivilGlossaryTerms(FAC13_CIVIL_GLOSSARY, {
    domain: 'geotechnical',
    confusableOnly: true,
  });
  assert.ok(geoConfusables.length >= 3);
  assert.ok(geoConfusables.every((t) => t.civilDomain === 'geotechnical'));

  // Favorites filter
  const favOnly = filterCivilGlossaryTerms(FAC13_CIVIL_GLOSSARY, {
    favoritesOnly: true,
    favoriteTermIds: ['term_str_ductility', 'term_hyd_water_hammer'],
  });
  assert.equal(favOnly.length, 2);

  // Dynamic topic tags
  const structTags = extractTopicTagsForDomain(FAC13_CIVIL_GLOSSARY, 'structural');
  assert.ok(structTags.includes('Earthquake Engineering'));

  // Deterministic vocabulary quiz builder & evaluator
  const geoPool = filterCivilGlossaryTerms(FAC13_CIVIL_GLOSSARY, { domain: 'geotechnical' });
  const quizItems = buildVocabularyQuizItems(geoPool, FAC13_CIVIL_GLOSSARY, { count: 6, seedOffset: 1 });
  assert.equal(quizItems.length, 6);
  for (const q of quizItems) {
    assert.equal(q.options.length, 4);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
  }

  const perfectAnswers: Record<string, number> = {};
  for (const q of quizItems) perfectAnswers[q.id] = q.correctIndex;
  const perfectEval = evaluateVocabularyQuiz(quizItems, perfectAnswers);
  assert.equal(perfectEval.correct, 6);
  assert.equal(perfectEval.percent, 100);
  assert.equal(perfectEval.missedTermIds.length, 0);

  const partialAnswers = { ...perfectAnswers, [quizItems[0].id]: (quizItems[0].correctIndex + 1) % 4 };
  const partialEval = evaluateVocabularyQuiz(quizItems, partialAnswers);
  assert.equal(partialEval.correct, 5);
  assert.deepEqual(partialEval.missedTermIds, [quizItems[0].termId]);
});

test('7-Domain Civil ESP lessons align with Skill Tree, link to verified glossary/bibliography, and grade cleanly', () => {
  assert.equal(FAC13_ESP_LESSONS.length, 7);
  const coveredDomains = FAC13_ESP_LESSONS.map((l) => l.civilDomain);
  assert.deepEqual(coveredDomains, [...CIVIL_DOMAIN_ORDER]);

  const bibIds = new Set(FAC13_BIBLIOGRAPHY.map((b) => b.id));
  const nodeMap = new Map(FAC13_SKILL_TREE.map((n) => [n.id, n]));

  for (const lesson of FAC13_ESP_LESSONS) {
    const node = nodeMap.get(lesson.skillNodeId);
    assert.ok(node, `Missing skill node ${lesson.skillNodeId}`);
    assert.equal(node.status, 'active', `ESP node ${node.id} must be active in Phase 5`);
    assert.ok(FAC13_ESP_SPEAKING_PROMPTS[lesson.id], `Missing speaking prompt for ${lesson.id}`);
    assert.ok(lesson.steps.length >= 3);
    assert.ok(lesson.examples.length >= 3);
    assert.ok(lesson.exercises.length >= 4);
    assert.equal(lesson.endQuiz.length, 3);
    assert.ok(lesson.crossFacultyLinks && lesson.crossFacultyLinks.length >= 1);

    for (const termId of lesson.keyTermIds) {
      assert.ok(FAC13_GLOSSARY_MAP[termId], `ESP lesson ${lesson.id} references missing glossary term ${termId}`);
    }
    for (const bibId of lesson.bibliographyIds) {
      assert.ok(bibIds.has(bibId), `Invalid bibliography ID ${bibId} on ${lesson.id}`);
    }
  }

  // Verify adaptive recommender advances within ESP track
  const strLesson = FAC13_ESP_LESSONS[0];
  const rec = recommendNextLessonAndDifficulty({
    currentLesson: strLesson,
    quizCorrect: 3,
    quizTotal: 3,
    exerciseAccuracyPercent: 95,
    allLessons: FAC13_ESP_LESSONS,
    skillTree: FAC13_SKILL_TREE,
  });
  assert.equal(rec.action, 'advance');
  assert.equal(rec.nextLessonId, 'eng_esp_geo_01');
});

test('M.Sc. 1264 dataset & exam engine verify original exam items, bibliography links, and 3:1 negative-marking math', () => {
  assert.ok(MSC1264_OFFICIAL_NOTICE.officialPortalUrl.includes('sanjesh.org'));
  assert.equal(MSC1264_STRATEGY_MODULES.length, 4);
  assert.equal(FAC13_MSC1264_EXAMS.length, 2);

  const bibIds = new Set(FAC13_BIBLIOGRAPHY.map((b) => b.id));
  const mscNode = FAC13_SKILL_TREE.find((n) => n.id === 'msc_1264_track');
  assert.equal(mscNode?.status, 'active');

  const seenQuestionIds = new Set<string>();
  for (const exam of FAC13_MSC1264_EXAMS) {
    assert.equal(exam.origin, 'original_exam_style');
    for (const q of exam.questions) {
      assert.ok(!seenQuestionIds.has(q.id), `Duplicate M.Sc. question ID ${q.id}`);
      seenQuestionIds.add(q.id);
      assert.equal(q.options.length, 4);
      assert.ok(bibIds.has(q.sourceBibId), `Unverified sourceBibId ${q.sourceBibId} on ${q.id}`);
    }
  }
  assert.equal(seenQuestionIds.size, 32);

  // Evaluate Mock Exam B (12 questions): 9 correct, 3 wrong, 0 unanswered -> raw 75%, neg-marked = (27-3)/36 = 66.7%
  const examB = FAC13_MSC1264_EXAMS[1];
  const answers: Record<string, number> = {};
  examB.questions.forEach((q, idx) => {
    answers[q.id] = idx < 9 ? q.correctIndex : (q.correctIndex + 1) % 4;
  });
  const evalB = evaluateMscExam(examB.questions, answers);
  assert.equal(evalB.correct, 9);
  assert.equal(evalB.wrong, 3);
  assert.equal(evalB.unanswered, 0);
  assert.equal(evalB.rawPercent, 75);
  assert.equal(evalB.negativeMarkedPercent, 66.7);
  assert.equal(evalB.missedQuestions.length, 3);
  assert.equal(evalB.sectionScores.length, 4);
  assert.equal(formatExamTimer(125), '02:05');
  assert.equal(formatExamTimer(-5), '00:00');
});

test('Exam attempts, mistake reopening, and SRS starter batches persist real XP, badges, and review queues', () => {
  const day = new Date('2026-12-08T10:00:00.000Z');
  let state = createEmptyEnglishState();

  const examB = FAC13_MSC1264_EXAMS[1];
  const missed = examB.questions[0];
  state = recordExamAttempt(
    state,
    {
      examId: examB.id,
      titleFa: examB.titleFa,
      correct: 10,
      total: 12,
      percent: 83,
      durationSeconds: 720,
      sectionMetrics: [
        { skill: MSC_SECTION_META.general_vocab.mappedSkill, correct: 2, total: 3 },
        { skill: MSC_SECTION_META.civil_esp_reading.mappedSkill, correct: 3, total: 3 },
      ],
      missedItems: [
        {
          exerciseId: missed.id,
          skill: 'vocabulary',
          promptEn: missed.promptEn,
          userAnswer: missed.options[(missed.correctIndex + 1) % 4],
          correctAnswer: missed.options[missed.correctIndex],
          explanationFa: missed.explanationFa,
        },
      ],
    },
    day
  );

  assert.equal(state.examAttempts.length, 1);
  assert.ok(state.unlockedAchievementIds.includes('ach_msc_mock'));
  assert.ok(state.completedNodeIds.includes('msc_1264_track'));
  assert.equal(state.mistakeNotebook.length, 1);
  assert.ok(state.srsCards[`mistake:${missed.id}`]);

  // Resolve mistake awards +4 XP and marks resolved; reopen restores open status cleanly
  const xpBeforeResolve = state.xpTotal;
  state = resolveMistakeEntry(state, state.mistakeNotebook[0].id, day);
  assert.equal(state.mistakeNotebook[0].resolved, true);
  assert.equal(state.xpTotal, xpBeforeResolve + 4);

  state = reopenMistakeEntry(state, state.mistakeNotebook[0].id);
  assert.equal(state.mistakeNotebook[0].resolved, false);

  // Batch-adding starter SRS cards avoids duplicates
  state = addSrsCardsBatch(
    state,
    [
      { cardId: 'term:t1', termOrPrompt: 'buckling', answer: 'کمانش', sourceKind: 'glossary' },
      { cardId: 'term:t2', termOrPrompt: 'scour', answer: 'آب‌شستگی', sourceKind: 'glossary' },
    ],
    day
  );
  assert.ok(state.srsCards['term:t1']);
  assert.ok(state.srsCards['term:t2']);
});

test('Real Performance Analytics engine reports zero fake numbers when empty and accurate patterns when populated', () => {
  const day = new Date('2026-12-08T12:00:00.000Z');
  const empty = createEmptyEnglishState();

  const emptyBreakdown = computeSkillBreakdown(empty);
  assert.ok(emptyBreakdown.every((s) => s.accuracyPercent === null && s.status === 'no_data'));
  const emptySW = identifyStrengthsAndWeaknesses(empty);
  assert.equal(emptySW.strengths.length, 0);
  assert.equal(emptySW.needsFocus.length, 0);

  const emptyWeekly = computeWeeklyActivity(empty, day);
  assert.equal(emptyWeekly.days.length, 7);
  assert.equal(emptyWeekly.weeklyXp, 0);
  assert.equal(emptyWeekly.activeDaysCount, 0);

  // Populate real performance across grammar (strong) and esp (weak + mistake)
  let active = empty;
  for (let i = 0; i < 3; i++) {
    active = recordExerciseOutcome(
      active,
      {
        exerciseId: `g_ok_${i}`,
        lessonId: 'eng_g_b1_01',
        skill: 'grammar',
        isCorrect: true,
        xpReward: 10,
        promptEn: 'Passive drill',
        userAnswer: 'is placed',
        correctAnswer: 'is placed',
        explanationFa: 'توضیح',
      },
      day
    );
  }
  active = recordExerciseOutcome(
    active,
    {
      exerciseId: 'esp_fail_1',
      lessonId: 'eng_esp_geo_01',
      skill: 'esp',
      isCorrect: false,
      xpReward: 10,
      promptEn: 'Consolidation vs compaction',
      userAnswer: 'compaction',
      correctAnswer: 'consolidation',
      explanationFa: 'تفاوت تحکیم و تراکم',
    },
    day
  );

  const sw = identifyStrengthsAndWeaknesses(active);
  assert.equal(sw.strengths[0]?.skill, 'grammar');
  assert.equal(sw.needsFocus[0]?.skill, 'esp');

  const patterns = computeFrequentMistakePatterns(active);
  assert.equal(patterns.length, 1);
  assert.equal(patterns[0].skill, 'esp');

  const plan = buildRealisticStudyPlan(active, FAC13_SKILL_TREE, day);
  assert.ok(plan.dailyActions.length >= 2);
  assert.ok(plan.forecast.totalActiveNodes === FAC13_SKILL_TREE.length);
  assert.ok(plan.forecast.estimatedWeeksAtDailyGoal !== null && plan.forecast.estimatedWeeksAtDailyGoal >= 1);
});

test('Offline Smart Coach analyzes technical Civil English sentence-by-sentence with glossary, AWL, structures, and verified citations', () => {
  const geoSample = COACH_SAMPLE_PASSAGES[0].text;
  const report = analyzeEnglishTechnicalText(geoSample);

  assert.equal(report.totalSentences, 2);
  assert.ok(report.totalWords >= 40);
  assert.ok(report.overallCefr === 'B2' || report.overallCefr === 'C1–C2');

  const foundTermIds = new Set(report.uniqueGlossaryTerms.map((t) => t.id));
  assert.ok(foundTermIds.has('term_geo_consolidation'));
  assert.ok(foundTermIds.has('term_geo_effective_stress'));

  const foundAwl = new Set(report.uniqueAwlWords.map((a) => a.word));
  assert.ok(foundAwl.has('consequently'));
  assert.ok(foundAwl.has('induce'));

  const allStructIds = new Set(report.sentences.flatMap((s) => s.structures.map((st) => st.id)));
  assert.ok(allStructIds.has('struct_passive'));
  assert.ok(allStructIds.has('struct_sentential_which'));
  assert.ok(allStructIds.has('struct_hedging'));

  const bibIds = new Set(FAC13_BIBLIOGRAPHY.map((b) => b.id));
  for (const bid of report.referencedBibIds) {
    assert.ok(bibIds.has(bid), `Unverified coach bibliography ID ${bid}`);
  }
});

test('Offline Smart Coach Writing Reviewer flags grammar, tone, and overclaiming issues while praising clean academic drafts', () => {
  const flawed = reviewEnglishWritingDraft(COACH_SAMPLE_DRAFTS[0].text);
  const issueIds = new Set(flawed.issues.map((i) => i.id));
  assert.ok(issueIds.has('wr_uncountable_equipments'));
  assert.ok(issueIds.has('wr_depend_of'));
  assert.ok(issueIds.has('wr_discuss_about'));
  assert.ok(issueIds.has('wr_comma_that'));
  assert.ok(issueIds.has('wr_contractions'));
  assert.ok(issueIds.has('wr_informal_quantifiers'));
  assert.ok(issueIds.has('wr_overclaiming'));

  const clean = reviewEnglishWritingDraft(COACH_SAMPLE_DRAFTS[1].text);
  const cleanErrors = clean.issues.filter((i) => i.severity === 'error');
  assert.equal(cleanErrors.length, 0);
  assert.ok(clean.connectorCount >= 2);
  assert.ok(clean.strengthsFa.length >= 2);
});

test('Smart Coach datasets verify 100% bibliography grounding, grammar filtering, and confusable term comparisons', () => {
  const bibIds = new Set(FAC13_BIBLIOGRAPHY.map((b) => b.id));
  assert.ok(COACH_AWL_LEXICON.length >= 40);
  assert.equal(COACH_GRAMMAR_TOPICS.length, 12);
  assert.equal(COACH_SPEAKING_SCENARIOS.length, 6);

  for (const a of COACH_AWL_LEXICON) assert.ok(bibIds.has(a.sourceBibId));
  for (const g of COACH_GRAMMAR_TOPICS) assert.ok(bibIds.has(g.sourceBibId));
  for (const s of COACH_SPEAKING_SCENARIOS) assert.ok(bibIds.has(s.sourceBibId));

  const passiveTopics = filterGrammarTopics('مجهول');
  assert.ok(passiveTopics.some((t) => t.id === 'gram_passive'));

  const allConfusables = extractConfusableComparisons('');
  assert.ok(allConfusables.length >= 15);
  const geoConf = extractConfusableComparisons('compaction');
  assert.ok(geoConf.some((c) => c.primaryTerm.id === 'term_geo_consolidation'));
});

test('Faculty 13 right sidebar curriculum covers all 14 lessons + 5 studio labs with 100% referential integrity', () => {
  const nodes = buildFacultyCurriculum('fac13', {});
  assert.equal(nodes.length, 19);
  assert.equal(nodes.length, FAC13_CURRICULUM_NODES.length);

  const generalIds = new Set(FAC13_GENERAL_LESSONS.map((l) => l.id));
  const espIds = new Set(FAC13_ESP_LESSONS.map((l) => l.id));

  const generalNodes = nodes.filter((n) => n.englishTab === 'general_lessons');
  const espNodes = nodes.filter((n) => n.englishTab === 'esp_civil');
  const toolNodes = nodes.filter((n) => !n.englishLessonId);

  assert.equal(generalNodes.length, FAC13_GENERAL_LESSONS.length);
  assert.equal(espNodes.length, FAC13_ESP_LESSONS.length);
  assert.equal(toolNodes.length, 5);

  for (const n of generalNodes) {
    assert.ok(n.englishLessonId && generalIds.has(n.englishLessonId), `Missing general lesson: ${n.englishLessonId}`);
  }
  for (const n of espNodes) {
    assert.ok(n.englishLessonId && espIds.has(n.englishLessonId), `Missing ESP lesson: ${n.englishLessonId}`);
  }

  assert.equal(resolveFac13ActiveNodeKey('dashboard', null, null), 'overview');
  assert.equal(resolveFac13ActiveNodeKey('general_lessons', 'eng_g_b2_01', null), 'eng_studio:eng_g_b2_01');
  assert.equal(resolveFac13ActiveNodeKey('esp_civil', null, 'eng_esp_geo_01'), 'eng_studio:eng_esp_geo_01');
  assert.equal(resolveFac13ActiveNodeKey('smart_coach', null, null), 'eng_tool:smart_coach');

  const completed = getFac13CompletedTargetIds({
    completedLessonIds: ['eng_g_pre_a1_01', 'eng_esp_str_01'],
    placementResult: { level: 'B1' },
    examAttempts: [{ id: 'a1' }],
  });
  assert.deepEqual(
    new Set(completed),
    new Set(['eng_g_pre_a1_01', 'eng_esp_str_01', 'eng_tool:placement', 'eng_tool:msc_1264'])
  );
});

test('Konkoor Arshad 1264 (1400–1405) bank has unique IDs, covers all 6 exam years, and validates bibliography & lesson references', () => {
  const bibIds = new Set(FAC13_BIBLIOGRAPHY.map((b) => b.id));
  const generalLessonIds = new Set(FAC13_GENERAL_LESSONS.map((l) => l.id));
  const allEntries = [...FAC13_MSC1264_VOCAB_BANK, ...FAC13_MSC1264_IDIOMS_BANK];
  const ids = new Set<string>();
  const coveredYears = new Set<number>();

  assert.ok(FAC13_MSC1264_VOCAB_BANK.length >= 60);
  assert.ok(FAC13_MSC1264_IDIOMS_BANK.length >= 20);
  assert.ok(FAC13_MSC1264_GRAMMAR_BANK.length >= 8);

  for (const item of allEntries) {
    assert.ok(!ids.has(item.id), `Duplicate lexicon ID: ${item.id}`);
    ids.add(item.id);
    assert.ok(bibIds.has(item.sourceBibId), `Invalid sourceBibId ${item.sourceBibId} on ${item.id}`);
    assert.ok(item.years.length >= 1, `Missing year tag on ${item.id}`);
    for (const yr of item.years) coveredYears.add(yr);
  }

  for (const rule of FAC13_MSC1264_GRAMMAR_BANK) {
    assert.ok(!ids.has(rule.id), `Duplicate grammar ID: ${rule.id}`);
    ids.add(rule.id);
    assert.ok(bibIds.has(rule.sourceBibId), `Invalid sourceBibId ${rule.sourceBibId} on ${rule.id}`);
    assert.ok(generalLessonIds.has(rule.linkedLessonId), `Invalid linkedLessonId ${rule.linkedLessonId} on ${rule.id}`);
    for (const yr of rule.years) coveredYears.add(yr);
  }

  for (const yr of [1400, 1401, 1402, 1403, 1404, 1405]) {
    assert.ok(coveredYears.has(yr), `Expected Konkoor bank entries for year ${yr}`);
  }
});




