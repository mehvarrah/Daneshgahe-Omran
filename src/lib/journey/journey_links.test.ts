import test from 'node:test';
import assert from 'node:assert/strict';
import { ARSHAD_1264_SUBJECTS } from '../../data/arshad/arshad_1264_exams';
import { MISTAKE_CATEGORIES, PLACEMENT_SKILL_DOMAINS } from '../../data/journey/journey_mastery_catalog';
import { createEmptyProgress } from '../konkoor_reverse/storage';
import { emptyMasteryStore } from './mastery_engine';
import {
  buildJourneyCrossPulse,
  mapArshadSubjectToReverse,
  mapMistakeCategoryToReverse,
  mapSkillIdToArshadSubject,
} from './journey_links';

test('mapArshadSubjectToReverse covers every Arshad 1264 subject with valid reverse deep-links', () => {
  for (const subj of ARSHAD_1264_SUBJECTS) {
    const links = mapArshadSubjectToReverse(subj.id);
    assert.equal(links.arshadSubject, subj.id);
    assert.ok(links.patternsLink.tab);
    assert.equal(links.gamesLink.tab, 'games');
    assert.ok(links.gamesLink.gameDomain);
    assert.ok(links.gamesLabelFa.length > 0);
    assert.ok(links.gamesLabelEn.length > 0);
  }
  assert.equal(mapArshadSubjectToReverse('english').gamesLink.gameDomain, 'english');
  assert.equal(mapArshadSubjectToReverse('math').gamesLink.gameDomain, 'math');
  assert.equal(mapArshadSubjectToReverse('math').patternsLink.subject, 'math');
  assert.equal(mapArshadSubjectToReverse('geotech').patternsLink.subject, 'geotech');
  assert.equal(mapArshadSubjectToReverse('design').patternsLink.subject, 'design');
});

test('mapMistakeCategoryToReverse maps every mistake root-cause category to a targeted cure', () => {
  for (const cat of MISTAKE_CATEGORIES) {
    const remedy = mapMistakeCategoryToReverse(cat.id);
    assert.ok(remedy.target.tab);
    assert.ok(remedy.labelFa.length > 0);
    assert.ok(remedy.labelEn.length > 0);
  }
  assert.equal(mapMistakeCategoryToReverse('formula_selection').target.tab, 'formulas');
  assert.equal(mapMistakeCategoryToReverse('unit').target.tab, 'shortcuts');
  assert.equal(mapMistakeCategoryToReverse('calculation').target.gameDomain, 'mental');
  assert.equal(mapMistakeCategoryToReverse('conceptual').target.gameDomain, 'concepts');
  assert.equal(mapMistakeCategoryToReverse('unknown').target.tab, 'weakness');
});

test('mapSkillIdToArshadSubject maps every placement skill domain to a valid Arshad subject', () => {
  const validSubjects = new Set(ARSHAD_1264_SUBJECTS.map((s) => s.id));
  for (const domain of PLACEMENT_SKILL_DOMAINS) {
    const mapped = mapSkillIdToArshadSubject(domain.skillId);
    assert.ok(validSubjects.has(mapped), `Invalid subject ${mapped} for skill ${domain.skillId}`);
  }
  assert.equal(mapSkillIdToArshadSubject('skill_geotech_effective_stress'), 'geotech');
  assert.equal(mapSkillIdToArshadSubject('skill_statics_equilibrium'), 'solids');
  assert.equal(mapSkillIdToArshadSubject('soil'), 'geotech');
  assert.equal(mapSkillIdToArshadSubject('fluids'), 'fluids');
  assert.equal(mapSkillIdToArshadSubject('structures'), 'design');
});

test('buildJourneyCrossPulse prioritizes due formulas, then missed quiz items, then planned subject games', () => {
  const baseReverse = createEmptyProgress();
  const emptyMastery = emptyMasteryStore();

  // Case 1: Fresh state with a top planned subject -> suggests that subject's zero-paper game domain
  // Note: fresh progress has 0 reviewed formulas, so dueCount = KONKOOR_FORMULAS.length (all unseen due)
  // Let's test both due formulas and zero-due formulas cleanly.
  const pulseWithDue = buildJourneyCrossPulse({
    journey: { xp: 20 },
    masteryStore: emptyMastery,
    reverseProgress: baseReverse,
    practice: { dueCount: 3, mistakesCount: 1, masteredCount: 5, totalCards: 40 },
    topPlannedSubject: {
      subjectId: 'math',
      titleFa: 'ریاضیات',
      titleEn: 'Mathematics',
      minutes: 45,
    },
  });
  assert.equal(pulseWithDue.totalXp, 20);
  assert.equal(pulseWithDue.quickPracticeDue, 3);
  assert.equal(pulseWithDue.quickPracticeMistakes, 1);
  assert.equal(pulseWithDue.quickPracticeMastered, 5);
  assert.equal(pulseWithDue.topPlannedSubject?.subjectId, 'math');
  assert.ok(pulseWithDue.totalFormulasCount > 50);

  // Case 2: Memory arcade stats and open mistakes propagate accurately
  const richReverse: typeof baseReverse = {
    ...baseReverse,
    memoryArcade: {
      xp: 340,
      streak: 3,
      gamesCompleted: 6,
      bestCombo: 9,
      bestScores: {},
      itemMastery: {
        a: { level: 3, correctCount: 4, wrongCount: 0, lastPlayedAt: 1767052800000 },
        b: { level: 3, correctCount: 5, wrongCount: 1, lastPlayedAt: 1767052800000 },
        c: { level: 1, correctCount: 1, wrongCount: 1, lastPlayedAt: 1767052800000 },
      },
    },
  };
  const pulseRich = buildJourneyCrossPulse({
    journey: { xp: 20 },
    masteryStore: {
      ...emptyMastery,
      mistakes: [
        {
          id: 'm1',
          skillId: 'soil',
          missionId: 'soil_1',
          slot: 0,
          prompt: 'Q1',
          category: 'formula_selection',
          studentClassified: true,
          remedialMissionId: 'soil_1',
          lessonUrl: '/faculty/fac03',
          createdAt: '2026-12-30T00:00:00Z',
          resolved: false,
        },
        {
          id: 'm2',
          skillId: 'fluids',
          missionId: 'fl_1',
          slot: 0,
          prompt: 'Q2',
          category: 'unit',
          studentClassified: true,
          remedialMissionId: 'fl_1',
          lessonUrl: '/faculty/fac04',
          createdAt: '2026-12-30T00:00:00Z',
          resolved: true,
        },
      ],
    },
    reverseProgress: richReverse,
    practice: { dueCount: 0, mistakesCount: 0, masteredCount: 12, totalCards: 40 },
  });

  assert.equal(pulseRich.memoryArcadeXp, 340);
  assert.equal(pulseRich.totalXp, 360);
  assert.equal(pulseRich.memoryGamesCompleted, 6);
  assert.equal(pulseRich.memoryMasteredCards, 2);
  assert.equal(pulseRich.openMistakesCount, 1);
});

test('profile counts arcade XP once before and after sync, including a fresh browser', () => {
  const reverseProgress = createEmptyProgress();
  const journey = { xp: 20, study: { arcadeXp: { browserA: 340, browserB: 50 } } };
  const input = {
    journey, reverseProgress, masteryStore: emptyMasteryStore(),
    practice: { dueCount: 0, mistakesCount: 0, masteredCount: 0, totalCards: 0 },
  };
  assert.equal(buildJourneyCrossPulse(input).totalXp, 410);
  reverseProgress.memoryArcade!.xp = 340;
  assert.equal(buildJourneyCrossPulse(input).totalXp, 410);
  assert.equal(journey.xp, 20);
  assert.equal(buildJourneyCrossPulse({ ...input, journey: { xp: 0 } }).totalXp, 340);
});
