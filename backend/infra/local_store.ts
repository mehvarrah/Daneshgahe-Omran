import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { InMemoryAuthRepository, InMemoryRateLimiter } from '../modules/auth/memory_repo.ts';
import { InMemoryImportsRepository } from '../modules/imports/memory_repo.ts';
import { InMemoryLearningRepository } from '../modules/learning/memory_repo.ts';
import { InMemoryLibraryRepository } from '../modules/library/memory_repo.ts';
import { InMemoryPrivacyRepository } from '../modules/privacy/memory_repo.ts';
import { InMemoryProjectsRepository } from '../modules/projects/memory_repo.ts';
import { InMemorySyncRepository } from '../modules/sync/memory_repo.ts';

const STATE_FILE_NAME = 'omran_state_v1.json';
const FORBIDDEN_JSON_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

interface PersistedEnvelope {
  schemaVersion: 1;
  savedAt: string;
  auth: ReturnType<InMemoryAuthRepository['exportSnapshot']>;
  learning: {
    progress: Array<[string, unknown]>;
    positions: Array<[string, unknown]>;
    flashcardReviews: Array<[string, unknown]>;
    examAttempts: Array<[string, unknown]>;
  };
  library: {
    bookmarks: Array<[string, unknown]>;
    notes: Array<[string, unknown]>;
  };
  imports: {
    batches: Array<[string, unknown]>;
    examAttempts: Array<[string, unknown]>;
    flashcards: Array<[string, unknown]>;
  };
  sync: ReturnType<InMemorySyncRepository['exportSnapshot']>;
  projects: ReturnType<InMemoryProjectsRepository['exportSnapshot']>;
  privacy: {
    tombstones: Array<[string, unknown]>;
  };
}

function serializeTypedValue(value: unknown): unknown {
  if (value instanceof Date) {
    return { __omranType: 'Date', v: value.toISOString() };
  }
  if (Buffer.isBuffer(value)) {
    return { __omranType: 'Buffer', v: value.toString('base64') };
  }
  if (Array.isArray(value)) {
    return value.map(serializeTypedValue);
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (FORBIDDEN_JSON_KEYS.has(k)) continue;
      out[k] = serializeTypedValue(v);
    }
    return out;
  }
  return value;
}

function deserializeTypedValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(deserializeTypedValue);
  }
  if (value !== null && typeof value === 'object') {
    const rec = value as Record<string, unknown>;
    if (rec.__omranType === 'Date' && typeof rec.v === 'string') {
      return new Date(rec.v);
    }
    if (rec.__omranType === 'Buffer' && typeof rec.v === 'string') {
      return Buffer.from(rec.v, 'base64');
    }
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(rec)) {
      if (FORBIDDEN_JSON_KEYS.has(k)) continue;
      out[k] = deserializeTypedValue(v);
    }
    return out;
  }
  return value;
}

export interface LocalFileBackendStore {
  dataDir: string;
  stateFilePath: string;
  authRepo: InMemoryAuthRepository;
  rateLimiter: InMemoryRateLimiter;
  learningRepo: InMemoryLearningRepository;
  libraryRepo: InMemoryLibraryRepository;
  importsRepo: InMemoryImportsRepository;
  syncRepo: InMemorySyncRepository;
  projectsRepo: InMemoryProjectsRepository;
  privacyRepo: InMemoryPrivacyRepository;
  persistNow: () => void;
}

/**
 * Self-contained, Google/Firebase-free persistent local storage for single-instance
 * standalone deployments and zero-cost previews. Uses atomic temp-file renames with
 * strict 0600 file permissions and identical domain contracts to PostgreSQL 16.
 */
export function createLocalFileBackendStore(rawDataDir: string): LocalFileBackendStore {
  const resolvedDir = path.resolve(process.cwd(), rawDataDir);
  const stateFilePath = path.resolve(resolvedDir, STATE_FILE_NAME);
  if (!stateFilePath.startsWith(resolvedDir + path.sep)) {
    throw new Error('Resolved local state file path escapes configured LOCAL_DATA_DIR');
  }

  fs.mkdirSync(resolvedDir, { recursive: true, mode: 0o700 });

  const authRepo = new InMemoryAuthRepository();
  const rateLimiter = new InMemoryRateLimiter();
  const libraryRepo = new InMemoryLibraryRepository();
  const learningRepo = new InMemoryLearningRepository({
    libraryCountsProvider: (uid) => ({
      bookmarksCount: Array.from(libraryRepo.bookmarks.values()).filter(
        (b) => b.userId === uid && !b.isDeleted
      ).length,
      notesCount: Array.from(libraryRepo.notes.values()).filter(
        (n) => n.userId === uid && !n.isDeleted && n.conflictParentId === null
      ).length,
    }),
  });
  const importsRepo = new InMemoryImportsRepository({ learningRepo, libraryRepo });
  const syncRepo = new InMemorySyncRepository({ learningRepo, libraryRepo });
  const projectsRepo = new InMemoryProjectsRepository();
  const privacyRepo = new InMemoryPrivacyRepository({
    authRepo,
    learningRepo,
    libraryRepo,
    projectsRepo,
  });

  // Hydrate existing state from disk if present
  if (fs.existsSync(stateFilePath)) {
    try {
      const raw = fs.readFileSync(stateFilePath, 'utf8');
      const parsed = deserializeTypedValue(JSON.parse(raw)) as Partial<PersistedEnvelope>;
      if (parsed && parsed.schemaVersion === 1) {
        if (parsed.auth) authRepo.importSnapshot(parsed.auth);

        if (parsed.learning) {
          for (const [k, v] of parsed.learning.progress ?? []) {
            learningRepo.progress.set(k, v as never);
          }
          for (const [k, v] of parsed.learning.positions ?? []) {
            learningRepo.positions.set(k, v as never);
          }
          for (const [k, v] of parsed.learning.flashcardReviews ?? []) {
            learningRepo.flashcardReviews.set(k, v as never);
          }
          for (const [k, v] of parsed.learning.examAttempts ?? []) {
            learningRepo.examAttempts.set(k, v as never);
          }
        }

        if (parsed.library) {
          for (const [k, v] of parsed.library.bookmarks ?? []) {
            libraryRepo.bookmarks.set(k, v as never);
          }
          for (const [k, v] of parsed.library.notes ?? []) {
            libraryRepo.notes.set(k, v as never);
          }
        }

        if (parsed.imports) {
          for (const [k, v] of parsed.imports.batches ?? []) {
            importsRepo.batches.set(k, v as never);
          }
          for (const [k, v] of parsed.imports.examAttempts ?? []) {
            importsRepo.examAttempts.set(k, v as never);
          }
          for (const [k, v] of parsed.imports.flashcards ?? []) {
            importsRepo.flashcards.set(k, v as never);
          }
        }

        if (parsed.sync) syncRepo.importSnapshot(parsed.sync);
        if (parsed.projects) projectsRepo.importSnapshot(parsed.projects);
        if (parsed.privacy?.tombstones) {
          for (const [k, v] of parsed.privacy.tombstones) {
            privacyRepo.tombstones.set(k, v as never);
          }
        }
      }
    } catch (err) {
      console.error(
        '[backend/local_store] Could not hydrate persisted state; starting clean:',
        err instanceof Error ? err.message : 'unknown error'
      );
    }
  }

  const persistNow = (): void => {
    const envelope: PersistedEnvelope = {
      schemaVersion: 1,
      savedAt: new Date().toISOString(),
      auth: authRepo.exportSnapshot(),
      learning: {
        progress: Array.from(learningRepo.progress.entries()),
        positions: Array.from(learningRepo.positions.entries()),
        flashcardReviews: Array.from(learningRepo.flashcardReviews.entries()),
        examAttempts: Array.from(learningRepo.examAttempts.entries()),
      },
      library: {
        bookmarks: Array.from(libraryRepo.bookmarks.entries()),
        notes: Array.from(libraryRepo.notes.entries()),
      },
      imports: {
        batches: Array.from(importsRepo.batches.entries()),
        examAttempts: Array.from(importsRepo.examAttempts.entries()),
        flashcards: Array.from(importsRepo.flashcards.entries()),
      },
      sync: syncRepo.exportSnapshot(),
      projects: projectsRepo.exportSnapshot(),
      privacy: {
        tombstones: Array.from(privacyRepo.tombstones.entries()),
      },
    };

    const json = JSON.stringify(serializeTypedValue(envelope));
    const tmpName = `${STATE_FILE_NAME}.${process.pid}.${crypto.randomBytes(6).toString('hex')}.tmp`;
    const tmpPath = path.resolve(resolvedDir, tmpName);
    if (!tmpPath.startsWith(resolvedDir + path.sep)) {
      throw new Error('Temporary state file path escaped LOCAL_DATA_DIR');
    }

    fs.mkdirSync(resolvedDir, { recursive: true, mode: 0o700 });
    fs.writeFileSync(tmpPath, json, { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tmpPath, stateFilePath);
  };

  return {
    dataDir: resolvedDir,
    stateFilePath,
    authRepo,
    rateLimiter,
    learningRepo,
    libraryRepo,
    importsRepo,
    syncRepo,
    projectsRepo,
    privacyRepo,
    persistNow,
  };
}
