import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PODCAST_CATALOG,
  PODCAST_CHOPRA_SERIES_COUNT,
  PODCAST_FACULTIES,
  PODCAST_FACULTIES_SERIES_COUNT,
  PODCAST_TOTAL_COUNT,
  PODCAST_TOTAL_DURATION_SEC,
  filterPodcastCatalog,
  formatTotalListeningDuration,
  getAdjacentPodcasts,
  getPodcastById,
  normalizePodcastLibraryState,
} from './podcast_catalog';

test('podcast catalog aggregates all 49 unique episodes with valid CDN and fallback URLs', () => {
  assert.equal(PODCAST_FACULTIES_SERIES_COUNT, 77);
  assert.equal(PODCAST_CHOPRA_SERIES_COUNT, 23);
  assert.equal(PODCAST_TOTAL_COUNT, 100);
  assert.equal(PODCAST_FACULTIES.length, 14);

  const ids = new Set<string>();
  const facultyCoverage = new Set<string>();
  for (const item of PODCAST_CATALOG) {
    assert.ok(!ids.has(item.id), `duplicate podcast id: ${item.id}`);
    ids.add(item.id);
    facultyCoverage.add(item.facultyId);
    assert.ok(item.episode.audioUrl.includes('cdn.jsdelivr.net'), item.episode.audioUrl);
    assert.ok(item.episode.fallbackAudioUrl?.includes('raw.githubusercontent.com'), item.episode.fallbackAudioUrl);
    assert.ok(item.durationSec > 0, `invalid duration for ${item.id}`);
    assert.ok(item.lessonId.length > 0, `missing lessonId for ${item.id}`);
  }
  assert.equal(facultyCoverage.size, 14, 'every faculty must be represented in the podcast hub');
  assert.ok(PODCAST_TOTAL_DURATION_SEC > 12 * 3600);
});

test('podcast filtering supports series tabs, faculty scoping, saved/listened sets, and bilingual search', () => {
  const saved = new Set(['fac01-statics-intro-ep01', 'chopra-ch01']);
  const listened = new Set(['chopra-ch01']);

  assert.equal(
    filterPodcastCatalog(PODCAST_CATALOG, { query: '', tab: 'faculties', facultyId: 'all', savedIds: saved, listenedIds: listened }).length,
    77
  );
  assert.equal(
    filterPodcastCatalog(PODCAST_CATALOG, { query: '', tab: 'chopra', facultyId: 'all', savedIds: saved, listenedIds: listened }).length,
    23
  );
  assert.equal(
    filterPodcastCatalog(PODCAST_CATALOG, { query: '', tab: 'saved', facultyId: 'all', savedIds: saved, listenedIds: listened }).length,
    2
  );
  assert.equal(
    filterPodcastCatalog(PODCAST_CATALOG, { query: '', tab: 'listened', facultyId: 'all', savedIds: saved, listenedIds: listened }).length,
    1
  );
  assert.equal(
    filterPodcastCatalog(PODCAST_CATALOG, { query: '', tab: 'all', facultyId: 'fac03', savedIds: saved, listenedIds: listened }).length,
    8
  );
  const lidarHits = filterPodcastCatalog(PODCAST_CATALOG, {
    query: 'lidar',
    tab: 'all',
    facultyId: 'all',
    savedIds: saved,
    listenedIds: listened,
  });
  assert.equal(lidarHits.length, 1);
  assert.equal(lidarHits[0].id, 'fac09-surveying-lidar-ep02');

  const persianHits = filterPodcastCatalog(PODCAST_CATALOG, {
    query: 'دالامبر',
    tab: 'chopra',
    facultyId: 'all',
    savedIds: saved,
    listenedIds: listened,
  });
  assert.ok(persianHits.length >= 1);
});

test('podcast duration formatting, adjacency navigation, and state normalization are safe', () => {
  assert.equal(formatTotalListeningDuration(0, false), '0 min');
  assert.equal(formatTotalListeningDuration(3600, false), '1h');
  assert.equal(formatTotalListeningDuration(5400, false), '1h 30m');
  assert.ok(formatTotalListeningDuration(5400, true).includes('ساعت'));

  const adjFirst = getAdjacentPodcasts(PODCAST_CATALOG, PODCAST_CATALOG[0].id);
  assert.equal(adjFirst.prev, null);
  assert.equal(adjFirst.next?.id, PODCAST_CATALOG[1].id);

  assert.equal(getPodcastById('nonexistent'), null);
  assert.deepEqual(
    normalizePodcastLibraryState({
      lastEpisodeId: 'invalid-id',
      listenedIds: ['chopra-ch01', 'chopra-ch01', 'bad', 42],
      savedIds: ['fac01-statics-intro-ep01', 'nope'],
    }),
    {
      lastEpisodeId: null,
      listenedIds: ['chopra-ch01'],
      savedIds: ['fac01-statics-intro-ep01'],
    }
  );
});
