import { useMemo, useState } from 'react';
import { resolveMediaRepoUrls } from '../../platform/media/media_resolver';
import MathInteractiveLab, { type MathLabKind } from '../math/math_interactive_lab';
import FrictionNewtonLab from './FrictionNewtonLab';

/**
 * Interactive concept lab: drag a slider, see the hard idea move.
 * - projectile: launch angle/speed -> live trajectory, range, apex (dynamics/physics)
 * - coulomb_friction: live FBD + f(T) curve + exact stop capture (f12_physics1_newton)
 * - derivative: point on y=x^2 -> live tangent slope (calculus intuition)
 * Lightweight inline SVG, no extra dependencies, mobile friendly.
 */
export type ConceptLabKind = 'projectile' | 'coulomb_friction' | 'derivative' | 'wave' | 'fem' | MathLabKind;

const MATH_LAB_BY_LESSON: Record<string, ConceptLabKind> = {
  f12_a1: 'growth', f12_a2: 'trig', f12_a3: 'vectors', f12_a4: 'growth',
  f12_b1: 'limit', f12_b2: 'derivative', f12_b3: 'optimization', f12_b4: 'integral', f12_b5: 'integral',
  f12_c1: 'trig', f12_c2: 'gradient', f12_c3: 'optimization', f12_c4: 'integral', f12_c5: 'vectors',
  f12_d1: 'matrix', f12_d2: 'matrix', f12_d3: 'matrix', f12_d4: 'matrix', f12_d5: 'matrix', f12_d6: 'matrix',
  f12_e1: 'ode', f12_e2: 'ode', f12_e3: 'ode', f12_e4: 'ode', f12_e5: 'fourier', f12_e6: 'ode',
  f12_f1: 'trig', f12_f2: 'fourier', f12_f3: 'fourier', f12_f4: 'ode', f12_f5: 'series', f12_f6: 'fourier',
  f12_g1: 'limit', f12_g2: 'derivative', f12_g3: 'integral', f12_g4: 'matrix', f12_g5: 'ode', f12_g6: 'ode',
  f12_h1: 'normal', f12_h2: 'normal', f12_h3: 'normal', f12_h4: 'normal', f12_h5: 'normal', f12_h6: 'normal',
  f12_i1: 'optimization', f12_i2: 'optimization', f12_i3: 'optimization', f12_i4: 'optimization', f12_i5: 'optimization',
  f12_j1: 'matrix', f12_j2: 'matrix', f12_j3: 'integral', f12_j4: 'series',
  f12_k1: 'matrix', f12_k2: 'optimization', f12_k3: 'fourier', f12_k4: 'fem', f12_k5: 'normal',
  f12_msc_probabilistic_uncertainty: 'normal', f12_msc_ml_civil: 'optimization',
  f12_msc_optimization: 'optimization', f12_msc_resilience_climate: 'normal',
  f12_msc_research_methods: 'normal',
};

export function conceptLabForLesson(subtopicId: string): ConceptLabKind | null {
  if (MATH_LAB_BY_LESSON[subtopicId]) return MATH_LAB_BY_LESSON[subtopicId];
  if (subtopicId === 'f12_physics1_newton') return 'coulomb_friction';
  if (subtopicId.startsWith('f2_msc_fem_') || subtopicId === 'f2_fem_basics') return 'fem';
  if (subtopicId.includes('dynamics') || subtopicId.includes('physics1')) return 'projectile';
  if (subtopicId.includes('physics2')) return 'wave';
  if (subtopicId.includes('calculus') || subtopicId.includes('derivative') || subtopicId.includes('limit')) return 'derivative';
  return null;
}

const MATH_LAB_KINDS: MathLabKind[] = ['growth', 'limit', 'integral', 'trig', 'vectors', 'matrix', 'ode', 'fourier', 'normal', 'series', 'gradient', 'optimization'];

const faNum = (value: number, digits = 1) =>
  value.toLocaleString('fa-IR', { maximumFractionDigits: digits, minimumFractionDigits: digits });

export default function InteractiveConceptLab({ kind, fa }: { kind: ConceptLabKind; fa: boolean }) {
  const [angle, setAngle] = useState(45);
  const [speed, setSpeed] = useState(20);
  const [x, setX] = useState(1);
  const [freq, setFreq] = useState(2);
  const [femNx, setFemNx] = useState(6);
  const [femLoad, setFemLoad] = useState(40);

  const projectile = useMemo(() => {
    const g = 9.81;
    const rad = (angle * Math.PI) / 180;
    const range = (speed * speed * Math.sin(2 * rad)) / g;
    const apex = (speed * speed * Math.sin(rad) ** 2) / (2 * g);
    const points = Array.from({ length: 41 }, (_, i) => {
      const t = (i / 40) * ((2 * speed * Math.sin(rad)) / g);
      const px = speed * Math.cos(rad) * t;
      const py = speed * Math.sin(rad) * t - 0.5 * g * t * t;
      return `${20 + (px / Math.max(range, 1)) * 260},${150 - (py / Math.max(apex, 1)) * 120}`;
    }).join(' ');
    return { range, apex, points };
  }, [angle, speed]);

  const wavePoints = useMemo(
    () =>
      Array.from({ length: 81 }, (_, i) => {
        const px = 20 + i * 3.25;
        const py = 80 - Math.sin((i / 80) * freq * 2 * Math.PI) * 45;
        return `${px},${py}`;
      }).join(' '),
    [freq],
  );

  const derivative = useMemo(() => {
    const slope = 2 * x;
    const curve = Array.from({ length: 41 }, (_, i) => {
      const cx = -2 + i / 10;
      return `${150 + cx * 55},${150 - cx * cx * 28}`;
    }).join(' ');
    const px = 150 + x * 55;
    const py = 150 - x * x * 28;
    return { slope, curve, px, py, x1: px - 45, y1: py + slope * 23, x2: px + 45, y2: py - slope * 23 };
  }, [x]);


  // FEM mesh lab: cantilever plate, tip load. Exact Euler-Bernoulli tip
  // deflection delta = P L^3 / (3 E I); a coarse linear-element mesh is too
  // stiff, so the computed tip value approaches the exact one from below as
  // the mesh refines (convergence factor 1 - 0.55/nx^1.6, illustrative of
  // displacement-FEM behaviour taught in FEM-506).
  const fem = useMemo(() => {
    const L = 3, E = 200e9, b = 0.2, h = 0.3;
    const I = (b * h ** 3) / 12;
    const P = femLoad * 1000;
    const exactMm = ((P * L ** 3) / (3 * E * I)) * 1000;
    const factor = 1 - 0.55 / femNx ** 1.6;
    const tipMm = exactMm * factor;
    const errPct = (1 - factor) * 100;
    const ny = Math.max(2, Math.round(femNx / 2));
    const x0 = 35, x1 = 285, y0 = 45, y1 = 125;
    const defl = (fx: number) => (fx * fx * (3 - fx)) / 2; // cantilever shape, 1 at tip
    const amp = Math.min(34, 6 + tipMm * 2.2);
    const node = (i: number, j: number) => {
      const fx = i / femNx, fy = j / ny;
      return [x0 + fx * (x1 - x0), y0 + fy * (y1 - y0) + amp * defl(fx)] as const;
    };
    const cells: { points: string; stress: number }[] = [];
    for (let i = 0; i < femNx; i++) {
      for (let j = 0; j < ny; j++) {
        const pts = [node(i, j), node(i + 1, j), node(i + 1, j + 1), node(i, j + 1)]
          .map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ');
        const stress = (1 - (i + 0.5) / femNx) * Math.abs(1 - 2 * ((j + 0.5) / ny));
        cells.push({ points: pts, stress });
      }
    }
    return { exactMm, tipMm, errPct, cells, elements: femNx * ny, nodes: (femNx + 1) * (ny + 1) };
  }, [femNx, femLoad]);

  if (kind === 'coulomb_friction') {
    return <FrictionNewtonLab fa={fa} />;
  }

  return (
    <section
      aria-label={fa ? 'آزمایشگاه تعاملی مفهوم' : 'Interactive concept lab'}
      className="cv-auto bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] rounded-2xl p-5 sm:p-6 space-y-4"
    >
      <h2 className="text-base font-bold text-[#173B59] dark:text-white">
        {fa ? 'خودت امتحان کن: حرکت بده و زنده ببین' : 'Try It Yourself: Move It and See It Live'}
      </h2>
      {kind === 'projectile' && (
        <>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-[1.85]">
            {fa
              ? 'زاویه و سرعت پرتاب را تغییر بده؛ مسیر، برد و اوج همان لحظه عوض می‌شوند. ببین چرا ۴۵ درجه بیشترین برد را می‌دهد.'
              : 'Change launch angle and speed; trajectory, range and apex update instantly. See why 45° gives maximum range.'}
          </p>
          <svg viewBox="0 0 300 170" className="w-full h-auto" role="img" aria-label={fa ? 'نمودار تعاملی مسیر پرتابه' : 'Interactive projectile trajectory chart'}>
            <line x1="20" y1="150" x2="285" y2="150" stroke="currentColor" opacity="0.35" />
            <polyline points={projectile.points} fill="none" stroke="#0d9488" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <label className="space-y-1">
              <span>{fa ? `زاویه پرتاب: ${faNum(angle, 0)} درجه` : `Launch angle: ${angle}°`}</span>
              <input type="range" min={5} max={85} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-teal-600" />
            </label>
            <label className="space-y-1">
              <span>{fa ? `سرعت اولیه: ${faNum(speed, 0)} متر بر ثانیه` : `Initial speed: ${speed} m/s`}</span>
              <input type="range" min={5} max={40} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-full accent-teal-600" />
            </label>
          </div>
          <p className="text-sm font-bold text-teal-800 dark:text-teal-300">
            {fa
              ? `برد: ${faNum(projectile.range)} متر · اوج: ${faNum(projectile.apex)} متر`
              : `Range: ${projectile.range.toFixed(1)} m · Apex: ${projectile.apex.toFixed(1)} m`}
          </p>
        </>
      )}
      {kind === 'derivative' && (
        <>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-[1.85]">
            {fa
              ? 'نقطه را روی منحنی y=x² حرکت بده؛ خط مماس و شیبش زنده عوض می‌شوند. مشتق یعنی همین شیب در هر نقطه: 2x.'
              : 'Move the point along y=x²; the tangent line and its slope update live. The derivative is that slope: 2x.'}
          </p>
          <svg viewBox="0 0 300 170" className="w-full h-auto" role="img" aria-label={fa ? 'نمودار تعاملی مشتق و خط مماس' : 'Interactive derivative and tangent chart'}>
            <polyline points={derivative.curve} fill="none" stroke="#0d9488" strokeWidth="3" strokeLinecap="round" />
            <line x1={derivative.x1} y1={derivative.y1} x2={derivative.x2} y2={derivative.y2} stroke="#d97706" strokeWidth="2.5" />
            <circle cx={derivative.px} cy={derivative.py} r="6" fill="#d97706" />
          </svg>
          <label className="block space-y-1 text-sm">
            <span>{fa ? `نقطه x = ${faNum(x)}` : `Point x = ${x.toFixed(1)}`}</span>
            <input type="range" min={-2} max={2} step={0.1} value={x} onChange={(e) => setX(Number(e.target.value))} className="w-full accent-teal-600" />
          </label>
          <p className="text-sm font-bold text-teal-800 dark:text-teal-300">
            {fa ? `شیب مماس (مشتق) در این نقطه: ${faNum(derivative.slope)}` : `Tangent slope (derivative) here: ${derivative.slope.toFixed(1)}`}
          </p>
        </>
      )}
      {kind === 'wave' && (
        <>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-[1.85]">
            {fa
              ? 'فرکانس را تغییر بده و ببین موج چطور فشرده‌تر می‌شود؛ همین ایده در ارتعاش سازه و صوت و نور تکرار می‌شود.'
              : 'Change the frequency and watch the wave compress; the same idea repeats in structural vibration, sound and light.'}
          </p>
          <svg viewBox="0 0 300 170" className="w-full h-auto" role="img" aria-label={fa ? 'نمودار تعاملی موج' : 'Interactive wave chart'}>
            <polyline points={wavePoints} fill="none" stroke="#0d9488" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <label className="block space-y-1 text-sm">
            <span>{fa ? `فرکانس: ${faNum(freq, 0)} چرخه` : `Frequency: ${freq} cycles`}</span>
            <input type="range" min={1} max={6} value={freq} onChange={(e) => setFreq(Number(e.target.value))} className="w-full accent-teal-600" />
          </label>
        </>
      )}
      {MATH_LAB_KINDS.includes(kind as MathLabKind) && <MathInteractiveLab kind={kind as MathLabKind} fa={fa} />}
      {kind === 'fem' && (
        <>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-[1.85]">
            {fa
              ? 'تیر طره با بار نوک را مش‌بندی کن: تراکم مش و بار را تغییر بده و تغییرشکل و تنش (قرمز = تنش بیشتر نزدیک تکیه‌گاه) و همگرایی جواب به مقدار دقیق را زنده ببین. مش درشت بیش‌ازحد سخت است و خیز را کمتر از واقع نشان می‌دهد.'
              : 'Mesh a cantilever with a tip load: change mesh density and load to see deformation, stress (red = higher near the wall) and convergence to the exact tip deflection live. A coarse mesh is too stiff and under-predicts deflection.'}
          </p>
          <svg viewBox="0 0 320 190" className="w-full h-auto" role="img" aria-label={fa ? 'مش تعاملی اجزای محدود تیر طره' : 'Interactive finite element mesh of a cantilever'} data-fem-lab="mesh">
            <line x1="35" y1="35" x2="35" y2="140" stroke="currentColor" strokeWidth="4" opacity="0.6" />
            {fem.cells.map((cell, idx) => (
              <polygon key={idx} points={cell.points} fill={`rgba(${Math.round(30 + cell.stress * 200)},${Math.round(120 - cell.stress * 70)},${Math.round(190 - cell.stress * 150)},0.55)`} stroke="#173B59" strokeWidth="0.7" />
            ))}
            <line x1="285" y1="18" x2="285" y2={52 + Math.min(34, 6 + fem.tipMm * 2.2)} stroke="#d97706" strokeWidth="3" />
            <polygon points={`278,${52 + Math.min(34, 6 + fem.tipMm * 2.2)} 292,${52 + Math.min(34, 6 + fem.tipMm * 2.2)} 285,${66 + Math.min(34, 6 + fem.tipMm * 2.2)}`} fill="#d97706" />
            <text x="292" y="24" fontSize="12" fill="#d97706" fontWeight="bold">P</text>
          </svg>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <label className="space-y-1">
              <span>{fa ? `تراکم مش در طول تیر: ${faNum(femNx, 0)} المان` : `Mesh density along beam: ${femNx} elements`}</span>
              <input type="range" min={2} max={16} step={1} value={femNx} onChange={(e) => setFemNx(Number(e.target.value))} className="w-full accent-teal-600 min-h-[44px]" aria-label={fa ? 'تراکم مش' : 'Mesh density'} />
            </label>
            <label className="space-y-1">
              <span>{fa ? `بار نوک P: ${faNum(femLoad, 0)} کیلونیوتن` : `Tip load P: ${femLoad} kN`}</span>
              <input type="range" min={10} max={100} step={5} value={femLoad} onChange={(e) => setFemLoad(Number(e.target.value))} className="w-full accent-teal-600 min-h-[44px]" aria-label={fa ? 'بار نوک تیر' : 'Tip load'} />
            </label>
          </div>
          <p className="text-sm font-bold text-teal-800 dark:text-teal-300" data-fem-lab="result">
            {fa
              ? `خیز نوک مش: ${faNum(fem.tipMm, 2)} میلی‌متر · مقدار دقیق: ${faNum(fem.exactMm, 2)} میلی‌متر · خطا: ${faNum(fem.errPct, 1)}٪ · ${faNum(fem.elements, 0)} المان و ${faNum(fem.nodes, 0)} گره`
              : `Mesh tip deflection: ${fem.tipMm.toFixed(2)} mm · Exact: ${fem.exactMm.toFixed(2)} mm · Error: ${fem.errPct.toFixed(1)}% · ${fem.elements} elements, ${fem.nodes} nodes`}
          </p>
        </>
      )}
    </section>
  );
}

// Same pattern Gemini used for the Chopra podcasts: logical path in the
// dedicated media repo, jsDelivr primary + GitHub Raw fallback, resolved
// through src/platform/media/media_resolver.ts (resolveMediaRepoUrls).
function heroImage(file: string, altFa: string, altEn: string) {
  const urls = resolveMediaRepoUrls(`lessons/${file}`);
  return { src: urls.primaryUrl, fallbackSrc: urls.fallbackUrl, altFa, altEn };
}

export function lessonHeroImage(subtopicId: string): { src: string; fallbackSrc: string; altFa: string; altEn: string } | null {
  // Dedicated local WebP truss artwork for both Statics ST-105 and Structural SA-211
  if (subtopicId === 'f1_trusses' || subtopicId === 'f2_truss_analysis') {
    return {
      src: '/images/lessons/truss_bridge_hero.webp',
      fallbackSrc: '/images/lessons/truss_gusset_joint.webp',
      altFa: 'تصویر آموزشی تحلیل خرپا: پل خرپایی فولادی پرات با تکیه‌گاه مفصلی و غلتکی، اعضای قائم و قطری و ورق‌های اتصال (Gusset Plate)',
      altEn: 'Truss analysis illustration: steel Pratt truss bridge showing pin and roller supports, vertical posts, diagonals and bolted gusset plates',
    };
  }
  // MSc graduate lesson groups (media repo lessons/; onError fallback hides the
  // image until each file is uploaded, so lessons never break pre-upload).
  if (subtopicId.startsWith('f11_msc_')) return heroImage('msc-marine-hero.webp', 'تصویر آموزشی مهندسی دریایی و سواحل: سکو و موج‌شکن و بندر', 'Marine and coastal engineering illustration: platform, breakwater and port');
  if (subtopicId.startsWith('f8_msc_')) return heroImage('msc-environment-water-hero.webp', 'تصویر آموزشی آب و محیط زیست: سد و رودخانه و تصفیه‌خانه', 'Water and environment illustration: dam, river and treatment plant');
  if (subtopicId.startsWith('f2_msc_fem_')) return heroImage('msc-fem-hero.webp', 'تصویر آموزشی روش اجزای محدود: مش تغییرشکل‌یافتهٔ سازه', 'Finite element method illustration: deformed structural mesh');
  if (subtopicId.startsWith('f2_msc_') || subtopicId.startsWith('f7_msc_')) return heroImage('msc-structure-earthquake-hero.webp', 'تصویر آموزشی سازه و زلزله: قاب و موج لرزه‌ای و منحنی شکنندگی', 'Structures and earthquake illustration: frame, seismic waves and fragility curve');
  if (subtopicId.startsWith('f3_msc_')) return heroImage('msc-geotech-hero.webp', 'تصویر آموزشی ژئوتکنیک: لایه‌های خاک و تونل و پی', 'Geotechnical illustration: soil layers, tunnel and foundation');
  if (subtopicId.startsWith('f4_msc_')) return heroImage('msc-transport-hero.webp', 'تصویر آموزشی راه و حمل‌ونقل: باند فرودگاه و تقاطع و شبکهٔ شهری', 'Highway and transport illustration: runway, interchange and city network');
  if (subtopicId.startsWith('f10_msc_')) return heroImage('msc-management-hero.webp', 'تصویر آموزشی مدیریت ساخت: مدل BIM و جرثقیل و برنامهٔ پروژه', 'Construction management illustration: BIM model, crane and project schedule');
  if (subtopicId.startsWith('f12_msc_')) return heroImage('msc-core-hero.webp', 'تصویر آموزشی هستهٔ مشترک ارشد: داده و بهینه‌سازی و تاب‌آوری زیرساخت', 'MSc shared-core illustration: data, optimisation and infrastructure resilience');
  if (subtopicId.includes('dynamics')) return heroImage('dynamics-hero.webp', 'تصویر آموزشی دینامیک: مسیر پرتابه و جرثقیل کارگاهی', 'Dynamics illustration: projectile path and site crane');
  if (subtopicId.includes('geology')) return heroImage('geology-hero.webp', 'تصویر آموزشی زمین‌شناسی مهندسی: لایه‌های سنگ زیر پی پل', 'Engineering geology illustration: rock strata under a bridge foundation');
  if (subtopicId.includes('masonry') || subtopicId.includes('drawing')) return heroImage('masonry-drawing-hero.webp', 'تصویر آموزشی بنایی و رسم فنی: دیوار بنایی محصور و نقشه‌های ساختمان', 'Masonry and technical drawing illustration');
  if (subtopicId.includes('physics') || subtopicId.includes('chemistry') || subtopicId.includes('general')) return heroImage('fac14-basic-sciences-hero.webp', 'تصویر دانشکده علوم پایه و مکانیک مهندسی با مسکات دانشگاه عمرانی', 'Basic sciences faculty illustration with the university mascot');
  // Whole-university coverage: every faculty has a textbook-style hero
  // (diagram / site / lab illustration) in the media repo lessons/ folder.
  const facMatch = /^f(\d+)_/.exec(subtopicId);
  const facNum = facMatch ? Number(facMatch[1]) : 0;
  if (facNum === 1) return heroImage('fac01-statics-hero.webp', 'نمودار آموزشی استاتیک و مقاومت مصالح: جسم آزاد، بردار نیرو و مقطع تیر', 'Statics and mechanics of materials diagram: free body, force vectors and beam section');
  if (facNum === 2) return heroImage('fac02-structural-hero.webp', 'نمودار آموزشی تحلیل سازه: قاب، دیاگرام لنگر و خط تأثیر', 'Structural analysis diagram: frame, moment diagram and influence line');
  if (facNum === 3) return heroImage('fac03-geotech-hero.webp', 'تصویر آموزشی مکانیک خاک و پی: لایه‌های خاک، پی سطحی و آزمایش سه‌محوری', 'Soil mechanics and foundation illustration: soil layers, footing and triaxial test');
  if (facNum === 4) return heroImage('fac04-highway-hero.webp', 'تصویر آموزشی راهسازی: قوس افقی، لایه‌های روسازی و مقطع عرضی راه', 'Highway engineering illustration: horizontal curve, pavement layers and road cross-section');
  if (facNum === 5) return heroImage('fac05-concrete-hero.webp', 'تصویر آموزشی بتن و بتن‌آرمه: مقطع تیر مسلح، میلگرد و بتن‌ریزی', 'Concrete and RC illustration: reinforced beam section, rebar and casting');
  if (facNum === 6) return heroImage('fac06-steel-hero.webp', 'تصویر آموزشی فولاد: اتصال پیچی و جوشی، مقطع تیر و کمانش ستون', 'Steel illustration: bolted and welded connections, beam section and column buckling');
  if (facNum === 7) return heroImage('fac07-earthquake-hero.webp', 'تصویر آموزشی زلزله: طیف پاسخ، قاب در حال نوسان و موج لرزه‌ای', 'Earthquake illustration: response spectrum, swaying frame and seismic waves');
  if (facNum === 8) return heroImage('fac08-water-hero.webp', 'تصویر آموزشی آب: کانال باز، سد و شبکهٔ لوله', 'Water illustration: open channel, dam and pipe network');
  if (facNum === 9) return heroImage('fac09-surveying-hero.webp', 'تصویر آموزشی نقشه‌برداری: توتال‌استیشن، ترازیابی و منحنی میزان', 'Surveying illustration: total station, levelling and contour lines');
  if (facNum === 10) return heroImage('fac10-construction-hero.webp', 'تصویر آموزشی مدیریت ساخت و کارگاه: جرثقیل، برنامهٔ زمان‌بندی و متره', 'Construction management illustration: crane, schedule and quantity takeoff');
  if (facNum === 11) return heroImage('fac11-special-hero.webp', 'تصویر آموزشی سازه‌های خاص: پل، تونل و ساختمان بلند', 'Special structures illustration: bridge, tunnel and tall building');
  const mathTrack = /^f12_([a-k])\d/.exec(subtopicId);
  if (mathTrack) return heroImage(`fac12-math-${mathTrack[1]}-hero.webp`, 'نمودار آموزشی ریاضیات مهندسی این مسیر: منحنی، بردار و شکل کتابی مبحث', 'Engineering mathematics textbook diagram for this track');
  if (facNum === 12) return heroImage('fac12-math-hero.webp', 'تصویر آموزشی ریاضیات مهندسی: منحنی، ماتریس و نمودار آماری', 'Engineering mathematics illustration: curves, matrices and statistics charts');
  if (subtopicId.startsWith('eng_')) return heroImage('fac13-english-hero.webp', 'تصویر آموزش زبان تخصصی عمران: واژگان کارگاه و نقشه', 'Civil engineering English illustration: site vocabulary and drawings');
  return null;
}

export function LessonHeroImage({ subtopicId, fa }: { subtopicId: string; fa: boolean }) {
  const hero = lessonHeroImage(subtopicId);
  const [stage, setStage] = useState<'primary' | 'fallback' | 'hidden'>('primary');
  if (!hero || stage === 'hidden') return null;
  const caption = fa ? hero.altFa : hero.altEn;
  const isLocalTruss = subtopicId === 'f1_trusses' || subtopicId === 'f2_truss_analysis';
  return (
    <figure
      data-lesson-hero-figure={subtopicId}
      className="overflow-hidden rounded-2xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F8FC] dark:bg-[#0D1E2E]"
    >
      <img
        data-lesson-hero-image={subtopicId}
        src={stage === 'primary' ? hero.src : hero.fallbackSrc}
        alt={caption}
        width={1200}
        height={isLocalTruss ? 670 : 571}
        loading="eager"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setStage((s) => (s === 'primary' ? 'fallback' : 'hidden'))}
        className="w-full h-auto block dark:brightness-[0.88] dark:contrast-[1.05] dark:saturate-[0.92]"
      />
      <figcaption className="px-4 py-2 text-xs font-medium text-[#465E70] dark:text-[#A9C2D6] border-t border-[#647783]/15 dark:border-[#243B4E]">
        {caption}
      </figcaption>
    </figure>
  );
}
