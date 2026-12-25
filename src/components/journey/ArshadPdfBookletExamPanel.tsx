import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Download,
  ExternalLink,
  FileCheck2,
  X,
} from 'lucide-react';
import {
  ARSHAD_1264_SUBJECT_MAP,
  countOfficialKeyedQuestions,
  type ArshadChoice,
  type ArshadExamYear,
  type ArshadSubjectId,
} from '../../data/arshad_1264_exams';
import {
  toLocaleDigits,
  type ArshadAnswerMap,
  type ArshadExamGradeReport,
} from '../../lib/journey/arshad_1264_engine';
import { PdfBookletCanvasViewer } from './PdfBookletCanvasViewer';

const CHOICES: readonly ArshadChoice[] = [1, 2, 3, 4];

interface ArshadPdfBookletExamPanelProps {
  exam: ArshadExamYear;
  mode: 'bank' | 'timed';
  subjectFilter: ArshadSubjectId | 'all';
  fa: boolean;
  answers: ArshadAnswerMap;
  gradedReport: ArshadExamGradeReport | null;
  onSelectAnswer: (questionNumber: number, choice: ArshadChoice) => void;
  onSelectSubjectJump?: (subjectId: ArshadSubjectId) => void;
}

export const ArshadPdfBookletExamPanel: React.FC<ArshadPdfBookletExamPanelProps> = ({
  exam,
  mode,
  subjectFilter,
  fa,
  answers,
  gradedReport,
  onSelectAnswer,
}) => {
  const t = (faText: string, enText: string) => (fa ? faText : enText);
  const num = (val: number | string) => toLocaleDigits(val, fa);

  const initialPdfPage = useMemo(() => {
    if (subjectFilter === 'all') return 1;
    const slice = exam.subjects.find((s) => s.subjectId === subjectFilter);
    return slice?.pdfPage ?? 1;
  }, [exam, subjectFilter]);

  const [pdfPage, setPdfPage] = useState<number>(initialPdfPage);
  const [lastContextKey, setLastContextKey] = useState<string>(`${exam.year}-${subjectFilter}`);

  const currentContextKey = `${exam.year}-${subjectFilter}`;
  if (lastContextKey !== currentContextKey) {
    setLastContextKey(currentContextKey);
    setPdfPage(initialPdfPage);
  }

  const keyedTotal = useMemo(() => countOfficialKeyedQuestions(exam), [exam]);
  const unkeyedTotal = exam.totalQuestions - keyedTotal;

  const activeSlices = useMemo(
    () =>
      subjectFilter === 'all'
        ? exam.subjects
        : exam.subjects.filter((s) => s.subjectId === subjectFilter),
    [exam, subjectFilter]
  );

  const gradedByNumber = useMemo(() => {
    const map = new Map<number, ArshadExamGradeReport['questions'][number]>();
    if (gradedReport) {
      for (const item of gradedReport.questions) {
        map.set(item.questionNumber, item);
      }
    }
    return map;
  }, [gradedReport]);

  const renderSubjectJumpBar = () => (
    <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#D5E3EE] bg-[#F2F6FA] p-2.5 dark:border-[#244766] dark:bg-[#173B59]">
      <span className="px-1.5 text-[11px] font-extrabold text-[#516b7e] dark:text-[#9AC0DC]">
        {t('پرش به شروع درس:', 'Jump to section:')}
      </span>
      {exam.subjects.map((slice) => {
        const meta = ARSHAD_1264_SUBJECT_MAP[slice.subjectId];
        const isCurrent = pdfPage === slice.pdfPage;
        return (
          <button
            key={slice.subjectId}
            type="button"
            onClick={() => setPdfPage(slice.pdfPage)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-colors ${
              isCurrent
                ? 'border-[#0066D6] bg-[#173B59] text-white dark:border-[#64B5FF] dark:bg-[#1F4E75]'
                : 'border-[#D5E3EE] bg-white text-[#102B42] hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#102B42] dark:text-[#E6EDF3]'
            }`}
          >
            <span>{fa ? meta.shortFa : meta.shortEn}</span>
            <span className="text-[10px] opacity-75 tabular-nums">
              {t(
                `(${num(slice.from)}–${num(slice.to)} · ص ${num(slice.pdfPage)})`,
                `(Q${slice.from}–${slice.to} · p.${slice.pdfPage})`
              )}
            </span>
          </button>
        );
      })}
    </div>
  );

  const renderPartialKeyNotice = () => (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D5E3EE] bg-[#F8FAFC] px-4 py-3 text-xs font-semibold text-[#102B42] dark:border-[#244766] dark:bg-[#13314B] dark:text-[#E6EDF3]">
      <div className="flex items-start gap-2">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#0066D6] dark:text-[#64B5FF]" />
        <div className="space-y-0.5 leading-6">
          <p className="font-extrabold">
            {t(
              `دفترچه رسمی ${num(exam.year)} (کد ${exam.bookletCode}) · ${num(exam.totalQuestions)} سؤال کامل در ${num(exam.bookletPages)} صفحه`,
              `Official ${exam.year} Booklet (Code ${exam.bookletCode}) · ${exam.totalQuestions} Questions · ${exam.bookletPages} Pages`
            )}
          </p>
          <p className="text-[#516b7e] dark:text-[#9AC0DC]">
            {exam.keyNoteFa && exam.keyNoteEn
              ? t(exam.keyNoteFa, exam.keyNoteEn)
              : t(
                  `کلید رسمی ثبت‌شده: ${num(keyedTotal)} سؤال از ${num(exam.totalQuestions)}`,
                  `Verified key coverage: ${keyedTotal} / ${exam.totalQuestions}`
                )}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <a
          href={exam.bookletPdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-white px-3 py-1.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#102B42] dark:text-[#E6EDF3]"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{t('دریافت دفترچه', 'Download Booklet')}</span>
          <ExternalLink className="h-3 w-3 opacity-70" />
        </a>
        <a
          href={exam.keyPdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-white px-3 py-1.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#102B42] dark:text-[#E6EDF3]"
        >
          <FileCheck2 className="h-3.5 w-3.5" />
          <span>{t('کلید سنجش PDF', 'Key PDF')}</span>
          <ExternalLink className="h-3 w-3 opacity-70" />
        </a>
      </div>
    </div>
  );

  if (mode === 'bank') {
    return (
      <div className="space-y-4" data-testid={`arshad-pdf-booklet-${exam.year}`}>
        {renderPartialKeyNotice()}
        {renderSubjectJumpBar()}
        <div className="overflow-hidden rounded-[22px] border border-[#D5E3EE] bg-white shadow-[0_5px_18px_rgba(20,50,75,0.04)] dark:border-[#244766] dark:bg-[#102B42]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D5E3EE] bg-white px-4 py-2.5 text-xs font-extrabold text-[#102B42] dark:border-[#244766] dark:bg-[#102B42] dark:text-white">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-4 w-4 text-[#0066D6] dark:text-[#64B5FF]" />
              {t(
                `نمایشگر دفترچه رسمی کنکور ${num(exam.year)}`,
                `Official ${exam.year} Booklet Viewer`
              )}
            </span>
            {unkeyedTotal > 0 && (
              <span className="text-[11px] font-semibold text-[#516b7e] tabular-nums dark:text-[#9AC0DC]">
                {t(
                  `کلید رسمی موجود: ${num(keyedTotal)} سؤال · برای آزمون ۳:۱ به تب «آزمون زمان‌دار ۳:۱» بروید`,
                  `Keyed: ${keyedTotal} Qs · Switch to "Timed 3:1 Exam" for interactive answer sheet`
                )}
              </span>
            )}
          </div>
          <PdfBookletCanvasViewer
            pdfUrl={exam.bookletPdfUrl}
            page={pdfPage}
            onPageChange={setPdfPage}
            totalPagesHint={exam.bookletPages}
            fa={fa}
            downloadName={`arshad-1264-${exam.year}-booklet.pdf`}
          />
        </div>
      </div>
    );
  }

  // Timed 3:1 mode with side-by-side PDF booklet + interactive answer-sheet (پاسخبرگ)
  return (
    <div className="space-y-4" data-testid={`arshad-pdf-timed-${exam.year}`}>
      {renderPartialKeyNotice()}
      {renderSubjectJumpBar()}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        {/* PDF Booklet Column */}
        <div className="overflow-hidden rounded-[22px] border border-[#D5E3EE] bg-white shadow-[0_5px_18px_rgba(20,50,75,0.04)] dark:border-[#244766] dark:bg-[#102B42] lg:col-span-7">
          <PdfBookletCanvasViewer
            pdfUrl={exam.bookletPdfUrl}
            page={pdfPage}
            onPageChange={setPdfPage}
            totalPagesHint={exam.bookletPages}
            fa={fa}
            downloadName={`arshad-1264-${exam.year}-booklet.pdf`}
          />
        </div>

        {/* Interactive Answer-Sheet Column */}
        <aside
          className="max-h-[760px] overflow-y-auto rounded-[22px] border border-[#D5E3EE] bg-white p-4 shadow-[0_5px_18px_rgba(20,50,75,0.04)] dark:border-[#244766] dark:bg-[#102B42] lg:col-span-5"
          aria-label={t('پاسخبرگ تعاملی کنکور', 'Interactive Answer Sheet')}
          data-testid={`arshad-answersheet-${exam.year}`}
        >
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#D5E3EE] pb-2.5 dark:border-[#244766]">
            <h3 className="text-sm font-extrabold text-[#102B42] dark:text-white">
              {t('پاسخبرگ رسمی (۳:۱)', 'Official Answer Sheet (3:1)')}
            </h3>
            <span className="text-[11px] font-bold text-[#516b7e] tabular-nums dark:text-[#9AC0DC]">
              {t(
                `${num(keyedTotal)} سؤال دارای کلید`,
                `${keyedTotal} keyed Qs`
              )}
            </span>
          </div>

          <div className="space-y-4">
            {activeSlices.map((slice) => {
              const meta = ARSHAD_1264_SUBJECT_MAP[slice.subjectId];
              const nums: number[] = [];
              for (let q = slice.from; q <= slice.to; q += 1) nums.push(q);
              const sliceKeyedCount = nums.filter((q) => exam.answerKey[q - 1] !== null).length;

              return (
                <section key={slice.subjectId} className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setPdfPage(slice.pdfPage)}
                      className="text-start text-xs font-extrabold text-[#0066D6] hover:underline dark:text-[#64B5FF]"
                    >
                      {fa ? meta.shortFa : meta.shortEn}{' '}
                      <span className="font-semibold opacity-80 tabular-nums">
                        ({num(slice.from)}–{num(slice.to)} · {t(`ص ${num(slice.pdfPage)}`, `p.${slice.pdfPage}`)})
                      </span>
                    </button>
                    {sliceKeyedCount < nums.length && (
                      <span className="text-[10px] font-bold text-[#516b7e] dark:text-[#9AC0DC]">
                        {sliceKeyedCount === 0
                          ? t('بدون کلید در فایل PDF', 'No key in PDF')
                          : t(`کلید: ${num(sliceKeyedCount)}/${num(nums.length)}`, `Key: ${sliceKeyedCount}/${nums.length}`)}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                    {nums.map((qNum) => {
                      const correctKey = exam.answerKey[qNum - 1];
                      const isUnkeyed = correctKey === null;
                      const selected = answers[qNum] ?? null;
                      const graded = gradedByNumber.get(qNum);

                      return (
                        <div
                          key={qNum}
                          className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 ${
                            graded?.status === 'correct'
                              ? 'border-emerald-500/60 bg-emerald-50/70 dark:border-emerald-500/50 dark:bg-emerald-950/30'
                              : graded?.status === 'wrong'
                                ? 'border-rose-500/60 bg-rose-50/70 dark:border-rose-500/50 dark:bg-rose-950/30'
                                : isUnkeyed
                                  ? 'border-dashed border-[#D5E3EE] bg-[#F8FAFC] opacity-70 dark:border-[#244766] dark:bg-[#13314B]'
                                  : 'border-[#D5E3EE] bg-[#F8FAFC] dark:border-[#244766] dark:bg-[#13314B]'
                          }`}
                        >
                          <span className="min-w-[2.1rem] text-xs font-extrabold text-[#102B42] tabular-nums dark:text-[#E6EDF3]">
                            {num(qNum)}
                          </span>

                          {isUnkeyed ? (
                            <span className="text-[10px] font-semibold text-[#516b7e] dark:text-[#9AC0DC]">
                              {t('بدون کلید در PDF', 'No key in PDF')}
                            </span>
                          ) : (
                            <div className="flex items-center gap-1" dir="ltr">
                              {CHOICES.map((choice) => {
                                const isSelected = selected === choice;
                                const isKey = graded && graded.correctKey === choice;
                                const isWrongPick = graded && isSelected && graded.status === 'wrong';

                                let btnTone =
                                  'border-[#c5d6e0] bg-white text-[#516b7e] hover:border-[#0066D6] dark:border-[#395570] dark:bg-[#102B42] dark:text-[#9AC0DC]';
                                if (isKey) {
                                  btnTone =
                                    'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500';
                                } else if (isWrongPick) {
                                  btnTone =
                                    'border-rose-600 bg-rose-600 text-white dark:border-rose-500 dark:bg-rose-500';
                                } else if (isSelected) {
                                  btnTone =
                                    'border-[#0066D6] bg-[#173B59] text-white dark:border-[#64B5FF] dark:bg-[#1F4E75]';
                                }

                                return (
                                  <button
                                    key={choice}
                                    type="button"
                                    disabled={!!gradedReport}
                                    aria-pressed={isSelected}
                                    aria-label={t(
                                      `سؤال ${num(qNum)} گزینه ${num(choice)}`,
                                      `Question ${qNum} option ${choice}`
                                    )}
                                    onClick={() => onSelectAnswer(qNum, choice)}
                                    className={`flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-extrabold tabular-nums transition-colors disabled:cursor-default ${btnTone}`}
                                  >
                                    {isKey ? (
                                      <Check className="h-3.5 w-3.5" />
                                    ) : isWrongPick ? (
                                      <X className="h-3.5 w-3.5" />
                                    ) : (
                                      num(choice)
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
};
