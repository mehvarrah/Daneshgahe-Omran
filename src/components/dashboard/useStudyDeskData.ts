import { useEffect, useMemo, useState } from 'react';
import {
  HOME_FACULTIES_LITE, HOME_STUDY_PROGRESS_EVENT, readLastStudiedLessonLite,
  readLessonBookmarksLite, readLessonNotesLite,
} from '../../data/home_catalog_lite';
import { countFacultyLessons } from '../../lib/dashboard/study_desk';
import { buildFacultyProgressRows } from '../../platform/storage/account_api';
import { loadValidatedExamHistory, loadValidatedStringArray } from '../../platform/storage/safe_storage';
import { scanLocalGuestData } from '../../platform/storage/migration_scanner';
import { useAccountSession } from '../account/AccountSessionContext';
import { useOptionalCloudAuth } from '../account/CloudAuthContext';

function readLocalDesk() {
  const scan = scanLocalGuestData();
  const exams = loadValidatedExamHistory('mecmovies_exam_history_v1')
    .filter(entry => Number.isFinite(new Date(entry.id).getTime()) && entry.total > 0)
    .map(entry => ({
      id: String(entry.id), examId: entry.scope, examKind: 'mecmovies_exam',
      score: entry.correct, total: entry.total, attemptedAt: new Date(entry.id).toISOString(),
    }));
  return {
    scan, exams, last: readLastStudiedLessonLite(),
    completed: loadValidatedStringArray('daneshkade_completed_lessons_v1'),
    bookmarks: Array.from(new Set(readLessonBookmarksLite().filter(id => id.trim()))),
    notes: readLessonNotesLite(),
  };
}

export type LocalDesk = ReturnType<typeof readLocalDesk>;

export function useStudyDeskData() {
  const { status, summary, pendingCount, serverCompletedSet, libraryItems, todayReview, examAttempts } = useAccountSession();
  const cloud = useOptionalCloudAuth();
  const signedIn = status === 'signed_in' && !!summary;
  const [local, setLocal] = useState(readLocalDesk);

  // Cloud hydration can finish after the dashboard mounts. Batch the related
  // notifications so a single restore only scans browser storage once.
  useEffect(() => {
    let frame = 0;
    const refresh = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setLocal(readLocalDesk()));
    };
    const events = ['storage', 'pageshow', HOME_STUDY_PROGRESS_EVENT, 'omran:cloud-state-restored',
      'omran:home-study-progress-updated', 'fac04-study-updated', 'fac03-study-updated'];
    events.forEach(event => window.addEventListener(event, refresh));
    refresh();
    return () => {
      cancelAnimationFrame(frame);
      events.forEach(event => window.removeEventListener(event, refresh));
    };
  }, [status]);

  const rows = useMemo(() => {
    const byFaculty = signedIn && pendingCount === 0
      ? summary.completedByFaculty
      : countFacultyLessons(signedIn ? serverCompletedSet : local.completed);
    return buildFacultyProgressRows(HOME_FACULTIES_LITE, byFaculty);
  }, [signedIn, summary, pendingCount, serverCompletedSet, local]);
  const accountCounts = signedIn && pendingCount === 0 ? summary.counts : null;
  const last = signedIn ? summary.resume : local.last;
  const recentStudyDates = useMemo(() => signedIn
    ? summary.recentPositions.map(p => p.lastStudiedAt)
    : Object.values(local.scan.payload.readerProgress).flatMap(p => p.updatedAt ? [p.updatedAt] : []),
  [signedIn, summary, local]);

  return {
    local, rows, recentStudyDates,
    activeFaculty: (signedIn ? summary.profile.activeFacultyId : cloud?.user?.activeFacultyId) ?? last?.facultyId,
    completed: accountCounts?.completedTotal ?? (signedIn ? serverCompletedSet.size : local.completed.length),
    bookmarks: accountCounts?.bookmarksCount ?? (signedIn
      ? libraryItems.filter(i => i.itemType === 'bookmark').length : local.bookmarks.length),
    notes: accountCounts?.notesCount ?? (signedIn
      ? libraryItems.filter(i => i.itemType === 'note').length : Object.keys(local.notes).length),
    due: signedIn ? todayReview?.counts.totalDue ??
      (summary.counts.dueFlashcardsCount ?? 0) + (summary.counts.wrongAnswersCount ?? 0) : 0,
    exams: signedIn ? examAttempts?.items ?? [] : local.exams,
    attempts: signedIn ? examAttempts?.counts.total ??
      (summary.counts.liveExamsCount ?? 0) + (summary.counts.importedExamsCount ?? 0) : local.exams.length,
  };
}

export type StudyDeskData = ReturnType<typeof useStudyDeskData>;
