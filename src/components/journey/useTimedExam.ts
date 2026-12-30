import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type ArshadExamYear } from '../../data/arshad/arshad_1264_exams';
import { type Progress } from '../../lib/journey/progress';
import {
  type ExamAction, type ExamScope, type TimedExam,
  gradeFinishedExam, restoreExam, startExam, updateExam,
} from '../../lib/journey/timed_exam';
import { journeyKey, readJourneyDraft } from '../../platform/storage/journey_sync_store';
import { removeSafe, saveValidatedJson } from '../../platform/storage/safe_storage';
import { useOptionalAccountSession } from '../account/AccountSessionContext';

import { emptyMasteryStore } from '../../lib/journey/mastery_engine';
import { addExamMistakes } from '../../lib/journey/exam_mistakes';

type Submission = {
  attemptId: string;
  examId: string;
  score: number;
  total: number;
  attemptedAt: string;
  wrongQuestionIds: string[];
};

// The clock lives above the archive tabs. A backgrounded browser may skip
// every scheduled callback, so always compare with the persisted deadline.
export function useTimedExam(p: Progress | null, commit: (progress: Progress) => void) {
  const account = useOptionalAccountSession();
  const owner = account?.status === 'signed_in' ? account.user?.id : null;
  const key = journeyKey('omran_arshad_timed_v2', owner);
  const outbox = journeyKey('omran_arshad_submissions_v1', owner);
  const read = useCallback(() => restoreExam(readJourneyDraft(key)), [key]);
  const [draft, setDraft] = useState(read);
  const [saveError, setSaveError] = useState(false);
  const [syncError, setSyncError] = useState(false);
  const [syncedId, setSyncedId] = useState<string>();
  const current = useRef(draft);
  const unsaved = useRef(false);

  const save = useCallback((next: TimedExam | null) => {
    current.current = next;
    unsaved.current = !(next ? saveValidatedJson(key, next) : removeSafe(key));
    setSaveError(unsaved.current);
    setDraft(next);
  }, [key]);

  const act = useCallback((action: ExamAction, exam?: ArshadExamYear, scope?: ExamScope, page = 1) => {
    const now = Date.now();
    const local = current.current;
    const stored = unsaved.current ? local : read();
    if (stored?.id !== local?.id) {
      // A different tab has already started a retake or cleared the report.
      current.current = stored;
      setDraft(stored);
      return;
    }
    const saved = stored ?? local;
    const changedScope = exam && (exam.year !== saved?.year || scope !== saved?.scope);
    const previous = saved?.finishedAt && changedScope ? null : saved;
    if (!previous && (!exam || !scope)) return;
    if (previous && changedScope) return;
    const base = previous ?? startExam(exam!, scope!, now, page);
    const next = !previous && action.type === 'toggle' ? base : updateExam(base, action, now);
    if (!previous || next !== previous) save(next);
    else if (local?.finishedAt !== next.finishedAt) {
      current.current = next;
      setDraft(next);
    }
  }, [read, save]);

  const deadline = draft && !draft.pausedAt && !draft.finishedAt ? draft.deadline : null;
  useEffect(() => {
    if (!deadline) return;
    let timer: number;
    const check = () => {
      window.clearTimeout(timer);
      if (Date.now() >= deadline) act({ type: 'tick' });
      else timer = window.setTimeout(check, Math.min(deadline - Date.now(), 1000));
    };
    check();
    window.addEventListener('pageshow', check);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pageshow', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, [act, deadline]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key) return;
      current.current = read();
      setDraft(current.current);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key, read]);

  const graded = useMemo(() => draft && gradeFinishedExam(draft), [draft]);
  const recorded = useRef<string | undefined>(undefined);
  const sending = useRef(false);
  const queue = useCallback((): Submission[] => {
    const raw = readJourneyDraft(outbox);
    return Array.isArray(raw) ? raw : [];
  }, [outbox]);
  const send = useCallback(async () => {
    if (sending.current || !owner || !account?.isOnline) return;
    sending.current = true;
    try {
      for (let item = queue()[0]; item; item = queue()[0]) {
        const res = await account.recordExamAttempt({ ...item, expectedUserId: owner, examKind: 'practice' });
        if (!res.ok) { setSyncError(true); return; }
        setSyncedId(item.attemptId);
        setSyncError(false);
        if (!saveValidatedJson(outbox, queue().filter(e => e.attemptId !== item.attemptId))) {
          setSaveError(true);
          return;
        }
      }
    } finally { sending.current = false; }
  }, [account?.recordExamAttempt, account?.isOnline, owner, outbox, queue]);

  useEffect(() => {
    if (!graded || !p || !graded.report.total) return;
    const { record, report, wrongBankIds } = graded;
    const history = p.study?.history ?? [];
    if (recorded.current === record.id || history.some(h => h.id === record.id)) return;
    recorded.current = record.id;
    if (owner && !queue().some(e => e.attemptId === record.id)) {
      const suffix = record.scopeSubjectId === 'all' ? '' : '-' + record.scopeSubjectId;
      const submission: Submission = {
        attemptId: record.id, attemptedAt: record.completedAt,
        examId: `arshad-1264-${record.year}${suffix}`,
        score: report.normalizedScoreForAccount, total: report.total,
        wrongQuestionIds: [...report.wrongQuestionIds].slice(0, 50),
      };
      if (!saveValidatedJson(outbox, [...queue(), submission])) setSaveError(true);
    }
    const notebook = wrongBankIds.length
      ? addExamMistakes(p.study?.notebook ?? emptyMasteryStore(), record, wrongBankIds)
      : p.study?.notebook;
    commit({ ...p, study: { ...p.study, notebook, history: [record, ...history].slice(0, 60) } });
    void send();
  }, [graded, p, owner, queue, outbox, commit, send]);

  useEffect(() => { void send(); }, [send]);

  return {
    draft, graded, act, saveError, syncError, retry: send,
    synced: !!draft && syncedId === draft.id,
    retake: () => { if (current.current?.finishedAt) save(null); },
  };
}

export type ExamController = ReturnType<typeof useTimedExam>;
