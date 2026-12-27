import { Suspense, useState } from 'react';
import { Building2, ChevronDown, Compass, GraduationCap, NotebookPen } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { HOME_FACULTIES_LITE } from '../../data/home_catalog_lite';
import type { FacultyId } from '../../data/university_faculties';
import { pickLangText } from '../../platform/i18n/bilingual';
import { lazyWithRetry } from '../../platform/loading/lazy_import';
import { sortFacultiesForDisplay } from '../../lib/faculty/faculty_display_order';
import { BilingualSubtitle } from '../lesson/BilingualSubtitle';
import { FacultyEmblemBadge } from '../faculty/FacultyEmblem';

const Formula = lazyWithRetry(() => import('../lesson/TextbookMath').then(m => ({ default: m.TextbookMath })));

const questions: Record<FacultyId, [string, string]> = {
  fac01: ['چرا قفسهٔ پر از کتاب از وسط خم می‌شود؟', 'Why does a full bookshelf bend in the middle?'],
  fac02: ['اگر یک ستون را جابه‌جا کنیم، کدام تیر بیشتر خم می‌شود؟', 'If we move a column, which beam bends more?'],
  fac03: ['چرا بعضی خانه‌ها بعد از چند سال کج می‌شوند؟', 'Why do some houses tilt after a few years?'],
  fac04: ['چطور سر پیچ، راننده فرصت ترمز کردن پیدا می‌کند؟', 'How can drivers see far enough to stop on a bend?'],
  fac05: ['چرا قبل از ریختن بتن، داخل قالب میله‌های فولادی می‌گذارند؟', 'Why put steel bars inside concrete?'],
  fac06: ['دو تیر سنگین با چند پیچ چطور به هم وصل می‌شوند؟', 'How can a few bolts connect heavy beams?'],
  fac07: ['چرا دو ساختمان کنار هم در زلزله یکسان تکان نمی‌خورند؟', 'Why do neighbouring buildings shake differently?'],
  fac08: ['آب باران از خیابان ما کجا می‌رود؟', 'Where does the rain on my street go?'],
  fac09: ['دو گروه از دو طرف کوه تونل می‌زنند. چطور به هم می‌رسند؟', 'How do two tunnel crews meet inside a mountain?'],
  fac10: ['وقتی جرثقیل دیر می‌رسد، کدام کار را می‌شود جلو انداخت؟', 'If the crane is late, which job can start early?'],
  fac11: ['چطور وسط یک درهٔ عمیق، بدون ستون پل می‌سازند؟', 'How do you span a deep valley without a middle pier?'],
  fac12: ['از روی چند اندازه‌گیری چطور حجم خاک یک تپه را تخمین می‌زنیم؟', 'Can a few measurements tell us the volume of a hill?'],
  fac14: ['چرا وقتی ماشین ناگهان ترمز می‌کند، به جلو پرت می‌شویم؟', 'Why do we lurch forward when a car brakes suddenly?'],
  fac13: ['روی نقشهٔ انگلیسی از کجا بفهمیم کدام خط، تیر است؟', 'How do you recognise a beam on an English drawing?'],
};

const examples = [
  ['fac01', 'p=F/A', 'فشار متوسط', 'Average pressure', 'با کفش روی برف فرو می‌روی. با همان وزن روی اسکی کمتر فرو می‌روی، چون وزنت روی سطح بزرگ‌تری پخش می‌شود.', 'Skis spread your weight over more snow than shoes do, so you sink less.'],
  ['fac04', 'a = v^2/R', 'پیچ جاده', 'Road curves', 'اگر دو ماشین هم‌وزن با سرعت یکسان بپیچند، ماشینی که در پیچ تندتر است برای تغییر جهت به نیروی جانبی بیشتری نیاز دارد.', 'For the same car at the same speed, a tighter curve requires more sideways force.'],
  ['fac07', 'T=2\\pi\\sqrt{m/k}', 'نوسان', 'Vibration', 'یک وزنه را از فنر آویزان کن. با همان فنر، وزنهٔ سنگین‌تر برای یک رفت و برگشت کامل زمان بیشتری می‌خواهد.', 'Hang a weight from a spring. On the same spring, a heavier mass takes longer to complete a cycle.'],
  ['fac08', 'p=\\rho g h', 'فشار آب', 'Water pressure', 'هرچه در استخر پایین‌تر بروی، آب بیشتری بالای سرت است و فشار بیشتری روی گوشت حس می‌کنی.', 'Dive deeper in a pool and the taller column of water presses harder on your ears.'],
  ['fac09', 'h=d\\tan(\\theta)', 'اندازه‌گیری ارتفاع', 'Measuring heights', 'فاصلهٔ افقی تا برج و زاویهٔ نگاهت به نوک آن را که بدانی، می‌توانی ارتفاع نوک برج از سطح چشمت را حساب کنی.', 'Horizontal distance and the angle up to the roof give you the height above eye level.'],
  ['fac05', 'w/c', 'آب و سیمان', 'Water and cement', 'برای مقایسهٔ دو مخلوط بتن، جرم آب را بر جرم سیمان تقسیم می‌کنیم. این نسبت روی مقاومت بتن اثر دارد.', 'Divide water mass by cement mass to compare two concrete mixes. This ratio affects strength.'],
] as const;

export function FurtherReading({ langMode, onOpenFaculty }: { langMode: LangMode; onOpenFaculty: (id: string) => void }) {
  const [showMath, setShowMath] = useState(false);
  const t = (fa: string, en: string) => pickLangText(langMode, fa, en);
  const count = HOME_FACULTIES_LITE.length;
  return (
    <>
      <details className="lg-card">
        <summary><GraduationCap/>{t('اگر عمران بخوانم، چه چیزی در انتظارم است؟', 'What is it like to study civil engineering?')}<ChevronDown/></summary>
        <div className="day-answers">
          <h3>{t('اگر ریاضی‌ام قوی نباشد چه؟', 'What if maths isn’t my strong suit?')}</h3>
          <p>{t('برای عمران به ریاضی و فیزیک نیاز داری، اما لازم نیست روز اول همه‌چیز را بلد باشی. همین حالا فهمیدی که وقتی از وسط پل به یک طرف می‌روی، آن طرف وزن بیشتری تحمل می‌کند. در درس «استاتیک» یاد می‌گیری وقتی چیزی بی‌حرکت است، نیروها چطور همدیگر را متعادل می‌کنند. آن‌وقت خودت سهم هر طرف را حساب می‌کنی.',
            'You’ll use maths and physics, and you can build those skills as you go. You’ve already seen that the nearer support takes more of your weight. In statics you learn how forces balance when things stand still. Then you can calculate each share yourself.')}</p>
          <h3>{t('عمران چه فرقی با معماری دارد؟', 'How does it differ from architecture?')}</h3>
          <p>{t('همین کلاس را در نظر بگیر. معمار می‌خواهد همه تخته را ببینند و نور آفتاب چشم کسی را نزند. مهندس سازه بررسی می‌کند چطور می‌شود سقف را بدون ستون وسط کلاس نگه داشت. جای پنجره‌ها و ستون‌ها را با هم هماهنگ می‌کنند.',
            'Think of this classroom. The architect wants everyone to see the board without glare. The structural engineer works out how to hold up the roof without a column blocking the view. They decide together where windows and columns can go.')}</p>
          <h3>{t('بعد از دانشگاه، بیشتر پشت میزم یا توی کارگاه؟', 'Will I work at a desk or on site?')}</h3>
          <p>{t('بستگی به کاری دارد که انتخاب می‌کنی. ممکن است در دفتر طراحی، دو راه برای ساخت یک پل را مقایسه کنی. در کارگاه، قبل از بتن‌ریزی جای میلگردها را با نقشه تطبیق می‌دهی. در آزمایشگاه هم نمونهٔ بتن را زیر دستگاه فشار می‌گذاری تا ببینی چقدر نیرو تحمل می‌کند.',
            'That depends on the role. In a design office you might compare two ways to build a bridge. On site you could check steel bars against the drawings before a pour. In a lab you could press on a concrete sample to measure its strength.')}</p>
        </div>
      </details>
      <details className="lg-card">
        <summary><Compass/>{t(`از روی یک سؤال، بین ${count.toLocaleString('fa-IR')} دانشکده انتخاب کن`, `Explore ${count} faculties by question`)}<ChevronDown/></summary>
        <div className="day-links">
          {sortFacultiesForDisplay(HOME_FACULTIES_LITE).map(fac => (
            <button type="button" key={fac.id} onClick={() => onOpenFaculty(fac.id)}>
              <FacultyEmblemBadge facultyId={fac.id} size="sm"/>
              <span>
                {t(...questions[fac.id])}
                <strong>{t(fac.titleFa, fac.titleEn)}</strong>
                <BilingualSubtitle as="span" langMode={langMode} fa={fac.titleFa} en={fac.titleEn}/>
              </span>
            </button>
          ))}
        </div>
      </details>
      <details className="lg-card">
        <summary><Building2/>{t('آزمایش کن · اگر یک طبقه به ساختمان اضافه کنی چه می‌شود؟', 'Try it · What happens if you add a floor?')}<ChevronDown/></summary>
        <Building langMode={langMode}/>
      </details>
      <details className="lg-card" onToggle={e => setShowMath(e.currentTarget.open)}>
        <summary><NotebookPen/>{t('ریاضی و فیزیک دبیرستان کجای این داستان‌اند؟', 'Where do school maths and physics fit in?')}<ChevronDown/></summary>
        {showMath && <div className="day-links">
          {examples.map(([id, expr, fa, en, bodyFa, bodyEn]) => (
            <button type="button" key={id} onClick={() => onOpenFaculty(id)}>
              <span>
                <strong>{t(fa, en)}</strong>
                <BilingualSubtitle as="span" langMode={langMode} fa={fa} en={en}/>
                <span className="day-equation" dir="ltr">
                  <Suspense fallback="…"><Formula expr={expr} displayMode={false} size="sm"/></Suspense>
                </span>
                {t(bodyFa, bodyEn)}
              </span>
            </button>
          ))}
        </div>}
      </details>
    </>
  );
}

function Building({ langMode }: { langMode: LangMode }) {
  const [floors, setFloors] = useState(4);
  const [shake, setShake] = useState(20);
  const [soft, setSoft] = useState(false);
  const t = (fa: string, en: string) => pickLangText(langMode, fa, en);
  const number = new Intl.NumberFormat(t('fa-IR', 'en'), { maximumFractionDigits: 1 }).format;
  // Illustrative service load per floor in kN, soil pressure limit in kPa.
  const load = floors * 1200;
  const pressure = soft ? 90 : 350;
  const area = load / pressure;
  const dx = (floor: number) => floor * shake / 25;
  const width = 4 * Math.sqrt(area);
  return (
    <div className="day-building">
      <div>
        <label>{t('تعداد طبقه‌ها', 'Floors')} · {number(floors)}
          <input type="range" dir="ltr" min="1" max="10" value={floors} onChange={e => setFloors(e.currentTarget.valueAsNumber)}/>
        </label>
        <label>{t('تکان جانبی فرضی', 'Illustrative sideways sway')} · {number(shake)} / {number(100)}
          <input type="range" dir="ltr" min="0" max="100" step="5" value={shake} onChange={e => setShake(e.currentTarget.valueAsNumber)}/>
        </label>
        <div className="day-switch" role="group" aria-label={t('خاک زیر ساختمان', 'Ground type')}>
          <button type="button" aria-pressed={!soft} onClick={() => setSoft(false)}>{t('زمین سفت', 'Firm ground')}</button>
          <button type="button" aria-pressed={soft} onClick={() => setSoft(true)}>{t('خاک نرم', 'Soft soil')}</button>
        </div>
      </div>
      <svg viewBox="0 0 360 224" aria-hidden="true">
        <rect y="193" width="360" height="31" rx="4" fill={soft ? '#dfa965' : '#8298ae'}/>
        {[90,180,270].map(x => (
          <g key={x}>
            <rect x={x-width/2} y="187" width={width} height="12" rx="3" fill="currentColor"/>
            <path d={`M${x} 187l${dx(floors)} ${-17*floors}`} stroke="currentColor" strokeWidth="5"/>
          </g>
        ))}
        {Array.from({ length: floors }, (_, i) =>
          <path key={i} d={`M${87+dx(i+1)} ${187-17*(i+1)}h186`} stroke="var(--brand-gold)" strokeWidth="5"/>)}
      </svg>
      <div className="day-note">
        <strong role="status">{t(`مساحت کل پی‌ها در این مثال حدود ${number(area)} متر مربع است.`, `Total footing area in this example is about ${number(area)} m².`)}</strong>
        <p>{t(`هر طبقه را مثل یک کتاب روی دسته‌ای از کتاب‌ها تصور کن. هرچه کتاب اضافه کنی، میز بار بیشتری تحمل می‌کند. اینجا هر طبقه ${number(1200)} کیلونیوتن نیرو به زمین اضافه می‌کند. فرض کردیم هر متر مربع زمین ${number(pressure)} کیلونیوتن را تحمل می‌کند. بار کل را بر این عدد تقسیم کن تا ببینی چقدر سطح لازم داری.`,
          `Think of adding books to a pile on a table. Each floor adds 1,200 kilonewtons of force. We assume each square metre of this ground can carry ${pressure} kilonewtons. Divide total load by that number to estimate the contact area.`)}</p>
        <small>{t('لغزندهٔ تکان فقط نشان می‌دهد طبقات چطور نسبت به زمین جابه‌جا می‌شوند. در این مثال مساحت پی فقط از وزن طبقات به دست می‌آید. برای طراحی واقعی باید نشست خاک و اثر زلزله را هم بررسی کرد.',
          'Sway only illustrates movement relative to the ground. This estimate uses gravity loads alone. Real designs also require settlement and earthquake checks.')}</small>
      </div>
    </div>
  );
}
