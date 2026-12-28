export interface DownloadMediaOptions {
  onProgress?: (percent: number | null) => void;
  signal?: AbortSignal;
  fetchImpl?: typeof fetch;
  triggerBrowserDownload?: (blob: Blob, filename: string) => void;
}

export type DownloadMediaResult =
  | {
      ok: true;
      resolvedUrl: string;
      bytes: number;
    }
  | {
      ok: false;
      aborted: boolean;
      fallbackUrl: string;
      reason: string;
    };

function defaultTriggerBrowserDownload(blob: Blob, filename: string): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
    throw new Error('Browser download APIs unavailable');
  }
  const objectUrl = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = filename;
    anchor.rel = 'noopener noreferrer';
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  } finally {
    setTimeout(() => {
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {
        // Ignore teardown revocation errors
      }
    }, 1500);
  }
}

async function readResponseAsBlob(
  response: Response,
  onProgress?: (percent: number | null) => void
): Promise<Blob> {
  const contentType = response.headers.get('content-type') || 'audio/mp4';
  const lengthHeader = response.headers.get('content-length');
  const totalBytes = lengthHeader ? Number.parseInt(lengthHeader, 10) : NaN;

  if (!response.body || typeof response.body.getReader !== 'function') {
    onProgress?.(null);
    return response.blob();
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let loaded = 0;

  if (!Number.isFinite(totalBytes) || totalBytes <= 0) {
    onProgress?.(null);
  } else {
    onProgress?.(0);
  }

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value && value.byteLength > 0) {
      const copy = new Uint8Array(value.byteLength);
      copy.set(value);
      chunks.push(copy);
      loaded += value.byteLength;
      if (Number.isFinite(totalBytes) && totalBytes > 0) {
        onProgress?.(Math.min(100, Math.round((loaded / totalBytes) * 100)));
      }
    }
  }

  if (Number.isFinite(totalBytes) && totalBytes > 0) {
    onProgress?.(100);
  }

  return new Blob(chunks, { type: contentType });
}

/**
 * Download a potentially cross-origin media file (such as an M4A podcast hosted on a CDN)
 * as a local Blob + ObjectURL so the browser saves the file directly instead of ignoring
 * `<a download>` and navigating away.
 */
export async function downloadMediaViaBlob(
  urls: readonly string[],
  filename: string,
  options: DownloadMediaOptions = {}
): Promise<DownloadMediaResult> {
  const candidates = Array.from(
    new Set(urls.map((u) => (typeof u === 'string' ? u.trim() : '')).filter(Boolean))
  );
  const fallbackUrl = candidates[0] ?? '';

  if (candidates.length === 0) {
    return {
      ok: false,
      aborted: false,
      fallbackUrl: '',
      reason: 'No media URL provided',
    };
  }

  const fetchFn = options.fetchImpl ?? globalThis.fetch;
  const triggerDownload = options.triggerBrowserDownload ?? defaultTriggerBrowserDownload;
  let lastReason = 'Unable to fetch media';

  for (const url of candidates) {
    if (options.signal?.aborted) {
      return {
        ok: false,
        aborted: true,
        fallbackUrl,
        reason: 'Download cancelled',
      };
    }

    try {
      const response = await fetchFn(url, {
        mode: 'cors',
        credentials: 'omit',
        signal: options.signal,
      });

      if (!response.ok) {
        lastReason = `HTTP ${response.status}`;
        continue;
      }

      const blob = await readResponseAsBlob(response, options.onProgress);
      if (blob.size <= 0) {
        lastReason = 'Empty audio payload';
        continue;
      }

      triggerDownload(blob, filename);
      return {
        ok: true,
        resolvedUrl: url,
        bytes: blob.size,
      };
    } catch (error) {
      if (
        options.signal?.aborted ||
        (error instanceof DOMException && error.name === 'AbortError') ||
        (error instanceof Error && error.name === 'AbortError')
      ) {
        return {
          ok: false,
          aborted: true,
          fallbackUrl,
          reason: 'Download cancelled',
        };
      }
      lastReason = error instanceof Error ? error.message : 'Network or CORS error';
    }
  }

  return {
    ok: false,
    aborted: false,
    fallbackUrl,
    reason: lastReason,
  };
}
