import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Loader2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import { toLocaleDigits } from '../../lib/journey/arshad_1264_engine';

interface PdfBookletCanvasViewerProps {
  pdfUrl: string;
  page: number;
  onPageChange: (nextPage: number) => void;
  totalPagesHint: number;
  fa: boolean;
  downloadName: string;
}

const ZOOM_STEPS = [0.75, 1, 1.25, 1.5, 1.85] as const;

let pdfjsPromise: Promise<typeof import('pdfjs-dist/legacy/build/pdf.mjs')> | null = null;

async function getPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import('pdfjs-dist/legacy/build/pdf.mjs')
      .then((mod) => {
        mod.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
        return mod;
      })
      .catch((err) => {
        pdfjsPromise = null;
        throw err;
      });
  }
  return pdfjsPromise;
}

export const PdfBookletCanvasViewer: React.FC<PdfBookletCanvasViewerProps> = ({
  pdfUrl,
  page,
  onPageChange,
  totalPagesHint,
  fa,
  downloadName,
}) => {
  const t = useCallback((faText: string, enText: string) => (fa ? faText : enText), [fa]);
  const num = useCallback((v: number | string) => toLocaleDigits(v, fa), [fa]);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const docRef = useRef<PDFDocumentProxy | null>(null);
  const loadingTaskRef = useRef<{ destroy: () => Promise<void> } | null>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);

  const [docReadyUrl, setDocReadyUrl] = useState<string | null>(null);
  const [numPages, setNumPages] = useState<number>(totalPagesHint);
  const [zoomIdx, setZoomIdx] = useState<number>(1); // 1.0 = Fit Width
  const [containerWidth, setContainerWidth] = useState<number>(680);
  const [loadingDoc, setLoadingDoc] = useState<boolean>(true);
  const [renderingPage, setRenderingPage] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const zoom = ZOOM_STEPS[zoomIdx];
  const safePage = Math.max(1, Math.min(page, Math.max(1, numPages)));

  // Track container width cleanly via ResizeObserver for crisp fit-to-width scaling
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateWidth = () => {
      const next = Math.max(280, Math.floor(el.clientWidth - 24));
      setContainerWidth((prev) => (Math.abs(prev - next) >= 12 ? next : prev));
    };
    updateWidth();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Load PDF document when pdfUrl changes
  useEffect(() => {
    let cancelled = false;
    setLoadingDoc(true);
    setErrorMsg(null);
    setDocReadyUrl(null);

    docRef.current = null;
    const prevTask = loadingTaskRef.current;
    loadingTaskRef.current = null;
    if (prevTask) {
      void prevTask.destroy().catch(() => undefined);
    }

    void (async () => {
      try {
        const pdfjs = await getPdfJs();
        const loadingTask = pdfjs.getDocument({ url: pdfUrl });
        loadingTaskRef.current = loadingTask;
        const pdfDoc = await loadingTask.promise;
        if (cancelled) {
          void loadingTask.destroy().catch(() => undefined);
          return;
        }
        docRef.current = pdfDoc;
        setNumPages(pdfDoc.numPages);
        setDocReadyUrl(pdfUrl);
        setLoadingDoc(false);
      } catch (err) {
        if (cancelled) return;
        console.error('Failed to load PDF booklet:', err);
        setErrorMsg(
          t(
            'بارگذاری مستقیم دفترچه با خطا مواجه شد. می‌توانید فایل اصلی را دانلود یا در تب جدید باز کنید.',
            'Could not render booklet inline. Please download or open the original PDF.'
          )
        );
        setLoadingDoc(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [pdfUrl, t]);

  // Cleanup PDF document and canvas backing store on unmount
  useEffect(() => {
    const canvasEl = canvasRef.current;
    return () => {
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // ignore
        }
      }
      docRef.current = null;
      if (loadingTaskRef.current) {
        void loadingTaskRef.current.destroy().catch(() => undefined);
        loadingTaskRef.current = null;
      }
      if (canvasEl) {
        canvasEl.width = 0;
        canvasEl.height = 0;
      }
    };
  }, []);

  // Render active page to high-DPI canvas whenever doc/page/zoom/width changes
  useEffect(() => {
    const pdfDoc = docRef.current;
    const canvas = canvasRef.current;
    if (!pdfDoc || !canvas || docReadyUrl !== pdfUrl) return;

    let cancelled = false;
    setRenderingPage(true);

    if (renderTaskRef.current) {
      try {
        renderTaskRef.current.cancel();
      } catch {
        // ignore cancellation
      }
      renderTaskRef.current = null;
    }

    void (async () => {
      try {
        const pdfPage = await pdfDoc.getPage(safePage);
        if (cancelled) return;

        const baseViewport = pdfPage.getViewport({ scale: 1 });
        const fitScale = containerWidth / baseViewport.width;
        const cssScale = Math.max(0.4, fitScale * zoom);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const cssViewport = pdfPage.getViewport({ scale: cssScale });
        const renderViewport = pdfPage.getViewport({ scale: cssScale * dpr });

        canvas.width = Math.floor(renderViewport.width);
        canvas.height = Math.floor(renderViewport.height);
        canvas.style.width = `${Math.floor(cssViewport.width)}px`;
        canvas.style.height = `${Math.floor(cssViewport.height)}px`;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const task = pdfPage.render({
          canvasContext: ctx,
          viewport: renderViewport,
          canvas,
        });
        renderTaskRef.current = task;
        await task.promise;
        if (!cancelled) {
          setRenderingPage(false);
        }
      } catch (err) {
        if (cancelled) return;
        const name = (err as { name?: string })?.name;
        if (name === 'RenderingCancelledException') return;
        console.error('Failed to render PDF page:', err);
        setRenderingPage(false);
      }
    })();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // ignore
        }
        renderTaskRef.current = null;
      }
    };
  }, [docReadyUrl, pdfUrl, safePage, zoom, containerWidth]);

  const PrevIcon = fa ? ChevronRight : ChevronLeft;
  const NextIcon = fa ? ChevronLeft : ChevronRight;

  return (
    <div className="flex flex-1 flex-col">
      {/* Page & Zoom Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D5E3EE] bg-[#F2F6FA] px-3 py-2 dark:border-[#244766] dark:bg-[#173B59]">
        {/* Page Navigation */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
            aria-label={t('صفحه قبل', 'Previous page')}
            data-testid="pdf-prev-page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E3EE] bg-white text-[#102B42] transition-colors hover:border-[#0066D6] disabled:opacity-40 dark:border-[#244766] dark:bg-[#102B42] dark:text-[#E6EDF3]"
          >
            <PrevIcon className="h-4 w-4" />
          </button>

          <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#102B42] dark:text-[#E6EDF3]">
            <span>{t('صفحه', 'Page')}</span>
            <select
              value={safePage}
              onChange={(e) => onPageChange(Number(e.target.value))}
              aria-label={t('انتخاب شماره صفحه', 'Select page number')}
              data-testid="pdf-page-select"
              className="h-8 rounded-lg border border-[#D5E3EE] bg-white px-2 text-xs font-extrabold tabular-nums text-[#0066D6] dark:border-[#244766] dark:bg-[#102B42] dark:text-[#64B5FF]"
            >
              {Array.from({ length: Math.max(1, numPages) }, (_, idx) => idx + 1).map((p) => (
                <option key={p} value={p}>
                  {num(p)}
                </option>
              ))}
            </select>
            <span className="text-[#516B7E] tabular-nums dark:text-[#9AC0DC]">
              {t(`از ${num(numPages)}`, `/ ${numPages}`)}
            </span>
          </label>

          <button
            type="button"
            disabled={safePage >= numPages}
            onClick={() => onPageChange(safePage + 1)}
            aria-label={t('صفحه بعد', 'Next page')}
            data-testid="pdf-next-page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E3EE] bg-white text-[#102B42] transition-colors hover:border-[#0066D6] disabled:opacity-40 dark:border-[#244766] dark:bg-[#102B42] dark:text-[#E6EDF3]"
          >
            <NextIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={zoomIdx <= 0}
            onClick={() => setZoomIdx((i) => Math.max(0, i - 1))}
            aria-label={t('کوچک‌نمایی', 'Zoom out')}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E3EE] bg-white text-[#102B42] transition-colors hover:border-[#0066D6] disabled:opacity-40 dark:border-[#244766] dark:bg-[#102B42] dark:text-[#E6EDF3]"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[44px] text-center text-xs font-extrabold tabular-nums text-[#516B7E] dark:text-[#9AC0DC]">
            {num(Math.round(zoom * 100))}%
          </span>
          <button
            type="button"
            disabled={zoomIdx >= ZOOM_STEPS.length - 1}
            onClick={() => setZoomIdx((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))}
            aria-label={t('بزرگ‌نمایی', 'Zoom in')}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E3EE] bg-white text-[#102B42] transition-colors hover:border-[#0066D6] disabled:opacity-40 dark:border-[#244766] dark:bg-[#102B42] dark:text-[#E6EDF3]"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Scrollable High-DPI Canvas Stage */}
      <div
        ref={containerRef}
        className="relative flex h-[560px] w-full flex-col items-center overflow-auto bg-[#E5EFF6] p-3 dark:bg-[#0C2133] lg:h-[690px]"
        data-testid="pdf-canvas-stage"
      >
        {errorMsg ? (
          <div className="m-auto max-w-sm space-y-3 rounded-2xl border border-[#D5E3EE] bg-white p-5 text-center dark:border-[#244766] dark:bg-[#102B42]">
            <p className="text-sm font-bold text-[#102B42] dark:text-[#E6EDF3]">{errorMsg}</p>
            <div className="flex flex-wrap justify-center gap-2">
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0066D6] px-3.5 py-2 text-xs font-bold text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>{t('باز کردن PDF', 'Open PDF')}</span>
              </a>
              <a
                href={pdfUrl}
                download={downloadName}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-white px-3.5 py-2 text-xs font-bold text-[#102B42]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{t('دانلود فایل', 'Download')}</span>
              </a>
            </div>
          </div>
        ) : (
          <>
            {(loadingDoc || renderingPage) && (
              <div className="pointer-events-none sticky top-2 z-20 inline-flex items-center gap-2 rounded-xl bg-[#173B59]/92 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>
                  {loadingDoc
                    ? t('در حال بارگذاری دفترچه رسمی...', 'Loading official booklet...')
                    : t(`رندر صفحه ${num(safePage)}...`, `Rendering page ${safePage}...`)}
                </span>
              </div>
            )}
            <canvas
              ref={canvasRef}
              data-testid="pdf-booklet-canvas"
              className="mx-auto rounded-lg bg-white shadow-[0_6px_24px_rgba(15,35,55,0.14)]"
            />
          </>
        )}
      </div>

      {/* Bottom Quick Pager for Smooth Study Reading */}
      <div className="flex items-center justify-between border-t border-[#D5E3EE] bg-[#F2F6FA] px-4 py-2 text-xs font-bold text-[#516B7E] dark:border-[#244766] dark:bg-[#173B59] dark:text-[#9AC0DC]">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 transition-colors hover:text-[#0066D6] disabled:opacity-40"
        >
          <PrevIcon className="h-4 w-4" />
          <span>{t('صفحهٔ قبل', 'Previous')}</span>
        </button>
        <span className="tabular-nums">
          {t(`صفحه ${num(safePage)} از ${num(numPages)}`, `Page ${safePage} of ${numPages}`)}
        </span>
        <button
          type="button"
          disabled={safePage >= numPages}
          onClick={() => onPageChange(safePage + 1)}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 transition-colors hover:text-[#0066D6] disabled:opacity-40"
        >
          <span>{t('صفحهٔ بعد', 'Next')}</span>
          <NextIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
