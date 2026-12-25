import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AUDIO_DECKS,
  AUDIO_FLASH_ITEMS,
  buildAudioFlashQueue,
  computeAudioDeckStats,
  createDefaultAudioFlashState,
  defaultAudioDeckForGoal,
  shuffleAudioItems,
  toggleAudioMastered,
  validateAudioFlashState,
} from './audio_flash_queue';

test('audio flash catalog has unique IDs and non-empty spoken/meaning text across all decks', () => {
  assert.ok(AUDIO_FLASH_ITEMS.length > 180, `expected >180 items, got ${AUDIO_FLASH_ITEMS.length}`);
  const ids = new Set<string>();
  for (const item of AUDIO_FLASH_ITEMS) {
    assert.ok(!ids.has(item.id), `duplicate item id: ${item.id}`);
    ids.add(item.id);
    assert.ok(item.termEn.trim().length > 0, `empty termEn for ${item.id}`);
    assert.ok(item.speechTextEn.trim().length > 0, `empty speechTextEn for ${item.id}`);
    assert.ok(item.meaningFa.trim().length > 0, `empty meaningFa for ${item.id}`);
  }

  for (const deck of AUDIO_DECKS) {
    const queue = buildAudioFlashQueue(createDefaultAudioFlashState(), { deck: deck.id });
    assert.ok(queue.length > 0, `deck ${deck.id} should not be empty`);
  }
});

test('defaultAudioDeckForGoal tailors the opening deck for exam vs general civil tracks', () => {
  assert.equal(defaultAudioDeckForGoal('exam'), 'all');
  assert.equal(defaultAudioDeckForGoal('engineer'), 'civil_glossary');
  assert.equal(defaultAudioDeckForGoal('graduate'), 'civil_glossary');
});

test('toggleAudioMastered updates stats and unmasteredOnly queue filtering immutably', () => {
  const base = createDefaultAudioFlashState('civil_glossary');
  const glossary = buildAudioFlashQueue(base, { deck: 'civil_glossary' });
  assert.equal(glossary.length, 70);

  const firstId = glossary[0].id;
  const secondId = glossary[1].id;
  const s1 = toggleAudioMastered(base, firstId);
  const s2 = toggleAudioMastered(s1, secondId);

  assert.equal(base.masteredIds.length, 0);
  assert.deepEqual(s2.masteredIds, [firstId, secondId]);

  const stats = computeAudioDeckStats(s2, 'civil_glossary');
  assert.deepEqual(stats, { total: 70, mastered: 2, remaining: 68 });

  const filtered = buildAudioFlashQueue(s2, {
    deck: 'civil_glossary',
    unmasteredOnly: true,
  });
  assert.equal(filtered.length, 68);
  assert.ok(!filtered.some((item) => item.id === firstId || item.id === secondId));

  const s3 = toggleAudioMastered(s2, firstId);
  assert.deepEqual(s3.masteredIds, [secondId]);
});

test('shuffleAudioItems is deterministic and preserves all items', () => {
  const base = createDefaultAudioFlashState('msc_grammar');
  const grammar = buildAudioFlashQueue(base, { deck: 'msc_grammar' });
  const a = shuffleAudioItems(grammar, 7);
  const b = shuffleAudioItems(grammar, 7);
  assert.deepEqual(
    a.map((x) => x.id),
    b.map((x) => x.id)
  );
  assert.equal(a.length, grammar.length);
  assert.deepEqual(
    new Set(a.map((x) => x.id)),
    new Set(grammar.map((x) => x.id))
  );
});

test('validateAudioFlashState enforces schema and deduplicates IDs safely', () => {
  const valid = validateAudioFlashState({
    version: 1,
    masteredIds: ['cg_term_str_axial_stress', 'cg_term_str_axial_stress', 'mv_msc_v_aspiration'],
    accent: 'en-GB',
    rate: 0.85,
    pauseSec: 6,
    includeExample: false,
    revealMode: 'delayed',
    lastDeck: 'msc_vocab',
  });
  assert.deepEqual(valid.masteredIds, ['cg_term_str_axial_stress', 'mv_msc_v_aspiration']);
  assert.equal(valid.accent, 'en-GB');
  assert.equal(valid.rate, 0.85);
  assert.equal(valid.pauseSec, 6);
  assert.equal(valid.includeExample, false);
  assert.equal(valid.revealMode, 'delayed');
  assert.equal(valid.lastDeck, 'msc_vocab');

  const roundTrip = validateAudioFlashState(JSON.parse(JSON.stringify(valid)));
  assert.deepEqual(roundTrip, valid);

  const fallback = validateAudioFlashState({ version: 99, bad: true }, 'msc_idioms');
  assert.deepEqual(fallback, createDefaultAudioFlashState('msc_idioms'));
});
