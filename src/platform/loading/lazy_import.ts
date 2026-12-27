import React from 'react';

const CHUNK_RELOAD_STORAGE_KEY = 'omran_chunk_reload_ts';
const CHUNK_RELOAD_COOLDOWN_MS = 15000;

export function isDynamicImportError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return /Failed to fetch dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk|Outdated Optimize Dep|error loading dynamically imported module|Unable to preload CSS|Failed to fetch|Load failed|\b504\b/i.test(
    msg
  );
}

export function triggerStaleChunkReload(now: number = Date.now()): boolean {
  if (typeof window === 'undefined') return false;
  let lastReload = 0;
  try {
    lastReload = Number(window.sessionStorage.getItem(CHUNK_RELOAD_STORAGE_KEY) || '0');
  } catch {
    lastReload = 0;
  }
  if (!lastReload || now - lastReload > CHUNK_RELOAD_COOLDOWN_MS) {
    try {
      window.sessionStorage.setItem(CHUNK_RELOAD_STORAGE_KEY, String(now));
    } catch {
      // ignore restricted sessionStorage
    }
    window.location.reload();
    return true;
  }
  return false;
}

export async function retryDynamicImport<T>(
  factory: () => Promise<T>,
  retryDelayMs = 300
): Promise<T> {
  try {
    return await factory();
  } catch (firstErr) {
    await new Promise((r) => setTimeout(r, retryDelayMs));
    try {
      return await factory();
    } catch (secondErr) {
      if (isDynamicImportError(secondErr ?? firstErr) && triggerStaleChunkReload()) {
        return new Promise<never>(() => {});
      }
      throw secondErr;
    }
  }
}

export function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return React.lazy(() => retryDynamicImport(factory));
}
