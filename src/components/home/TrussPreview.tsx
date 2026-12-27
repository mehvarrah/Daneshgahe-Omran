import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Lightbulb, Plus, X } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { pickLangText } from '../../platform/i18n/bilingual';
import { BilingualSubtitle } from '../lesson/BilingualSubtitle';
import { UniversityGlassButton } from '../university-glass';

// A pin-jointed four-bar linkage compared with the same linkage braced by a diagonal.
// Keep all four side lengths fixed as the top corners move along circular arcs.
function Frame({ offset, braced }: { offset: number; braced: boolean }) {
  const x = braced ? 0 : offset;
  const y = 116 - Math.sqrt(88 ** 2 - x ** 2);
  return (
    <svg viewBox="0 0 220 140" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M56 116V28H164V116" stroke="currentColor" strokeDasharray="4 5" opacity=".35" strokeWidth="2"/>
      <path d="M36 124H184" stroke="currentColor" opacity=".45" strokeWidth="2"/>
      <path d={`M56 116 L${56 + x} ${y} H${164 + x} L164 116 Z`}
        fill="var(--brand-gold)" fillOpacity=".08" stroke="currentColor" strokeWidth="5"/>
      {braced && <path d="M56 116L164 28" stroke="var(--brand-gold)" strokeWidth="6"/>}
      {[56, 164].map(cx => (
        <g key={cx} stroke="currentColor" strokeWidth="3" fill="var(--surface-card)">
          <circle cx={cx} cy="116" r="5"/>
          <circle cx={cx + x} cy={y} r="5"/>
        </g>
      ))}
    </svg>
  );
}

export function TrussPreview({ langMode, onLesson }: { langMode: LangMode; onLesson: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [offset, setOffset] = useState(34);
  const text = (fa: string, en: string) => pickLangText(langMode, fa, en);
  const titleFa = 'چرا خرپاها مثلثی‌اند؟';
  const titleEn = 'Why do trusses use triangles?';
  const Arrow = langMode === 'en' ? ArrowRight : ArrowLeft;
  return (
    <>
      <button type="button" className="campus-question lg-mobile-dock"
        aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <Lightbulb size={19} aria-hidden="true"/>
        {text(titleFa, titleEn)}
        <span><Plus size={19} aria-hidden="true"/></span>
      </button>
      <dialog ref={dialog} className="campus-demo lg-surface-elevated" aria-labelledby="truss-question"
        onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <div>
          <header>
            <h2 id="truss-question">{text(titleFa, titleEn)}</h2>
            <button type="button" className="lg-btn-clear" onClick={() => dialog.current?.close()}
              aria-label={text('بستن', 'Close')}><X size={18}/></button>
          </header>
          <BilingualSubtitle langMode={langMode} fa={titleFa} en={titleEn}/>
          <p>{text('دو قاب با میله‌های صلب و اتصال‌های مفصلی داریم. لغزنده را حرکت دهید و ببینید کدام قاب به پهلو جابه‌جا می‌شود.',
            'Both frames have rigid bars and pin joints. Move the slider to see which frame can sway sideways.')}</p>
          <div className="campus-test lg-observatory-stage">
            <figure><Frame offset={offset} braced={false}/><figcaption>{text('بدون مهاربند', 'Unbraced')}</figcaption></figure>
            <figure><Frame offset={offset} braced/><figcaption>{text('با مهاربند قطری', 'Diagonally braced')}</figcaption></figure>
            <input type="range" dir="ltr" min="-40" max="40" value={offset}
              aria-label={text('حرکت جانبی قاب', 'Frame sway')} className="home-eng-slider"
              aria-valuetext={offset === 0 ? text('هر دو قاب قائم‌اند', 'Both frames upright')
                : offset > 0 ? text('قاب بدون مهاربند به راست متمایل است', 'Unbraced frame leans right')
                : text('قاب بدون مهاربند به چپ متمایل است', 'Unbraced frame leans left')}
              onChange={e => setOffset(e.target.valueAsNumber)}/>
          </div>
          <p>{text('چهارضلعی با تغییر زاویهٔ گوشه‌ها کج می‌شود. مهاربند قطری آن را به دو مثلث تبدیل می‌کند. مثلث تا وقتی طول ضلع‌هایش ثابت است، تغییر شکل نمی‌دهد.',
            'A quadrilateral can change its angles without changing its side lengths. A diagonal divides it into two triangles. Each triangle holds its shape as long as its side lengths stay fixed.')}</p>
          <UniversityGlassButton cssOnly material="tinted" className="bg-[#0066d6] text-white" icon={<Arrow size={16}/>}
            onClick={() => { dialog.current?.close(); onLesson(); }}>
            {text('ادامه در درس تحلیل خرپا', 'Explore truss analysis')}
          </UniversityGlassButton>
        </div>
      </dialog>
    </>
  );
}
