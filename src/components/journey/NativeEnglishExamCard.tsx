import React from 'react';
import { BookOpen, FileCheck2, Languages, Sparkles } from 'lucide-react';
import type { ArshadExtractedQuestion } from '../../data/arshad/arshad_1264_questions';
import { toLocaleDigits } from '../../lib/journey/arshad_1264_engine';
import {
  resolveOfficialEnglishTranslationFa,
  resolveOfficialPassageTranslationFa,
} from '../../lib/journey/arshad_english_translations';
import { ArshadPdfCrop } from './ArshadPdfCrop';

interface NativeEnglishExamCardProps {
  q: ArshadExtractedQuestion;
  pdfUrl: string;
  fa: boolean;
  /** Optional override for whether the passage card opens by default (true in redesigned pilot). */
  defaultOpenPassage?: boolean;
}

/**
 * Renders inline English exam markers:
 * - `____` -> authentic fill-in-the-blank underline slot
 * - `[[word]]` -> underlined target word (highlighted when it matches `activeTargetWord`)
 * - `__(8)__` -> numbered cloze blank slot (highlighted when it matches `activeBlankNumber`)
 */
export function renderExamRichText(
  text: string,
  options?: {
    activeTargetWord?: string;
    activeBlankNumber?: number;
  }
): React.ReactNode[] {
  const pattern = /(\[\[[^\]]+\]\]|__\(\d+\)__|____)/g;
  const parts = text.split(pattern);

  return parts.map((part, idx) => {
    if (part === '____') {
      return (
        <span
          key={idx}
          aria-label="blank"
          className="mx-1.5 inline-block min-w-[4.5rem] translate-y-[-1px] border-b-2 border-[#0066D6] px-2 align-baseline text-center text-xs font-bold tracking-widest text-[#0066D6]/70 dark:border-[#64B5FF] dark:text-[#64B5FF]/80"
        >
          &nbsp;
        </span>
      );
    }

    const clozeMatch = part.match(/^__\((\d+)\)__$/);
    if (clozeMatch) {
      const blankNum = Number(clozeMatch[1]);
      const isActive = options?.activeBlankNumber === blankNum;
      return (
        <span
          key={idx}
          className={`mx-1 inline-flex items-baseline gap-1 border-b-2 px-1.5 font-sans text-xs font-extrabold tabular-nums ${
            isActive
              ? 'rounded-t-md border-[#0066D6] bg-[#E5F2FF] text-[#0066D6] dark:border-[#64B5FF] dark:bg-[#1D4669] dark:text-[#9ACFFF]'
              : 'border-[#8CA5BA] text-[#516B7E] dark:border-[#4B6B86] dark:text-[#9AC0DC]'
          }`}
        >
          <span>({blankNum})</span>
          <span className="inline-block w-8" aria-hidden="true" />
        </span>
      );
    }

    const targetMatch = part.match(/^\[\[([^\]]+)\]\]$/);
    if (targetMatch) {
      const word = targetMatch[1];
      const isFocused =
        options?.activeTargetWord &&
        options.activeTargetWord.toLowerCase() === word.toLowerCase();
      return (
        <mark
          key={idx}
          className={`rounded-sm px-1 underline decoration-2 underline-offset-4 ${
            isFocused
              ? 'bg-[#FFF3D1] font-bold text-[#7A3F06] decoration-[#D97706] dark:bg-[#4A3516] dark:text-[#FFE09E] dark:decoration-[#FBBF24]'
              : 'bg-transparent text-inherit decoration-[#0066D6] dark:decoration-[#64B5FF]'
          }`}
        >
          {word}
        </mark>
      );
    }

    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function getCleanPassageHeading(q: ArshadExtractedQuestion): string {
  if (!q.passageTitleEn) return 'Reading Passage';
  return q.passageTitleEn.replace(/^\d+\s+/, '');
}

/**
 * Redesigned hybrid native English card piloted for 1405 English (Q1–Q25).
 * Displays clean LTR academic typography, structured directions, active-blank / target-word cues,
 * a theme-adapted official passage panel when applicable, a collapsed Persian helper note (no spoilers),
 * and a collapsed comparison toggle pointing to the original scanned booklet excerpt.
 */
export const NativeEnglishExamCard: React.FC<NativeEnglishExamCardProps> = ({
  q,
  pdfUrl,
  fa,
  defaultOpenPassage = true,
}) => {
  const num = (val: number | string) => toLocaleDigits(val, fa);
  const isCloze = typeof q.englishBlankNumber === 'number';
  const hasNativePassageBody = Boolean(q.passageBodyEn && q.passageBodyEn.length > 0);
  const hasOfficialScanToggle = Boolean(q.figureBand || q.passageCrop);
  const resolvedTranslationFa = resolveOfficialEnglishTranslationFa(q) ?? q.promptFa;
  const resolvedPassageFa = resolveOfficialPassageTranslationFa(q);

  return (
    <div className="mt-3.5 space-y-3" data-testid={`native-en-card-${q.id}`}>
      {/* Authentic LTR Question Sheet Block */}
      <div
        dir="ltr" lang="en"
        className="overflow-hidden rounded-2xl border border-[#D5E3EE] bg-[#FCFDFF] dark:border-[#244766] dark:bg-[#0E2438]"
      >
        {/* Top Part Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5EFF6] bg-[#F2F6FA] px-4 py-2 dark:border-[#244766] dark:bg-[#173B59]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#173B59] dark:text-[#9ACFFF]">
              <Sparkles className="h-3 w-3 text-[#0066D6] dark:text-[#64B5FF]" />
              <span>{q.englishPartLabel ?? 'English Exam'}</span>
            </span>
            {q.englishBlankNumber !== undefined && (
              <span className="rounded-md bg-[#0066D6] px-2 py-0.5 text-[10px] font-extrabold text-white tabular-nums dark:bg-[#64B5FF] dark:text-[#0C2133]">
                Blank ({q.englishBlankNumber})
              </span>
            )}
            {q.englishTargetWord && (
              <span className="rounded-md bg-[#FFF3D1] px-2 py-0.5 text-[10px] font-extrabold text-[#85460B] dark:bg-[#4A3516] dark:text-[#FFE09E]">
                Target: “{q.englishTargetWord}”
              </span>
            )}
          </div>
          <span className="text-[11px] font-bold text-[#516B7E] tabular-nums dark:text-[#9AC0DC]">
            {q.bookletCode} · Q{q.questionNumber} · p.{q.pdfPage}
          </span>
        </div>

        {/* Directions line */}
        {q.englishDirectionsEn && (
          <details open={!!q.passageCrop || isCloze}
            className="border-b border-dashed border-[#D5E3EE] bg-[#F8FAFC] px-4 text-[#405B70] dark:border-[#244766] dark:bg-[#102B42]/70 dark:text-[#A9C6DE]">
            <summary className="font-bold leading-[44px] text-[#173B59] dark:text-[#DCEBF7]">Directions</summary>
            <p className="pb-3 italic">{q.englishDirectionsEn}</p>
          </details>
        )}

        {/* Theme-Adapted Reading / Cloze Passage (Open by default) */}
        {q.passageCrop && (
          <details
            open={defaultOpenPassage}
            className="border-b border-[#E5EFF6] bg-white px-4 py-3 dark:border-[#244766] dark:bg-[#0E2438]"
          >
            <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                <span>{getCleanPassageHeading(q)}</span>
              </span>
              <span className="text-[11px] font-semibold text-[#516B7E] dark:text-[#9AC0DC]">
                {fa ? 'نمایش / بستن متن' : 'Toggle passage'}
              </span>
            </summary>

            {hasNativePassageBody ? (
              <div className="mt-3 space-y-3 text-[#1A2F42] dark:text-[#E6EDF3]">
                {q.passageBodyEn!.map((paragraph, pIdx) => (
                  <p key={pIdx} className="indent-6">
                    {renderExamRichText(paragraph, {
                      activeTargetWord: q.englishTargetWord,
                      activeBlankNumber: q.englishBlankNumber,
                    })}
                  </p>
                ))}
              </div>
            ) : (
              <div className="mt-2.5 space-y-1">
                <ArshadPdfCrop
                  pdfUrl={pdfUrl}
                  pdfPage={q.passageCrop.pdfPage}
                  figureBand={q.passageCrop.band}
                  variant="paper"
                  caption={`${getCleanPassageHeading(q)} · p.${q.passageCrop.pdfPage}`}
                  fa={fa}
                />
                {q.passageCrop.pdfPage2 && q.passageCrop.band2 && (
                  <ArshadPdfCrop
                    pdfUrl={pdfUrl}
                    pdfPage={q.passageCrop.pdfPage2}
                    figureBand={q.passageCrop.band2}
                    variant="paper"
                    caption={`${getCleanPassageHeading(q)} (continued) · p.${q.passageCrop.pdfPage2}`}
                    fa={fa}
                  />
                )}
              </div>
            )}

            {fa && q.passageSummaryFa && (
              <details className="mt-2.5 rounded-xl border border-[#E5EFF6] bg-[#F8FAFC] px-3 py-2 dark:border-[#244766] dark:bg-[#13314B]" dir="rtl">
                <summary className="cursor-pointer text-[11px] font-bold text-[#516B7E] dark:text-[#9AC0DC]">
                  خلاصهٔ موضوع متن به فارسی
                </summary>
                <p className="mt-1.5 text-xs font-medium leading-6 text-[#355269] dark:text-[#CFE1EF]">
                  {q.passageSummaryFa}
                </p>
              </details>
            )}
          </details>
        )}

        {/* English Question Stem */}
        <div className="px-4 py-4 sm:px-5">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-7 min-w-[2.1rem] shrink-0 items-center justify-center rounded-lg bg-[#173B59] px-1.5 text-xs font-extrabold text-white tabular-nums dark:bg-[#1F4E75]">
              {q.questionNumber}–
            </span>
            <p
              className="min-w-0 flex-1 font-semibold text-[#102B42] dark:text-[#F1F6FB]"
            >
              {renderExamRichText(q.englishStemEn ?? q.promptEn, {
                activeTargetWord: q.englishTargetWord,
                activeBlankNumber: q.englishBlankNumber,
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Subtle Secondary Utilities: On-Demand Persian Translation (no spoilers) + Official Scan Verification */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {resolvedTranslationFa && (
          <details
            data-testid={`official-en-translation-${q.id}`}
            className={`rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3 py-2 dark:border-[#244766] dark:bg-[#13314B] ${
              hasOfficialScanToggle ? '' : 'sm:col-span-2'
            }`}
          >
            <summary className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#355269] dark:text-[#B8D2E8]">
              <Languages className="h-3.5 w-3.5 shrink-0 text-[#0066D6] dark:text-[#64B5FF]" />
              <span>{fa ? 'نمایش ترجمه فارسی سؤال' : 'Show Persian Translation'}</span>
            </summary>
            <div className="mt-2 space-y-2 text-right" dir="rtl">
              <p className="text-xs font-medium leading-7 text-[#102B42] dark:text-[#E6EDF3]">
                {resolvedTranslationFa}
              </p>
              {resolvedPassageFa && resolvedPassageFa.length > 0 && (
                <div className="space-y-1 border-t border-[#E5EFF6] pt-2 text-[11px] font-medium leading-6 text-[#355269] dark:border-[#1E3B56] dark:text-[#CFE1EF]">
                  {resolvedPassageFa.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              )}
            </div>
          </details>
        )}

        {hasOfficialScanToggle && (
          <details
            className={`rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3 py-2 dark:border-[#244766] dark:bg-[#13314B] ${
              resolvedTranslationFa ? '' : 'sm:col-span-2'
            }`}
          >
            <summary className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#516B7E] dark:text-[#9AC0DC]">
              <FileCheck2 className="h-3.5 w-3.5 shrink-0 text-[#0066D6] dark:text-[#64B5FF]" />
              <span>
                {fa ? 'تطبیق با نسخهٔ رسمی دفترچه' : 'Compare with official booklet'}
              </span>
            </summary>
            <div className="mt-2 space-y-2">
              {q.figureBand && (
                <ArshadPdfCrop
                  pdfUrl={pdfUrl}
                  pdfPage={q.pdfPage}
                  figureBand={q.figureBand}
                  caption={
                    fa
                      ? `اسکن رسمی دفترچه ${q.bookletCode} · سؤال ${num(q.questionNumber)} (صفحه ${num(q.pdfPage)})`
                      : `Official Booklet ${q.bookletCode} Scan · Q${q.questionNumber} (Page ${q.pdfPage})`
                  }
                  fa={fa}
                />
              )}
              {q.passageCrop && (
                <ArshadPdfCrop
                  pdfUrl={pdfUrl}
                  pdfPage={q.passageCrop.pdfPage}
                  figureBand={q.passageCrop.band}
                  caption={
                    fa
                      ? `اسکن متن رسمی · صفحه ${num(q.passageCrop.pdfPage)}`
                      : `Official Passage Scan · Page ${q.passageCrop.pdfPage}`
                  }
                  fa={fa}
                />
              )}
              {q.passageCrop?.pdfPage2 && q.passageCrop?.band2 && (
                <ArshadPdfCrop
                  pdfUrl={pdfUrl}
                  pdfPage={q.passageCrop.pdfPage2}
                  figureBand={q.passageCrop.band2}
                  caption={
                    fa
                      ? `ادامهٔ اسکن متن رسمی · صفحه ${num(q.passageCrop.pdfPage2)}`
                      : `Official Passage Scan (cont.) · Page ${q.passageCrop.pdfPage2}`
                  }
                  fa={fa}
                />
              )}
            </div>
          </details>
        )}
      </div>

      {/* Tiny accessibility note for screen readers / keyboard users when cloze question */}
      {isCloze && (
        <div className="sr-only">
          Select the choice that completes blank {q.englishBlankNumber} in the passage above.
        </div>
      )}
    </div>
  );
};
