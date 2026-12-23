import { InMemoryAuthRepository, InMemoryRateLimiter } from '../modules/auth/memory_repo.ts';
import type { AuthRepository, RateLimiter } from '../modules/auth/types.ts';
import { InMemoryImportsRepository } from '../modules/imports/memory_repo.ts';
import type { ImportsRepository } from '../modules/imports/types.ts';
import { InMemoryLearningRepository } from '../modules/learning/memory_repo.ts';
import type { LearningRepository } from '../modules/learning/types.ts';
import { InMemoryLibraryRepository } from '../modules/library/memory_repo.ts';
import type { LibraryRepository } from '../modules/library/types.ts';
import type { PrivacyRepository } from '../modules/privacy/types.ts';
import type { ProjectsRepository } from '../modules/projects/types.ts';
import type { SyncRepository } from '../modules/sync/types.ts';

export interface LocalFileBackendStore {
  readonly dataDir: string;
  readonly authRepo: AuthRepository;
  readonly rateLimiter: RateLimiter;
  readonly learningRepo: LearningRepository;
  readonly libraryRepo: LibraryRepository;
  readonly importsRepo: ImportsRepository;
  readonly syncRepo: SyncRepository;
  readonly projectsRepo: ProjectsRepository;
  readonly privacyRepo: PrivacyRepository;
  persistNow: () => void;
}

export function createLocalFileBackendStore(dataDir: string): LocalFileBackendStore {
  const authRepo = new InMemoryAuthRepository();
  const rateLimiter = new InMemoryRateLimiter();
  const libraryRepo = new InMemoryLibraryRepository();
  const learningRepo = new InMemoryLearningRepository({
    libraryCountsProvider: (userId) => {
      let bookmarksCount = 0;
      let notesCount = 0;
      for (const b of libraryRepo.bookmarks.values()) {
        if (b.userId === userId && !b.isDeleted) bookmarksCount += 1;
      }
      for (const n of libraryRepo.notes.values()) {
        if (n.userId === userId && !n.isDeleted) notesCount += 1;
      }
      return { bookmarksCount, notesCount };
    },
  });
  const importsRepo = new InMemoryImportsRepository({ learningRepo, libraryRepo });

  return {
    dataDir,
    authRepo,
    rateLimiter,
    learningRepo,
    libraryRepo,
    importsRepo,
    syncRepo: { kind: 'unavailable' },
    projectsRepo: { kind: 'unavailable' },
    privacyRepo: { kind: 'unavailable' },
    persistNow: () => {
      // Ephemeral in-memory fallback until original local_store.ts is synced from GitHub.
    },
  };
}
