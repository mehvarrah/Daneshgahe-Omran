import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, FileImage, Loader2 } from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';

interface ArshadPdfCropProps {
  pdfUrl: string;
  pdfPage: number;
  /** Vertical [topRatio, bottomRatio] slice (0..1) of the PDF page */
  figureBand: readonly [number, number];
  caption: string;
  fa: boolean;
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
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fullPage, setFullPage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const topRatio = fullPage ? 0.04 : Math.max(0, Math.min(0.95, figureBand[0]));
  const bottomRatio = fullPage ? 0.96 : Math.max(topRatio + 0.05, Math.min(1, figureBand[1]));

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setFailed(false);

    (async () => {
      try {
        const scale = fullPage ? 1.5 : 1.9;
        const offscreen = await getRenderedPageCanvas(pdfUrl, pdfPage, scale);
        if (cancelled) return;

        const sy = Math.floor(offscreen.height * topRatio);
        const sh = Math.max(40, Math.floor(offscreen.height * (bottomRatio - topRatio)));
        const sx = Math.floor(offscreen.width * 0.04);
        const sw = Math.floor(offscreen.width * 0.92);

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
  }, [pdfUrl, pdfPage, topRatio, bottomRatio, fullPage]);

  if (failed) {
    return (
      <div className="my-3 flex items-center justify-between gap-2 rounded-xl border border-[#dce7ed] bg-[#f8fbfc] px-3 py-2 text-xs font-semibold text-[#516b7e] dark:border-[#2a435a] dark:bg-[#132940] dark:text-[#afc7d7]">
        <span className="inline-flex items-center gap-1.5">
          <FileImage className="h-4 w-4" />
          {caption}
        </span>
        <a
          href={`${pdfUrl}#page=${pdfPage}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#00716d] underline dark:text-[#79ebcf]"
        >
          {fa ? 'باز کردن شکل در دفترچه' : 'Open figure in PDF'}
        </a>
      </div>
    );
  }

  return (
    <figure className="my-3 overflow-hidden rounded-2xl border border-[#dce7ed] bg-white dark:border-[#2a435a] dark:bg-[#0e1e30]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eef4f7] bg-[#f3f8fa] px-3 py-1.5 text-[11px] font-bold text-[#516b7e] dark:border-[#1e3952] dark:bg-[#162f47] dark:text-[#afc7d7]">
        <span className="inline-flex items-center gap-1.5">
          <FileImage className="h-3.5 w-3.5 text-[#00716d] dark:text-[#79ebcf]" />
          <span>{caption}</span>
        </span>
        <button
          type="button"
          onClick={() => setFullPage((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg border border-[#dce7ed] bg-white px-2 py-0.5 text-[11px] font-bold text-[#14324b] transition-colors hover:border-[#00716d] dark:border-[#2a435a] dark:bg-[#102338] dark:text-[#eaf5fc]"
        >
          {fullPage ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
          <span>{fullPage ? (fa ? 'فقط شکل سؤال' : 'Crop to figure') : (fa ? 'نمایش کامل صفحه' : 'Full page')}</span>
        </button>
      </div>
      <div className="relative flex min-h-[96px] items-center justify-center bg-white p-2">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/85 text-xs font-bold text-[#516b7e]">
            <Loader2 className="me-1.5 h-4 w-4 animate-spin text-[#00716d]" />
            <span>{fa ? 'در حال نمایش شکل رسمی دفترچه…' : 'Rendering official booklet diagram…'}</span>
          </div>
        )}
        <canvas
          ref={canvasRef}
          aria-label={caption}
          className="max-h-[440px] w-auto max-w-full rounded-lg object-contain"
        />
      </div>
    </figure>
  );
};
