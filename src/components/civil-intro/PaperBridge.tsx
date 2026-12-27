import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { pickLangText } from '../../platform/i18n/bilingual';
import { UniversityGlassButton } from '../university-glass';

function PaperModel({ folded }: { folded: boolean }) {
  // A schematic side view. Each crease runs across the gap between the books.
  return (
    <svg viewBox="0 0 400 228" aria-hidden="true">
      <ellipse cx="198" cy="199" rx="178" ry="15" fill="#227be0" opacity=".09"/>
      {[12,240].map(x => (
        <g key={x} transform={`translate(${x} 125)`} stroke="#164f91" strokeLinejoin="round">
          <path d="M0 0L72 -44H145V30L73 74H0Z" fill="#287be3"/>
          <path d="M0 5H73L141 -37V26L73 68H0Z" fill="#f3f6f9"/>
          <path d="M73 5V68L141 26V-37Z" fill="#bacde6"/>
          <path d="M0 0L72 -44H145L73 0Z" fill="#5babfd"/>
          <path d="M0 34H73L145 -10V-3L73 41H0Z" fill="#1e68ba"/>
        </g>
      ))}
      {folded ? Array.from({ length: 5 }, (_, i) => (
        <g key={i} transform={`translate(${98-12*i} ${88+7*i})`} stroke="#5580ad" strokeLinejoin="round">
          <path d="M0 0L-6 -15H239L245 0Z" fill="#aac8df"/>
          <path d="M-6 -15L-12 7H233L239 -15Z" fill="#fff"/>
        </g>
      )) : (
        <path d="M34 123h54q64 80 155 0h36l68 -41h-36q-91 80 -155 0h-54Z" fill="#fff" stroke="#5580ad" strokeWidth="2"/>
      )}
      {[0,1,2].map(n => (
        <g transform={`translate(190 ${(folded ? 80 : 132) - n*6})`} key={n} stroke="#b86919">
          <path d="M-25 0V6a25 9 0 0 0 50 0V0Z" fill="#e69f36"/>
          <ellipse rx="25" ry="9" fill="#ffda76"/>
        </g>
      ))}
    </svg>
  );
}

export function PaperBridge({ langMode, onOpenMechanicsIntro }: { langMode: LangMode; onOpenMechanicsIntro: () => void }) {
  const [folded, setFolded] = useState(false);
  const t = (fa: string, en: string) => pickLangText(langMode, fa, en);
  const Arrow = langMode === 'en' ? ArrowRight : ArrowLeft;
  return (
    <section className="day-outro lg-card">
      <div>
        <h2>{t('امشب با یک برگ کاغذ پل بساز.', 'Build a bridge with one sheet of paper.')}</h2>
        <p>{t('دو کتاب هم‌قد را به اندازهٔ یک وجب از هم فاصله بده. یک برگ کاغذ روی آن‌ها بگذار. چند سکه را یکی‌یکی وسط کاغذ بگذار. قبل از اینکه پل فرو برود، چند سکه روی آن جا می‌شود؟',
          'Place two books of equal height a handspan apart. Lay paper across the gap. Add coins at the centre, one by one. How many can you add before the paper gives way?')}</p>
        <p>{t('سکه‌ها را بردار. همان کاغذ را مثل بادبزن تا بزن و دوباره امتحان کن. دقت کن که خط تاها از این کتاب به آن کتاب برسند.',
          'Remove the coins. Fold the same sheet like a fan, with the creases running from one book to the other. Try again.')}</p>
        <UniversityGlassButton cssOnly material="tinted" className="day-primary" icon={<Arrow/>} onClick={onOpenMechanicsIntro}>
          {t('چرا اجسام خم می‌شوند؟', 'Why do things bend?')}
        </UniversityGlassButton>
      </div>
      <div>
        <PaperModel folded={folded}/>
        <div className="day-switch" role="group" aria-label={t('شکل کاغذ', 'Paper shape')}>
          <button type="button" aria-pressed={!folded} onClick={() => setFolded(false)}>{t('کاغذ صاف', 'Flat sheet')}</button>
          <button type="button" aria-pressed={folded} onClick={() => setFolded(true)}>{t('کاغذ تاخورده', 'Folded sheet')}</button>
        </div>
        <p role="status">{folded
          ? t('تاها مثل چند تیر کوچک کنار هم کار می‌کنند. حتی یک ذره کاغذ اضافه نکردی، ولی حالا پل کمتر خم می‌شود.', 'The folds act like little beams side by side. The same amount of paper now bends less under the coins.')
          : t('وسط کاغذ زیر وزن سکه‌ها شکم می‌دهد. فکر می‌کنی با تا زدنش چه تغییری کند؟', 'The flat sheet dips under the coins. What do you think will happen if you fold it?')}</p>
      </div>
    </section>
  );
}
