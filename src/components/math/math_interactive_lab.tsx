import { useMemo, useState } from 'react';

/**
 * Interactive mathematics labs — one slider, one living diagram.
 * Every lab starts with an everyday, five-year-old-simple intuition in
 * Persian, then shows the formula and where civil engineering uses it.
 * Lightweight inline SVG, no dependencies, mobile friendly.
 */
export type MathLabKind =
  | 'growth' | 'limit' | 'integral' | 'trig' | 'vectors' | 'matrix'
  | 'ode' | 'fourier' | 'normal' | 'series' | 'gradient' | 'optimization';

const faNum = (v: number, d = 2) =>
  v.toLocaleString('fa-IR', { maximumFractionDigits: d, minimumFractionDigits: d });

interface LabText { titleFa: string; titleEn: string; eli5Fa: string; eli5En: string; formula: string; civilFa: string; civilEn: string; sliderFa: string; sliderEn: string; }

const TEXT: Record<MathLabKind, LabText> = {
  growth: { titleFa: 'آزمایشگاه رشد نمایی و لگاریتم', titleEn: 'Exponential growth & logarithm lab', eli5Fa: 'مثل بهرهٔ بانکی یا رشد جمعیت: هر قدم، به اندازهٔ خودش بزرگ‌تر می‌شود؛ اول کند، بعد ناگهان تند. لگاریتم برعکسش است: می‌پرسد چند بار دو برابر شده؟', eli5En: 'Like compound interest: each step grows by its own size — slow at first, then suddenly fast. The logarithm asks the reverse: how many doublings?', formula: 'y = e^(kx)   ·   ln(y) = kx', civilFa: 'در عمران: تحکیم خاک، واپاشی، رشد ترک و بهرهٔ هزینهٔ پروژه.', civilEn: 'Civil use: soil consolidation, decay, crack growth, project cost interest.', sliderFa: 'نرخ رشد k', sliderEn: 'Growth rate k' },
  limit: { titleFa: 'آزمایشگاه حد و پیوستگی', titleEn: 'Limit & continuity lab', eli5Fa: 'مثل نزدیک شدن به دیوار با قدم‌های نصفه: هیچ‌وقت نمی‌رسی، ولی دقیقاً می‌دانی کجا می‌رسی. حد یعنی همان مقصد.', eli5En: 'Like walking to a wall in half-steps: you never arrive, but you know exactly where you are heading. That destination is the limit.', formula: 'lim (x→a) f(x) = L', civilFa: 'در عمران: شیب لحظه‌ای، سرعت، و تعریف مشتق و انتگرال از همین‌جا می‌آید.', civilEn: 'Civil use: instantaneous slope and velocity; derivative and integral are built on limits.', sliderFa: 'نزدیکی به نقطه (قدم‌ها)', sliderEn: 'Closeness to the point (steps)' },
  integral: { titleFa: 'آزمایشگاه انتگرال و مجموع ریمان', titleEn: 'Integral & Riemann sum lab', eli5Fa: 'مساحت زیر منحنی را با مستطیل‌های باریک پر کن؛ هرچه مستطیل‌ها باریک‌تر، جواب دقیق‌تر. انتگرال یعنی همین جمعِ بی‌نهایت تکهٔ کوچک.', eli5En: 'Fill the area under the curve with thin rectangles; thinner rectangles, better answer. The integral is that sum of infinitely many small pieces.', formula: '∫ₐᵇ f(x) dx = lim Σ f(xᵢ)·Δx', civilFa: 'در عمران: مرکز سطح، ممان اینرسی، حجم خاک‌برداری و برآیند بار گسترده.', civilEn: 'Civil use: centroid, moment of inertia, earthwork volume, resultant of distributed load.', sliderFa: 'تعداد مستطیل‌ها', sliderEn: 'Number of rectangles' },
  trig: { titleFa: 'آزمایشگاه دایرهٔ واحد و موج سینوسی', titleEn: 'Unit circle & sine wave lab', eli5Fa: 'نقطه‌ای دور دایره می‌چرخد؛ ارتفاعش را روی کاغذ بکش، موج سینوسی می‌شود. مثل چرخ‌وفلک که سایه‌اش بالا و پایین می‌رود.', eli5En: 'A point walks around a circle; plot its height and you get a sine wave — like the shadow of a Ferris wheel.', formula: 'sin θ = y/r   ·   cos θ = x/r   ·   tan θ = y/x', civilFa: 'در عمران: شیب و قوس راه، مؤلفه‌های نیرو، ارتعاش و موج زلزله.', civilEn: 'Civil use: road slopes and curves, force components, vibration and seismic waves.', sliderFa: 'زاویه θ (درجه)', sliderEn: 'Angle θ (degrees)' },
  vectors: { titleFa: 'آزمایشگاه بردارها', titleEn: 'Vector lab', eli5Fa: 'دو نفر طناب را از دو طرف می‌کشند؛ بردار برآیند می‌گوید طناب واقعاً به کدام سمت و چقدر کشیده می‌شود.', eli5En: 'Two people pull a rope in different directions; the resultant vector says where it really goes and how hard.', formula: 'R = A + B   ·   A·B = |A||B|cos θ', civilFa: 'در عمران: برآیند نیروها، تعادل گره خرپا و تجزیهٔ بار روی شیب.', civilEn: 'Civil use: force resultants, truss joint equilibrium, loads on slopes.', sliderFa: 'زاویهٔ بردار دوم (درجه)', sliderEn: 'Second vector angle (degrees)' },
  matrix: { titleFa: 'آزمایشگاه تبدیل خطی و ماتریس', titleEn: 'Linear transformation & matrix lab', eli5Fa: 'ماتریس مثل ماشینی است که شکل را می‌کشد و می‌چرخاند؛ مربع را ببین چطور به متوازی‌الاضلاع تبدیل می‌شود.', eli5En: 'A matrix is a machine that stretches and rotates shapes; watch the square become a parallelogram.', formula: '[x′]   [a b] [x]\n[y′] = [c d] [y]', civilFa: 'در عمران: ماتریس سختی سازه، FEM و حل دستگاه معادلات تعادل.', civilEn: 'Civil use: structural stiffness matrix, FEM, solving equilibrium equations.', sliderFa: 'مقدار برش (shear) ماتریس', sliderEn: 'Matrix shear value' },
  ode: { titleFa: 'آزمایشگاه معادلهٔ دیفرانسیل و میدان جهت', titleEn: 'ODE & direction field lab', eli5Fa: 'در هر نقطه یک فلش کوچک می‌گوید «از اینجا به این سمت برو»؛ دنبال فلش‌ها راه بیفت، منحنی جواب ساخته می‌شود. مثل برگ روی رودخانه.', eli5En: 'Every point has a small arrow saying “go this way”; follow the arrows and the solution curve appears — like a leaf on a river.', formula: "dy/dx = k·y   →   y = y₀·e^(kx)", civilFa: 'در عمران: ارتعاش و میرایی سازه، تحکیم، نشت و خمش تیر.', civilEn: 'Civil use: structural vibration and damping, consolidation, seepage, beam bending.', sliderFa: 'ضریب k (رشد یا میرایی)', sliderEn: 'Coefficient k (growth or decay)' },
  fourier: { titleFa: 'آزمایشگاه سری فوریه', titleEn: 'Fourier series lab', eli5Fa: 'هر صدای پیچیده‌ای از چند نت ساده ساخته شده؛ موج مربعی تیز را هم با جمع موج‌های سینوسی نرم می‌سازیم، هرچه هارمونیک بیشتر، لبه‌ها تیزتر.', eli5En: 'Any complex sound is built from simple notes; even a sharp square wave is a sum of smooth sines — more harmonics, sharper edges.', formula: 'f(x) = Σ (4/π)·sin((2n−1)x)/(2n−1)', civilFa: 'در عمران: طیف زلزله، تحلیل ارتعاش و پردازش سیگنال پایش سازه.', civilEn: 'Civil use: earthquake spectra, vibration analysis, structural health monitoring signals.', sliderFa: 'تعداد هارمونیک‌ها', sliderEn: 'Number of harmonics' },
  normal: { titleFa: 'آزمایشگاه توزیع نرمال', titleEn: 'Normal distribution lab', eli5Fa: 'قد آدم‌ها را اندازه بگیر: بیشترشان وسط‌اند، خیلی بلند و خیلی کوتاه کم‌اند؛ همین تپهٔ زنگوله‌ای توزیع نرمال است.', eli5En: 'Measure people’s heights: most are in the middle, very tall or short are rare — that bell hill is the normal distribution.', formula: 'f(x) = (1/(σ√2π))·e^(−(x−μ)²/(2σ²))', civilFa: 'در عمران: مقاومت بتن، بار زنده، قابلیت اعتماد و ضرایب LRFD.', civilEn: 'Civil use: concrete strength, live load, reliability and LRFD factors.', sliderFa: 'انحراف معیار σ', sliderEn: 'Standard deviation σ' },
  series: { titleFa: 'آزمایشگاه سری و همگرایی', titleEn: 'Series & convergence lab', eli5Fa: 'نصف، یک‌چهارم، یک‌هشتم… هر قدم نصف قبلی؛ تا ابد ادامه بده، از یک جلوتر نمی‌روی. سری همگرا یعنی جمعش به یک عدد می‌رسد.', eli5En: 'Half, quarter, eighth… each step half the last; go forever and you never pass one. A convergent series settles on a number.', formula: 'Σ 1/2ⁿ = 1   (n = 1 → ∞)', civilFa: 'در عمران: سری فوریه، حل PDE و همگرایی روش‌های عددی و FEM.', civilEn: 'Civil use: Fourier series, PDE solutions, convergence of numerical methods and FEM.', sliderFa: 'تعداد جمله‌ها', sliderEn: 'Number of terms' },
  gradient: { titleFa: 'آزمایشگاه گرادیان و سطوح تراز', titleEn: 'Gradient & level curves lab', eli5Fa: 'روی تپه ایستاده‌ای؛ گرادیان فلشی است که تندترین سربالایی را نشان می‌دهد و همیشه بر خطوط هم‌ارتفاع عمود است.', eli5En: 'You stand on a hill; the gradient arrow points up the steepest slope and is always perpendicular to contour lines.', formula: '∇f = (∂f/∂x, ∂f/∂y)', civilFa: 'در عمران: جهت جریان آب زیرزمینی، شیب زمین و بهینه‌سازی.', civilEn: 'Civil use: groundwater flow direction, terrain slope, optimization.', sliderFa: 'موقعیت روی تپه (x)', sliderEn: 'Position on the hill (x)' },
  optimization: { titleFa: 'آزمایشگاه بهینه‌سازی و اکسترمم', titleEn: 'Optimization & extrema lab', eli5Fa: 'توپ را روی منحنی رها کن؛ ته دره جایی است که شیب صفر می‌شود. بهینه یعنی همان ته دره: کمترین هزینه با بیشترین سود.', eli5En: 'Drop a ball on the curve; the valley bottom is where the slope is zero. The optimum is that valley: least cost, most benefit.', formula: "f′(x*) = 0   ·   f″(x*) > 0 → minimum", civilFa: 'در عمران: طراحی بهینهٔ مقطع، کمینه‌کردن وزن سازه و هزینه.', civilEn: 'Civil use: optimal section design, minimizing structural weight and cost.', sliderFa: 'نقطهٔ شروع جست‌وجو x', sliderEn: 'Search start point x' },
};

const RANGES: Record<MathLabKind, { min: number; max: number; step: number; init: number }> = {
  growth: { min: 0.1, max: 1.2, step: 0.05, init: 0.5 },
  limit: { min: 1, max: 10, step: 1, init: 4 },
  integral: { min: 2, max: 40, step: 1, init: 8 },
  trig: { min: 0, max: 360, step: 5, init: 50 },
  vectors: { min: 0, max: 180, step: 5, init: 60 },
  matrix: { min: -1.5, max: 1.5, step: 0.1, init: 0.7 },
  ode: { min: -1, max: 1, step: 0.1, init: -0.4 },
  fourier: { min: 1, max: 15, step: 1, init: 3 },
  normal: { min: 0.4, max: 2.5, step: 0.1, init: 1 },
  series: { min: 1, max: 20, step: 1, init: 5 },
  gradient: { min: -2, max: 2, step: 0.1, init: 1 },
  optimization: { min: -3, max: 3, step: 0.1, init: 2 },
};

export default function MathInteractiveLab({ kind, fa }: { kind: MathLabKind; fa: boolean }) {
  const range = RANGES[kind];
  const [v, setV] = useState(range.init);
  const text = TEXT[kind];

  const view = useMemo(() => {
    const W = 320, H = 190, cx = 160, cy = 95;
    const pts = (fn: (x: number) => number, x0: number, x1: number, sx: number, sy: number, oy = cy) =>
      Array.from({ length: 81 }, (_, i) => {
        const x = x0 + ((x1 - x0) * i) / 80;
        return `${cx + x * sx},${oy - fn(x) * sy}`;
      }).join(' ');
    switch (kind) {
      case 'growth': {
        const curve = pts((x) => Math.exp(v * x) / 6, -2.4, 2.4, 55, 55, 160);
        return { body: <polyline points={curve} fill="none" stroke="#0d9488" strokeWidth="3" />, result: fa ? `در x=۲ مقدار تابع ${faNum(Math.exp(2 * v))} برابر مقدار آغازین است.` : `At x=2 the value is ${Math.exp(2 * v).toFixed(2)}× the start.` };
      }
      case 'limit': {
        const curve = pts((x) => (x * x - 1) / (x - 1 || 0.0001) / 2, -1, 3, 55, 40, 150);
        const dx = 1 / 2 ** v;
        const px = cx + (1 + dx) * 55, py = 150 - ((2 + dx) / 2) * 40;
        return { body: (<><polyline points={curve} fill="none" stroke="#0d9488" strokeWidth="3" /><circle cx={cx + 55} cy={110} r="6" fill="none" stroke="#d97706" strokeWidth="2.5" /><circle cx={px} cy={py} r="6" fill="#d97706" /></>), result: fa ? `فاصله تا نقطهٔ ۱: ${faNum(dx, 4)} · مقدار تابع به ${faNum(2 + dx, 4)} نزدیک می‌شود؛ حد برابر ۲ است.` : `Distance to x=1: ${dx.toFixed(4)} · value approaches ${(2 + dx).toFixed(4)}; the limit is 2.` };
      }
      case 'integral': {
        const n = Math.round(v); const a = 0, b = 3, dx = (b - a) / n;
        let sum = 0; const rects = [];
        for (let i = 0; i < n; i++) { const x = a + i * dx; const h = x * x / 3; sum += h * dx; rects.push(<rect key={i} x={40 + x * 80} y={165 - h * 45} width={dx * 80 - 1} height={h * 45} fill="rgba(13,148,136,0.35)" stroke="#0d9488" strokeWidth="0.7" />); }
        const curve = Array.from({ length: 41 }, (_, i) => { const x = (3 * i) / 40; return `${40 + x * 80},${165 - (x * x / 3) * 45}`; }).join(' ');
        return { body: (<>{rects}<polyline points={curve} fill="none" stroke="#d97706" strokeWidth="3" /></>), result: fa ? `مجموع ریمان با ${faNum(n, 0)} مستطیل: ${faNum(sum, 3)} · مقدار دقیق انتگرال: ۳` : `Riemann sum with ${n} rectangles: ${sum.toFixed(3)} · exact integral: 3` };
      }
      case 'trig': {
        const rad = (v * Math.PI) / 180; const px = 95 + Math.cos(rad) * 62, py = cy - Math.sin(rad) * 62;
        const wave = Array.from({ length: 73 }, (_, i) => `${180 + i * 1.8},${cy - Math.sin((i / 72) * 2 * Math.PI) * 55}`).join(' ');
        const wx = 180 + (v / 360) * 129.6, wy = cy - Math.sin(rad) * 55;
        return { body: (<><circle cx="95" cy={cy} r="62" fill="none" stroke="#64748b" strokeWidth="2" /><line x1="95" y1={cy} x2={px} y2={py} stroke="#d97706" strokeWidth="3" /><line x1={px} y1={py} x2={px} y2={cy} stroke="#0d9488" strokeWidth="2" strokeDasharray="4 3" /><circle cx={px} cy={py} r="5" fill="#d97706" /><polyline points={wave} fill="none" stroke="#0d9488" strokeWidth="2.5" /><circle cx={wx} cy={wy} r="5" fill="#d97706" /></>), result: fa ? `sin(${faNum(v, 0)}°) = ${faNum(Math.sin(rad), 3)} · cos = ${faNum(Math.cos(rad), 3)}` : `sin(${v}°) = ${Math.sin(rad).toFixed(3)} · cos = ${Math.cos(rad).toFixed(3)}` };
      }
      case 'vectors': {
        const rad = (v * Math.PI) / 180; const ax = 90, ay = 0, bx = 70 * Math.cos(rad), by = -70 * Math.sin(rad);
        const ox = 70, oy = 150;
        const arrow = (x2: number, y2: number, color: string, w = 3) => <line x1={ox} y1={oy} x2={ox + x2} y2={oy + y2} stroke={color} strokeWidth={w} markerEnd="url(#math-arrow)" />;
        return { body: (<><defs><marker id="math-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L7,3 L0,6 Z" fill="context-stroke" /></marker></defs>{arrow(ax, ay, '#0d9488')}{arrow(bx, by, '#2563eb')}{arrow(ax + bx, ay + by, '#d97706', 4)}</>), result: fa ? `برآیند: اندازه ${faNum(Math.hypot(ax + bx, ay + by) / 30)} واحد · ضرب داخلی A·B = ${faNum((ax * bx) / 900)}` : `Resultant magnitude ${(Math.hypot(ax + bx, ay + by) / 30).toFixed(2)} · dot product ${((ax * bx) / 900).toFixed(2)}` };
      }
      case 'matrix': {
        const sq = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
        const orig = sq.map(([x, y]) => `${cx + x * 45},${cy - y * 45}`).join(' ');
        const trans = sq.map(([x, y]) => `${cx + (x + v * y) * 45},${cy - y * 45}`).join(' ');
        return { body: (<><polygon points={orig} fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="5 4" /><polygon points={trans} fill="rgba(13,148,136,0.3)" stroke="#0d9488" strokeWidth="3" /></>), result: fa ? `ماتریس [۱ ${faNum(v, 1)}؛ ۰ ۱] مربع را برش می‌دهد؛ دترمینان = ۱ پس مساحت حفظ می‌شود.` : `Matrix [1 ${v.toFixed(1)}; 0 1] shears the square; determinant = 1, area preserved.` };
      }
      case 'ode': {
        const arrows = [];
        for (let gx = -2.4; gx <= 2.41; gx += 0.6) for (let gy = -1.5; gy <= 1.51; gy += 0.6) {
          const slope = v * gy; const len = 11 / Math.hypot(1, slope);
          arrows.push(<line key={`${gx}-${gy}`} x1={cx + gx * 55 - len} y1={cy - gy * 48 + slope * len} x2={cx + gx * 55 + len} y2={cy - gy * 48 - slope * len} stroke="#94a3b8" strokeWidth="1.6" />);
        }
        const sol = pts((x) => Math.exp(v * x), -2.4, 2.4, 55, 48);
        return { body: (<>{arrows}<polyline points={sol} fill="none" stroke="#d97706" strokeWidth="3" /></>), result: fa ? (v < 0 ? 'k منفی یعنی میرایی: جواب به صفر میل می‌کند، مثل ارتعاش سازه که می‌خوابد.' : v > 0 ? 'k مثبت یعنی رشد نمایی و ناپایداری.' : 'k صفر یعنی جواب ثابت می‌ماند.') : (v < 0 ? 'Negative k means damping: the solution decays to zero, like structural vibration dying out.' : v > 0 ? 'Positive k means exponential growth and instability.' : 'k = 0 keeps the solution constant.') };
      }
      case 'fourier': {
        const n = Math.round(v);
        const curve = pts((x) => { let s = 0; for (let k = 1; k <= n; k++) s += Math.sin((2 * k - 1) * x) / (2 * k - 1); return (4 / Math.PI) * s; }, -Math.PI, Math.PI, 42, 55);
        return { body: <polyline points={curve} fill="none" stroke="#0d9488" strokeWidth="3" />, result: fa ? `با ${faNum(n, 0)} هارمونیک، موج مربعی ${n < 4 ? 'هنوز نرم است' : 'لبه‌های تیز پیدا می‌کند'}؛ برآمدگی کوچک کنار لبه همان پدیدهٔ گیبس است.` : `With ${n} harmonics the square wave ${n < 4 ? 'is still smooth' : 'gains sharp edges'}; the small overshoot is the Gibbs phenomenon.` };
      }
      case 'normal': {
        const curve = pts((x) => Math.exp(-(x * x) / (2 * v * v)) / v, -3.2, 3.2, 42, 62, 165);
        return { body: <polyline points={curve} fill="none" stroke="#0d9488" strokeWidth="3" />, result: fa ? `σ = ${faNum(v, 1)} · حدود ۶۸٪ داده‌ها در بازهٔ μ±σ و ۹۵٪ در μ±۲σ هستند.` : `σ = ${v.toFixed(1)} · about 68% of data lie within μ±σ and 95% within μ±2σ.` };
      }
      case 'series': {
        const n = Math.round(v); let sum = 0; const bars = [];
        for (let i = 1; i <= n; i++) { const term = 1 / 2 ** i; sum += term; bars.push(<rect key={i} x={30 + (i - 1) * 14} y={165 - term * 260} width="11" height={term * 260} fill="rgba(13,148,136,0.45)" stroke="#0d9488" strokeWidth="0.7" />); }
        return { body: (<>{bars}<line x1="25" y1={165 - 260} x2="305" y2={165 - 260} stroke="#d97706" strokeWidth="2" strokeDasharray="5 4" /></>), result: fa ? `جمع ${faNum(n, 0)} جملهٔ اول: ${faNum(sum, 5)} · حد نهایی: ۱` : `Sum of first ${n} terms: ${sum.toFixed(5)} · limit: 1` };
      }
      case 'gradient': {
        const levels = [0.7, 1.2, 1.7].map((r, i) => <ellipse key={i} cx={cx} cy={cy} rx={r * 62} ry={r * 42} fill="none" stroke="#94a3b8" strokeWidth="1.8" />);
        const y = 0.6; const px = cx + v * 62, py = cy - y * 42;
        const gx = 2 * v, gy = 2 * y * 1.5; const gl = Math.hypot(gx, gy) || 1;
        return { body: (<>{levels}<circle cx={px} cy={py} r="6" fill="#d97706" /><line x1={px} y1={py} x2={px + (gx / gl) * 52} y2={py - (gy / gl) * 52} stroke="#d97706" strokeWidth="3.5" /></>), result: fa ? `گرادیان در این نقطه: (${faNum(2 * v, 1)} ، ${faNum(2 * y, 1)}) · فلش نارنجی تندترین سربالایی است.` : `Gradient here: (${(2 * v).toFixed(1)}, ${(2 * y).toFixed(1)}) · orange arrow is the steepest ascent.` };
      }
      case 'optimization': {
        const curve = pts((x) => (x - 0.5) ** 2 / 2, -3, 3, 45, 42, 165);
        const px = cx + v * 45, py = 165 - ((v - 0.5) ** 2 / 2) * 42;
        const slope = v - 0.5;
        return { body: (<><polyline points={curve} fill="none" stroke="#0d9488" strokeWidth="3" /><circle cx={px} cy={py} r="7" fill="#d97706" /><line x1={px - 34} y1={py + slope * 34} x2={px + 34} y2={py - slope * 34} stroke="#d97706" strokeWidth="2.5" /></>), result: fa ? `شیب در x=${faNum(v, 1)} برابر ${faNum(slope, 1)} است؛ توپ به سمت ${slope > 0 ? 'چپ' : slope < 0 ? 'راست' : 'ته دره'} می‌غلتد و کمینه در x=۰٫۵ است.` : `Slope at x=${v.toFixed(1)} is ${slope.toFixed(1)}; the ball rolls ${slope > 0 ? 'left' : slope < 0 ? 'right' : 'to the valley bottom'}, minimum at x=0.5.` };
      }
      default:
        return { body: null, result: '' };
    }
  }, [kind, v, fa]);

  return (
    <div data-math-lab={kind}>
      <h3 className="text-base font-bold text-[#173B59] dark:text-white">{fa ? text.titleFa : text.titleEn}</h3>
      <p className="text-sm text-slate-600 dark:text-slate-300 leading-[1.85] mt-1">{fa ? text.eli5Fa : text.eli5En}</p>
      <svg viewBox="0 0 320 190" className="w-full h-auto mt-2" role="img" aria-label={fa ? text.titleFa : text.titleEn}>
        <line x1="15" y1="95" x2="305" y2="95" stroke="currentColor" strokeWidth="1" opacity="0.25" />
        <line x1="160" y1="12" x2="160" y2="178" stroke="currentColor" strokeWidth="1" opacity="0.25" />
        {view.body}
      </svg>
      <label className="block space-y-1 text-sm">
        <span>{fa ? text.sliderFa : text.sliderEn}: <b>{fa ? faNum(v, range.step < 1 ? 1 : 0) : v}</b></span>
        <input type="range" min={range.min} max={range.max} step={range.step} value={v}
          onChange={(e) => setV(Number(e.target.value))}
          className="w-full accent-teal-600 min-h-[44px]"
          aria-label={fa ? text.sliderFa : text.sliderEn} />
      </label>
      <p className="text-sm font-bold text-teal-800 dark:text-teal-300" data-math-lab-result>{view.result}</p>
      <p className="text-sm mt-1" dir="ltr" style={{ textAlign: fa ? 'right' : 'left' }}><code>{text.formula}</code></p>
      <p className="text-sm text-slate-600 dark:text-slate-300 leading-[1.85]">{fa ? text.civilFa : text.civilEn}</p>
    </div>
  );
}
