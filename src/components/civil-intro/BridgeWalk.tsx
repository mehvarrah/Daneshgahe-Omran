import { useState } from 'react';
import { Footprints, MoveHorizontal } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { pickLangText } from '../../platform/i18n/bilingual';
import { BilingualSubtitle } from '../lesson/BilingualSubtitle';

function SideView({ position }: { position: number }) {
  // A single static point load between two simple supports. Taking moments
  // about the left support gives R_right / W = x / span.
  const x = 70 + 4.6 * position;
  return (
    <svg viewBox="0 0 600 255" aria-hidden="true">
      <defs>
        <linearGradient id="day-sky" x2="0" y2="1">
          <stop stopColor="#bfe7ff"/><stop offset="1" stopColor="#fffdf3"/>
        </linearGradient>
        <linearGradient id="day-water" x2=".2" y2="1">
          <stop stopColor="#78d3e2"/><stop offset="1" stopColor="#2b8fc1"/>
        </linearGradient>
        <g id="day-poplar">
          <path d="M0 0v-70" stroke="#724334" strokeWidth="5"/>
          <path d="M0 -12C-38 -10 -10 -90 0 -95C10 -90 38 -10 0 -12" fill="currentColor"/>
          <path d="M0 -12C-38 -10 -10 -90 0 -95" fill="#204461" opacity=".17"/>
        </g>
      </defs>
      <rect width="600" height="255" fill="url(#day-sky)"/>
      <circle cx="460" cy="51" r="32" fill="#ffefb4"/>
      <path d="M0 120L116 43L160 79L231 48L314 118L378 75L414 90L526 59L600 123V190H0Z" fill="#9fc6dd"/>
      <path d="M83 65L116 43L154 74L120 61L116 69L107 58ZM194 65L231 48L260 73L229 60L220 66L216 61Z" fill="#fffdf5"/>
      <path d="M0 90Q60 60 163 120T410 128T600 80V210H0" fill="#74aeae"/>
      <path d="M0 128Q150 92 241 153T470 133T600 119V213H0" fill="#408986"/>
      <path d="M146 32q8 -5 16 1q8 -7 17 -6M370 49q6 -4 11 1q5 -6 11 -4" stroke="#396783" strokeWidth="2" fill="none"/>
      <use href="#day-poplar" x="48" y="156" color="#e8ab41"/>
      <use href="#day-poplar" transform="translate(15 154) scale(1.35)" color="#c57f35"/>
      <use href="#day-poplar" x="542" y="154" color="#f4b740"/>
      <use href="#day-poplar" transform="translate(581 154) scale(1.32)" color="#da853d"/>
      <path d="M0 178H600V255H0Z" fill="url(#day-water)"/>
      <path d="M128 199h49m88 25h84m20 -32h48m-198 42h12m179 -19h25m-81 19h36" stroke="#d1fbfb" strokeWidth="3" strokeLinecap="round"/>
      <path d="M0 147H71L112 255H0ZM600 147H529L488 255H600Z" fill="#c59f77"/>
      <path d="M0 151H70M530 151H600" stroke="#f8d37a" strokeWidth="12"/>
      <path d="M65 171H535" stroke="#193e68" strokeWidth="6"/>
      {[70,530].map((cx,i) => {
        const height = 46 * (i === 0 ? 100 - position : position) / 100;
        return (
          <g key={cx}>
            <rect x={cx-29} y="177" width="58" height="83" fill="#dbe4ec"/>
            <rect x={cx-34} y="171" width="68" height="11" rx="2" fill="#93b1c7"/>
            {height > 0 && <path transform={`translate(${cx} 187)`} fill="#064fba"
              d={`M-5 0 H5 V${height} H14 L0 ${height+13} L-14 ${height} H-5Z`}/>}
          </g>
        );
      })}
      <path d="M42 126H558M42 138H558" stroke="#216292" strokeWidth="4"/>
      {Array.from({ length: 25 }, (_,i) => <path key={i} d={`M${48+21*i} 126v26`} stroke="#236390" strokeWidth="2.5"/>)}
      <rect x="40" y="150" width="520" height="17" rx="3" fill="#165596"/>
      <rect x="40" y="150" width="520" height="5" rx="2" fill="#569bce"/>
      <g transform={`translate(${x} 150)`}>
        <ellipse rx="23" ry="3" fill="#09244e" opacity=".3"/>
        <path d="M-3 -33L-7 -4h-5M1 -32L9 -4h5" stroke="#122d53" strokeWidth="8" strokeLinecap="round" fill="none"/>
        <rect x="-11" y="-62" width="22" height="35" rx="7" fill="#ec6322"/>
        <rect x="-19" y="-59" width="12" height="28" rx="5" fill="#163a63"/>
        <path d="M0 -54L4 -39L13 -35" stroke="#ff9b47" strokeWidth="7" strokeLinecap="round" fill="none"/>
        <circle cy="-71" r="10" fill="#f3b07b"/>
        <path d="M-7 -63Q-21 -81 1 -84Q11 -84 12 -75H2L-3 -65Z" fill="#252743"/>
        <path d="M0 -121v24m-9 -9 9 9 9 -9" fill="none" stroke="#af3d0a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
    </svg>
  );
}

export function BridgeWalk({ langMode }: { langMode: LangMode }) {
  const [position, setPosition] = useState(50);
  const t = (fa: string, en: string) => pickLangText(langMode, fa, en);
  const percent = (n: number) => t(n.toLocaleString('fa-IR') + '٪', n + '%');
  const left = t('سمت چپ', 'Left');
  const right = t('سمت راست', 'Right');
  const near = position < 50 ? left : right;
  const share = percent(Math.max(position, 100 - position));
  return (
    <section className="day-scene day-walk lg-card" aria-labelledby="walk-title">
      <div className="day-copy">
        <div className="day-kicker"><Footprints/>{t('روی پل', 'On the bridge')}</div>
        <h2 id="walk-title">{t('وزنت کجا می‌رود؟', 'Where does your weight go?')}</h2>
        <BilingualSubtitle langMode={langMode} fa="مسیر انتقال بار" en="How loads travel"/>
        <p>{t('تو و دوستت دو سر یک نیمکت را بلند کرده‌اید. اگر کسی نزدیک تو بنشیند، کدام‌تان سنگینی بیشتری حس می‌کنید؟ روی پل هم همین اتفاق می‌افتد. دو تکیه‌گاهِ دو سر پل کار دست‌های شما را می‌کنند.',
          'You and a friend are holding opposite ends of a bench. If someone sits closer to you, who feels more of the weight? Now imagine the ends of the bridge in place of your hands.')}</p>
      </div>
      <div className="day-visual">
        <SideView position={position}/>
        <div dir="ltr" className="day-shares" aria-hidden="true">
          <span dir="auto">{left} <b>{percent(100-position)}</b></span>
          <span dir="auto">{right} <b>{percent(position)}</b></span>
        </div>
        <label className="day-slider">
          <input type="range" dir="ltr" value={position} min="0" max="100" step="5"
            aria-valuetext={`${left} ${percent(100-position)}، ${right} ${percent(position)}`}
            onChange={e => setPosition(e.currentTarget.valueAsNumber)}/>
          <span><MoveHorizontal/>{t('جای دانشجو را روی پل تغییر بده', 'Move the student across the bridge')}</span>
        </label>
      </div>
      <div className="day-note">
        <strong>{position === 50 ? t('وسط پل، سهم هر طرف نصف است.', 'In the middle, each end takes half.')
          : t(`${near}، ${share} از وزنت را تحمل می‌کند.`, `The ${near.toLowerCase()} end takes ${share} of your weight.`)}</strong>
        <p>{t('مهندس‌ها به نیروهایی مثل وزن تو که به پل وارد می‌شوند «بار» می‌گویند. بار از کف پل به تیرهای زیر پایت می‌رسد و از آنجا به تکیه‌گاه‌ها. زیر هر تکیه‌گاه، بخشی به اسم «پی» این نیرو را روی زمین پخش می‌کند.',
          'Engineers call forces like your weight “loads”. Beams carry these loads from the deck to the supports. A foundation under each support spreads that force into the ground.')}</p>
        <small>{t('این مدل ساده فقط سهم وزن یک نفر را در حالت ایستاده نشان می‌دهد. خود پل هم وزن دارد.',
          'The model shows just one person standing still on a simply supported bridge. The bridge has weight of its own too.')}</small>
      </div>
    </section>
  );
}
