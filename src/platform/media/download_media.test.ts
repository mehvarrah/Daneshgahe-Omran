import test from 'node:test';
import assert from 'node:assert/strict';
import { downloadMediaViaBlob } from './download_media';

function makeStreamResponse(chunks: Uint8Array[], headers: Record<string, string> = {}, status = 200): Response {
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(chunk);
      }
      controller.close();
    },
  });
  return new Response(stream, { status, headers });
}

test('downloadMediaViaBlob streams chunks, reports progress, and triggers Blob download', async () => {
  const progressEvents: Array<number | null> = [];
  let savedFilename = '';
  let savedBlobSize = 0;

  const chunkA = new Uint8Array([1, 2, 3, 4]);
  const chunkB = new Uint8Array([5, 6, 7, 8]);

  const result = await downloadMediaViaBlob(
    ['https://cdn.example.com/episode-01.m4a'],
    'episode-01.m4a',
    {
      onProgress: (p) => progressEvents.push(p),
      fetchImpl: async () =>
        makeStreamResponse([chunkA, chunkB], {
          'content-type': 'audio/mp4',
          'content-length': '8',
        }),
      triggerBrowserDownload: (blob, filename) => {
        savedFilename = filename;
        savedBlobSize = blob.size;
      },
    }
  );

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.resolvedUrl, 'https://cdn.example.com/episode-01.m4a');
    assert.equal(result.bytes, 8);
  }
  assert.equal(savedFilename, 'episode-01.m4a');
  assert.equal(savedBlobSize, 8);
  assert.ok(progressEvents.includes(50));
  assert.ok(progressEvents.includes(100));
});

test('downloadMediaViaBlob falls back across candidate URLs when primary fails', async () => {
  const attempted: string[] = [];
  const result = await downloadMediaViaBlob(
    [
      'https://primary.example.com/ch01.m4a',
      'https://fallback.example.com/ch01.m4a',
    ],
    'ch01.m4a',
    {
      fetchImpl: async (input) => {
        const url = String(input);
        attempted.push(url);
        if (url.includes('primary')) {
          return new Response(null, { status: 404 });
        }
        return makeStreamResponse([new Uint8Array([9, 8, 7])], { 'content-type': 'audio/mp4' });
      },
      triggerBrowserDownload: () => {},
    }
  );

  assert.deepEqual(attempted, [
    'https://primary.example.com/ch01.m4a',
    'https://fallback.example.com/ch01.m4a',
  ]);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.resolvedUrl, 'https://fallback.example.com/ch01.m4a');
    assert.equal(result.bytes, 3);
  }
});

test('downloadMediaViaBlob returns structured fallback error on CORS/network failure without throwing', async () => {
  const result = await downloadMediaViaBlob(
    ['https://blocked-cors.example.com/ep.m4a'],
    'ep.m4a',
    {
      fetchImpl: async () => {
        throw new TypeError('Failed to fetch');
      },
      triggerBrowserDownload: () => {},
    }
  );

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.aborted, false);
    assert.equal(result.fallbackUrl, 'https://blocked-cors.example.com/ep.m4a');
    assert.match(result.reason, /Failed to fetch/);
  }
});

test('downloadMediaViaBlob honors AbortSignal cleanly', async () => {
  const controller = new AbortController();
  controller.abort();

  const result = await downloadMediaViaBlob(
    ['https://cdn.example.com/ep.m4a'],
    'ep.m4a',
    {
      signal: controller.signal,
      fetchImpl: async () => {
        throw new Error('Should not be called after abort');
      },
      triggerBrowserDownload: () => {},
    }
  );

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.aborted, true);
  }
});
