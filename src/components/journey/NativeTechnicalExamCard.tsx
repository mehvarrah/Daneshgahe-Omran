import React from 'react';
import { FileCheck2, Layers, Sparkles } from 'lucide-react';
import type { ArshadExtractedQuestion } from '../../data/arshad_1264_questions';
import { toLocaleDigits } from '../../lib/journey/arshad_1264_engine';
import { RichMathText } from '../TextbookMath';
import { ArshadPdfCrop } from './ArshadPdfCrop';
import { renderGeotech1405Diagram } from './Geotech1405Diagrams';
import { renderMathSolids1405Diagram } from './MathSolids1405Diagrams';
import { renderFluidsDesign1405Diagram } from './FluidsDesign1405Diagrams';
import { renderSolids1404Diagram } from './Solids1404Diagrams';
import { renderGeoFluidsDesign1404Diagram } from './GeoFluidsDesign1404Diagrams';
import { renderSolids1402Diagram } from './Solids1402Diagrams';
import { renderGeoFluids1402Diagram } from './GeoFluids1402Diagrams';
import { renderDesign1402Diagram } from './Design1402Diagrams';
import { renderSolids1403Diagram } from './Solids1403Diagrams';
import { renderGeoFluids1403Diagram } from './GeoFluids1403Diagrams';
import { renderDesign1403Diagram } from './Design1403Diagrams';
import { renderSolids1401Diagram } from './Solids1401Diagrams';
import { renderGeoFluids1401Diagram } from './GeoFluids1401Diagrams';
import { renderDesign1401Diagram } from './Design1401Diagrams';
import { renderSolids1400Diagram } from './Solids1400Diagrams';
import { renderGeoFluids1400Diagram } from './GeoFluids1400Diagrams';
import { renderDesign1400Diagram } from './Design1400Diagrams';

interface NativeTechnicalExamCardProps {
  q: ArshadExtractedQuestion;
  pdfUrl: string;
  fa: boolean;
}

/**
 * Clean redesigned Persian technical exam card for Arshad 1264 (Years 1400–1405).
 * Replaces cluttered raw booklet crops with a crisp topic header, formatted RTL problem statement with KaTeX math,
 * a mathematically drawn vector SVG diagram (when applicable), and a collapsed official-scan verification toggle.
 */
export const NativeTechnicalExamCard: React.FC<NativeTechnicalExamCardProps> = ({
  q,
  pdfUrl,
  fa,
}) => {
  const num = (val: number | string) => toLocaleDigits(val, fa);
  const customDiagram =
    renderGeotech1405Diagram(q.nativeDiagramId, fa) ??
    renderMathSolids1405Diagram(q.nativeDiagramId, fa) ??
    renderFluidsDesign1405Diagram(q.nativeDiagramId, fa) ??
    renderSolids1404Diagram(q.nativeDiagramId, fa) ??
    renderGeoFluidsDesign1404Diagram(q.nativeDiagramId, fa) ??
    renderSolids1402Diagram(q.nativeDiagramId, fa) ??
    renderGeoFluids1402Diagram(q.nativeDiagramId, fa) ??
    renderDesign1402Diagram(q.nativeDiagramId, fa) ??
    renderSolids1403Diagram(q.nativeDiagramId, fa) ??
    renderGeoFluids1403Diagram(q.nativeDiagramId, fa) ??
    renderDesign1403Diagram(q.nativeDiagramId, fa) ??
    renderSolids1401Diagram(q.nativeDiagramId, fa) ??
    renderGeoFluids1401Diagram(q.nativeDiagramId, fa) ??
    renderDesign1401Diagram(q.nativeDiagramId, fa) ??
    renderSolids1400Diagram(q.nativeDiagramId, fa) ??
    renderGeoFluids1400Diagram(q.nativeDiagramId, fa) ??
    renderDesign1400Diagram(q.nativeDiagramId, fa);

  return (
    <div
      className="mt-3.5 space-y-3"
      data-testid={`native-tech-card-${q.id}`}
      data-ifi-faculty={q.facultyId}
    >
      <div className="overflow-hidden rounded-2xl border border-[#D5E3EE] bg-[#FCFDFF] dark:border-[#244766] dark:bg-[#0E2438]">
        {/* Top Topic Header Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5EFF6] bg-[#F2F6FA] px-4 py-2 dark:border-[#244766] dark:bg-[#173B59]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#173B59] dark:text-[#9ACFFF]">
              <Layers className="h-3.5 w-3.5 text-[#0066D6] dark:text-[#64B5FF]" />
              <span>{q.techTopic ?? (fa ? `آزمون ارشد عمران ${num(q.year)}` : `Civil Engineering ${q.year}`)}</span>
            </span>
            {customDiagram && (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#E5F2FF] px-2 py-0.5 text-[10px] font-extrabold text-[#0066D6] dark:bg-[#1D4669] dark:text-[#9ACFFF]">
                <Sparkles className="h-2.5 w-2.5" />
                <span>{fa ? 'شکل بازطراحی‌شده' : 'Vector Diagram'}</span>
              </span>
            )}
          </div>
          <span className="text-[11px] font-bold text-[#516B7E] tabular-nums dark:text-[#9AC0DC]" dir="ltr">
            {q.bookletCode} · Q{q.questionNumber} · p.{q.pdfPage}
          </span>
        </div>

        {/* Problem Statement (RTL Persian + KaTeX Math) */}
        <div className="px-4 py-4 sm:px-5">
          <div
            className="text-[15px] font-bold leading-[2] text-[#102B42] dark:text-[#F1F6FB] sm:text-base"
            dir={fa ? 'rtl' : 'ltr'}
          >
            <RichMathText text={fa ? q.promptFa : q.promptEn} />
          </div>

          {/* Crisp Vector SVG Diagram (when question has a redesigned figure) */}
          {customDiagram && (
            <figure className="mt-4 overflow-hidden rounded-2xl border border-[#D5E3EE] bg-white p-3 sm:p-4 dark:border-[#244766] dark:bg-[#0B1F30]">
              {customDiagram}
              <figcaption className="mt-2 border-t border-[#EEF4F7] pt-2 text-center text-[11px] font-semibold text-[#516B7E] dark:border-[#1E3952] dark:text-[#9AC0DC]">
                {fa
                  ? `شکل بازطراحی‌شده مطابق دفترچه رسمی ${q.bookletCode} · سؤال ${num(q.questionNumber)} (صفحه ${num(q.pdfPage)})`
                  : `Redrawn diagram matching Booklet ${q.bookletCode} · Q${q.questionNumber} (Page ${q.pdfPage})`}
              </figcaption>
            </figure>
          )}
        </div>
      </div>

      {/* Collapsed Secondary Verification: Compare with Original Sanjesh Scan */}
      {q.figureBand && (
        <details className="rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3 py-2 dark:border-[#244766] dark:bg-[#13314B]">
          <summary className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#516B7E] dark:text-[#9AC0DC]">
            <FileCheck2 className="h-3.5 w-3.5 shrink-0 text-[#0066D6] dark:text-[#64B5FF]" />
            <span>{fa ? 'تطبیق با نسخهٔ رسمی دفترچه' : 'Compare with official booklet'}</span>
          </summary>
          <div className="mt-2">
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
          </div>
        </details>
      )}
    </div>
  );
};
