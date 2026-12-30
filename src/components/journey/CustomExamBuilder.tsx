import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Filter,
  Gamepad2,
  Map as MapIcon,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  ARSHAD_1264_EXAMS,
  ARSHAD_1264_SUBJECTS,
  ARSHAD_1264_SUBJECT_MAP,
  getArshadExamByYear,
  type ArshadChoice,
  type ArshadExamYear,
  type ArshadSubjectId,
} from '../../data/arshad/arshad_1264_exams';
import { ARSHAD_1264_QUESTIONS } from '../../data/arshad/arshad_1264_questions';
import type { ArshadExtractedQuestion } from '../../data/arshad/arshad_1264_q_types';
import {
  filterArshadBank,
  findSimilarQuestions,
  getTopRecurringTopics,
  gradeCustomExam,
  pickCustomExamSet,
  type CustomExamReport,
  type KeyAlignmentFilter,
} from '../../lib/journey/custom_exam';
import {
  clearCustomExamDraft,
  readCustomExamDraft,
  resolveDraftQuestions,
  sanitizeSelectionsForDraft,
  saveCustomExamDraft,
} from '../../lib/journey/custom_exam_draft';
import {
  readCustomExamReport,
  saveCustomExamReport,
  type SavedCustomExamReport,
} from '../../lib/journey/custom_exam_report';
import { RichMathText } from '../lesson/TextbookMath';
import { ArshadPdfCrop } from './ArshadPdfCrop';
import { useJourneyOwner } from './useJourneyOwner';
import { canonicalLessonId } from '../../lib/journey/missions';
import { getArshadSolutionPresentation } from '../../lib/journey/arshad_1264_engine';
import {
  mapArshadSubjectToReverse,
  type ReverseDeepLink,
} from '../../lib/journey/journey_links';
import './custom_exam.css';

export interface CustomExamCompletionPayload {
  questions: ArshadExtractedQuestion[];
  selections: Record<string, ArshadChoice | undefined>;
  report: CustomExamReport;
  elapsedSeconds: number;
}

interface CustomExamBuilderProps {
  langMode: LangMode;
  initialSubject?: ArshadSubjectId | null;
  onClearInitialSubject?: () => void;
  onOpenArchive?: () => void;
  onOpenMistakes?: () => void;
  onOpenSubjectRoadmap?: (subjectId: ArshadSubjectId) => void;
  onOpenReverse?: (target: ReverseDeepLink) => void;
  onComplete?: (payload: CustomExamCompletionPayload) => void;
}

const COUNT_CHOICES = [5, 10, 15, 20, 30] as const;
const YEARS = ARSHAD_1264_EXAMS.map((e) => e.year);

export const CustomExamBuilder: React.FC<CustomExamBuilderProps> = ({
  langMode,
  initialSubject,
  onClearInitialSubject,
  onOpenArchive,
  onOpenMistakes,
  onOpenSubjectRoadmap,
  onOpenReverse,
  onComplete,
}) => {
  const owner = useJourneyOwner();
  const isEn = langMode === 'en';
  const fa = !isEn;
  const t = (faText: string, enText: string) => (isEn ? enText : faText);
  const n = (v: number) => v.toLocaleString(isEn ? 'en-US' : 'fa-IR');

  const restoredDraft = useMemo(() => {
    const draft = readCustomExamDraft(owner);
    if (!draft) return null;
    const qs = resolveDraftQuestions(draft, ARSHAD_1264_QUESTIONS);
    if (qs.length === 0) return null;
    return { draft, questions: qs };
  }, [owner]);

  const [selectedYears, setSelectedYears] = useState<ArshadExamYear['year'][]>([]);
  const [selectedSubjects, setSelectedSubjects] = useState<ArshadSubjectId[]>(() =>
    !restoredDraft && initialSubject ? [initialSubject] : []
  );
  const [pendingInitialSubject, setPendingInitialSubject] = useState<ArshadSubjectId | null>(() =>
    restoredDraft && initialSubject ? initialSubject : null
  );
  const [keyStatus, setKeyStatus] = useState<KeyAlignmentFilter>('all');
  const [lessonId, setLessonId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [desiredCount, setDesiredCount] = useState<number>(10);
  const [negativeMarking, setNegativeMarking] = useState<boolean>(
    () => restoredDraft?.draft.negativeMarking ?? true
  );
  const [previewPage, setPreviewPage] = useState<number>(1);

  // Active exam state (locked once submitted or timer reaches 0)
  const [mode, setMode] = useState<'browse' | 'exam' | 'report'>(() =>
    restoredDraft ? 'exam' : 'browse'
  );
  const [examQuestions, setExamQuestions] = useState<ArshadExtractedQuestion[]>(
    () => restoredDraft?.questions ?? []
  );
  const [examIdx, setExamIdx] = useState(() =>
    restoredDraft ? Math.min(restoredDraft.draft.examIdx, restoredDraft.questions.length - 1) : 0
  );
  const [selections, setSelections] = useState<Record<string, ArshadChoice | undefined>>(
    () => restoredDraft?.draft.selections ?? {}
  );
  const [perQMs, setPerQMs] = useState<Record<string, number>>(
    () => restoredDraft?.draft.perQMs ?? {}
  );
  const [deadlineMs, setDeadlineMs] = useState<number | null>(
    () => restoredDraft?.draft.deadlineMs ?? null
  );
  const [remainingSec, setRemainingSec] = useState<number>(() =>
    restoredDraft
      ? Math.max(0, Math.ceil((restoredDraft.draft.deadlineMs - Date.now()) / 1000))
      : 0
  );
  const [report, setReport] = useState<CustomExamReport | null>(null);
  const [savedReport, setSavedReport] = useState<SavedCustomExamReport | null>(() =>
    readCustomExamReport(owner)
  );
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'blank'>('all');
  const [similarTarget, setSimilarTarget] = useState<ArshadExtractedQuestion | null>(null);

  const submitConfirmRef = useRef<HTMLDialogElement>(null);
  const abandonConfirmRef = useRef<HTMLDialogElement>(null);
  const qStartRef = useRef<number>(Date.now());
  const examStartRef = useRef<number>(restoredDraft?.draft.startedAtMs ?? Date.now());
  const finishedRef = useRef<boolean>(false);
  const examQuestionsRef = useRef<ArshadExtractedQuestion[]>(examQuestions);
  const selectionsRef = useRef<Record<string, ArshadChoice | undefined>>(selections);
  const perQMsRef = useRef<Record<string, number>>(perQMs);
  const examIdxRef = useRef<number>(examIdx);
  const negativeMarkingRef = useRef<boolean>(negativeMarking);
  const onCompleteRef = useRef(onComplete);
  const ownerRef = useRef(owner);

  examQuestionsRef.current = examQuestions;
  selectionsRef.current = selections;
  perQMsRef.current = perQMs;
  examIdxRef.current = examIdx;
  negativeMarkingRef.current = negativeMarking;
  onCompleteRef.current = onComplete;
  ownerRef.current = owner;

  useEffect(() => {
    if (!initialSubject) return;
    const existingDraft = readCustomExamDraft(owner);
    const hasActiveDraft =
      (existingDraft && resolveDraftQuestions(existingDraft, ARSHAD_1264_QUESTIONS).length > 0) ||
      (mode === 'exam' && examQuestionsRef.current.length > 0);
    if (hasActiveDraft) {
      setPendingInitialSubject(initialSubject);
      return;
    }
    setSelectedSubjects([initialSubject]);
    setLessonId(null);
    setPreviewPage(1);
    setMode('browse');
    onClearInitialSubject?.();
  }, [initialSubject, mode, onClearInitialSubject, owner]);

  const confirmReplaceDraftWithSubject = () => {
    if (!pendingInitialSubject) return;
    const nextSubject = pendingInitialSubject;
    clearCustomExamDraft(owner);
    setPendingInitialSubject(null);
    setExamQuestions([]);
    setSelections({});
    setPerQMs({});
    setDeadlineMs(null);
    setSelectedSubjects([nextSubject]);
    setLessonId(null);
    setPreviewPage(1);
    setMode('browse');
    onClearInitialSubject?.();
  };

  const keepCurrentDraftExam = () => {
    setPendingInitialSubject(null);
    onClearInitialSubject?.();
  };

  // Persist active exam draft so refresh/backgrounding preserves timer & selections
  useEffect(() => {
    if (mode !== 'exam' || deadlineMs === null || examQuestions.length === 0) return;
    saveCustomExamDraft(
      {
        questionIds: examQuestions.map((q) => q.id),
        selections: sanitizeSelectionsForDraft(selections),
        perQMs,
        examIdx: Math.min(examIdx, examQuestions.length - 1),
        startedAtMs: examStartRef.current,
        deadlineMs,
        negativeMarking,
      },
      owner
    );
  }, [mode, deadlineMs, examQuestions, selections, perQMs, examIdx, negativeMarking, owner]);

  const filtered = useMemo(
    () =>
      filterArshadBank(ARSHAD_1264_QUESTIONS, {
        years: selectedYears,
        subjects: selectedSubjects,
        keyStatus,
        lessonId,
        query,
      }),
    [selectedYears, selectedSubjects, keyStatus, lessonId, query]
  );

  const recurringTopics = useMemo(
    () => getTopRecurringTopics(ARSHAD_1264_QUESTIONS, 8),
    []
  );

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(previewPage, totalPages);
  const previewItems = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const flushElapsed = (qid: string, current: Record<string, number>) => {
    const delta = Math.max(0, Date.now() - qStartRef.current);
    qStartRef.current = Date.now();
    return { ...current, [qid]: (current[qid] ?? 0) + delta };
  };

  const closeConfirmDialogs = () => {
    if (submitConfirmRef.current?.open) submitConfirmRef.current.close();
    if (abandonConfirmRef.current?.open) abandonConfirmRef.current.close();
  };

  const isExamLocked = () =>
    finishedRef.current || (deadlineMs !== null && Date.now() >= deadlineMs);

  const finalizeExam = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    closeConfirmDialogs();
    clearCustomExamDraft(ownerRef.current);
    const questionsArg = examQuestionsRef.current;
    const selArg = selectionsRef.current;
    const msArg = perQMsRef.current;
    const activeIdx = examIdxRef.current;
    const activeQ = questionsArg[activeIdx];
    const finalMs = activeQ ? flushElapsed(activeQ.id, msArg) : msArg;
    const gradedReport = gradeCustomExam(questionsArg, selArg, finalMs, negativeMarkingRef.current);
    saveCustomExamReport(
      {
        questionIds: questionsArg.map((q) => q.id),
        selections: selArg,
        perQMs: finalMs,
        negativeMarking: negativeMarkingRef.current,
      },
      ownerRef.current
    );
    setSavedReport(readCustomExamReport(ownerRef.current));
    const elapsedSeconds = Math.max(1, Math.round((Date.now() - examStartRef.current) / 1000));
    setPerQMs(finalMs);
    setReport(gradedReport);
    setDeadlineMs(null);
    setReviewFilter('all');
    setSimilarTarget(null);
    setMode('report');
    onCompleteRef.current?.({
      questions: questionsArg,
      selections: selArg,
      report: gradedReport,
      elapsedSeconds,
    });
  };

  const openSavedReport = () => {
    if (!savedReport) return;
    const byId = new Map(ARSHAD_1264_QUESTIONS.map((q) => [q.id, q] as const));
    const questions = savedReport.questionIds
      .map((id) => byId.get(id))
      .filter((q): q is ArshadExtractedQuestion => Boolean(q));
    if (questions.length === 0) return;
    finishedRef.current = true;
    setExamQuestions(questions);
    setSelections(savedReport.selections);
    setPerQMs(savedReport.perQMs);
    setNegativeMarking(savedReport.negativeMarking);
    setReport(
      gradeCustomExam(questions, savedReport.selections, savedReport.perQMs, savedReport.negativeMarking)
    );
    setReviewFilter('all');
    setSimilarTarget(null);
    setMode('report');
  };

  const abandonExam = () => {
    finishedRef.current = true;
    closeConfirmDialogs();
    clearCustomExamDraft(owner);
    setDeadlineMs(null);
    setExamQuestions([]);
    setSelections({});
    setPerQMs({});
    setMode('browse');
  };

  useEffect(() => {
    if (mode !== 'exam' || deadlineMs === null) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadlineMs - Date.now()) / 1000));
      setRemainingSec(left);
      if (left <= 0) finalizeExam();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') tick();
    };
    tick();
    const id = window.setInterval(tick, 1000);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pageshow', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pageshow', tick);
    };
  }, [mode, deadlineMs]);

  const startCustomExam = (customList?: ArshadExtractedQuestion[]) => {
    const chosen = customList ?? pickCustomExamSet(filtered, desiredCount);
    if (chosen.length === 0) return;
    finishedRef.current = false;
    setExamQuestions(chosen);
    setExamIdx(0);
    setSelections({});
    setPerQMs({});
    setReport(null);
    setSimilarTarget(null);
    const nowMs = Date.now();
    const durSec = chosen.length * 120;
    examStartRef.current = nowMs;
    qStartRef.current = nowMs;
    setDeadlineMs(nowMs + durSec * 1000);
    setRemainingSec(durSec);
    setMode('exam');
  };

  const moveExam = (nextIdx: number) => {
    if (isExamLocked()) return;
    const curQ = examQuestions[examIdx];
    if (curQ) setPerQMs((prev) => flushElapsed(curQ.id, prev));
    else qStartRef.current = Date.now();
    setExamIdx(Math.max(0, Math.min(examQuestions.length - 1, nextIdx)));
  };

  const toggleYear = (y: ArshadExamYear['year']) => {
    setPreviewPage(1);
    setSelectedYears((prev) => (prev.includes(y) ? prev.filter((x) => x !== y) : [...prev, y]));
  };

  const toggleSubject = (s: ArshadSubjectId) => {
    setPreviewPage(1);
    setSelectedSubjects((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  };

  const keyBadge = (status: ArshadExtractedQuestion['keyAlignmentStatus']) => {
    if (status === 'matched_final') {
      return <span className="jy-ce-badge final">{t('کلید نهایی سنجش', 'Official final key')}</span>;
    }
    if (status === 'matched_preliminary') {
      return <span className="jy-ce-badge prelim">{t('کلید اولیه', 'Preliminary key')}</span>;
    }
    return <span className="jy-ce-badge booklet">{t('پاسخنامه پیشنهادی دفترچه', 'Booklet proposed key')}</span>;
  };

  const renderQuestionMedia = (q: ArshadExtractedQuestion) => {
    const pdfUrl = getArshadExamByYear(q.year)?.bookletPdfUrl;
    if (!pdfUrl) return null;
    return (
      <>
        {q.passageCrop && (
          <details open className="jy-ce-passage">
            <summary>
              <BookOpen size={16} aria-hidden="true" />
              <span>
                {fa
                  ? `متن رسمی دفترچه: ${q.passageTitleFa ?? q.passageTitleEn ?? 'درک مطلب / کلوزتست'}`
                  : `Official Booklet Passage: ${q.passageTitleEn ?? q.passageTitleFa ?? 'Reading / Cloze'}`}
              </span>
            </summary>
            {q.passageSummaryFa && fa && (
              <p className="jy-ce-passage-summary">{q.passageSummaryFa}</p>
            )}
            <ArshadPdfCrop
              pdfUrl={pdfUrl}
              pdfPage={q.passageCrop.pdfPage}
              figureBand={q.passageCrop.band}
              caption={
                fa
                  ? `${q.passageTitleFa ?? 'متن رسمی'} · صفحه ${n(q.passageCrop.pdfPage)}`
                  : `${q.passageTitleEn ?? 'Passage'} · Page ${q.passageCrop.pdfPage}`
              }
              fa={fa}
            />
            {q.passageCrop.pdfPage2 && q.passageCrop.band2 && (
              <ArshadPdfCrop
                pdfUrl={pdfUrl}
                pdfPage={q.passageCrop.pdfPage2}
                figureBand={q.passageCrop.band2}
                caption={
                  fa
                    ? `ادامهٔ متن رسمی · صفحه ${n(q.passageCrop.pdfPage2)}`
                    : `Passage continued · Page ${q.passageCrop.pdfPage2}`
                }
                fa={fa}
              />
            )}
          </details>
        )}
        {q.figureBand && q.pdfPage && (
          <ArshadPdfCrop
            pdfUrl={pdfUrl}
            pdfPage={q.pdfPage}
            figureBand={q.figureBand}
            caption={
              fa
                ? `شکل رسمی دفترچه · سؤال ${n(q.questionNumber)} (صفحه ${n(q.pdfPage)})`
                : `Official Booklet Diagram · Q${q.questionNumber} (Page ${q.pdfPage})`
            }
            fa={fa}
          />
        )}
      </>
    );
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const activeQ = examQuestions[examIdx];

  if (mode === 'exam' && activeQ) {
    const isEnglishQ = Boolean(activeQ.english || activeQ.subjectId === 'english');
    const picked = selections[activeQ.id];
    const answeredCount = examQuestions.filter((q) => selections[q.id] !== undefined).length;
    const blankCount = examQuestions.length - answeredCount;
    const progressPct = Math.round(((examIdx + 1) / examQuestions.length) * 100);
    const opts = isEnglishQ && activeQ.optionsEn ? activeQ.optionsEn : activeQ.optionsFa;

    return (
      <div className="jy-ce" data-testid="custom-exam-runner">
        {pendingInitialSubject && (
          <section
            role="alertdialog"
            aria-label={t('تأیید شروع آزمون جدید', 'Confirm replacing active exam draft')}
            data-testid="custom-exam-draft-conflict-banner"
            className="jy-panel mb-3 border border-amber-400/70 bg-amber-50/90 dark:border-amber-500/60 dark:bg-amber-950/40"
          >
            <div className="jy-ce-head">
              <div>
                <strong>
                  {t(
                    'یک آزمون نیمه‌تمام فعال دارید',
                    'You have an active in-progress exam'
                  )}
                </strong>
                <p className="jy-an-sub">
                  {t(
                    `آیا می‌خواهید آزمون قبلی را ادامه دهید یا آن را پاک کرده و فیلتر «${ARSHAD_1264_SUBJECT_MAP[pendingInitialSubject].shortFa}» را باز کنید؟`,
                    `Continue your active exam or discard it to filter by "${ARSHAD_1264_SUBJECT_MAP[pendingInitialSubject].shortEn}"?`
                  )}
                </p>
              </div>
              <div className="jy-ce-actions">
                <button
                  type="button"
                  className="jy-ce-btn primary"
                  data-testid="custom-exam-keep-draft"
                  onClick={keepCurrentDraftExam}
                >
                  {t('ادامه آزمون قبلی', 'Resume current exam')}
                </button>
                <button
                  type="button"
                  className="jy-ce-btn"
                  data-testid="custom-exam-discard-draft"
                  onClick={confirmReplaceDraftWithSubject}
                >
                  {t('شروع آزمون جدید', 'Discard & start new')}
                </button>
              </div>
            </div>
          </section>
        )}
        <section className="jy-panel">
          <div className="jy-ce-head">
            <div>
              <strong>
                {t('سؤال', 'Question')} {n(examIdx + 1)} / {n(examQuestions.length)}
              </strong>
              <div className="jy-ce-meta jy-ce-meta-sm">
                <span className="jy-ce-badge">
                  {n(activeQ.year)} · {isEn ? ARSHAD_1264_SUBJECT_MAP[activeQ.subjectId].shortEn : ARSHAD_1264_SUBJECT_MAP[activeQ.subjectId].shortFa}
                </span>
                {keyBadge(activeQ.keyAlignmentStatus)}
              </div>
            </div>
            <div className="jy-ce-actions">
              <span
                className={`jy-ce-timer ${remainingSec <= 60 ? 'low' : ''}`}
                data-testid="custom-exam-timer"
              >
                <Clock size={18} aria-hidden="true" />
                <bdi dir="ltr">{formatTimer(remainingSec)}</bdi>
              </span>
              <button
                type="button"
                className="jy-ce-btn"
                data-testid="custom-exam-abandon"
                disabled={remainingSec <= 0}
                aria-label={t('انصراف و بازگشت به آزمون‌ساز', 'Exit custom exam')}
                onClick={() => {
                  if (!isExamLocked()) abandonConfirmRef.current?.showModal();
                }}
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="jy-ce-prog" aria-hidden="true">
            <i style={{ width: `${progressPct}%` }} />
          </div>

          <div className="jy-ce-prompt uni-prose" dir={isEnglishQ ? 'ltr' : 'rtl'}>
            <RichMathText text={isEnglishQ ? activeQ.promptEn || activeQ.promptFa : activeQ.promptFa} />
          </div>

          {renderQuestionMedia(activeQ)}

          <div className="jy-ce-opts" dir={isEnglishQ ? 'ltr' : 'rtl'}>
            {opts.map((opt, idx) => {
              const choice = (idx + 1) as ArshadChoice;
              const isSelected = picked === choice;
              return (
                <button
                  key={choice}
                  type="button"
                  className="jy-ce-opt"
                  disabled={remainingSec <= 0}
                  aria-pressed={isSelected}
                  onClick={() => {
                    if (isExamLocked()) return;
                    setSelections((prev) => ({
                      ...prev,
                      [activeQ.id]: prev[activeQ.id] === choice ? undefined : choice,
                    }));
                  }}
                >
                  <span className="jy-ce-opt-num">{isEnglishQ ? choice : n(choice)}</span>
                  <span className="jy-ce-opt-text">
                    <RichMathText text={opt} disableInteractive />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="jy-ce-launch">
            <div className="jy-ce-nav-row">
              <button
                type="button"
                className="jy-ce-btn"
                disabled={examIdx === 0 || remainingSec <= 0}
                onClick={() => moveExam(examIdx - 1)}
              >
                {t('قبلی', 'Previous')}
              </button>
              <button
                type="button"
                className="jy-ce-btn"
                disabled={examIdx >= examQuestions.length - 1 || remainingSec <= 0}
                onClick={() => moveExam(examIdx + 1)}
              >
                {t('بعدی', 'Next')}
              </button>
            </div>
            <button
              type="button"
              className="jy-ce-btn primary"
              data-testid="custom-exam-submit"
              disabled={remainingSec <= 0}
              onClick={() => {
                if (!isExamLocked()) submitConfirmRef.current?.showModal();
              }}
            >
              <CheckCircle2 size={17} aria-hidden="true" />
              {t('پایان و کارنامه', 'Finish & grade')}
            </button>
          </div>
        </section>

        <dialog
          ref={submitConfirmRef}
          className="jy-dialog"
          aria-label={t('تأیید پایان آزمون', 'Confirm finish exam')}
          data-testid="custom-exam-submit-dialog"
        >
          <form method="dialog">
            <h2>{t('آزمون را پایان می‌دهی؟', 'Finish this exam?')}</h2>
            <p>
              {blankCount > 0
                ? t(
                    `هنوز ${n(blankCount)} سؤال نزده داری. `,
                    `You still have ${blankCount} blank question(s). `
                  )
                : t('همهٔ سؤال‌ها پاسخ داده شده‌اند. ', 'All questions are answered. ')}
              {t(
                'بعد از پایان و صدور کارنامه، امکان تغییر پاسخ‌ها نیست. زمان‌سنج در این فاصله همچنان در حال شمارش است.',
                'Answers cannot be changed once the report is issued. The timer keeps running meanwhile.'
              )}
            </p>
            <div>
              <button type="submit" data-testid="custom-exam-submit-cancel">
                {t('ادامهٔ آزمون', 'Keep answering')}
              </button>
              <button
                className="jy-save"
                type="button"
                data-testid="custom-exam-submit-confirm"
                onClick={() => {
                  submitConfirmRef.current?.close();
                  finalizeExam();
                }}
              >
                {t('پایان و کارنامه', 'Finish & grade')}
              </button>
            </div>
          </form>
        </dialog>

        <dialog
          ref={abandonConfirmRef}
          className="jy-dialog"
          aria-label={t('تأیید انصراف از آزمون', 'Confirm abandon exam')}
          data-testid="custom-exam-abandon-dialog"
        >
          <form method="dialog">
            <h2>{t('آزمون را رها می‌کنی؟', 'Abandon this exam?')}</h2>
            <p>
              {t(
                `با انصراف، ${n(answeredCount)} پاسخ ثبت‌شده پاک می‌شود و امکان ادامهٔ این آزمون نیست. زمان‌سنج در این فاصله همچنان در حال شمارش است.`,
                `Abandoning clears your ${answeredCount} recorded answer(s) and this exam cannot be resumed. The timer keeps running meanwhile.`
              )}
            </p>
            <div>
              <button type="submit" data-testid="custom-exam-abandon-cancel">
                {t('ادامهٔ آزمون', 'Keep answering')}
              </button>
              <button
                className="jy-save"
                type="button"
                data-testid="custom-exam-abandon-confirm"
                onClick={() => {
                  abandonConfirmRef.current?.close();
                  abandonExam();
                }}
              >
                {t('انصراف و پاک کردن پاسخ‌ها', 'Abandon & clear answers')}
              </button>
            </div>
          </form>
        </dialog>
      </div>
    );
  }

  if (mode === 'report' && report) {
    const visibleItems = examQuestions.filter((q) => {
      if (reviewFilter === 'wrong') return report.wrongQuestionIds.includes(q.id);
      if (reviewFilter === 'blank') return report.blankQuestionIds.includes(q.id);
      return true;
    });
    const similarList = similarTarget
      ? findSimilarQuestions(similarTarget, ARSHAD_1264_QUESTIONS, 3)
      : [];

    return (
      <div className="jy-ce" data-testid="custom-exam-report">
        <section className="jy-panel">
          <div className="jy-ce-head">
            <div>
              <h1>{t('کارنامهٔ آزمون شخصی', 'Custom exam report')}</h1>
              <p className="jy-an-sub">
                {report.negativeMarking
                  ? t('محاسبه با نمره منفی استاندارد ۳:۱', 'Scored with 3:1 negative marking')
                  : t('محاسبه بدون نمره منفی', 'Scored without negative marking')}
              </p>
            </div>
            <button type="button" className="jy-ce-btn primary" onClick={() => setMode('browse')}>
              <RotateCcw size={16} aria-hidden="true" />
              {t('آزمون جدید', 'New custom exam')}
            </button>
          </div>

          <div className="jy-ce-kpis">
            <div className="jy-ce-kpi">
              <strong><bdi dir="ltr">{report.netPercent}%</bdi></strong>
              <span>{t('درصد خالص', 'Net %')}</span>
            </div>
            <div className="jy-ce-kpi">
              <strong>{n(report.correct)} / {n(report.wrong)}</strong>
              <span>{t('درست / غلط', 'Correct / Wrong')}</span>
            </div>
            <div className="jy-ce-kpi">
              <strong>{n(report.blank)}</strong>
              <span>{t('نزده', 'Blank')}</span>
            </div>
            <div className="jy-ce-kpi">
              <strong>{n(report.avgSecondsPerAnswered)} {t('ث', 's')}</strong>
              <span>{t('میانگین زمان', 'Avg time')}</span>
            </div>
          </div>

          {report.disputed > 0 && (
            <p
              data-testid="custom-exam-disputed-notice"
              className="mt-3 rounded-xl border border-amber-400/60 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 dark:border-amber-500/50 dark:bg-amber-950/40 dark:text-amber-200"
            >
              {t(
                `${n(report.disputed)} سؤال دارای مغایرت علمی/چاپی از نمره منفی و مخرج درصد حذف شد.`,
                `${report.disputed} scientifically disputed question(s) were excluded from negative marking and denominator.`
              )}
            </p>
          )}

          <div className="jy-ce-chips jy-ce-section">
            <button
              type="button"
              className="jy-ce-chip"
              aria-pressed={reviewFilter === 'all'}
              onClick={() => setReviewFilter('all')}
            >
              {t('همه', 'All')} ({n(report.total)})
            </button>
            <button
              type="button"
              className="jy-ce-chip"
              aria-pressed={reviewFilter === 'wrong'}
              onClick={() => setReviewFilter('wrong')}
            >
              {t('اشتباه‌ها', 'Wrong')} ({n(report.wrong)})
            </button>
            <button
              type="button"
              className="jy-ce-chip"
              aria-pressed={reviewFilter === 'blank'}
              onClick={() => setReviewFilter('blank')}
            >
              {t('نزده‌ها', 'Blank')} ({n(report.blank)})
            </button>
          </div>

          {(onOpenMistakes || onOpenSubjectRoadmap || onOpenReverse) && (() => {
            const subjectsInReport = [...new Set(examQuestions.map((q) => q.subjectId))];
            const primarySub = subjectsInReport.length === 1 ? subjectsInReport[0] : null;
            const rev = primarySub ? mapArshadSubjectToReverse(primarySub) : null;
            return (
              <div className="jy-ce-actions jy-ce-section" data-testid="custom-exam-report-links">
                {report.wrong > 0 && onOpenMistakes && (
                  <button
                    type="button"
                    className="jy-ce-btn"
                    data-testid="custom-exam-open-mistakes"
                    onClick={onOpenMistakes}
                  >
                    <Wrench size={15} aria-hidden="true" />
                    {t('رفع اشتباه‌ها در دفترچه', 'Repair mistakes in notebook')}
                  </button>
                )}
                {primarySub && onOpenSubjectRoadmap && (
                  <button
                    type="button"
                    className="jy-ce-btn"
                    data-testid="custom-exam-open-roadmap"
                    onClick={() => onOpenSubjectRoadmap(primarySub)}
                  >
                    <MapIcon size={15} aria-hidden="true" />
                    {t(
                      `گام‌های ${ARSHAD_1264_SUBJECT_MAP[primarySub].shortFa}`,
                      `${ARSHAD_1264_SUBJECT_MAP[primarySub].shortEn} roadmap`
                    )}
                  </button>
                )}
                {onOpenReverse && (
                  <button
                    type="button"
                    className="jy-ce-btn"
                    data-testid="custom-exam-open-reverse"
                    onClick={() => onOpenReverse(rev ? rev.gamesLink : { tab: 'weakness' })}
                  >
                    <Gamepad2 size={15} aria-hidden="true" />
                    {rev
                      ? t(rev.gamesLabelFa, rev.gamesLabelEn)
                      : t('مهندسی معکوس و بازی بی‌قلم', 'Reverse hub & games')}
                  </button>
                )}
              </div>
            );
          })()}
        </section>

        {similarTarget && similarList.length > 0 && (
          <section className="jy-panel">
            <div className="jy-ce-head">
              <strong>
                <Sparkles size={16} className="jy-ce-icon-inline" aria-hidden="true" />
                {t('تست‌های مشابه از سال‌های دیگر', 'Similar cross-year questions')}
              </strong>
              <button
                type="button"
                className="jy-ce-btn primary"
                onClick={() => startCustomExam(similarList)}
              >
                {t('حل همین مجموعه', 'Drill these')}
              </button>
            </div>
          </section>
        )}

        <div className="jy-ce-list">
          {visibleItems.map((q) => {
            const picked = selections[q.id];
            const isCorrect = picked === q.correctChoice;
            const secs = Math.round((perQMs[q.id] ?? 0) / 1000);
            const lessonUrl = `/faculty/${q.facultyId}?lesson=${canonicalLessonId(q.lessonId)}`;
            return (
              <article className="jy-ce-card" key={q.id}>
                <div className="jy-ce-meta">
                  <span className="jy-ce-badge">
                    {n(q.year)} · {t('سؤال', 'Q')} {n(q.questionNumber)}
                  </span>
                  {keyBadge(q.keyAlignmentStatus)}
                  <span>{n(secs)} {t('ثانیه', 's')}</span>
                  <span>
                    {report.disputedQuestionIds.includes(q.id)
                      ? t('مغایرت علمی (حذف از نمره منفی)', 'Disputed (Excluded)')
                      : picked === undefined
                      ? t('نزده', 'Blank')
                      : isCorrect
                      ? t('درست ✓', 'Correct ✓')
                      : t('غلط ✗', 'Wrong ✗')}
                  </span>
                </div>
                <div className="jy-ce-preview-prompt uni-prose" dir={q.english ? 'ltr' : 'rtl'}>
                  <RichMathText text={q.english ? q.promptEn || q.promptFa : q.promptFa} />
                </div>
                {renderQuestionMedia(q)}
                {(() => {
                  const sol = getArshadSolutionPresentation(q, fa);
                  return (
                    <div className="jy-ce-sol">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong>
                          {t('پاسخ صحیح: گزینه', 'Answer: option')}{' '}
                          {q.english ? q.correctChoice : n(q.correctChoice)}
                        </strong>
                        {sol.isPersianFallback && (
                          <span className="jy-ce-badge">Persian Explanation · پاسخ تشریحی فارسی</span>
                        )}
                      </div>
                      <div className="jy-ce-sol-body uni-prose" dir={sol.dir}>
                        <RichMathText text={sol.solutionText} />
                      </div>
                    </div>
                  );
                })()}
                <div className="jy-ce-actions">
                  <button
                    type="button"
                    className="jy-ce-btn"
                    onClick={() => setSimilarTarget(q)}
                  >
                    <Sparkles size={16} aria-hidden="true" />
                    {t('پیشنهاد تست مشابه', 'Find similar questions')}
                  </button>
                  <a
                    href={lessonUrl}
                    className="jy-ce-btn"
                    data-testid="custom-exam-lesson-link"
                  >
                    <span>{isEn ? q.lessonTitleEn : q.lessonTitleFa}</span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="jy-ce" data-testid="custom-exam-builder">
      <section className="jy-panel">
        <div className="jy-ce-head">
          <div>
            <h1>{t('جستجو و آزمون‌ساز شخصی ارشد', 'Custom M.Sc. Exam Builder')}</h1>
            <p className="jy-an-sub">
              {t(
                `فیلتر ترکیبی در کل ${n(ARSHAD_1264_QUESTIONS.length)} سؤال سال‌های ۱۳۹۴ تا ۱۴۰۵ با شفافیت وضعیت کلید و تحلیل زمان.`,
                `Cross-year filtering across all ${ARSHAD_1264_QUESTIONS.length} questions (1394–1405) with honest key provenance.`
              )}
            </p>
          </div>
          <div className="jy-ce-meta">
            <span className="jy-ce-badge" data-testid="custom-exam-match-count">
              <Filter size={13} className="jy-ce-icon-inline" aria-hidden="true" />
              {n(filtered.length)} {t('سؤال منطبق', 'matching')}
            </span>
            {savedReport && (
              <button
                type="button"
                className="jy-ce-btn"
                data-testid="custom-exam-last-report"
                onClick={openSavedReport}
              >
                <CheckCircle2 size={16} aria-hidden="true" />
                {t('آخرین کارنامه', 'Last report')}
              </button>
            )}
            {onOpenArchive && (
              <button type="button" className="jy-ce-btn" onClick={onOpenArchive}>
                <FileText size={16} aria-hidden="true" />
                {t('دفترچه‌های ۱۲ سال', '12-year archive')}
              </button>
            )}
            {selectedSubjects.length === 1 && onOpenSubjectRoadmap && (
              <button
                type="button"
                className="jy-ce-btn"
                data-testid="custom-exam-browse-roadmap"
                onClick={() => onOpenSubjectRoadmap(selectedSubjects[0])}
              >
                <MapIcon size={16} aria-hidden="true" />
                {t(
                  `مسیر ${ARSHAD_1264_SUBJECT_MAP[selectedSubjects[0]].shortFa}`,
                  `${ARSHAD_1264_SUBJECT_MAP[selectedSubjects[0]].shortEn} steps`
                )}
              </button>
            )}
          </div>
        </div>

        <div className="jy-ce-search-wrap">
          <input
            type="search"
            className="jy-ce-search"
            data-testid="custom-exam-search"
            placeholder={t('جستجو در صورت سؤال، مبحث یا سال (مثلاً دایره مور)...', 'Search prompt, topic, or year...')}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPreviewPage(1);
            }}
          />
        </div>

        <div className="jy-ce-section">
          <div className="jy-ce-meta">
            <Search size={14} aria-hidden="true" />
            <span>{t('درس‌ها (انتخاب چندگانه)', 'Subjects')}</span>
          </div>
          <div className="jy-ce-chips">
            {ARSHAD_1264_SUBJECTS.map((s) => (
              <button
                key={s.id}
                type="button"
                className="jy-ce-chip"
                aria-pressed={selectedSubjects.includes(s.id)}
                onClick={() => toggleSubject(s.id)}
              >
                {isEn ? s.shortEn : s.shortFa}
              </button>
            ))}
          </div>
        </div>

        <div className="jy-ce-section">
          <div className="jy-ce-meta">
            <span>{t('سال‌ها', 'Years')}</span>
            {selectedYears.length > 0 && (
              <button
                type="button"
                className="jy-ce-chip"
                onClick={() => { setSelectedYears([]); setPreviewPage(1); }}
              >
                {t('پاک کردن', 'Clear')}
              </button>
            )}
          </div>
          <div className="jy-ce-chips">
            {YEARS.map((y) => (
              <button
                key={y}
                type="button"
                className="jy-ce-chip"
                aria-pressed={selectedYears.includes(y)}
                onClick={() => toggleYear(y)}
              >
                {n(y)}
              </button>
            ))}
          </div>
        </div>

        <div className="jy-ce-section">
          <div className="jy-ce-meta">
            <span>{t('وضعیت کلید (صداقت علمی)', 'Key provenance')}</span>
          </div>
          <div className="jy-ce-chips">
            {(
              [
                ['all', t('همه', 'All')],
                ['matched_final', t('کلید نهایی سنجش', 'Final key')],
                ['matched_preliminary', t('کلید اولیه', 'Preliminary')],
                ['solved_from_booklet', t('حل‌شده از دفترچه', 'Solved from booklet')],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className="jy-ce-chip"
                aria-pressed={keyStatus === id}
                onClick={() => { setKeyStatus(id); setPreviewPage(1); }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="jy-ce-section">
          <div className="jy-ce-meta">
            <span>{t('مباحث پرتکرار ۱۲ سال', 'Top recurring topics')}</span>
          </div>
          <div className="jy-ce-chips">
            {recurringTopics.map((tp) => (
              <button
                key={tp.lessonId}
                type="button"
                className="jy-ce-chip"
                aria-pressed={lessonId === tp.lessonId}
                onClick={() => {
                  setLessonId((cur) => (cur === tp.lessonId ? null : tp.lessonId));
                  setPreviewPage(1);
                }}
              >
                {isEn ? tp.titleEn : tp.titleFa} ({n(tp.count)})
              </button>
            ))}
          </div>
        </div>

        <div className="jy-ce-launch">
          <div className="jy-ce-chips">
            {COUNT_CHOICES.map((c) => (
              <button
                key={c}
                type="button"
                className="jy-ce-chip"
                aria-pressed={desiredCount === c}
                onClick={() => setDesiredCount(c)}
              >
                {n(c)} {t('سؤال', 'Q')}
              </button>
            ))}
            <button
              type="button"
              className="jy-ce-chip"
              aria-pressed={negativeMarking}
              onClick={() => setNegativeMarking((v) => !v)}
            >
              {negativeMarking ? t('نمره منفی ۳:۱: روشن', '3:1 penalty: On') : t('نمره منفی: خاموش', '3:1 penalty: Off')}
            </button>
          </div>
          <button
            type="button"
            className="jy-ce-btn primary"
            data-testid="custom-exam-start"
            disabled={filtered.length === 0}
            onClick={() => startCustomExam()}
          >
            <Play size={17} aria-hidden="true" />
            {t('شروع آزمون شخصی', 'Start custom exam')}
          </button>
        </div>
      </section>

      <section className="jy-panel">
        <div className="jy-ce-head jy-ce-head-gap">
          <strong>{t('پیش‌نمایش سؤالات منطبق', 'Matching questions preview')}</strong>
          <div className="jy-ce-meta">
            <button
              type="button"
              className="jy-ce-chip"
              disabled={safePage <= 1}
              onClick={() => setPreviewPage((p) => Math.max(1, p - 1))}
            >
              {t('قبلی', 'Prev')}
            </button>
            <span>{n(safePage)} / {n(totalPages)}</span>
            <button
              type="button"
              className="jy-ce-chip"
              disabled={safePage >= totalPages}
              onClick={() => setPreviewPage((p) => Math.min(totalPages, p + 1))}
            >
              {t('بعدی', 'Next')}
            </button>
          </div>
        </div>

        <div className="jy-ce-list">
          {previewItems.map((q) => (
            <article className="jy-ce-card" key={q.id}>
              <div className="jy-ce-meta">
                <span className="jy-ce-badge">
                  {n(q.year)} · {isEn ? ARSHAD_1264_SUBJECT_MAP[q.subjectId].shortEn : ARSHAD_1264_SUBJECT_MAP[q.subjectId].shortFa} · {t('سؤال', 'Q')} {n(q.questionNumber)}
                </span>
                {keyBadge(q.keyAlignmentStatus)}
              </div>
              <div className="jy-ce-preview-prompt uni-prose" dir={q.english ? 'ltr' : 'rtl'}>
                <RichMathText text={q.english ? q.promptEn || q.promptFa : q.promptFa} />
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
