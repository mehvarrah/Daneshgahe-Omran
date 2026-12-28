import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, X } from 'lucide-react';
import { parseNumber, shuffled, type Item, type Question } from '../../lib/journey/missions';
import type { SessionDraft } from '../../lib/journey/session_draft';
import { RichMathText } from '../lesson/TextbookMath';
import { ArshadPdfCrop } from './ArshadPdfCrop';
import { DiagramZoom, Footing } from './DiagramZoom';

export function Answer({ item, q, fa, result, submit, pending, remember }: {
  item: Item;
  pending?: SessionDraft['pending'];
  remember: (text: string, choice?: number) => void;
  q: Question; fa: boolean; result?: { value: number }; submit: (value: number) => void;
}) {
  const [figures, setFigures] = useState<typeof import('./bookletDiagrams')>();
  useEffect(() => {
    if (!q.questionId || q.english || !q.figureBand && !q.nativeDiagramId) return;
    let live = true;
    import('./bookletDiagrams').then(m => { if (live) setFigures(m); }).catch(() => {
      // Keep the official booklet available on unstable connections.
    });
    return () => { live = false; };
  }, [q]);
  const diagram = figures?.technicalDiagram(q.nativeDiagramId, fa);
  const [text, setText] = useState(result ? String(result.value) : pending?.text ?? '');
  const [choice, setChoice] = useState<number | undefined>(result?.value ?? pending?.choice);
  const input = q.options ? choice : parseNumber(text);
  const isOfficialExam = Boolean(q.examBadge);
  // Keep official Sanjesh option order (1..4) for Konkoor items so solutions match choice numbers exactly
  const order = useMemo(
    () => (isOfficialExam ? (q.options?.map((_, i) => i) ?? []) : shuffled(q.options?.map((_, i) => i) ?? [])),
    [q, isOfficialExam]
  );
  const n = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en', { useGrouping: false });

  useEffect(() => {
    if (!q.options || result) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (document.querySelector('dialog[open], [role="dialog"]') || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) return;
      const key = event.key;
      const digitMap: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, '۱': 0, '۲': 1, '۳': 2, '۴': 3 };
      if (key in digitMap) {
        const pos = digitMap[key];
        const idx = order[pos];
        if (idx !== undefined) {
          event.preventDefault();
          setChoice(idx);
          remember('', idx);
        }
        return;
      }
      if (key === 'Enter' && input !== undefined && (!target || target.tagName !== 'BUTTON' && target.tagName !== 'SUMMARY' && target.tagName !== 'A')) {
        event.preventDefault();
        submit(input);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [q.options, order, result, input, remember, submit]);

  return <form className="trip-answer" onSubmit={event => {
    event.preventDefault();
    if (input !== undefined && !result) submit(input);
  }}>
    {q.examBadge && (
      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
        <span>{q.examBadge}</span>
        {q.curriculumAdded && (
          <span className="rounded-md bg-[#E5F2FF] px-2 py-0.5 text-[11px] font-bold text-[#0066D6] dark:bg-[#173B59] dark:text-[#64B5FF]">
            {fa ? 'مبحث به دروس دانشگاه اضافه شد' : 'Topic added to university lesson'}
          </span>
        )}
      </div>
    )}

    {q.passageCrop && q.pdfUrl && (
      <details
        open
        className="mb-3 rounded-2xl border border-[#D5E3EE] bg-[#F2F6FA] p-3 dark:border-[#244766] dark:bg-[#173B59]"
      >
        <summary className="flex cursor-pointer items-center gap-2 text-xs font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
          <BookOpen size={15} />
          <span>
            {fa
              ? `متن رسمی دفترچه: ${q.passageTitle ?? 'درک مطلب / کلوزتست'}`
              : `Official Booklet Passage: ${q.passageTitle ?? 'Reading / Cloze'}`}
          </span>
        </summary>
        {q.passageSummary && (
          <p className="mt-2 text-xs font-medium leading-6 text-[#516B7E] dark:text-[#9AC0DC]">
            {q.passageSummary}
          </p>
        )}
        <ArshadPdfCrop
          pdfUrl={q.pdfUrl}
          pdfPage={q.passageCrop.pdfPage}
          figureBand={q.passageCrop.band}
          caption={
            fa
              ? `${q.passageTitle ?? 'متن رسمی'} · صفحه ${n(q.passageCrop.pdfPage)}`
              : `${q.passageTitle ?? 'Passage'} · Page ${q.passageCrop.pdfPage}`
          }
          fa={fa}
        />
        {q.passageCrop.pdfPage2 && q.passageCrop.band2 && (
          <ArshadPdfCrop
            pdfUrl={q.pdfUrl}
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

    <h2 className="uni-prose" dir={q.english && !/[\u0600-\u06FF]/.test(q.prompt) ? 'ltr' : fa ? 'rtl' : 'ltr'}><RichMathText text={q.prompt}/></h2>

    {item.id === 'volume' && <Footing fa={fa} second={item.slot === 1}/>}
    {diagram && <DiagramZoom fa={fa}>{diagram}</DiagramZoom>}
    {q.figureBand && q.pdfUrl && q.pdfPage && (
      <details open={!diagram}>
        <summary>{fa ? 'تصویر دفترچهٔ اصلی' : 'Original booklet scan'}</summary>
        <ArshadPdfCrop
          pdfUrl={q.pdfUrl}
          pdfPage={q.pdfPage}
          figureBand={q.figureBand}
          caption={
            fa
              ? `شکل رسمی دفترچه · سؤال ${n(q.questionNumber ?? q.pdfPage)} (صفحه ${n(q.pdfPage)})`
              : `Official Booklet Diagram · Q${q.questionNumber ?? q.pdfPage} (Page ${q.pdfPage})`
          }
          fa={fa}
        />
      </details>
    )}

    {q.options ? <div className="trip-options" dir={q.english ? 'ltr' : undefined}>
      {order.map(idx => {
        const image = q.questionId && figures?.optionDiagram(q.questionId, (idx + 1) as 1 | 2 | 3 | 4);
        return <div key={idx} className="qp-choice">
          <button type="button" disabled={!!result}
            aria-pressed={choice === idx} className={result ? idx === q.answer ? 'correct' : idx === choice ? 'incorrect' : '' : ''}
            onClick={() => { setChoice(idx); remember('', idx); }}>
            <span className="trip-radio">
              {(choice === idx || (result && idx === q.answer))
                ? result && idx !== q.answer ? <X size={16}/> : <Check size={16}/>
                : isOfficialExam ? <span className="text-[11px] font-extrabold tabular-nums">{n(idx + 1)}</span> : null}
            </span>
            <RichMathText text={q.options![idx]} disableInteractive/>
          </button>
          {image && <DiagramZoom fa={fa}>{image}</DiagramZoom>}
        </div>;
      })}
    </div> : <label>
      {fa ? 'فقط عدد را وارد کن' : 'Enter a number without units'}
      <input type="text" inputMode="decimal" dir="ltr" autoComplete="off" value={text} readOnly={!!result}
        placeholder={fa ? 'پاسخ عددی' : 'Your answer'} onChange={event => { setText(event.target.value); remember(event.target.value); }} />
      {text && input === undefined && <span role="alert">{fa ? 'عدد مثبت یا صفر بنویس.' : 'Enter a non-negative number.'}</span>}
    </label>}
    {!result && <button className="trip-primary" disabled={input === undefined} type="submit">{fa ? 'ثبت پاسخ' : 'Submit answer'}<Check size={19}/></button>}
  </form>;
}
