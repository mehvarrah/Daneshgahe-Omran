import { TextbookMath } from '../../lesson/TextbookMath';
import React from 'react';
import { Lightbulb } from 'lucide-react';
import {
  axial,
  criticalKN,
  materials,
  maxLoad,
  section,
  span,
  type StudioInput,
} from '../../../lib/structural/studio_response';

type Props = { input: StudioInput; fa: boolean };
export function Readings({ input: s, fa }: Props) {
  const p = s.progress;
  const pair = (a: string, x: string, b: string, y: string) => (
    <div className="fem-readings" dir="ltr">
      <div>
        <span dir="auto">{a}</span>
        <b>{x}</b>
      </div>
      <div>
        <span dir="auto">{b}</span>
        <b>{y}</b>
      </div>
    </div>
  );
  switch (s.scene) {
    case 'tension_comp': {
      const v = axial(p);
      return pair(
        fa ? 'کشش' : 'Tension',
        v.tension.toFixed(1) + ' kN',
        fa ? 'فشار' : 'Compression',
        v.compression.toFixed(1) + ' kN',
      );
    }
    case 'cantilever':
      return pair(
        fa ? 'خیز نوک' : 'Tip deflection',
        (s.beam.deflection(span) * p).toFixed(1) + ' mm',
        fa ? 'نیرو' : 'Load',
        (maxLoad * p).toFixed(1) + ' kN',
      );
    case 'cross_section': {
      const v = section(p, s.moment, s.shear);
      return pair(
        fa ? 'خمش' : 'Bending',
        '±' + v.sigma.toFixed(2) + ' MPa',
        fa ? 'برش بیشینه' : 'Peak shear',
        v.tau.toFixed(2) + ' MPa',
      );
    }
    case 'material_lab': {
      const m = materials(p);
      return pair(
        fa ? 'کشش فولاد' : 'Steel tension',
        m.steel.toFixed(0) + ' MPa',
        fa ? 'فشار بتن' : 'Concrete',
        m.concrete.toFixed(1) + ' MPa',
      );
    }
    case 'load_path':
      return pair(
        fa ? 'هر تکیه‌گاه' : 'Each support',
        (p * 60).toFixed(1) + ' kN',
        fa ? 'بار وسط' : 'Midspan load',
        (p * 120).toFixed(1) + ' kN',
      );
  }
}

function Plot({
  label,
  readout,
  fn,
  domain = 1,
  scale,
  at = 1,
  warm = false,
  split,
  xScale,
}: {
  label: string;
  readout: string;
  fn: (x: number) => number;
  scale: number;
  domain?: number;
  at?: number;
  warm?: boolean;
  split?: number;
  xScale?: (t: number) => number;
}) {
  const points = Array.from({ length: 49 }, (_, i) => i / 48);
  if (split !== undefined) points.push(split - 0.00001, split);
  const x = (t: number) => 6 + (xScale ? xScale(t) : t) * 200,
    y = (t: number) => 35 - (fn(domain * t) / scale) * 28;
  const path = points
    .sort((a, b) => a - b)
    .map((t) => x(t) + ',' + y(t))
    .join(' ');
  return (
    <div className="fem-plot" dir="ltr" data-warm={warm}>
      <div>
        <strong>{label}</strong>
        <b>{readout}</b>
      </div>
      <svg viewBox="0 0 212 70" role="img" aria-label={label + ' ' + readout}>
        <path d="M6 4V65 M6 35H206" stroke="currentColor" opacity=".32" fill="none" />
        <polygon points={'6,35 ' + path + ' 206,35'} fill="currentColor" opacity=".11" />
        <polyline points={path} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
        <circle cx={x(at)} cy={y(at)} r={4.5} fill="currentColor" stroke="white" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

export function Explanation({ input: s, fa }: Props) {
  const t = (a: string, b: string) => (fa ? a : b);
  const p = s.progress;
  function content(title: string, note: string, eq: string, detail: string, plots?: React.ReactNode) {
    return (
      <div className="fem-lesson">
        <h3>
          <Lightbulb size={19} />
          {title}
        </h3>
        <p>{note}</p>
        {plots && (
          <>
            <div className="fem-plots">{plots}</div>
            <div className="fem-axis">
              {s.scene === 'cantilever'
                ? t('از گیردار تا نوک تیر', 'From wall to free end')
                : s.scene === 'tension_comp'
                  ? t('محور افقی · جابه‌جایی گیره (۰ تا ۱٫۲ میلی‌متر)', 'Grip travel · 0 to 1.2 mm')
                  : s.scene === 'cross_section'
                    ? t('از پایین مقطع تا بالا', 'From bottom to top fiber')
                    : t('کرنش فولاد تا ۲۰٪ و بتن تا ۰٫۳۵٪', 'Strain · steel to 20%, concrete to 0.35%')}
            </div>
          </>
        )}
        <details>
          <summary>{t('رابطه و فرض‌های مدل', 'Equation and assumptions')}</summary>
          <div dir="ltr">
            <TextbookMath expr={eq} size="sm" />
          </div>
          <p>{detail}</p>
        </details>
      </div>
    );
  }
  switch (s.scene) {
    case 'tension_comp': {
      const v = axial(p);
      return content(
        v.amplitude > 0
          ? t('چرا ستون خم شد؟', 'Why did the column bow?')
          : t('پیش از کمانش', 'Before buckling'),
        t(
          v.amplitude > 0
            ? `با رسیدن به بار بحرانی، کوتاه‌شدن بیشتر عمدتاً به خمش جانبی تبدیل می‌شود. جابه‌جایی وسط ستون اکنون ${v.amplitude.toLocaleString('fa-IR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} میلی‌متر است.`
            : 'با حرکت گیره‌ها، میلهٔ آبی بلندتر و ستون نارنجی کوتاه‌تر می‌شود. نیروی محوری دو عضو تا کمانش هم‌اندازه است.',
          v.amplitude > 0
            ? `Beyond the Euler load, further shortening mainly increases lateral bowing. Midpoint offset is ${v.amplitude.toFixed(1)} mm.`
            : 'The blue specimen stretches and the orange column shortens. The force magnitudes match until buckling.',
        ),
        'P_{\\rm cr} = \\frac{\\pi^2 EI}{L^2} = ' + criticalKN.toFixed(2) + '\\,\\mathrm{kN}',
        t(
          'دو عضو فولادی مفصلی با طول یک متر و مقطع ۲۰ × ۶۰ میلی‌متر، مدول ۲۰۰ گیگاپاسکال و جابه‌جایی تحمیلی تا ۱٫۲ میلی‌متر. پس از کمانش حول محور ضعیف، بار در تقریب مود اول ثابت فرض شده است. تغییر شکل بزرگ‌نمایی شده است.',
          'Pinned steel bars, 1 m long, 20 × 60 mm, E = 200 GPa. End travel up to 1.2 mm. Ideal first-mode approximation with constant weak-axis postbuckling load. Deformation exaggerated.',
        ),
        <>
          <Plot
            label="T"
            readout={v.tension.toFixed(1) + ' kN'}
            scale={300}
            at={p}
            fn={(x) => axial(x).tension}
          />
          <Plot
            label="C"
            readout={v.compression.toFixed(1) + ' kN'}
            scale={300}
            at={p}
            fn={(x) => axial(x).compression}
            warm
          />
        </>,
      );
    }
    case 'cantilever': {
      const b = s.beam;
      return content(
        t('بار را به تکیه‌گاه نزدیک کن', 'Move the load toward the wall'),
        t(
          'بار ثابت می‌ماند اما با کوتاه شدن بازوی آن، لنگر پای گیردار و خیز نوک کاهش می‌یابند. بال بالا کشیده و بال پایین فشرده می‌شود.',
          'At a fixed load, shortening the lever arm reduces the root moment and tip deflection. The top flange stretches and the bottom flange compresses.',
        ),
        '\\delta(L) = -\\frac{P a^2(3L-a)}{6EI}',
        t(
          'حل خطی اجزای محدود با موتور قاب دوبعدی دانشگاه، طول ۴ متر، سختی خمشی ۲۰۰۰۰ کیلونیوتن متر مربع. بار قائم تا ۴۰ کیلونیوتن. خیز ۲۴ برابر نمایش داده شده است. رنگ‌ها علامت تنش خمشی را نشان می‌دهند.',
          'Linear FEM with the university frame solver. Span 4 m, EI = 20,000 kN·m², downward force up to 40 kN. Deflection shown at 24×. Color denotes the sign of bending stress.',
        ),
        <>
          <Plot
            label="V"
            readout={(b.shear(0) * p).toFixed(1) + ' kN'}
            domain={4}
            scale={40}
            fn={(x) => b.shear(x) * p}
            split={b.a / span}
            at={0}
          />
          <Plot
            label="M"
            readout={(b.moment(0) * p).toFixed(1) + ' kN·m'}
            domain={4}
            scale={160}
            fn={(x) => b.moment(x) * p}
            warm
            at={0}
          />
          <Plot
            label="θ"
            readout={(b.rotation(4) * p).toFixed(2) + ' mrad'}
            domain={4}
            scale={16}
            fn={(x) => b.rotation(x) * p}
          />
          <Plot
            label="δ"
            readout={(b.deflection(4) * p).toFixed(2) + ' mm'}
            domain={4}
            scale={43}
            fn={(x) => b.deflection(x) * p}
            warm
          />
        </>,
      );
    }
    case 'cross_section': {
      const v = section(p, s.moment, s.shear);
      return content(
        t('روی محور خنثی چه می‌گذرد؟', 'What happens at mid-depth?'),
        t(
          'تنش خمشی در وسط مقطع صفر است، اما تنش برشی همان‌جا به بیشینه می‌رسد. طول نوارهای سمت راست اندازهٔ تنش برشی را نشان می‌دهد.',
          'Bending stress vanishes at mid-depth, where shear peaks. Right-hand bars show shear magnitude.',
        ),
        '\\sigma = -\\frac{My}{I},\\quad \\tau_{\\max}=\\frac{3V}{2A}',
        t(
          'مقطع مستطیلی توپر با عرض ۲۰۰ و ارتفاع ۴۰۰ میلی‌متر. نمودارها از پایین مقطع به بالا خوانده می‌شوند.',
          'Solid 200 × 400 mm rectangle. Charts run from the bottom fiber to the top fiber.',
        ),
        <>
          <Plot
            label="σ"
            readout={'±' + v.sigma.toFixed(1) + ' MPa'}
            scale={34}
            fn={(x) => (1 - 2 * x) * v.sigma}
          />
          <Plot
            label="τ"
            readout={v.tau.toFixed(2) + ' MPa'}
            warm
            scale={2.7}
            fn={(x) => 4 * x * (1 - x) * v.tau}
            at={0.5}
          />
        </>,
      );
    }
    case 'material_lab': {
      const m = materials(p);
      return content(
        t('فولاد و بتن چگونه تغییر می‌کنند؟', 'How do the two tests differ?'),
        t(
          'فولاد پس از تسلیم تغییر شکل زیادی می‌پذیرد. بتن در کرنش بسیار کوچک‌تری به اوج مقاومت فشاری می‌رسد. ترک بتن شماتیک است.',
          'Steel deforms substantially after yield. Concrete reaches peak compression at much smaller strain. Cracking is illustrative.',
        ),
        '\\sigma=\\frac{F}{A_0},\\quad\\varepsilon=\\frac{\\Delta L}{L_0}',
        t(
          'منحنی‌های نمونهٔ تنش مهندسی بر حسب کرنش، با مقیاس‌های مستقل. کرنش نهایی نمودار فولاد ۲۰٪ و بتن ۰٫۳۵٪ است. گام آزمایش در هر دو نمودار یکسان است، کرنش‌ها یکسان نیستند.',
          'Illustrative engineering stress vs strain with separate scales. Steel ends at 20% strain and concrete at 0.35%. Test steps are synchronized, strains differ.',
        ),
        <>
          <Plot
            label="σ–ε"
            readout={(m.steelStrain * 100).toFixed(2) + '%'}
            scale={425}
            at={p}
            fn={(x) => materials(x).steel}
            xScale={(x) => materials(x).steelStrain / 0.2}
          />
          <Plot
            label="σ–ε"
            readout={(m.concreteStrain * 100).toFixed(3) + '%'}
            scale={33}
            warm
            at={p}
            fn={(x) => materials(x).concrete}
          />
        </>,
      );
    }
    case 'load_path':
      return content(
        t('از تیر تا خاک', 'From the beam to the soil'),
        t(
          'بار متمرکز وسط دهانه بین دو ستون یکسان تقسیم می‌شود. نقاط نارنجی مسیر انتقال نیرو به پی‌ها را نشان می‌دهند.',
          'A centered point load is shared equally by the two identical columns. Orange markers trace the load path to the footings.',
        ),
        'R_1=R_2=\\frac{P}{2}',
        t(
          'قاب متقارن و بارگذاری قائم، بدون وزن سازه. حرکت نقاط نمایش مسیر نیروست و سرعت فیزیکی ندارد.',
          'Symmetric frame and vertical load. Self-weight omitted. Moving markers are symbolic.',
        ),
      );
  }
}
