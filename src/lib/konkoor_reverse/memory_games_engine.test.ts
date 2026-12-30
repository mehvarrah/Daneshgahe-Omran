import assert from 'node:assert/strict';
import test from 'node:test';
import { KONKOOR_CIVIL_FACTS } from '../../data/konkoor_reverse/civil_facts_vault';
import { KONKOOR_ENGLISH_VAULT } from '../../data/konkoor_reverse/english_vault';
import { KONKOOR_FORMULAS } from '../../data/konkoor_reverse/formulas';
import { KONKOOR_MATH_VAULT } from '../../data/konkoor_reverse/math_vault';
import { KONKOOR_MENTAL_CALC_VAULT } from '../../data/konkoor_reverse/mental_calc_vault';
import { REPEATED_QUESTIONS } from '../../data/konkoor_reverse/repeated_questions';
import {
  KONKOOR_SHORTCUTS,
  QUICK_APPROXIMATIONS,
  QUICK_UNIT_CONVERSIONS,
} from '../../data/konkoor_reverse/shortcuts';
import {
  buildBlitzQuestions,
  eliminateWrongOptions,
  buildClozeQuestions,
  buildConceptMemoryCards,
  buildEnglishMemoryCards,
  buildFormulaMemoryCards,
  buildMatchMadnessWave,
  buildMatchMadnessRound,
  buildMathMemoryCards,
  buildMentalCalcMemoryCards,
  buildShortcutMemoryCards,
  buildSpellChallenge,
  buildTrueOrTrapQuestions,
  buildUnifiedMemoryCards,
  checkSpellAnswer,
  spellInputTiles,
  suggestSpellTile,
  computeVaultSummaries,
  createEmptyMemoryArcadeProgress,
  filterMemoryCards,
  finalizeGameRun,
  recordMemoryAnswer,
  memoryAnswerXp,
  toggleCardMasteredManual,
} from './memory_games_engine';
import { sanitizeProgress } from './storage';

function makeSeededRng(seed = 42): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

test('KONKOOR_ENGLISH_VAULT covers all 5 categories with authentic cloze blanks and unique IDs', () => {
  assert.ok(KONKOOR_ENGLISH_VAULT.length >= 100, `expected >= 100 items, got ${KONKOOR_ENGLISH_VAULT.length}`);

  const ids = new Set<string>();
  const byCategory: Record<string, number> = {};

  for (const item of KONKOOR_ENGLISH_VAULT) {
    assert.ok(!ids.has(item.id), `duplicate vault id: ${item.id}`);
    ids.add(item.id);
    byCategory[item.category] = (byCategory[item.category] ?? 0) + 1;

    assert.ok(item.term.trim().length > 0, `${item.id} empty term`);
    assert.ok(item.meaningFa.trim().length > 0, `${item.id} empty meaningFa`);
    assert.ok(item.memoryHookFa.trim().length > 0, `${item.id} empty memoryHookFa`);
    assert.ok(item.trapFa.trim().length > 0, `${item.id} empty trapFa`);
    assert.ok(item.clozeSentenceEn.includes('_____'), `${item.id} missing _____ blank`);
    assert.equal(item.clozeDistractors.length, 3, `${item.id} must have 3 distractors`);
    const normalizedAnswer = item.clozeAnswer.trim().toLowerCase();
    for (const d of item.clozeDistractors) {
      assert.ok(d.trim().length > 0, `${item.id} empty distractor`);
      assert.notEqual(d.trim().toLowerCase(), normalizedAnswer, `${item.id} distractor matches answer`);
    }
    assert.ok(item.seenYears.length >= 1, `${item.id} must cite at least one exam year`);
    for (const yr of item.seenYears) {
      assert.ok(yr >= 1394 && yr <= 1405, `${item.id} year out of range: ${yr}`);
    }
  }

  assert.ok((byCategory.vocab_hard ?? 0) >= 25);
  assert.ok((byCategory.vocab_medium ?? 0) >= 20);
  assert.ok((byCategory.phrasal_verb ?? 0) >= 15);
  assert.ok((byCategory.idiom ?? 0) >= 15);
  assert.ok((byCategory.grammar ?? 0) >= 15);
});

test('KONKOOR_MATH_VAULT covers Laplace, ODE, Linear/Vectors, and Fourier/Complex with valid true/trap and cloze blanks', () => {
  assert.ok(KONKOOR_MATH_VAULT.length >= 40, `expected >= 40 math items, got ${KONKOOR_MATH_VAULT.length}`);

  const ids = new Set<string>();
  const bySubDeck: Record<string, number> = {};

  for (const item of KONKOOR_MATH_VAULT) {
    assert.ok(!ids.has(item.id), `duplicate math vault id: ${item.id}`);
    ids.add(item.id);
    bySubDeck[item.subDeck] = (bySubDeck[item.subDeck] ?? 0) + 1;

    assert.ok(item.latex.trim().length > 0, `${item.id} missing latex`);
    assert.ok(item.trueStatementFa.trim().length > 10);
    assert.ok(item.falseTrapStatementFa.trim().length > 10);
    assert.notEqual(item.trueStatementFa.trim(), item.falseTrapStatementFa.trim());
    assert.ok(item.clozePromptFa.includes('_____'), `${item.id} missing _____ blank`);
    assert.equal(item.clozeDistractors.length, 3);
    for (const d of item.clozeDistractors) {
      assert.notEqual(d.trim(), item.clozeAnswer.trim(), `${item.id} distractor equals answer`);
    }
  }

  assert.ok((bySubDeck.math_laplace ?? 0) >= 10);
  assert.ok((bySubDeck.math_ode ?? 0) >= 10);
  assert.ok((bySubDeck.math_linear ?? 0) >= 10);
  assert.ok((bySubDeck.math_calculus ?? 0) >= 10);
});

test('KONKOOR_MENTAL_CALC_VAULT covers all 4 mental-calculation sub-decks with valid answers, distractors, and tricks', () => {
  assert.equal(KONKOOR_MENTAL_CALC_VAULT.length, 40);

  const ids = new Set<string>();
  const bySubDeck: Record<string, number> = {};

  for (const item of KONKOOR_MENTAL_CALC_VAULT) {
    assert.ok(!ids.has(item.id), `duplicate mental calc id: ${item.id}`);
    ids.add(item.id);
    bySubDeck[item.subDeck] = (bySubDeck[item.subDeck] ?? 0) + 1;

    assert.ok(item.promptFa.trim().length > 8);
    assert.ok(item.answerFa.trim().length > 0);
    assert.ok(item.threeSecondTrickFa.trim().length > 10);
    assert.ok(item.trueStatementFa.trim().length > 10);
    assert.ok(item.falseTrapStatementFa.trim().length > 10);
    assert.notEqual(item.trueStatementFa.trim(), item.falseTrapStatementFa.trim());
    assert.ok(item.clozePromptFa.includes('_____'), `${item.id} missing _____ blank`);
    assert.equal(item.distractorsFa.length, 3);
    for (const d of item.distractorsFa) {
      assert.notEqual(d.trim(), item.answerFa.trim(), `${item.id} distractor equals answer`);
    }
  }

  assert.equal(bySubDeck.mental_math, 10);
  assert.equal(bySubDeck.mental_solids, 10);
  assert.equal(bySubDeck.mental_geotech_fluids, 10);
  assert.equal(bySubDeck.mental_approx, 10);
});

test('KONKOOR_CIVIL_FACTS covers all 4 engineering concept sub-decks with valid true/trap and cloze blanks', () => {
  assert.ok(KONKOOR_CIVIL_FACTS.length >= 40, `expected >= 40 civil facts, got ${KONKOOR_CIVIL_FACTS.length}`);

  const ids = new Set<string>();
  const bySubDeck: Record<string, number> = {};

  for (const fact of KONKOOR_CIVIL_FACTS) {
    assert.ok(!ids.has(fact.id), `duplicate civil fact id: ${fact.id}`);
    ids.add(fact.id);
    bySubDeck[fact.subDeck] = (bySubDeck[fact.subDeck] ?? 0) + 1;

    assert.ok(fact.titleFa.trim().length > 0);
    assert.ok(fact.answerFa.trim().length > 0);
    assert.ok(fact.trueStatementFa.trim().length > 10);
    assert.ok(fact.falseTrapStatementFa.trim().length > 10);
    assert.notEqual(fact.trueStatementFa.trim(), fact.falseTrapStatementFa.trim());
    assert.ok(fact.clozePromptFa.includes('_____'), `${fact.id} missing _____ blank`);
    assert.equal(fact.clozeDistractorsFa.length, 3);
    for (const d of fact.clozeDistractorsFa) {
      assert.notEqual(d.trim(), fact.clozeAnswerFa.trim(), `${fact.id} distractor equals answer`);
    }
  }

  assert.ok((bySubDeck.concept_geotech ?? 0) >= 10);
  assert.ok((bySubDeck.concept_design ?? 0) >= 10);
  assert.ok((bySubDeck.concept_solids ?? 0) >= 8);
  assert.ok((bySubDeck.concept_fluids ?? 0) >= 8);
});

test('buildUnifiedMemoryCards merges all English items and all 71 formulas with unique IDs', () => {
  const cards = buildUnifiedMemoryCards(KONKOOR_ENGLISH_VAULT, KONKOOR_FORMULAS);
  assert.equal(cards.length, KONKOOR_ENGLISH_VAULT.length + KONKOOR_FORMULAS.length);

  const ids = new Set(cards.map((c) => c.id));
  assert.equal(ids.size, cards.length);

  const formulaCards = cards.filter((c) => c.kind === 'formula');
  assert.equal(formulaCards.length, KONKOOR_FORMULAS.length);
  for (const fc of formulaCards) {
    assert.ok(fc.latex && fc.latex.length > 0);
    assert.ok(fc.sourceFormulaId);
    assert.ok(fc.clozePrompt.includes('_____'));
  }
});

test('all 6 memorization game generators work across all 6 strictly separated tracks', () => {
  const englishCards = buildEnglishMemoryCards(KONKOOR_ENGLISH_VAULT);
  const mathCards = buildMathMemoryCards(KONKOOR_MATH_VAULT);
  const mentalCards = buildMentalCalcMemoryCards(KONKOOR_MENTAL_CALC_VAULT);
  const formulaCards = buildFormulaMemoryCards(KONKOOR_FORMULAS);
  const shortcutCards = buildShortcutMemoryCards(
    KONKOOR_SHORTCUTS,
    QUICK_APPROXIMATIONS,
    QUICK_UNIT_CONVERSIONS
  );
  const conceptCards = buildConceptMemoryCards(KONKOOR_CIVIL_FACTS, REPEATED_QUESTIONS);
  const rng = makeSeededRng(1264);

  assert.equal(mathCards.length, KONKOOR_MATH_VAULT.length);
  assert.equal(mentalCards.length, KONKOOR_MENTAL_CALC_VAULT.length);
  assert.equal(
    shortcutCards.length,
    KONKOOR_SHORTCUTS.length + QUICK_APPROXIMATIONS.length + QUICK_UNIT_CONVERSIONS.length
  );
  assert.equal(conceptCards.length, KONKOOR_CIVIL_FACTS.length + REPEATED_QUESTIONS.length);

  // Verify globally unique IDs across all 6 tracks (440 cards!)
  const allCombined = [
    ...englishCards,
    ...mathCards,
    ...mentalCards,
    ...formulaCards,
    ...shortcutCards,
    ...conceptCards,
  ];
  assert.equal(new Set(allCombined.map((c) => c.id)).size, allCombined.length);

  const domainDecks = [
    { name: 'english', deck: englishCards, domainCards: englishCards },
    { name: 'math', deck: mathCards, domainCards: mathCards },
    { name: 'mental', deck: mentalCards, domainCards: mentalCards },
    { name: 'formulas', deck: formulaCards, domainCards: formulaCards },
    { name: 'shortcuts', deck: shortcutCards, domainCards: shortcutCards },
    { name: 'concepts', deck: conceptCards, domainCards: conceptCards },
  ];

  for (const { name, deck, domainCards } of domainDecks) {
    assert.ok(deck.length >= 40, `${name} should have >= 40 cards`);

    // 1. True or Trap
    const tot = buildTrueOrTrapQuestions(deck, domainCards, 10, {}, undefined, rng);
    assert.equal(tot.length, 10, `${name} True-or-Trap count`);
    assert.ok(tot.some((q) => q.isTrue), `${name} True-or-Trap should include true cards`);
    assert.ok(tot.some((q) => !q.isTrue), `${name} True-or-Trap should include trap cards`);
    for (const q of tot) {
      assert.ok(q.correctTruthFa.trim().length > 0);
      assert.ok(q.explanationFa.trim().length > 0);
      if (q.mode === 'statement') {
        assert.ok((q.statementText ?? '').trim().length > 0);
      } else {
        assert.ok((q.promptText ?? '').trim().length > 0);
        assert.ok((q.claimedText ?? '').trim().length > 0);
      }
    }

    // 2. Match Madness
    const wave = buildMatchMadnessWave(deck, 5, rng);
    assert.equal(wave.leftTiles.length, 5);
    assert.equal(wave.rightTiles.length, 5);
    assert.deepEqual(
      new Set(wave.leftTiles.map((t) => t.pairId)),
      new Set(wave.rightTiles.map((t) => t.pairId))
    );

    // 3. Lightning Blitz
    const blitz = buildBlitzQuestions(deck, domainCards, 8, {}, undefined, rng);
    assert.equal(blitz.length, 8);
    for (const q of blitz) {
      assert.equal(q.options.length, 4);
      assert.equal(q.options.filter((o) => o.isCorrect).length, 1);
    }

    // 4. Cloze Builder
    const cloze = buildClozeQuestions(deck, 6, {}, undefined, rng);
    assert.equal(cloze.length, 6);
    for (const q of cloze) {
      assert.equal(q.options.length, 4);
      assert.equal(q.options.filter((o) => o.isCorrect).length, 1);
    }

    // 5. Spell Forge
    const challenge = buildSpellChallenge(deck[0], rng);
    assert.ok(challenge.targetTokens.length >= 1);
    assert.equal(challenge.scrambledTiles.length, challenge.targetTokens.length);
    assert.equal(checkSpellAnswer(challenge, challenge.targetTokens), true);
    assert.equal(checkSpellAnswer(challenge, 'totally-wrong-answer-xyz'), false);
  }
});

test('mastery progression, XP combo bonuses, run completion, and storage sanitization work end-to-end', () => {
  const sampleId = KONKOOR_ENGLISH_VAULT[0].id;
  let arcade = createEmptyMemoryArcadeProgress();
  const r1 = recordMemoryAnswer(arcade, sampleId, true, 1, 1000);
  arcade = r1.next;
  assert.equal(r1.xpDelta, 10);
  assert.equal(arcade.itemMastery[sampleId].level, 1);

  const r2 = recordMemoryAnswer(arcade, sampleId, true, 4, 2000);
  arcade = r2.next;
  assert.equal(r2.xpDelta, 19);
  assert.equal(memoryAnswerXp(true, 4), r2.xpDelta);
  assert.equal(memoryAnswerXp(true, 100), 30);
  assert.equal(memoryAnswerXp(false, 0), 2);
  assert.equal(arcade.itemMastery[sampleId].level, 2);
  assert.equal(arcade.bestCombo, 4);

  const r3 = recordMemoryAnswer(arcade, sampleId, true, 5, 3000);
  arcade = r3.next;
  assert.equal(arcade.itemMastery[sampleId].level, 3);

  const miss = recordMemoryAnswer(arcade, sampleId, false, 0, 4000);
  arcade = miss.next;
  assert.equal(arcade.itemMastery[sampleId].level, 2);
  assert.equal(arcade.itemMastery[sampleId].wrongCount, 1);

  arcade = toggleCardMasteredManual(arcade, sampleId, 5000);
  assert.equal(arcade.itemMastery[sampleId].level, 3);

  arcade = finalizeGameRun(arcade, 'match_madness', 840, 9, 25);
  arcade = finalizeGameRun(arcade, 'true_or_trap', 960, 10, 25);
  assert.equal(arcade.gamesCompleted, 2);
  assert.equal(arcade.bestScores.match_madness, 840);
  assert.equal(arcade.bestScores.true_or_trap, 960);
  assert.equal(arcade.bestCombo, 10);

  // Storage sanitization preserves valid arcade data (including true_or_trap) and drops corrupt entries
  const sanitized = sanitizeProgress({
    memoryArcade: {
      ...arcade,
      bestScores: { ...arcade.bestScores, fake_game: 9999 },
      itemMastery: {
        ...arcade.itemMastery,
        broken: { level: 99, correctCount: 1, wrongCount: 0, lastPlayedAt: 1 },
      },
    },
  });
  assert.equal(sanitized.memoryArcade?.bestScores.match_madness, 840);
  assert.equal(sanitized.memoryArcade?.bestScores.true_or_trap, 960);
  assert.equal(sanitized.memoryArcade?.itemMastery[sampleId]?.level, 3);
  assert.equal(sanitized.memoryArcade?.itemMastery['broken'], undefined);
});

test('all 6 memory tracks stay strictly separated with domain-specific sub-decks', () => {
  const englishCards = buildEnglishMemoryCards(KONKOOR_ENGLISH_VAULT);
  const mathCards = buildMathMemoryCards(KONKOOR_MATH_VAULT);
  const mentalCards = buildMentalCalcMemoryCards(KONKOOR_MENTAL_CALC_VAULT);
  const formulaCards = buildFormulaMemoryCards(KONKOOR_FORMULAS);
  const shortcutCards = buildShortcutMemoryCards(
    KONKOOR_SHORTCUTS,
    QUICK_APPROXIMATIONS,
    QUICK_UNIT_CONVERSIONS
  );
  const conceptCards = buildConceptMemoryCards(KONKOOR_CIVIL_FACTS, REPEATED_QUESTIONS);

  assert.ok(englishCards.every((c) => c.kind === 'english'));
  assert.ok(mathCards.every((c) => c.kind === 'math'));
  assert.ok(mentalCards.every((c) => c.kind === 'mental'));
  assert.ok(formulaCards.every((c) => c.kind === 'formula'));
  assert.ok(shortcutCards.every((c) => c.kind === 'shortcut'));
  assert.ok(conceptCards.every((c) => c.kind === 'concept'));

  const englishSummaries = computeVaultSummaries(englishCards, {}, undefined, 'english');
  const mathSummaries = computeVaultSummaries(mathCards, {}, undefined, 'math');
  const mentalSummaries = computeVaultSummaries(mentalCards, {}, undefined, 'mental');
  const formulaSummaries = computeVaultSummaries(formulaCards, {}, undefined, 'formulas');
  const shortcutSummaries = computeVaultSummaries(shortcutCards, {}, undefined, 'shortcuts');
  const conceptSummaries = computeVaultSummaries(conceptCards, {}, undefined, 'concepts');

  assert.equal(englishSummaries[0].total, englishCards.length);
  assert.equal(mathSummaries[0].total, mathCards.length);
  assert.equal(mentalSummaries[0].total, mentalCards.length);
  assert.equal(formulaSummaries[0].total, formulaCards.length);
  assert.equal(shortcutSummaries[0].total, shortcutCards.length);
  assert.equal(conceptSummaries[0].total, conceptCards.length);

  assert.equal(mathSummaries.some((s) => s.filter === 'math_laplace' && s.total >= 10), true);
  assert.equal(mentalSummaries.some((s) => s.filter === 'mental_solids' && s.total === 10), true);
  assert.equal(shortcutSummaries.some((s) => s.filter === 'sc_conversion' && s.total >= 20), true);
  assert.equal(conceptSummaries.some((s) => s.filter === 'concept_repeats' && s.total === REPEATED_QUESTIONS.length), true);
  assert.equal(conceptSummaries.some((s) => s.filter === 'concept_geotech' && s.total >= 10), true);
  assert.equal(formulaSummaries.some((s) => s.filter === 'vocab_hard'), false);
  assert.equal(mathSummaries.some((s) => s.filter === 'vocab_hard'), false);
  assert.equal(mentalSummaries.some((s) => s.filter === 'vocab_hard'), false);

  const laplaceCards = filterMemoryCards(mathCards, 'math_laplace', {});
  assert.ok(laplaceCards.length >= 10);
  assert.ok(laplaceCards.every((c) => c.kind === 'math' && c.mathSubDeck === 'math_laplace'));

  const mentalApprox = filterMemoryCards(mentalCards, 'mental_approx', {});
  assert.equal(mentalApprox.length, 10);
  assert.ok(mentalApprox.every((c) => c.kind === 'mental' && c.mentalSubDeck === 'mental_approx'));

  const mathFormulas = filterMemoryCards(formulaCards, 'formula_math', {});
  assert.ok(mathFormulas.length > 0);
  assert.ok(mathFormulas.every((c) => c.kind === 'formula' && c.formulaSubject === 'math'));

  const unitShortcuts = filterMemoryCards(shortcutCards, 'sc_conversion', {});
  assert.ok(unitShortcuts.length >= 20);
  assert.ok(unitShortcuts.every((c) => c.kind === 'shortcut' && c.shortcutSubDeck === 'sc_conversion'));

  const repeatConcepts = filterMemoryCards(conceptCards, 'concept_repeats', {});
  assert.equal(repeatConcepts.length, REPEATED_QUESTIONS.length);
  assert.ok(repeatConcepts.every((c) => c.kind === 'concept' && c.conceptSubDeck === 'concept_repeats'));
});

test('vault search handles Persian digits, Arabic letters and half spaces', () => {
  const [sample] = buildMentalCalcMemoryCards(KONKOOR_MENTAL_CALC_VAULT);
  const cards = [{...sample, frontTitle: 'تکنیک محاسبهٔ ۱۴۰۵'}];
  assert.equal(filterMemoryCards(cards, 'all', {}, {}, 'تكنيك محاسبهٔ 1405').length, 1);
  assert.equal(filterMemoryCards(cards, 'all', {}, {}, 'تکنیک‌محاسبهٔ ١٤٠٥').length, 1);
});

test('three matching waves rotate fresh cards before repeats, even in a small deck', () => {
  const deck = buildEnglishMemoryCards(KONKOOR_ENGLISH_VAULT);
  for (const size of [4, 7, 10, 15, 30]) {
    const waves = buildMatchMadnessRound(deck.slice(0, size), makeSeededRng());
    assert.equal(waves.length, 3);
    const ids = waves.flatMap(w => w.leftTiles.map(t => t.pairId));
    assert.equal(new Set(ids.slice(0, 10)).size, Math.min(size, 10));
    assert.equal(new Set(ids).size, Math.min(size, 15));
    for (const w of waves) {
      assert.equal(w.leftTiles.length, Math.min(5, size));
      assert.ok(w.leftTiles.some((t, i) => t.pairId !== w.rightTiles[i].pairId));
    }
  }
});

test('matching never offers indistinguishable labels in a filtered wave', () => {
  const deck = buildEnglishMemoryCards(KONKOOR_ENGLISH_VAULT).slice(0, 4);
  const pairs = deck.map((card, i) => ({...card, matchRightText: ['یک', 'يك', '۲', '2'][i]}));
  for (const wave of buildMatchMadnessRound(pairs, makeSeededRng())) {
    assert.equal(wave.rightTiles.length, 2);
    assert.deepEqual(new Set(wave.leftTiles.map(t => t.pairId)), new Set(wave.rightTiles.map(t => t.pairId)));
  }
});

test('choice hints hide only distractors and leave at least two playable options', () => {
  for (const size of [2, 3, 4]) {
    const options = Array.from({length: size}, (_, i) => ({isCorrect: i === 1}));
    for (const count of [1, 2]) {
      const hidden = eliminateWrongOptions(options, count, makeSeededRng());
      assert.equal(new Set(hidden).size, Math.min(count, size - 2));
      assert.ok(hidden.every(i => !options[i].isCorrect));
    }
  }
});

test('single verdict reviews can be traps, but identical answers cannot serve as traps', () => {
  const [first, second] = buildEnglishMemoryCards(KONKOOR_ENGLISH_VAULT);
  const review = {...first, matchRightText: 'یکی ۳'};
  const similar = {...second, matchRightText: 'يكي 3'};
  const pick = (other: typeof second) =>
    buildTrueOrTrapQuestions([review], [review, other], 1, {}, undefined, () => 0.9)[0];
  assert.equal(pick(similar).isTrue, true);
  assert.equal(pick({...second, matchLeftText: first.matchLeftText}).isTrue, true);
  assert.equal(pick(second).isTrue, false);
  assert.equal(pick(second).claimedText, second.matchRightText);
});

test('typing, hints and letter tiles share one spelling, including repeated letters', () => {
  const [base] = buildEnglishMemoryCards(KONKOOR_ENGLISH_VAULT);
  const challenge = buildSpellChallenge({...base, spellMode: 'letters', spellTarget: 'steel'});
  const tiles = spellInputTiles(challenge, 'STELE');
  assert.equal(new Set(tiles.map(tile => tile.id)).size, 5);
  const suggested = suggestSpellTile(challenge, tiles);
  assert.equal(checkSpellAnswer(challenge, suggested.map(tile => tile.value)), true);
  assert.equal(new Set(suggested.map(tile => tile.id)).size, 5);
  const typo = spellInputTiles(challenge, 'stxel');
  assert.equal(suggestSpellTile(challenge, typo).map(t => t.value).join(''), 'steel');
  const phrase = buildSpellChallenge({...base, spellMode: 'words', spellTarget: 'how it works'});
  assert.deepEqual(spellInputTiles(phrase, 'how   it ').map(t => t.value), ['how', 'it']);
});
