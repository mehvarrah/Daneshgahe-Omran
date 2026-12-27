import { useState } from 'react';
import { BusFront, Footprints, Landmark, MapPinned } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { pickLangText } from '../../platform/i18n/bilingual';
import { BilingualSubtitle } from '../lesson/BilingualSubtitle';

const paths = {
  gate: { line: 'M509 109H97', left: 211, right: 389, y: 109 },
  bend: { line: 'M509 109H428Q416 109 416 121V251Q416 263 404 263H189Q177 263 177 251V121Q177 109 165 109H97', left: 266, right: 355, y: 263 },
};
type Crossing = keyof typeof paths;

// A schematic site plan. Walking times include the approaches, not just the bridge.
function SitePlan({ site, en }: { site: Crossing; en: boolean }) {
  const { line, left, right, y } = paths[site];
  return (
    <div className="day-plan" data-site={site} dir="ltr" role="img" aria-label={site === 'gate'
      ? en ? 'Straight from the bus stop to the campus gate.' : 'مسیر مستقیم از ایستگاه اتوبوس تا درِ دانشگاه.'
      : en ? 'The path follows the river to the narrow crossing and doubles back.' : 'مسیر کنار رودخانه ادامه دارد و بعد از قسمت باریک به سمت دانشگاه برمی‌گردد.'}>
      <svg viewBox="0 0 600 348" aria-hidden="true">
        <defs>
          <pattern id="day-campus" width="72" height="62" patternUnits="userSpaceOnUse" patternTransform="rotate(-16)">
            <rect width="72" height="62" fill="#e1e9ed"/>
            <rect width="67" height="57" rx="4" fill="#f3f5f5"/>
            <path d="M10 10h45v12H23v23H10ZM31 29h24v16H31Z" fill="#dbe4e9"/>
          </pattern>
          <linearGradient id="day-stream" x2="0.9" y2="0.3">
            <stop stopColor="#92dfef"/><stop offset="1" stopColor="#52b2e3"/>
          </linearGradient>
          <g id="day-tree">
            <circle r="10" cy="3" cx="3" fill="#174632" opacity=".14"/>
            <circle r="10" fill="#63af93"/><circle r="8" cx="-2" cy="-2" fill="#93cc99"/>
          </g>
          <path id="day-river" d="M267 -5C258 42 204 64 222 137S310 245 253 356H382C321 277 355 206 373 146S368 43 403 -5Z"/>
        </defs>
        <rect width="600" height="348" fill="url(#day-campus)"/>
        <use href="#day-river" stroke="#c3e4ce" strokeWidth="170"/>
        <use href="#day-river" stroke="#fbf8e8" strokeWidth="44"/>
        <use href="#day-river" stroke="#add8b3" strokeWidth="27"/>
        <use href="#day-river" fill="url(#day-stream)"/>
        <path d="M342 20q-36 35 -30 62M251 126q11 32 26 44M351 119l-18 46M303 238l5 22M329 298l5 32" stroke="#fff" strokeWidth="4" opacity=".46" strokeLinecap="round" fill="none"/>
        <path d="M-20 240L189 176M433 -20l107 388M0 64L230 -6M438 183l190 -56" stroke="white" strokeWidth="12"/>
        <path d="M509 109H416V263H177V109H97M177 109H416" fill="none" stroke="#fff" strokeWidth="13" strokeLinejoin="round"/>
        {[[190,18],[161,43],[204,47],[219,187],[231,216],[219,296],[198,316],[126,276],[385,205],[390,234],[409,29],[428,59],[404,311],[431,298],[462,241],[510,283],[528,311],[32,194],[61,182],[132,205]].map(([x,y]) =>
          <use key={`${x}-${y}`} href="#day-tree" x={x} y={y}/>)}
        {Object.values(paths).map(p => (
          <rect key={p.y} x={p.left} y={p.y-10} width={p.right-p.left} height="20" rx="4" fill="#eaf7ff" stroke="#5b889b" strokeWidth="2" strokeDasharray="5 6"/>
        ))}
        <rect x={left} y={y-11} width={right-left} height="22" rx="3" fill="white" stroke="#194c74" strokeWidth="4"/>
        <path d={line} fill="none" stroke="#0169db" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
        <path key={site} className="day-trace" d={line} pathLength="100" fill="none" stroke="#c3efff" strokeWidth="3" strokeDasharray="2 3"/>
        {[97,509].map(x => <circle key={x} cx={x} cy="109" r="9" stroke="#fff" strokeWidth="4" fill="#035fc5"/>)}
      </svg>
      <span className="day-map-tag day-gate"><Landmark/>{en ? 'Campus' : 'دانشگاه'}</span>
      <span className="day-map-tag day-bus"><BusFront/>{en ? 'Bus stop' : 'ایستگاه'}</span>
      <span className="day-map-tag day-distance">{site === 'gate' ? en ? '24 m' : '۲۴ متر' : en ? '12 m' : '۱۲ متر'}</span>
    </div>
  );
}

export function CrossingChoice({ langMode }: { langMode: LangMode }) {
  const [site, setSite] = useState<Crossing>('gate');
  const t = (fa: string, en: string) => pickLangText(langMode, fa, en);
  const gate = site === 'gate';
  return (
    <section className="day-scene lg-card" id="day-plan" tabIndex={-1} aria-labelledby="plan-title">
      <div className="day-copy">
        <div className="day-kicker"><MapPinned/>{t('پیش از ساخت پل', 'Before the bridge')}</div>
        <h2 id="plan-title">{t('پلِ کوتاه‌تر یا راهِ کوتاه‌تر؟', 'A shorter bridge or a shorter walk?')}</h2>
        <BilingualSubtitle langMode={langMode} fa="انتخاب محل پل" en="Choosing a bridge site"/>
        <p>{t('برگردیم به روزی که هنوز پلی نبود. روبه‌روی درِ دانشگاه، رودخانه پهن است. کمی پایین‌تر عرضش نصف می‌شود. هر دو مسیر را روی نقشه امتحان کن. کجا پل می‌سازی؟',
          'Go back to the day before the bridge existed. The river is wide opposite the campus gate. A little downstream, it’s half as wide. Where would you build?')}</p>
      </div>
      <div className="day-visual">
        <SitePlan site={site} en={langMode === 'en'}/>
        <div className="day-switch" role="group" aria-labelledby="plan-title">
          <button type="button" aria-pressed={gate} onClick={() => setSite('gate')}>{t('جلوی دانشگاه', 'At the gate')}</button>
          <button type="button" aria-pressed={!gate} onClick={() => setSite('bend')}>{t('قسمت باریک رودخانه', 'Narrow stretch')}</button>
        </div>
      </div>
      <div className="day-note" role="status" aria-atomic="true">
        <strong><Footprints/>{gate ? t('۳ دقیقه پیاده‌روی · ساعت ۷:۵۸ رسیدی', '3 min on foot · Arrival at 7:58')
          : t('۸ دقیقه پیاده‌روی · ساعت ۸:۰۳ رسیدی', '8 min on foot · Arrival at 8:03')}</strong>
        <p>{gate ? t('دو دقیقه هم وقت داری کلاس را پیدا کنی! این پل ۲۴ متر طول دارد. حالا قسمت باریک رودخانه را امتحان کن. با نصف شدن طول پل، راه تو هم نصف می‌شود؟',
          'You even have two minutes to find the room! This bridge spans 24 metres. Try the narrow stretch. Will halving the span halve your walk?')
          : t('پل فقط ۱۲ متر است، ولی باید از یک سمت رودخانه تا آنجا بروی و از سمت دیگر برگردی. ساخت پل کوتاه‌تر شاید به‌صرفه باشد. حالا به پنج دقیقه‌ای فکر کن که هر روز به راه صدها نفر اضافه می‌شود.',
            'Only 12 metres of bridge, but you walk along one bank and back up the other. A shorter bridge might cost less to build. What are five extra minutes worth to hundreds of people every day?')}</p>
      </div>
    </section>
  );
}
