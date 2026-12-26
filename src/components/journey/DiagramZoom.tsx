import { useRef, useState } from 'react';
import { Maximize2, Minus, Plus, X } from 'lucide-react';

// Reuse the already rendered crop, including while offline. Never request the PDF twice.
export function useDiagramZoom(fa: boolean, title: string, pdf = false) {
  const dialog = useRef<HTMLDialogElement>(null);
  const target = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(2);
  function open(source: Element | null | undefined) {
    if (!source || !target.current || !dialog.current) return;
    const copy = source.cloneNode(true) as HTMLCanvasElement | SVGSVGElement;
    if (source instanceof HTMLCanvasElement && copy instanceof HTMLCanvasElement) {
      copy.getContext('2d')?.drawImage(source, 0, 0);
    }
    target.current.replaceChildren(copy);
    setScale(2);
    history.pushState({ ...history.state, diagram: true }, '');
    const back = () => dialog.current?.close();
    window.addEventListener('popstate', back, { once: true });
    dialog.current.showModal();
    const viewport = target.current.parentElement!;
    viewport.scrollTo((viewport.scrollWidth - viewport.clientWidth) / 2, (viewport.scrollHeight - viewport.clientHeight) / 2);
  }
  const zoomDialog = (
    <dialog aria-label={title} data-testid={pdf ? 'arshad-pdf-zoom-dialog' : undefined}
      onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }} className="qp-dialog" ref={dialog} onClose={() => {
      target.current?.replaceChildren();
      if (history.state?.diagram) history.back();
    }}>
      {pdf && <p className="qp-caption">{title}</p>}
      <div className="qp-tools">
        <button type="button" className="qp-icon" aria-label={fa ? 'کوچک‌تر' : 'Zoom out'} disabled={scale <= 1} onClick={() => setScale(scale - .5)}><Minus/></button>
        <output dir="ltr">{scale * 100}%</output>
        <button type="button" className="qp-icon" aria-label={fa ? 'بزرگ‌تر' : 'Zoom in'} disabled={scale >= 4} onClick={() => setScale(scale + .5)}><Plus/></button>
        <button type="button" className="qp-icon" data-testid={pdf ? 'arshad-pdf-zoom-close' : undefined} aria-label={fa ? 'بستن' : 'Close'} onClick={() => dialog.current?.close()}><X/></button>
      </div>
      <div dir="ltr" className="qp-pan" tabIndex={0}><div ref={target} style={{ width: scale * 100 + '%' }}/></div>
    </dialog>
  );
  return { open, zoomDialog };
}

export function DiagramZoom({ fa, children }: { fa: boolean; children: React.ReactNode }) {
  const figure = useRef<HTMLDivElement>(null);
  const title = fa ? 'بزرگ‌نمایی شکل' : 'Enlarge diagram';
  const { open, zoomDialog } = useDiagramZoom(fa, title);
  return <div className="qp-figure">
    <div ref={figure}>{children}</div>
    <button className="qp-icon qp-zoom" type="button" onClick={() => open(figure.current?.querySelector('svg'))} aria-label={title}>
      <Maximize2 size={18}/>
    </button>
    {zoomDialog}
  </div>;
}

export function Footing({ second, fa }: { second: boolean; fa: boolean }) {
  const [length, width, depth] = second ? ['5 m', '2 m', '40 cm'] : ['4 m', '3 m', '0.5 m'];
  const offset = second ? 22 : 0;
  return <DiagramZoom fa={fa}>
    <svg role="img" aria-label={fa ? 'ابعاد یک پی مستطیلی' : 'Dimensions of one footing'}
      viewBox="0 0 338 166" direction="ltr" className="qp-footing">
      <g fill="none" stroke="currentColor" opacity=".14" strokeWidth=".7">
        {Array.from({ length: 14 }, (_, k) => <path key={k} d={`M${k * 32 - 60} -18l-396 198 M${k * 32 - 60} -18l396 198`}/>)}
      </g>
      <g stroke="#1961a8" strokeWidth="1.25" strokeLinejoin="round">
        <path d={`M41 83 L${207+offset} 15 L294 ${56-offset/2} L${128-offset} ${124-offset/2}Z`} fill="#cfeafa"/>
        <path d={`M41 83L${128-offset} ${124-offset/2}v22L41 105Z`} fill="#70c8d2"/>
        <path d={`M${128-offset} ${124-offset/2}L294 ${56-offset/2}v22L${128-offset} ${146-offset/2}Z`} fill="#529ff4"/>
        <path d={`M48 69L${201+offset} 6 M45 65l6 8M${198+offset} 2l6 8 M32 86v18m-4 0h8m-8 -18h8 M43 116l${78-offset} ${37-offset/2}m-3 4l6 -8m-84 -29l6 -8`} stroke="currentColor" fill="none"/>
      </g>
      <g fontSize="16" textAnchor="middle" fill="currentColor" fontWeight="700">
        <text transform="translate(113 32) rotate(-21)">{length}</text>
        <text transform="translate(68 146) rotate(25)">{width}</text>
        <text transform="translate(22 95) rotate(-90)">{depth}</text>
      </g>
    </svg>
  </DiagramZoom>;
}
