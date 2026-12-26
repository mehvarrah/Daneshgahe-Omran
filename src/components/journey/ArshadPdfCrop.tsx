import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, FileImage, Loader2, X, ZoomIn } from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';

interface ArshadPdfCropProps {
  pdfUrl: string;
  pdfPage: number;
  /** Vertical [topRatio, bottomRatio] slice (0..1) of the PDF page */
  figureBand: readonly [number, number];
  caption: string;
  fa: boolean;
  /** 'paper' removes outer chrome and adapts colors seamlessly for Light/Dark reading cards */
  variant?: 'default' | 'paper';
  /** Optional custom horizontal [leftRatio, rightRatio] crop */
  horizontalBand?: readonly [number, number];
}

type PdfJsLegacyModule = typeof import('pdfjs-dist/legacy/build/pdf.mjs');

let pdfjsPromise: Promise<PdfJsLegacyModule> | null = null;
const docCache = new Map<string, Promise<PDFDocumentProxy>>();
const pageCanvasCache = new Map<string, Promise<HTMLCanvasElement>>();
const MAX_CACHED_PAGES = 18;

async function loadPdfJs(): Promise<PdfJsLegacyModule> {
  if (!pdfjsPromise) {
    pdfjsPromise = import('pdfjs-dist/legacy/build/pdf.mjs')
      .then((pdfjs) => {
        pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
        return pdfjs;
      })
      .catch((err) => {
        pdfjsPromise = null;
        throw err;
      });
  }
  return pdfjsPromise;
}

async function getCachedPdfDoc(pdfUrl: string): Promise<PDFDocumentProxy> {
  let cached = docCache.get(pdfUrl);
  if (!cached) {
    cached = loadPdfJs()
      .then((pdfjs) => pdfjs.getDocument({ url: pdfUrl }).promise as Promise<PDFDocumentProxy>)
      .catch((err) => {
        docCache.delete(pdfUrl);
        throw err;
      });
    docCache.set(pdfUrl, cached);
  }
  return cached;
}

function getRenderedPageCanvas(pdfUrl: string, pdfPage: number, scale: number): Promise<HTMLCanvasElement> {
  const key = `${pdfUrl}#p${pdfPage}@${scale.toFixed(2)}`;
  const existing = pageCanvasCache.get(key);
  if (existing) return existing;

  const task = (async () => {
    const doc = await getCachedPdfDoc(pdfUrl);
    const clampedPage = Math.max(1, Math.min(doc.numPages, pdfPage));
    const page = await doc.getPage(clampedPage);
    const viewport = page.getViewport({ scale });

    const offscreen = document.createElement('canvas');
    offscreen.width = Math.ceil(viewport.width);
    offscreen.height = Math.ceil(viewport.height);
    const offCtx = offscreen.getContext('2d');
    if (!offCtx) throw new Error('Canvas 2D context unavailable');
    offCtx.fillStyle = '#ffffff';
    offCtx.fillRect(0, 0, offscreen.width, offscreen.height);

    await page.render({ canvasContext: offCtx, viewport, canvas: offscreen }).promise;
    return offscreen;
  })().catch((err) => {
    pageCanvasCache.delete(key);
    throw err;
  });

  if (pageCanvasCache.size >= MAX_CACHED_PAGES) {
    const oldestKey = pageCanvasCache.keys().next().value;
    if (oldestKey) pageCanvasCache.delete(oldestKey);
  }
  pageCanvasCache.set(key, task);
  return task;
}

export const ArshadPdfCrop: React.FC<ArshadPdfCropProps> = ({
  pdfUrl,
  pdfPage,
  figureBand,
  caption,
  fa,
  variant = 'default',
  horizontalBand,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [fullPage, setFullPage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [zoomSrc, setZoomSrc] = useState<string | null>(null);

  const isPaper = variant === 'paper' && !fullPage;
  const topRatio = fullPage ? 0.04 : Math.max(0, Math.min(0.95, figureBand[0]));
  const bottomRatio = fullPage ? 0.96 : Math.max(topRatio + 0.05, Math.min(1, figureBand[1]));
  const leftRatio = !fullPage && horizontalBand ? Math.max(0, Math.min(0.45, horizontalBand[0])) : 0.04;
  const rightRatio = !fullPage && horizontalBand ? Math.max(leftRatio + 0.2, Math.min(1, horizontalBand[1])) : 0.96;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setFailed(false);

    (async () => {
      try {
        const scale = fullPage ? 1.5 : variant === 'paper' ? 2.2 : 1.9;
        const offscreen = await getRenderedPageCanvas(pdfUrl, pdfPage, scale);
        if (cancelled) return;

        const sy = Math.floor(offscreen.height * topRatio);
        const sh = Math.max(40, Math.floor(offscreen.height * (bottomRatio - topRatio)));
        const sx = Math.floor(offscreen.width * leftRatio);
        const sw = Math.floor(offscreen.width * (rightRatio - leftRatio));

        const target = canvasRef.current;
        if (!target) return;
        target.width = sw;
        target.height = sh;
        const ctx = target.getContext('2d');
        if (!ctx) return;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, sw, sh);
        ctx.drawImage(offscreen, sx, sy, sw, sh, 0, 0, sw, sh);
        setLoading(false);
      } catch {
        if (!cancelled) {
          setFailed(true);
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [pdfUrl, pdfPage, topRatio, bottomRatio, leftRatio, rightRatio, fullPage, variant]);

  const openZoom = () => {
    const target = canvasRef.current;
    if (!target || loading) return;
    try {
      setZoomSrc(target.toDataURL('image/png'));
      dialogRef.current?.showModal();
    } catch {
      // Ignore if canvas cannot export
    }
  };

  const closeZoom = () => {
    if (dialogRef.current?.open) dialogRef.current.close();
    setZoomSrc(null);
  };

  const zoomDialog = (
    <dialog
      ref={dialogRef}
      className="m-auto max-h-[92dvh] w-[min(96vw,1080px)] overflow-hidden rounded-3xl border border-[#D5E3EE] bg-white p-0 text-[#102B42] shadow-2xl backdrop:bg-[#041937]/75 dark:border-[#244766] dark:bg-[#102B42] dark:text-[#E6EDF3]"
      data-testid="arshad-pdf-zoom-dialog"
      onCancel={() => setZoomSrc(null)}
      onClick={(e) => {
        if (e.target === dialogRef.current) closeZoom();
      }}
    >
      <div className="flex items-center justify-between gap-3 border-b border-[#E5EFF6] bg-[#F2F6FA] px-4 py-2.5 dark:border-[#244766] dark:bg-[#173B59]">
        <span className="inline-flex min-w-0 items-center gap-2 text-xs font-extrabold text-[#102B42] dark:text-[#E6EDF3] sm:text-sm">
          <ZoomIn className="h-4 w-4 shrink-0 text-[#0066D6] dark:text-[#64B5FF]" />
          <span className="truncate">{caption}</span>
        </span>
        <button
          type="button"
          onClick={closeZoom}
          data-testid="arshad-pdf-zoom-close"
          aria-label={fa ? 'بستن نمای بزرگ' : 'Close zoom view'}
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-[#D5E3EE] bg-white text-[#102B42] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#102B42] dark:text-[#E6EDF3]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="max-h-[calc(92dvh-68px)] overflow-auto bg-white p-3 sm:p-5">
        {zoomSrc && (
          <img
            src={zoomSrc}
            alt={caption}
            className="mx-auto h-auto w-full max-w-none rounded-lg sm:w-auto sm:max-w-full"
          />
        )}
      </div>
    </dialog>
  );

  if (failed) {
    return (
      <div className="my-3 flex items-center justify-between gap-2 rounded-xl border border-[#D5E3EE] bg-[#F2F6FA] px-3 py-2 text-xs font-semibold text-[#516B7E] dark:border-[#244766] dark:bg-[#173B59] dark:text-[#9AC0DC]">
        <span className="inline-flex items-center gap-1.5">
          <FileImage className="h-4 w-4" />
          {caption}
        </span>
        <a
          href={`${pdfUrl}#page=${pdfPage}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#0066D6] underline dark:text-[#64B5FF]"
        >
          {fa ? 'باز کردن شکل در دفترچه' : 'Open figure in PDF'}
        </a>
      </div>
    );
  }

  if (isPaper) {
    return (
      <div className="relative flex min-h-[72px] items-center justify-center overflow-hidden rounded-xl bg-white px-1 py-2 dark:bg-[#0E2438]">
        {!loading && (
          <button
            type="button"
            onClick={openZoom}
            data-testid="arshad-pdf-zoom-btn"
            aria-label={fa ? 'بزرگ‌نمایی متن رسمی' : 'Zoom official passage'}
            className="absolute end-2 top-2 z-10 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#D5E3EE]/80 bg-white/90 text-[#0066D6] shadow-sm transition-colors hover:bg-white dark:border-[#244766] dark:bg-[#102B42]/90 dark:text-[#64B5FF]"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
        )}
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/85 text-xs font-semibold text-[#516B7E] dark:bg-[#0E2438]/90 dark:text-[#9AC0DC]">
            <Loader2 className="me-1.5 h-4 w-4 animate-spin text-[#0066D6] dark:text-[#64B5FF]" />
            <span>{fa ? 'در حال بارگذاری متن…' : 'Loading passage…'}</span>
          </div>
        )}
        <canvas
          ref={canvasRef}
          aria-label={caption}
          className="h-auto w-full max-w-full contrast-[1.06] mix-blend-multiply dark:invert dark:hue-rotate-180 dark:contrast-[0.94] dark:brightness-[1.05] dark:mix-blend-screen"
        />
        {zoomDialog}
      </div>
    );
  }

  return (
    <figure className="my-3 overflow-hidden rounded-2xl border border-[#D5E3EE] bg-white dark:border-[#244766] dark:bg-[#102B42]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5EFF6] bg-[#F2F6FA] px-3 py-1.5 text-xs font-bold text-[#516B7E] dark:border-[#244766] dark:bg-[#173B59] dark:text-[#9AC0DC]">
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <FileImage className="h-3.5 w-3.5 shrink-0 text-[#0066D6] dark:text-[#64B5FF]" />
          <span className="truncate">{caption}</span>
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={openZoom}
            disabled={loading}
            data-testid="arshad-pdf-zoom-btn"
            aria-label={fa ? 'بزرگ‌نمایی شکل' : 'Zoom diagram'}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-white px-2.5 text-xs font-bold text-[#0066D6] transition-colors hover:border-[#0066D6] disabled:opacity-50 dark:border-[#244766] dark:bg-[#102B42] dark:text-[#64B5FF] sm:min-h-[34px]"
          >
            <ZoomIn className="h-3.5 w-3.5" />
            <span>{fa ? 'بزرگ‌نمایی' : 'Zoom'}</span>
          </button>
          <button
            type="button"
            onClick={() => setFullPage((v) => !v)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-white px-2.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#102B42] dark:text-[#E6EDF3] sm:min-h-[34px]"
          >
            {fullPage ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{fullPage ? (fa ? 'فقط شکل سؤال' : 'Crop to figure') : (fa ? 'نمایش کامل صفحه' : 'Full page')}</span>
          </button>
        </div>
      </div>
      <div className="relative flex min-h-[96px] items-center justify-center bg-white p-2">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/85 text-xs font-bold text-[#516B7E]">
            <Loader2 className="me-1.5 h-4 w-4 animate-spin text-[#0066D6]" />
            <span>{fa ? 'در حال نمایش شکل رسمی دفترچه…' : 'Rendering official booklet diagram…'}</span>
          </div>
        )}
        <button
          type="button"
          onClick={openZoom}
          disabled={loading}
          aria-label={fa ? `بزرگ‌نمایی ${caption}` : `Zoom ${caption}`}
          className="flex w-full cursor-zoom-in items-center justify-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066D6]"
        >
          <canvas
            ref={canvasRef}
            aria-label={caption}
            className="max-h-[440px] w-auto max-w-full rounded-lg object-contain"
          />
        </button>
      </div>
      {zoomDialog}
    </figure>
  );
};
