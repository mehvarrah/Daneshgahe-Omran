import fs from 'node:fs';
import path from 'node:path';
import { InMemoryAdminRepository } from '../modules/admin/memory_repo.ts';
import type { AdminRepository } from '../modules/admin/types.ts';
import { InMemoryAuthRepository, InMemoryRateLimiter } from '../modules/auth/memory_repo.ts';
import type { AuthRepository, RateLimiter } from '../modules/auth/types.ts';
import { InMemoryImportsRepository } from '../modules/imports/memory_repo.ts';
import type { ImportsRepository } from '../modules/imports/types.ts';
import { InMemoryJourneyRepository } from '../modules/journey/memory_repo.ts';
import type { JourneyRepository } from '../modules/journey/types.ts';
import { InMemoryLearningRepository } from '../modules/learning/memory_repo.ts';
import type { LearningRepository } from '../modules/learning/types.ts';
import { InMemoryLibraryRepository } from '../modules/library/memory_repo.ts';
import type { LibraryRepository } from '../modules/library/types.ts';
import { InMemoryNotificationsRepository } from '../modules/notifications/memory_repo.ts';
import type { NotificationsRepository } from '../modules/notifications/types.ts';
import { InMemoryPrivacyRepository } from '../modules/privacy/memory_repo.ts';
import type { PrivacyRepository } from '../modules/privacy/types.ts';
import { InMemoryProjectsRepository } from '../modules/projects/memory_repo.ts';
import type { ProjectsRepository } from '../modules/projects/types.ts';
import { InMemorySyncRepository } from '../modules/sync/memory_repo.ts';
import type { SyncRepository } from '../modules/sync/types.ts';

export interface LocalFileBackendStore {
  readonly dataDir: string;
  readonly authRepo: AuthRepository;
  readonly rateLimiter: RateLimiter;
  readonly learningRepo: LearningRepository;
  readonly journeyRepo: JourneyRepository;
  readonly libraryRepo: LibraryRepository;
  readonly importsRepo: ImportsRepository;
  readonly syncRepo: SyncRepository;
  readonly projectsRepo: ProjectsRepository;
  readonly privacyRepo: PrivacyRepository;
  readonly adminRepo: AdminRepository;
  readonly notificationsRepo: NotificationsRepository;
  persistNow: () => void;
}

export const LOCAL_STATE_FILENAME = 'omran_state_v1.json';
const LEGACY_JOURNEY_FILENAME = 'journey_store_v1.json';

/**
 * Self-contained local_file storage: every repository (accounts, sessions,
 * tokens, learning, library, imports, journey, sync, projects, privacy
 * tombstones) is snapshotted to one JSON state file with 0600 permissions
 * after each mutation, so a restart loses nothing. The file contains
 * password hashes and session token hashes — treat the data directory as
 * a secret. A corrupt state file fails loudly instead of silently
 * starting empty (which would lose accounts and free their emails).
 */
export function createLocalFileBackendStore(dataDir: string): LocalFileBackendStore {
  const resolvedDir = path.resolve(dataDir);
  const stateFilePath = path.resolve(resolvedDir, LOCAL_STATE_FILENAME);
  const legacyJourneyPath = path.resolve(resolvedDir, LEGACY_JOURNEY_FILENAME);
  for (const candidate of [stateFilePath, legacyJourneyPath]) {
    if (!candidate.startsWith(resolvedDir + path.sep)) {
      throw new Error('Invalid local store dataDir boundary');
    }
  }

  const authRepo = new InMemoryAuthRepository();
  const rateLimiter = new InMemoryRateLimiter();
  const libraryRepo = new InMemoryLibraryRepository();
  const learningRepo = new InMemoryLearningRepository({
    libraryCountsProvider: (userId) => libraryRepo.getActiveCounts(userId),
  });
  const importsRepo = new InMemoryImportsRepository({ learningRepo, libraryRepo });
  const journeyRepo = new InMemoryJourneyRepository();
  const syncRepo = new InMemorySyncRepository({ learningRepo, libraryRepo });
  const projectsRepo = new InMemoryProjectsRepository();
  const notificationsRepo = new InMemoryNotificationsRepository({ authRepo });
  const privacyRepo = new InMemoryPrivacyRepository({
    authRepo,
    learningRepo,
    libraryRepo,
    projectsRepo,
    importsRepo,
    journeyRepo,
    syncRepo,
    notificationsRepo,
  });
  const adminRepo = new InMemoryAdminRepository({
    authRepo,
    learningRepo,
    journeyRepo,
    libraryRepo,
    projectsRepo,
  });

  const loadState = (): void => {
    if (fs.existsSync(stateFilePath)) {
      const raw = fs.readFileSync(stateFilePath, 'utf8');
      if (!raw.trim()) return;
      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(raw) as Record<string, unknown>;
      } catch {
        throw new Error(
          `Local state file ${stateFilePath} is corrupt (invalid JSON). ` +
            'Refusing to start with empty accounts; restore the file from backup or move it aside deliberately.'
        );
      }
      if (parsed.version !== 1) {
        throw new Error(
          `Local state file ${stateFilePath} has unsupported version ${String(parsed.version)}.`
        );
      }
      authRepo.importSnapshot((parsed.auth ?? {}) as Parameters<typeof authRepo.importSnapshot>[0]);
      learningRepo.importSnapshot(
        parsed.learning as Parameters<typeof learningRepo.importSnapshot>[0]
      );
      libraryRepo.importSnapshot(
        parsed.library as Parameters<typeof libraryRepo.importSnapshot>[0]
      );
      importsRepo.importSnapshot(
        parsed.imports as Parameters<typeof importsRepo.importSnapshot>[0]
      );
      syncRepo.importSnapshot(parsed.sync as Parameters<typeof syncRepo.importSnapshot>[0]);
      projectsRepo.importSnapshot(
        parsed.projects as Parameters<typeof projectsRepo.importSnapshot>[0]
      );
      privacyRepo.importSnapshot(
        parsed.privacyTombstones as Parameters<typeof privacyRepo.importSnapshot>[0]
      );
      journeyRepo.hydrateSnapshot(parsed.journey);
      notificationsRepo.importSnapshot(
        parsed.notifications as Parameters<typeof notificationsRepo.importSnapshot>[0]
      );
      return;
    }

    // Legacy migration: older builds persisted only the journey snapshot.
    if (fs.existsSync(legacyJourneyPath)) {
      try {
        const raw = fs.readFileSync(legacyJourneyPath, 'utf8');
        if (raw.trim()) journeyRepo.hydrateSnapshot(JSON.parse(raw));
      } catch {
        // Legacy journey-only file is best-effort; accounts never lived there.
      }
    }
  };

  loadState();

  let tempWriteSeq = 0;

  const persistNow = (): void => {
    fs.mkdirSync(resolvedDir, { recursive: true, mode: 0o700 });
    const state = {
      version: 1,
      savedAt: new Date().toISOString(),
      auth: authRepo.exportSnapshot(),
      learning: learningRepo.exportSnapshot(),
      library: libraryRepo.exportSnapshot(),
      imports: importsRepo.exportSnapshot(),
      sync: syncRepo.exportSnapshot(),
      projects: projectsRepo.exportSnapshot(),
      privacyTombstones: privacyRepo.exportSnapshot(),
      journey: journeyRepo.exportSnapshot(),
      notifications: notificationsRepo.exportSnapshot(),
    };
    const tmpPath = path.resolve(
      resolvedDir,
      `${LOCAL_STATE_FILENAME}.${process.pid}.${Date.now()}.${++tempWriteSeq}.tmp`
    );
    if (!tmpPath.startsWith(resolvedDir + path.sep)) {
      throw new Error('Invalid local store temp path boundary');
    }
    try {
      fs.writeFileSync(tmpPath, JSON.stringify(state), { encoding: 'utf8', mode: 0o600 });
      fs.renameSync(tmpPath, stateFilePath);
      fs.chmodSync(stateFilePath, 0o600);
    } catch (err) {
      try {
        fs.rmSync(tmpPath, { force: true });
      } catch {
        // Best-effort cleanup of partial temp file
      }
      throw err;
    }
  };

  return {
    dataDir: resolvedDir,
    authRepo,
    rateLimiter,
    learningRepo,
    journeyRepo,
    libraryRepo,
    importsRepo,
    syncRepo,
    projectsRepo,
    privacyRepo,
    adminRepo,
    notificationsRepo,
    persistNow,
  };
}
